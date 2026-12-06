import assert from "node:assert/strict";
import { test } from "node:test";
import { applyFormat } from "../src/formats.js";
import { rng } from "../src/lib/rng.js";
import { makeSet, makeSetBatch, makeSimilarSet } from "../src/set.js";
import { themeById } from "../src/sets/index.js";

const trig = themeById("m1-2-set-trig");
const laws = themeById("m1-2-set-laws");
function question(theme, id, seed, format, variant) {
  const item = theme.items.find((candidate) => candidate.id === id);
  return applyFormat(item.make(theme.build(rng(seed))), format, rng(seed), variant);
}

test("補角・余角の複合式は係数がマイナス1でも括弧を付ける", () => {
  for (const seed of [4, 9]) {
    const q = question(trig, "complement", seed, "normal");
    assert.match(q.question, / - \\left\(\\(?:sin|cos) .+ [+-] \\(?:sin|cos) .+\\right\)\$$/);
  }
});

test("三角比の穴埋め・会話文で既知の値を空欄にせず、短い答えも再掲しない", () => {
  for (const format of ["fill", "dialogue"]) {
    const sym = question(trig, "sym-diff", 1, format, "fill");
    assert.equal(sym.blocks.filter(({ text }) => text.includes("\\boxed{\\text{イ}}")).length, 2);
    assert.ok(!sym.blocks.some(({ text }) => text.includes("\\sin \\theta - \\cos \\theta > 0")));
    const comp = question(trig, "complement", 1, format, "fill");
    assert.doesNotMatch(comp.answer, /[ア-コ]：\$1\$/);
    for (const [seed, visible] of [[1, "\\frac{1}{\\cos \\theta}"], [3, "2"]]) {
      const proof = question(trig, "identity-proof", seed, format, "fill");
      assert.ok(!proof.answer.includes(`：$${visible}$`));
    }
    const range = question(laws, "obtuse-range", 1, format, "fill");
    assert.ok(range.blocks.at(-1).text.includes("\\boxed{\\text{ア}} < x <"));
    assert.doesNotMatch(range.blocks.at(-1).text, /\$1 < x </);
  }
});

test("記述の理由に対して、その理由を解説し、作図を指示する", () => {
  const sign = question(trig, "obtuse-others", 1, "written", "why");
  assert.match(sign.steps.map(({ text }) => text).join(""), /第2象限/);
  assert.doesNotMatch(sign.steps.map(({ text }) => text).join(""), /tan/);
  const drawing = question(laws, "ambiguous", 1, "written", "why");
  assert.match(drawing.question, /図をかき/);
  assert.match(drawing.steps.map(({ text }) => text).join(""), /半直線と2点で交わる/);
  const proof = question(laws, "shape-proof", 4, "proof");
  assert.ok(!proof.rubric.some(({ text }) => /\$u\^2/.test(text)));
  assert.match(question(trig, "equation", 5, "normal").steps[1].text, /上半平面に向かう半直線/);
});

test("数値のない証明を別の証明に取り替えない", () => {
  for (const [theme, seed] of [[trig, 1], [laws, 3]]) {
    const original = makeSet(theme, { n: 3, T: 55, target: 0.6, formats: ["proof"] }, seed);
    assert.equal(makeSimilarSet(theme, original, "same", seed + 1), null);
  }
});

test("候補のある難度変更は、目標が元の問題に近すぎても作成できる", () => {
  for (const [theme, T, target, action, direction] of [
    [trig, 55, 0.1, "easier", 1],
    [laws, 35, 0.6, "harder", -1],
  ]) {
    const original = makeSet(theme, { n: 2, T, target, formats: ["normal"] }, 1);
    const similar = makeSimilarSet(theme, original, action, 101);
    assert.ok(similar);
    assert.equal(similar.subs.length, 2);
    assert.ok(similar.subs.every(({ format }) => format === "normal"));
    assert.ok(direction * (Math.round(similar.mean * 100) - Math.round(original.mean * 100)) > 0);
  }
});

test("証明だけの一括生成では乱数で見つからない既知の候補を補う", () => {
  let seed = 45;
  const sets = makeSetBatch([trig], { n: 3, T: 55, target: 0.6, formats: ["proof"] }, 5, () => seed++);
  assert.equal(sets.length, 4);
  assert.equal(new Set(sets.map(({ promptKey }) => promptKey)).size, 4);
});

const area = themeById("m1-2-set-area");

