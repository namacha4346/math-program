# Claude の作業メモ（math-program）

このリポジトリは、オーナーの依頼で **Claude と ChatGPT が分担して** 進めている。返答・ドキュメント・コミットメッセージは日本語。

## 分担

| 担当 | 内容 | よりどころ |
| --- | --- | --- |
| Claude | 開発：単元・大問テーマの追加（毎日の自動作業）、画面（UI）の改善、オーナーからの個別の依頼 | [docs/SECRETARY.md](docs/SECRETARY.md)、[docs/ROADMAP.md](docs/ROADMAP.md)、[docs/UI-PLAN.md](docs/UI-PLAN.md) |
| ChatGPT | 品質確保：問題・答え・途中式の照合、形式・類題・一括生成・ブラウザ・印刷の点検、回帰テスト、品質ダッシュボードの記録 | [AGENTS.md](AGENTS.md)、[docs/quality-assurance.md](docs/quality-assurance.md)、[data/quality.json](data/quality.json)、`/quality/` |

## Claude が守ること

- 作業の前に必ず `git pull` する（ChatGPT も main に直接コミットしている）。プッシュが拒否されたら、取り込んでから自分の変更を載せ直す。
- ChatGPT が入れた修正・テスト（`tests/quadratic-regressions.test.mjs`、`tests/similar.test.mjs` など）を消したり弱めたりしない。挙動を変える必要があるときは、理由をコミットメッセージに書き、オーナーに報告する。
- `npm test` は ChatGPT の回帰テスト（`node --test ...`）も含めて全部通してからプッシュする。
- 単元や大問テーマを追加・変更したら、[AGENTS.md](AGENTS.md) のとおり `data/quality.json` のその単元の記録を更新する。
  - 新しい単元：記録を追加し、Claude が確かめた範囲（`npm test` の件数など）を `note` に書いたうえで、品質点検の工程は `pending`（未点検）にしておく。`pass` にするのは点検担当（ChatGPT）。
  - 既存の単元を変えたとき：変更が影響する工程を `pending` に戻し、`note` に何を変えたかを書く。
- 画面（`src/app.js`、`src/style.css`、`index.html`）を変えたら、`index.html` の `?v=` の値を新しくする（GitHub Pages の10分のキャッシュ対策）。
- 品質ダッシュボード（`quality/`）と品質確保マニュアルは ChatGPT の担当。直す必要があればオーナーに相談する。
