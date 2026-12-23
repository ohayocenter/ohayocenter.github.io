/* LEGEND OF 「N」 — ranking server for "Beat the Teacher" (Cloudflare Worker + D1)
   Settings in Cloudflare (never write their values in this file):
     D1 binding  DB                the ranking database (tables are made on first use)
     Secret      TEACHER_PASSWORD  12 characters or more; only the teacher knows it
   Stored: week, course, a name made from lists, points, a hash of a random player key.
   Not stored: real names, email addresses, IP addresses (only a keyed hash, for a day or two). */

const ORIGINS = ['https://ohayocenter.com', 'https://www.ohayocenter.com', 'http://localhost:8768', 'http://localhost:8769'];
const LEVELS = ['beginner', 'advanced'];
const MODES = ['choice', 'typing'];
const QUESTIONS = 10;
const FIRST_COUNT = 12;   // same lists as challenge.js
const ANIMAL_COUNT = 16;
const WEEK_MS = 7 * 864e5;
const MONDAY0 = Date.UTC(2024, 0, 1); // a Monday
const RUN_MS = 60 * 60e3;             // a run must be finished within an hour
const TEACHER_MS = 60 * 864e5;
const TEACHER = 'teacher';

class Refused extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code; }
}
const weekNo = (t = Date.now()) => Math.floor((t - MONDAY0) / WEEK_MS);
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const enc = s => new TextEncoder().encode(s);

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)',
  `CREATE TABLE IF NOT EXISTS scores (
     week INTEGER NOT NULL, level TEXT NOT NULL, mode TEXT NOT NULL, player TEXT NOT NULL,
     a INTEGER NOT NULL, b INTEGER NOT NULL, n INTEGER NOT NULL,
     points INTEGER NOT NULL, at INTEGER NOT NULL, hidden INTEGER NOT NULL DEFAULT 0,
     PRIMARY KEY (week, level, mode, player))`,
  'CREATE INDEX IF NOT EXISTS scores_rank ON scores (week, level, mode, points DESC, at)',
  'CREATE TABLE IF NOT EXISTS hits (k TEXT PRIMARY KEY, c INTEGER NOT NULL, until INTEGER NOT NULL)'
];