test("面積と内接円の空欄は与えられた値や後の行で答えが見えない", () => {
  for (const format of ["fill", "dialogue"]) {
    const ratio = question(area, "bisector-ratio", 1, format, "fill");
    assert.doesNotMatch(ratio.answer, /：\$[36]\$/);
    const side = question(area, "area-to-side", 1, format, "fill");
    const [, label] = side.answer.match(/([ア-コ])：\$2\$/) ?? [];
    assert.ok(label, side.answer);
    const box = `\\boxed{\\text{${label}}}`;
    const math = side.blocks.map(({ math }) => math ?? "").join(" ");
    assert.ok(math.includes(`c = ${box}`));
    assert.ok(math.includes(`${box}^2`));
    assert.ok(math.includes(`\\cdot ${box} \\cdot`));
    for (const [seed, conclusion] of [[1, "\\frac{1}{2} r (a + b + c)"], [5, "\\sin\\theta"]]) {
      const proof = question(area, "formula-proof", seed, format, "fill");
      assert.ok(!proof.answer.includes(`：$${conclusion}$`));
    }
  }
});

test("面積公式の証明は数値変更で別の公式にせず、一括生成では3題出せる", () => {
  const opts = { n: 3, T: 55, target: 0.6, formats: ["proof"] };
  const original = makeSet(area, opts, 1);
  assert.equal(makeSimilarSet(area, original, "same", 2), null);
  const batch = makeSetBatch([area], opts, 5, () => 1);
  assert.equal(batch.length, 3);
  assert.equal(new Set(batch.map(({ promptKey }) => promptKey)).size, 3);
});

test("面積テーマで指定の難度方向の候補が見つかる", () => {
  for (const [T, target, action, direction] of [[35, 0.6, "harder", -1], [55, 0.1, "easier", 1]]) {
    const original = makeSet(area, { n: 2, T, target, formats: ["normal"] }, 1);
    const similar = makeSimilarSet(area, original, action, 101);
    assert.ok(similar);
    assert.ok(direction * (Math.round(similar.mean * 100) - Math.round(original.mean * 100)) > 0);
  }
});

const survey = themeById("m1-2-set-survey");
const solid = themeById("m1-2-set-solid");

test("測量の高さを求める問題と公式の証明でBの位置を指定する", () => {
  assert.match(question(survey, "two-points", 7, "normal").question, /B は A と根もと H の間/);
  const proof = question(survey, "formula-proof", 1, "fill");
  assert.match(proof.question, /B は A と根もと H の間/);
  assert.ok(!proof.answer.includes("：$\\tan\\beta - \\tan\\alpha$"));
});

test("測量の穴埋めでは設問と同じ数値をそのまま空欄にしない", () => {
  for (const format of ["fill", "dialogue"]) {
    for (const [id, seed, value] of [["elev-height", 2, "9"], ["river", 3, "70"], ["two-ships", 2, "20"]]) {
      const problem = question(survey, id, seed, format, "fill");
      assert.ok(!problem.answer.includes(`：$${value}$`), problem.answer);
    }
  }
});

test("測量と空間図形の記述理由の解説は設問の理由に対応する", () => {
  const ships = question(survey, "two-ships", 2, "written", "why");
  assert.match(ships.steps[0].text, /錯角/);
  assert.ok(ships.steps.every(({ math }) => !math));
  const plane = question(solid, "plane-distance", 1, "written", "why");
  assert.match(plane.question, /直方体.*頂点 B から3点 A、C、F/);
  assert.match(plane.steps[0].text, /同じ四面体 ABCF/);
  assert.ok(plane.steps.every(({ math }) => !math));
  assert.match(question(solid, "insphere", 1, "written", "why").steps[0].text, /半径/);
});

test("四面体の底面積を体積の式でも同じ空欄で示す", () => {
  for (const format of ["fill", "dialogue"]) {
    const problem = question(solid, "corner-volume", 1, format, "fill");
    const [, label] = problem.answer.match(/([ア-コ])：\$3\$/) ?? [];
    assert.ok(label, problem.answer);
    const box = `\\boxed{\\text{${label}}}`;
    assert.ok(problem.blocks.some(({ math }) => math?.includes(`\\cdot ${box} \\cdot`)));
  }
});

test("測量と空間図形の難度変更で候補を見つけられる", () => {
  for (const theme of [survey, solid]) {
    const original = makeSet(theme, { n: 2, T: 35, target: 0.6, formats: ["normal"] }, 1);
    const harder = makeSimilarSet(theme, original, "harder", 101);
    assert.ok(harder);
    assert.ok(Math.round(harder.mean * 100) < Math.round(original.mean * 100));
  }
});
