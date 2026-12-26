# OHAYO CENTER (`ohayocenter.com`) サイト専用ルール

このフォルダは **OHAYO CENTER**（オンライン日本語レッスン＆日本語学習教材サイト）の GitHub Pages 用リポジトリです。このフォルダ内で作業するときは、以下のルールに従ってください。

---

## 1. サイト基本情報
- **公開URL**: `https://ohayocenter.com/`
- **GitHub リポジトリ**: `ohayocenter/ohayocenter.github.io`（公開ブランチ: `main`）
- **構成**: ビルドツールを使わない純粋な静的サイト（HTML / CSS / JavaScript を各 `.html` ファイルにまとめる方式）
- **重要ファイル・レイアウト方針**:
  - `CNAME`（独自ドメイン設定: `ohayocenter.com`）は **絶対に削除・変更しない**。
  - `index.html` の **Lesson Course（料金・決済・予約）は既存生徒がすぐ使えるようトップ上部に固定**し、予約リンク・支払いリンク・特定商取引法に基づく表記・プライバシーポリシーなどは明示的な指示がない限り変更しない。
  - 教材ページの下部では **体験レッスン案内を主役** にし、**応援リンク（Stripe Payment Link）は脇役としてその下に残す**。

---

## 2. ファイル構成・命名ルール
- **HTMLページ**: ルート直下に配置する（例: `index.html`, `audioblog.html`, `adj.html`, `idioms.html`, `onomato.html`, `trip-*.html`）。
- **画像ファイル**:
  - 軽量な **`.webp`** 形式を基本とし、容量の大きい `.png` ファイルは置かない（ファビコンの `icon.png` や OGP 画像の `.jpg` などの例外を除く）。
  - テーマ別フォルダ（`images/`, `trip-img/` など）がある場合は既存構成に合わせる。
- **音声ファイル**:
  - 教材ごとの専用フォルダ（`adj-audio/`, `anime-audio/`, `fc-audio/`, `hira-word-audio/`, `kana-audio/`, `kata-word-audio/`, `kata2-word-audio/`, `trip-audio/`, `trip1-audio/` など）に `.mp3` 形式で整理する。
  - Audio Blog 用はルート直下に `vol{番号}-1.mp3` / `vol{番号}-2.mp3` およびサムネイル `vol{番号}.webp` で揃える。
- **ファイル名チェック**:
  - 二重拡張子（例: `.html.html`）や大文字・小文字の不一致によるリンク切れを防ぐため、HTML内の参照パスと実際のファイル名が完全一致しているか必ず確認する。

---

## 3. デザイン・共通仕様
既存の親しみやすい雰囲気を保つため、新規ページ作成や修正時は以下を基本とする。

- **ブランドカラー**:
  - メイン（オレンジ）: `#ff9f43`（`--primary`）
  - 薄い背景オレンジ: `#fff5eb`（`--primary-light`）
  - 見出し・ロゴ文字: `#2c3e50`（`--dark`）
  - 本文文字: `#444`（`--text`）
- **フォント**: Google Fonts の `Noto Sans JP`（本文・ボタン）と `Zen Maru Gothic`（ロゴ・見出し）を使用。学習用の日本語（漢字・例文など）の明朝体は `Sawarabi Mincho` のまま残す。
- **ファビコン**: すべてのページで共通の `icon.png` を指定する（`rel="icon"`, `rel="apple-touch-icon"`, `sizes="192x192"`）。
- **上部ナビゲーション（新規ページ作成時は必ず共通仕様で統一すること）**:
  - `index.html` / `trip-comics.html` 等と **完全に同じ共通ヘッダー** を使用する。
  - `<head>` に `nav-dropdown.js`（`defer`）、`i18n/site-i18n.js`（`defer`）、`site-common.css` を必ず読み込む。
  - `<nav class="ohayo-site-nav" aria-label="Main navigation">` を上部固定（高さ `70px`）で配置し、`OHAYO CENTER` ロゴ＋ `.nav-right`（`data-lang-switch` 属性付き：多言語翻訳スイッチ自動挿入）内に `LESSONS` / `PROFILE` / `MATERIAL` とダークモード切替ボタン（`<button type="button" class="theme-btn" id="themeBtn" data-ohayo-theme="" aria-label="Toggle dark mode">🌙</button>`）を置き、直後に `<script src="site-common.js"></script>` を読み込む。
  - `body.dark-mode` 用の配色変数・スタイルも必ず用意し、ダークモード切替時に文字やカードが読めなくならないようにする。
  - モバイル表示（幅 `600px` 以下）でも文字が折り返されたり横スクロールが発生したりしないようにする。