let serverKey = null; // kept while this Worker instance lives
async function getKey(env) {
  if (serverKey) return serverKey;
  await env.DB.batch(SCHEMA.map(s => env.DB.prepare(s)));
  const fresh = hex(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.prepare('INSERT OR IGNORE INTO meta (k, v) VALUES (?, ?)').bind('key', fresh).run();
  const row = await env.DB.prepare('SELECT v FROM meta WHERE k = ?').bind('key').first();
  serverKey = await crypto.subtle.importKey('raw', enc(row.v), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return serverKey;
}
const sign = async (env, text) => hex(await crypto.subtle.sign('HMAC', await getKey(env), enc(text)));
// Both sides are signed first, so the comparison tells nothing about the real value
async function same(env, x, y) {
  const [p, q] = await Promise.all([sign(env, `cmp.${x}`), sign(env, `cmp.${y}`)]);
  let diff = 0;
  for (let i = 0; i < p.length; i++) diff |= p.charCodeAt(i) ^ q.charCodeAt(i);
  return diff === 0;
}

// Allow `max` tries for each key in a time window
async function limit(env, name, max, windowMs) {
  const now = Date.now();
  const row = await env.DB.prepare(
    `INSERT INTO hits (k, c, until) VALUES (?1, 1, ?2)
     ON CONFLICT (k) DO UPDATE SET c = CASE WHEN until < ?3 THEN 1 ELSE c + 1 END, until = CASE WHEN until < ?3 THEN ?2 ELSE until END
     RETURNING c`
  ).bind(name, now + windowMs, now).first();
  if (row.c > max) throw new Refused(429, 'too_many');
}

function course(body) {
  if (!LEVELS.includes(body.level) || !MODES.includes(body.mode)) throw new Refused(400, 'bad_course');
  return [body.level, body.mode];
}
function nick(body) {
  const ok = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
  if (!ok(body.a, 0, FIRST_COUNT - 1) || !ok(body.b, 0, ANIMAL_COUNT - 1) || !ok(body.n, 10, 99)) throw new Refused(400, 'bad_name');
  return [body.a, body.b, body.n];
}
// The browser keeps a random key; only its hash is stored
async function playerId(env, body) {
  if (typeof body.player !== 'string' || !/^[0-9a-f]{32}$/.test(body.player)) throw new Refused(400, 'bad_player');
  return (await sign(env, `player.${body.player}`)).slice(0, 32);
}

const teacherSig = (env, until) => sign(env, `teacher.${until}.${env.TEACHER_PASSWORD}`); // a new password ends old sign-ins
async function isTeacher(env, body) {
  if (typeof body.teacher !== 'string' || !env.TEACHER_PASSWORD) return false;
  const [until, sig] = body.teacher.split('.');
  if (!(Number(until) > Date.now())) return false;
  return same(env, sig, await teacherSig(env, until));
}

async function board(env, { week, level, mode, id, teacher }) {
  const where = 'week = ?1 AND level = ?2 AND mode = ?3 AND hidden = 0';
  const [top, boss, mine] = (await env.DB.batch([
    env.DB.prepare(`SELECT player, a, b, n, points FROM scores WHERE ${where} ORDER BY points DESC, at LIMIT 10`).bind(week, level, mode),
    env.DB.prepare(`SELECT points FROM scores WHERE ${where} AND player = ?4`).bind(week, level, mode, TEACHER),
    env.DB.prepare(`SELECT a, b, n, points, at FROM scores WHERE ${where} AND player = ?4`).bind(week, level, mode, id)
  ])).map(r => r.results);
  const rows = top.map(r => ({
    a: r.a, b: r.b, n: r.n, points: r.points,
    ...(r.player === TEACHER ? { teacher: true } : {}),
    ...(r.player === id ? { me: true } : {}),
    ...(teacher && r.player !== TEACHER ? { id: r.player } : {}) // only the teacher can remove a row
  }));
  let me = null;
  if (mine[0]) {
    const { a, b, n, points, at } = mine[0];
    const above = await env.DB.prepare(`SELECT COUNT(*) AS c FROM scores WHERE ${where} AND (points > ?4 OR (points = ?4 AND at < ?5))`).bind(week, level, mode, points, at).first();
    me = { a, b, n, points, rank: above.c + 1 };
  }
  return { now: Date.now(), week, rows, goal: boss[0] ? boss[0].points : null, me, teacher };
}

const routes = {
  async board(env, body) {
    const [level, mode] = course(body);
    const teacher = await isTeacher(env, body);
    return board(env, { week: weekNo(), level, mode, id: teacher ? TEACHER : await playerId(env, body), teacher });
  },

  // The start time is signed, so a score cannot arrive faster than the game can be played
  async start(env, body) {
    const [level, mode] = course(body);
    const now = Date.now();
    const text = `${weekNo(now)}.${level}.${mode}.${now}`;
    return { now, week: weekNo(now), run: `${text}.${await sign(env, `run.${text}`)}` };
  },

  async score(env, body, ip) {
    const parts = String(body.run || '').split('.');
    if (parts.length !== 5) throw new Refused(400, 'bad_run');
    const sig = parts.pop();
    if (!(await same(env, sig, await sign(env, `run.${parts.join('.')}`)))) throw new Refused(400, 'bad_run');
    const [week, level, mode, started] = [Number(parts[0]), parts[1], parts[2], Number(parts[3])];
    const now = Date.now();
    const took = now - started;
    if (took > RUN_MS) throw new Refused(400, 'too_late');

    const pts = body.results;
    if (!Array.isArray(pts) || pts.length !== QUESTIONS) throw new Refused(400, 'bad_score');
    if (!pts.every(p => p === 0 || (Number.isInteger(p) && p >= 100 && p <= 150))) throw new Refused(400, 'bad_score');
    // 50 bonus points = the whole clock (20 seconds or more) is left; the used time must really have passed
    const used = pts.reduce((sum, p) => sum + (p ? (1 - (p - 100) / 50) * 20e3 : 0), 0);
    if (took < Math.max(QUESTIONS * 700, used - 2000)) throw new Refused(400, 'too_fast');
    const points = pts.reduce((x, y) => x + y, 0);

    const teacher = await isTeacher(env, body);
    const id = teacher ? TEACHER : await playerId(env, body);
    const [a, b, n] = teacher ? [0, 0, 10] : nick(body);
    if (!teacher) {
      const who = (await sign(env, `ip.${ip}`)).slice(0, 24);
      await limit(env, `score.${who}`, 80, 10 * 60e3); // a whole class may share one address
    }
    if (points > 0) {
      const old = await env.DB.prepare('SELECT points FROM scores WHERE week = ? AND level = ? AND mode = ? AND player = ?').bind(week, level, mode, id).first();
      if (!old && !teacher) {
        const who = (await sign(env, `ip.${ip}`)).slice(0, 24);
        await limit(env, `new.${who}`, 60, 864e5);
      }
      await env.DB.prepare(
        `INSERT INTO scores (week, level, mode, player, a, b, n, points, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
         ON CONFLICT (week, level, mode, player) DO UPDATE SET a = ?5, b = ?6, n = ?7,
           at = CASE WHEN ?8 > points THEN ?9 ELSE at END, points = MAX(points, ?8)`
      ).bind(week, level, mode, id, a, b, n, points, now).run();
      if (Math.random() < 0.02) {
        await env.DB.batch([
          env.DB.prepare('DELETE FROM hits WHERE until < ?').bind(now),
          env.DB.prepare('DELETE FROM scores WHERE week < ?').bind(weekNo() - 12)
        ]);
      }
      return { ...(await board(env, { week, level, mode, id, teacher })), points, best: !old || points > old.points };
    }
    return { ...(await board(env, { week, level, mode, id, teacher })), points, best: false };
  },

  async name(env, body, ip) {
    const [a, b, n] = nick(body);
    const id = await playerId(env, body);
    await limit(env, `name.${(await sign(env, `ip.${ip}`)).slice(0, 24)}`, 200, 10 * 60e3);
    await env.DB.prepare('UPDATE scores SET a = ?, b = ?, n = ? WHERE week = ? AND player = ?').bind(a, b, n, weekNo(), id).run();
    return { ok: true };
  },

  async login(env, body, ip) {
    if (!env.TEACHER_PASSWORD || env.TEACHER_PASSWORD.length < 12) throw new Refused(503, 'no_password_set');
    await limit(env, `login.${(await sign(env, `ip.${ip}`)).slice(0, 24)}`, 10, 60 * 60e3);
    await limit(env, 'login.all', 60, 60 * 60e3);
    if (typeof body.password !== 'string' || !(await same(env, body.password, env.TEACHER_PASSWORD))) throw new Refused(403, 'wrong_password');
    const until = Date.now() + TEACHER_MS;
    return { teacher: `${until}.${await teacherSig(env, until)}` };
  },

  // A removed player stays hidden for this week's board
  async remove(env, body) {
    if (!(await isTeacher(env, body))) throw new Refused(403, 'teacher_only');
    const [level, mode] = course(body);
    if (typeof body.id !== 'string' || body.id === TEACHER) throw new Refused(400, 'bad_player');
    await env.DB.prepare('UPDATE scores SET hidden = 1 WHERE week = ? AND level = ? AND mode = ? AND player = ?').bind(weekNo(), level, mode, body.id).run();
    return board(env, { week: weekNo(), level, mode, id: TEACHER, teacher: true });
  }
};

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = ORIGINS.includes(origin);
    const headers = {
      'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin',
      ...(allowed ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' } : {})
    };
    const reply = (status, data) => new Response(JSON.stringify(data), { status, headers });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    const name = new URL(request.url).pathname.slice(1);
    if (name === '' && request.method === 'GET') return reply(200, { ok: true, database: !!env.DB, password: (env.TEACHER_PASSWORD || '').length >= 12 });
    if (!Object.hasOwn(routes, name)) return reply(404, { error: 'not_found' });
    if (request.method !== 'POST' || !allowed) return reply(403, { error: 'not_allowed' });
    try {
      const text = await request.text();
      if (text.length > 4000) throw new Refused(413, 'too_big');
      let body;
      try { body = JSON.parse(text); } catch (_) { throw new Refused(400, 'bad_json'); }
      if (!body || typeof body !== 'object') throw new Refused(400, 'bad_json');
      return reply(200, await routes[name](env, body, request.headers.get('CF-Connecting-IP') || ''));
    } catch (e) {
      if (e instanceof Refused) return reply(e.status, { error: e.code });
      console.error(e);
      return reply(500, { error: 'server_error' });
    }
  }
};
