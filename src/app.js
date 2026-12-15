// 画面の動き
//   大問をつくる：テーマ・小問数・対象偏差値・正答率を決める → 大問を作る → 答え・解説 → 類題 → グラフ
//   小問を練習する：内容・難度・問題数を決める → 小問を作る
import { generatorsOf } from "./generators/index.js";
import { themesOf, themeById } from "./sets/index.js";
import { makeProblem, makeSimilar, similarLevel, LEVEL_ORDER } from "./problem.js";
import { makeSetBatch, makeSimilarSet } from "./set.js";
import { FORMATS, FORMAT } from "./formats.js";
import { createGraph, fmt } from "./lib/graph.js";
import { rich, math } from "./lib/render.js";
import { studentSheetHtml, problemSheetHtml } from "./lib/student.js";

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const pct = (p) => `${Math.round(p * 100)}%`;

const [curriculum, difficulty] = await Promise.all([
  fetch("data/curriculum.json").then((r) => r.json()),
  fetch("data/difficulty.json").then((r) => r.json()),
]);
const LEVELS = Object.fromEntries(difficulty.levels.map((l) => [l.id, l]));
const levelOfDev = (T) => difficulty.levels.find((l) => (l.deviation.min ?? -Infinity) <= T && T < (l.deviation.max ?? Infinity));
// 偏差値の範囲の表示：境目が重ならないように「45〜54」の形にする（55 は「応用」側）
const devRange = (l) => `${l.deviation.min ?? ""}〜${l.deviation.max != null ? l.deviation.max - 1 : ""}`;

const grades = curriculum.stages.flatMap((s) => s.grades.map((g) => ({ ...g, stage: s })));
const unitById = Object.fromEntries(grades.flatMap((g) => g.units.map((u) => [u.id, { ...u, grade: g }])));
const ready = (unitId) => themesOf(unitId).length > 0 || generatorsOf(unitId).length > 0;

const form = $("#setup");
const gradeSel = $("#grade"), unitSel = $("#unit");
const list = $("#problems"), summary = $("#summary");
const graph = createGraph($("#graph"));
const graphTitle = $("#graph-title");
let mode = "set";

// ---------- 学年・単元 ----------
// 学年・科目の表示名：高校の科目には「（高校）」を付ける
const gradeLabel = (g) => (g.stage.id === "high" ? `${g.name}（高校）` : g.name);
const gradeReady = (g) => g.units.some((u) => ready(u.id));
// 作れる学年・科目を上に、準備中のものは下にまとめる（準備中は選べない）
{
  const ok = grades.filter(gradeReady), wait = grades.filter((g) => !gradeReady(g));
  gradeSel.innerHTML =
    `<optgroup label="作れる学年・科目">${ok.map((g) => `<option value="${g.id}">${esc(gradeLabel(g))}</option>`).join("")}</optgroup>` +
    (wait.length ? `<optgroup label="準備中（順に追加しています）">${wait.map((g) => `<option value="${g.id}" disabled>${esc(gradeLabel(g))}</option>`).join("")}</optgroup>` : "");
}

function fillUnits() {
  const g = grades.find((x) => x.id === gradeSel.value);
  const ok = g.units.filter((u) => ready(u.id)), wait = g.units.filter((u) => !ready(u.id));
  unitSel.innerHTML = ok.map((u) => `<option value="${u.id}">${esc(u.name)}</option>`).join("") +
    (wait.length ? `<optgroup label="準備中">${wait.map((u) => `<option value="${u.id}" disabled>${esc(u.name)}</option>`).join("")}</optgroup>` : "");
  if (ok[0]) unitSel.value = ok[0].id;
  fillUnitOptions();
}

function fillUnitOptions() {
  const u = unitById[unitSel.value];
  const ok = u && ready(u.id);
  form.querySelector("button[type=submit]").disabled = !ok;
  const why = $("#why-disabled");
  why.hidden = !!ok;
  why.textContent = ok ? "" : "この学年・単元の問題はまだ準備中です。上の一覧で選べるものから作れます。";
  fillThemes(u);
  fillSingle(u);
  syncDev();
}

