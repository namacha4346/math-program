// オーナーのノートアプリ「ひらき帳」に載せる進捗ページを作る
// 使い方: node scripts/progress.mjs && node scripts/hiraki.mjs
//   progress/hiraki/<id>.json … ひらき帳のページ1つ分（data/users/me/ws/pages/<id> に書く）
// どのページにも mp: true を付ける（このアプリが作ったページの目印。ほかのページには触れない）
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";

const root = new URL("..", import.meta.url);
const load = (n) => JSON.parse(readFileSync(new URL(`progress/${n}.json`, root), "utf8"));
const roadmap = load("roadmap"), worklog = load("worklog"), themes = load("themes");

const APP = "https://namacha4346.github.io/math-program/";
const DASH = "https://claude.ai/artifact/FkB2CF8oFd1E4rbmgPmQfB";
const TOP = "mp_top", PLAN = "mp_plan";
const CREATED = Date.UTC(2026, 11, 1);
const now = Date.now();

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
let bn = 0;
const B = (type, html, extra = {}) => ({ id: `mpb${++bn}`, type, html, indent: 0, ...extra });

// ---------- 集計 ----------
const done = roadmap.filter((r) => r.status === "完了");
const next = roadmap.find((r) => r.status === "次");
const pct = roadmap.length ? Math.round((done.length / roadmap.length) * 100) : 0;
const sum = (k) => themes.reduce((s, t) => s + Number(t[k] || 0), 0);
const last = worklog[0]?.date || "";

// ---------- 計画データベース ----------
const units = [];
for (const r of roadmap) if (!units.some((u) => u.unit === r.unit)) units.push({ unit: r.unit, name: r.unit_name });
const COLORS = ["blue", "purple", "orange", "pink", "brown", "red", "green", "yellow"];
const unitOpt = (u) => `u_${u.replace(/[^\w]/g, "_")}`;
const ST = { "未着手": "st_todo", "次": "st_next", "完了": "st_done" };

const pages = [];
pages.push({
  id: PLAN, mp: true, kind: "db", parent: TOP, space: "me", title: "コンテンツ計画", icon: "🗂️",
  order: 2, created: CREATED, updated: now, blocks: [],
  schema: {
    titleName: "テーマ",
    props: [
      { id: "status", name: "状態", type: "select", options: [
        { id: "st_todo", name: "未着手", color: "gray" }, { id: "st_next", name: "次", color: "yellow" }, { id: "st_done", name: "完了", color: "green" }] },
      { id: "unit", name: "単元", type: "select", options: units.map((u, i) => ({ id: unitOpt(u.unit), name: u.name, color: COLORS[i % COLORS.length] })) },
      { id: "done_on", name: "完成日", type: "date" },
      { id: "no", name: "順番", type: "number" },
    ],
    views: [
      { id: "v_table", name: "テーブル", type: "table" },
      { id: "v_board", name: "ボード", type: "board", groupBy: "status" },
      { id: "v_cal", name: "カレンダー", type: "calendar", dateProp: "done_on" },
    ],
    active: "v_board",
  },
});
let k = 0;
roadmap.forEach((r) => {
  const id = r.no ? `mp_row_${r.no}` : `mp_done_${++k}`;
  const t = themes.find((x) => x.theme.startsWith(r.theme.replace(/（.*$/, "")));
  const blocks = t
    ? [B("bullet", `小問の型 ${t.subs} 個（目安偏差値 ${t.b_min}〜${t.b_max}）`), B("bullet", `証明 ${t.proofs}・誤り指摘 ${t.mistakes}・理由説明 ${t.whys}`), B("bullet", `数値の組み合わせ ${esc(t.settings)} 通り`)]
    : [];
  pages.push({
    id, mp: true, parent: PLAN, space: "me", title: r.theme, icon: r.status === "完了" ? "✅" : r.status === "次" ? "⏳" : "",
    order: (r.no || 0) * 10 + k, created: CREATED, updated: now, blocks,
    props: { status: ST[r.status], unit: unitOpt(r.unit), ...(r.done_on ? { done_on: r.done_on } : {}), ...(r.no ? { no: r.no } : {}) },
  });
});

// ---------- トップページ ----------
const top = [
  B("callout", `<b>達成率 ${pct}%</b>（計画 ${roadmap.length} テーマのうち ${done.length} テーマ完成）<br><b>次に取りかかる</b> ${esc(next ? next.theme : "なし（計画はすべて完成）")}<br><b>最後の作業日</b> ${esc(last)}`, { icon: "📐" }),
  B("p", `完成した大問テーマ ${themes.length} 個・小問の型 ${sum("subs")} 個・証明 ${sum("proofs")}・誤り指摘 ${sum("mistakes")}・理由説明 ${sum("whys")}`),
  B("p", `毎日 13:41 に自動でテーマを1つ追加し、このページも更新されます（最終更新 ${new Date(now).toISOString().slice(0, 16).replace("T", " ")} UTC）。`, { color: "gray" }),
  B("h2", "計画"),
  B("page", "", { page: PLAN }),
  B("h2", "単元ごとの進み具合"),
  ...units.map((u) => {
    const rs = roadmap.filter((r) => r.unit === u.unit), d = rs.filter((r) => r.status === "完了").length;
    const bar = "■".repeat(d) + "□".repeat(rs.length - d);
    return B("bullet", `${esc(u.name)}　${bar}　${d} / ${rs.length}`);
  }),
  B("h2", "作業記録"),
  ...worklog.slice(0, 30).map((w) => B("bullet", `<b>${esc(w.date)}</b>　${esc(w.work)}${w.subs != null ? `（小問 ${w.subs}）` : ""}　${esc(w.test)}`)),
  B("h2", "リンク"),
  B("bookmark", "", { url: APP, title: "数学問題メーカー（アプリ）" }),
  B("bookmark", "", { url: DASH, title: "進捗ダッシュボード" }),
  B("bookmark", "", { url: "https://github.com/namacha4346/math-program", title: "GitHub リポジトリ" }),
];
// ひらき帳の本棚の「開発」の棚に並べる（kind: "event" ＋ cat: "dev"。place は「リンク・置き場所」）
pages.unshift({ id: TOP, mp: true, kind: "event", cat: "dev", place: APP, eventDate: "", parent: null, space: "me", title: "数学問題アプリ 進捗", icon: "📐", order: CREATED, created: CREATED, updated: now, blocks: top });

const dir = new URL("progress/hiraki/", root);
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
for (const p of pages) { const { id, ...doc } = p; writeFileSync(new URL(`${id}.json`, dir), JSON.stringify(doc)); }
writeFileSync(new URL("index.json", dir), JSON.stringify(pages.map((p) => p.id)));
console.log(`progress/hiraki/ に ${pages.length} ページ分を書き出しました`);
