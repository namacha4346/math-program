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

// 「3 + \sqrt{7}」「4\sqrt{3} - 2」のような和・差の TeX を数値に直す（各項は texNum で読む）
export function texSum(s) {
  const parts = [];
  let depth = 0, cur = "";
  for (const ch of String(s).trim()) {
    if (ch === "{") depth++;
    if (ch === "}") depth--;
    if (depth === 0 && (ch === "+" || ch === "-") && cur.trim() !== "") { parts.push(cur); cur = ch === "-" ? "-" : ""; continue; }
    cur += ch;
  }
  parts.push(cur);
  return parts.reduce((t, x) => t + texNum(x.replace(/^-\s*/, "-")), 0);
}

// --- 三角形（m1-2）：与えられた辺・角から座標で三角形を作図し、辺・角・外接円の半径を測る ---
const dist = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);
function measure(P) {
  const side = [dist(P[1], P[2]), dist(P[2], P[0]), dist(P[0], P[1])];
  const ang = [0, 1, 2].map((i) => {
    const u = [P[(i + 1) % 3][0] - P[i][0], P[(i + 1) % 3][1] - P[i][1]];
    const v = [P[(i + 2) % 3][0] - P[i][0], P[(i + 2) % 3][1] - P[i][1]];
    return (Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) * 180) / Math.PI;
  });
  // 外接円の中心：3頂点から等距離の点（連立1次方程式）
  const [[ax, ay], [bx, by], [cx, cy]] = P;
  const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
  const s2 = (x, y) => x * x + y * y;
  const ux = (s2(ax, ay) * (by - cy) + s2(bx, by) * (cy - ay) + s2(cx, cy) * (ay - by)) / d;
  const uy = (s2(ax, ay) * (cx - bx) + s2(bx, by) * (ax - cx) + s2(cx, cy) * (bx - ax)) / d;
  const S = shoelace(P);
  // 内心：A と B の角の二等分線（2辺の単位ベクトルの和の向き）の交点。3辺までの距離が等しいことも確かめる
  const bis = (i) => {
    const u = unit(P[(i + 1) % 3], P[i]), v = unit(P[(i + 2) % 3], P[i]);
    return [u[0] + v[0], u[1] + v[1]];
  };
  const I = meet(P[0], bis(0), P[1], bis(1));
  const dl = [0, 1, 2].map((i) => lineDist(I, P[(i + 1) % 3], P[(i + 2) % 3]));
  assert.ok(Math.abs(dl[0] - dl[1]) < 1e-7 && Math.abs(dl[0] - dl[2]) < 1e-7, "内心から3辺までの距離が等しい");
  // A の二等分線と辺 BC の交点 D
  const D = meet(P[0], bis(0), P[1], [P[2][0] - P[1][0], P[2][1] - P[1][1]]);
  return {
    a: side[0], b: side[1], c: side[2], A: ang[0], B: ang[1], C: ang[2], R: dist(P[0], [ux, uy]),
    S, r: dl[0], AD: dist(P[0], D), BD: dist(P[1], D), cosA: Math.cos(rad(ang[0])),
  };
}
const shoelace = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const unit = (P, O) => { const d = dist(P, O); return [(P[0] - O[0]) / d, (P[1] - O[1]) / d]; };
// 直線 P + t u と Q + s v の交点（連立1次方程式）
function meet(P, u, Q, v) {
  const det = u[0] * -v[1] - u[1] * -v[0];
  const t = ((Q[0] - P[0]) * -v[1] - (Q[1] - P[1]) * -v[0]) / det;
  return [P[0] + t * u[0], P[1] + t * u[1]];
}
// 点 X から直線 PQ までの距離
const lineDist = (X, P, Q) => Math.abs((Q[0] - P[0]) * (X[1] - P[1]) - (Q[1] - P[1]) * (X[0] - P[0])) / dist(P, Q);
// given のキー：a, b, c（辺）、A, B, C（度）。条件を満たす三角形の頂点 [A, B, C] の座標をすべて返す
function buildTriangles(g) {
  const s = ["a", "b", "c"].map((k) => g[k]), an = ["A", "B", "C"].map((k) => g[k]);
  const known = (x) => x !== undefined;
  const dir = (t) => [Math.cos(rad(t)), Math.sin(rad(t))];
  if (an.filter(known).length === 2) an[an.findIndex((x) => !known(x))] = 180 - an.filter(known).reduce((u, v) => u + v, 0);
  const out = [];
  if (an.every(known)) {
    // 1辺と両端の角：両端から半直線を引いて交点を求める
    const j = s.findIndex(known), p = (j + 1) % 3, q = (j + 2) % 3;
    const [c1, s1] = dir(an[p]), [c2, s2] = dir(an[q]);
    // t (c1, s1) = (s_j, 0) + u (−c2, s2)
    const det = c1 * s2 + s1 * c2;
    const t = (s[j] * s2) / det;
    const P = []; P[p] = [0, 0]; P[q] = [s[j], 0]; P[j] = [t * c1, t * s1];
    out.push(P);
  } else if (s.every(known)) {
    // 3辺：B を原点、C を x 軸上に置き、A を B 中心の円周上で動かして |AC| = b となる点を探す
    const phis = solveIn((f) => dist([s[2] * Math.cos(f), s[2] * Math.sin(f)], [s[0], 0]) - s[1], 0, Math.PI);
    for (const f of phis) out.push([[s[2] * Math.cos(f), s[2] * Math.sin(f)], [0, 0], [s[0], 0]]);
  } else {
    const i = an.findIndex(known), j = (i + 1) % 3, k = (i + 2) % 3;
    const [ci, si] = dir(an[i]);
    if (known(s[j]) && known(s[k])) {
      // 2辺とその間の角
      const P = []; P[i] = [0, 0]; P[k] = [s[j], 0]; P[j] = [s[k] * ci, s[k] * si]; out.push(P);
    } else {
      // 2辺とその間にない角：角の頂点から半直線上を動かして、向かいの辺の長さになる点を探す
      const [adj, far, move] = known(s[j]) ? [s[j], k, j] : [s[k], j, k];
      const lim = s[i] + adj + 1;
      const ts = solveIn((t) => dist([t * ci, t * si], [adj, 0]) - s[i], 0, lim, 20000);
      for (const t of ts) { const P = []; P[i] = [0, 0]; P[far] = [adj, 0]; P[move] = [t * ci, t * si]; out.push(P); }
    }
  }
  return out.map(measure);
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

// arr から r 個を取り出して並べる並びをすべて書き出す
function arrangements(arr, r) {
  if (r === 0) return [[]];
  const out = [];
  arr.forEach((x, i) => { for (const rest of arrangements([...arr.slice(0, i), ...arr.slice(i + 1)], r - 1)) out.push([x, ...rest]); });
  return out;
}
// arr から r 個を選ぶ選び方をすべて書き出す
const subsets = (arr, r) => (r === 0 ? [[]] : arr.length < r ? [] : [...subsets(arr.slice(1), r - 1).map((s) => [arr[0], ...s]), ...subsets(arr.slice(1), r)]);
// 長さ n、各要素が 0〜k−1 の列をすべて書き出す
const tuples = (n, k) => (n === 0 ? [[]] : tuples(n - 1, k).flatMap((t) => [...Array(k).keys()].map((x) => [...t, x])));
// 場合の数を書き出して数える（男子は 0〜m−1、女子は m 以上の番号）
function countAll(c) {
  const range = (n) => [...Array(n).keys()];
  const people = (m, f) => arrangements(range(m + f), m + f);
  const girl = (c, x) => x >= c.m;
  switch (c.kind) {
    case "line": return arrangements(range(c.n), c.n).length;
    case "pick": return arrangements(range(c.n), c.r).length;
    case "ends": return people(c.m, c.f).filter((p) => girl(c, p[0]) && girl(c, p[p.length - 1])).length;
    case "adj": return people(c.m, c.f).filter((p) => { const g = p.map((x, i) => (girl(c, x) ? i : -1)).filter((i) => i >= 0); return g[g.length - 1] - g[0] === c.f - 1; }).length;
    case "nonadj": return people(c.m, c.f).filter((p) => p.every((x, i) => i === 0 || !(girl(c, x) && girl(c, p[i - 1])))).length;
    case "digits": return arrangements(range(c.k + 1), c.d).filter((p) => p[0] !== 0).length;
    case "even": return arrangements(range(c.k + 1), c.d).filter((p) => p[0] !== 0 && p[c.d - 1] % 2 === 0).length;
    case "rooms": return tuples(c.n, c.k).filter((t) => range(c.k).every((room) => t.includes(room))).length;
    case "choose": return subsets(range(c.n), c.r).length;
    case "include": return subsets(range(c.n), c.r).filter((s) => s.includes(0) && !s.includes(1)).length;
    case "gender": return subsets(range(c.m + c.f), c.a + c.b).filter((s) => s.filter((x) => !girl(c, x)).length === c.a).length;
    case "atLeast": return subsets(range(c.m + c.f), c.r).filter((s) => s.some((x) => girl(c, x))).length;
    case "polygon": {
      // 頂点 0〜N−1。対角線はとなり合わない2頂点を結ぶ線分
      const near1 = (i, j) => (j - i + c.N) % c.N === 1 || (i - j + c.N) % c.N === 1;
      return { tri: subsets(range(c.N), 3).length, dia: subsets(range(c.N), 2).filter(([i, j]) => !near1(i, j)).length };
    }
    case "noSide": {
      const near1 = (i, j) => (j - i + c.N) % c.N === 1 || (i - j + c.N) % c.N === 1;
      return subsets(range(c.N), 3).filter(([i, j, k]) => !near1(i, j) && !near1(j, k) && !near1(i, k)).length;
    }
    case "path": case "through": {
      // 右（1）と上（0）の列をすべて書き出し、右が p 回のものを道順とする。through は (a, b) を通るか
      return tuples(c.p + c.q, 2).filter((t) => {
        if (t.filter((x) => x === 1).length !== c.p) return false;
        if (c.kind === "path") return true;
        let x = 0, y = 0;
        for (const s of t) { if (x === c.a && y === c.b) return true; if (s) x++; else y++; }
        return x === c.a && y === c.b;
      }).length;
    }
    case "letters": return new Set(arrangements(c.word.split(""), c.word.length).map((p) => p.join(""))).size;
    case "groups": {
      // 人を組 0, 1, 2 に入れる入れ方を書き出す。区別がない場合は、組の中身の集まりが同じものを1つにまとめる
      const ok = tuples(c.n, 3).filter((t) => c.sizes.every((k, g) => t.filter((x) => x === g).length === k));
      const keys = new Set(ok.map((t) => [0, 1, 2].map((g) => range(c.n).filter((i) => t[i] === g).join(".")).sort().join("|")));
      return { named: ok.length, v: keys.size };
    }
    case "circle": {
      // 回転して同じになるものを1つにまとめる（人 0 が先頭に来るように回す）
      const seen = new Set(), adj = new Set();
      for (const p of arrangements(range(c.n), c.n)) {
        const i = p.indexOf(0), q = [...p.slice(i), ...p.slice(0, i)], key = q.join();
        seen.add(key);
        const a = q.indexOf(0), b = q.indexOf(1);
        if ((a - b + c.n) % c.n === 1 || (b - a + c.n) % c.n === 1) adj.add(key);
      }
      return { all: seen.size, adj: adj.size };
    }
  }
  throw new Error(`未知の数え方 ${c.kind}`);
}

// --- 多項式（TeX の式を読んで、係数が整数の多項式として正確に計算する） ---
// 多項式は Map（単項式のキー "x2y1" → 係数）。生成器のコードは使わず、画面に出る TeX の文字列そのものを読む
const mono = (vars) => Object.keys(vars).sort().filter((v) => vars[v]).map((v) => v + vars[v]).join("");
const unmono = (key) => Object.fromEntries([...key.matchAll(/([a-z])(\d+)/g)].map((m) => [m[1], +m[2]]));
const pClean = (p) => { for (const [k, v] of p) if (v === 0) p.delete(k); return p; };
const pConst = (c) => pClean(new Map([["", c]]));
const pAdd = (p, q, s = 1) => { const r = new Map(p); for (const [k, v] of q) r.set(k, (r.get(k) || 0) + s * v); return pClean(r); };
function pMul(p, q) {
  const r = new Map();
  for (const [k1, v1] of p) for (const [k2, v2] of q) {
    const a = unmono(k1), b = unmono(k2);
    for (const [v, e] of Object.entries(b)) a[v] = (a[v] || 0) + e;
    const k = mono(a);
    r.set(k, (r.get(k) || 0) + v1 * v2);
  }
  return pClean(r);
}
const pPow = (p, n) => (n === 0 ? pConst(1) : pMul(p, pPow(p, n - 1)));
const pEq = (p, q) => pAdd(p, q, -1).size === 0;
const pDeg = (p) => Math.max(0, ...[...p.keys()].map((k) => Object.values(unmono(k)).reduce((s, e) => s + e, 0)));
const pVars = (p) => new Set([...p.keys()].flatMap((k) => Object.keys(unmono(k))));
const pShow = (p) => [...p].map(([k, v]) => `${v}${k}`).join(" + ") || "0";

// TeX を字句に分ける（\left( \right) \cdot \times は普通の記号に直す）
function lex(s) {
  s = s.replace(/\\left\(|\\left\[/g, "(").replace(/\\right\)|\\right\]/g, ")").replace(/\\cdot|\\times/g, "*").replace(/\\,|\\ /g, " ");
  assert.ok(!/\\/.test(s), `読めない TeX: ${s}`);
  const out = [];
  for (const m of s.matchAll(/\d+|[a-z]|[-+*^(){}]|\s+|./g)) {
    if (/^\s+$/.test(m[0])) continue;
    assert.ok(/^(\d+|[a-z]|[-+*^(){}])$/.test(m[0]), `読めない文字「${m[0]}」: ${s}`);
    out.push(m[0]);
  }
  return out;
}
// 式 → 多項式。top には一番外側の「積の因数」の一覧を残す（因数分解の形を調べるため）
export function parsePoly(s) {
  const t = lex(s);
  let i = 0;
  const peek = () => t[i], eat = (x) => { assert.equal(t[i], x, `「${x}」がない: ${s}`); i++; };
  function expr(top) {
    let sign = 1, p = new Map(), nTerms = 0, factors = null;
    if (peek() === "-" || peek() === "+") { sign = peek() === "-" ? -1 : 1; i++; }
    for (;;) {
      const tm = term();
      p = pAdd(p, tm.p, sign); nTerms++;
      factors = { sign, list: tm.list };
      if (peek() === "+" || peek() === "-") { sign = peek() === "-" ? -1 : 1; i++; } else break;
    }
    if (top) return { p, nTerms, factors: nTerms === 1 ? factors : null };
    return p;
  }
  function term() {
    let p = pConst(1); const list = [];
    for (;;) {
      if (peek() === "*") { i++; continue; }
      if (peek() === undefined || ["+", "-", ")", "}"].includes(peek())) break;
      const f = factor();
      p = pMul(p, f.p); list.push(f);
    }
    assert.ok(list.length > 0, `項がない: ${s}`);
    return { p, list };
  }
  function factor() {
    let base, paren = false;
    const x = peek();
    if (x === "(") { i++; base = expr(false); eat(")"); paren = true; }
    else if (x === "{") { i++; base = expr(false); eat("}"); }
    else if (/^\d+$/.test(x)) { i++; base = pConst(+x); }
    else if (/^[a-z]$/.test(x)) { i++; base = new Map([[x + "1", 1]]); }
    else assert.fail(`読めない位置「${x}」: ${s}`);
    let e = 1;
    if (peek() === "^") {
      i++;
      if (peek() === "{") { i++; e = +t[i]; i++; eat("}"); } else { e = +t[i]; i++; }
      assert.ok(Number.isInteger(e) && e >= 0, `指数: ${s}`);
    }
    return { p: pPow(base, e), base, e, paren };
  }
  const r = expr(true);
  assert.equal(i, t.length, `読み残し: ${s}`);
  return r;
}
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
// 1変数の整数係数の多項式が有理数の根を持つか（有理根定理で候補をすべて試す）
function hasRationalRoot(p, v) {
  const c = []; for (const [k, a] of p) c[unmono(k)[v] || 0] = a;
  for (let j = 0; j < c.length; j++) c[j] = c[j] || 0;
  if (c[0] === 0) return true;
  const divs = (n) => { n = Math.abs(n); const d = []; for (let j = 1; j <= n; j++) if (n % j === 0) d.push(j); return d; };
  for (const P of divs(c[0])) for (const Qd of divs(c.at(-1))) for (const s of [1, -1]) {
    // c(P/Q) = 0 ⇔ Σ c_j P^j Q^(n-j) = 0
    const n = c.length - 1;
    let sum = 0; for (let j = 0; j <= n; j++) sum += c[j] * (s * P) ** j * Qd ** (n - j);
    if (sum === 0) return true;
  }
  return false;
}
// 因数分解の答えの形：かっこ付きの因数の積で、どの因数も整数の範囲でこれ以上分けられない
function checkFactored(ans, where) {
  assert.ok(ans.factors, `${where}: 積の形になっていない`);
  let nonConst = 0;
  for (const f of ans.factors.list) {
    if (pDeg(f.base) === 0) continue;
    nonConst++;
    const b = f.base, vs = [...pVars(b)];
    assert.equal(gcd(0, [...b.values()].reduce(gcd, 0)), 1, `${where}: 因数 ${pShow(b)} の係数に共通の約数が残っている`);
    if (vs.length === 1 && pDeg(b) >= 2) {
      assert.ok(pDeg(b) <= 3, `${where}: 3次より高い因数 ${pShow(b)}`);
      assert.ok(!hasRationalRoot(b, vs[0]), `${where}: 因数 ${pShow(b)} はまだ因数分解できる`);
    }
    if (vs.length > 1) assert.equal(pDeg(b), 1, `${where}: 2文字以上の因数は1次式だけを想定: ${pShow(b)}`);
  }
  assert.ok(nonConst >= 2, `${where}: 因数が2つ以上ない`);
}

// --- 実数と根号（m1-1）：根号・分数を含む TeX をそのまま数値として計算する ---
// 数、文字（vars で値を与える）、\sqrt{}、\frac{}{}、+ − \cdot \times、かっこ（( ) \left( \right) \{ \}）、^ を読む。かけ算の記号の省略（2\sqrt{3}、3x、(…)(…)）も読む
export function texEval(src, vars = {}) {
  const s = String(src).replace(/\\left|\\right|\\,|\\;|\\quad/g, "").replace(/\\\{/g, "(").replace(/\\\}/g, ")");
  let i = 0;
  const ws = () => { while (s[i] === " ") i++; };
  const peek = (t) => { ws(); return s.startsWith(t, i); };
  const eat = (t) => { assert.ok(peek(t), `「${t}」がない: ${src}（${i}文字目）`); i += t.length; };
  const startsAtom = () => { ws(); return /[0-9a-zA-Z({.]/.test(s[i] || "") || peek("\\sqrt") || peek("\\frac") || peek("\\pi") || peek("\\sin") || peek("\\cos"); };
  function group() { eat("{"); const v = expr(); eat("}"); return v; }
  function atom() {
    ws();
    if (peek("\\pi")) { eat("\\pi"); return Math.PI; } // 円周率
    if (peek("\\sin") || peek("\\cos")) { // \sin(x)、\cos^2(x)
      const fn = peek("\\sin") ? Math.sin : Math.cos; i += 4; let e = 1;
      if (peek("^")) { eat("^"); ws(); e = +s[i++]; }
      return fn(atom()) ** e;
    }
    if (peek("\\sqrt[")) { eat("\\sqrt["); const n = expr(); eat("]"); const v = group(); assert.ok(v >= -1e-12, `負の数の累乗根: ${src}`); return Math.max(0, v) ** (1 / n); } // n 乗根
    if (peek("\\sqrt")) { eat("\\sqrt"); const v = group(); assert.ok(v >= -1e-12, `負の数の平方根: ${src}`); return Math.sqrt(Math.max(0, v)); }
    if (peek("\\frac")) { eat("\\frac"); const a = group(), b = group(); assert.ok(Math.abs(b) > 1e-12, `分母が0: ${src}`); return a / b; }
    if (peek("(")) { eat("("); const v = expr(); eat(")"); return v; }
    if (peek("|")) { eat("|"); const v = expr(); eat("|"); return Math.abs(v); } // 絶対値（入れ子にしない）
    if (peek("{")) return group();
    const m = s.slice(i).match(/^\d+(\.\d+)?/);
    if (m) { i += m[0].length; return +m[0]; }
    const v = s[i];
    assert.ok(/[a-zA-Z]/.test(v || "") && vars[v] !== undefined, `読めない文字「${v}」: ${src}`);
    i++;
    return vars[v];
  }
  function power() {
    let v = atom();
    if (peek("^")) { eat("^"); ws(); const e = s[i] === "{" ? group() : +s[i++]; v = v ** e; }
    return v;
  }
  function unary() { if (peek("-")) { eat("-"); return -unary(); } if (peek("+")) { eat("+"); return unary(); } return power(); }
  function term() {
    let v = unary();
    for (;;) {
      if (peek("\\cdot")) { eat("\\cdot"); v *= unary(); } else if (peek("\\times")) { eat("\\times"); v *= unary(); } else if (startsAtom()) v *= power(); else return v;
    }
  }
  function expr() {
    let v = term();
    for (;;) { if (peek("+")) { eat("+"); v += term(); } else if (peek("-")) { eat("-"); v -= term(); } else return v; }
  }
  const v = expr(); ws();
  assert.equal(i, s.length, `読み残し「${s.slice(i)}」: ${src}`);
  return v;
}
const squareFree = (n) => { for (let k = 2; k * k <= n; k++) if (n % (k * k) === 0) return false; return n > 1; };
// 根号の答えの形：根号の中は平方因数を含まない整数で、分母に根号を残さない（有理化してある）
function checkRootForm(t, where) {
  for (const m of String(t).matchAll(/\\sqrt\{([^{}]*)\}/g)) assert.ok(/^\d+$/.test(m[1]) && squareFree(+m[1]), `${where}: 根号の中 ${m[1]} がこれ以上簡単にできる（または整数でない）: ${t}`);
  for (const m of String(t).matchAll(/\\frac\{[^{}]*(?:\{\d+\}[^{}]*)*\}\{([^{}]*(?:\{\d+\}[^{}]*)*)\}/g)) assert.ok(!/\\sqrt/.test(m[1]), `${where}: 分母に根号が残っている: ${t}`);
  assert.ok(!/\\sqrt\{[^{}]*\\sqrt/.test(t), `${where}: 二重根号が残っている: ${t}`);
}

// --- 1次不等式（m1-1）：不等式を TeX のまま x に数を入れて調べ、答えの範囲と比べる ---
const IOPS = { ">": (d) => d > 1e-9, "<": (d) => d < -1e-9, ge: (d) => d >= -1e-9, le: (d) => d <= 1e-9 };
const TOK = { ">": ">", "<": "<", "\\geqq": "ge", "\\leqq": "le" };
// 不等式の組 [[左辺, 不等号, 右辺], ...] をすべて満たすか（変数は vars）
const holds = (ineqs, vars) => ineqs.every(([l, op, r]) => IOPS[op](texEval(l, vars) - texEval(r, vars)));
// 答えの範囲「x < 3」「-2 < x \leqq 5」「3 < a \leqq 4」を、数を入れると真偽を返す関数に直す（端の値も返す）
function parseRange(ans, v = "x") {
  const parts = ans.split(/(\\geqq|\\leqq|<|>)/).map((t) => t.trim());
  const cmp = (u, op, w) => IOPS[TOK[op]](u - w);
  if (parts.length === 3) {
    assert.equal(parts[0], v, `答えの形: ${ans}`);
    const b = texEval(parts[2]);
    return { bounds: [b], test: (x) => cmp(x, parts[1], b) };
  }
  assert.ok(parts.length === 5 && parts[2] === v, `答えの形: ${ans}`);
  assert.ok(["<", "\\leqq"].includes(parts[1]) && ["<", "\\leqq"].includes(parts[3]), `範囲の向き: ${ans}`);
  const lo = texEval(parts[0]), hi = texEval(parts[4]);
  assert.ok(lo < hi, `範囲が空: ${ans}`);
  return { bounds: [lo, hi], test: (x) => cmp(lo, parts[1], x) && cmp(x, parts[3], hi) };
}

// --- 集合と命題（m1-1）：条件の TeX（「かつ」「または」でつないだ等式・不等式）を、数を入れると真偽を返す関数に直す ---
const COPS = { "=": (d) => Math.abs(d) < 1e-9, "\\neq": (d) => Math.abs(d) >= 1e-9, "<": (d) => d < -1e-9, ">": (d) => d > 1e-9, "\\leqq": (d) => d <= 1e-9, "\\geqq": (d) => d >= -1e-9 };
function parseCond(tex) {
  const and = tex.includes("\\text{ かつ }"), or = tex.includes("\\text{ または }");
  assert.ok(!(and && or), `「かつ」と「または」がまざっている: ${tex}`);
  const clauses = tex.split(and ? "\\text{ かつ }" : "\\text{ または }").map((cl) => {
    const m = cl.split(/(\\neq|\\leqq|\\geqq|=|<|>)/);
    assert.equal(m.length, 3, `条件の形: ${cl}`);
    return (v) => COPS[m[1]](texEval(m[0], v) - texEval(m[2], v));
  });
  return (v) => (and ? clauses.every((f) => f(v)) : clauses.some((f) => f(v)));
}
// x（と y）を -7〜7 の 0.5 刻みで動かした格子点
function condGrid(vars) {
  const xs = [];
  for (let i = -14; i <= 14; i++) xs.push(i / 2);
  return vars.length === 1 ? xs.map((x) => ({ x })) : xs.flatMap((x) => xs.map((y) => ({ x, y })));
}
// --- データの分析（m1-4）：平均値・分散（偏差の2乗の平均）・四分位数を小数で計算する ---
const fMean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
const fVar = (xs) => { const m = fMean(xs); return xs.reduce((s, x) => s + (x - m) ** 2, 0) / xs.length; };
const fCov = (P) => { const mx = fMean(P.map((p) => p[0])), my = fMean(P.map((p) => p[1])); return P.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / P.length; };
const fCorr = (P) => fCov(P) / Math.sqrt(fVar(P.map((p) => p[0])) * fVar(P.map((p) => p[1])));
// 三角形の性質（mA-1）：平面の点 [x, y] の計算
const gSub = (P, Q) => [P[0] - Q[0], P[1] - Q[1]], gAdd = (P, Q) => [P[0] + Q[0], P[1] + Q[1]];
const gDist = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);
const gUnit = (v) => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l]; };
const gMid = (P, Q) => [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
const gPerp = (v) => [-v[1], v[0]];
const gDiv = (P, Q, m, n) => [(n * P[0] + m * Q[0]) / (m + n), (n * P[1] + m * Q[1]) / (m + n)];  // PQ を m:n に内分
// 直線 P + s·u と Q + t·v の交点
function gIntersect(P, u, Q, v) {
  const det = u[0] * -v[1] - u[1] * -v[0];
  assert.ok(Math.abs(det) > 1e-12, "2直線が交わる");
  const w = gSub(Q, P), s = (w[0] * -v[1] - w[1] * -v[0]) / det;
  return [P[0] + s * u[0], P[1] + s * u[1]];
}
const gAngle = (P, V, Q) => { const a = gSub(P, V), b = gSub(Q, V); return (Math.acos((a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b))) * 180) / Math.PI; };
const gArea = (P, Q, R) => Math.abs((Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1])) / 2;
const gLineDist = (P, A, B) => (2 * gArea(P, A, B)) / gDist(A, B);
const gcdN = (a, b) => { while (b) [a, b] = [b, a % b]; return Math.abs(a); };
// 3辺 a = BC, b = CA, c = AB の三角形を、B を原点、C を x 軸上に置く
function triXY(a, b, c) {
  assert.ok(a + b > c && b + c > a && c + a > b, "三角形ができる");
  const x = (a * a + c * c - b * b) / (2 * a);
  return { A: [x, Math.sqrt(c * c - x * x)], B: [0, 0], C: [a, 0] };
}
// 比だけで決まる問題は、形の違う三角形いくつかで確かめる
const TRIS = [{ A: [1, 5], B: [0, 0], C: [7, 0] }, { A: [-2, 3], B: [0, 0], C: [4, 0] }, { A: [5.5, 2.2], B: [0.3, -1], C: [3, 4] }];
// 円の性質：2つの円の交点（接するときは1点）
function gCircles(P1, r1, P2, r2) {
  const d = gDist(P1, P2), e = gUnit(gSub(P2, P1)), a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h2 = r1 * r1 - a * a;
  if (h2 < -1e-9) return [];
  const M0 = [P1[0] + a * e[0], P1[1] + a * e[1]];
  if (Math.abs(h2) <= 1e-9) return [M0];
  const h = Math.sqrt(h2);
  return [[M0[0] - h * e[1], M0[1] + h * e[0]], [M0[0] + h * e[1], M0[1] - h * e[0]]];
}
// 3点を通る円（垂直二等分線の交点が中心）
function gCirc3(A, B, C) {
  const O = gIntersect(gMid(A, B), gPerp(gSub(B, A)), gMid(B, C), gPerp(gSub(C, B)));
  return { O, R: gDist(O, A) };
}
// 原点から向き u（単位ベクトル）に進む直線と円の交点までの符号つき距離（2つ）
function gRayCircle(u, O, R) {
  const b = u[0] * O[0] + u[1] * O[1], disc = b * b - (O[0] * O[0] + O[1] * O[1] - R * R);
  assert.ok(disc > 0, "直線が円と2点で交わる");
  return [b - Math.sqrt(disc), b + Math.sqrt(disc)];
}
// 2つの円（中心 (0,0) 半径 r1、中心 (d,0) 半径 r2）に共通な接線 n·x = k を、符号の組ごとに解いてすべて求める
function gCommonTangents(r1, r2, d) {
  const L = [];
  for (const s1 of [1, -1]) for (const s2 of [1, -1]) {
    const nx = (s2 * r2 - s1 * r1) / d;
    if (Math.abs(nx) > 1 + 1e-12) continue;
    const ny0 = Math.sqrt(Math.max(0, 1 - nx * nx));
    for (const ny of ny0 < 1e-9 ? [0] : [ny0, -ny0]) {
      let n = [nx, ny], k = -s1 * r1;
      if (n[1] < -1e-12 || (Math.abs(n[1]) <= 1e-12 && n[0] < 0)) { n = [-n[0], -n[1]]; k = -k; }  // 向きをそろえて重複を除く
      if (!L.some((l) => Math.abs(l.n[0] - n[0]) < 1e-9 && Math.abs(l.n[1] - n[1]) < 1e-9 && Math.abs(l.k - k) < 1e-9)) L.push({ n, k });
    }
  }
  for (const { n, k } of L) { near(Math.abs(-k), r1, "接線までの距離 r1", 1e-9); near(Math.abs(n[0] * d - k), r2, "接線までの距離 r2", 1e-9); }
  return L;
}
const gRot = (v, t) => { const c = Math.cos((t * Math.PI) / 180), s = Math.sin((t * Math.PI) / 180); return [c * v[0] - s * v[1], s * v[0] + c * v[1]]; };
const gSide = (X, A, B) => Math.sign((B[0] - A[0]) * (X[1] - A[1]) - (B[1] - A[1]) * (X[0] - A[0]));