// ---------- 大問の設定 ----------
const themeSel = $("#theme"), subCount = $("#sub-count"), dev = $("#dev"), avg = $("#avg"), eachBox = $("#rate-each");

function fillThemes(u) {
  const ths = u ? themesOf(u.id) : [];
  themeSel.innerHTML = ths.length
    ? `<option value="">おまかせ（毎回ランダム）</option>` + ths.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join("")
    : `<option value="">（この単元の大問は準備中）</option>`;
  themeSel.value = ""; // 最初は「おまかせ」：大問を2つ以上作るとテーマが混ざる
  onThemeChange();
}

function currentThemes() {
  const u = unitById[unitSel.value];
  const ths = u ? themesOf(u.id) : [];
  return themeSel.value ? ths.filter((t) => t.id === themeSel.value) : ths;
}

function onThemeChange() {
  const ths = currentThemes();
  $("#theme-desc").textContent = themeSel.value ? themeById(themeSel.value).description : ths.length ? `テーマ：${ths.map((t) => t.name).join("／")}` : "";
  const max = ths.length ? Math.min(...ths.map((t) => t.items.length)) : 0;
  const prev = +subCount.value || 3;
  subCount.innerHTML = Array.from({ length: Math.max(0, max - 1) }, (_, i) => i + 2)
    .map((n) => `<option ${n === Math.min(prev, max) ? "selected" : ""}>${n}</option>`).join("");
  fillEach();
}

// 小問ごとの正答率の入力欄（初期値は、やさしい→むずかしいへ下がっていく値）
function fillEach() {
  const n = +subCount.value || 0;
  eachBox.innerHTML = Array.from({ length: n }, (_, i) => {
    const v = Math.round((90 - (60 * i) / Math.max(1, n - 1)) / 5) * 5;
    return `<label class="slider wide"><span class="name">(${i + 1}) <output>${v}%</output></span>
      <input type="range" min="5" max="95" step="5" value="${v}"></label>`;
  }).join("") + `<p class="muted">小問はやさしい順に並べます。入力した目標は高い順に並べて適用し、結果の各小問に表示します。</p>`;
  eachBox.querySelectorAll("input").forEach((inp) =>
    inp.addEventListener("input", () => { inp.parentElement.querySelector("output").textContent = `${inp.value}%`; }));
}

function syncDev() {
  $("#dev-v").textContent = dev.value;
  const l = levelOfDev(+dev.value);
  const u = unitById[unitSel.value];
  $("#dev-band").textContent = l && u ? `4段階の難度では「${l.name}」（偏差値 ${devRange(l)}）：${l.byStage[u.grade.stage.id]}` : "";
  syncAvg();
}
// 正答率の意味を、いまの値で1文にする
const ratio = (p) => (p % 10 === 0 ? `${p / 10}割` : `${p}%`);
const syncAvg = () => {
  $("#avg-v").textContent = `${avg.value}%`;
  const ex = $("#avg-explain");
  if (ex) ex.textContent = `偏差値${dev.value}くらいの生徒が、大問全体で平均${ratio(+avg.value)}正解できる難しさにします。`;
};
function syncRateMode() {
  const each = form.elements["rate-mode"].value === "each";
  $("#rate-avg").hidden = each;
  eachBox.hidden = !each;
}

themeSel.addEventListener("change", onThemeChange);
subCount.addEventListener("change", fillEach);
dev.addEventListener("input", syncDev);
avg.addEventListener("input", syncAvg);
form.querySelectorAll("input[name=rate-mode]").forEach((r) => r.addEventListener("change", syncRateMode));

// 出題形式のチェック
$("#formats").innerHTML = FORMATS.map((f) =>
  `<label class="chip"><input type="checkbox" name="fmt" value="${f.id}" checked> ${f.name}</label>`).join("");