- **SNS共有設定（OGP / Twitter Card）**:
  - 新規ページ作成・大幅更新時は `og:type`, `og:site_name`（`OHAYO CENTER`）, `og:title`, `og:description`, `og:url`（`https://ohayocenter.com/<ファイル名>`）, `og:image`（標準は `https://ohayocenter.com/og-image-onigiri.jpg`）, `twitter:card`（`summary_large_image`）を設定する。

---

## 4. コンテンツ追加時のチェックポイント
- **新しい教材ページを追加したとき**:
  - `index.html` の該当カテゴリ（Culture & Fun / Travel / Beginner / Intermediate / Advanced）にカードを追加するか確認する。
  - 必要に応じて `index.html` の **What's New（`.update-board`）** の先頭に更新情報を追記する（日付形式: `YYYY.MMM.DD` 例: `2026.NOV.22`）。
- **ページを追加・更新したとき（検索エンジン対策）**:
  - 新しい公開ページは `sitemap.xml` に `<url>` を追加する（テンプレート・リダイレクト用・非公開ページは入れない）。`<head>` には自分自身の URL の `<link rel="canonical">` を入れる。
  - コミット後に `python3 .github/scripts/update_sitemap_lastmod.py` を実行し、`sitemap.xml` の `lastmod`（Git の最終更新日）を更新してコミットする。
  - `main` への push 後、GitHub Pages の公開が成功すると、変更された HTML が IndexNow（Bing など）へ自動送信される（`.github/workflows/indexnow.yml`）。ルートのキー `.txt` ファイルは削除・変更しない。
- **Audio Blog を追加したとき**:
  - `audioblog.html` の `blogPosts` 配列の先頭に新しいエピソードを追加し、対応する `.mp3` と `.webp` が揃っているか確認する。
- **旅行マンガ電子ブック（`trip-comics-book-vol*.html`）を追加したとき**:
  - マンガ本編画像と台本は、YouTube / Instagram 動画アップロード用の Google Drive 公式素材（`01_漫画/ロゴ差し替え/Website` と公式台本 CSV）をそのまま使用し、主人公・ストーリー・マンガ画像を勝手に再生成・変更しない。
  - 付録のビジュアル図鑑イラストは、既存の図鑑テイストに合わせて画像生成（Nano Banana 3）で作成する。
  - 読むモードは共通の `trip-comics-reader.js` / `trip-comics-reader.css` を使用し、巻ごとにコピーしない。
  - 本棚（`trip-comics-books.html`）と 7 言語の `i18n/*/trip-comics-books.json` も合わせて更新する。
- **旅行マンガ電子ブックの作り方（Vol.6 以降。いちばん新しい巻が見本）**:
  - **コピー元**: いちばん新しい `trip-comics-book-vol*.html` をコピーして作る。古い巻や過去のコミットからは作らない。1巻は「マンガ10話＋イラスト図鑑10枚」で、最初の2話と図鑑2枚が無料（`FREE_LIMIT` / `FREE_GUIDES`）。
  - **巻ごとに変えるところ**: `<head>`（title・description・canonical・OGP・Twitter）、`FALLBACK_EPISODES`、`COMIC_DIALOGUES`、`VISUAL_GUIDES`、`STORE_KEY`、`EP_AUDIO_DIR` と音声パス、表紙の文字と画像、`openReader()` の `volLabel` / `coverImg` / `cover`、画面に出る巻番号・話数・説明文。前の巻の番号や文が残っていないか検索して確かめる。
  - **変えないところ**: 決済リンク・購入キー関係（`STRIPE_PAYMENT_LINK` / `VALID_KEY_HASHES` / `GLOBAL_UNLOCK_KEY` / `PASS_KEY_STORE`）。
  - **前の巻とつなぐ**: 前の巻の `NEXT_VOL` と `openReader()` の `nextVol` を新しい巻に向ける。最新巻は両方とも本棚（`trip-comics-books.html`）に向ける。
  - **画像**（`trip-comics-img/`）: マンガ `051.webp`（幅720px）、サムネイル `051-thumb.webp`、図鑑 `v6-guide-1.webp`〜`v6-guide-10.webp`（640×480）、表紙 `book-vol6-cover.webp`（864×1152）。
  - **音声**（`trip-comics-audio-vol6/`、mp3・24kHz・モノラル）: フレーズ `ep51.mp3`、セリフ `ep51-1.mp3`〜（`COMIC_DIALOGUES` と同じ順・同じ数）、図鑑の単語 `v6g01-1.mp3`〜。YouTube 動画があるセリフは動画と同じ音声を使い、ないものだけ Edge の音声にする。
  - **英語訳**: `literal` と `meaning` には、どちらもフレーズの自然な英語訳を入れる（例: 袋はいりません。→ I don't need a bag.）。`meaning` は学習画面・クイズの問題文・印刷用PDFに出るので、豆知識や使い方は入れず `note` / `noteJa` に書く。
  - **マンガモード**: 右から左にめくる本物のマンガ形式（`curl: true`, `rtl: true`）。おまけの扉ページ（写真風の3枚）は共通リーダーが自動で作るので、巻ごとに作らない。
  - **表紙の画面**: マンガモード・学習モード・クイズの下に「本棚に戻る」（`.shelf-btn`）を置く。スマホでは、表紙を開いている間だけ上の Cover ボタンを隠す。
  - **付けないもの**: 「Show to Local（見せるカード）」、「New Episodes Weekly（毎週追加）」の表記、本棚の VOL.1 の王冠。どれもやめたものなので、復活させない。「毎日の無料マンガ動画」の表記は残す。
  - **共通ファイルや画像・音声を差し替えたとき**: 同じ名前のファイルを変えたら、参照している全ページの `?v=数字` を1つ上げる。新しい番号の URL は、公開が終わるまで開かない（古いファイルがキャッシュに残るため）。
  - **公開前の確認**: 全話の音声・画像・訳・クイズ、無料と購入済みの両方、日本語と英語、幅320px・375px・PC。本棚は本が増えると並びが変わるので、PC とスマホの両方で見る。新しい巻は `sitemap.xml` と `index.html` の検索キーワードにも足す。