// 空間図形：3次元のベクトルと凸包（点の集合から面・辺を数える）
const v3 = { sub: (P, Q) => [P[0] - Q[0], P[1] - Q[1], P[2] - Q[2]], add: (P, Q) => [P[0] + Q[0], P[1] + Q[1], P[2] + Q[2]], mul: (P, k) => [P[0] * k, P[1] * k, P[2] * k],
  dot: (P, Q) => P[0] * Q[0] + P[1] * Q[1] + P[2] * Q[2], cross: (P, Q) => [P[1] * Q[2] - P[2] * Q[1], P[2] * Q[0] - P[0] * Q[2], P[0] * Q[1] - P[1] * Q[0]] };
v3.len = (P) => Math.sqrt(v3.dot(P, P));
v3.dist = (P, Q) => v3.len(v3.sub(P, Q));
// すべての3点の組について「その平面の片側に全部の点がある」かを調べ、面（平面上の点の集まり）を集める
const hullCache = new Map();
function hull3(P) {
  const key = JSON.stringify(P.map((p) => p.map((x) => x.toFixed(9))));
  if (hullCache.has(key)) return hullCache.get(key);
  const eps = 1e-7, faces = [];
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) for (let k = j + 1; k < P.length; k++) {
    let n = v3.cross(v3.sub(P[j], P[i]), v3.sub(P[k], P[i]));
    const l = v3.len(n); if (l < eps) continue;
    n = v3.mul(n, 1 / l); let d = v3.dot(n, P[i]);
    const sd = P.map((p) => v3.dot(n, p) - d);
    if (sd.some((x) => x > eps) && sd.some((x) => x < -eps)) continue;
    if (sd.some((x) => x > eps)) { n = v3.mul(n, -1); d = -d; }
    if (faces.some((fc) => v3.dist(fc.n, n) < 1e-6 && Math.abs(fc.d - d) < 1e-6)) continue;
    faces.push({ n, d, idx: P.map((p, t) => t).filter((t) => Math.abs(v3.dot(n, P[t]) - d) < eps) });
  }
  const edges = [];
  for (let a = 0; a < faces.length; a++) for (let b = a + 1; b < faces.length; b++) {
    const common = faces[a].idx.filter((t) => faces[b].idx.includes(t));
    if (common.length === 2) edges.push(common);
    else assert.ok(common.length < 2, "2つの面が3点以上を共有しない");
  }
  const used = new Set(faces.flatMap((fc) => fc.idx));
  const res = { V: used.size, E: edges.length, F: faces.length, faces, edges, deg: P.map((p, t) => edges.filter((e) => e.includes(t)).length) };
  hullCache.set(key, res);
  return res;
}
const PHI = (1 + Math.sqrt(5)) / 2;
const cyc3 = (pts) => pts.flatMap(([x, y, z]) => [[x, y, z], [y, z, x], [z, x, y]]);
const signs = (p) => p.reduce((acc, x) => acc.flatMap((q) => (x === 0 ? [[...q, 0]] : [[...q, x], [...q, -x]])), [[]]);
const BASE = {
  tetra: () => [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]],
  cube: () => signs([1, 1, 1]),
  octa: () => cyc3([[1, 0, 0], [-1, 0, 0]]),
  icosa: () => cyc3(signs([0, 1, PHI])),
  dodeca: () => [...signs([1, 1, 1]), ...cyc3(signs([0, 1 / PHI, PHI]))],
};
// 各辺の上に、両端から t の位置の点をとる（t = 1/2 なら辺の中点）
function truncPts(P, t) {
  const h = hull3(P), out = [];
  for (const [i, j] of h.edges) {
    const A = P[i], B = P[j];
    out.push(v3.add(A, v3.mul(v3.sub(B, A), t)));
    if (t !== 0.5) out.push(v3.add(B, v3.mul(v3.sub(A, B), t)));
  }
  return out;
}
function solidPts(name, n) {
  if (BASE[name]) return BASE[name]();
  if (name === "trunc-icosa-soccer") return truncPts(BASE.icosa(), 1 / 3);
  if (name.startsWith("trunc-")) return truncPts(BASE[name.slice(6)](), 1 / 3);
  if (name === "cubocta") return truncPts(BASE.cube(), 0.5);
  if (name === "icosidodeca") return truncPts(BASE.dodeca(), 0.5);
  const ring = (z, off) => Array.from({ length: n }, (_, k) => [Math.cos((2 * Math.PI * k) / n + off), Math.sin((2 * Math.PI * k) / n + off), z]);
  if (name === "antiprism") return [...ring(0.4, 0), ...ring(-0.4, Math.PI / n)];
  if (name === "bipyramid") return [...ring(0, 0), [0, 0, 1.3], [0, 0, -1.3]];
  throw new Error(name);
}
const faceHist = (h) => { const m = {}; for (const fc of h.faces) m[fc.idx.length] = (m[fc.idx.length] || 0) + 1; return m; };
// 角柱・立方体の頂点（ラベルつき）
function labeled(kind) {
  const base = kind === "cube" ? [[0, 0], [1, 0], [1, 1], [0, 1]] : kind === "prism3" ? [[0, 0], [1, 0], [0.5, Math.sqrt(3) / 2]]
    : Array.from({ length: 6 }, (_, k) => [Math.cos((Math.PI * k) / 3), Math.sin((Math.PI * k) / 3)]);
  const names = "ABCDEFGHIJKL", m = base.length, pts = {};
  base.forEach(([x, y], k) => { pts[names[k]] = [x, y, 0]; pts[names[k + m]] = [x, y, 1]; });
  return pts;
}

// 仮説検定：シミュレーションの表（[下, 上, セット数] の行）が、仮説の確率 p での期待度数から大きく外れていないか
const SIM_N = 1000;
function checkSimTable(c) {
  const p = c.p[0] / c.p[1], n = c.n;
  const binom = (i) => { let v = 1; for (let j = 1; j <= i; j++) v = (v * (n - i + j)) / j; return v * p ** i * (1 - p) ** (n - i); };
  let prev = null;
  for (const [lo, hi, cnt] of c.rows) {
    assert.ok(lo <= hi && lo >= 0 && hi <= n, "行の範囲");
    if (prev !== null) assert.equal(lo, prev + 1, "行がつながっている");
    prev = hi;
    let e = 0; for (let i = lo; i <= hi; i++) e += SIM_N * binom(i);
    // 実際に乱数を抽出するので、個々の度数の自然なばらつきを許容する。
    assert.ok(Number.isInteger(cnt) && cnt >= 0 && cnt <= SIM_N, "度数の範囲");
    assert.ok(Math.abs(cnt - e) <= 6 * Math.sqrt(e * (1 - e / SIM_N)) + 6, `シミュレーションの度数がもっともらしい（${lo}〜${hi}：${cnt}、期待 ${e.toFixed(1)}）`);
  }
  if (c.side === "up") assert.equal(c.rows.at(-1)[1], n, "上側は n まで");
  else assert.equal(c.rows[0][0], 0, "下側は 0 から");
}
function fQuart(xs) {
  const s = [...xs].sort((a, b) => a - b), n = s.length, h = Math.floor(n / 2);
  const med = (a) => (a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2);
  return [med(s.slice(0, h)), med(s), med(s.slice(n - h))];
}
// 解説の式変形 [左辺, 右辺, 使う文字] を、文字にいろいろな数を入れて確かめる
function checkIds(ids, from) {
  for (const [l, r, letters] of ids) {
    const ls = [...letters];
    for (let t = 0; t < 40; t++) {
      const v = Object.fromEntries(ls.map((k, j) => [k, from + ((t * (j + 3) + j) % 13)]));
      if (ls.length === 0 && t > 0) break;
      near(texEval(l, v), texEval(r, v), `${l} = ${r}（${JSON.stringify(v)}）`, 1e-7);
    }
  }
}

// 約数を1つずつ割って書き出す・最小公倍数を倍数を順に調べて求める（mA-3）
const bDivs = (n) => { const d = []; for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; };
const bLcm = (a, b) => { let m = a; while (m % b) m += a; return m; };