function setOpts() {
  const each = form.elements["rate-mode"].value === "each";
  return {
    n: +subCount.value,
    T: +dev.value,
    target: each ? [...eachBox.querySelectorAll("input")].map((i) => +i.value / 100) : +avg.value / 100,
    formats: [...form.querySelectorAll("input[name=fmt]:checked")].map((c) => c.value),
    spread: $("#spread").checked,
  };
}

// ---------- 小問練習の設定 ----------
const kindsBox = $("#kinds"), levelBox = $("#levels");
function fillSingle(u) {
  const gens = u ? generatorsOf(u.id) : [];
  if (!gens.length) { kindsBox.innerHTML = `<p class="muted">この単元の問題はまだ準備中です。</p>`; levelBox.innerHTML = ""; return; }
  kindsBox.innerHTML = gens.map((g) => `<label class="chip"><input type="checkbox" name="kind" value="${g.id}" checked> ${esc(g.kind)}</label>`).join("");
  const allowed = u.levels || LEVEL_ORDER;
  const prev = form.elements.level?.value || "standard";
  levelBox.innerHTML = LEVEL_ORDER.filter((id) => allowed.includes(id)).map((id) => {
    const l = LEVELS[id];
    return `<label class="level lv-${id}"><input type="radio" name="level" value="${id}" ${id === prev ? "checked" : ""}>
      <span class="lv-name">${l.name}</span><span class="lv-dev">偏差値 ${devRange(l)}</span>
      <span class="lv-desc">${esc(l.byStage[u.grade.stage.id])}</span></label>`;
  }).join("");
  if (!form.elements.level?.value) levelBox.querySelector("input").checked = true;
}

// ---------- タブ ----------
// タブごとに結果を別々に持つ（切りかえると、そのタブで作った結果に入れかわる）
const results = { set: null, single: null };
form.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => {
  if (b.dataset.mode === mode) return;
  closeGraph();
  results[mode] = { nodes: [...list.childNodes], summary: summary.innerHTML, shown: !$("#result").hidden };
  mode = b.dataset.mode;
  form.querySelectorAll(".tab").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
  $("#set-opts").hidden = mode !== "set";
  $("#single-opts").hidden = mode !== "single";
  const r = results[mode];
  list.replaceChildren(...(r?.nodes || []));
  summary.innerHTML = r?.summary || "";
  $("#result").hidden = !r?.shown;
  closeGraph();
}));

gradeSel.addEventListener("change", fillUnits);
unitSel.addEventListener("change", fillUnitOptions);
gradeSel.value = "m1";
fillUnits();
unitSel.value = "m1-3";
fillUnitOptions();
syncDev(); syncAvg(); syncRateMode();

// ---------- 作成 ----------
form.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const u = unitById[unitSel.value];
  closeGraph(); // スマホでは結果の中にグラフ欄があるので、消す前に戻す
  list.innerHTML = "";
  if (mode === "set") {
    const ths = currentThemes();
    if (!ths.length) { alert("この単元の大問はまだ準備中です"); return; }
    const opts = setOpts(), count = +$("#set-count").value;
    if (!opts.formats.length) { alert("出題形式を1つ以上選んでください"); return; }
    const sets = makeSetBatch(shuffled(ths), opts, count);
    sets.forEach((set, i) => list.append(setCard(set, `大問${i + 1}`)));
    const tgt = Array.isArray(opts.target) ? "小問ごとに指定" : pct(opts.target);
    const counts = sets.map((set) => set.subs.length);
    const min = Math.min(...counts), max = Math.max(...counts);
    const subCountText = !counts.length ? "" : min === max ? `（小問${min}問ずつ）` : `（各大問の小問${min}〜${max}問）`;
    const shortage = sets.length < count
      ? ` <span class="warn">大問${count}つの指定に対し、この条件で重複せずに作れたのは${sets.length}つです。</span>`
      : "";
    summary.innerHTML = `<b>${esc(u.grade.name)}「${esc(u.name)}」</b>　偏差値${opts.T}向け・正答率の目標 ${tgt}・大問${sets.length}つ${subCountText}${shortage}`;
  } else {
    const gens = generatorsOf(u.id).filter((g) => [...form.querySelectorAll("input[name=kind]:checked")].some((c) => c.value === g.id));
    if (!gens.length) { alert("内容を1つ以上選んでください"); return; }
    const level = form.elements.level.value, count = +form.elements.count.value;
    const order = [...gens].sort(() => Math.random() - 0.5);
    for (let i = 0; i < count; i++) list.append(card(makeProblem(order[i % order.length], level), `問${i + 1}`, u));
    summary.innerHTML = `<b>${esc(u.grade.name)}「${esc(u.name)}」</b>　${LEVELS[level].name}（偏差値${devRange(LEVELS[level])}）・${count}問`;
  }
  $("#result").hidden = false;
  $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
});

