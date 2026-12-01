// 二次関数の小問の生成器が正しい答えを出しているかを、数値計算で別に確かめる
// 実行: node tests/m1-3.test.mjs
import assert from "node:assert/strict";
import gens from "../src/generators/m1-3.js";
import { rng } from "../src/lib/rng.js";
import { Q } from "../src/lib/frac.js";
import { runCheck, checkText, checkGraph } from "./checks.mjs";

// 分数クラスの簡単な確認
assert.equal(new Q(6, -4).tex(), "-\\frac{3}{2}");
assert.equal(new Q(1, 2).add(new Q(1, 3)).tex(), "\\frac{5}{6}");

let n = 0;
for (const g of gens) {
  for (const level of g.levels) {
    for (let seed = 1; seed <= 300; seed++) {
      const where = `${g.id} / ${level} / seed ${seed}`;
      const p = g.generate(level, rng(seed));
      checkText(p, where);
      checkGraph(p.graph, where);
      runCheck(p.check, where, p);
      n++;
    }
  }
}
console.log(`OK: 小問 ${n} 問を検証しました`);
