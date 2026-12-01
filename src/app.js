// 画面の動き：条件を選ぶ → 問題を作る → 答え・解説 → 類題 → グラフで調べる
import { generatorsOf } from "./generators/index.js";
import { makeProblem, makeSimilar, LEVEL_ORDER } from "./problem.js";
import { createGraph, fmt } from "./lib/graph.js";
import { rich, math } from "./lib/render.js";

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const [curriculum, difficulty] = await Promise.all([
  fetch("data/curriculum.json").then((r) => r.json()),
  fetch("data/difficulty.json").then((r) => r.json()),
]);
const LEVELS = Object.fromEntries(difficulty.levels.map((l) => [l.id, l]));

// 学年・科目と単元の一覧
const grades = curriculum.stages.flatMap((s) => s.grades.map((g) => ({ ...g, stage: s })));
const unitById = Object.fromEntries(grades.flatMap((g) => g.units.map((u) => [u.id, { ...u, grade: g }])));

const form = $("#setup");
const gradeSel = $("#grade"), unitSel = $("#unit"), kindsBox = $("#kinds"), levelBox = $("#levels");
const list = $("#problems"), summary = $("#summary");
const graph = createGraph($("#graph"));
const graphTitle = $("#graph-title");

gradeSel.innerHTML = curriculum.stages
  .map((s) => `<optgroup label="${esc(s.name)}">${s.grades.map((g) => {
    const ready = g.units.some((u) => generatorsOf(u.id).length);
    return `<option value="${g.id}">${esc(g.name)}${ready ? "" : "（準備中）"}</option>`;
  }).join("")}</optgroup>`)
  .join("");

function fillUnits() {
  const g = grades.find((x) => x.id === gradeSel.value);
  unitSel.innerHTML = g.units
    .map((u) => {
      const ready = generatorsOf(u.id).length > 0;
      return `<option value="${u.id}" ${ready ? "" : "disabled"}>${esc(u.name)}${ready ? "" : "（準備中）"}</option>`;
    })
    .join("");
  const first = g.units.find((u) => generatorsOf(u.id).length);
  if (first) unitSel.value = first.id;
  fillUnitOptions();
}

function fillUnitOptions() {
  const u = unitById[unitSel.value];
  const ready = u && generatorsOf(u.id).length > 0;
  form.querySelector("button[type=submit]").disabled = !ready;
  if (!ready) {
    kindsBox.innerHTML = `<p class="muted">この学年・科目の問題はまだ準備中です。</p>`;
    levelBox.innerHTML = "";
    return;
  }
  kindsBox.innerHTML = generatorsOf(u.id)
    .map((g) => `<label class="chip"><input type="checkbox" name="kind" value="${g.id}" checked> ${esc(g.kind)}</label>`)
    .join("");
  const allowed = u.levels || LEVEL_ORDER;
  const prev = form.elements.level?.value || "standard";
  levelBox.innerHTML = LEVEL_ORDER.filter((id) => allowed.includes(id))
    .map((id) => {
      const l = LEVELS[id];
      return `<label class="level lv-${id}"><input type="radio" name="level" value="${id}" ${id === prev ? "checked" : ""}>
        <span class="lv-name">${l.name}</span><span class="lv-dev">偏差値 ${l.label}</span>
        <span class="lv-desc">${esc(l.byStage[u.grade.stage.id])}</span></label>`;
    })
    .join("");
  if (!form.elements.level?.value) levelBox.querySelector("input").checked = true;
}

gradeSel.addEventListener("change", fillUnits);
unitSel.addEventListener("change", fillUnitOptions);
gradeSel.value = "m1";
fillUnits();
unitSel.value = "m1-3";
fillUnitOptions();