// ---------- 大問の表示 ----------
const stepsHtml = (steps) => `<ol class="steps">${steps.map((s) => `<li><div>${rich(s.text)}</div>${s.math ? `<div class="math">${math(s.math, true)}</div>` : ""}</li>`).join("")}</ol>`;
const shuffled = (xs) => xs.map((x) => [Math.random(), x]).sort((u, v) => u[0] - v[0]).map((p) => p[1]);

// 形式に合わせた本文（会話・問題の枠・空欄つき解答）
function blocksHtml(blocks) {
  if (!blocks?.length) return "";
  const allFill = blocks.every((b) => b.type === "step");
  return `<div class="blocks${allFill ? " fills" : ""}">${blocks.map((b) => {
    const m = b.math ? `<div class="math">${math(b.math, true)}</div>` : "";
    if (b.type === "say") return `<div class="say"><span class="who">${esc(b.who)}</span><div class="line">${rich(b.text)}${m}</div></div>`;
    if (b.type === "box") return `<div class="qbox">${rich(b.text)}</div>`;
    return `<div class="fill-step">${rich(b.text)}${m}</div>`;
  }).join("")}</div>`;
}
const rubricHtml = (rb) => rb ? `<div class="rubric"><strong>採点の目安（${rb.reduce((s, x) => s + x.pts, 0)}点満点）</strong><ul>${rb.map((x) => `<li><b>${x.pts}点</b> ${rich(x.text)}</li>`).join("")}</ul></div>` : "";
const fmtLabel = (s) => {
  const v = { mistake: "誤りを探す", fill: "空欄", why: "理由", process: "" }[s.variant] || "";
  return `${FORMAT[s.format].name}${v ? `・${v}` : ""}`;
};

// 答えの開け閉め（ボタンの文字は変えず、▾▴ と aria-expanded で表す）
function toggleAns(el, b) {
  const box = el.querySelector(":scope > .ans");
  box.hidden = !box.hidden;
  b.setAttribute("aria-expanded", String(!box.hidden));
}
// 類題のメニュー（押したら閉じる）
const simMenu = (items) => `<details class="menu"><summary class="btn">類題</summary><div class="menu-list">${items.map(([act, d, text, disabled]) => `<button type="button" data-act="${act}"${d != null ? ` data-d="${d}"` : ""}${disabled ? " disabled" : ""}>${text}</button>`).join("")}</div></details>`;

