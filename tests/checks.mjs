// 問題の check データを、生成器とは別の方法（数値計算）で確かめる関数
import assert from "node:assert/strict";

const EPS = 1e-9;
export const near = (u, v, msg, tol = 1e-7) => assert.ok(Math.abs(u - v) < tol, `${msg}: ${u} ≠ ${v}`);
const F = ([a, b, c]) => (x) => a * x * x + b * x + c;
const SAMPLE = [-7, -3.5, -1, 0, 0.5, 2, 4.25, 9];

// 定義域での最大・最小を、細かい格子と端点・頂点から求める
export function bruteExt([a, b, c], [m, n]) {
  const f = F([a, b, c]);
  const xs = [m, n];
  for (let i = 1; i < 4000; i++) xs.push(m + ((n - m) * i) / 4000);
  const v = -b / (2 * a);
  if (v > m && v < n) xs.push(v);
  const ys = xs.map(f);
  return { min: Math.min(...ys), max: Math.max(...ys) };
}

export function realRoots([a, b, c]) {
  const D = b * b - 4 * a * c;
  if (D < -EPS) return [];
  if (Math.abs(D) <= EPS) return [-b / (2 * a)];
  const s = Math.sqrt(D);
  return [(-b - s) / (2 * a), (-b + s) / (2 * a)].sort((u, v) => u - v);
}

function rootCond(cond, rs, th) {
  if (cond === "two") return rs.length === 2;
  if (cond === "touch") return rs.length === 1;
  if (cond === "none") return rs.length === 0;
  if (cond === "bothGt") return rs.length === 2 && rs[0] > th;
  if (cond === "bothLt") return rs.length === 2 && rs[1] < th;
  if (cond === "split") return rs.length === 2 && rs[0] < th && rs[1] > th;
  throw new Error(`不明な条件 ${cond}`);
}

export const checks = {
  vertex(c) {
    const f = F(c.coef);
    near(f(c.p), c.q, "頂点の y 座標");
    for (const d of [0.5, 1, 3]) near(f(c.p + d), f(c.p - d), "軸に関して対称");
  },
  vertexParam(c) {
    for (let t = -5; t <= 5; t += 0.5) checks.vertex({ coef: c.coefFn(t), p: c.p(t), q: c.q(t) });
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
  max(c) {
    const e = bruteExt(c.coef, c.domain);
    near(c.v, e.max, "最大値");
    for (const x of c.xs) near(F(c.coef)(x), e.max, "最大となる x");
  },
  paramExtrema(c) {
    for (let t = c.tRange[0]; t <= c.tRange[1]; t += 0.25) {
      const e = bruteExt(c.coefFn(t), c.domainFn(t));
      if (c.min) near(c.min(t), e.min, `最小値 (t=${t})`);
      if (c.max) near(c.max(t), e.max, `最大値 (t=${t})`);
    }
  },
  maxOfMin(c) {
    // m(t) = 定義域での最小値。その最大を細かく調べる
    let best = -Infinity, at = null;
    for (let t = c.tRange[0]; t <= c.tRange[1] + 1e-9; t += 0.01) {
      const m = bruteExt(c.coefFn(t), c.domainFn(t)).min;
      if (m > best) { best = m; at = t; }
    }
    near(c.v, best, "m(a) の最大値", 1e-3);
    near(c.at, at, "最大となる a", 0.02);
  },
  roots(c) {
    const rs = realRoots(c.coef);
    assert.equal(rs.length, c.roots.length, "解の個数");
    rs.forEach((x, i) => near(x, c.roots[i], "解"));
  },
  ineq(c) {
    const f = F(c.coef);
    const ops = { ">": (v) => v > 0, "<": (v) => v < 0, "\\geqq": (v) => v >= 0, "\\leqq": (v) => v <= 0 };
    for (let x = -12; x <= 12; x += 0.25) assert.equal(c.pred(x), ops[c.op](f(x)), `不等式の解 (x=${x}, ${c.op})`);
  },
  domainIneq(c) {
    const [m, n] = c.domain;
    for (let x = m + 0.125; x < n; x += 0.125) assert.equal(c.pred(x), c.truth(x), `不等式の解 (x=${x})`);
  },
  paramRoots(c) {
    for (let t = c.tRange[0]; t <= c.tRange[1]; t += 0.25) {
      assert.equal(c.pred(t), rootCond(c.cond, realRoots(c.coefFn(t)), c.threshold), `条件 ${c.cond} (t=${t})`);
    }
  },
  perimeter(c) {
    for (let x = 0.5; x < c.P; x += 0.5) near(2 * (x + c.width(x)), 2 * c.P, "周の長さ");
  },
  area(c) {
    const f = F(c.coef);
    for (let x = 0.5; x < c.P; x += 0.5) near(f(x), x * (c.P - x), "面積");
    assert.deepEqual(c.range, [0, c.P], "x の範囲");
  },
};

// 文字列の基本チェック
export function checkText(p, where) {
  for (const key of ["question", "answer"]) {
    assert.ok(typeof p[key] === "string" && p[key].length > 0, `${where}: ${key} が空`);
    assert.ok(!/undefined|NaN|\[object/.test(p[key]), `${where}: ${key} に不正な文字列: ${p[key]}`);
    assert.equal((p[key].match(/\$/g) || []).length % 2, 0, `${where}: ${key} の $ の数が奇数`);
  }
  for (const s of p.steps) {
    assert.ok(!/undefined|NaN|\[object/.test(s.text + (s.math || "")), `${where}: 解説に不正な文字列`);
    assert.equal((s.text.match(/\$/g) || []).length % 2, 0, `${where}: 解説の $ の数が奇数`);
  }
}

// グラフ設定の形（src/lib/graph.js が受け取れるか）
export function checkGraph(gr, where) {
  assert.equal(typeof gr.f, "function", `${where}: graph.f`);
  if (gr.domain !== undefined) assert.equal(typeof gr.domain, "function", `${where}: graph.domain は関数`);
  if (gr.param) for (const k of ["name", "min", "max", "step", "value"]) assert.ok(gr.param[k] !== undefined, `${where}: graph.param.${k}`);
  assert.ok(Number.isFinite(gr.f(1.5, gr.param?.value ?? 0)), `${where}: graph.f の値`);
}

export function runCheck(check, where, p) {
  try {
    checks[check.type](check);
  } catch (e) {
    e.message = `${where}\n問題: ${p.question}\n答え: ${p.answer}\n${e.message}`;
    throw e;
  }
}