// ---------- 問題の作成と表示 ----------
form.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const u = unitById[unitSel.value];
  const gens = generatorsOf(u.id).filter((g) => [...form.querySelectorAll("input[name=kind]:checked")].some((c) => c.value === g.id));
  if (!gens.length) { alert("内容を1つ以上選んでください"); return; }
  const level = form.elements.level.value, count = +form.elements.count.value;
  // 選んだ内容から順番に（並びはランダムに）出す
  const order = [...gens].sort(() => Math.random() - 0.5);
  const probs = Array.from({ length: count }, (_, i) => makeProblem(order[i % order.length], level));
  summary.innerHTML = `${esc(u.grade.name)}「${esc(u.name)}」 ／ ${LEVELS[level].name}（偏差値 ${LEVELS[level].label}） ／ ${count}問`;
  list.innerHTML = "";
  probs.forEach((p, i) => list.append(card(p, `問${i + 1}`, u)));
  $("#result").hidden = false;
  $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
});

function card(p, label, unit) {
  const el = document.createElement("article");
  el.className = "card prob";
  const lv = LEVELS[p.level];
  el.innerHTML = `
    <header><span class="no">${esc(label)}</span><span class="badge lv-${p.level}">${lv.name}</span><span class="tag">${esc(p.kind)}</span></header>
    <div class="q">${rich(p.question)}</div>
    <div class="actions no-print">
      <button type="button" class="btn" data-act="ans">答え・解説</button>
      <button type="button" class="btn" data-act="graph">グラフで調べる</button>
      <span class="sim">類題：
        <button type="button" class="btn small" data-act="sim" data-d="-1">やさしく</button>
        <button type="button" class="btn small" data-act="sim" data-d="0">同じ難度</button>
        <button type="button" class="btn small" data-act="sim" data-d="1">むずかしく</button>
      </span>
    </div>
    <div class="ans" hidden>
      <div class="answer"><strong>答え</strong> ${rich(p.answer)}</div>
      <ol class="steps">${p.steps.map((s) => `<li><div>${rich(s.text)}</div>${s.math ? `<div class="math">${math(s.math, true)}</div>` : ""}</li>`).join("")}</ol>
    </div>
    <div class="sims"></div>`;
  let simCount = 0;
  el.querySelector(".actions").addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.dataset.act === "ans") {
      const box = el.querySelector(".ans");
      box.hidden = !box.hidden;
      b.textContent = box.hidden ? "答え・解説" : "答えを隠す";
    } else if (b.dataset.act === "graph") {
      showProblemGraph(p, label);
    } else if (b.dataset.act === "sim") {
      const s = makeSimilar(p, +b.dataset.d, unit.levels || LEVEL_ORDER);
      const note = { "-1": "やさしく", 0: "同じ難度", 1: "むずかしく" }[b.dataset.d];
      const c = card(s, `${label}の類題${++simCount}（${note}）`, unit);
      c.classList.add("similar");
      el.querySelector(".sims").append(c);
    }
  });
  return el;
}

// ---------- グラフ ----------
function showProblemGraph(p, label) {
  graphTitle.innerHTML = `${esc(label)} のグラフ`;
  $("#free-controls").hidden = true;
  graph.set(p.graph);
  if (matchMedia("(max-width: 899px)").matches) $("#graph-panel").scrollIntoView({ behavior: "smooth" });
}

// 自由に動かすモード：y = a(x - p)^2 + q
const free = { a: 1, p: 1, q: -2, dom: false, m: -1, n: 2 };
function freeConfig() {
  const { a, p, q } = free;
  return {
    f: (x) => a * (x - p) ** 2 + q,
    domain: free.dom ? () => [Math.min(free.m, free.n), Math.max(free.m, free.n)] : undefined,
    drag: { onDrag: (x, y) => { free.p = clamp(x, -6, 6); free.q = clamp(y, -8, 8); syncFree(); } },
    view: { xmin: -8, xmax: 8, ymin: -10, ymax: 10 },
  };
}
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
function syncFree() {
  for (const k of ["a", "p", "q", "m", "n"]) {
    const inp = $(`#free-${k}`);
    inp.value = free[k];
    $(`#free-${k}-v`).textContent = fmt(free[k]);
  }
  $("#free-m").disabled = $("#free-n").disabled = !free.dom;
  graph.set(freeConfig(), { keepView: true });
}
function freeMode() {
  graphTitle.textContent = "自由に動かす：y = a(x − p)² + q";
  $("#free-controls").hidden = false;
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
$("#print-btn").addEventListener("click", () => window.print());
freeMode();