function setCard(set, label) {
  const el = document.createElement("article");
  el.className = "card set";
  el.studentData = { title: `${label}　${set.name}`, intro: set.intro, subs: set.subs, numbered: true }; // 生徒用シートの印刷に使う
  const show = $("#show-rate").checked;
  const T = set.opts.T;
  const each = Array.isArray(set.opts.target) ? [...set.opts.target].sort((a, b) => b - a) : null;
  const tgt = each ? null : set.opts.target;
  const warn = [
    set.short ? `<p class="warn">小問 ${set.opts.n} 問の指定に対し、選んだ出題形式で出せる ${set.short} 問で作りました。</p>` : "",
    show && !set.opts.fixed && set.subs.length && set.gap > 0.08
      ? `<p class="warn">目標の正答率に合う組み合わせがなく、いちばん近いもの（平均 ${pct(set.mean)}）で作りました。</p>` : "",
  ].join("");
  if (!set.subs.length) {
    el.innerHTML = `<header><span class="no">${esc(label)}</span><span class="tag">${esc(set.name)}</span></header><p class="warn">このテーマには、選んだ出題形式で出せる小問がありません。</p>`;
    return el;
  }
  el.innerHTML = `
    <header><span class="no">${esc(label)}</span><span class="tag">${esc(set.name)}</span>
      ${show ? `<span class="rate">偏差値${T}の生徒の正答率（見込み） <b>${pct(set.mean)}</b>${tgt !== null ? `／目標 ${pct(tgt)}` : ""}</span>` : ""}</header>
    ${warn}
    <div class="intro">${rich(set.intro)}</div>
    <ol class="subs">${set.subs.map((s, i) => `<li><span class="sub-no">(${i + 1})</span>
      <div class="sub-q"><span class="fmt">${fmtLabel(s)}</span>${rich(s.question)}${show ? `<span class="sub-rate">（見込み ${pct(s.p)}${each ? `／目標 ${pct(each[i])}` : ""}）</span>` : ""}
      ${blocksHtml(s.blocks)}</div></li>`).join("")}</ol>
    <div class="actions no-print">
      <button type="button" class="btn" data-act="ans" aria-expanded="false">答え・解説</button>
      ${simMenu([["same", null, "数値だけ変える"], ["easier", null, "やさしくする"], ["harder", null, "難しくする"]])}
      ${set.graph ? `<button type="button" class="linkish" data-act="graph">グラフで調べる</button>` : ""}
    </div>
    <div class="ans" hidden>
      <section class="answers">
        <h3>答え</h3>
        <ol class="ans-list">${set.subs.map((s, i) => `<li><span class="sub-no">(${i + 1})</span><div>${s.format === "proof" ? "<span class=\"fmt\">証明</span>" : ""}${rich(s.answer)}</div></li>`).join("")}</ol>
      </section>
      <section class="explain">
        <h3>解説</h3>
        ${set.subs.map((s, i) => `<section class="sub-ans"><h4>(${i + 1})</h4>${stepsHtml(s.steps)}${rubricHtml(s.rubric)}</section>`).join("")}
      </section>
    </div>
    <div class="sim-status no-print" role="status"></div>
    <div class="sims"></div>`;
  const status = el.querySelector(":scope > .sim-status");
  let n = 0;
  el.querySelector(":scope > .actions").addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    const act = b.dataset.act;
    if (act === "ans") { toggleAns(el, b); return; }
    if (act === "graph") { showGraph(set.graph, `${label}のグラフ`, el); return; }
    b.closest("details")?.removeAttribute("open");
    const similar = makeSimilarSet(themeById(set.themeId), set, act);
    const note = { same: "数値を変えた類題", easier: "やさしい類題", harder: "難しい類題" }[act];
    status.textContent = similar ? "" : `この条件では、${note}を作れませんでした。`;
    if (!similar) return;
    const c = setCard(similar, `${label}の類題${++n}`);
    c.classList.add("similar");
    c.querySelector(".tag").textContent = `${note}・${set.name}`;
    el.querySelector(":scope > .sims").append(c);
  });
  return el;
}

