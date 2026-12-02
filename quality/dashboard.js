import { GENERATORS } from "../src/generators/index.js";
import { THEMES } from "../src/sets/index.js";

const steps = {
  math: "問題・答え・途中式",
  formats: "出題形式とグラフ",
  similar: "類題と難度",
  batch: "一括生成",
  browser: "ブラウザ・印刷",
  regression: "回帰テスト",
  release: "公開確認",
};
const statuses = {
  complete: "完了",
  release: "公開待ち",
  fixes: "修正待ち",
  progress: "点検中",
  pending: "未点検",
  unsupported: "生成未対応",
};
const checks = { pass: "確認済み", partial: "確認途中", pending: "未点検", na: "対象外" };
const issueStates = { open: "修正待ち", release: "公開待ち", closed: "対応済み" };
const commitBase = "https://github.com/namacha4346/math-program/commit/";

const select = (id) => document.getElementById(id);
function element(tag, text = "", className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}
function badge(key, labels) {
  return element("span", labels[key] || labels.pending, `badge ${key}`);
}
function commitLink(commit) {
  const link = element("a", commit);
  link.href = commitBase + encodeURIComponent(commit);
  return link;
}
function statusOf(supported, record) {
  if (!supported) return "unsupported";
  if (!record) return "pending";
  const issues = record.issues || [];
  const completed = Object.keys(steps).filter((key) => key !== "release").every((key) => {
    const check = record.checks?.[key];
    return check?.state === "pass" || (check?.state === "na" && check.note?.trim());
  });
  if (issues.some(({ state }) => state === "open")) return "fixes";
  if (issues.some(({ state }) => state === "release")) return "release";
  if (completed) return record.checks?.release?.state === "pass" ? "complete" : "release";
  return Object.values(record.checks || {}).some(({ state }) => state !== "pending") ? "progress" : "pending";
}

function makeUnit({ unit, grade, stage, record, status, large, small }) {
  const item = element("details", "", "unit");
  const summary = element("summary");
  const title = element("span", "", "unit-title");
  title.append(element("strong", unit.name), element("span", `${stage.name} / ${grade.name} · ${unit.id}`, "muted"));
  summary.append(title, badge(status, statuses));
  item.append(summary);

  const detail = element("div", "", "detail");
  detail.append(element("p", `生成対応  大問 ${large}テーマ・小問 ${small}生成器`, "muted"));
  if (record) {
    const revision = element("p", `更新日 ${record.updated}  ·  点検対象 `, "muted");
    revision.append(commitLink(record.revision));
    detail.append(revision);
  }
  const checklist = element("dl", "", "checks");
  for (const [key, label] of Object.entries(steps)) {
    const check = record?.checks?.[key];
    const row = element("div", "", "check");
    const title = element("dt", label);
    title.append(badge(check?.state || "pending", checks));
    row.append(title, element("dd", check?.note || "記録なし", "muted"));
    checklist.append(row);
  }
  detail.append(checklist);

  if (record?.issues?.length) {
    const list = element("ul", "", "issues");
    for (const issue of record.issues) {
      const row = element("li");
      row.append(element("strong", issue.title), badge(issue.state, issueStates), element("p", issue.note));
      if (issue.commit) row.append(commitLink(issue.commit));
      list.append(row);
    }
    detail.append(element("h3", "対応事項"), list);
  }
  item.append(detail);
  return item;
}

async function readJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function init() {
  const [curriculum, quality] = await Promise.all([
    readJson("../data/curriculum.json"), readJson("../data/quality.json"),
  ]);
  const units = curriculum.stages.flatMap((stage) => stage.grades.flatMap((grade) => grade.units.map((unit) => {
    const large = THEMES.filter(({ unitId }) => unitId === unit.id).length;
    const small = GENERATORS.filter(({ unitId }) => unitId === unit.id).length;
    const record = quality.units[unit.id];
    return { unit, grade, stage, record, large, small, status: statusOf(large || small, record) };
  })));
  const stageFilter = select("stage"), statusFilter = select("status"), search = select("search");
  for (const stage of curriculum.stages) stageFilter.add(new Option(stage.name, stage.id));
  for (const [key, label] of Object.entries(statuses)) statusFilter.add(new Option(label, key));

  const count = (predicate) => units.filter(predicate).length;
  const stats = select("stats");
  for (const [label, total] of [
    ["全単元", units.length],
    ["完了", count(({ status }) => status === "complete")],
    ["生成対応・未完了", count(({ status }) => status !== "complete" && status !== "unsupported")],
    ["生成未対応", count(({ status }) => status === "unsupported")],
  ]) {
    const tile = element("div", "", "stat");
    tile.append(element("span", label), element("strong", String(total)));
    stats.append(tile);
  }
  stats.hidden = false;

  function render() {
    const query = search.value.trim().normalize("NFKC").toLowerCase();
    const list = units.filter(({ unit, grade, stage, status }) =>
      (!stageFilter.value || stageFilter.value === stage.id)
      && (!statusFilter.value || statusFilter.value === status)
      && `${unit.name} ${grade.name} ${unit.id}`.normalize("NFKC").toLowerCase().includes(query));
    list.sort((a, b) => Number(a.status === "unsupported") - Number(b.status === "unsupported"));
    select("result").textContent = list.length ? `${units.length}単元中 ${list.length}件` : "条件に一致する単元がありません。";
    select("units").replaceChildren(...list.map(makeUnit));
  }
  stageFilter.addEventListener("change", render);
  statusFilter.addEventListener("change", render);
  search.addEventListener("input", render);
  render();
}

init().catch(() => {
  select("result").textContent = "読み込めませんでした。ページを再読み込みしてください。";
});
