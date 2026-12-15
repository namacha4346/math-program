import assert from "node:assert/strict";
import { test } from "node:test";
import { rng } from "../src/lib/rng.js";
import { applyFormat, formatsOf } from "../src/formats.js";
import { themeById } from "../src/sets/index.js";

const item = (themeId, itemId, seed, override = {}) => {
  const theme = themeById(themeId);
  return theme.items.find(({ id }) => id === itemId).make({ ...theme.build(rng(seed)), ...override });
};
const visible = (p, fmt) => JSON.stringify(applyFormat(p, fmt, rng(1), "fill").blocks);

test("分散の誤答例は正答と一致しない", () => {
  const p = item("m1-4-set-stats", "transform", 129);
  assert.match(p.answer, /分散 \$40\$/);
  assert.equal(p.mistake, undefined);
});

test("相関の符号は個数ではなく偏差の積の和で決める", () => {
  const p = item("m1-4-set-corr", "dev-sign", 1);
  assert.match(p.steps.at(-1).text, /積の和/);
  for (const fmt of ["fill", "dialogue"]) assert.doesNotMatch(visible(p, fmt), /正：|負：/);
});

test("仮説検定の境目は空欄の前に答えを出さない", () => {
  const p = item("m1-4-set-test", "min-k", 1);
  for (const fmt of ["fill", "dialogue"]) assert.doesNotMatch(visible(p, fmt), /回以上では 50/);
});

test("見せるだけの証明の空欄を出さず、正六角形の根拠を示す", () => {
  assert.deepEqual(formatsOf(item("mA-1-set-triangle", "tri-proof", 1)), ["proof"]);
  assert.match(item("mA-1-set-solid", "section", 1, { sec: "hex", sa: 2 }).steps[0].text, /中心.*距離/);
});

test("2円の関係を見て接線の本数を考えさせる", () => {
  const p = item("mA-1-set-circle", "two-circles", 1, { two: { rel: "int", r1: 5, r2: 3, d: 2 } });
  assert.match(p.answer, /内接/);
  assert.doesNotMatch(visible(p, "fill"), /外接 3 本|内接 1 本/);
});

test("乱数の各ヒストグラムはちょうど1000セット", async () => {
  const { simulate } = await import("../src/sets/m1-4-test.js");
  for (const [n, p] of [[16, 0.5], [24, 0.5], [18, 1/6]]) for (let seed=0; seed<300; seed++) {
    const counts = simulate(rng(seed), n, p);
    assert.equal(counts.reduce((a,b)=>a+b), 1000);
    assert.ok(counts.every(n=>Number.isInteger(n) && n>=0));
  }
});

test("反復試行の集計分布は解析値と一致する範囲に入る", async () => {
  const { simulate } = await import("../src/sets/m1-4-test.js");
  const bins = [0, 0, 0];
  for (let seed = 0; seed < 100; seed++) simulate(rng(seed), 2, 0.5).forEach((n, i) => bins[i] += n);
  for (const [i, expected] of [25000, 50000, 25000].entries()) assert.ok(Math.abs(bins[i] - expected) < 1000);
});

test("全実装テーマで一括生成と類題の主要条件が崩れない", async () => {
  const { THEMES } = await import("../src/sets/index.js");
  const { makeSet, makeSetBatch, makeSimilarSet } = await import("../src/set.js");
  for (const th of THEMES) for (const T of [35, 55, 75]) {
    let seed = 1;
    const opts = { n: 4, T, target: [0.8, 0.65, 0.5, 0.35] };
    const batch = makeSetBatch([th], opts, 5, () => seed++);
    const where = th.id + "/" + T;
    assert.equal(batch.length, 5, where);
    assert.equal(new Set(batch.map(s => s.promptKey)).size, batch.length, where);
    assert.ok(batch.every(s => s.subs.length === 4), where);
    const set = makeSet(th, opts, 18);
    for (const [direction, sign] of [["easier", 1], ["harder", -1]]) {
      const other = makeSimilarSet(th, set, direction, 30);
      if (other) {
        assert.equal(other.subs.length, set.subs.length, where);
        assert.ok(sign * (Math.round(other.mean * 100) - Math.round(set.mean * 100)) > 0, where);
      }
    }
    const similar = makeSimilarSet(th, set, "same", 30);
    if (similar) {
      assert.notEqual(similar.promptKey, set.promptKey, where);
      const key = sub => [sub.id, sub.format, sub.variant, sub.similarKey];
      assert.deepEqual(similar.subs.map(key), set.subs.map(key), where);
    }
  }
});
