/* Pocket Japanese: free look inside. A small book of 13 sample pages that turns like the real one.
   Each page is [page number in the book, name, buttons]; a button is [recording, left %, top %, width %, height %, romaji].
   The page turn is the same fold as in the web book. The markup is the <dialog id="pjLook"> in trip-comics-books.html. */
(function () {
  'use strict';
  var PAGES = [
    [1, "Cover of Pocket Japanese", []],
    [4, "Contents", []],
    [5, "Basic greetings", [["0007",7,7.9,89.5,9,"Ohayō gozaimasu."],["0001",7,17.5,89.5,9,"Konnichiwa."],["0008",7,27.1,89.5,9,"Konbanwa."],["0002",7,36.7,89.5,9,"Arigatō gozaimasu."],["0009",7,46.3,89.5,9,"Hajimemashite."],["0010",7,55.9,89.5,9.8,"Shitsurei shimasu."],["0805",7,66.3,89.5,9.8,"Yoi otoshi o."],["0806",7,76.6,89.5,8.7,"Akemashite omedetō gozaimasu."],["0011",3.4,86,55.9,5.7,"Ohayō!"],["0012",3.4,92.3,55.9,5.7,"Mata ne!"]]],
    [6, "Magic words", [["0013",3.7,8.3,92.6,8.5,"Sumimasen."],["0014",3.7,17.3,92.6,9.1,"Onegai shimasu."],["0015",3.7,26.9,92.6,8.5,"Hai. / Iie."],["0016",3.7,36.0,92.6,9.1,"Daijōbu desu."],["0017",3.7,45.6,92.6,9.1,"Mō ichido onegai shimasu."],["0018",3.7,55.2,92.6,8.5,"Wakarimasen."],["0019",3.7,75.2,55.5,5.9,"Arigatō!"],["0020",3.7,81.7,55.5,5.9,"Gomen!"]]],
    [7, "Introduce yourself", [["0021",3.7,8.3,92.6,8.5,"… desu. Yoroshiku onegai shimasu."],["0022",3.7,17.3,92.6,9.1,"Amerika kara kimashita."],["0023",3.7,26.9,16.2,5.1,"Amerika USA"],["0024",21.0,26.9,16.2,5.1,"Igirisu UK"],["0025",38.3,26.9,16.2,5.1,"Kanada Canada"],["0026",55.6,26.9,23.4,5.1,"Ōsutoraria Australia"],["0027",80.1,26.9,16.2,5.1,"Furansu France"],["0028",3.7,32.7,17.6,5.7,"Doitsu Germany"],["0029",22.4,32.7,17.6,5.7,"Kankoku Korea"],["0030",41.2,32.7,17.6,5.7,"Chūgoku China"],["0031",59.9,32.7,17.6,5.7,"Tai Thailand"],["0032",78.7,32.7,17.6,5.7,"Burajiru Brazil"],["0033",3.7,39.2,92.6,9.1,"Nihon wa hajimete desu."],["0034",3.7,48.8,92.6,9.1,"Nihongo o benkyō shite imasu."],["0035",3.7,58.4,92.6,9.1,"Issho ni shashin o torimasen ka?"],["0036",3.7,68.0,92.6,8.5,"Insuta o yatte imasu ka?"],["0037",3.7,77.1,55.5,7.7,"Doko kara kita no?"],["0038",3.7,85.4,55.5,7.7,"Mata aō ne!"]]],
    [14, "Part 1: Short trip pack", []],
    [16, "Arrivals lobby", [["0118",3.7,8.5,92.6,10.5,"Nimotsu ga dete kimasen."],["0119",3.7,19.7,92.6,10.5,"Ryōgae wa doko desu ka?"],["0120",3.7,30.9,92.6,9.7,"Shimu kādo wa arimasu ka?"],["0121",3.7,41.4,92.6,10.5,"Tōkyō-eki ni ikitai desu."],["0122",3.7,52.6,92.6,10.5,"Tsugi no basu wa nan-ji desu ka?"]]],
    [30, "What do you want to eat?", [["0223",3.7,8.5,30.1,16.5,"rāmen ramen wheat · pork"],["0224",34.9,8.5,30.1,16.5,"tenpura udon udon with tempura wheat · shrimp"],["0225",66.2,8.5,30.1,16.5,"sushi sushi fish"],["0226",3.7,25.4,30.1,16.5,"gyūdon beef bowl beef"],["0227",34.9,25.4,30.1,16.5,"karē raisu curry and rice wheat · meat"],["0228",66.2,25.4,30.1,16.5,"onigiri rice ball fillings vary"],["0229",3.7,42.3,30.1,16.5,"tonkatsu pork cutlet pork · wheat · egg"],["0230",34.9,42.3,30.1,16.5,"yakitori grilled chicken skewers chicken"],["0231",66.2,42.3,30.1,16.5,"karaage fried chicken chicken · wheat"],["0232",3.7,59.2,30.1,16.5,"yakizakana teishoku grilled fish set fish"],["0233",34.9,59.2,30.1,16.5,"okonomiyaki savory pancake wheat · egg · pork"],["0234",66.2,59.2,30.1,16.5,"takoyaki octopus balls wheat · egg · octopus"],["0235",3.7,76.4,92.6,10.5,"Kore o tabete mitai desu."]]],
    [31, "Restaurant 1: ordering", [["0236",3.7,13.2,92.6,9.1,"Futari desu."],["0237",3.7,22.8,92.6,8.8,"Eigo no menyū wa arimasu ka?"],["0238",3.7,32.1,92.6,9.1,"Osusume wa nan desu ka?"],["0239",3.7,41.7,92.6,9.1,"Kore o onegai shimasu."],["0240",3.7,51.3,92.6,9.1,"Onaji mono o kudasai."],["0241",3.7,60.9,92.6,9.1,"Omizu o kudasai."],["0242",3.7,70.5,92.6,7.7,"Go-chūmon wa okimari desu ka?"],["0243",3.7,78.7,92.6,5.8,"Shōshō omachi kudasai."],["0244",3.7,85.1,17.8,5.4,"hitotsu · 1"],["0245",22.4,85.1,17.8,5.4,"futatsu · 2"],["0246",41.1,85.1,17.8,5.4,"mittsu · 3"],["0247",59.8,85.1,17.8,5.4,"yottsu · 4"],["0248",78.5,85.1,17.8,5.4,"itsutsu · 5"]]],
    [32, "Restaurant 2: allergies", [["0249",3.6,8.4,92.7,9.2,"… no arerugī ga arimasu."],["0250",3.6,18.3,92.7,10.3,"Kore wa haitte imasu ka?"],["0251",3.6,29.3,92.7,10.3,"Sukoshi demo taberaremasen."],["0252",3.6,40.4,92.7,9.6,"Kicchin ni kakunin shite kudasai."],["0253",3.6,50.7,92.7,10.3,"Niku wa tabemasen."],["0254",3.6,64.3,16.9,6.3,"ebi shrimp"],["0255",21.3,64.3,16.9,6.3,"kani crab"],["0256",39.0,64.3,16.9,6.3,"kurumi walnut"],["0257",56.7,64.3,22.0,6.3,"kashūnattsu cashew"],["0258",79.4,64.3,16.9,6.3,"komugi wheat"],["0259",3.6,70.9,16.9,6.3,"soba buckwheat"],["0260",21.3,70.9,16.9,6.3,"tamago egg"],["0261",39.0,70.9,16.9,6.3,"nyū milk / dairy"],["0262",56.7,70.9,22.0,6.3,"rakkasei peanut"],["0263",3.6,77.9,22.6,6.3,"butaniku pork"],["0264",27.0,77.9,22.6,6.3,"gyūniku beef"],["0265",50.4,77.9,22.6,6.3,"arukōru alcohol"],["0266",73.7,77.9,22.6,6.3,"dashi fish stock"]]],
    [43, "Comic: all the way around", [["0385",3.7,75.8,92.6,10.5,"Isshū shimashita."]]],
    [57, "Small talk", [["0039",3.7,8.3,92.6,9.1,"Ii tenki desu ne."],["0498",3.7,17.9,92.6,9.1,"Kyō wa samui desu ne."],["0499",3.7,27.5,92.6,9.1,"Otsukaresama desu."],["0500",3.7,37.1,92.6,9.1,"Osaki ni shitsurei shimasu."],["0501",3.7,46.7,92.6,9.1,"Shūmatsu wa nani o shimasu ka?"],["0502",3.7,56.3,92.6,8.5,"Sō desu ne. / Sō nan desu ka!"],["0503",3.7,70.4,55.5,7.7,"Kyō, samui ne."],["0504",3.7,78.7,55.5,5.9,"Honto?"]]],
    [70, "Part 4: Words & easy grammar", [["0572",3.7,90.1,92.6,8.1,"I want to eat."]]],
    [71, "Adjectives 1: taste and meals", [["0573",3.7,10.2,44.0,5.5,"oishii · delicious"],["0574",52.3,10.2,44.0,5.5,"mazui · bad-tasting"],["0575",3.7,16.1,44.0,6.1,"amai · sweet"],["0278",52.3,16.1,44.0,6.1,"karai · spicy"],["0576",3.7,22.6,44.0,6.1,"atsui · hot"],["0577",52.3,22.6,44.0,6.1,"tsumetai · cold"],["0578",3.7,29.1,44.0,6.1,"koi · strong"],["0579",52.3,29.1,44.0,6.1,"usui · weak"],["0580",3.7,35.6,44.0,5.5,"katai · hard"],["0581",52.3,35.6,44.0,5.5,"yawarakai · soft"],["0582",3.7,41.6,44.0,6.1,"ōi · a lot"],["0583",52.3,41.6,44.0,6.1,"sukunai · a little"],["0584",3.7,48.2,92.6,8.5,"Totemo oishii desu."],["0585",3.7,57.3,92.6,9.1,"Chotto karai desu."],["0573",3.7,66.9,92.6,5.9,"Oishii!"],["0586",3.7,73.3,92.6,5.9,"Meccha umai!"]]]
  ];
  var dlg = document.getElementById('pjLook');
  if (!dlg || !dlg.showModal) return;
  var stage = dlg.querySelector('.pl-stage'), end = dlg.querySelector('.pl-end'), count = dlg.querySelector('.pl-count');
  var prev = dlg.querySelector('.pl-prev'), next = dlg.querySelector('.pl-next');
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var N = PAGES.length + 1, cur = 0, two = false, q = null, turn = null, raf = 0, pages = [], audio = new Audio(), playing = null;

  var sheet = document.createElement('div');   /* holds the pages; zooming scales this one layer */
  sheet.className = 'pl-sheet'; stage.appendChild(sheet); sheet.appendChild(end);

  PAGES.forEach(function (p) {
    var el = document.createElement('div');
    el.className = 'pl-page';
    el.innerHTML = '<div class="pl-frame"><img alt="" decoding="sync" draggable="false"></div>';
    el.querySelector('img').alt = p[0] === 1 ? p[1] : 'Page ' + p[0] + ': ' + p[1];
    p[2].forEach(function (h) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pl-say'; b.dataset.a = h[0];
      b.style.cssText = 'left:' + h[1] + '%;top:' + h[2] + '%;width:' + h[3] + '%;height:' + h[4] + '%';
      b.setAttribute('aria-label', '\u25B6\uFE0E ' + h[5]); b.lang = 'ja-Latn'; b.setAttribute('data-no-i18n', '');
      el.firstChild.appendChild(b);
    });
    sheet.insertBefore(el, end);
    pages.push(el);
  });
  pages.push(end);

  /* ----- layout: one page, or two pages side by side on a wide screen (the cover stands alone on the right) ----- */
  var sp = function (n) { return Math.floor((n + 1) / 2); };
  var shown = function (n) { if (!two) return [n]; var s = sp(n); return s === 0 ? [0] : [2 * s - 1, 2 * s].filter(function (i) { return i < N; }); };
  var step = function (d) { return two ? (sp(cur) + d <= 0 ? (sp(cur) + d < 0 ? -1 : 0) : 2 * (sp(cur) + d) - 1) : cur + d; };
  /* tablets: the buttons move to the empty space beside the page, so the page can use the full height */
  var touch = matchMedia('(pointer: coarse)');
  function layout() {
    if (turn) finish();
    zoomOff();
    var DW = dlg.clientWidth, DH = dlg.clientHeight, both = DW >= 900 && DW > DH;
    dlg.classList.toggle('pl-full', touch.matches && Math.min(DW, DH) >= 600 && (DW - (DH - 8) * 9 / 16 * (both ? 2 : 1)) / 2 >= 68);
    var W = stage.clientWidth, H = stage.clientHeight;
    two = W >= 900 && W > H;
    var w = Math.min(two ? W / 2 - 8 : W - 16, (H - 8) * 9 / 16), h = w * 16 / 9;
    q = { w: w, h: h, t: (H - h) / 2, W: W };
    pages.forEach(function (p, i) {
      var f = p.querySelector('.pl-frame').style;
      f.width = w + 'px'; f.height = h + 'px'; f.top = q.t + 'px';
      f.left = (two ? (i % 2 ? W / 2 - w : W / 2) : (W - w) / 2) + 'px';
      f.borderRadius = !two ? '12px' : i % 2 ? '12px 0 0 12px' : '0 12px 12px 0';
    });
    show();
  }

  /* ----- zoom: two fingers, a double tap, the magnifier button or the mouse wheel; then drag to look around ----- */
  var zin = dlg.querySelector('.pl-zin'), zout = dlg.querySelector('.pl-zout'), mouse = matchMedia('(min-width: 700px) and (hover: hover) and (pointer: fine)');
  var Z = 1, X = 0, Y = 0, MAX = 4;
  function zoomTo(z, px, py, glide) {   /* px, py: the point of the stage that stays in place */
    z = Math.max(1, Math.min(MAX, z));
    X = px - (px - X) * z / Z; Y = py - (py - Y) * z / Z; Z = z; place(glide);
  }
  function place(glide) {
    var W = stage.clientWidth, H = stage.clientHeight, bw = q ? q.w * (two ? 2 : 1) : W, bh = q ? q.h : H;
    var fit = function (v, all, size) { var a = (all - size) / 2; return size * Z <= all ? (all - size * Z) / 2 - a * Z : Math.min(-a * Z, Math.max(all - (a + size) * Z, v)); };
    X = fit(X, W, bw); Y = fit(Y, H, bh);
    if (Z === 1) X = Y = 0;
    sheet.classList.toggle('is-gliding', !!glide && !calm.matches);
    sheet.style.transform = Z === 1 ? '' : 'translate(' + X + 'px,' + Y + 'px) scale(' + Z + ')';
    dlg.classList.toggle('pl-zoomed', Z > 1); zout.disabled = mouse.matches && Z === 1;
  }
  function zoomOff(glide) { Z = 1; place(glide); }
  function load() {
    for (var i = Math.max(0, cur - 3); i < Math.min(PAGES.length, cur + 5); i++) {
      var im = pages[i].querySelector('img');
      if (!im.getAttribute('src')) { im.src = 'images/pocket-japanese-look/p' + ('0' + PAGES[i][0]).slice(-2) + '.webp?v=2'; if (im.decode) im.decode().catch(function () {}); }
    }
  }
  function show() {
    var v = shown(cur);
    pages.forEach(function (p, i) { p.classList.toggle('on', v.indexOf(i) >= 0); });
    label(); load();
  }
  function label() {
    var v = shown(cur);
    count.textContent = (v.length > 1 ? (v[0] + 1) + '\u2013' + (v[1] + 1) : v[0] + 1) + ' / ' + N;
    prev.disabled = v[0] === 0; next.disabled = v[v.length - 1] === N - 1;
  }

  /* ----- sound ----- */
  function quiet() { audio.pause(); if (playing) playing.classList.remove('is-on'); playing = null; }
  function say(b) {
    var again = playing === b; quiet();
    if (again) return;
    playing = b; b.classList.add('is-on');
    audio.src = 'book-audio/a' + b.dataset.a + '.mp3?v=3';
    audio.play().catch(function () { if (playing === b) quiet(); });
  }
  audio.addEventListener('ended', quiet);

  /* ----- the page turn: the sheet folds half-way between its corner and the point the corner is pulled to.
     u = 1: page flat, u = -1: turned right over ----- */
  var rect = function (l, t, w, h) { return [[l, t], [l + w, t], [l + w, t + h], [l, t + h]]; };
  var path = function (p) { return 'path("' + (p.length > 2 ? 'M' + p.map(function (a) { return a[0].toFixed(1) + ' ' + a[1].toFixed(1); }).join('L') + 'Z' : 'M0 0Z') + '")'; };
  function cut(poly, mx, my, nx, ny) {
    var out = [];
    poly.forEach(function (p, i) {
      var r = poly[(i + 1) % poly.length], a = (p[0] - mx) * nx + (p[1] - my) * ny, b = (r[0] - mx) * nx + (r[1] - my) * ny;
      if (a >= 0) out.push(p);
      if ((a > 0 && b < 0) || (a < 0 && b > 0)) { var k = a / (a - b); out.push([p[0] + (r[0] - p[0]) * k, p[1] + (r[1] - p[1]) * k]); }
    });
    return out;
  }
  function begin(n, top) {
    if (turn || n < 0 || n >= N || (two ? sp(n) === sp(cur) : n === cur)) return false;
    var dir = n > cur ? 1 : -1, back = !two && dir < 0, a = shown(cur), b = shown(n), leaf, under, flap, extra = [];
    if (two) {
      leaf = pages[dir > 0 ? a[a.length - 1] : a[0]]; flap = pages[dir > 0 ? b[0] : b[b.length - 1]];
      under = dir > 0 ? pages[b[1]] : (b.length > 1 ? pages[b[0]] : null);
    } else { leaf = pages[back ? n : cur]; under = pages[back ? cur : n]; }
    if (!two) {
      flap = leaf.cloneNode(true); flap.classList.add('is-back'); flap.setAttribute('aria-hidden', 'true'); flap.inert = true;
      sheet.appendChild(flap); extra.push(flap);
    }
    var layer = function (k, z) { var d = document.createElement('div'); d.className = 'pl-layer ' + k; d.style.zIndex = z; d.innerHTML = '<i></i>'; sheet.appendChild(d); extra.push(d); return d; };
    var t = { n: n, dir: dir, back: back, sgn: two ? dir : 1, leaf: leaf, under: under, flap: flap, top: top, dy: 0, extra: extra };
    t.l = two ? (dir > 0 ? q.W / 2 : q.W / 2 - q.w) : (q.W - q.w) / 2; t.hx = two ? q.W / 2 : t.l;
    t.fall = layer('pl-fall', 3); t.shade = layer('pl-shade', 6);
    [under, leaf, flap].forEach(function (p, i) { if (p) { p.classList.add('on', 'is-turning'); p.style.zIndex = [1, 2, 5][i]; } });
    quiet(); turn = t; draw(back ? -1 : 1);
    return true;
  }
  function draw(u) {
    var t = turn, W = q.w, H = q.h, s = t.sgn, hx = t.hx; t.u = u = Math.max(-1, Math.min(1, u));
    var cx = s > 0 ? t.l + W : t.l, cy = t.top ? q.t : q.t + H, far = t.top ? q.t + H : q.t, inw = t.top ? 1 : -1;
    var lift = Math.max(0, Math.min(H * 0.34, H * 0.09 + t.dy * inw * 0.6)) * Math.sin(Math.PI * (1 - u) / 2), x = hx + s * W * u, y = cy + inw * lift;
    [[cy, W], [far, Math.hypot(W, H)]].forEach(function (m) { var d = Math.hypot(x - hx, y - m[0]); if (d > m[1]) { x = hx + (x - hx) * m[1] / d; y = m[0] + (y - m[0]) * m[1] / d; } });
    if (Math.hypot(cx - x, cy - y) < 1) x = cx - s;
    var len = Math.hypot(cx - x, cy - y), nx = (cx - x) / len, ny = (cy - y) / len, mx = (cx + x) / 2, my = (cy + y) / 2;
    var k = 2 * (mx * nx + my * ny), a = 1 - 2 * nx * nx, b = -2 * nx * ny, d = 1 - 2 * ny * ny, e = k * nx, f = k * ny;
    var page = rect(t.l, q.t, W, H), fold = cut(page, mx, my, nx, ny), flat = cut(page, mx, my, -nx, -ny);
    t.leaf.style.clipPath = path(flat);
    if (two) {   /* the mirrored sheet, laid so that the next page reads the right way round */
      t.flap.style.transform = 'matrix(' + [-a, -b, b, d, e + 2 * hx * a, f + 2 * hx * b] + ')';
      t.flap.style.clipPath = path(fold.map(function (p) { return [2 * hx - p[0], p[1]]; }));
    } else {
      t.flap.style.transform = 'matrix(' + [a, b, b, d, e, f] + ')'; t.flap.style.clipPath = path(fold);
      t.flap.style.opacity = t.shade.style.opacity = u < -0.7 ? Math.max(0, (u + 1) / 0.3) : 1;
    }
    var long = 2 * (W + H), deg = Math.atan2(ny, nx) * 180 / Math.PI;
    var strip = function (el, an, w) { el.style.height = long + 'px'; el.style.transform = 'translate(' + mx + 'px,' + (my - long / 2) + 'px) rotate(' + an + 'deg) scaleX(' + w / 100 + ')'; };
    t.shade.style.clipPath = path(fold.map(function (p) { return [a * p[0] + b * p[1] + e, b * p[0] + d * p[1] + f]; })); strip(t.shade.firstChild, deg + 180, len / 2);
    t.fall.style.clipPath = path(fold); strip(t.fall.firstChild, deg, Math.min(len / 2, W * 0.28));
  }
  function settle(ok, ms) {
    var t = turn; if (!t) return;
    if (ok) { cur = t.n; label(); load(); }
    var from = t.u, to = ok !== t.back ? -1 : 1, tap = Math.abs(from) === 1 && from !== to, time = Math.max(180, ms * Math.abs(to - from) / 2), t0 = performance.now();
    var tick = function (now) {
      if (turn !== t) return;
      var p = Math.min(1, Math.max(0, (now - t0) / time)), e = tap ? (p < 0.5 ? 2 * p * p : 1 - Math.pow(2 - 2 * p, 2) / 2) : 1 - Math.pow(1 - p, 2.4);
      draw(from + (to - from) * e);
      if (p < 1) raf = requestAnimationFrame(tick); else finish();
    };
    raf = requestAnimationFrame(tick);
    t.timer = setTimeout(function () { if (turn === t) finish(); }, time + 500);
  }
  function finish() {
    var t = turn; if (!t) return;
    turn = null; cancelAnimationFrame(raf); clearTimeout(t.timer);
    t.extra.forEach(function (x) { x.remove(); });
    [t.leaf, t.under, t.flap].forEach(function (p) { if (p) { p.classList.remove('is-turning'); p.style.transform = p.style.clipPath = p.style.zIndex = p.style.opacity = ''; } });
    show();
  }
  function go(n) {
    if (turn) finish();
    if (n < 0 || n >= N) return;
    zoomOff();
    if (!calm.matches && begin(n, false)) settle(true, 620); else { quiet(); cur = n; show(); }
  }

  /* ----- finger, mouse, keys ----- */
  var clickT = 0, turned = -1e4;
  var fingers = {}, pinch = null, ptype = '', tapT = 0, tapX = 0, tapY = 0;
  var two2 = function () { var k = Object.keys(fingers), a = fingers[k[0]], b = fingers[k[1]], r = stage.getBoundingClientRect(); return { d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2 - r.left, y: (a.y + b.y) / 2 - r.top }; };
  var down = false, sx = 0, sy = 0, lx = 0, lt = 0, vx = 0, axis = '', id = null, moved = false;
  stage.addEventListener('pointerdown', function (e) {
    ptype = e.pointerType;
    if (ptype === 'touch') {
      if (e.isPrimary) fingers = {};
      fingers[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(fingers).length === 2) { if (turn) finish(); down = false; moved = true; tapT = 0; pinch = two2(); return; }
      if (pinch) return;
    }
    if (e.button || (down && e.pointerId !== id)) { if (down && turn) settle(false, 300); down = false; return; }
    if (turn) finish();
    down = true; id = e.pointerId; sx = lx = e.clientX; sy = e.clientY; lt = performance.now(); vx = 0; axis = ''; moved = false;
  });
  addEventListener('pointermove', function (e) {
    if (fingers[e.pointerId]) fingers[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (pinch) {
      if (Object.keys(fingers).length < 2) return;
      var p = two2(); X += p.x - pinch.x; Y += p.y - pinch.y; zoomTo(Z * p.d / pinch.d, p.x, p.y); pinch = p; return;
    }
    if (!down || e.pointerId !== id) return;
    if (Z > 1) {
      if (axis !== 'pan' && Math.hypot(e.clientX - sx, e.clientY - sy) < 6) return;
      axis = 'pan'; moved = true; X += e.clientX - lx; Y += e.clientY - sy; lx = e.clientX; sy = e.clientY; place(); return;
    }
    var dx = e.clientX - sx, dy = e.clientY - sy;
    if (!axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (axis === 'x') { moved = true; if (!calm.matches) begin(step(dx < 0 ? 1 : -1), sy - stage.getBoundingClientRect().top < stage.clientHeight / 2); }
    }
    if (axis !== 'x') return;
    if (turn) { turn.dy = dy; draw(turn.back ? -1 + 2 * dx / q.w : 1 + turn.sgn * dx * (two ? 1 : 1.25) / q.w); }
    var now = performance.now();
    if (now > lt) { vx = (e.clientX - lx) / (now - lt) * 0.6 + vx * 0.4; lx = e.clientX; lt = now; }
  });
  function up(e) {
    delete fingers[e.pointerId];
    if (pinch) {
      var rest = Object.keys(fingers);
      if (rest.length >= 2) { pinch = two2(); return; }
      pinch = null; if (Z < 1.06) zoomOff(true);
      if (rest.length && Z > 1) { down = true; id = +rest[0]; sx = lx = fingers[id].x; sy = fingers[id].y; axis = 'pan'; }   /* the finger that stays moves the page */
      setTimeout(function () { if (!down) moved = false; }, 80);
      return;
    }
    if (!down || e.pointerId !== id) return;
    down = false;
    setTimeout(function () { moved = false; }, 50);
    if (axis !== 'x') return;
    if (turn) {
      var v = performance.now() - lt > 90 ? 0 : -vx * turn.dir, done = turn.back ? (turn.u + 1) / 2 : (1 - turn.u) / 2;
      settle(e.type === 'pointerup' && (v > 0.3 || (done > 0.17 && v > -0.2)), 480);
    } else if (calm.matches && e.type === 'pointerup' && Math.abs(e.clientX - sx) > 40) go(step(e.clientX < sx ? 1 : -1));
  }
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  stage.addEventListener('dragstart', function (e) { e.preventDefault(); });
  stage.addEventListener('click', function (e) {
    if (moved) { moved = false; e.preventDefault(); return; }      /* a drag is not a click */
    if (turn) return;
    if (ptype === 'touch' && !e.target.closest('a, button') && (Z > 1 || e.target.closest('.pl-frame'))) {   /* double tap */
      var now = performance.now(), hit = now - tapT < 350 && Math.hypot(e.clientX - tapX, e.clientY - tapY) < 40, s = stage.getBoundingClientRect();
      tapT = hit ? 0 : now; tapX = e.clientX; tapY = e.clientY;
      if (hit) { if (Z > 1) zoomOff(true); else zoomTo(2, e.clientX - s.left, e.clientY - s.top, true); return; }
    }
    if (ptype === 'mouse' && e.detail > 1) return;   /* the second click of a double click */
    var b = e.target.closest('.pl-say'); if (b) { say(b); return; }
    if (e.target.closest('a, button') || Z > 1) return;
    var f = e.target.closest('.pl-frame');
    if (!f) {
      if (dlg.classList.contains('pl-full')) go(step(e.clientX < stage.clientWidth / 2 ? -1 : 1));   /* beside the page, next to the arrows */
      else if (e.target === stage) dlg.close();
      return;
    }
    if (ptype === 'touch') return;
    var r = stage.getBoundingClientRect(), to = e.clientX < r.left + r.width / 2 ? -1 : 1;
    clearTimeout(clickT); clickT = setTimeout(function () { if (dlg.open && Z === 1) { turned = performance.now(); go(step(to)); } }, 300);   /* wait: it may be a double click */
  });
  /* mouse: double click = the phrase (or the place) grows, double click again = back */
  stage.addEventListener('dblclick', function (e) {
    if (ptype !== 'mouse' || turn || performance.now() - turned < 600 || e.target.closest('a')) return;
    clearTimeout(clickT);
    if (Z > 1) { zoomOff(true); return; }
    if (!e.target.closest('.pl-frame') || e.target.closest('.pl-end')) return;
    var s = stage.getBoundingClientRect(), b = e.target.closest('.pl-say'), r = b && b.getBoundingClientRect(), W = stage.clientWidth;
    if (!r) { zoomTo(2, e.clientX - s.left, e.clientY - s.top, true); return; }
    var z = Math.max(1.5, Math.min(3, W * 0.94 / r.width)), cx = r.left - s.left + r.width / 2, cy = r.top - s.top + r.height / 2;
    Z = z; X = W / 2 - cx * z; Y = stage.clientHeight / 2 - cy * z; place(true);
  });
  /* a mouse wheel zooms (it moves in steps of 120), a trackpad zooms with a pinch and moves with two fingers */
  stage.addEventListener('wheel', function (e) {
    var whole = function (v) { v = Math.abs(v); return v >= 119 && Math.abs(v / 120 - Math.round(v / 120)) < 0.01; };   /* on a 125% or 150% display the steps are smaller by that much */
    var step1 = !e.deltaX && !e.shiftKey && (e.deltaMode === 1 || whole(e.wheelDeltaY) || whole(e.wheelDeltaY * devicePixelRatio));
    var m = e.deltaMode === 1 ? 33 : 1, r = stage.getBoundingClientRect(), d = e.deltaY * m;
    e.preventDefault();
    if (e.ctrlKey || e.metaKey || step1) {
      if (Z === 1 && d > 0) return;
      if (turn) finish();
      zoomTo(Z * Math.exp(-Math.max(-150, Math.min(150, d)) * (Math.abs(d) < 30 ? 0.01 : 0.002)), e.clientX - r.left, e.clientY - r.top);
    } else if (Z > 1) { X -= e.deltaX * m; Y -= d; place(); }
  }, { passive: false });
  dlg.querySelectorAll('.pl-zoom').forEach(function (b) {
    b.addEventListener('click', function () {
      if (turn) finish();
      if (mouse.matches) { zoomTo(b === zin ? Z * 1.4 : Z / 1.4 < 1.03 ? 1 : Z / 1.4, stage.clientWidth / 2, stage.clientHeight / 2, true); return; }   /* computers: - and + like the book */
      if (Z > 1) zoomOff(true); else zoomTo(2, stage.clientWidth / 2, two ? stage.clientHeight / 2 : q.t, true);
      (Z > 1 ? zout : zin).focus({ preventScroll: true });
    });
  });
  dlg.addEventListener('cancel', function (e) { if (Z > 1) { e.preventDefault(); zoomOff(true); } });   /* Esc: first back to normal size */
  prev.addEventListener('click', function () { go(step(-1)); });
  next.addEventListener('click', function () { go(step(1)); });
  dlg.querySelector('.pl-close').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(step(1)); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(step(-1)); }
  });
  dlg.addEventListener('close', function () { if (turn) finish(); zoomOff(); down = false; pinch = null; fingers = {}; quiet(); document.documentElement.classList.remove('pl-open'); });
  addEventListener('resize', function () { if (dlg.open) layout(); });

  document.querySelectorAll('[data-look]').forEach(function (b) {
    b.addEventListener('click', function () {
      cur = 0;
      PAGES.forEach(function (p, i) { if (p[0] === +b.dataset.look) cur = i; });
      document.documentElement.classList.add('pl-open');
      dlg.showModal(); layout(); next.focus({ preventScroll: true });
    });
  });
})();
