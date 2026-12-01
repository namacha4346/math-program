// data/curriculum.json から docs/curriculum.md を生成する
// 使い方: node scripts/build-curriculum-doc.mjs
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("..", import.meta.url);
const data = JSON.parse(readFileSync(new URL("data/curriculum.json", root), "utf8"));
const diff = JSON.parse(readFileSync(new URL("data/difficulty.json", root), "utf8"));
const levelName = Object.fromEntries(diff.levels.map((l) => [l.id, l.name]));
const allLevels = diff.levels.map((l) => l.id);
const out = [];
const p = (s = "") => out.push(s);

p(`# ${data.meta.title}`);
p();
p("> このファイルは `data/curriculum.json` から自動生成しています（`node scripts/build-curriculum-doc.mjs`）。直接編集しないでください。");
p();
p(data.meta.description);
p();
p("## 出典");
p();
for (const s of data.meta.sources) p(`- [${s.name}](${s.url})`);
p();
p(`取得日: ${data.meta.retrieved}`);
p();
p("## 凡例");
p();
p(`- ID: ${data.meta.idRule}`);
for (const [k, v] of Object.entries(data.meta.fields)) p(`- \`${k}\`: ${v}`);
p("- 🖐 は図・座標を動かして調べるインタラクティブ教材の候補");
p("- 難度の記載がない単元は4段階すべてで出題できる");
p();
p(`## 難度（偏差値の目安）※${diff.meta.status}`);
p();
p(diff.meta.description);
p();
p("| 難度 | 偏差値 | 問題の性質 | 小学校 | 中学校 | 高校 |");
p("| --- | --- | --- | --- | --- | --- |");
for (const l of diff.levels) {
  p(`| ${l.name} | ${l.label} | ${l.problemStyle} | ${l.byStage.elementary} | ${l.byStage.junior} | ${l.byStage.high} |`);
}
p();

let unitCount = 0, topicCount = 0;
for (const stage of data.stages) {
  p(`## ${stage.name}`);
  p();
  if (stage.note) { p(`※ ${stage.note}`); p(); }
  for (const g of stage.grades) {
    p(`### ${g.name}（${g.id}）`);
    p();
    let lastDomain = null;
    for (const u of g.units) {
      unitCount++;
      if (u.domain && u.domain !== lastDomain) {
        const dn = stage.id === "elementary" && u.domain === "C"
          ? (["e1", "e2", "e3"].includes(g.id) ? "測定" : "変化と関係")
          : stage.domains[u.domain];
        p(`#### ${u.domain} ${dn}`);
        p();
        lastDomain = u.domain;
      }
      p(`- **${u.name}** \`${u.id}\`${u.interactive ? " 🖐" : ""}`);
      u.topics.forEach((t, i) => { topicCount++; p(`  - ${t} \`${u.id}.${i + 1}\``); });
      if (u.terms) p(`  - 用語・記号: ${u.terms.join("、")}`);
      if (u.notes) p(`  - 取扱い: ${u.notes.join("／")}`);
      if (u.levels) {
        for (const id of u.levels) if (!allLevels.includes(id)) throw new Error(`${u.id}: 不明な難度 ${id}`);
        p(`  - 難度: ${u.levels.map((id) => levelName[id]).join("・")} のみ`);
      }
      if (u.interactive) p(`  - 🖐 ${u.interactive}`);
    }
    p();
    if (g.terms) { p(`〔用語・記号〕 ${g.terms.join("、")}`); p(); }
  }
}
p("## 集計");
p();
p(`- 単元数: ${unitCount}`);
p(`- トピック数: ${topicCount}`);
p();

writeFileSync(new URL("docs/curriculum.md", root), out.join("\n"));
console.log(`docs/curriculum.md を生成しました（単元 ${unitCount} / トピック ${topicCount}）`);
