// 大問テーマの小問が正しい答えを出しているか、正答率の組み合わせ選びが目標に合うかを確かめる
// 実行: node tests/sets.test.mjs
import assert from "node:assert/strict";
import { THEMES } from "../src/sets/index.js";
import { rng } from "../src/lib/rng.js";
import { pCorrect, selectItems } from "../src/lib/irt.js";
import { makeSet } from "../src/set.js";
import { formatsOf, variantsOf, applyFormat } from "../src/formats.js";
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
    const gr = th.graph ? th.graph(ctx) : null; // グラフのない単元（三角比・確率など）は null
    if (gr) checkGraph(gr, where0);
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
  // makeSet：小問と形式を固定して作り直すと、同じ小問・同じ形式になる
  const a = makeSet(th, { n: 3, T: 55, target: 0.6 }, 123);
  const b = makeSet(th, { n: 3, T: 55, target: 0.6, fixed: a.subs.map((x) => ({ id: x.id, format: x.format, variant: x.variant })) }, 456);
  assert.deepEqual(a.subs.map((x) => x.id + x.format), b.subs.map((x) => x.id + x.format), "小問と形式を固定した類題");
}

// --- 出題形式の変換 ---
const LEFT = /⟦|⟧|undefined|NaN|\[object/;
const balanced = (s, where) => assert.equal(((s || "").match(/\$/g) || []).length % 2, 0, `${where}: $ の数が奇数: ${s}`);
let nf = 0;
for (const th of THEMES) {
  for (let seed = 1; seed <= 60; seed++) {
    const ctx = th.build(rng(seed));
    for (const it of th.items) {
      const sub = it.make(ctx);
      for (const f of formatsOf(sub)) {
        for (const v of variantsOf(sub, f)) {
          const where = `${th.id}/${it.id}/seed ${seed}/${f}/${v}`;
          const o = applyFormat(sub, f, rng(seed), v);
          for (const s of [o.question, o.answer, ...o.blocks.map((b) => b.text), ...o.steps.map((s) => s.text)]) {
            assert.ok(!LEFT.test(s || ""), `${where}: 変換し残し: ${s}`);
            balanced(s, where);
          }
          for (const s of [...o.blocks.map((b) => b.math), ...o.steps.map((s) => s.math)]) assert.ok(!LEFT.test(s || ""), `${where}: 数式に変換し残し`);
          if (f === "fill" || (f === "dialogue" && v === "fill")) {
            assert.ok(/ア：/.test(o.answer), `${where}: 穴埋めの答え`);
            const body = o.blocks.map((b) => (b.text || "") + " " + (b.math || "")).join(" ");
            const labels = new Set([...body.matchAll(/\\boxed\{\\text\{(.)\}\}/g)].map((m) => m[1]));
            assert.ok(labels.size >= 1 && labels.size <= 4, `${where}: 空欄の数 ${labels.size}`);
            // 空欄にした答え（3文字以上）が、本文のほかの場所にそのまま出ていない
            for (const m of o.answer.matchAll(/[ア-コ]：\$(.+?)\$/g)) {
              if (m[1].length >= 3) assert.ok(!body.includes(m[1]), `${where}: 空欄の答え ${m[1]} が本文に見えている`);
            }
          }
          if (f === "written" || f === "proof") {
            assert.ok(o.rubric?.length >= 2, `${where}: 採点の目安`);
            assert.ok(o.rubric.every((x) => x.pts > 0 && !LEFT.test(x.text)), `${where}: 採点の目安の中身`);
          }
          if (f === "dialogue") assert.ok(o.blocks.some((b) => b.type === "say"), `${where}: 会話がある`);
          nf++;
        }
      }
    }
  }
}

// --- 形式の割り当てと、同じような問題の羅列を防ぐしくみ ---
for (const th of THEMES) {
  const avoid = { items: new Set(), formats: new Map() };
  const sets = [];
  for (let i = 0; i < 4; i++) {
    const s = makeSet(th, { n: 4, T: 55, target: 0.6, avoid }, 1000 + i);
    for (const x of s.subs) { avoid.items.add(x.id); avoid.formats.set(x.format, (avoid.formats.get(x.format) || 0) + 1); }
    sets.push(s);
  }
  // 形式は1つの大問の中でばらける
  for (const s of sets) assert.ok(new Set(s.subs.map((x) => x.format)).size >= 2, `${th.id}: 形式がばらけていない ${s.subs.map((x) => x.format)}`);
  // 4つの大問の小問の組み合わせがすべて同じにはならない
  assert.ok(new Set(sets.map((s) => s.subs.map((x) => x.id).join())).size >= 2, `${th.id}: 4つの大問が同じ小問の組み合わせ`);
  // 証明だけを選ぶと、証明問題だけになる
  const p = makeSet(th, { n: 3, T: 55, target: 0.6, formats: ["proof"] }, 7);
  assert.ok(p.subs.length >= 1 && p.subs.every((x) => x.format === "proof"), `${th.id}: 証明だけ`);
}

console.log(`OK: 大問の小問 ${n} 問、出題形式の変換 ${nf} 通り、正答率の組み合わせ選び・形式の割り当てを検証しました`);
