# 毎日の作業手順（コンテンツ追加）

このリポジトリでは、予定タスクが毎日1回この手順でコンテンツを追加する。
作業する人（Claude）は、この手順と [ROADMAP.md](ROADMAP.md)、[WORKLOG.md](WORKLOG.md)、[problem-format.md](problem-format.md) に従う。

## 方針（オーナーの決定）

- 頻度：毎日1回
- 反映：テストがすべて通ったら **main に直接プッシュ**（GitHub Pages で即公開される）
- 優先：**数学Ⅱの単元**に大問テーマを増やす（数学Ⅰ・数学A は ROADMAP の項目を 2026-12-18 にすべて完了。2026-12-19 のオーナーの指示で数学Ⅱを追加）
- 問題は「できるだけ創造的に」「同じような問題の羅列にしない」。証明・会話文・穴埋め・記述に使える材料を必ず入れる
- 大問は **流れのある大問** で作る（2026-12-22 オーナー決定）。本文で図形・関数・場面などの設定を与え、小問を解き進めるごとに情報が増え、後の小問が前の小問の結果を使う形にする。単発の問題の集合（小問集合）にしない
- 外部に出すシステムではないので、正答率の実データでの合わせ込みは不要。目安偏差値は見積もりでよい
- 返答・コミットメッセージ・ドキュメントは日本語

## 1回の作業でやること

1. `git pull` で最新にする
2. [ROADMAP.md](ROADMAP.md) の「次にやること」のいちばん上（未完了）を1つ選ぶ（基本は大問テーマ1つ）
3. 大問テーマを作る
   - ファイル：`src/sets/<単元ID>-<短い名前>.js`（例：`src/sets/m1-2-trig.js`）。`src/sets/index.js` に登録する
   - 形は [problem-format.md](problem-format.md) の「大問（テーマ）」「出題形式」のとおり
   - 小問は **6〜9個**。目安偏差値 `b` は 36〜72 くらいに散らす（やさしい計算 → 応用 → 発展）
   - **流れのある大問** にする（`flow: true`。書き方は [problem-format.md](problem-format.md) の「流れのある大問」）
     - 本文（`intro`）で設定を与え、**すべての小問がその設定を使う**（設定と関係のない小問を入れない）
     - 小問は `items` に **問題の流れの順** に並べる（おおむね易しい順にもなるように）
     - 小問の半分以上は、前の小問の結果を使う（`uses`）。使われる小問には結果を述べる `given(ctx)` を書く
     - 解説で前の小問の結果を使うところは `@{小問id}` と書く（「(2) より」または「与えられた条件より」になる）。問題文に「(1)の結果を使って」のような番号は書かない（選ばれ方で番号が変わるため）
     - 前の小問の答えを、後の小問の問題文に書かない（前の小問を出さないときは、仕組みが `given` を問題文の前に置く）
   - 解説の大事な値は `⟦ ⟧` で囲む（穴埋め・会話文の空欄になる）。1つの小問に2〜5か所
   - `mistake`（よくある間違い）を **2つ以上**、`why`（理由説明）を **1つ以上**、証明（`kind: "proof"`）を **1つ以上** 入れる（単元的に不自然なら証明は省いてよい）
   - 共通の設定（ctx）は数値の範囲を広くとり、数百通り以上になるようにする。場面設定（文章題の題材・登場する物）もいくつか用意する
   - 数式は KaTeX 用の TeX。分数は `src/lib/frac.js` の `Q`、式の組み立ては `src/lib/tex.js` を使う
   - グラフを使わない単元は `graph` を書かない（または null を返す）
4. 自動テスト用の `check` を必ず書く
   - 答えは **生成器とは別の方法** で確かめる（数値計算・全数調べ・シミュレーションなど）。生成器と同じ式をなぞるだけの検証は不可
   - 新しい検証の種類は `tests/checks.mjs` に追加する
5. `npm test` を実行し、すべて通るまで直す
6. ドキュメントを更新する
   - `docs/problem-format.md` の大問の表に1行追加（テーマ名・設定の数・小問と目安偏差値）
   - `README.md` の「いまできること」のテーマ一覧
   - `docs/ROADMAP.md` の該当項目に ✅ と日付
   - `docs/WORKLOG.md` に1行（日付・作ったもの・小問数・テスト結果）
7. 品質の記録を更新する：[AGENTS.md](../AGENTS.md) と [品質確保マニュアル](quality-assurance.md) に沿って、`data/quality.json` に今回の単元の記録を追加（または影響する工程を `pending` に戻す）。Claude が確かめた範囲は `note` に書くが、点検工程を `pass` にするのは品質担当（ChatGPT）。分担は [CLAUDE.md](../CLAUDE.md) を参照
8. `node scripts/progress.mjs && node scripts/hiraki.mjs` で進捗データ（`progress/`）を作り直す
9. コミットして main にプッシュ（`git push origin main`、ネットワークエラーは最大4回まで間隔をあけて再試行）
10. 進捗ダッシュボードとひらき帳を更新する（下の「ダッシュボードの更新」「ひらき帳の更新」）
11. 最後に、何を追加したか・テスト結果・気になった点を日本語で短く報告する