- **日本旅行あるある4コマのイラスト作成ルール（新規作成・プロンプト作成時）**:
  - **日本人が読みやすい4コマ**（自然なテンポ・余白・吹き出しバランス・文字の見やすさ）を常に頭に入れて作成する。
  - **コマも会話も、11〜50話と同じように右から左へ読む順番にする**：先に話す人とその吹き出しを **右**、答える人とその吹き出しを **左** に置く。
  - **1コマに吹き出しが3つ以上あるときも、右から順に読めるように並べる**。
  - **吹き出しの中の文字は縦書き**にする（英語のセリフを入れるときだけ横書き）。
  - **右下のクレジット表記は必ず `ohayocenter.com` に統一する**：`Gemini Notebook` 等のAI生成ツールロゴは絶対に入れない（入ってしまった場合は必ず `ohayocenter.com` に差し替える）。
  - **オチの方向性**：ほっこりだけで終わらせず、日本旅行あるある＋くすっと笑えるオチを入れる。
- **学習者向けの表記**:
  - 英語の説明文や日本語教材の本文は、海外の学習者にとって自然でわかりやすい表現にする（日本語教材本文や英語UIの言語は、ページ本来の言語に合わせる）。

---

## 5. 編集・GitHub 反映（公開）の安全ルール
- **機密情報の厳禁**: ID・パスワード・APIキー・個人情報・非公開メモなどの機密情報は、**`GEMINI.md` を含むすべてのファイルに絶対に書かない・GitHub へ上げない**こと（このリポジトリは公開リポジトリのため）。
- **作業前の確認**: 編集前に GitHub とのズレ（未取り込みの更新）がないか確認し、古い状態のまま作業を始めない。
- **影響範囲を絞る**: 依頼された箇所以外の既存デザインや動作を勝手に書き換えない。別のリンク切れや不具合を見つけた場合は、勝手に直さずユーザーへ報告して確認する。
- **公開前の承認**: `main` ブランチへのプッシュ（`git push`）はそのまま本番サイト（`ohayocenter.com`）に公開されるため、**変更内容の要約を説明し、ユーザーの許可を得てから実行する**。
- **コミットメッセージ**: 何を更新したか後から見返してわかる簡潔なメッセージにする（例: `Add Audio Blog Vol.8`, `Update index.html links`）。
- **変更後の確認**: HTML・画像・音声のパスミスや、PC・スマホ両方での表示崩れがないかチェックしてから完了報告する。

---

## 6. 別PC（Mac ↔ Windows）への引き継ぎ運用ルール
- **引き継ぎ要約の作成**: ユーザーから「引き継ぎ」「Macに引き継ぎ」「Windowsに引き継ぎ」などと依頼されたら、以下の手順で **そのまま別PCの新しい会話にコピペできる引き継ぎブロック** を作成する。
  1. `git status` を確認し、未コミット・未プッシュの変更があるかチェックする。
  2. `.gitignore` 対象のローカル専用ファイル（例: ローカル作業ツール等）に変更がある場合は、GitHub 同期されないため手動コピー（Google Drive 等）が必要な旨を明記する。
  3. 以下の形式で簡潔に出力する（機密情報・個人情報は書かない）。
     - **日時・作業状況**（完了したこと・最新コミットまたはプッシュ済みかどうか）
     - **手動コピーが必要なローカル専用ファイル**（該当がある場合のみ）
     - **次にやること・注意点**
- **引き継ぎブロックを受け取ったとき**: ユーザーが別PCから引き継ぎブロックを貼って会話を始めたら、編集を始める前にまず `git status` と GitHub 最新との差分（`git pull` の要否）を確認し、準備が整ったら「次にやること」からそのまま作業を再開する。
