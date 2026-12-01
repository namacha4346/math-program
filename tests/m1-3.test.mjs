// 二次関数の生成器が正しい答えを出しているかを、数値計算で別に確かめる
// 実行: node tests/m1-3.test.mjs
import assert from "node:assert/strict";
import gens from "../src/generators/m1-3.js";
import { rng } from "../src/lib/rng.js";
import { Q } from "../src/lib/frac.js";

const EPS = 1e-9;
const near = (u, v, msg) => assert.ok(Math.abs(u - v) < 1e-7, `${msg}: ${u} ≠ ${v}`);
const F = ([a, b, c]) => (x) => a * x * x + b * x + c;
const SAMPLE = [-7, -3.5, -1, 0, 0.5, 2, 4.25, 9];

// 定義域での最大・最小を、細かい格子と端点・頂点から求める（答えとは別の方法）
function bruteExt([a, b, c], [m, n]) {
  const f = F([a, b, c]);
  const xs = [m, n];
  for (let i = 1; i < 4000; i++) xs.push(m + ((n - m) * i) / 4000);
  const v = -b / (2 * a);
  if (v > m && v < n) xs.push(v);
  const ys = xs.map(f);
  return { min: Math.min(...ys), max: Math.max(...ys) };
}

function realRoots([a, b, c]) {
  const D = b * b - 4 * a * c;
  if (D < -EPS) return [];
  if (Math.abs(D) <= EPS) return [-b / (2 * a)];
  const s = Math.sqrt(D);
  return [(-b - s) / (2 * a), (-b + s) / (2 * a)].sort((u, v) => u - v);
}

const checks = {
  vertex(c) {
    const f = F(c.coef);
    near(f(c.p), c.q, "頂点の y 座標");
    for (const d of [0.5, 1, 3]) near(f(c.p + d), f(c.p - d), "軸に関して対称");
  },
  translate(c) {
    const f = F(c.orig), g = F(c.ans);
    for (const x of SAMPLE) near(g(x), f(x - c.s) + c.t, "平行移動");
  },
  inverse(c) {
    const f = F([1, c.b, c.c]);
    const g = (x) => f(x - c.s) + c.t;
    const h = c.sym === "x" ? (x) => -g(x) : (x) => -g(-x);
    const fin = F(c.fin);
    for (const x of SAMPLE) near(h(x), fin(x), "移動をたどった結果");
  },
  extrema(c) {
    if (!c.domain) {
      const [a, b] = c.coef;
      const v = F(c.coef)(-b / (2 * a));
      if (a > 0) { near(c.min.v, v, "最小値"); assert.equal(c.max, null); }
      else { near(c.max.v, v, "最大値"); assert.equal(c.min, null); }
      return;
    }
    const e = bruteExt(c.coef, c.domain);
    near(c.min.v, e.min, "最小値");
    near(c.max.v, e.max, "最大値");
    for (const x of c.min.xs) near(F(c.coef)(x), e.min, "最小となる x");
    for (const x of c.max.xs) near(F(c.coef)(x), e.max, "最大となる x");
  },
  paramExtrema(c) {
    for (let t = c.tRange[0]; t <= c.tRange[1]; t += 0.25) {
      const e = bruteExt(c.coefFn(t), c.domainFn(t));
      if (c.min) near(c.min(t), e.min, `最小値 (a=${t})`);
      if (c.max) near(c.max(t), e.max, `最大値 (a=${t})`);
    }
  },
  roots(c) {
    const rs = realRoots(c.coef);
    assert.equal(rs.length, c.roots.length, "解の個数");
    rs.forEach((x, i) => near(x, c.roots[i], "解"));
  },
  ineq(c) {
    const f = F(c.coef);
    const ops = { ">": (v) => v > 0, "<": (v) => v < 0, "\\geqq": (v) => v >= 0, "\\leqq": (v) => v <= 0 };
    for (let x = -12; x <= 12; x += 0.25) {
      assert.equal(c.pred(x), ops[c.op](f(x)), `不等式の解 (x=${x}, ${c.op})`);
    }
  },
  paramRoots(c) {
    for (let t = c.tRange[0]; t <= c.tRange[1]; t += 0.25) {
      const rs = realRoots(c.coefFn(t));
      let truth;
      if (c.cond === "two") truth = rs.length === 2;
      else if (c.cond === "touch") truth = rs.length === 1;
      else if (c.cond === "none") truth = rs.length === 0;
      else if (c.cond === "bothGt") truth = rs.length === 2 && rs[0] > c.threshold;
      else if (c.cond === "bothLt") truth = rs.length === 2 && rs[1] < c.threshold;
      else if (c.cond === "split") truth = rs.length === 2 && rs[0] < c.threshold && rs[1] > c.threshold;
      assert.equal(c.pred(t), truth, `条件 ${c.cond} (t=${t})`);
    }
  },
};

// 分数クラスの簡単な確認
assert.equal(new Q(6, -4).tex(), "-\\frac{3}{2}");
assert.equal(new Q(1, 2).add(new Q(1, 3)).tex(), "\\frac{5}{6}");

let n = 0;
for (const g of gens) {
  for (const level of g.levels) {
    for (let seed = 1; seed <= 300; seed++) {
      const p = g.generate(level, rng(seed));
      for (const key of ["question", "answer"]) {
        assert.ok(typeof p[key] === "string" && p[key].length > 0, `${g.id}/${level}/${seed}: ${key} が空`);
        assert.ok(!/undefined|NaN|\[object/.test(p[key]), `${g.id}/${level}/${seed}: ${key} に不正な文字列: ${p[key]}`);
        assert.equal((p[key].match(/\$/g) || []).length % 2, 0, `${g.id}/${level}/${seed}: $ の数が奇数`);
      }
      // グラフ設定の形（src/lib/graph.js が受け取れるか）
      const gr = p.graph;
      assert.equal(typeof gr.f, "function", `${g.id}/${level}/${seed}: graph.f`);
      if (gr.domain !== undefined) assert.equal(typeof gr.domain, "function", `${g.id}/${level}/${seed}: graph.domain は関数`);
      if (gr.param) for (const k of ["name", "min", "max", "step", "value"]) assert.ok(gr.param[k] !== undefined, `${g.id}/${level}/${seed}: graph.param.${k}`);
      assert.ok(Number.isFinite(gr.f(1.5, gr.param?.value ?? 0)), `${g.id}/${level}/${seed}: graph.f の値`);
      for (const s of p.steps) assert.ok(!/undefined|NaN|\[object/.test(s.text + (s.math || "")), `${g.id}/${level}/${seed}: 解説に不正な文字列`);
      try {
        checks[p.check.type](p.check);
      } catch (e) {
        e.message = `${g.id} / ${level} / seed ${seed}\n問題: ${p.question}\n答え: ${p.answer}\n${e.message}`;
        throw e;
      }
      n++;
    }
  }
}
console.log(`OK: ${n} 問を検証しました`);
