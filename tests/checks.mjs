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

const rad = (d) => (d * Math.PI) / 180;

// 「-\frac{2\sqrt{5}}{3}」「\sqrt{3}」「\frac{1}{\sqrt{2}}」「-7」などの TeX を数値に直す
export function texNum(s) {
  let t = String(s).trim(), sg = 1;
  if (t.startsWith("-")) { sg = -1; t = t.slice(1).trim(); }
  const atom = (x) => {
    const m = x.trim().match(/^(\d*)(?:\\sqrt\{(\d+)\})?$/);
    assert.ok(m && (m[1] !== "" || m[2]), `数として読めない TeX: ${s}`);
    return (m[1] === "" ? 1 : +m[1]) * (m[2] ? Math.sqrt(+m[2]) : 1);
  };
  const f = t.match(/^\\frac\{([^{}]*(?:\{\d+\})?)\}\{([^{}]*(?:\{\d+\})?)\}$/);
  return sg * (f ? atom(f[1]) / atom(f[2]) : atom(t));
}

// 区間 (a, b) で g(x) = 0 となる x をすべて求める（細かく区切って符号の変化・ほぼ0の点を探し、二分法）
function solveIn(g, a, b, N = 3600) {
  const out = [];
  const push = (x) => { if (!out.some((y) => Math.abs(y - x) < 1e-6)) out.push(x); };
  const h = (b - a) / N;
  for (let i = 0; i < N; i++) {
    let lo = a + i * h, hi = lo + h;
    if (i === 0) lo += 1e-9;
    if (i === N - 1) hi -= 1e-9;
    const gl = g(lo), gh = g(hi);
    if (!Number.isFinite(gl) || !Number.isFinite(gh)) continue;
    if (Math.abs(gl) < 1e-12) { push(lo); continue; }
    if (gl * gh > 0) continue;
    if (Math.abs(gl - gh) > 1e3) continue; // tan の不連続点
    for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; }
    push((lo + hi) / 2);
  }
  return out.sort((u, v) => u - v);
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
  fixedPoint(c) {
    // a の値にかかわらず点を通る
    for (let t = -6; t <= 6; t += 0.5) near(F(c.coefFn(t))(c.pt[0]), c.pt[1], `定点を通る (a=${t})`);
    // ほかの x では a によって値が変わる（定点はただ1つ）
    for (const x of [-2, 0, 1, 3]) assert.ok(Math.abs(F(c.coefFn(0))(x) - F(c.coefFn(1))(x)) > 1e-9, "定点はただ1つ");
  },
  uniqueCommon(c) {
    // 2つの放物線 A(x-p)^2+q の差は一次式 → 共有点はただ1つ
    const [A1, p1, q1] = c.f, [A2, p2, q2] = c.g;
    const f = (x) => A1 * (x - p1) ** 2 + q1, g = (x) => A2 * (x - p2) ** 2 + q2;
    near(f(c.pt[0]), c.pt[1], "共有点は C 上");
    near(g(c.pt[0]), c.pt[1], "共有点は C' 上");
    const h = (x) => f(x) - g(x);
    near(h(0) - 2 * h(1) + h(2), 0, "差が一次式");
    assert.ok(Math.abs(h(1) - h(0)) > 1e-9, "差の傾きが 0 でない");
  },
  existsAt(c) {
    for (let a = c.aRange[0]; a <= c.aRange[1]; a += 0.25) {
      assert.ok(c.x > c.r1 && c.x < c.r2, "① を満たす");
      assert.ok((c.x - c.m) * (c.x - a) <= 0, `② を満たす (a=${a})`);
    }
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
  reflect(c) {
    const f = F(c.orig), g = F(c.ans);
    const h = { x: (x) => -f(x), y: (x) => f(-x), o: (x) => -f(-x) }[c.sym];
    for (const x of SAMPLE) near(g(x), h(x), `対称移動 (${c.sym})`);
  },
  translateReflect(c) {
    const f = F(c.orig), g = F(c.ans);
    const m = (x) => f(x - c.s) + c.t;
    const h = { x: (x) => -m(x), y: (x) => m(-x), o: (x) => -m(-x) }[c.sym];
    for (const x of SAMPLE) near(g(x), h(x), "平行移動してから対称移動");
  },
  moveThrough(c) {
    // C を (s, t) だけ平行移動した放物線が2点を通るか
    const f = (x) => c.A * (x - c.p) ** 2 + c.q;
    const g = (x) => f(x - c.s) + c.t;
    for (const [x, y] of c.pts) near(g(x), y, "移動後の放物線が点を通る");
  },
  tangentThrough(c) {
    assert.equal(c.answers.length, 2, "答えは2つ");
    for (const co of c.answers) {
      assert.equal(co[0], c.A, "x^2 の係数は変わらない");
      assert.equal(realRoots(co).length, 1, "x 軸に接する");
      near(F(co)(c.x0), c.y0, "点を通る");
    }
    assert.notDeepEqual(c.answers[0], c.answers[1], "2つの答えは異なる");
  },
  paramIneq(c) {
    for (let a = -4; a <= 6; a += 0.25)
      for (let x = -6; x <= 8; x += 0.25) assert.equal(c.pred(a, x), c.truth(a, x), `不等式の解 (a=${a}, x=${x})`);
  },
  existsX(c) {
    for (let a = c.m - 4; a <= c.r2 + 3; a += 0.25) {
      let ok = false;
      for (let x = c.r1 - 2; x <= c.r2 + 2 && !ok; x += 0.001) {
        ok = x > c.r1 && x < c.r2 && (x - c.m) * (x - a) <= 0;
      }
      assert.equal(c.pred(a), ok, `同時に満たす x の存在 (a=${a})`);
    }
  },
  intCount(c) {
    for (let a = c.m - 4; a <= c.r2 + 3; a += 0.25) {
      let n = 0;
      for (let x = c.r1 - 5; x <= c.r2 + 5; x++) if (x > c.r1 && x < c.r2 && (x - c.m) * (x - a) <= 0) n++;
      assert.equal(c.pred(a), n === c.count, `整数解の個数 (a=${a}, ${n}個)`);
    }
  },
  perimeter(c) {
    for (let x = 0.5; x < c.P; x += 0.5) near(2 * (x + c.width(x)), 2 * c.P, "周の長さ");
  },
  // --- 三角比（m1-2）：答えの TeX を数値に直し、Math.sin などで求めた値と比べる ---
  trigValues(c) {
    const th = rad(c.deg);
    near(texNum(c.sin), Math.sin(th), "sin の値");
    near(texNum(c.cos), Math.cos(th), "cos の値");
    near(texNum(c.tan), Math.tan(th), "tan の値");
  },
  trigFromGiven(c) {
    const [fn, v] = c.given;
    const th = solveIn((x) => Math[fn](x) - v, rad(c.range[0]), rad(c.range[1]));
    assert.equal(th.length, 1, `${fn} = ${v} の角がちょうど1つ`);
    for (const [k, t] of Object.entries(c.want)) near(texNum(t), Math[k](th[0]), `${k} の値`);
  },
  trigEquation(c) {
    const v = texNum(c.value);
    const sols = [];
    for (let d = 0; d <= 180; d++) {
      if (c.fn === "tan" && d === 90) continue;
      if (Math.abs(Math[c.fn](rad(d)) - v) < 1e-9) sols.push(d);
    }
    // 整数の角以外に解がないことも確かめる（0.5° 刻みの間で符号が変わらない）
    const all = solveIn((x) => Math[c.fn](x) - v, 0, Math.PI).map((x) => Math.round((x * 180) / Math.PI));
    assert.deepEqual(sols, [...c.sols].sort((a, b) => a - b), "方程式の解");
    assert.deepEqual([...new Set(all)].sort((a, b) => a - b), sols, "方程式の解（数値解）");
  },
  trigExpr(c) {
    const val = c.terms.reduce((s, [k, fs]) => s + k * fs.reduce((p, [fn, d, e]) => p * Math[fn](rad(d)) ** e, 1), 0);
    near(val, c.value, "式の値");
  },
  symSum(c) {
    const ths = solveIn((x) => Math.sin(x) + Math.cos(x) - c.t, 0, Math.PI);
    assert.ok(ths.length >= 1, "sinθ + cosθ = t となる θ がある");
    for (const th of ths) {
      const s = Math.sin(th), co = Math.cos(th);
      if (c.want.prod !== undefined) near(texNum(c.want.prod), s * co, "sinθcosθ");
      if (c.want.cube !== undefined) near(texNum(c.want.cube), s ** 3 + co ** 3, "sin³θ + cos³θ");
      if (c.want.diff !== undefined) near(texNum(c.want.diff), s - co, "sinθ − cosθ");
    }
  },
  identity(c) {
    for (let d = c.range[0] + 0.7; d < c.range[1]; d += 1.3) {
      const th = rad(d);
      near(c.lhs(Math.sin(th), Math.cos(th)), c.rhs(Math.sin(th), Math.cos(th)), `恒等式 θ=${d}`, 1e-6);
    }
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
