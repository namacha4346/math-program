import assert from "node:assert/strict";
import { test } from "node:test";
import { makeSet, makeSetBatch, makeSimilarSet } from "../src/set.js";
import { makeSimilar, similarLevel } from "../src/problem.js";
import { themeById } from "../src/sets/index.js";

const param = themeById("m1-3-set-param");
const area = themeById("m1-3-set-area");
const opts = { n: 2, T: 55, target: 0.6, formats: ["normal"] };

test("同じ問題が出たら数値の異なる類題を探し、小問と形式を維持する", () => {
  const original = makeSet(param, opts, 16);
  const similar = makeSimilarSet(param, original, "same", 17);
  assert.ok(similar);
  const structure = (set) => set.subs.map(({ id, format, variant }) => [id, format, variant]);
  assert.deepEqual(structure(similar), structure(original));
  const prompts = (set) => [set.intro, ...set.subs.map(({ question }) => question)];
  assert.notDeepEqual(prompts(similar), prompts(original));
});

test("表示上の正答率が希望の方向に変わる大問だけを類題にする", () => {
  const original = makeSet(area, { ...opts, target: 0.95, formats: undefined }, 3);
  const easier = makeSimilarSet(area, original, "easier", 4);
  assert.ok(!easier || Math.round(easier.mean * 100) > Math.round(original.mean * 100));
  const middle = makeSet(param, opts, 1);
  for (const [action, direction] of [["easier", 1], ["harder", -1]]) {
    const similar = makeSimilarSet(param, middle, action, 2);
    assert.ok(similar);
    assert.ok((Math.round(similar.mean * 100) - Math.round(middle.mean * 100)) * direction > 0);
  }
});

test("出題条件が一種類しかない場合は同じ大問を返さない", () => {
  const constant = { ...param, build: () => ({ r1: -3, r2: 4, c: 12, a0: -7, L: 4 }) };
  const original = makeSet(constant, opts, 1);
  assert.equal(makeSimilarSet(constant, original, "same", 2), null);
});

test("小問の難度の上下限は選べる範囲と一致する", () => {
  const basic = { generatorId: "m1-3-vertex", level: "basic" };
  const advanced = { ...basic, level: "advanced" };
  assert.equal(similarLevel(basic, -1), "basic");
  assert.equal(similarLevel(advanced, 1), "advanced");
  assert.equal(similarLevel(basic, 1, ["basic", "applied"]), "applied");
  assert.equal(makeSimilar(basic, 1, ["basic", "applied"], 2).level, "applied");
});

test("大問をまとめて作るときは設定が違っても同じ問題を飛ばす", () => {
  let seed = 1001;
  const sets = makeSetBatch([param], opts, 5, () => seed++);
  assert.equal(sets.length, 5);
  assert.deepEqual(sets.slice(0, 3).map((set) => set.seed), [1001, 1002, 1003]);
  assert.ok(sets.every((set) => set.seed !== 1004));
  assert.equal(new Set(sets.map((set) => set.promptKey)).size, 5);
});

test("重複しない候補が足りないときは作れた大問だけ返す", () => {
  let seed = 1;
  const constant = { ...param, items: param.items.slice(0, 2),
    build: () => ({ r1: -3, r2: 4, c: 12, a0: -7, L: 4 }) };
  const sets = makeSetBatch([constant], opts, 5, () => seed++);
  assert.equal(sets.length, 1);
  assert.equal(sets[0].subs.length, 2);
});

test("出題形式の制限で小問が足りなくても出せる問題を返す", () => {
  let seed = 1;
  const sets = makeSetBatch([param], { ...opts, n: 5, formats: ["proof"] }, 5, () => seed++);
  assert.equal(sets.length, 4); // この証明問題で使う定数 c は4種類
  assert.ok(sets.every((set) => set.subs.length === 1 && set.short === 1));
});
