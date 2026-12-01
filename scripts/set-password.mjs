// 入口のパスワードを設定する
// 使い方: npm run set-password -- 新しいパスワード
// src/gate-config.js に「ソルト」と「ハッシュ値」だけを書き込む（パスワードそのものは保存しない）
import { createHash, randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";

const pw = process.argv[2];
if (!pw) {
  console.error("使い方: npm run set-password -- 新しいパスワード");
  process.exit(1);
}
const salt = randomBytes(16).toString("hex");
const hash = createHash("sha256").update(`${salt}:${pw}`).digest("hex");
writeFileSync(
  new URL("../src/gate-config.js", import.meta.url),
  `// npm run set-password で自動生成。手で編集しないでください\nexport const SALT = "${salt}";\nexport const HASH = "${hash}";\n`
);
console.log("パスワードを設定しました（src/gate-config.js）。コミットして公開すると反映されます。");
