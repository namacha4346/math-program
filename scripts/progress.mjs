// 進捗ダッシュボード用のデータを作る
// 使い方: node scripts/progress.mjs
//   progress/roadmap.json … 計画の各テーマと状態（完了・次・未着手）
//   progress/worklog.json … 作業記録
//   progress/themes.json  … 実装済みの大問テーマ（小問の数、証明・誤り指摘・理由説明の数、設定の数）
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { THEMES } from "../src/sets/index.js";
import { rng } from "../src/lib/rng.js";
import { formatsOf } from "../src/formats.js";

const root = new URL("..", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const curriculum = JSON.parse(read("data/curriculum.json"));
const unitName = {};
for (const s of curriculum.stages) for (const g of s.grades) for (const u of g.units) unitName[u.id] = `${g.name} ${u.name}`;

// ---------- 計画（ROADMAP.md） ----------
const roadmap = [];
let section = "", unit = "", unitLabel = "";
for (const line of read("docs/ROADMAP.md").split("\n")) {
  if (line.startsWith("## ")) section = line.slice(3).trim();
  const h = line.match(/^### (.+?)（(\w+-\w+)）/);
  if (h) { unitLabel = h[1].trim(); unit = h[2]; continue; }
  const date = (line.match(/\d{4}-\d{2}-\d{2}/) || [])[0] || null;
  if (section.startsWith("完了")) {
    const m = line.match(/^- ✅ (.+?)（(\w+-\w+)）[:：](.+)（\d{4}-/);
    if (m) for (const t of m[3].split("／")) roadmap.push({ no: 0, unit: m[2], unit_name: m[1].trim(), theme: t.trim(), status: "完了", done_on: date });
    continue;
  }
  if (section.startsWith("次にやること")) {
    const m = line.match(/^(\d+)\.\s*(.+)$/);
    if (m) {
      const done = m[2].includes("✅");
      const theme = m[2].replace(/✅/g, "").replace(/（\d{4}-\d{2}-\d{2}）|\(\d{4}-\d{2}-\d{2}\)|\d{4}-\d{2}-\d{2}/g, "").replace(/（[^）]*）$/, "").trim();
      roadmap.push({ no: +m[1], unit, unit_name: unitLabel, theme, status: done ? "完了" : "未着手", done_on: done ? date : null });
    }
  }
}
const next = roadmap.find((r) => r.status === "未着手");
if (next) next.status = "次";

// ---------- 作業記録（WORKLOG.md） ----------
const worklog = [];
for (const line of read("docs/WORKLOG.md").split("\n")) {
  const m = line.match(/^\|\s*(\d{4}-\d{2}-\d{2})\s*\|(.+?)\|(.+?)\|(.+?)\|\s*$/);
  if (m) worklog.push({ date: m[1], work: m[2].trim(), subs: /^\d+$/.test(m[3].trim()) ? +m[3].trim() : null, test: m[4].trim() });
}

// ---------- 実装済みの大問テーマ ----------
const themes = THEMES.map((th) => {
  const ctx = th.build(rng(1));
  const subs = th.items.map((it) => it.make(ctx));
  const seen = new Set();
  for (let s = 1; s <= 3000; s++) seen.add(JSON.stringify(th.build(rng(s)), (k, v) => (typeof v === "function" ? undefined : v)));
  return {
    theme_id: th.id,
    unit: th.unitId,
    unit_name: unitName[th.unitId] || th.unitId,
    theme: th.name,
    subs: th.items.length,
    proofs: subs.filter((s) => s.kind === "proof").length,
    mistakes: subs.filter((s) => s.mistake).length,
    whys: subs.filter((s) => s.why).length,
    fillable: subs.filter((s) => formatsOf(s).includes("fill")).length,
    settings: seen.size >= 3000 ? "3000以上" : String(seen.size),
    b_min: Math.min(...th.items.map((i) => i.b)),
    b_max: Math.max(...th.items.map((i) => i.b)),
  };
});

mkdirSync(new URL("progress/", root), { recursive: true });
for (const [name, rows] of [["roadmap", roadmap], ["worklog", worklog], ["themes", themes]]) {
  writeFileSync(new URL(`progress/${name}.json`, root), JSON.stringify(rows, null, 1) + "\n");
}
console.log(`progress/ を更新しました（計画 ${roadmap.length} 件・作業記録 ${worklog.length} 件・テーマ ${themes.length} 件）`);