// ---------- 小問の表示（練習モード：番号付きのリスト） ----------
function card(p, label, unit) {
  const el = document.createElement("article");
  el.className = "card prob";
  el.studentData = { title: `${label}　${p.kind}`, intro: "", subs: [{ question: p.question, answer: p.answer, steps: p.steps, name: p.kind }] };
  const allowed = unit.levels || LEVEL_ORDER;
  const atMin = similarLevel(p, -1, allowed) === p.level;
  const atMax = similarLevel(p, 1, allowed) === p.level;
  el.innerHTML = `
    <header><span class="no">${esc(label)}</span><span class="tag">${esc(p.kind)}・${LEVELS[p.level].name}</span></header>
    <div class="q">${rich(p.question)}</div>
    <div class="actions no-print">
      <button type="button" class="btn small" data-act="ans" aria-expanded="false">答え・解説</button>
      ${simMenu([["sim", -1, atMin ? "やさしい類題（最低難度）" : "やさしい類題", atMin], ["sim", 0, "同じ難しさの類題"], ["sim", 1, atMax ? "難しい類題（最高難度）" : "難しい類題", atMax]])}
      <button type="button" class="linkish" data-act="graph">グラフで調べる</button>
    </div>
    <div class="ans" hidden>
      <div class="answer"><strong>答え</strong>${rich(p.answer)}</div>
      ${stepsHtml(p.steps)}
    </div>
    <div class="sims"></div>`;
  let simCount = 0;
  el.querySelector(":scope > .actions").addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.dataset.act === "ans") toggleAns(el, b);
    else if (b.dataset.act === "graph") showGraph(p.graph, `${label} のグラフ`, el);
    else if (b.dataset.act === "sim") {
      b.closest("details")?.removeAttribute("open");
      const s = makeSimilar(p, +b.dataset.d, allowed);
      const c = card(s, `${label}の類題${++simCount}`, unit);
      c.classList.add("similar");
      el.querySelector(":scope > .sims").append(c);
    }
  });
  return el;
}

// ---------- グラフ ----------
// グラフの欄は最初は閉じておき、「グラフで調べる」「グラフを自由に動かす」を押したときに開く。
// パソコン幅では右側に、スマホ幅では押した問題のすぐ下に開く。
const panel = $("#graph-panel"), layout = $(".layout");
const narrow = () => matchMedia("(max-width: 899px)").matches;
function openGraph(anchor) {
  panel.hidden = false;
  if (narrow() && anchor) anchor.after(panel);
  else if (panel.parentElement !== layout) layout.append(panel);
  layout.classList.toggle("with-graph", !narrow());
  if (narrow()) panel.scrollIntoView({ behavior: "smooth", block: "start" });
}
function closeGraph() {
  panel.hidden = true;
  layout.classList.remove("with-graph");
  if (panel.parentElement !== layout) layout.append(panel);
}
function showGraph(cfg, title, anchor) {
  graphTitle.textContent = title;
  $("#free-controls").hidden = true;
  $("#free-btn").hidden = false;
  openGraph(anchor);
  graph.set(cfg);
}