// n 進法の各位の数を左から読んで値を求める（数字は 0 〜 b−1 だけ）・割り算で各位の数を求める（mA-3）
const hornerB = (s, b) => { let v = 0; for (const ch of s) { const d = Number(ch); assert.ok(Number.isInteger(d) && d >= 0 && d < b, `${b} 進法の数字 ${ch}`); v = v * b + d; } return v; };
const digitsB = (n, b) => { const d = []; while (n > 0) { d.unshift(n % b); n = Math.floor(n / b); } return d; };
export const checks = {
  linIneq(c) {
    // 1次不等式・連立・絶対値を含む不等式：粗い格子の点と、答えの端の前後の細かい点で、もとの不等式と答えの真偽が一致するか
    const R = parseRange(c.ans);
    const xs = [];
    for (let x = -30; x <= 30; x += 0.25) xs.push(x);
    for (const b of R.bounds) for (let j = -120; j <= 120; j++) xs.push(b + j / 120);
    for (const x of xs) assert.equal(R.test(x), holds(c.ineqs, { x }), `x = ${x} で不等式と答えが合わない`);
  },
  intSolutions(c) {
    // 連立不等式の整数解：-300〜300 の整数をすべて代入して数え、個数と和を比べる
    const xs = [];
    for (let x = -300; x <= 300; x++) if (holds(c.ineqs, { x })) xs.push(x);
    assert.equal(xs.length, c.count, "整数解の個数");
    assert.equal(xs.reduce((t, x) => t + x, 0), c.sum, "整数解の和");
  },
  wordMax(c) {
    // 文章題：場面の数で代金・料金を1つずつ計算し、条件を満たす最大（最小）の整数を探す
    if (c.scene === "shop") {
      let best = -1;
      for (let x = 0; x <= c.n; x++) if (c.p * x + c.q * (c.n - x) <= c.M) best = x;
      assert.equal(best, c.want, "買える個数の最大");
      assert.ok(best >= 1 && best < c.n, "答えが場面に合う");
    } else if (c.scene === "plan") {
      let t = 0;
      while (!(c.f2 + c.u2 * t < c.f1 + c.u1 * t)) t++;
      assert.equal(t, c.want, "B が安くなる最小の通話時間");
      for (let u = t; u < t + 200; u++) assert.ok(c.f2 + c.u2 * u < c.f1 + c.u1 * u, "それ以上ずっと B が安い");
    } else {
      let x = 1;
      while (!(c.p * x > c.N * c.q)) x++;
      assert.equal(x, c.want, "団体料金が安くなる最小の人数");
      assert.ok(x < c.N, "団体の人数未満");
    }
  },
  absEq(c) {
    // 絶対値を含む方程式：1/12 刻みで左辺 − 右辺を調べ、0 になる点と符号が変わる所を数える。答えはすべて代入して確かめる
    const f = (x) => texEval(c.lhs, { x }) - texEval(c.rhs, { x });
    for (const t of c.sols) near(f(texEval(t)), 0, `x = ${t} を代入`, 1e-9);
    let roots = 0, prev = null;
    for (let i = -360; i <= 360; i++) {
      const v = f(i / 12);
      if (Math.abs(v) < 1e-9) { roots++; prev = null; continue; }
      if (prev !== null && Math.sign(prev) !== Math.sign(v)) roots++;
      prev = v;
    }
    assert.equal(roots, c.sols.length, "解の個数");
    // 誤り指摘（範囲を確かめずに両方を答えにした誤答）は、正しい答えと違う値の組になっている
    if (c.wrong) assert.notDeepEqual(c.wrong, c.sols, "誤答例が正しい答えと同じ");
  },
  paramIntCount(c) {
    // 整数解がちょうど n 個になる a の範囲：a を 1/8 刻みで動かし、整数解を数えて答えの範囲と比べる
    const R = parseRange(c.ans, "a");
    const base = [];
    for (let x = -100; x <= 100; x++) if (holds([c.ineq], { x })) base.push(x);
    for (let a = R.bounds[0] - 5; a <= R.bounds[1] + 5; a += 0.125) {
      const n = base.filter((x) => (c.op2 === "<" ? x < a : x <= a)).length;
      assert.equal(R.test(a), n === c.n, `a = ${a} で整数解 ${n} 個`);
    }
  },
  absTriangle(c) {
    // |a ± b| ≦ |a| + |b| と等号の条件：整数・小数の組を総当たりで確かめる
    for (let a = -6; a <= 6; a += 0.5) for (let b = -6; b <= 6; b += 0.5) {
      const L = Math.abs(a + c.s * b), R = Math.abs(a) + Math.abs(b);
      assert.ok(L <= R + 1e-12, `a=${a}, b=${b} で不等式が成り立たない`);
      assert.equal(Math.abs(L - R) < 1e-12, c.s > 0 ? a * b >= 0 : a * b <= 0, `a=${a}, b=${b} で等号の条件`);
    }
  },
  // --- 集合と命題（m1-1） ---
  setElems(c) {
    // 集合の要素：U, A, B を定義どおり1つずつ調べて作り、答えに書かれた要素と比べる
    const U = [];
    for (let x = 1; x <= c.N; x++) U.push(x);
    const inA = (x) => x % c.p === 0, inB = (x) => c.M % x === 0;
    const want = [U.filter((x) => inA(x) && inB(x)), U.filter((x) => !inA(x) && inB(x)), U.filter((x) => !(inA(x) || inB(x)))];
    c.ans.forEach((t, i) => {
      const got = t === "\\varnothing" ? [] : (t.match(/\d+/g) || []).map(Number);
      assert.deepEqual(got, want[i], `${i + 1}つめの集合 ${t}`);
    });
  },
  countDiv(c) {
    // 倍数の個数：1〜N を1つずつ割ってみて数える
    let un = 0;
    for (let x = 1; x <= c.N; x++) if (x % c.p === 0 || x % c.q === 0) un++;
    assert.equal(un, c.un, "p または q で割り切れる数");
    assert.equal(c.N - un, c.rest, "どちらでも割り切れない数");
  },
  setInterval(c) {
    // 範囲で表された集合：細かい点ごとに A・B に入るかを調べ、答えの範囲と比べる
    const A = parseRange(c.A), B = parseRange(c.B), I = parseRange(c.and), U = parseRange(c.or), D = parseRange(c.diff);
    const xs = [];
    for (let x = -15; x <= 15; x += 0.125) xs.push(x);
    for (const b of [...A.bounds, ...B.bounds]) for (const e of [-1e-3, 0, 1e-3]) xs.push(b + e);
    for (const x of xs) {
      const a = A.test(x), b = B.test(x);
      assert.equal(I.test(x), a && b, `x = ${x} で共通部分`);
      assert.equal(U.test(x), a || b, `x = ${x} で和集合`);
      assert.equal(D.test(x), !a && b, `x = ${x} で補集合との共通部分`);
    }
  },
  condition(c) {
    // 必要条件・十分条件：p, q の TeX をそのまま格子点で調べ、「p ならば q」「q ならば p」の真偽を決める
    const P = parseCond(c.p), Qc = parseCond(c.q), pts = condGrid(c.vars);
    const pq = pts.every((v) => !P(v) || Qc(v)), qp = pts.every((v) => !Qc(v) || P(v));
    assert.equal(pq, c.pq, "p ならば q の真偽");
    assert.equal(qp, c.qp, "q ならば p の真偽");
    for (const v of c.cex) assert.ok((P(v) && !Qc(v)) || (Qc(v) && !P(v)), `反例 ${JSON.stringify(v)}`);
    const want = pq && qp ? "必要十分条件である" : pq ? "十分条件であるが、必要条件ではない" : qp ? "必要条件であるが、十分条件ではない" : "必要条件でも十分条件でもない";
    assert.equal(c.label, want, "答えの条件");
  },
  converse(c) {
    // 逆・裏・対偶：否定の条件が本当に否定になっているかを格子点で確かめ、4つの命題の真偽を調べる
    const P = parseCond(c.p), Qc = parseCond(c.q), NP = parseCond(c.np), NQ = parseCond(c.nq), pts = condGrid(c.vars);
    for (const v of pts) {
      assert.equal(NP(v), !P(v), `p の否定 ${c.np} が ${JSON.stringify(v)} で否定になっていない`);
      assert.equal(NQ(v), !Qc(v), `q の否定 ${c.nq} が ${JSON.stringify(v)} で否定になっていない`);
    }
    const imp = (X, Y) => pts.every((v) => !X(v) || Y(v));
    assert.deepEqual(c.truth, [imp(P, Qc), imp(Qc, P), imp(NP, NQ), imp(NQ, NP)], "もとの命題・逆・裏・対偶の真偽");
    for (const v of c.cex) assert.ok((P(v) && !Qc(v)) || (Qc(v) && !P(v)), `反例 ${JSON.stringify(v)}`);
  },
  quant(c) {
    // 「すべて」「ある」の命題：x を 1/8 刻みで動かして真偽を決め、否定の不等号がちょうど反対になっているかも調べる
    const OPS = { ">": (d) => d > 0, "<": (d) => d < 0, "\\geqq": (d) => d >= 0, "\\leqq": (d) => d <= 0 };
    const vals = [];
    for (let i = -240; i <= 240; i++) vals.push(texEval(c.f, { x: i / 8 }));
    for (const v of vals) assert.ok(OPS[c.op](v) !== OPS[c.nop](v), "否定の不等号が反対になっていない");
    assert.notEqual(c.all, c.nAll, "否定で「すべて」「ある」を入れかえていない");
    const truth = (all, op) => (all ? vals.every((v) => OPS[op](v)) : vals.some((v) => OPS[op](v)));
    assert.equal(truth(c.all, c.op), c.orig, "もとの命題の真偽");
    assert.equal(truth(c.nAll, c.nop), c.neg, "否定の真偽");
    assert.notEqual(c.orig, c.neg, "命題と否定の真偽が逆");
  },
  surveyMinMax(c) {
    // 人数の最大・最小：両方に当てはまる人数 x を 0〜N で全部試し、ほかの部分の人数が 0 以上になるものを集める
    const ok = [];
    for (let x = 0; x <= c.N; x++) if (c.a - x >= 0 && c.b - x >= 0 && c.N - (c.a + c.b - x) >= 0) ok.push(x);
    assert.equal(Math.max(...ok), c.max, "最大値");
    assert.equal(Math.min(...ok), c.min, "最小値");
  },
  contraProof(c) {
    // 対偶を使った証明：命題そのものを整数の範囲で総当たりし、解説の式変形を数値で確かめる
    const md = (x, k) => ((x % k) + k) % k;
    const ST = {
      sq2: () => { for (let n = -60; n <= 60; n++) if (md(n * n, 2) === 0) assert.equal(md(n, 2), 0, `n = ${n}`); },
      sq3: () => { for (let n = -60; n <= 60; n++) if (md(n * n, 3) === 0) assert.equal(md(n, 3), 0, `n = ${n}`); },
      prod: () => { for (let m = -20; m <= 20; m++) for (let n = -20; n <= 20; n++) if (md(m * n, 2) === 0) assert.ok(md(m, 2) === 0 || md(n, 2) === 0, `m = ${m}, n = ${n}`); },
      sum: () => { for (let m = -20; m <= 20; m++) for (let n = -20; n <= 20; n++) if (md(m * m + n * n, 2) === 1) assert.equal(md(m + n, 2), 1, `m = ${m}, n = ${n}`); },
    };
    ST[c.v]();
    checkIds(c.ids, -6);
  },
  // --- データの分析（m1-4）：生のデータから小数で計算し直して、答え（TeX を読み取る）と比べる ---
  center(c) {
    const s = [...c.data].sort((a, b) => a - b), n = s.length;
    near(texEval(c.mean), fMean(c.data), "平均値");
    near(texEval(c.median), n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2, "中央値");
    const cnt = {}; for (const x of c.data) cnt[x] = (cnt[x] || 0) + 1;
    const top = Math.max(...Object.values(cnt)), modes = Object.keys(cnt).filter((k) => cnt[k] === top).map(Number);
    assert.deepEqual(modes, [c.mode], "最頻値");
  },
  quartile(c) {
    const q = fQuart(c.data);
    c.q.forEach((t, i) => near(texEval(t), q[i], `第${i + 1}四分位数`));
    near(texEval(c.iqr), q[2] - q[0], "四分位範囲");
  },
  variance(c) {
    near(texEval(c.mean), fMean(c.data), "平均値");
    near(texEval(c.v), fVar(c.data), "分散");
    near(texEval(c.sd), Math.sqrt(fVar(c.data)), "標準偏差");
    checkRootForm(c.sd, "標準偏差");
  },
  varFormula(c) {
    near(texEval(c.m2), fMean(c.data.map((x) => x * x)), "2乗の平均値");
    near(texEval(c.v), fVar(c.data), "分散");
  },
  transform(c) {
    near(texEval(c.mean), fMean(c.data), "x の平均値（問題文）");
    near(texEval(c.v), fVar(c.data), "x の分散（問題文）");
    const y = c.data.map((x) => c.a * x + c.b);
    near(texEval(c.ans[0]), fMean(y), "y の平均値");
    near(texEval(c.ans[1]), fVar(y), "y の分散");
    near(texEval(c.ans[2]), Math.sqrt(fVar(y)), "y の標準偏差");
    checkRootForm(c.ans[2], "y の標準偏差");
  },
  outlier(c) {
    const [q1, , q3] = fQuart(c.data), r = q3 - q1;
    const out = c.data.filter((x) => x <= q1 - 1.5 * r + 1e-9 || x >= q3 + 1.5 * r - 1e-9).sort((a, b) => a - b);
    assert.deepEqual(out, c.out, "外れ値");
    assert.ok(out.length >= 1, "外れ値がある");
  },
  combine(c) {
    [fMean(c.A), fVar(c.A), fMean(c.B), fVar(c.B)].forEach((v, i) => near(texEval(c.given[i]), v, `問題文の値 ${i + 1}`));
    const all = [...c.A, ...c.B];
    near(texEval(c.mean), fMean(all), "合わせた平均値");
    near(texEval(c.v), fVar(all), "合わせた分散");
  },
  correct(c) {
    assert.equal(c.W.filter((x, i) => x !== c.T[i]).length, 1, "1つの値だけが違う");
    near(texEval(c.given[0]), fMean(c.W), "記録の平均値（問題文）");
    near(texEval(c.given[1]), fVar(c.W), "記録の分散（問題文）");
    near(texEval(c.mean), fMean(c.T), "正しい平均値");
    near(texEval(c.v), fVar(c.T), "正しい分散");
    near(texEval(c.s2), fMean(c.T.map((x) => x * x)), "正しい2乗の平均値");
  },
  // --- 散布図と相関係数（m1-4）：組のデータから小数で計算し直す（共分散は偏差の積の平均、相関係数はピアソンの式） ---
  devSign(c) {
    const xs = c.pairs.map((p) => p[0]), ys = c.pairs.map((p) => p[1]), mx = fMean(xs), my = fMean(ys);
    near(texEval(c.mx), mx, "x の平均値"); near(texEval(c.my), my, "y の平均値");
    const pr = c.pairs.map(([x, y]) => (x - mx) * (y - my));
    assert.ok(pr.every((p) => Math.abs(p) > 1e-9), "偏差の積が 0 の組がない");
    assert.equal(pr.filter((p) => p > 0).length, c.pos, "正の組の個数");
    assert.equal(pr.filter((p) => p < 0).length, c.neg, "負の組の個数");
    const r = fCorr(c.pairs);
    assert.ok(Math.abs(r) >= 0.5, "相関がはっきりしている");
    assert.equal(r > 0 ? "正" : "負", c.label, "相関の向き");
    assert.equal(c.pos > c.neg ? "正" : "負", c.label, "多い方の符号と相関の向きが一致");
  },
  cov(c) { near(texEval(c.cov), fCov(c.pairs), "共分散"); },
  corr(c) {
    const r = fCorr(c.pairs);
    near(texEval(c.r), r, "相関係数");
    assert.equal(r > 0 ? "正" : "負", c.label, "相関の向き");
  },
  corrGiven(c) {
    near(texEval(c.sd[0]) ** 2, c.v[0], "s_x"); near(texEval(c.sd[1]) ** 2, c.v[1], "s_y");
    assert.ok(texEval(c.sd[0]) > 0 && texEval(c.sd[1]) > 0, "標準偏差は正");
    near(texEval(c.r) * texEval(c.sd[0]) * texEval(c.sd[1]), c.c, "r s_x s_y = 共分散");
    assert.ok(Math.abs(texEval(c.r)) <= 1, "|r| ≦ 1");
  },
  covFormula(c) {
    near(texEval(c.mxy), fMean(c.pairs.map(([x, y]) => x * y)), "xy の平均値");
    near(texEval(c.cov), fCov(c.pairs), "共分散");
  },
  transformCorr(c) {
    near(texEval(c.given[0]), fCov(c.pairs), "x, y の共分散（問題文）");
    near(texEval(c.given[1]), fCorr(c.pairs), "x, y の相関係数（問題文）");
    const uv = c.pairs.map(([x, y]) => [c.a * x + c.b, c.c * y + c.d]);
    near(texEval(c.suv), fCov(uv), "u, v の共分散");
    near(texEval(c.ruv), fCorr(uv), "u, v の相関係数");
  },
  outlierCorr(c) {
    near(texEval(c.r[0]), fCorr(c.pairs), "もとの相関係数");
    near(texEval(c.r[1]), fCorr([...c.pairs, c.extra]), "外れ値を加えた相関係数");
  },
  covUnknown(c) {
    near(texEval(c.cov), fCov(c.pairs), "a を入れた共分散");
    const alt = (d) => fCov(c.pairs.map((p, i) => (i === c.pairs.length - 1 ? [p[0], p[1] + d] : p)));
    assert.ok(Math.abs(alt(1) - fCov(c.pairs)) > 1e-9 && Math.abs(alt(-1) - fCov(c.pairs)) > 1e-9, "a はただ1つに決まる");
  },
  corrProof(c) {
    for (let t = 1; t <= 50; t++) {
      const P = Array.from({ length: 3 + (t % 6) }, (_, i) => [((i * 37 + t * 11) % 23) - 7 + i / 4, ((i * 19 + t * 7) % 17) - 5 + t / 9]);
      if (c.v === "cov") near(fCov(P), fMean(P.map(([x, y]) => x * y)) - fMean(P.map((p) => p[0])) * fMean(P.map((p) => p[1])), "共分散の公式", 1e-6);
      else { const a = 0.5 + (t % 5), cc = 0.25 + (t % 3), uv = P.map(([x, y]) => [a * x + t, cc * y - 3]); near(fCorr(uv), fCorr(P), "r_uv = r_xy", 1e-6); }
    }
  },
  // --- 仮説検定の考え方（m1-4）：表のセット数を数え直し、表が二項分布の期待度数に近いことも確かめる ---
  simJudge(c) {
    checkSimTable(c);
    const k = c.k, cnt = c.rows.filter(([lo, hi]) => (c.side === "up" ? lo >= k : hi <= k)).reduce((s, x) => s + x[2], 0);
    // k を含む行は k だけの行（まとめた行に k が入っていない）
    const at = c.rows.find(([lo, hi]) => lo <= k && k <= hi);
    assert.ok(at && (c.side === "up" ? at[0] === k : at[1] === k), "k の行が分かれている");
    const total = c.rows.reduce((s, x) => s + x[2], 0), q = cnt / SIM_N;
    assert.ok(cnt > 0 && cnt <= total, "セット数");
    near(texEval(c.ratio), q, "割合");
    (c.alpha || []).forEach((a, i) => {
      assert.ok(Math.abs(q - a) > 1e-9, "基準とちょうど同じではない");
      assert.equal(q <= a, c.reject[i], `基準 ${a} での判断`);
    });
  },
  exactTail(c) {
    // 2^n 通りの結果をすべて書き出して数える
    let hit = 0;
    for (let m = 0; m < 2 ** c.n; m++) { let b = 0; for (let x = m; x; x >>= 1) b += x & 1; if (b >= c.k) hit++; }
    near(texEval(c.prob), hit / 2 ** c.n, "確率");
    assert.ok(Math.abs(hit / 2 ** c.n - 0.05) > 1e-9);
    assert.equal(hit / 2 ** c.n <= 0.05, c.reject, "判断");
  },
  minK(c) {
    checkSimTable({ ...c, side: "up" });
    const single = c.rows.filter(([lo, hi]) => lo === hi).map(([lo]) => lo);
    const t = (k) => c.rows.filter(([lo]) => lo >= k).reduce((s, x) => s + x[2], 0);
    assert.ok(single.includes(c.k) && single.includes(c.k - 1), "境目の前後が表にある");
    assert.ok(t(c.k) <= 0.05 * SIM_N, "k 以上は基準以下");
    assert.ok(t(c.k - 1) > 0.05 * SIM_N, "k - 1 以上は基準より大きい");
  },
  // --- 三角形の性質（mA-1）：座標に三角形を置き、作図（交点を求める）して長さ・角・比を測る ---
  bisector(c) {
    const { A, B, C } = triXY(...c.s);
    const D = gIntersect(A, gAdd(gUnit(gSub(B, A)), gUnit(gSub(C, A))), B, gSub(C, B));  // 角を二等分する向き
    near(texEval(c.bd), gDist(B, D), "BD"); near(texEval(c.dc), gDist(D, C), "DC");
  },
  centerAngle(c) {
    // ∠A、∠B から三角形を作り、内心・外心・垂心を作図して角を測る
    const r = (x) => (x * Math.PI) / 180, B = [0, 0], C = [1, 0];
    const A = gIntersect(B, [Math.cos(r(c.B)), Math.sin(r(c.B))], C, [-Math.cos(r(180 - c.A - c.B)), Math.sin(r(180 - c.A - c.B))]);
    near(gAngle(B, A, C), c.A, "∠A の確認", 1e-6);
    assert.ok([c.A, c.B, 180 - c.A - c.B].every((x) => x > 0 && x < 90), "鋭角三角形");
    const a = gDist(B, C), b = gDist(C, A), cc = gDist(A, B);
    const I = [(a * A[0] + b * B[0] + cc * C[0]) / (a + b + cc), (a * A[1] + b * B[1] + cc * C[1]) / (a + b + cc)];
    const O = gIntersect(gMid(B, C), [0, 1], gMid(A, B), gPerp(gSub(B, A)));  // 垂直二等分線の交点
    const H = gIntersect(A, [0, 1], B, gPerp(gSub(C, A)));  // 垂線の交点
    // 内心が角の二等分線上にあること、外心から3頂点が等距離であることも確かめる
    near(gAngle(I, A, B), gAngle(I, A, C), "内心"); near(gDist(O, A), gDist(O, B), "外心"); near(gDist(O, A), gDist(O, C), "外心");
    near(gAngle(B, I, C), c.ans[0], "∠BIC", 1e-6); near(gAngle(B, O, C), c.ans[1], "∠BOC", 1e-6); near(gAngle(B, H, C), c.ans[2], "∠BHC", 1e-6);
  },
  extBisector(c) {
    const { A, B, C } = triXY(...c.s);
    const E = gIntersect(A, gSub(gUnit(gSub(B, A)), gUnit(gSub(C, A))), B, gSub(C, B));  // 外角を二等分する向き
    near(texEval(c.be), gDist(B, E), "BE");
  },
  median(c) {
    const { A, B, C } = triXY(...c.s), Mp = gMid(B, C), G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
    near(texEval(c.am), gDist(A, Mp), "AM"); near(texEval(c.ag), gDist(A, G), "AG");
  },
  tangentLen(c) {
    const { A, B, C } = triXY(...c.s), [a, b, cc] = c.s;
    const I = [(a * A[0] + b * B[0] + cc * C[0]) / (a + b + cc), (a * A[1] + b * B[1] + cc * C[1]) / (a + b + cc)];
    const P = [I[0], 0];  // BC は x 軸なので、接点は内心の真下
    near(gDist(I, P), gLineDist(I, A, B), "内心から AB と BC までの距離が等しい");
    near(texEval(c.bp), gDist(B, P), "BP"); near(texEval(c.cp), gDist(C, P), "CP");
  },
  ceva(c) {
    for (const { A, B, C } of TRIS) {
      const D = gDiv(B, C, ...c.bd), E = gDiv(C, A, ...c.ce), P = gIntersect(A, gSub(D, A), B, gSub(E, B));
      const F = gIntersect(C, gSub(P, C), A, gSub(B, A));
      near(gDist(A, F) / gDist(F, B), c.af[0] / c.af[1], "AF : FB");
    }
    assert.equal(gcdN(...c.af), 1, "最も簡単な整数の比");
  },
  menelaus(c) {
    for (const { A, B, C } of TRIS) {
      const D = gDiv(B, C, ...c.bd), E = gDiv(C, A, ...c.ce), P = gIntersect(A, gSub(D, A), B, gSub(E, B));
      near(gDist(A, P) / gDist(P, D), c.ap[0] / c.ap[1], "AP : PD");
    }
    assert.equal(gcdN(...c.ap), 1, "最も簡単な整数の比");
  },
  areaRatio(c) {
    for (const { A, B, C } of TRIS) {
      const D = gDiv(B, C, ...c.bd), E = gDiv(C, A, ...c.ce), P = gIntersect(A, gSub(D, A), B, gSub(E, B));
      near(texEval(c.s), gArea(P, B, D) / gArea(A, B, C), "面積比");
    }
  },
  triProof(c) {
    for (const { A, B, C } of TRIS) {
      if (c.v === "bisector") {
        const D = gIntersect(A, gAdd(gUnit(gSub(B, A)), gUnit(gSub(C, A))), B, gSub(C, B));
        near(gDist(B, D) / gDist(D, C), gDist(A, B) / gDist(A, C), "角の二等分線と比");
      } else {
        for (const O of [[0.3, 0.3], [0.2, 0.5], [0.5, 0.25]].map(([s, t]) => [A[0] + s * (B[0] - A[0]) + t * (C[0] - A[0]), A[1] + s * (B[1] - A[1]) + t * (C[1] - A[1])])) {
          const D = gIntersect(A, gSub(O, A), B, gSub(C, B)), E = gIntersect(B, gSub(O, B), C, gSub(A, C)), F = gIntersect(C, gSub(O, C), A, gSub(B, A));
          near((gDist(B, D) / gDist(D, C)) * (gDist(C, E) / gDist(E, A)) * (gDist(A, F) / gDist(F, B)), 1, "チェバの定理");
        }
      }
    }
  },
  inscribedAngle(c) {
    // 単位円で B = (1, 0) から ∠OBC = t となる弦 BC を作り、A を指定の弧の上にいくつか置いて角を測る
    const O = [0, 0], B = [1, 0], v = gRot([-1, 0], c.t), C = gAdd(B, [2 * Math.cos((c.t * Math.PI) / 180) * v[0], 2 * Math.cos((c.t * Math.PI) / 180) * v[1]]);
    near(gDist(O, C), 1, "C は円周上"); near(gAngle(O, B, C), c.t, "∠OBC", 1e-9);
    const boc = gAngle(B, O, C); near(boc, c.boc, "∠BOC", 1e-9);
    const m = gUnit(gMid(B, C)), half = c.major ? 180 - boc / 2 : boc / 2, dir = c.major ? [-m[0], -m[1]] : m;
    for (const k of [-0.6, 0, 0.4]) {
      const A = gRot(dir, k * half);
      assert.equal(gSide(A, B, C) === gSide(O, B, C), c.major, "A は指定の弧の上");
      near(gAngle(B, A, C), c.bac, "∠BAC", 1e-9);
    }
  },
  cyclicAngle(c) {
    // 弧の長さ（中心角）を ∠A、∠B に合うように決めて単位円上に4点を置き、角を測る
    const lo = Math.max(0, 2 * c.A + 2 * c.B - 360), hi = Math.min(2 * c.A, 2 * c.B);
    for (const w of [0.25, 0.5, 0.75]) {
      const s3 = lo + (hi - lo) * w, a2 = 2 * c.A - s3, a4 = 2 * c.B - s3, a1 = 360 - a2 - s3 - a4;
      assert.ok([a1, a2, s3, a4].every((x) => x > 0), "四角形ができる");
      const P = (t) => gRot([1, 0], t), A = P(0), B = P(a1), C = P(a1 + a2), D = P(a1 + a2 + s3), E = gAdd(C, gSub(C, B));
      near(gAngle(B, A, D), c.A, "∠BAD", 1e-9); near(gAngle(A, B, C), c.B, "∠ABC", 1e-9);
      near(gAngle(B, C, D), c.ans[0], "∠BCD", 1e-9); near(gAngle(A, D, C), c.ans[1], "∠ADC", 1e-9); near(gAngle(D, C, E), c.ans[2], "∠DCE", 1e-9);
    }
  },
  tangentChord(c) {
    // 単位円の A = (0, -1) の接線は y = -1。∠BAT = θ となる弦 AB、∠ABC = φ となる C を作図して測る
    const O = [0, 0], A = [0, -1], T = [-1, -1], th = (c.T * Math.PI) / 180;
    const w = [-Math.cos(th), Math.sin(th)], B = gAdd(A, [2 * Math.sin(th) * w[0], 2 * Math.sin(th) * w[1]]);
    near(gDist(O, B), 1, "B は円周上"); near(gAngle(B, A, T), c.T, "∠BAT", 1e-9);
    const Cs = [c.B, -c.B].map((t) => { const v = gRot(gUnit(gSub(A, B)), t), sB = -2 * (B[0] * v[0] + B[1] * v[1]); return sB > 1e-9 ? gAdd(B, [sB * v[0], sB * v[1]]) : null; })
      .filter((C) => C && gSide(C, A, B) === -gSide(T, A, B));
    assert.equal(Cs.length, 1, "C が T と反対側にただ1つ");
    const C = Cs[0];
    near(gDist(O, C), 1, "C は円周上"); near(gAngle(A, B, C), c.B, "∠ABC", 1e-9);
    near(gAngle(A, C, B), c.ans[0], "∠ACB", 1e-9); near(gAngle(B, A, C), c.ans[1], "∠BAC", 1e-9);
  },
  tangentLength(c) {
    // 接点は、円と「OP を直径とする円」の交点（直径に対する円周角が直角）
    const O = [0, 0], P = [c.d, 0], X = gCircles(O, c.r, gMid(O, P), c.d / 2);
    assert.equal(X.length, 2, "接線は2本");
    const [A, B] = X;
    near((A[0] - O[0]) * (A[0] - P[0]) + (A[1] - O[1]) * (A[1] - P[1]), 0, "OA ⊥ PA", 1e-9);
    near(texEval(c.pa), gDist(P, A), "PA"); near(gDist(P, B), gDist(P, A), "PA = PB");
    near(texEval(c.s), shoelace([P, A, O, B]), "四角形 PAOB の面積", 1e-6);
  },
  powerChords(c) {
    // P を原点、A、B を x 軸上、C を別の向きに置き、3点を通る円と直線 PC の交点 D を求める
    for (const t of [50, 75, 110]) {
      const A = [c.a, 0], B = [-c.b, 0], u = gRot([1, 0], t), C = [c.c * u[0], c.c * u[1]], { O, R } = gCirc3(A, B, C);
      const ts = gRayCircle(u, O, R), k = ts.findIndex((x) => Math.abs(x - c.c) < 1e-9);
      assert.ok(k >= 0, "C は直線上の交点"); const tD = ts[1 - k];
      assert.ok(tD < 0, "D は P について C と反対側（P は円の内部）");
      near(texEval(c.pd), -tD, "PD", 1e-9); near(texEval(c.cd), c.c - tD, "CD", 1e-9);
    }
  },
  powerSecant(c) {
    // P を原点、A、B を x 軸上（同じ側）、C を別の向きに置き、3点を通る円から D と接点を作図する
    for (const t of [35, 55, 70]) {
      const P = [0, 0], A = [c.a, 0], B = [c.a + c.m, 0], u = gRot([1, 0], t), C = [c.c * u[0], c.c * u[1]], { O, R } = gCirc3(A, B, C);
      const ts = gRayCircle(u, O, R), k = ts.findIndex((x) => Math.abs(x - c.c) < 1e-9);
      assert.ok(k >= 0, "C は直線上の交点"); const tD = ts[1 - k];
      assert.ok(tD > c.c, "PC < PD");
      near(texEval(c.cd), tD - c.c, "CD", 1e-9);
      const X = gCircles(O, R, gMid(P, O), gDist(P, O) / 2);
      assert.equal(X.length, 2, "P は円の外");
      near(texEval(c.pt), gDist(P, X[0]), "PT", 1e-9);
    }
  },
  twoCircles(c) {
    const O1 = [0, 0], O2 = [c.d, 0], X = gCircles(O1, c.r1, O2, c.r2), L = gCommonTangents(c.r1, c.r2, c.d);
    let rel;
    if (X.length === 2) rel = "2点で交わる";
    else if (X.length === 1) rel = X[0][0] > 0 && X[0][0] < c.d ? "外接する" : "内接する";  // 接点が中心の間にあるか
    else rel = gDist(O1, gAdd(O2, [c.r2, 0])) < c.r1 && gDist(O1, gAdd(O2, [-c.r2, 0])) < c.r1 ? "一方が他方の内部にある" : "互いに外部にある";
    assert.equal(c.rel, rel, "位置関係"); assert.equal(c.n, L.length, "共通接線の本数");
  },
  commonTangent(c) {
    const L = gCommonTangents(c.r1, c.r2, c.d), O1 = [0, 0], O2 = [c.d, 0];
    assert.equal(L.length, 4, "離れた2円の共通接線は4本");
    for (const { n, k } of L) {
      const s1 = n[0] * O1[0] + n[1] * O1[1] - k, s2 = n[0] * O2[0] + n[1] * O2[1] - k;
      const X1 = [O1[0] - s1 * n[0], O1[1] - s1 * n[1]], X2 = [O2[0] - s2 * n[0], O2[1] - s2 * n[1]];  // 中心から接線に下ろした垂線の足
      near(texEval(Math.sign(s1) === Math.sign(s2) ? c.ex : c.inn), gDist(X1, X2), Math.sign(s1) === Math.sign(s2) ? "共通外接線" : "共通内接線", 1e-9);
    }
  },
  circleProof(c) {
    // 証明する性質を、いろいろな円・点の位置で数値として確かめる
    for (let i = 1; i <= 30; i++) {
      const R = 1 + (i % 5), O = [i % 3, -(i % 4)], P = (t) => gAdd(O, gRot([R, 0], t));
      if (c.v === "chords") {
        const A = P(10 + i), B = P(200 + 3 * i), C = P(100 + 2 * i), D = P(290 - i), X = gIntersect(A, gSub(B, A), C, gSub(D, C));
        near(gDist(X, A) * gDist(X, B), gDist(X, C) * gDist(X, D), "PA·PB = PC·PD", 1e-9);
      } else {
        const A = P(-90), B = P(-90 + 20 + 4 * i), C = P(-90 + 150 + 3 * i), T = gAdd(A, gRot(gSub(O, A), gSide(C, A, B) > 0 ? -90 : 90));
        assert.equal(gSide(T, A, B), -gSide(C, A, B), "T は C と反対側");
        near(gAngle(B, A, T), gAngle(A, C, B), "∠BAT = ∠ACB", 1e-9);
      }
    }
  },
  polyCount(c) {
    // 立体の頂点の座標を作り、凸包を求めて面・辺・頂点を数える
    const h = hull3(solidPts(c.solid, c.n));
    assert.equal(h.V, c.V, "頂点の数"); assert.equal(h.E, c.E, "辺の数"); assert.equal(h.F, c.F, "面の数");
    if (c.faces) { const m = faceHist(h), want = {}; for (const [p, k] of c.faces) want[p] = (want[p] || 0) + k; assert.deepEqual(m, want, "面の種類と数"); }
  },
  skewCount(c) {
    // 座標で、各辺と直線の関係（平行・同じ平面上で交わる・ねじれ）を判定して数える
    const [kind, line] = c.key.split("-"), pts = labeled(kind), h = hull3(Object.values(pts)), names = Object.keys(pts);
    const P = pts[line[0]], Q = pts[line[1]], u = v3.sub(Q, P);
    let par = 0, skew = 0, total = 0;
    for (const [i, j] of h.edges) {
      const A = pts[names[i]], B = pts[names[j]], w = v3.sub(B, A);
      if (new Set([names[i], names[j]]).size === 2 && [names[i], names[j]].sort().join("") === [...line].sort().join("")) continue;
      total++;
      if (v3.len(v3.cross(u, w)) < 1e-9) par++;
      else if (Math.abs(v3.dot(v3.sub(A, P), v3.cross(u, w))) > 1e-9) skew++;
    }
    assert.equal(par, c.par, "平行な辺"); assert.equal(skew, c.skew, "ねじれの位置にある辺");
  },
  cubeAngle(c) {
    const pts = labeled("cube");
    c.pairs.forEach(([l1, l2], k) => {
      const u = v3.sub(pts[l1[1]], pts[l1[0]]), w = v3.sub(pts[l2[1]], pts[l2[0]]);
      const t = (Math.acos(Math.abs(v3.dot(u, w)) / (v3.len(u) * v3.len(w))) * 180) / Math.PI;
      near(t, c.ans[k], "なす角", 1e-9);
    });
  },
  dualSolid(c) {
    // 1辺 a に拡大した立体の各面の重心を求め、その凸包の頂点・面の数と辺の長さを調べる
    const P0 = BASE[c.solid](), h0 = hull3(P0), e0 = v3.dist(P0[h0.edges[0][0]], P0[h0.edges[0][1]]);
    const P = P0.map((p) => v3.mul(p, c.a / e0)), h = hull3(P);
    const G = h.faces.map((fc) => v3.mul(fc.idx.reduce((s2, t) => v3.add(s2, P[t]), [0, 0, 0]), 1 / fc.idx.length)), hd = hull3(G);
    const name = { "4,4": "正四面体", "6,8": "正八面体", "8,6": "立方体" }[hd.V + "," + hd.F];
    assert.equal(name, c.name, "できる立体");
    const L = hd.edges.map(([i, j]) => v3.dist(G[i], G[j]));
    for (const x of L) near(x, L[0], "辺の長さがすべて等しい", 1e-9);
    near(texEval(c.edge), L[0], "1辺の長さ", 1e-9);
  },
  cubeSection(c) {
    // 平面と立方体の12本の辺の交点を求め、切り口の多角形を作って形と面積を調べる
    const a = c.a, pts = Object.fromEntries(Object.entries(labeled("cube")).map(([k, p]) => [k, v3.mul(p, a)]));
    const at = (s2) => (s2.startsWith("m") ? v3.mul(v3.add(pts[s2[1]], pts[s2[2]]), 0.5) : pts[s2]);
    const [X, Y, Z] = c.pts.map(at), n = v3.cross(v3.sub(Y, X), v3.sub(Z, X)), d = v3.dot(n, X), names = Object.keys(pts), h = hull3(Object.values(pts));
    const V = [];
    for (const [i, j] of h.edges) {
      const A = pts[names[i]], B = pts[names[j]], fa = v3.dot(n, A) - d, fb = v3.dot(n, B) - d;
      if (fa * fb > 1e-9) continue;
      const cand = Math.abs(fa - fb) < 1e-12 ? [A, B] : [v3.add(A, v3.mul(v3.sub(B, A), fa / (fa - fb)))];
      for (const q of cand) if (Math.abs(v3.dot(n, q) - d) < 1e-9 && !V.some((v) => v3.dist(v, q) < 1e-9)) V.push(q);
    }
    const O = v3.mul(V.reduce((s2, v) => v3.add(s2, v), [0, 0, 0]), 1 / V.length), e1 = v3.sub(V[0], O), e2 = v3.cross(n, e1);
    V.sort((p, q) => Math.atan2(v3.dot(v3.sub(p, O), e2), v3.dot(v3.sub(p, O), e1)) - Math.atan2(v3.dot(v3.sub(q, O), e2), v3.dot(v3.sub(q, O), e1)));
    const m = V.length, side = V.map((p, k) => v3.dist(p, V[(k + 1) % m])), vec = V.map((p, k) => v3.sub(V[(k + 1) % m], p));
    const eq = (x, y) => Math.abs(x - y) < 1e-9, par = (k, l) => v3.len(v3.cross(vec[k], vec[l])) < 1e-9;
    const ang = V.map((p, k) => { const u = v3.sub(V[(k + m - 1) % m], p), w = v3.sub(V[(k + 1) % m], p); return Math.acos(v3.dot(u, w) / (v3.len(u) * v3.len(w))); });
    let name = "その他";
    if (m === 3) name = eq(side[0], side[1]) && eq(side[1], side[2]) ? "正三角形" : eq(side[0], side[1]) || eq(side[1], side[2]) || eq(side[0], side[2]) ? "二等辺三角形" : "三角形";
    else if (m === 4) {
      const allEq = side.every((x) => eq(x, side[0])), right = ang.every((x) => eq(x, Math.PI / 2)), p02 = par(0, 2), p13 = par(1, 3);
      name = allEq && right ? "正方形" : allEq ? "ひし形" : right ? "長方形" : p02 !== p13 && (p02 ? eq(side[1], side[3]) : eq(side[0], side[2])) ? "等脚台形" : "四角形";
    } else if (m === 6) name = side.every((x) => eq(x, side[0])) && ang.every((x) => eq(x, ang[0])) ? "正六角形" : "六角形";
    assert.equal(name, c.name, "切り口の形");
    let S = [0, 0, 0];
    for (let k = 0; k < m; k++) S = v3.add(S, v3.cross(v3.sub(V[k], O), v3.sub(V[(k + 1) % m], O)));
    near(texEval(c.area), v3.len(S) / 2, "切り口の面積", 1e-7);
  },
  fullerene(c) {
    // 五角形の数 x を 0〜200 で全部調べ、辺・頂点の数が整数でオイラーの多面体定理を満たすものを探す
    const sol = [];
    for (let x = 0; x <= 200; x++) {
      const t = 5 * x + 6 * c.h;
      if (t % 2 || t % 3) continue;
      if (t / 3 - t / 2 + x + c.h === 2) sol.push([x, t / 3, t / 2]);
    }
    assert.deepEqual(sol, [[c.x, c.V, c.E]], "五角形の数・頂点・辺");
    if (c.h === 20) { const h = hull3(solidPts("trunc-icosa-soccer")); assert.deepEqual(faceHist(h), { 5: 12, 6: 20 }); assert.equal(h.V, c.V); assert.equal(h.E, c.E); assert.ok(h.deg.every((x) => x === 3)); }
  },
  solidProof(c) {
    if (c.v === "five") {
      // 頂点に集まる角の和が 360° 未満になる (p, q) を数値で探し、それぞれ実際の正多面体があることを確かめる
      const pq = [];
      for (let p = 3; p <= 40; p++) for (let q = 3; q <= 40; q++) if (q * (Math.PI - (2 * Math.PI) / p) < 2 * Math.PI - 1e-12) pq.push(p + "," + q);
      const real = Object.keys(BASE).map((k) => { const h = hull3(BASE[k]()); return Object.keys(faceHist(h))[0] + "," + h.deg[0]; });
      assert.deepEqual(pq.sort(), real.sort(), "正多面体の (p, q)");
    } else {
      const h = hull3(BASE.icosa());
      assert.deepEqual(faceHist(h), { 3: 20 }); assert.ok(h.deg.every((x) => x === 5));
      const fs2 = []; for (let f2 = 1; f2 <= 1000; f2++) if ((3 * f2) % 10 === 0 && (3 * f2) / 5 - (3 * f2) / 2 + f2 === 2) fs2.push(f2);
      assert.deepEqual(fs2, [20], "面の数");
    }
  },
  // --- 約数と倍数（mA-3）：約数を1つずつ割って書き出し、素因数分解の公式を使わずに確かめる ---
  divCount(c) { assert.equal(bDivs(c.n).length, c.count, "約数の個数"); },
  divSum(c) { assert.equal(bDivs(c.n).reduce((s, d) => s + d, 0), c.sum, "約数の総和"); },
  gcdLcm(c) {
    assert.equal(c.G, Math.max(...bDivs(c.a).filter((d) => c.b % d === 0)), "最大公約数");
    assert.equal(c.L, bLcm(c.a, c.b), "最小公倍数");
  },
  tileGcd(c) {
    if (c.v === "gcd") {
      // しきつめられる正方形の1辺を大きい方から探す
      let s = Math.min(c.h, c.w); while (c.h % s || c.w % s) s--;
      assert.equal(c.side, s, "タイルの1辺"); assert.equal(c.count, (c.h * c.w) / (s * s), "タイルの枚数");
    } else {
      assert.equal(c.side, bLcm(c.h, c.w), "正方形の1辺"); assert.equal(c.count, (c.side * c.side) / (c.h * c.w), "カードの枚数");
    }
  },
  divMult(c) {
    const ok = bDivs(c.n).filter((d) => (c.m ? d % c.m === 0 : d % 2 === 1));
    assert.equal(ok.length, c.count, "条件を満たす約数の個数");
  },
  glPairs(c) {
    // a < b ≦ L の組をすべて調べる
    const found = [];
    for (let a = 1; a <= c.L; a++) for (let b = a + 1; b <= c.L; b++) {
      if (c.L % a || c.L % b) continue;
      if (Math.max(...bDivs(a).filter((d) => b % d === 0)) === c.G && bLcm(a, b) === c.L) found.push([a, b]);
    }
    assert.deepEqual(c.pairs, found, "2数の組");
  },
  factPow(c) {
    // 1 から n までの数を1つずつ p で割れるだけ割って数える
    let k = 0;
    for (let i = 2; i <= c.n; i++) for (let x = i; x % c.p === 0; x /= c.p) k++;
    assert.equal(c.k, k, "素因数の個数");
    if (c.p === 5) {
      // 末尾の 0 の個数は、n! を BigInt で計算して数える
      let f = 1n; for (let i = 2n; i <= BigInt(c.n); i++) f *= i;
      const t = f.toString();
      assert.equal(c.k, t.length - t.replace(/0+$/, "").length, "末尾の 0 の個数");
    }
  },
  minDivK(c) {
    for (let m = 1; m < c.n; m++) assert.notEqual(bDivs(m).length, c.k, `${m} の方が小さい`);
    assert.equal(bDivs(c.n).length, c.k, "約数の個数");
  },
  divProof(c) {
    if (c.v === "odd") for (let n = 1; n <= 3000; n++) assert.equal(bDivs(n).length % 2 === 1, Number.isInteger(Math.sqrt(n)), `${n}`);
    else for (let a = 1; a <= 60; a++) for (let b = 1; b <= 60; b++) {
      const G = Math.max(...bDivs(a).filter((d) => b % d === 0));
      assert.equal(a * b, G * bLcm(a, b), `${a}, ${b}`);
    }
  },
  // --- 互除法と不定方程式（mA-3）：割り算の式を確かめ、解は範囲内の整数を全部調べて数える ---
  euclidGcd(c) {
    assert.equal(c.G, Math.max(...bDivs(c.b).filter((d) => c.a % d === 0)), "最大公約数");
    let [u, v] = [c.a, c.b];
    for (const [x, y, q, r] of c.rows) {
      assert.deepEqual([x, y], [u, v], "割り算がつながっている");
      assert.ok(x === y * q + r && r >= 0 && r < y, `${x} = ${y} × ${q} + ${r}`);
      [u, v] = [y, r];
    }
    assert.equal(v, 0, "余り 0 で終わる"); assert.equal(u, c.G, "最後に割った数");
  },
  reduceFrac(c) {
    assert.equal(c.num * c.b, c.den * c.a, "値が等しい");
    assert.equal(bDivs(c.a).filter((d) => c.b % d === 0).length, 1, "既約分数");
  },
  linDio(c) {
    // |x| ≦ 200 の整数解をすべて書き出し、一般の解の式で表せるものと一致するか
    const found = [], formula = [];
    for (let x = -200; x <= 200; x++) for (let y = -2000; y <= 2000; y++) if (c.A * x + c.B * y === c.C) found.push(x + "," + y);
    for (let k = -500; k <= 500; k++) { const x = c.x0 + c.dx * k, y = c.y0 + c.dy * k; if (Math.abs(x) <= 200 && Math.abs(y) <= 2000) formula.push(x + "," + y); }
    assert.ok(found.length >= 3, "解がある");
    assert.deepEqual(formula.sort(), found.sort(), "整数解の全体");
  },
  natSol(c) {
    const found = [];
    for (let x = 1; x <= c.C; x++) for (let y = 1; y <= c.C; y++) if (c.A * x + c.B * y === c.C) found.push([x, y]);
    assert.deepEqual(c.sols, found, "自然数解");
  },
  crtMin(c) {
    let n = 100; while (n % c.a !== c.r1 || n % c.b !== c.r2) n++;
    assert.equal(c.n, n, "3桁で最も小さい数");
    for (let m = 1; m <= 600; m++) assert.equal(m % c.a === c.r1 && m % c.b === c.r2, m % c.L === c.n0 % c.L, `${m} の条件`);
  },
  buyMax(c) {
    const found = [];
    for (let x = 1; 10 * c.p * x <= 10 * c.t; x++) for (let y = 1; 10 * c.q * y <= 10 * c.t; y++) if (10 * c.p * x + 10 * c.q * y === 10 * c.t) found.push([x, y]);
    assert.deepEqual(c.sols, found, "買い方");
    const mx = Math.max(...found.map(([x, y]) => x + y));
    assert.equal(c.x + c.y, mx, "個数の合計が最大");
    assert.equal(found.filter(([x, y]) => x + y === mx).length, 1, "最大はただ1つ");
  },
  euclidProof(c) {
    if (c.v === "euclid") for (let a = 1; a <= 150; a++) for (let b = 1; b <= a; b++) {
      const r = a % b; if (!r) continue;
      const ab = bDivs(b).filter((d) => a % d === 0), br = bDivs(b).filter((d) => r % d === 0);
      assert.deepEqual(ab, br, `${a}, ${b} の公約数`);
    }
    else for (let a = 1; a <= 30; a++) for (let b = 1; b <= 30; b++) {
      if (bDivs(a).filter((d) => b % d === 0).length !== 1) continue;
      for (let k = -60; k <= 60; k++) if ((a * k) % b === 0) assert.equal(Math.abs(k % b), 0, `${a}, ${b}, ${k}`);
    }
  },
  // --- n 進法（mA-3）：各位の数を左から順に読む（ホーナー法）・全部数える・全通り試す方法で確かめる ---
  baseToDec(c) { assert.equal(hornerB(c.s, c.b), c.N, "10 進法の値"); },
  decToBase(c) { assert.equal(hornerB(c.s, c.b), c.N, "n 進法の値"); assert.notEqual(c.s[0], "0", "先頭は 0 でない"); },
  baseConv(c) { assert.equal(hornerB(c.s, c.p), hornerB(c.t, c.q), "値が等しい"); assert.notEqual(c.t[0], "0", "先頭は 0 でない"); },
  baseArith(c) {
    const a = hornerB(c.a, c.b), b = hornerB(c.c, c.b);
    assert.equal(hornerB(c.R, c.b), c.op === "+" ? a + b : a * b, "計算結果");
  },
  baseFracToDec(c) {
    // n 進法の小数を、分母 b^m の分数にして、10 進法の小数と掛け合わせて比べる
    const [i, f] = c.s.split("."), num = BigInt(hornerB(i + f, c.b)), den = BigInt(c.b) ** BigInt(f.length);
    const [di, df = ""] = c.dec.split("."), dn = BigInt(di + df), dd = 10n ** BigInt(df.length);
    assert.equal(num * dd, dn * den, "値が等しい");
  },
  decToBaseFrac(c) {
    const f = c.s.split(".")[1], num = BigInt(hornerB(f, c.b)), den = BigInt(c.b) ** BigInt(f.length);
    const [di, df = ""] = c.x.split("."), dn = BigInt(di + df), dd = 10n ** BigInt(df.length);
    assert.equal(num * dd, dn * den, "値が等しい");
  },
  baseDigits(c) {
    let n = 0;
    for (let x = 1; x < c.b ** (c.k + 1); x++) if (digitsB(x, c.b).length === c.k) n++;
    assert.equal(c.count, n, "k 桁の数の個数");
  },
  ternaryWeights(c) {
    // 5 個のおもりを「量る物の皿・反対の皿・使わない」の 3^5 通りすべて試す
    const W = [1, 3, 9, 27, 81], found = [];
    for (let m = 0; m < 243; m++) {
      let t = m, bal = 0; const pos = [], neg = [];
      for (const w of W) { const d = t % 3; t = Math.floor(t / 3); if (d === 1) { bal += w; pos.push(w); } if (d === 2) { bal -= w; neg.push(w); } }
      if (bal === c.N) found.push([pos, neg]);
    }
    assert.equal(found.length, 1, "量り方はただ1つ");
    assert.deepEqual([[...c.pos].sort((a, b) => a - b), [...c.neg].sort((a, b) => a - b)], found[0], "おもりの置き方");
  },
  baseProof(c) {
    if (c.v === "digitsum") for (let n = 2; n <= 10; n++) for (let N = 1; N <= 3000; N++) {
      const S = digitsB(N, n).reduce((s, d) => s + d, 0);
      assert.equal(N % (n - 1) === 0, S % (n - 1) === 0, `${n} 進法の ${N}`);
    }
    else for (let n = 2; n <= 10; n++) for (let k = 1; n ** k <= 100000; k++) {
      let mx = 0; for (let x = 1; x < n ** (k + 1); x++) if (digitsB(x, n).length === k) mx = x;
      assert.equal(mx, n ** k - 1, `${n} 進法 ${k} 桁`);
    }
  },
  cubeForm(c) {
    // 3乗の形への因数分解：式として一致し、答えが「整数係数で係数に共通の約数のない1次式」の3乗であること
    checks.poly({ kind: "identity", expr: c.expr, want: c.want });
    const a = parsePoly(c.want);
    assert.ok(a.factors && a.factors.sign === 1 && a.factors.list.length === 1, `1つの式の累乗になっていない: ${c.want}`);
    const f = a.factors.list[0];
    assert.ok(f.paren && f.e === 3 && pDeg(f.base) === 1, `1次式の3乗になっていない: ${c.want}`);
    assert.equal(gcd(0, [...f.base.values()].reduce(gcd, 0)), 1, `係数に共通の約数が残っている: ${c.want}`);
  },
  binomCoef(c) {
    // 展開式の係数：問題の式（画面の TeX）を読み、多項式としてかけ算をくり返して展開した係数と比べる
    assert.equal(parsePoly(c.expr).p.get(mono(c.mono)) || 0, c.want, `${c.expr} の ${mono(c.mono)} の係数`);
  },
  multiCoef(c) { checks.binomCoef(c); },
  binomConst(c) {
    // (x^α + c/x^β)^n の定数項：n 個の因数からどちらを選ぶかの 2^n 通りをすべて足し上げる
    let sum = 0;
    for (let m = 0; m < 2 ** c.n; m++) {
      let e = 0, v = 1;
      for (let j = 0; j < c.n; j++) if ((m >> j) & 1) { e -= c.be; v *= c.c; } else e += c.al;
      if (e === 0) sum += v;
    }
    assert.ok(sum !== 0, "定数項がある");
    assert.equal(c.want, sum, "定数項");
  },
  binomSum(c) {
    // パスカルの三角形を足し算で作り、Σ nCk m^k を直接計算する
    let row = [1];
    for (let i = 0; i < c.n; i++) row = [...row, 0].map((v, j) => v + (j ? row[j - 1] : 0));
    assert.equal(row.reduce((s, v, k) => s + v * c.m ** k, 0), c.want, "二項係数を含む和");
  },
  powMod(c) {
    let v = 1n;
    for (let i = 0; i < c.n; i++) v = (v * BigInt(c.a)) % BigInt(c.m);
    assert.equal(Number(v), c.want, `${c.a}^${c.n} を ${c.m} で割った余り`);
  },
  binomProof(c) {
    // 証明する等式を、パスカルの三角形（BigInt）で n = 1〜40 について確かめる
    const rows = [[1n]];
    for (let i = 1; i <= 80; i++) rows.push([...rows[i - 1], 0n].map((v, j) => v + (j ? rows[i - 1][j - 1] : 0n)));
    for (let n = 1; n <= 40; n++) {
      if (c.v === "ksum") assert.equal(rows[n].reduce((s, v, k) => s + BigInt(k) * v, 0n), BigInt(n) * 2n ** BigInt(n - 1), `n = ${n}`);
      else assert.equal(rows[n].reduce((s, v) => s + v * v, 0n), rows[2 * n][n], `n = ${n}`);
    }
  },
  polyDiv(c) {
    // 整式の割り算：問題の式・答えの式を読み、A = BQ + R と（R の次数）<（B の次数）を多項式として確かめる
    const A = parsePoly(c.A).p, B = parsePoly(c.B).p, Q = parsePoly(c.Q).p, R = parsePoly(c.R).p;
    assert.ok(pEq(A, pAdd(pMul(B, Q), R)), `${c.A} ≠ (${c.B})(${c.Q}) + ${c.R}`);
    assert.ok(R.size === 0 || pDeg(R) < pDeg(B), `余り ${c.R} の次数が割る式以上`);
  },
  polyDivisor(c) { checks.polyDiv({ A: c.A, B: c.B, Q: c.Q, R: c.R }); },
  fracEq(c) {
    // 分数式の計算：問題の式と答えの式を、いろいろな x の値で数として計算して比べる。答えが約分しきってあること（分母の有理数の根で分子が 0 にならない）も確かめる
    assert.equal(c.want, c.den === "1" ? c.num : `\\frac{${c.num}}{${c.den}}`, "答えの形");
    let used = 0;
    for (const x of [-7.3, -4.6, -2.15, -0.7, 0.35, 1.45, 2.7, 3.9, 5.25, 8.1]) {
      const e = c.expr.split(" \\div ").map((t) => texEval(t, { x })).reduce((u, v) => u / v), w = texEval(c.want, { x });
      if (!Number.isFinite(e) || !Number.isFinite(w) || Math.abs(e) > 1e8) continue;
      near(w, e, `x = ${x} での値`, 1e-7 * Math.max(1, Math.abs(e)));
      used++;
    }
    assert.ok(used >= 6, "比べた点が少ない");
    const coefs = (s) => { const p = parsePoly(s).p, a = []; for (const [k, v] of p) { const m = unmono(k); assert.ok(Object.keys(m).every((t) => t === "x"), `x 以外の文字: ${s}`); a[m.x || 0] = v; } for (let j = 0; j < a.length; j++) a[j] = a[j] || 0; return a; };
    const N = coefs(c.num), D = coefs(c.den);
    const val = (a, P, Qd) => a.reduce((s, v, j) => s + v * P ** j * Qd ** (a.length - 1 - j), 0);
    const divs = (n) => { n = Math.abs(n); const d = []; for (let j = 1; j <= n; j++) if (n % j === 0) d.push(j); return d; };
    const cands = D[0] === 0 ? [[0, 1]] : [];
    if (D[0] !== 0) for (const P0 of divs(D[0])) for (const Qd of divs(D.at(-1))) for (const sg of [1, -1]) cands.push([sg * P0, Qd]);
    for (const [P0, Qd] of cands) if (val(D, P0, Qd) === 0) assert.notEqual(val(N, P0, Qd) * Qd ** Math.max(0, D.length - N.length), 0, `x = ${P0}/${Qd} で分子と分母がともに 0（約分できる）`);
  },
  powDivProof(c) {
    // x^n − a^n は x − a で、n が奇数なら x^n + a^n は x + a で割り切れることを、整数の値（BigInt）で確かめる
    for (let n = 2; n <= 15; n++) for (let a = -5n; a <= 5n; a++) for (let x = -6n; x <= 6n; x++) {
      const N = BigInt(n);
      if (c.v === "diff") {
        let q = 0n; for (let k = 0n; k < N; k++) q += x ** (N - 1n - k) * a ** k;
        assert.equal((x - a) * q, x ** N - a ** N, `n = ${n}`);
      } else if (n % 2 === 1 && x !== -a) assert.equal((x ** N + a ** N) % (x + a), 0n, `n = ${n}, a = ${a}, x = ${x}`);
    }
  },
  identCoef(c) {
    // 恒等式：答えの a, b, c を右辺に入れて展開し、左辺と多項式として一致するかを調べる
    const X = `(x ${c.h > 0 ? "-" : "+"} ${Math.abs(c.h)})`;
    assert.ok(pEq(parsePoly(c.lhs).p, parsePoly(`${c.a}*${X}^2 + ${c.b}*${X} + ${c.c}`.replace(/\+ -/g, "- ")).p), "恒等式にならない");
  },
  partialFrac(c) {
    // 部分分数：答えの a, b を入れた右辺と左辺を、いろいろな x の値で比べる
    for (const x of [-7.3, -2.45, 0.35, 1.7, 4.15, 9.2]) {
      if (Math.abs(x + c.p) < 1e-6 || Math.abs(x + c.q) < 1e-6) continue;
      near(texEval(c.expr, { x }), c.a / (x + c.p) + c.b / (x + c.q), `x = ${x}`, 1e-9);
    }
  },
  ratioVal(c) {
    // 比例式：いろいろな k で x, y, z を作り、式の値を直接計算する
    for (const k of [-3.5, -1, 0.25, 2, 7.75]) {
      const x = c.a * k, y = c.b * k, z = c.c * k;
      near(texEval(c.want), (x * y + y * z + z * x) / (x * x + y * y + z * z), `k = ${k}`, 1e-12);
    }
  },
  amgmMin(c) {
    // 最小値：x > lo の範囲を細かく調べて（最後は黄金分割で詰めて）最小値とそのときの x を求める
    const f = (x) => texEval(c.expr, { x });
    let bx = c.lo + 1e-3, bv = f(bx);
    for (let x = c.lo + 1e-3; x <= c.lo + 60; x += 2e-2) { const v = f(x); if (v < bv) { bv = v; bx = x; } }
    let lo = Math.max(c.lo + 1e-9, bx - 4e-2), hi = bx + 4e-2;
    for (let i = 0; i < 80; i++) { const m1 = lo + (hi - lo) * 0.382, m2 = lo + (hi - lo) * 0.618; if (f(m1) < f(m2)) hi = m2; else lo = m1; }
    near(f((lo + hi) / 2), c.min, "最小値", 1e-7);
    if (c.at !== undefined) near((lo + hi) / 2, c.at, "最小になる x", 1e-4);
    for (let x = c.lo + 1e-4; x <= c.lo + 300; x = c.lo + (x - c.lo) * 1.05) assert.ok(f(x) >= c.min - 1e-9, `x = ${x} で最小値より小さい`);
  },
  amgmLinear(c) {
    // ax + by = s 上を x で細かく動かして xy の最大値を探す
    let bx = 0, bv = -Infinity;
    const N = 200000;
    for (let i = 1; i < N; i++) { const x = (c.s / c.a) * i / N, v = x * (c.s - c.a * x) / c.b; if (v > bv) { bv = v; bx = x; } }
    near(texEval(c.max), bv, "最大値", 1e-6);
    near(texEval(c.x), bx, "x", 2e-4);
    near(texEval(c.y), (c.s - c.a * texEval(c.x)) / c.b, "y は条件を満たす", 1e-12);
  },
  sqrtCompare(c) {
    const S = ([a, b]) => Math.sqrt(a) + Math.sqrt(b);
    assert.ok(S(c.big) > S(c.small) + 1e-9, "大小が逆");
  },
  csMin(c) {
    // 直線 ax + by = c 上の点を細かく動かして x^2 + y^2 の最小を探す
    const nx = c.a, ny = c.b, L = Math.hypot(nx, ny), x0 = (c.a * c.c) / (L * L) + 3, y0 = (c.c - c.a * x0) / c.b;
    const dx = -ny / L, dy = nx / L;
    let bv = Infinity, bt = 0;
    for (let t = -40; t <= 40; t += 1e-4) { const v = (x0 + t * dx) ** 2 + (y0 + t * dy) ** 2; if (v < bv) { bv = v; bt = t; } }
    near(texEval(c.min), bv, "最小値", 1e-7);
    const X = texEval(c.x), Y = texEval(c.y);
    near(c.a * X + c.b * Y, c.c, "条件を満たす", 1e-12);
    near(X, x0 + bt * dx, "x", 1e-3); near(Y, y0 + bt * dy, "y", 1e-3);
  },
  ineqProof(c) {
    // 証明する式を、いろいろな値で確かめる
    for (let i = 1; i <= 2000; i++) {
      const v = (k) => ((i * 7919 + k * 104729) % 2001) / 100 - 10;
      if (c.v === "sq") {
        const [a, b, d] = [v(1), v(2), v(3)];
        assert.ok(a * a + b * b + d * d >= a * b + b * d + d * a - 1e-9, "不等式");
        near(a * a + b * b + d * d - (a * b + b * d + d * a), ((a - b) ** 2 + (b - d) ** 2 + (d - a) ** 2) / 2, "平方の和", 1e-9);
      } else {
        const b = v(1), d = v(2), k = v(3);
        if (Math.abs(b) < 1e-3 || Math.abs(d) < 1e-3 || Math.abs(k - 1) < 1e-3) continue;
        const a = b * k, cc = d * k;
        near((a + b) / (a - b), (cc + d) / (cc - d), "等式", 1e-6 * Math.max(1, Math.abs((a + b) / (a - b))));
      }
    }
  },
  cpxQuad(c) {
    // 複素数と2次方程式：解の公式は使わず、x^2 + Bx + C の2つの根を数値の反復（Durand–Kerner 法）で求め、
    // 判別式は定義どおり、ほかの答えは根を代入・計算した値と比べる
    const add = (u, v) => [u[0] + v[0], u[1] + v[1]], mul = (u, v) => [u[0] * v[0] - u[1] * v[1], u[0] * v[1] + u[1] * v[0]];
    const div = (u, v) => { const d = v[0] * v[0] + v[1] * v[1]; return [(u[0] * v[0] + u[1] * v[1]) / d, (u[1] * v[0] - u[0] * v[1]) / d]; };
    const evalQ = (cf, z) => cf.reduce((t, a) => add(mul(t, z), [a, 0]), [0, 0]); // 係数（高い次数から）で多項式の値
    const rootsOf = (cf) => { // 2次の多項式（最高次の係数 1）の根
      let z = [[0.4, 0.9], [-0.65, 0.72]];
      for (let it = 0; it < 500; it++) z = z.map((zi, i) => add(zi, mul([-1, 0], div(evalQ(cf, zi), mul(add(zi, mul([-1, 0], z[1 - i])), [1, 0])))));
      return z.sort((u, v) => v[1] - u[1]); // 虚部が正の方を先に
    };
    const nearC = (u, v, msg) => { near(u[0], v[0], `${msg}（実部）`, 1e-7); near(u[1], v[1], `${msg}（虚部）`, 1e-7); };
    // a + bi の TeX を複素数に（i を x として読み、x について1次式であることも確かめる）
    const cpxVal = (tex) => { const f = (x) => texEval(tex.replace(/i/g, "x"), { x }); const a = f(0), b = f(1) - a; near(f(2) - a, 2 * b, `${tex} が a + bi の形`, 1e-9); return [a, b]; };
    // x の2次以下の多項式の TeX → 係数（高い次数から）
    const coefs = (tex) => { const f = (x) => texEval(tex, { x }); const c0 = f(0), c1 = (f(1) - f(-1)) / 2, c2 = (f(1) + f(-1)) / 2 - c0; near(f(3), 9 * c2 + 3 * c1 + c0, `${tex} が2次以下`, 1e-9); return [c2, c1, c0]; };
    if (c.kind === "conjProof") {
      for (let t = 1; t <= 200; t++) {
        const a = (t % 5) + 1, b = ((t * 7) % 11) - 5, cc = Math.floor((b * b) / (4 * a)) + 1 + (t % 4);
        const [z] = rootsOf([1, b / a, cc / a]);
        assert.ok(Math.abs(z[1]) > 1e-6, "虚数解");
        nearC(evalQ([a, b, cc], [z[0], -z[1]]), [0, 0], "共役も解");
      }
      return;
    }
    const cf = [1, c.B, c.C], [al, be] = rootsOf(cf);
    nearC(evalQ(cf, al), [0, 0], "根の計算");
    assert.ok(al[1] > 1e-6, "虚数解をもつ");
    switch (c.kind) {
      case "disc":
        near(texEval(c.want), c.B * c.B - 4 * c.C, "判別式");
        assert.equal(c.sort, texEval(c.want) < 0 ? "異なる2つの虚数解" : texEval(c.want) > 0 ? "異なる2つの実数解" : "重解", "解の種類");
        break;
      case "roots": nearC([+c.re, +c.im], al, "虚部が正の解"); nearC([+c.re, -c.im], be, "もう一方の解"); break;
      case "sumprod": nearC([texEval(c.sum), 0], add(al, be), "α + β"); nearC([texEval(c.prod), 0], mul(al, be), "αβ"); break;
      case "recip": nearC(cpxVal(c.want), div([1, 0], al), "1/α"); break;
      case "sym": {
        const v = c.sym === "sq" ? add(mul(al, al), mul(be, be)) : c.sym === "cube" ? add(mul(al, mul(al, al)), mul(be, mul(be, be))) : add(div(be, al), div(al, be));
        nearC([texEval(c.want), 0], v, `対称式 ${c.sym}`);
        break;
      }
      case "neweq": {
        const k = coefs(c.want.replace(/\s*=\s*0$/, ""));
        near(k[0], 1, "x^2 の係数");
        for (const z of [al, be]) nearC(evalQ(k, add(z, [c.k, 0])), [0, 0], "α + k、β + k が解");
        break;
      }
      case "power": {
        const r = coefs(c.rem);
        near(r[0], 0, "余りは1次以下");
        for (const z of [al, be]) nearC(evalQ(r, z), mul(z, mul(z, z)), "余りに解を代入すると x^3 の値");
        nearC(cpxVal(c.want), mul(al, mul(al, al)), "α^3");
        break;
      }
      default: throw new Error(`未知の種類 ${c.kind}`);
    }
  },
  highEq(c) {
    // 剰余の定理・因数定理と高次方程式：剰余の定理・因数定理・解と係数の関係は使わない。
    // 余りは多項式の筆算（割り算）で、解は数値の反復（Durand–Kerner 法）で求め、答えの式は x にいろいろな値を入れて比べる
    const longDiv = (num, den) => { // 係数（高い次数から）の割り算 → [商, 余り]
      const r = [...num], qt = [];
      while (r.length >= den.length) { const t = r[0] / den[0]; qt.push(t); den.forEach((d, i) => { r[i] -= t * d; }); r.shift(); }
      return [qt, r];
    };
    const horner = (cf, x) => cf.reduce((t, a) => t * x + a, 0);
    const add = (u, v) => [u[0] + v[0], u[1] + v[1]], sub = (u, v) => [u[0] - v[0], u[1] - v[1]], mul = (u, v) => [u[0] * v[0] - u[1] * v[1], u[0] * v[1] + u[1] * v[0]];
    const div = (u, v) => { const d = v[0] * v[0] + v[1] * v[1]; return [(u[0] * v[0] + u[1] * v[1]) / d, (u[1] * v[0] - u[0] * v[1]) / d]; };
    const evalC = (cf, z) => cf.reduce((t, a) => add(mul(t, z), [a, 0]), [0, 0]);
    const roots3 = (cf) => { // 最高次の係数 1 の3次式の根
      let z = [[0.4, 0.9], [-0.65, 0.72], [1.1, -0.3]];
      for (let it = 0; it < 800; it++) z = z.map((zi, i) => sub(zi, div(evalC(cf, zi), z.reduce((t, zj, j) => (j === i ? t : mul(t, sub(zi, zj))), [1, 0]))));
      z.forEach((zi) => near(Math.hypot(...evalC(cf, zi)), 0, "根の計算", 1e-8));
      return z;
    };
    const sameSet = (got, want, msg) => {
      assert.equal(got.length, want.length, msg);
      const left = [...want];
      for (const g of got) { const k = left.findIndex((w) => Math.hypot(g[0] - w[0], g[1] - w[1]) < 1e-6); assert.ok(k >= 0, `${msg}: ${g} が答えにない`); left.splice(k, 1); }
    };
    const fx = (tex) => (x) => texEval(tex, { x });
    switch (c.kind) {
      case "factorProof": {
        for (let t = 1; t <= 300; t++) {
          const cf = [1 + (t % 3), ((t * 7) % 9) - 4, ((t * 5) % 11) - 5, ((t * 3) % 13) - 6, (t % 7) - 3], k = (t % 9) - 4;
          const [, r] = longDiv(cf, [1, -k]);
          near(r[0], horner(cf, k), "x - k で割った余りは F(k)");
          if (horner(cf, k) === 0) assert.equal(r[0], 0, "F(k) = 0 なら割り切れる");
        }
        return;
      }
      case "rem": near(texEval(c.want), longDiv(c.cf, [1, -c.d])[1][0], "x - d で割った余り"); return;
      case "root": {
        const C = Math.abs(c.cf[3]), found = [];
        for (let x = -C; x <= C; x++) if (x !== 0 && longDiv(c.cf, [1, -x])[1][0] === 0) found.push(x);
        assert.deepEqual(found, [Number(c.want)], "整数の解はただ1つ");
        return;
      }
      case "factor": {
        const f = fx(c.want);
        for (const x of [-3, -2, -1, 0, 1, 2, 3, 0.5]) near(f(x), horner(c.cf, x), `因数分解が P(x) と一致（x = ${x}）`, 1e-9);
        const m = c.want.match(/^\((x [+-] \d+)\)\((.+)\)$/);
        assert.ok(m, "1次式 × 2次式の形");
        const g = fx(m[2]), c0 = g(0), c1 = (g(1) - g(-1)) / 2, c2 = (g(1) + g(-1)) / 2 - c0;
        near(c2, 1, "2次式の x^2 の係数");
        assert.ok(c1 * c1 - 4 * c2 * c0 < 0, "2次式は実数の範囲で因数分解できない");
        return;
      }
      case "solve": {
        const rt = +c.real, u = +c.re, v = +c.im;
        sameSet(roots3(c.cf), [[rt, 0], [u, v], [u, -v]], "3次方程式の解");
        return;
      }
      case "remq": {
        const den = [1, -(c.rt + c.d), c.rt * c.d], [, r] = longDiv(c.cf, den), f = fx(c.want);
        for (const x of [-2, 0, 1, 3]) near(f(x), r[0] * x + r[1], `余り（x = ${x}）`, 1e-9);
        return;
      }
      case "sym3": {
        const z = roots3(c.cf), [a, b, d] = z;
        near(texEval(c.sum), add(add(a, b), d)[0], "解の和");
        near(texEval(c.pair), add(add(mul(a, b), mul(b, d)), mul(d, a))[0], "2つずつの積の和");
        near(texEval(c.prod), mul(mul(a, b), d)[0], "解の積");
        return;
      }
      case "coef": {
        const g = [1, texEval(c.a), texEval(c.b), texEval(c.c)], al = roots3(c.cf).find((z) => Math.abs(z[1]) > 1e-6);
        assert.ok(al, "P(x) = 0 は虚数解をもつ");
        near(Math.hypot(...evalC(g, al)), 0, "α が解", 1e-7);
        near(horner(g, c.s), 0, "x = s が解", 1e-9);
        return;
      }
      default: throw new Error(`未知の種類 ${c.kind}`);
    }
  },
  ptLine(c) {
    // 点と直線：内分・外分・重心・点と直線の距離の公式は使わない。座標から長さ・比・角を測って確かめる
    const pt = (xy) => xy.map((t) => texEval(t));
    const dist = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]);
    const cross = (o, u, v) => (u[0] - o[0]) * (v[1] - o[1]) - (u[1] - o[1]) * (v[0] - o[0]);
    const onLine = (eq, X, msg) => near(texEval(eq, { x: X[0], y: X[1] }), 0, msg, 1e-9);
    const lineOf = (eq) => { const f = (x, y) => texEval(eq, { x, y }); const k = f(0, 0); return [f(1, 0) - k, f(0, 1) - k, k]; }; // ax + by + c の係数
    switch (c.kind) {
      case "medianProof":
        for (let t = 1; t <= 300; t++) {
          const A = [(t % 7) - 3, ((t * 3) % 11) - 5], B = [((t * 5) % 9) - 4, ((t * 7) % 13) - 6], C = [((t * 11) % 15) - 7, (t % 5) - 2];
          const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
          near(dist(C, A) ** 2 + dist(C, B) ** 2, 2 * (dist(C, M) ** 2 + dist(A, M) ** 2), "中線定理");
        }
        return;
      case "distMid": {
        near(texEval(c.AB), dist(c.A, c.B), "AB の長さ");
        const M = pt(c.M);
        near(dist(c.A, M), dist(M, c.B), "M は A、B から等距離"); near(dist(c.A, M) + dist(M, c.B), dist(c.A, c.B), "M は線分 AB 上");
        return;
      }
      case "divide": {
        const P = pt(c.P), Qp = pt(c.Q);
        near(dist(c.A, P) + dist(P, c.B), dist(c.A, c.B), "P は線分 AB 上");
        near(dist(c.A, P) * c.n, dist(P, c.B) * c.m, "AP : PB = m : n");
        near(cross(c.A, c.B, Qp), 0, "Q は直線 AB 上", 1e-9);
        assert.ok(dist(c.A, Qp) + dist(Qp, c.B) > dist(c.A, c.B) + 1e-9, "Q は線分 AB の外");
        near(dist(c.A, Qp) * c.n, dist(Qp, c.B) * c.m, "AQ : QB = m : n");
        return;
      }
      case "centroid": { // 2本の中線の交点を連立方程式で求めて比べる
        const mid = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], Ma = mid(c.B, c.C), Mb = mid(c.C, c.A);
        const d1 = [Ma[0] - c.A[0], Ma[1] - c.A[1]], d2 = [Mb[0] - c.B[0], Mb[1] - c.B[1]];
        const det = d1[0] * -d2[1] - d1[1] * -d2[0], rx = c.B[0] - c.A[0], ry = c.B[1] - c.A[1], s = (rx * -d2[1] - ry * -d2[0]) / det;
        const G = pt(c.G);
        near(G[0], c.A[0] + s * d1[0], "重心の x 座標"); near(G[1], c.A[1] + s * d1[1], "重心の y 座標");
        return;
      }
      case "line": {
        onLine(c.eq, c.A, "A を通る"); onLine(c.eq, c.B, "B を通る");
        const [a, b] = lineOf(c.eq); assert.ok(Math.abs(a) + Math.abs(b) > 0, "直線の式");
        return;
      }
      case "perp": {
        onLine(c.eq, c.C, "C を通る");
        const [a, b] = lineOf(c.eq), dir = [-b, a], dirAB = [-c.ab[1], c.ab[0]];
        assert.ok(Math.hypot(a, b) > 0, "直線の式");
        near(dir[0] * dirAB[0] + dir[1] * dirAB[1], 0, "直線 AB と垂直");
        return;
      }
      case "foot": {
        const H = pt(c.H), [a, b, k] = c.abc;
        near(a * H[0] + b * H[1] + k, 0, "H は直線 AB 上");
        near((H[0] - c.C[0]) * -b + (H[1] - c.C[1]) * a, 0, "CH は直線 AB と垂直");
        return;
      }
      case "pldist": { // 直線上の点を細かく動かして C との距離の最小値を求める
        const [a, b, k] = c.abc, X0 = Math.abs(b) > 1e-12 ? [0, -k / b] : [-k / a, 0], dir = [-b, a];
        const f = (t) => dist(c.C, [X0[0] + t * dir[0], X0[1] + t * dir[1]]);
        let lo = -1000, hi = 1000;
        for (let it = 0; it < 300; it++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (f(m1) < f(m2)) hi = m2; else lo = m1; }
        near(texEval(c.d), f((lo + hi) / 2), "点と直線の距離", 1e-6);
        return;
      }
      case "area": { // 座標から面積を求める（3点の外積の半分）
        near(texEval(c.S), Math.abs(cross(c.A, c.B, c.C)) / 2, "三角形の面積");
        return;
      }
      default: throw new Error(`未知の種類 ${c.kind}`);
    }
  },
  circLine(c) {
    // 円と直線：平方完成・点と直線の距離の公式・接線の公式は使わない。円周上の点を実際に作り、
    // 直線上の点を動かして中心との距離の最小値（三分探索）や円との交点（符号の変化と二分法）を数値で求めて比べる
    const circ = (x, y) => (x - c.p) ** 2 + (y - c.q) ** 2 - c.r2; // 本文の円（展開した式と同じ）
    const lineOf = (eq) => { const f = (x, y) => texEval(eq, { x, y }); const k = f(0, 0); return [f(1, 0) - k, f(0, 1) - k, k]; };
    const along = ([a, b, k]) => { const n = Math.hypot(a, b), X0 = [(-k * a) / (n * n), (-k * b) / (n * n)]; return (t) => [X0[0] - (b / n) * t, X0[1] + (a / n) * t]; };
    const minDist = (L, O) => { const f = (t) => Math.hypot(L(t)[0] - O[0], L(t)[1] - O[1]); let lo = -1000, hi = 1000; for (let i = 0; i < 300; i++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (f(m1) < f(m2)) hi = m2; else lo = m1; } return f((lo + hi) / 2); };
    const meets = (L) => { // 直線と円の交点（t を細かく動かして符号が変わるところを二分法で詰める）
      const g = (t) => circ(...L(t)), out = [];
      for (let t = -60; t < 60; t += 0.01) if (g(t) === 0 || g(t) * g(t + 0.01) < 0) { let a = t, b = t + 0.01; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (g(a) * g(m) <= 0) b = m; else a = m; } out.push(L((a + b) / 2)); }
      return out;
    };
    switch (c.kind) {
      case "tangentProof":
        for (let t = 1; t <= 300; t++) {
          const r = 1 + (t % 6), th = t * 0.37 + 0.1, x1 = r * Math.cos(th), y1 = r * Math.sin(th);
          if (Math.abs(x1) < 1e-6 || Math.abs(y1) < 1e-6) continue;
          const L = along([x1, y1, -r * r]);
          near(minDist(L, [0, 0]), r, "原点との距離が半径に等しい（接する）", 1e-6);
          near(x1 * x1 + y1 * y1 - r * r, 0, "接点は直線上");
        }
        return;
      case "center": { // 答えの中心と半径で円周上の点を作り、本文の円の式を満たすか確かめる
        const O = c.c.map((v) => texEval(v)), r = texEval(c.r);
        for (let k = 0; k < 12; k++) near(circ(O[0] + r * Math.cos(k), O[1] + r * Math.sin(k)), 0, "円周上の点", 1e-9);
        assert.ok(r > 0, "半径は正");
        return;
      }
      case "relLine": {
        const d = minDist(along(c.line), [c.p, c.q]);
        near(texEval(c.d), d, "中心と直線の距離", 1e-6);
        const n = meets(along(c.line)).length;
        assert.equal(c.sort, n === 2 ? "異なる2点で交わる" : n === 1 ? "接する" : "共有点をもたない", "位置関係");
        return;
      }
      case "intersect": {
        const got = meets(along(c.line)), want = c.P.map((X) => X.map(Number));
        assert.equal(got.length, 2, "交点は2つ");
        for (const X of want) assert.ok(got.some((G) => Math.hypot(G[0] - X[0], G[1] - X[1]) < 1e-6), `交点 ${X}`);
        return;
      }
      case "chord": {
        const [A, B] = meets(along(c.line));
        near(texEval(c.len), Math.hypot(A[0] - B[0], A[1] - B[1]), "弦の長さ", 1e-6);
        return;
      }
      case "tangentPt": {
        near(circ(...c.T), 0, "T は円周上", 1e-9);
        const ln = lineOf(c.eq);
        near(ln[0] * c.T[0] + ln[1] * c.T[1] + ln[2], 0, "接線は T を通る", 1e-9);
        near(minDist(along(ln), [c.p, c.q]), Math.sqrt(c.r2), "中心との距離が半径（接する）", 1e-6);
        return;
      }
      case "tangentK": {
        const ks = c.k.map((v) => texEval(v));
        assert.ok(Math.abs(ks[0] - ks[1]) > 1e-6, "k は2つ");
        for (const k of ks) near(minDist(along([c.m, -1, k]), [c.p, c.q]), Math.sqrt(c.r2), `k = ${k} で接する`, 1e-6);
        return;
      }
      case "outer": {
        const R = texEval(c.R), D = Math.hypot(c.S[0] - c.p, c.S[1] - c.q);
        assert.ok(R > 0, "半径は正");
        // 円 C' の周上の点のうち、円 C の中心にいちばん近い点がちょうど円 C の上にあり（接する）、互いに相手の中心が外にある（外接）
        let best = Infinity;
        for (let k = 0; k < 200000; k++) { const th = (2 * Math.PI * k) / 200000, X = [c.S[0] + R * Math.cos(th), c.S[1] + R * Math.sin(th)]; best = Math.min(best, Math.hypot(X[0] - c.p, X[1] - c.q)); }
        near(best, Math.sqrt(c.r2), "外接する", 1e-6);
        assert.ok(D > Math.sqrt(c.r2), "S は円 C の外");
        assert.ok(D > R, "円 C の中心は円 C' の外（内接ではない）");
        return;
      }
      default: throw new Error(`未知の種類 ${c.kind}`);
    }
  },
  locusReg(c) {
    // 軌跡と領域：軌跡の公式・点と直線の距離の公式は使わない。答えの図形の上に点をとって条件（距離・比・中点）を直接確かめ、
    // 領域はいろいろな点で条件と不等式が一致するかを調べ、最大・最小は円周上の点を細かくとって求める
    const dist = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]);
    const lineOf = (eq) => { const f = (x, y) => texEval(eq, { x, y }); const k = f(0, 0); return [f(1, 0) - k, f(0, 1) - k, k]; };
    const ring = (O, r, N = 24) => [...Array(N).keys()].map((k) => [O[0] + r * Math.cos((2 * Math.PI * k) / N + 0.1), O[1] + r * Math.sin((2 * Math.PI * k) / N + 0.1)]);
    // 比 AP : BP = m : n を満たす点の集合（円）を、直線 AB 上の2点（内分点・外分点）を直径の両端として作る（公式は使わない）
    const apolloCircle = () => {
      const f = (t) => [c.A[0] + t * (c.B[0] - c.A[0]), c.A[1] + t * (c.B[1] - c.A[1])], g = (t) => c.n * dist(f(t), c.A) - c.m * dist(f(t), c.B);
      const root = (lo, hi) => { for (let i = 0; i < 200; i++) { const md = (lo + hi) / 2; if (g(lo) * g(md) <= 0) hi = md; else lo = md; } return f((lo + hi) / 2); };
      const P1 = root(0, 1), P2 = c.m > c.n ? root(1, 100) : root(-100, 0);
      const O = [(P1[0] + P2[0]) / 2, (P1[1] + P2[1]) / 2], r = dist(P1, P2) / 2;
      ring(O, r).forEach((X) => near(c.n * dist(X, c.A), c.m * dist(X, c.B), "作った円の上で比が m : n", 1e-7));
      // 問題の不等式（AP ≧ (m/n)BP か AP ≦ (m/n)BP）を満たすのが円の内部（中心を含む側）であることを確かめる
      const holds = (X) => (c.side === "ge" ? c.n * dist(X, c.A) >= c.m * dist(X, c.B) : c.n * dist(X, c.A) <= c.m * dist(X, c.B));
      assert.ok(holds(O), "円の中心は問題の不等式を満たす");
      assert.ok(!holds([O[0] + 3 * r, O[1]]) && !holds([O[0], O[1] - 3 * r]), "円の外の点は問題の不等式を満たさない");
      return [O, r];
    };
    switch (c.kind) {
      case "apolloProof":
        for (let t = 1; t <= 300; t++) {
          const b = 1 + (t % 7), m = 1 + (t % 4), n = 1 + ((t * 3) % 5);
          if (m === n) continue;
          const O = [(-m * m * b) / (n * n - m * m), 0], r = (m * n * b) / Math.abs(n * n - m * m);
          ring(O, r, 12).forEach((X) => near(n * dist(X, [0, 0]), m * dist(X, [b, 0]), "円上の点で AP : BP = m : n"));
        }
        return;
      case "bisector": {
        const [a, b, k] = lineOf(c.eq), n2 = a * a + b * b, X0 = [(-k * a) / n2, (-k * b) / n2];
        for (const t of [-7, -1, 0, 2, 5]) { const X = [X0[0] - b * t, X0[1] + a * t]; near(dist(X, c.A), dist(X, c.B), "直線上の点は A、B から等距離", 1e-9); }
        return;
      }
      case "apollo": {
        const O = c.c.map((v) => texEval(v)), r = texEval(c.r);
        ring(O, r).forEach((X) => near(c.n * dist(X, c.A), c.m * dist(X, c.B), "円上の点で AP : BP = m : n", 1e-9));
        return;
      }
      case "midpoint": {
        const O = c.c.map((v) => texEval(v)), r = texEval(c.r);
        // Q の円（本文の比の円）の上の点の中点が答えの円上にあり、答えの円上の点から戻した Q も Q の円上にある
        const qO = c.qc, qr = Math.sqrt(c.qR2);
        ring(qO, qr).forEach((X) => near(dist([(c.A[0] + X[0]) / 2, (c.A[1] + X[1]) / 2], O), r, "中点は答えの円上", 1e-9));
        ring(O, r).forEach((M) => near(dist([2 * M[0] - c.A[0], 2 * M[1] - c.A[1]], qO), qr, "戻した Q は Q の円上", 1e-9));
        return;
      }
      case "half": {
        const [lhs, op] = c.ineq.split(/ ([<>]) 0$/), [a, b, k] = lineOf(lhs);
        near(texEval(lhs, { x: 1.7, y: -2.3 }), a * 1.7 - b * 2.3 + k, "左辺は1次式", 1e-9);
        for (let i = -100; i <= 100; i++) for (let j = -100; j <= 100; j++) {
          const X = [i * 0.1 + 0.013, j * 0.1 - 0.007], v = a * X[0] + b * X[1] + k;
          if (Math.abs(dist(X, c.A) - dist(X, c.B)) < 1e-9) continue;
          assert.equal(op === "<" ? v < 0 : v > 0, dist(X, c.A) < dist(X, c.B), `点 ${X} で不等式と条件が一致`);
        }
        return;
      }
      case "max": {
        const [O, r] = apolloCircle();
        let best = -Infinity;
        for (let k = 0; k < 200000; k++) { const th = (2 * Math.PI * k) / 200000; best = Math.max(best, c.obj[0] * (O[0] + r * Math.cos(th)) + c.obj[1] * (O[1] + r * Math.sin(th))); }
        near(texEval(c.max), best, "最大値", 1e-6);
        return;
      }
      case "min": {
        const [O, r] = apolloCircle();
        assert.ok(Math.hypot(...O) > r, "原点は円の外");
        let best = Infinity;
        for (let k = 0; k < 200000; k++) { const th = (2 * Math.PI * k) / 200000; best = Math.min(best, (O[0] + r * Math.cos(th)) ** 2 + (O[1] + r * Math.sin(th)) ** 2); }
        near(texEval(c.min), best, "最小値", 1e-6);
        return;
      }
      default: throw new Error(`未知の種類 ${c.kind}`);
    }
  },
  expoFn(c) {
    // 指数関数：指数法則・底の変換は使わず、Math.pow で元の式の値を直接計算して比べる。方程式は代入して確かめ、
    // 解がほかにないことは細かい刻みで符号の変化を数えて確かめる。不等式・最小値もいろいろな x で調べる
    const sameVal = (u, v, msg) => assert.ok(Math.abs(u - v) <= 1e-9 * Math.max(1, Math.abs(u)), `${msg}: ${u} ≠ ${v}`);
    switch (c.kind) {
      case "value": sameVal(texEval(c.ans), Math.pow(c.b, texEval(c.x)), "f の値"); return;
      case "law": {
        const [e1, e2, e3] = c.e;
        assert.match(c.ans, new RegExp(`^${c.c}(\\^\\{.+\\})?$`), "答えは c の累乗の形");
        sameVal(texEval(c.ans), Math.cbrt(c.c ** e1) * Math.sqrt(c.c ** e2) / c.c ** e3, "X の値");
        return;
      }
      case "compare": {
        const vals = c.ans.map((t) => texEval(t, { X: texEval(c.X) }));
        assert.deepEqual([...c.ans].sort(), [...c.nums].sort(), "3つの数を1回ずつ並べている");
        for (let i = 1; i < vals.length; i++) assert.ok(vals[i - 1] < vals[i] - 1e-12, `小さい順: ${c.ans.join(" < ")}`);
        return;
      }
      case "eq": {
        const X = texEval(c.X), x0 = texEval(c.ans), g = (x) => Math.pow(c.b, x) - X;
        sameVal(Math.pow(c.b, x0), X, "解を代入");
        let n = 0; for (let x = -20; x < 20; x += 0.001) if (g(x) * g(x + 0.001) < 0 || g(x) === 0) n++;
        assert.equal(n, 1, "解はただ1つ");
        return;
      }
      case "ineq": {
        const X = texEval(c.X), m = c.ans.match(/^x ([<>]) (.+)$/); assert.ok(m, `答えの形: ${c.ans}`);
        const v = texEval(m[2]);
        for (let x = -20; x <= 20; x += 0.0137) {
          if (Math.abs(x - v) < 1e-6) continue;
          assert.equal(Math.pow(1 / c.b, x) < X, m[1] === ">" ? x > v : x < v, `x = ${x} で不等式と答えが一致`);
        }
        return;
      }
      case "quad": {
        const g = (x) => texEval(c.eq, { x }), x0 = texEval(c.ans);
        assert.ok(Math.abs(g(x0)) < 1e-6, `解を代入: ${g(x0)}`);
        let n = 0; for (let x = -10; x < 10; x += 0.004) if (g(x) * g(x + 0.004) < 0 || g(x) === 0) n++;
        assert.equal(n, 1, "解はただ1つ");
        return;
      }
      case "minval": {
        const g = (x) => texEval(c.fx, { x });
        let best = Infinity, arg = 0;
        for (let x = -6; x <= 6; x += 0.002) { const v = g(x); if (v < best) { best = v; arg = x; } }
        // 刻みの最小点のまわりを三分探索で詰める（y は t = b^x の2次式なので最小点の両側で単調）
        let lo = arg - 0.004, hi = arg + 0.004;
        for (let n = 0; n < 200; n++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (g(m1) < g(m2)) hi = m2; else lo = m1; }
        arg = (lo + hi) / 2; best = g(arg);
        sameVal(texEval(c.min), best, "最小値"); near(texEval(c.x), arg, "最小になる x", 1e-3);
        near(g(texEval(c.x)), texEval(c.min), "その x での値", 1e-9);
        return;
      }
      case "rootProof":
        for (let a = 0.5; a < 30; a += 1.7) for (let b = 0.3; b < 20; b += 2.3) for (let n = 2; n <= 6; n++) sameVal(Math.pow(a, 1 / n) * Math.pow(b, 1 / n), Math.pow(a * b, 1 / n), "n 乗根の積");
        return;
      default: throw new Error(`未知の種類 ${c.kind}`);
    }
  },
  logFn(c) {
    // 対数：対数の性質・底の変換公式・常用対数表は使わない。Math.log で元の式の値を直接計算し、方程式・不等式は真数条件と
    // 元の式を x にいろいろな数を入れて調べる。桁数・最高位の数字は BigInt で累乗を正確に計算して数える
    const L = (b, x) => Math.log(x) / Math.log(b);
    switch (c.kind) {
      case "value": near(texEval(c.ans), L(c.a, texEval(c.arg)), "対数の値", 1e-9); return;
      case "calc": near(texEval(c.ans), L(c.a, c.A) + L(c.a, c.B) - L(c.a, c.C), "M の値", 1e-9); return;
      case "compare": {
        assert.deepEqual([...c.ans].sort(), Object.keys(c.nums).sort(), "3つの数を1回ずつ並べている");
        const vals = c.ans.map((t) => L(...c.nums[t]));
        for (let i = 1; i < vals.length; i++) assert.ok(vals[i - 1] < vals[i] - 1e-12, `小さい順: ${c.ans.join(" < ")}`);
        return;
      }
      case "eq": case "ineq": {
        const ok = (x) => x - c.p > 0 && x - c.q > 0;
        const f = (x) => L(c.a, x - c.p) + L(c.a, x - c.q) - c.k; // 真数が正のときだけ使う
        if (c.kind === "eq") {
          for (const t of c.ans) { const x = texEval(t); assert.ok(ok(x), `x = ${x} は真数条件を満たす`); near(f(x), 0, "解を代入", 1e-9); }
          const lo = Math.max(c.p, c.q); let n = 0;
          for (let x = lo + 1e-6; x < lo + 300; x += 0.003) if (f(x) * f(x + 0.003) < 0 || f(x) === 0) n++;
          assert.equal(n, c.ans.length, "解の個数");
        } else {
          const [lo, hi] = c.ans;
          for (let x = -20.003; x < 80; x += 0.0071) {
            if (Math.abs(x - lo) < 1e-6 || Math.abs(x - hi) < 1e-6) continue;
            assert.equal(ok(x) && f(x) < 0, lo < x && x < hi, `x = ${x} で不等式と答えが一致`);
          }
        }
        return;
      }
      case "digits": assert.equal(String(BigInt(c.g) ** BigInt(c.N)).length, +c.ans, "桁数"); return;
      case "top": assert.equal(String(BigInt(c.g) ** BigInt(c.N))[0], c.ans, "最高位の数字"); return;
      case "logProof":
        for (let a = 0.3; a < 9; a += 0.77) { if (Math.abs(a - 1) < 1e-6) continue; for (let M = 0.2; M < 40; M += 3.1) for (let N = 0.5; N < 30; N += 2.9) near(L(a, M * N), L(a, M) + L(a, N), "積の対数", 1e-9); }
        return;
      default: throw new Error(`未知の種類 ${c.kind}`);
    }
  },
  trigFn(c) {
    // 三角関数：弧度法・扇形・周期・平行移動の公式は使わない。Math.sin/cos で元の関数の値を直接計算し、
    // 扇形は円全体の何分のいくつかで、最大・最小・周期・解は θ を細かく動かして調べる
    const ph = c.ph === undefined ? 0 : texEval(c.ph) * Math.PI, f = (t) => c.A * Math.sin(c.k * t - ph) + c.d;
    const TW = 2 * Math.PI;
    const asList = (xs) => xs.map((t) => texEval(t));
    switch (c.kind) {
      case "radian": near(texEval(c.ans), (TW * c.D) / 360, "弧度法", 1e-12); return;
      case "sector":
        near(texEval(c.l), TW * c.R * (c.D / 360), "弧の長さ（円周の D/360）", 1e-12);
        near(texEval(c.S), Math.PI * c.R * c.R * (c.D / 360), "面積（円の面積の D/360）", 1e-12);
        return;
      case "general": {
        const t = texEval(c.angle);
        near(texEval(c.sin), Math.sin(t), "sin の値", 1e-12); near(texEval(c.cos), Math.cos(t), "cos の値", 1e-12);
        return;
      }
      case "period": {
        let mx = -Infinity, mn = Infinity;
        for (let t = 0; t < TW; t += 1e-4) { mx = Math.max(mx, f(t)); mn = Math.min(mn, f(t)); }
        near(texEval(c.max), mx, "最大値", 1e-6); near(texEval(c.min), mn, "最小値", 1e-6);
        const P = texEval(c.P), dev = (tau) => Math.max(...[...Array(50).keys()].map((j) => Math.abs(f(j * 0.137 + tau) - f(j * 0.137))));
        assert.ok(dev(P) < 1e-9, "P だけずらすと同じ値");
        for (let j = 2; j <= 12; j++) assert.ok(dev(P / j) > 1e-6, `P の 1/${j} は周期でない（P が最小の周期）`);
        for (let tau = 0.01; tau < P - 0.005; tau += 0.002) assert.ok(dev(tau) > 1e-4, `P より小さい ${tau} は周期でない`);
        return;
      }
      case "shift": {
        const dx = texEval(c.dx), dy = texEval(c.dy);
        for (let t = -7; t < 7; t += 0.37) near(f(t), c.A * Math.sin(c.k * (t - dx)) + dy, "移動したグラフと一致", 1e-9);
        return;
      }
      case "maxpt": case "eq": {
        const xs = asList(c.ans), target = c.kind === "maxpt" ? c.A + c.d : texEval(c.rhs);
        for (const x of xs) { assert.ok(x >= -1e-12 && x < TW, `θ = ${x} は範囲内`); near(f(x), target, "θ を代入", 1e-9); }
        assert.equal(new Set(xs.map((x) => x.toFixed(6))).size, xs.length, "同じ解を重ねていない");
        // ほかに解がないこと：最大値なら局所最大の数、方程式なら符号の変化の数を数える
        const g = (t) => f(t) - target, N = 60000, h = TW / N; let n = 0;
        for (let i = 0; i < N; i++) {
          const a = i * h, b = (i + 1) * h;
          if (c.kind === "maxpt") { if (f(a) >= f(a - h) && f(a) > f(b) && f(a) > target - 1e-6) n++; }
          else if (Math.abs(g(a)) < 1e-9 || (g(a) * g(b) < 0 && Math.abs(g(b)) >= 1e-9)) n++;
        }
        assert.equal(n, xs.length, "解の個数");
        return;
      }
      case "periodProof":
        for (let k = 0.5; k < 6; k += 0.7) for (let t = -5; t < 5; t += 0.31) near(Math.sin(k * (t + TW / k)), Math.sin(k * t), "周期", 1e-9);
        return;
      default: throw new Error(`未知の種類 ${c.kind}`);
    }
  },
  trigRel(c) {
    // 三角関数の相互関係・方程式・不等式：相互関係や単位円の読み取りは使わない。θ は範囲と sin の値から数値で決め、
    // 元の式に直接代入する。方程式・不等式・最大最小は x を細かく動かして元の式を調べる
    const TW = 2 * Math.PI, N = 6000, h = TW / N;
    const theta = () => { const s = texEval(c.s); return c.quad === 2 ? Math.PI - Math.asin(s) : Math.PI - Math.asin(s); };
    switch (c.kind) {
      case "cosTan": { const t = theta(); assert.ok(t > (c.quad - 1) * Math.PI / 2 && t < c.quad * Math.PI / 2, "θ は範囲内"); near(texEval(c.cos), Math.cos(t), "cos", 1e-12); near(texEval(c.tan), Math.tan(t), "tan", 1e-12); return; }
      case "expr": { const t = theta(); near(texEval(c.ans), Math.cos(t) / (1 - Math.sin(t)) + Math.cos(t) / (1 + Math.sin(t)), "式の値", 1e-9); return; }
      case "quartic": { const t = theta(); near(texEval(c.ans), Math.sin(t) ** 4 - Math.cos(t) ** 4, "式の値", 1e-12); return; }
      case "eq": {
        const g = (x) => texEval(c.lhs, { x }), xs = c.ans.map((t) => texEval(t));
        for (const x of xs) { assert.ok(x >= -1e-12 && x < TW, "範囲内"); near(g(x), 0, `x = ${x} を代入`, 1e-9); }
        assert.equal(new Set(xs.map((x) => x.toFixed(6))).size, xs.length, "同じ解を重ねていない");
        let n = 0;
        for (let i = 0; i < N; i++) { const a = i * h, b = a + h; if (Math.abs(g(a)) < 1e-9 || (g(a) * g(b) < 0 && Math.abs(g(b)) >= 1e-9)) n++; }
        assert.equal(n, xs.length, "解の個数");
        return;
      }
      case "ineq": {
        const g = (x) => texEval(c.lhs, { x }), iv = c.ans.map(([lo, hi]) => [texEval(lo), texEval(hi), lo === "0"]);
        for (let x = 0.0013; x < TW; x += 0.0071) {
          if (Math.abs(g(x)) < 1e-6) continue;
          const inAns = iv.some(([lo, hi, z]) => (z ? lo <= x : lo < x) && x < hi);
          assert.equal(c.op === ">" ? g(x) > 0 : g(x) < 0, inAns, `x = ${x} で不等式と答えが一致`);
        }
        return;
      }
      case "maxmin": {
        const g = (x) => texEval(c.lhs, { x }); let mx = -Infinity, mn = Infinity;
        // 刻みで最大・最小の候補を見つけ、そのまわりを三分探索で詰める
        let ax = 0, an = 0;
        for (let i = 0; i < N; i++) { const x = i * h, v = g(x); if (v > mx) { mx = v; ax = x; } if (v < mn) { mn = v; an = x; } }
        const refine = (x0, sgn) => { let lo = x0 - h, hi = x0 + h; for (let k = 0; k < 100; k++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (sgn * g(m1) > sgn * g(m2)) hi = m2; else lo = m1; } return g((lo + hi) / 2); };
        mx = Math.max(mx, refine(ax, 1)); mn = Math.min(mn, refine(an, -1));
        near(texEval(c.max), mx, "最大値", 1e-9); near(texEval(c.min), mn, "最小値", 1e-9);
        return;
      }
      case "relProof":
        for (let t = -3; t < 3; t += 0.123) if (Math.abs(Math.cos(t)) > 1e-3) near(1 + Math.tan(t) ** 2, 1 / Math.cos(t) ** 2, "相互関係", 1e-6);
        return;
      default: throw new Error(`未知の種類 ${c.kind}`);
    }
  },
  trigAdd(c) {
    // 加法定理・2倍角・合成：公式は使わない。角は Math.asin・Math.acos で数値として決めて直接計算し、
    // 合成・最大最小・方程式は元の f(x) = p sin x + q cos x を x を細かく動かして調べる
    const TW = 2 * Math.PI, N = 6000, h = TW / N;
    const al = () => Math.asin(texEval(c.s)), be = () => Math.acos(texEval(c.cb));
    const f = (x) => c.p * Math.sin(x) + c.q * Math.cos(x);
    switch (c.kind) {
      case "add": near(texEval(c.ans), Math[c.f]((c.deg * Math.PI) / 180), "三角関数の値", 1e-12); return;
      case "sinab": { const a = al(), b = be(); assert.ok(a > 0 && a < Math.PI / 2 && b > Math.PI / 2 && b < Math.PI, "角の範囲"); near(texEval(c.ans), Math.sin(a + b), "sin(α+β)", 1e-12); return; }
      case "cosab": near(texEval(c.ans), Math.cos(al() + be()), "cos(α+β)", 1e-12); return;
      case "double": near(texEval(c.sin2), Math.sin(2 * al()), "sin 2α", 1e-12); near(texEval(c.cos2), Math.cos(2 * al()), "cos 2α", 1e-12); return;
      case "compose": {
        const r = texEval(c.r), ph = texEval(c.phi);
        assert.ok(r > 0 && ph > -Math.PI && ph <= Math.PI + 1e-12, "r > 0、-π < φ ≦ π");
        for (let x = -3; x < 7; x += 0.0137) near(r * Math.sin(x + ph), f(x), `x = ${x} で一致`, 1e-9);
        return;
      }
      case "range": {
        let mx = Math.max(f(0), f(Math.PI)), mn = Math.min(f(0), f(Math.PI));
        for (let i = 0; i <= N; i++) { const v = f((i * Math.PI) / N); mx = Math.max(mx, v); mn = Math.min(mn, v); }
        near(texEval(c.max), mx, "最大値", 1e-6); near(texEval(c.min), mn, "最小値", 1e-6);
        return;
      }
      case "eq": {
        const g = (x) => f(x) - c.k, xs = c.ans.map((t) => texEval(t));
        for (const x of xs) { assert.ok(x >= -1e-12 && x < TW, "範囲内"); near(g(x), 0, `x = ${x} を代入`, 1e-9); }
        assert.equal(new Set(xs.map((x) => x.toFixed(6))).size, xs.length, "同じ解を重ねていない");
        let n = 0;
        for (let i = 0; i < N; i++) { const a = i * h, b = a + h; if (Math.abs(g(a)) < 1e-9 || (g(a) * g(b) < 0 && Math.abs(g(b)) >= 1e-9)) n++; }
        assert.equal(n, xs.length, "解の個数");
        return;
      }
      case "doubleProof":
        for (let t = -4; t < 4; t += 0.0731) near(Math.cos(2 * t), 1 - 2 * Math.sin(t) ** 2, "2倍角", 1e-12);
        return;
      default: throw new Error(`未知の種類 ${c.kind}`);
    }
  },
  diffCalc(c) {
    // 微分係数・導関数・接線：微分の公式は使わない。f(x) = x^3 + px^2 + qx + r の値だけを使い、
    // 導関数は中心差分（数値微分）で、接線は「接点で値と傾きが曲線と一致する直線」として調べる
    const f = (x) => x ** 3 + c.p * x ** 2 + c.q * x + c.r, E = 1e-4;
    const df = (x) => (f(x + E) - f(x - E)) / (2 * E); // 誤差は E^2 程度
    const lineOf = (tex) => { const n = texEval(tex, { x: 0 }), m = texEval(tex, { x: 1 }) - n; near(texEval(tex, { x: 7 }), m * 7 + n, "1次式", 1e-9); return [m, n]; };
    // 直線 y = mx + n が曲線に接する点（f(s) = ms + n かつ f'(s) = m）を、x を細かく動かして探す
    const touches = (m, n) => { const g = (x) => f(x) - m * x - n, out = []; for (let x = -12; x <= 12; x += 0.5) if (Math.abs(g(x)) < 1e-7 && Math.abs(df(x) - m) < 1e-5) out.push(x); return out; };
    switch (c.kind) {
      case "avg": for (const h of [-1.7, -0.3, 0.2, 1, 2.5]) near(texEval(c.ans, { h }), (f(c.t + h) - f(c.t)) / h, `h = ${h}`, 1e-9); return;
      case "coef": near(texEval(c.ans), df(c.t), "微分係数", 1e-6); return;
      case "deriv": for (let x = -5; x <= 5; x += 0.37) near(texEval(c.ans, { x }), df(x), `x = ${x}`, 1e-5); return;
      case "tangent": { const [m, n] = lineOf(c.ans); near(m * c.t + n, f(c.t), "接点を通る", 1e-9); near(m, df(c.t), "傾きが一致", 1e-5); return; }
      case "slope": case "through": {
        const L = c.lines.map(lineOf);
        assert.equal(new Set(L.map(([m, n]) => `${m.toFixed(6)},${n.toFixed(6)}`)).size, L.length, "同じ直線を重ねていない");
        for (const [m, n] of L) {
          assert.equal(touches(m, n).length, 1, `y = ${m}x + ${n} が接線`);
          if (c.kind === "slope") near(m, c.k, "傾き", 1e-9); else near(m * c.t + n, f(c.t), "点 A を通る", 1e-9);
        }
        // すべて求めたか：接点の候補 s を細かく動かし、条件を満たす s の個数を数える（符号が変わる所と、|条件| が 0 まで下がる谷＝重解）
        const cond = c.kind === "slope" ? (s) => df(s) - c.k : (s) => f(s) + df(s) * (c.t - s) - f(c.t);
        const H = 0.001, v = (i) => cond(-12 + i * H); let cnt = 0;
        for (let i = 1; i < 24000; i++) {
          if (v(i) * v(i + 1) < 0 || (v(i) === 0 && v(i - 1) * v(i + 1) < 0)) { cnt++; continue; }
          if (Math.abs(v(i)) <= Math.abs(v(i - 1)) && Math.abs(v(i)) < Math.abs(v(i + 1)) && v(i - 1) * v(i + 1) > 0) {
            let lo = -12 + (i - 1) * H, hi = lo + 2 * H; // 谷の底を三分探索で詰め、0 に届けば重解
            for (let k = 0; k < 80; k++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (Math.abs(cond(m1)) > Math.abs(cond(m2))) lo = m1; else hi = m2; }
            if (Math.abs(cond((lo + hi) / 2)) < 1e-6) cnt++;
          }
        }
        assert.equal(cnt, L.length, "接線の本数");
        return;
      }
      case "meet": {
        const X = texEval(c.x), Y = texEval(c.y), m = df(c.t), n = f(c.t) - m * c.t;
        assert.ok(Math.abs(X - c.t) > 1e-6, "点 A 以外"); near(Y, f(X), "曲線上", 1e-9); near(Y, m * X + n, "接線上", 1e-5);
        return;
      }
      case "derivProof":
        for (let x = -3; x <= 3; x += 0.25) near(((x + 1e-4) ** 3 - (x - 1e-4) ** 3) / 2e-4, 3 * x * x, "(x^3)'", 1e-6);
        return;
      default: throw new Error(`未知の種類 ${c.kind}`);
    }
  },
  extCalc(c) {
    // 増減・極値・最大最小：微分の公式や増減表は使わない。f(x) の値だけを使い、x を細かく動かして
    // 増える・減る・山・谷・最大・最小・方程式の解の個数を直接数える
    const [A, B, C, D] = c.co || [0, 0, 0, 0], f = (x) => A * x ** 3 + B * x ** 2 + C * x + D, E = 1e-4;
    const df = (x) => (f(x + E) - f(x - E)) / (2 * E);
    // f(x) = m の異なる実数解の個数（符号が変わる所と、|f - m| が 0 まで下がる谷＝重解）
    const nRoots = (m) => {
      const H = 0.002, lo = -40, g = (x) => f(x) - m, v = (i) => g(lo + i * H); let n = 0;
      for (let i = 1; i < 40000; i++) {
        if (v(i) * v(i + 1) < 0 || (v(i) === 0 && v(i - 1) * v(i + 1) < 0)) { n++; continue; }
        if (Math.abs(v(i)) <= Math.abs(v(i - 1)) && Math.abs(v(i)) < Math.abs(v(i + 1)) && v(i - 1) * v(i + 1) > 0) {
          let a = lo + (i - 1) * H, b = a + 2 * H;
          for (let k = 0; k < 80; k++) { const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if (Math.abs(g(m1)) > Math.abs(g(m2))) a = m1; else b = m2; }
          if (Math.abs(g((a + b) / 2)) < 1e-7) n++;
        }
      }
      return n;
    };
    const scan = (L, R, N = 20000) => { let mx = -Infinity, mn = Infinity, xM = 0, xm = 0; for (let i = 0; i <= N; i++) { const x = L + ((R - L) * i) / N, v = f(x); if (v > mx) { mx = v; xM = x; } if (v < mn) { mn = v; xm = x; } } return { mx, mn, xM, xm }; };
    const inSet = ([t, al, be], x) => (t === "in" ? al < x && x < be : x < al || be < x);
    switch (c.kind) {
      case "crit": {
        for (let x = -6; x <= 6; x += 0.37) near(texEval(c.ans, { x }), df(x), `x = ${x}`, 1e-5);
        const xs = c.xs.map((t) => texEval(t)); for (const x of xs) near(df(x), 0, `f'(${x}) = 0`, 1e-6);
        let n = 0; for (let x = -20; x < 20; x += 0.01) if (df(x) * df(x + 0.01) < 0 || Math.abs(df(x)) < 1e-9) n++;
        assert.equal(n, xs.length, "f'(x) = 0 の解の個数");
        return;
      }
      case "incdec":
        for (let x = -15.013; x < 15; x += 0.071) {
          const up = f(x + 1e-3) > f(x), dn = f(x + 1e-3) < f(x);
          if (Math.abs(x - c.inc[1]) < 2e-3 || Math.abs(x - c.inc[2]) < 2e-3) continue;
          assert.equal(up, inSet(c.inc, x), `x = ${x} で増加`); assert.equal(dn, inSet(c.dec, x), `x = ${x} で減少`);
        }
        return;
      case "extreme": case "interval": {
        near(f(c.maxX), c.maxV, "最大（極大）の値", 1e-9); near(f(c.minX), c.minV, "最小（極小）の値", 1e-9);
        if (c.kind === "extreme") {
          for (const h of [1e-3, 0.1, 0.5]) { assert.ok(f(c.maxX - h) < c.maxV && f(c.maxX + h) < c.maxV, "極大：前後より大きい"); assert.ok(f(c.minX - h) > c.minV && f(c.minX + h) > c.minV, "極小：前後より小さい"); }
          // 山と谷はこの2つだけ
          let peaks = 0, vals = 0; for (let x = -20; x < 20; x += 0.01) { const a = f(x - 0.01), b = f(x), d = f(x + 0.01); if (b > a && b >= d) peaks++; if (b < a && b <= d) vals++; }
          assert.equal(peaks, 1, "極大は1つ"); assert.equal(vals, 1, "極小は1つ");
        } else {
          const s = scan(c.L, c.R); near(s.mx, c.maxV, "最大値", 1e-6); near(s.mn, c.minV, "最小値", 1e-6);
          assert.ok(Math.abs(s.xM - c.maxX) < 1e-2 && Math.abs(s.xm - c.minX) < 1e-2, "最大・最小をとる x");
        }
        return;
      }
      case "count": assert.equal(nRoots(c.m), c.n, "実数解の個数"); return;
      case "mRange": {
        for (const m of [c.lo + 1e-3, (c.lo + c.hi) / 2, c.hi - 1e-3]) assert.equal(nRoots(m), 3, `m = ${m} で3つ`);
        for (const m of [c.lo, c.hi, c.lo - 0.5, c.hi + 0.5]) assert.notEqual(nRoots(m), 3, `m = ${m} で3つにならない`);
        return;
      }
      case "box": {
        const V = (x) => x * (c.Lb - 2 * x) ** 2; let mx = -Infinity, xM = 0;
        for (let i = 1; i < 100000; i++) { const x = (c.Lb / 2) * (i / 100000), v = V(x); if (v > mx) { mx = v; xM = x; } }
        near(V(c.X), c.V, "容積", 1e-9); near(mx, c.V, "最大値", 1e-6); assert.ok(Math.abs(xM - c.X) < 1e-3, "最大となる x");
        return;
      }
      case "ineqProof": {
        const a = c.a; let mn = Infinity; for (let x = 0; x < 20; x += 0.001) mn = Math.min(mn, x ** 3 + 2 * a ** 3 - 3 * a * a * x);
        assert.ok(mn > -1e-9, "x ≧ 0 で成り立つ"); near(a ** 3 + 2 * a ** 3 - 3 * a ** 3, 0, "等号", 1e-12);
        return;
      }
      default: throw new Error(`未知の種類 ${c.kind}`);
    }
  },
  statsProof(c) {
    // 証明する式を、いろいろなデータで数値として確かめる
    for (let t = 1; t <= 50; t++) {
      const xs = Array.from({ length: 3 + (t % 6) }, (_, i) => ((i * 37 + t * 11) % 23) - 7 + i / 4);
      if (c.v === "formula") near(fVar(xs), fMean(xs.map((x) => x * x)) - fMean(xs) ** 2, "分散の公式", 1e-6);
      else { const a = (t % 7) - 3.5, b = t - 20, y = xs.map((x) => a * x + b); near(Math.sqrt(fVar(y)), Math.abs(a) * Math.sqrt(fVar(xs)), "s_y = |a| s_x", 1e-6); }
    }
  },
  absurdProof(c) {
    // 背理法の証明：前提（素数・平方数でない）を確かめ、解説の式変形を数値で確かめる
    if (c.v === "sqrt") {
      for (let k = 2; k * k <= c.p; k++) assert.notEqual(c.p % k, 0, `${c.p} は素数でない`);
      for (let n = 1; n <= 500; n++) { const m = Math.round(Math.sqrt(c.p) * n); assert.notEqual(m * m, c.p * n * n, `√${c.p} = ${m}/${n}`); }
    } else assert.notEqual(Math.round(Math.sqrt(c.p)) ** 2, c.p, `${c.p} は平方数`);
    checkIds(c.ids, 1);
  },
  rootVal(c) {
    // 根号の計算：問題の式と答えを、それぞれ TeX のまま数値計算して比べ、答えの形（根号の中・分母）も調べる
    near(texEval(c.want), texEval(c.expr), `${c.expr} の値`, 1e-9);
    checkRootForm(c.want, "答え");
  },
  rootVals(c) {
    // 答えが複数あるとき：組ごとに rootVal と同じように調べる
    for (const [expr, want] of c.pairs) checks.rootVal({ expr, want });
  },
  rootFn(c) {
    // 文字を含む根号の式：範囲内のいくつかの x で、問題の式（根号のまま）と答えの式の値を比べる
    assert.ok(c.xs.length >= 3, "調べる x が少ない");
    for (const x of c.xs) {
      assert.ok(c.lo === null || x > c.lo, `x = ${x} が範囲外`); assert.ok(c.hi === null || x < c.hi, `x = ${x} が範囲外`);
      near(texEval(c.want, { x }), texEval(c.expr, { x }), `x = ${x} での値`, 1e-9);
    }
    assert.ok(!/\\sqrt/.test(c.want), "答えに根号が残っている");
  },
  intFrac(c) {
    // 整数部分・小数部分：もとの式を小数で計算し、切り捨てで整数部分を出して比べる
    const x = texEval(c.expr), a = Math.floor(x + 1e-12);
    assert.equal(+c.wantA, a, `整数部分（x ≒ ${x}）`);
    const b = texEval(c.wantB);
    near(b, x - a, "小数部分", 1e-9);
    assert.ok(b >= 0 && b < 1, `小数部分 ${b} が 0 以上 1 未満でない`);
    checkRootForm(c.wantB, "小数部分");
  },
  irrational(c) {
    // √p が無理数であることの証明：p が素数（平方数でない）こと、分母が小さい分数で √p にならないことを確かめる
    for (let k = 2; k * k <= c.p; k++) assert.ok(c.p % k !== 0, `${c.p} は素数でない`);
    for (let n = 1; n <= 2000; n++) { const m = Math.round(Math.sqrt(c.p) * n); assert.ok(m * m !== c.p * n * n, `${m}/${n} の2乗が ${c.p}`); }
  },
  poly(c) {
    // 式の展開・因数分解：問題の式と答えの式（どちらも画面に出る TeX）を読んで、多項式として完全に一致するかを調べる
    const q = parsePoly(c.expr), a = parsePoly(c.want);
    assert.ok(pEq(q.p, a.p), `${c.kind}: ${c.expr} と ${c.want} が一致しない（${pShow(q.p)} ≠ ${pShow(a.p)}）`);
    if (c.kind === "expand") {
      assert.ok(!/[()]/.test(c.want), `展開の答えにかっこが残っている: ${c.want}`);
      assert.equal(a.nTerms, a.p.size, `同類項がまとまっていない: ${c.want}`);
    } else if (c.kind === "factor") checkFactored(a, `因数分解 ${c.want}`);
    else assert.equal(c.kind, "identity");
  },
  symVal(c) {
    // 対称式の値：x + y = s, xy = p から x, y を2次方程式の解として数値で求め、直接計算して比べる
    const D = c.s * c.s - 4 * c.p;
    assert.ok(D > 0, "x, y は異なる実数");
    const x = (c.s + Math.sqrt(D)) / 2, y = (c.s - Math.sqrt(D)) / 2;
    near(x + y, c.s, "x + y"); near(x * y, c.p, "xy");
    near(texNum(c.want2), x * x + y * y, "x^2 + y^2", 1e-6);
    near(texNum(c.want3), x ** 3 + y ** 3, "x^3 + y^3", 1e-6);
    if (c.want4 !== undefined) near(texNum(c.want4), x ** 4 + y ** 4, "x^4 + y^4", 1e-6);
  },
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
  triangle(c) {
    const tris = buildTriangles(c.given);
    for (const [k, w] of Object.entries(c.want)) {
      if (k === "max") {
        for (const t of tris) assert.ok(["A", "B", "C"].every((x) => t[w] >= t[x] - 1e-9), `${w} が最も大きい角`);
      } else if (Array.isArray(w)) {
        assert.equal(tris.length, w.length, `${k} の値の個数（三角形の個数）`);
        const got = tris.map((t) => t[k]).sort((u, v) => u - v), exp = w.map(texSum).sort((u, v) => u - v);
        got.forEach((g, i) => near(exp[i], g, `${k} の値`, 1e-6));
      } else {
        assert.equal(tris.length, 1, "三角形がただ1つに決まる");
        near(typeof w === "number" ? w : texSum(w), tris[0][k], `${k} の値`, 1e-6);
      }
    }
  },
  obtuseRange(c) {
    // 3辺の長さが x, x+p, x+q のとき、三角形ができて鈍角があるかを、x を細かく動かして調べる
    const lo = texSum(c.lo), hi = texSum(c.hi);
    const obtuse = (x) => {
      const s = [x, x + c.p, x + c.q].sort((u, v) => u - v);
      if (s[2] >= s[0] + s[1]) return false;
      // 最も長い辺を直径とする円の内側に頂点がある ⇔ 鈍角（座標で作図して確かめる）
      const [A, B] = [[0, 0], [s[2], 0]];
      const u = (s[2] ** 2 + s[0] ** 2 - s[1] ** 2) / (2 * s[2]);
      const C = [u, Math.sqrt(Math.max(0, s[0] ** 2 - u * u))];
      return dist(C, [s[2] / 2, 0]) < s[2] / 2 - 1e-12 && dist(C, A) > 0 && dist(C, B) > 0;
    };
    for (let x = 0.0031; x < hi * 1.5 + 3; x += 0.0073) {
      if (Math.abs(x - lo) < 1e-6 || Math.abs(x - hi) < 1e-6) continue;
      assert.equal(obtuse(x), x > lo && x < hi, `x = ${x} で鈍角三角形かどうか`);
    }
    for (const [x, want] of [[lo + 1e-6, true], [lo - 1e-6, false], [hi - 1e-6, true], [hi + 1e-6, false]]) assert.equal(obtuse(x), want, `端の近く x = ${x}`);
  },
  triShape(c) {
    // 結論を満たす三角形では条件の式が成り立ち、結論から離れた三角形では成り立たない
    for (let t = 0.013; t < 1; t += 0.017) near(c.resid(c.on(t)), 0, "結論を満たす三角形で条件が成り立つ", 1e-9);
    for (let A = 1.3; A < 178; A += 2.1) for (let B = 0.9; A + B < 179; B += 2.3) {
      const ang = [A, B, 180 - A - B].map(rad);
      if (Math.abs(c.goal(ang)) > 0.02) assert.ok(Math.abs(c.resid(ang)) > 1e-5, `A=${A}, B=${B} では条件が成り立たないはず`);
    }
  },
  areaFind(c) {
    // 2辺とその間の角で作図し、面積（座標から計算）が S になる c を二分法で探す
    const target = texSum(c.S);
    const tri = (x) => buildTriangles({ b: c.b, c: x, A: c.A })[0];
    const xs = solveIn((x) => tri(x).S - target, 0, 60, 1200);
    assert.equal(xs.length, 1, "面積が S になる c はただ1つ");
    const t = tri(xs[0]);
    for (const [k, w] of Object.entries(c.want)) near(texSum(w), t[k], `${k} の値`, 1e-6);
  },
  cyclicQuad(c) {
    // B を原点、A を x 軸上に置き、∠B を動かして、AC を辺とする三角形 ACD の ∠D が 180° − ∠B になる角を探す
    const [ab, bc, cd, da] = c.sides;
    const make = (B) => {
      const A = [ab, 0], Bp = [0, 0], C = [bc * Math.cos(B), bc * Math.sin(B)];
      // D：A を中心とする半径 DA の円周上で |DC| = CD となる点のうち、直線 AC について B と反対側
      const side = (X) => Math.sign((C[0] - A[0]) * (X[1] - A[1]) - (C[1] - A[1]) * (X[0] - A[0]));
      // 2つの円（中心 A 半径 DA、中心 C 半径 CD）の交点
      const L = dist(A, C), e = unit(C, A), x = (L * L + da * da - cd * cd) / (2 * L), h2 = da * da - x * x;
      if (h2 <= 0) return { A, Bp, C };
      const h = Math.sqrt(h2), M = [A[0] + x * e[0], A[1] + x * e[1]];
      const Ds = [[M[0] - h * e[1], M[1] + h * e[0]], [M[0] + h * e[1], M[1] - h * e[0]]].filter((X) => side(X) === -side(Bp));
      return { A, Bp, C, D: Ds[0] };
    };
    const angD = (q) => {
      const u = [q.A[0] - q.D[0], q.A[1] - q.D[1]], v = [q.C[0] - q.D[0], q.C[1] - q.D[1]];
      return Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]));
    };
    const Bs = solveIn((B) => { const q = make(B); return q.D ? angD(q) + B - Math.PI : NaN; }, 0, Math.PI);
    assert.equal(Bs.length, 1, "円に内接する四角形がただ1つに決まる");
    const q = make(Bs[0]);
    near(texSum(c.want.cosB), Math.cos(Bs[0]), "cos B", 1e-6);
    near(texSum(c.want.S), shoelace([q.A, q.Bp, q.C, q.D]), "四角形の面積", 1e-6);
  },
  formula(c) {
    // いろいろな三角形・四角形を座標で作り、公式の左辺 − 右辺が 0 になることを確かめる
    for (let i = 1; i <= 60; i++) {
      const x = Math.sin(i * 12.9898) * 43758.5453, fr = (k) => Math.abs(Math.sin(x * k)) ;
      if (c.kind === "tri") {
        const P = [[0, 0], [1 + 9 * fr(1), 0], [10 * fr(2) - 3, 0.3 + 8 * fr(3)]];
        near(c.f(measure(P)), 0, `公式（三角形 ${i}）`, 1e-7);
      } else {
        // へこみのない四角形：対角線が交わるように、交点 O から4方向に頂点をとる
        const th = 0.2 + 2.7 * fr(1), u = [1, 0], v = [Math.cos(th), Math.sin(th)];
        const [p1, p2, q1, q2] = [1, 2, 3, 4].map((k) => 0.5 + 6 * fr(k + 1));
        const A = [-p1 * u[0], -p1 * u[1]], C = [p2 * u[0], p2 * u[1]], B = [-q1 * v[0], -q1 * v[1]], D = [q2 * v[0], q2 * v[1]];
        const p = dist(A, C), q = dist(B, D);
        const w = [C[0] - A[0], C[1] - A[1]], z = [D[0] - B[0], D[1] - B[1]];
        const theta = Math.abs(Math.atan2(w[0] * z[1] - w[1] * z[0], w[0] * z[0] + w[1] * z[1]));
        near(c.f({ S: shoelace([A, B, C, D]), p, q, theta }), 0, `公式（四角形 ${i}）`, 1e-7);
      }
    }
  },
  survey(c) {
    // 測量：見上げる角・見下ろす角の半直線を座標の上で引き、交点から長さを測る（公式は使わない）
    const ray = (t) => [Math.cos(rad(t)), Math.sin(rad(t))];
    const ground = (P, t) => meet(P, ray(-t), [0, 0], [1, 0]); // 高さ P から見下ろす角 t の半直線と地面
    const v = {};
    if (c.mode === "elev") v.H = meet([0, c.e], ray(c.t), [c.d, 0], [0, 1])[1];
    if (c.mode === "depress") v.d = ground([0, c.H], c.t)[0];
    if (c.mode === "same") { const T = meet([0, 0], ray(c.al), [c.a, 0], ray(c.be)); v.H = T[1]; v.BH = T[0] - c.a; assert.ok(v.BH > 0, "B は A と塔の間"); }
    if (c.mode === "opp") { const T = meet([0, 0], ray(c.al), [c.a, 0], ray(180 - c.be)); v.H = T[1]; assert.ok(T[0] > 0 && T[0] < c.a, "真下は AB の間"); }
    if (c.mode === "ships") v.PQ = Math.abs(ground([0, c.H], c.al)[0] - ground([0, c.H], c.be)[0]);
    if (c.mode === "river") { const C = meet([0, 0], ray(c.al), [c.a, 0], ray(180 - c.be)); v.AC = dist(C, [0, 0]); v.w = lineDist(C, [0, 0], [c.a, 0]); }
    if (c.mode === "space") {
      // 根もと H を原点、A を x 軸上、B を y 軸上に置き、高さ h を動かして AB = a となる h を探す
      const hs = solveIn((h) => Math.hypot(ground([0, h], c.al)[0], ground([0, h], c.be)[0]) - c.a, 0, 3 * c.a);
      assert.equal(hs.length, 1, "高さがただ1つに決まる");
      v.h = hs[0];
    }
    for (const [k, w] of Object.entries(c.want)) near(texSum(w), v[k], `${k} の値`, 1e-6);
  },
  surveyFormula(c) {
    // いろいろな α < β、a で、作図した塔の高さと公式の値を比べる
    for (let i = 1; i <= 60; i++) {
      const al = 1 + (i * 37) % 80, be = al + 1 + (i * 53) % (88 - al), a = 1 + (i * 7) % 50;
      const ray = (t) => [Math.cos(rad(t)), Math.sin(rad(t))];
      const T = meet([0, 0], ray(al), [a, 0], ray(be));
      near(c.f(a, rad(al), rad(be)), T[1], `公式（${al}°, ${be}°, ${a}）`, 1e-6);
    }
  },
  solid(c) {
    // 空間図形：頂点の座標を作り、ベクトルの内積・外積・3重積で角・面積・体積・距離を測る
    const sub3 = (P, Q) => [P[0] - Q[0], P[1] - Q[1], P[2] - Q[2]];
    const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
    const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const len = (u) => Math.sqrt(dot(u, u));
    const vol = (O, P, Q, S) => Math.abs(dot(sub3(P, O), cross(sub3(Q, O), sub3(S, O)))) / 6;
    const triS = (P, Q, S) => len(cross(sub3(Q, P), sub3(S, P))) / 2;
    const ang = (V, P, Q) => { const u = sub3(P, V), w = sub3(Q, V); return dot(u, w) / len(u) / len(w); };
    const planeDist = (X, P, Q, S) => { const n = cross(sub3(Q, P), sub3(S, P)); return Math.abs(dot(n, sub3(X, P))) / len(n); };
    const v = {};
    if (c.mode === "box") {
      const [a, b, h] = c.dims, A = [0, 0, 0], B = [a, 0, 0], C = [a, b, 0], F = [a, 0, h];
      v.V = vol(B, A, C, F); v.cosA = ang(A, F, C); v.S = triS(A, F, C); v.d = planeDist(B, A, F, C);
    }
    if (c.mode === "pyramid") {
      const { a, l } = c, K = [0, 0, 0], L = [a, 0, 0], M = [a, a, 0], N = [0, a, 0];
      const hs = solveIn((z) => len(sub3([a / 2, a / 2, z], K)) - l, 0, 2 * l);
      assert.equal(hs.length, 1, "高さがただ1つ");
      const O = [a / 2, a / 2, hs[0]];
      for (const X of [L, M, N]) near(len(sub3(O, X)), l, "側辺の長さ");
      v.h = hs[0]; v.V = vol(O, K, L, M) + vol(O, K, M, N);
    }
    if (c.mode === "tetra") {
      const { e } = c, Q = [0, 0, 0], R = [e, 0, 0], S = [e / 2, (e * Math.sqrt(3)) / 2, 0];
      const ys = solveIn((y) => len(sub3([e / 2, y, 0], R)) - len(sub3([e / 2, y, 0], S)), -e, e);
      const zs = solveIn((z) => len(sub3([e / 2, ys[0], z], Q)) - e, 0, 2 * e);
      assert.ok(ys.length === 1 && zs.length === 1, "正四面体の頂点 P がただ1つ");
      const P = [e / 2, ys[0], zs[0]];
      for (const [X, Y] of [[P, R], [P, S], [Q, R], [R, S], [S, Q]]) near(len(sub3(X, Y)), e, "辺の長さ");
      const M = [(R[0] + S[0]) / 2, (R[1] + S[1]) / 2, 0];
      const I = [0, 1, 2].map((k) => (P[k] + Q[k] + R[k] + S[k]) / 4);
      const ds = [[Q, R, S], [P, R, S], [P, Q, S], [P, Q, R]].map(([X, Y, Z]) => planeDist(I, X, Y, Z));
      for (const d of ds) near(d, ds[0], "内接球の中心から4つの面まで等距離");
      v.h = planeDist(P, Q, R, S); v.V = vol(P, Q, R, S); v.cosM = ang(M, P, Q); v.SM = triS(P, Q, M); v.r = ds[0];
    }
    for (const [k, w] of Object.entries(c.want)) near(texSum(w), v[k], `${k} の値`, 1e-6);
  },
  count(c) {
    // 場合の数：並べ方・入れ方をすべて書き出して、条件を満たすものを数える（公式は使わない）
    const v = countAll(c);
    if (typeof c.want === "object") for (const [k, w] of Object.entries(c.want)) assert.equal(v[k], w, `${c.kind}.${k} の個数`);
    else assert.equal(v, c.want, `${c.kind} の個数`);
  },
  permIdentity() {
    // n 個から r 個の並びを書き出し、特定の1個（0）を含まない・含むで分けて、それぞれの個数が右辺の各項と一致するか
    for (let n = 3; n <= 7; n++) for (let r = 2; r < n; r++) {
      const all = arrangements([...Array(n).keys()], r);
      const without = all.filter((p) => !p.includes(0)).length, withA = all.length - without;
      assert.equal(without, arrangements([...Array(n - 1).keys()], r).length, `n=${n}, r=${r}：含まない並び`);
      assert.equal(withA, r * arrangements([...Array(n - 1).keys()], r - 1).length, `n=${n}, r=${r}：含む並び`);
    }
  },
  prob(c) {
    // 確率：同様に確からしい根元事象をすべて書き出し、（条件を満たす個数）÷（全体の個数）を答えと比べる
    const range = (n, from = 0) => [...Array(n).keys()].map((i) => i + from);
    const dice = (k) => tuples(k, 6).map((t) => t.map((x) => x + 1));
    const EV = { even: (x) => x % 2 === 0, mul3: (x) => x % 3 === 0, one: (x) => x === 1, ge5: (x) => x >= 5 };
    let all, ok;
    switch (c.kind) {
      case "diceSum": all = dice(2); ok = (t) => t[0] + t[1] === c.s; break;
      case "cardsEven": all = subsets(range(c.N, 1), 2); ok = (s) => s.every((x) => x % 2 === 0); break;
      case "lotteryOne": all = subsets(range(c.n), 2); ok = (s) => s.filter((x) => x < c.w).length === 1; break; // 0〜w−1 が当たり
      case "atLeastHit": all = subsets(range(c.n), 3); ok = (s) => s.some((x) => x < c.w); break;
      case "multOr": all = range(c.N, 1); ok = (x) => x % c.x === 0 || x % c.y === 0; break;
      case "ends": all = arrangements(range(c.m + c.f), c.m + c.f); ok = (p) => p[0] >= c.m && p[p.length - 1] >= c.m; break;
      case "atLeastDice": all = dice(3); ok = (t) => t.some(EV[c.ev]); break;
      case "committee": all = subsets(range(c.m + c.f), 3); ok = (s) => s.filter((x) => x < c.m).length === c.a; break;
      case "diceMax": all = dice(3); ok = (t) => Math.max(...t) === c.k; break;
      default: throw new Error(`未知の確率 ${c.kind}`);
    }
    const hit = all.filter(ok).length;
    near(texNum(c.want), hit / all.length, `${c.kind} の確率（${hit}/${all.length}）`, 1e-12);
    // 答えが既約分数で書かれている
    const m = String(c.want).match(/^\\frac\{(\d+)\}\{(\d+)\}$/);
    if (m) { const g = (a, b) => (b ? g(b, a % b) : a); assert.equal(g(+m[1], +m[2]), 1, `既約分数: ${c.want}`); }
  },
  trials(c) {
    // 独立な試行・反復試行：結果の列（1 = A の勝ち、0 = B の勝ち など）をすべて書き出し、
    // 各列の確率（各回の確率の積）を条件を満たす列について足して、答えと比べる
    const p = c.p ? c.p[0] / c.p[1] : 0, q = 1 - p;
    const seqP = (t) => t.reduce((s, x) => s * (x ? p : q), 1);
    const wins = (t) => t.filter((x) => x).length;
    // 3勝先取：最初に3勝した方が優勝。優勝が決まった試合の番号（1から）と勝者
    const decide = (t) => { let a = 0, b = 0; for (let i = 0; i < t.length; i++) { if (t[i]) a++; else b++; if (a === 3) return { at: i + 1, A: true }; if (b === 3) return { at: i + 1, A: false }; } return null; };
    let v = 0;
    switch (c.kind) {
      case "diceCoin": {
        // さいころの目 1〜6 と硬貨の表（1）・裏（0）の12通りを書き出す
        const FACE = { "3の倍数の目": (d) => d % 3 === 0, "偶数の目": (d) => d % 2 === 0, "1の目": (d) => d === 1, "5以上の目": (d) => d >= 5, "4以下の目": (d) => d <= 4 };
        for (let d = 1; d <= 6; d++) for (const coin of [0, 1]) if (coin === 1 && FACE[c.ev](d)) v += 1 / 12;
        break;
      }
      case "bags": {
        const [r1, w1, r2, w2] = c.bags, X = [...Array(r1).fill("r"), ...Array(w1).fill("w")], Y = [...Array(r2).fill("r"), ...Array(w2).fill("w")];
        for (const x of X) for (const y of Y) if (x === y) v += 1 / (X.length * Y.length);
        break;
      }
      // 決まった順番の勝ち負け（"AAB" など）：その長さの列をすべて書き出し、順番が一致する列の確率を足す
      case "pattern": for (const t of tuples(c.pattern.length, 2)) if (t.every((x, i) => (x ? "A" : "B") === c.pattern[i])) v += seqP(t); break;
      // 最初の2試合を同じ人が勝つ
      case "sameTwo": for (const t of tuples(2, 2)) if (t[0] === t[1]) v += seqP(t); break;
      case "exact": for (const t of tuples(c.n, 2)) if (wins(t) === c.k) v += seqP(t); break;
      case "atLeast2": for (const t of tuples(c.n, 2)) if (wins(t) >= 2) v += seqP(t); break;
      case "firstAt": for (const t of tuples(c.r, 2)) if (t.indexOf(1) === c.r - 1) v += seqP(t); break;
      case "series": for (const t of tuples(5, 2)) if (decide(t).A) v += seqP(t); break; // 5試合すべて行ったとして書き出す（決まった後の試合は結果に関係しない）
      case "endsAt4": for (const t of tuples(5, 2)) if (decide(t).at === 4) v += seqP(t); break;
      case "walk": for (const t of tuples(c.n, 2)) if (t.reduce((s, x) => s + (x ? 1 : -1), 0) === c.x) v += seqP(t); break;
      default: throw new Error(`未知の試行 ${c.kind}`);
    }
    near(texNum(c.want), v, `${c.kind} の確率`, 1e-12);
    const m = String(c.want).match(/^\\frac\{(\d+)\}\{(\d+)\}$/);
    if (m) { const g = (a, b) => (b ? g(b, a % b) : a); assert.equal(g(+m[1], +m[2]), 1, `既約分数: ${c.want}`); }
  },
  cond(c) {
    // 条件付き確率・期待値：起こり方（またはその確率）をすべて書き出して、割合・（値）×（確率）の和を求めて答えと比べる
    const range = (n, from = 0) => [...Array(n).keys()].map((i) => i + from);
    const ratio = (all, cond, ev) => { const a = all.filter(cond); return a.filter(ev).length / a.length; };
    let v;
    switch (c.kind) {
      case "table": {
        // 生徒を1人ずつ書き出す（男子 0〜m−1 のうち先頭 g1 人、女子のうち先頭 g2 人が眼鏡）
        const st = [...range(c.m).map((i) => ({ boy: true, gl: i < c.g1 })), ...range(c.f).map((i) => ({ boy: false, gl: i < c.g2 }))];
        v = ratio(st, (x) => x.boy, (x) => x.gl);
        break;
      }
      case "order": case "both": {
        // くじ 0〜n−1（0〜w−1 が当たり）から A、B の順に1本ずつ引く引き方を書き出す
        const all = arrangements(range(c.n), 2);
        v = all.filter(([a, b]) => b < c.w && (c.kind === "order" || a < c.w)).length / all.length;
        break;
      }
      case "diceScore": v = range(6, 1).reduce((s, d) => s + (d >= c.k ? d : 0), 0) / 6; break;
      case "prize": case "decide": {
        const tickets = [...Array(c.x).fill(c.a), ...Array(c.y).fill(c.b), ...Array(c.N - c.x - c.y).fill(0)];
        v = tickets.reduce((s, t) => s + t, 0) / tickets.length;
        if (c.kind === "decide") assert.equal(v > c.c, c.good, "得か損かの判断");
        break;
      }
      case "diceCond": {
        const all = tuples(2, 6).map((t) => t.map((x) => x + 1));
        v = ratio(all, ([i, j]) => i + j >= c.T, ([i, j]) => i === 6 || j === 6);
        break;
      }
      case "test": {
        // 1万人を書き出す：かかっている人 a×100 人（そのうち先頭 s% が陽性）、かかっていない人（そのうち先頭 fp% が陽性）
        const sick = c.a * 100, well = 10000 - sick, people = [];
        for (let i = 0; i < sick; i++) people.push({ sick: true, pos: i < (sick * c.s) / 100 });
        for (let i = 0; i < well; i++) people.push({ sick: false, pos: i < (well * c.fp) / 100 });
        v = ratio(people, (x) => x.pos, (x) => x.sick);
        break;
      }
      case "maxmin": {
        const all = tuples(c.n, 6).map((t) => t.map((x) => x + 1));
        v = all.reduce((s, t) => s + (c.mm === "max" ? Math.max(...t) : Math.min(...t)), 0) / all.length;
        break;
      }
      default: throw new Error(`未知の条件付き確率 ${c.kind}`);
    }
    near(texNum(c.want), v, `${c.kind} の値`, 1e-9);
    const m = String(c.want).match(/^\\frac\{(\d+)\}\{(\d+)\}$/);
    if (m) { const g = (a, b) => (b ? g(b, a % b) : a); assert.equal(g(+m[1], +m[2]), 1, `既約分数: ${c.want}`); }
  },
  condIdentity() {
    // いろいろな全体集合と部分集合 A、B で、P(A∩B) = P(A) P_A(B) を個数を数えて確かめる
    for (let i = 1; i <= 60; i++) {
      const U = [...Array(6 + (i % 25)).keys()];
      const A = U.filter((x) => (x * 3 + i) % 4 !== 0), B = U.filter((x) => (x * 7 + i) % 5 < 2);
      const AB = A.filter((x) => B.includes(x));
      near(AB.length / U.length, (A.length / U.length) * (AB.length / A.length), `乗法定理（${i}）`, 1e-12);
    }
  },
  trialsIdentity() {
    // いろいろな p、n ≤ 7 で、結果の列を書き出して足した「ちょうど r 回」の確率と公式を比べる
    for (const p of [0.13, 0.5, 0.71, 0.9]) for (let n = 1; n <= 7; n++) for (let r = 0; r <= n; r++) {
      let v = 0;
      for (const t of tuples(n, 2)) if (t.filter((x) => x).length === r) v += t.reduce((s, x) => s * (x ? p : 1 - p), 1);
      const nCr = subsets([...Array(n).keys()], r).length;
      near(v, nCr * p ** r * (1 - p) ** (n - r), `n=${n}, r=${r}, p=${p}`, 1e-12);
    }
  },
  probIdentity() {
    // いろいろな全体集合と部分集合 A、B で、個数の式 n(A∪B) = n(A) + n(B) − n(A∩B) を書き出して確かめる
    for (let i = 1; i <= 60; i++) {
      const U = [...Array(5 + (i % 20)).keys()];
      const A = U.filter((x) => (x * 7 + i) % 3 === 0), B = U.filter((x) => (x * 5 + i * 3) % 4 < 2);
      const union = U.filter((x) => A.includes(x) || B.includes(x)), both = A.filter((x) => B.includes(x));
      near(union.length / U.length, A.length / U.length + B.length / U.length - both.length / U.length, `和事象（${i}）`, 1e-12);
    }
  },
  combIdentity() {
    // n 人から r 人の選び方を書き出し、人 0 を含む・含まないで分けて、それぞれの個数が右辺の各項と一致するか
    for (let n = 2; n <= 9; n++) for (let r = 1; r < n; r++) {
      const all = subsets([...Array(n).keys()], r), withA = all.filter((s) => s.includes(0)).length;
      assert.equal(withA, subsets([...Array(n - 1).keys()], r - 1).length, `n=${n}, r=${r}：含む選び方`);
      assert.equal(all.length - withA, subsets([...Array(n - 1).keys()], r).length, `n=${n}, r=${r}：含まない選び方`);
    }
  },
  solidFormula() {
    // いろいろな x, y, z で、座標で作った △XYZ の面積の2乗と、3つの直角三角形の面積の2乗の和を比べる
    for (let i = 1; i <= 60; i++) {
      const x = 0.5 + ((i * 37) % 97) / 10, y = 0.5 + ((i * 53) % 89) / 10, z = 0.5 + ((i * 71) % 83) / 10;
      const u = [-x, y, 0], w = [-x, 0, z];
      const cr = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const S = Math.hypot(...cr) / 2;
      near(S * S, (x * y / 2) ** 2 + (y * z / 2) ** 2 + (z * x / 2) ** 2, `公式（${x}, ${y}, ${z}）`, 1e-6);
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
