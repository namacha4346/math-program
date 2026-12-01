// 大問テーマの小問が正しい答えを出しているか、正答率の組み合わせ選びが目標に合うかを確かめる
// 実行: node tests/sets.test.mjs
import assert from "node:assert/strict";
import { THEMES } from "../src/sets/index.js";
import { rng } from "../src/lib/rng.js";
import { pCorrect, selectItems } from "../src/lib/irt.js";
import { makeSet } from "../src/set.js";
import { runCheck, checkText, checkGraph, near } from "./checks.mjs";

// --- 想定正答率の式 ---
near(pCorrect(50, 50), 0.5, "偏差値 = 目安偏差値 なら 50%");
assert.ok(pCorrect(60, 50) > 0.8 && pCorrect(60, 50) < 0.9, "偏差値が10高いと 80〜90%");
assert.ok(pCorrect(40, 50) < 0.2, "偏差値が10低いと 20% 未満");

// --- 各テーマの全小問を検証 ---
let n = 0;
for (const th of THEMES) {
  const ids = new Set();
  for (const it of th.items) {
    assert.ok(!ids.has(it.id), `${th.id}: 小問IDの重複 ${it.id}`);
    ids.add(it.id);
    assert.ok(it.b >= 30 && it.b <= 80, `${th.id}/${it.id}: 目安偏差値 ${it.b}`);
  }
  for (let seed = 1; seed <= 300; seed++) {
    const ctx = th.build(rng(seed));
    const where0 = `${th.id} / seed ${seed}`;
    assert.ok(!/undefined|NaN/.test(th.intro(ctx)), `${where0}: 導入文`);
    checkGraph(th.graph(ctx), where0);
    for (const it of th.items) {
      const where = `${where0} / ${it.id}`;
      const p = it.make(ctx);
      checkText(p, where);
      runCheck(p.check, where, p);
      n++;
    }
  }
}

// --- 組み合わせ選び ---
const r = rng(1);
for (const th of THEMES) {
  // 平均正答率の指定：届く目標ならおおむね合う
  for (const T of [40, 50, 60, 70]) {
    for (const target of [0.3, 0.5, 0.7]) {
      const s = selectItems(th.items, 3, T, target, r);
      const ps = th.items.map((it) => pCorrect(T, it.b)).sort((u, v) => u - v);
      const reachable = target >= (ps[0] + ps[1] + ps[2]) / 3 && target <= (ps.at(-1) + ps.at(-2) + ps.at(-3)) / 3;
      if (reachable) assert.ok(s.gap < 0.1, `${th.id}: T=${T} 目標${target} → ${s.mean.toFixed(2)}`);
      for (let i = 1; i < s.items.length; i++) assert.ok(s.items[i].b >= s.items[i - 1].b, "やさしい順に並ぶ");
    }
  }
  // 小問ごとの指定
  const s = selectItems(th.items, 3, 55, [0.9, 0.6, 0.3], r);
  assert.ok(s.ps[0] > s.ps[1] && s.ps[1] > s.ps[2], "小問ごとの正答率が下がっていく");
  // makeSet：小問固定で作り直すと同じ小問になる
  const a = makeSet(th, { n: 3, T: 55, target: 0.6 }, 123);
  const b = makeSet(th, { n: 3, T: 55, target: 0.6, itemIds: a.subs.map((x) => x.id) }, 456);
  assert.deepEqual(a.subs.map((x) => x.id), b.subs.map((x) => x.id), "小問を固定した類題");
}

console.log(`OK: 大問の小問 ${n} 問と、正答率の組み合わせ選びを検証しました`);