// 自由に動かすモード：y = a(x - p)^2 + q
const free = { a: 1, p: 1, q: -2, dom: false, m: -1, n: 2 };
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
function freeConfig() {
  const { a, p, q } = free;
  return {
    f: (x) => a * (x - p) ** 2 + q,
    domain: free.dom ? () => [Math.min(free.m, free.n), Math.max(free.m, free.n)] : undefined,
    drag: { onDrag: (x, y) => { free.p = clamp(x, -6, 6); free.q = clamp(y, -8, 8); syncFree(); } },
    view: { xmin: -8, xmax: 8, ymin: -10, ymax: 10 },
  };
}
function syncFree() {
  for (const k of ["a", "p", "q", "m", "n"]) {
    $(`#free-${k}`).value = free[k];
    $(`#free-${k}-v`).textContent = fmt(free[k]);
  }
  $("#free-m").disabled = $("#free-n").disabled = !free.dom;
  graph.set(freeConfig(), { keepView: true });
}
function freeMode() {
  graphTitle.textContent = "自由に動かす：y = a(x − p)² + q";
  $("#free-controls").hidden = false;
  $("#free-btn").hidden = true; // すでに自由に動かすモードなのでボタンは出さない
  graph.set(freeConfig());
  syncFree();
}
for (const k of ["a", "p", "q", "m", "n"]) {
  $(`#free-${k}`).addEventListener("input", (ev) => {
    let v = +ev.target.value;
    if (k === "a" && v === 0) v = 0.5;
    free[k] = v;
    syncFree();
  });
}
$("#free-dom").addEventListener("change", (ev) => { free.dom = ev.target.checked; syncFree(); });
$("#free-btn").addEventListener("click", freeMode);
$("#graph-open").addEventListener("click", () => { freeMode(); openGraph(null); });
$("#graph-close").addEventListener("click", closeGraph);
// ---------- 印刷：問題用紙と解答・解説を分ける ----------
// 画面の結果を複製して、印刷用の紙面（#print-area）を作る。
//   問題用紙：答え・解説・想定正答率・操作ボタンを外す（生徒に配れる形）
//   解答・解説：答えと解説を開いた形。想定正答率は「表示する」にしているときだけ載せる
function printSheet(kind) {
  const clone = $("#problems").cloneNode(true);
  clone.removeAttribute("id");
  clone.querySelectorAll(".actions, .warn").forEach((e) => e.remove());
  // 正答率の見込みは画面で確かめるためのもの。問題用紙にも解答・解説にも印刷しない
  clone.querySelectorAll(".sub-rate, .rate").forEach((e) => e.remove());
  if (kind === "q") clone.querySelectorAll(".ans").forEach((e) => e.remove());
  else clone.querySelectorAll(".ans").forEach((e) => { e.hidden = false; });
  const sheet = document.createElement("section");
  sheet.className = `sheet sheet-${kind}`;
  const head = document.createElement("header");
  head.className = "sheet-head";
  const h = document.createElement("h1");
  h.textContent = `${$("#summary b")?.textContent || "数学"}　${kind === "q" ? "問題" : "解答・解説"}`;
  head.append(h);
  // 氏名欄は解答にも同じ大きさで置いて（見えなくして）、見出しの高さを問題用紙とそろえる
  const name = document.createElement("p");
  name.className = "sheet-name";
  name.textContent = "　　年　　組　　番　氏名";
  if (kind !== "q") name.style.visibility = "hidden";
  head.append(name);
  sheet.append(head, clone);
  return sheet;
}
// 生徒用シート：問題 → 考え方・注意 → ポイント → 解答（左に式、右に説明）→ 答 → なぜ？
// 画面に出ている大問（類題も含む）を、上から順に1枚の紙面にまとめる
//   kind が "q" のときは、同じ組み方の問題用紙（問題文と形式に合わせた本文だけ）にする
function studentSheet(kind = "s") {
  const sets = [...$("#problems").querySelectorAll("article.card")].map((el) => el.studentData).filter(Boolean);
  const sheet = document.createElement("section");
  sheet.className = `sheet sheet-s${kind === "q" ? " sheet-sq" : ""}`;
  const head = document.createElement("header");
  head.className = "sheet-head";
  const h = document.createElement("h1");
  h.textContent = `${$("#summary b")?.textContent || "数学"}　${kind === "q" ? "問題" : "考え方と解説"}`;
  const name = document.createElement("p");
  name.className = "sheet-name";
  name.textContent = "　　年　　組　　番　氏名";
  head.append(h, name);
  // 見出し（題名・年組番氏名）を2枚目以降の紙にも出すため、表の見出し行（thead）に入れる。
  // 印刷では thead が各ページの上にくり返される
  const page = document.createElement("table");
  page.className = "st-page";
  const thead = page.createTHead().insertRow().insertCell();
  thead.append(head);
  const body = page.createTBody().insertRow().insertCell();
  body.innerHTML = (kind === "q" ? problemSheetHtml : studentSheetHtml)(sets, { math, rich, esc, blocks: blocksHtml });
  sheet.append(page);
  return sheet;
}
$("#print-btn").addEventListener("click", async () => {
  const mode = $("#print-mode").value;
  $("#print-area")?.remove();
  const area = document.createElement("div");
  area.id = "print-area";
  if (mode === "q" || mode === "qa") area.append(studentSheet("q"));
  if (mode === "a" || mode === "qa") area.append(printSheet("a"));
  if (mode === "s") area.append(studentSheet());
  document.body.append(area);
  document.body.classList.add("printing");
  // フォント（明朝など）の読み込みが終わってから印刷する。途中だと代わりの字体で組まれ、行の折り返しがずれる
  try { await document.fonts.ready; } catch { /* 古いブラウザでは待たずに印刷 */ }
  window.print();
});
window.addEventListener("afterprint", () => {
  document.body.classList.remove("printing");
  $("#print-area")?.remove();
});
freeMode();