## ダッシュボードの更新

オーナーの進捗ダッシュボード：https://claude.ai/artifact/FkB2CF8oFd1E4rbmgPmQfB

1. `Artifact` ツールで `action: "read"`、`url` に上のアドレスを指定して読む（読まないと書き込めない）
2. `progress/roadmap.json`、`progress/worklog.json`、`progress/themes.json` を1つずつ、`Artifact` ツールの publish（`url` に上のアドレス、`asset: true`、`file_path`）でアップロードする。結果に新しい `/_blob/<id>` が出る
3. `ArtifactData` ツール（なければ ToolSearch で読み込む）で `datasets` の `roadmap`・`worklog`・`themes` をそれぞれ `get` して version を見てから、`update` で `source.url` を新しい `/_blob/<id>` に、`updated` を `{ "at": 今の時刻（ISO 形式）, "by": "Claude（毎日の作業）" }` に書きかえる（`if_version` を付ける）
4. 古いファイル（どのデータからも使われなくなったもの）は、**更新のたびに消す**（2026-12-22 オーナー決定）。`Artifact` ツールの `action: "delete"`（`url` と古い id を `path`）か、`claude-artifacts` の `delete_asset` を使う。どのファイルが使われているかは、手順3で書きかえた後の `source.url` で確かめる
   - 作業環境によってツールの名前が違う：`Artifact` / `ArtifactData` がなければ、`claude-artifacts` の `upload_asset`・`db_get`・`db_write`・`delete_asset`（ToolSearch で読み込む）で同じことをする
5. ページ（`files/index.html`）やほかのデータは変えない。ダッシュボードの更新に失敗しても、リポジトリの作業はそのままにして、失敗したことを報告する

## ひらき帳の更新

オーナーのノートアプリ「ひらき帳」：https://claude.ai/artifact/NrHokeHvTaNSEbWh8RQV5S
その中の「📐 数学問題アプリ 進捗」ページ（と、その下の「コンテンツ計画」データベース）を毎回作り直す。

1. `node scripts/hiraki.mjs` を実行する（`progress/*.json` から `progress/hiraki/<id>.json` を作る。`index.json` がページ id の一覧）
2. `Artifact` ツールで `action: "read"`、`url` に上のアドレスを指定して読む
3. `ArtifactData` ツールで `action: "query"`、`collection: "data/users/me/ws/pages"`、`query: { "where": [["mp", "==", true]], "limit": 200 }` を実行し、このアプリが作ったページ（`mp: true` が付いたもの）の id と version を得る
4. `action: "batch"` で、`index.json` の各 id を `op: "set"`、`collection: "data/users/me/ws/pages"`、`file_path: progress/hiraki/<id>.json` で書く。すでにあるページには手順3の version を `if_version` に付ける（新しいページは付けない）。50件を超えるときは分ける
5. 手順3で見つかったのに `index.json` にない id は `op: "delete"`（`if_version` 付き）で消す
6. **`mp: true` が付いていないページは、読まない・書かない・消さない**（オーナー自身のノート）
7. 失敗しても、リポジトリの作業はそのままにして、失敗したことを報告する

## やってはいけないこと

- テストが失敗したままプッシュしない。テストを消す・弱める・飛ばすこともしない
- 入口のパスワード（`src/gate.js`、`src/gate-config.js`）を変えない
- 難度の段階（`data/difficulty.json`）や正答率の計算式（`src/lib/irt.js`）を、オーナーの指示なく変えない
- 既存テーマの小問 id を変えない（類題の作り直しに使っている）
- 1回の作業で直せないほど大きな問題が見つかったら、無理に直さず報告する

## 画面の変更をしたとき

- `src/style.css` や `src/app.js` を変えたら、`index.html` の `?v=` の後ろの値（例：`20261202c`）を新しい値にする。GitHub Pages はブラウザに最大10分古いファイルを使わせるので、値を変えないと直した内容がすぐに届かない

## 作業環境のメモ

- このリポジトリが作業場所にないときは、GitHub の `namacha4346/math-program` を取り込んでから作業する
- テストは Node.js だけで動く（`npm test`）
- 画面や印刷を変えたときは、作業用の環境でローカルサーバーを立ててブラウザで表示と印刷を確かめてよい（2026-12-22 オーナー許可）。手順：
  1. リポジトリを作業用の一時フォルダに写し、写しのほうだけで `node scripts/set-password.mjs <一時パスワード>` を実行する（本物の `src/gate-config.js` は変えない・コミットしない）
  2. KaTeX の CDN（cdnjs）に届かない環境では、写しの `index.html` の KaTeX の読み込み先を、手元の katex（npm の `katex@0.16.9` の `dist`）に書きかえる
  3. 写しで `python3 -m http.server` を起動し、`MATH_TEST_URL`・`MATH_TEST_PASSWORD`・`QA_PDF_DIR`（と必要なら `PLAYWRIGHT_MODULE`）を指定して `node tests/backlog.browser.mjs` を実行する。できた PDF を画像にして目でも確かめる
  4. 作業環境の都合で確認できなかったときは、そのことを報告に書く
