// 数学Ⅰ 二次関数（m1-3）の問題生成器
// 各生成器は generate(level, r) で 1問分のデータを返す（形式は docs/problem-format.md）
import { Q } from "../lib/frac.js";
import { coef, terms, poly2, poly1, shift, vertexForm, signed, factor, pt, cases, aligned, list } from "../lib/tex.js";

const UNIT = "m1-3";
const LEVELS = ["basic", "standard", "applied", "advanced"];

// ---------- 共通の計算 ----------
const f = (a, b, c, x) => Q.of(a).mul(x).mul(x).add(Q.of(b).mul(x)).add(c);
// 頂点 (p, q) から一般形の係数
function std(a, p, q) {
  a = Q.of(a); p = Q.of(p); q = Q.of(q);
  return { a, b: a.mul(p).mul(-2), c: a.mul(p).mul(p).add(q) };
}
// 一般形の係数から頂点
function vtx(a, b, c) {
  a = Q.of(a); b = Q.of(b); c = Q.of(c);
  const p = b.neg().div(a.mul(2));
  return { p, q: c.sub(a.mul(p).mul(p)) };
}
const nums = (...xs) => xs.map(Number);

// 平方完成の途中式
function completeSquare(a, b, c) {
  a = Q.of(a); b = Q.of(b); c = Q.of(c);
  const { p, q } = vtx(a, b, c);
  if (b.isZero()) return { p, q, math: `y = ${poly2(a, b, c)}` };
  const lines = [`y &= ${poly2(a, b, c)}`];
  if (a.eq(1)) {
    lines.push(`&= (${shift(p)})^2 - ${p.mul(p).tex()} ${signed(c)}`);
  } else {
    lines.push(`&= ${coef(a)}\\left(${poly2(1, b.div(a), 0)}\\right) ${signed(c)}`);
    lines.push(`&= ${coef(a)}\\left\\{(${shift(p)})^2 - ${p.mul(p).tex()}\\right\\} ${signed(c)}`);
    lines.push(`&= ${coef(a)}(${shift(p)})^2 ${signed(a.mul(p).mul(p).neg())} ${signed(c)}`);
  }
  lines.push(`&= ${vertexForm(a, p, q)}`);
  return { p, q, math: aligned(lines) };
}

const convex = (a) => (Q.of(a).sign() > 0 ? "下に凸" : "上に凸");

// グラフ設定（src/lib/graph.js が描画する）
function graph(a, b, c, extra = {}) {
  const [A, B, C] = nums(a, b, c);
  return { f: (x) => A * x * x + B * x + C, ...extra };
}

// 定義域 [m, n] での最大・最小（厳密計算）
function extrema(a, b, c, m, n) {
  const { p } = vtx(a, b, c);
  const xs = [Q.of(m), Q.of(n)];
  if (p.gt(m) && p.lt(n)) xs.push(p);
  const pts = xs.map((x) => ({ x, v: f(a, b, c, x) }));
  const pick = (better) => {
    const best = pts.reduce((m0, s) => (better(s.v, m0.v) ? s : m0));
    return { v: best.v, xs: pts.filter((s) => s.v.eq(best.v)).map((s) => s.x).sort((u, w) => u.cmp(w)) };
  };
  return { max: pick((u, w) => u.gt(w)), min: pick((u, w) => u.lt(w)) };
}
const extText = (label, e) => (e ? `$x = ${list(e.xs)}$ のとき${label} $${e.v.tex()}$` : `${label}はない`);

// =====================================================================
// 1. 頂点・軸・平行移動（トピック m1-3.1）
// =====================================================================
const vertexGen = {
  id: "m1-3-vertex",
  unitId: UNIT,
  topicId: "m1-3.1",
  kind: "グラフ（頂点・軸・平行移動）",
  levels: LEVELS,
  generate(level, r) {
    if (level === "basic") {
      const a = r.pick([1, -1, 2, -2, 3, -3]), p = r.int(-5, 5), q = r.int(-6, 6);
      const { b, c } = std(a, p, q);
      return {
        question: `放物線 $y = ${vertexForm(a, p, q)}$ の頂点と軸を求めよ。`,
        answer: `頂点 $${pt(p, q)}$、軸は直線 $x = ${p}$`,
        steps: [
          { text: "$y = a(x - p)^2 + q$ の形の放物線は、頂点が $(p,\\ q)$、軸が直線 $x = p$ である。" },
          {
            text: p === 0
              ? `$x^2 = (x - 0)^2$ なので $p = 0$、$q = ${q}$。`
              : `$(${shift(p)})^2$ を $(x - p)^2$ と見比べると $p = ${p}$（かっこの中の符号と逆になることに注意）、$q = ${q}$。`,
          },
          { text: `$a = ${a} ${a > 0 ? "> 0" : "< 0"}$ なので、グラフは${convex(a)}の放物線。` },
        ],
        graph: graph(a, b, c),
        check: { type: "vertex", coef: nums(a, b, c), p, q },
      };
    }

    if (level === "standard") {
      const a = r.pick([1, -1, 2, -2]), p = r.intNot(-4, 4, [0]), q = r.int(-6, 6);
      const { b, c } = std(a, p, q);
      const cs = completeSquare(a, b, c);
      return {
        question: `放物線 $y = ${poly2(a, b, c)}$ の頂点と軸を求めよ。`,
        answer: `頂点 $${pt(p, q)}$、軸は直線 $x = ${p}$`,
        steps: [
          { text: "平方完成して $y = a(x - p)^2 + q$ の形に変形する。", math: cs.math },
          { text: `よって頂点は $${pt(p, q)}$、軸は直線 $x = ${p}$。` },
        ],
        graph: graph(a, b, c),
        check: { type: "vertex", coef: nums(a, b, c), p, q },
      };
    }

    if (level === "applied") {
      if (r.chance(0.5)) {
        // 頂点が分数になる平方完成
        const a = r.pick([1, -1, 2, -2]), b = r.pick([-7, -5, -3, -1, 1, 3, 5, 7]), c = r.int(-5, 5);
        const cs = completeSquare(a, b, c);
        return {
          question: `放物線 $y = ${poly2(a, b, c)}$ の頂点と軸を求めよ。`,
          answer: `頂点 $${pt(cs.p, cs.q)}$、軸は直線 $x = ${cs.p.tex()}$`,
          steps: [
            { text: "$x$ の係数が奇数なので、頂点の座標は分数になる。分数のまま平方完成する。", math: cs.math },
            { text: `よって頂点は $${pt(cs.p, cs.q)}$、軸は直線 $x = ${cs.p.tex()}$。` },
          ],
          graph: graph(a, b, c),
          check: { type: "vertex", coef: nums(a, b, c), p: +cs.p, q: +cs.q },
        };
      }
      // 平行移動
      const a = r.pick([1, -1, 2, -2]), p = r.int(-3, 3), q = r.int(-4, 4);
      const s = r.intNot(-4, 4, [0]), t = r.intNot(-5, 5, [0]);
      const o = std(a, p, q), n = std(a, p + s, q + t);
      const cs = completeSquare(a, o.b, o.c);
      return {
        question: `放物線 $y = ${poly2(a, o.b, o.c)}$ を $x$ 軸方向に $${s}$、$y$ 軸方向に $${t}$ だけ平行移動した放物線の方程式を $y = ax^2 + bx + c$ の形で求めよ。`,
        answer: `$y = ${poly2(a, n.b, n.c)}$`,
        steps: [
          { text: "まず平方完成して頂点を求める。", math: cs.math },
          { text: `頂点 $${pt(p, q)}$ を $x$ 軸方向に $${s}$、$y$ 軸方向に $${t}$ 動かすと、頂点は $${pt(p + s, q + t)}$。平行移動では $x^2$ の係数 $${a}$ は変わらない。` },
          { text: "よって移動後の放物線は", math: `y = ${vertexForm(a, p + s, q + t)} = ${poly2(a, n.b, n.c)}` },
          { text: `別解：$x$ を $${shift(s)}$、$y$ を $${shift(t, "y")}$ に置き換えて整理してもよい。` },
        ],
        graph: graph(a, n.b, n.c, { ghost: graph(a, o.b, o.c).f, ghostLabel: "移動前" }),
        check: { type: "translate", orig: nums(a, o.b, o.c), s, t, ans: nums(a, n.b, n.c) },
      };
    }

    // advanced：平行移動と対称移動を逆にたどる
    const p0 = r.int(-3, 3), q0 = r.int(-4, 4);
    const s = r.intNot(-3, 3, [0]), t = r.intNot(-4, 4, [0]);
    const sym = r.pick(["x", "o"]);
    const P = p0 + s, T = q0 + t;
    const [Pf, Qf] = sym === "x" ? [P, -T] : [-P, -T];
    const fin = std(-1, Pf, Qf), org = std(1, p0, q0);
    const symName = sym === "x" ? "$x$ 軸" : "原点";
    const csFin = completeSquare(-1, fin.b, fin.c);
    return {
      question: `放物線 $y = x^2 + bx + c$ を $x$ 軸方向に $${s}$、$y$ 軸方向に $${t}$ だけ平行移動し、さらに${symName}に関して対称移動したところ、放物線 $y = ${poly2(-1, fin.b, fin.c)}$ になった。定数 $b,\\ c$ の値を求めよ。`,
      answer: `$b = ${org.b.tex()},\\ c = ${org.c.tex()}$`,
      steps: [
        { text: "最後にできた放物線の頂点を求める。", math: csFin.math },
        { text: `頂点は $${pt(Pf, Qf)}$。移動を逆の順にたどって、もとの頂点を求める。` },
        {
          text: sym === "x"
            ? `$x$ 軸に関する対称移動は $(x,\\ y) \\to (x,\\ -y)$ なので、対称移動する前の頂点は $${pt(P, T)}$。$x^2$ の係数は $-1 \\to 1$ にもどる。`
            : `原点に関する対称移動は $(x,\\ y) \\to (-x,\\ -y)$ なので、対称移動する前の頂点は $${pt(P, T)}$。$x^2$ の係数は $-1 \\to 1$ にもどる。`,
        },
        { text: `平行移動を戻す（$x$ 軸方向に $${-s}$、$y$ 軸方向に $${-t}$）と、もとの頂点は $${pt(p0, q0)}$。` },
        { text: "もとの放物線は", math: `y = ${vertexForm(1, p0, q0)} = ${poly2(1, org.b, org.c)}` },
        { text: `係数を比べて $b = ${org.b.tex()}$、$c = ${org.c.tex()}$。` },
      ],
      graph: graph(-1, fin.b, fin.c, { ghost: graph(1, org.b, org.c).f, ghostLabel: "もとの放物線" }),
      check: { type: "inverse", b: +org.b, c: +org.c, s, t, sym, fin: nums(-1, fin.b, fin.c) },
    };
  },
};

// =====================================================================
// 2. 最大・最小（トピック m1-3.2）
// =====================================================================
const maxminGen = {
  id: "m1-3-maxmin",
  unitId: UNIT,
  topicId: "m1-3.2",
  kind: "最大・最小",
  levels: LEVELS,
  generate(level, r) {
    if (level === "basic") {
      const a = r.pick([1, -1, 2, -2, 3, -3]), p = r.int(-4, 4), q = r.int(-6, 6);
      const { b, c } = std(a, p, q);
      const e = { xs: [Q.of(p)], v: Q.of(q) };
      const mn = a > 0 ? e : null, mx = a > 0 ? null : e;
      return {
        question: `関数 $y = ${vertexForm(a, p, q)}$ の最大値、最小値を求めよ。`,
        answer: mx ? `${extText("最大値", mx)}、最小値はない` : `${extText("最小値", mn)}、最大値はない`,
        steps: [
          { text: `頂点は $${pt(p, q)}$、$a = ${a} ${a > 0 ? "> 0" : "< 0"}$ なのでグラフは${convex(a)}。` },
          {
            text: a > 0
              ? `${convex(a)}の放物線は頂点で最も低くなり、上へはどこまでも大きくなる。よって $x = ${p}$ で最小値 $${q}$、最大値はない。`
              : `${convex(a)}の放物線は頂点で最も高くなり、下へはどこまでも小さくなる。よって $x = ${p}$ で最大値 $${q}$、最小値はない。`,
          },
        ],
        graph: graph(a, b, c),
        check: { type: "extrema", coef: nums(a, b, c), domain: null, min: mn && { v: q, xs: [p] }, max: mx && { v: q, xs: [p] } },
      };
    }

    if (level === "standard") {
      const a = r.pick([1, -1, 2, -2]), p = r.int(-3, 3), q = r.int(-5, 5);
      const m = p + r.int(-4, 2), n = m + r.int(1, 5);
      const { b, c } = std(a, p, q);
      const cs = completeSquare(a, b, c);
      const e = extrema(a, b, c, m, n);
      const where = p < m ? "定義域の左外側" : p > n ? "定義域の右外側" : p === m ? "定義域の左端" : p === n ? "定義域の右端" : "定義域の内側";
      const vals = [m, n].map((x) => `$x = ${x}$ のとき $y = ${f(a, b, c, x).tex()}$`);
      if (p > m && p < n) vals.push(`頂点 $x = ${p}$ のとき $y = ${q}$`);
      return {
        question: `関数 $y = ${poly2(a, b, c)}$ $(${m} \\leqq x \\leqq ${n})$ の最大値、最小値を求めよ。`,
        answer: `${extText("最大値", e.max)}、${extText("最小値", e.min)}`,
        steps: [
          { text: "平方完成する。", math: cs.math },
          { text: `グラフは${convex(a)}、頂点 $${pt(p, q)}$、軸は直線 $x = ${p}$。軸は${where}にある。` },
          { text: `定義域の両端${p > m && p < n ? "と頂点" : ""}の値を調べる：${vals.join("、")}。` },
          { text: "グラフをかいて、最も高い点・低い点を読み取る。" },
        ],
        graph: graph(a, b, c, { domain: () => [m, n] }),
        check: { type: "extrema", coef: nums(a, b, c), domain: [m, n], min: { v: +e.min.v, xs: e.min.xs.map(Number) }, max: { v: +e.max.v, xs: e.max.xs.map(Number) } },
      };
    }

    if (level === "applied") {
      // y = x^2 - 2ax + k (0 ≦ x ≦ L)、文字 a を含む場合分け
      const L = r.pick([2, 3, 4]), k = r.int(-3, 5);
      const fL = poly1(-2 * L, L * L + k, "a");
      const half = new Q(L, 2);
      const isMin = r.chance(0.5);
      const head = [
        { text: "平方完成すると、軸は直線 $x = a$（$a$ によって動く）。", math: `y = x^2 - 2ax ${signed(k)} = (x - a)^2 - a^2 ${signed(k)}` },
      ];
      if (isMin) {
        const ans = cases([[poly2(0, 0, k, "a"), "a < 0"], [poly2(-1, 0, k, "a"), `0 \\leqq a \\leqq ${L}`], [fL, `a > ${L}`]]);
        return {
          question: `$a$ は定数とする。関数 $y = x^2 - 2ax ${signed(k)}$ $(0 \\leqq x \\leqq ${L})$ の最小値を求めよ。`,
          answer: `最小値は $${ans}$`,
          steps: [
            ...head,
            { text: `下に凸なので、軸 $x = a$ が定義域 $0 \\leqq x \\leqq ${L}$ の左・中・右のどこにあるかで場合分けする。` },
            { text: `(i) $a < 0$ のとき：軸は定義域の左外側。$x = 0$ で最小、最小値 $${k}$。` },
            { text: `(ii) $0 \\leqq a \\leqq ${L}$ のとき：軸は定義域内。頂点 $x = a$ で最小、最小値 $${poly2(-1, 0, k, "a")}$。` },
            { text: `(iii) $a > ${L}$ のとき：軸は定義域の右外側。$x = ${L}$ で最小、最小値 $${fL}$。` },
          ],
          graph: { f: (x, t) => x * x - 2 * t * x + k, param: { name: "a", min: -2, max: L + 2, step: 0.1, value: L / 2 }, domain: () => [0, L] },
          check: { type: "paramExtrema", coefFn: (t) => [1, -2 * t, k], domainFn: () => [0, L], tRange: [-4, L + 4],
            min: (t) => (t < 0 ? k : t <= L ? -t * t + k : L * L - 2 * L * t + k) },
        };
      }
      const ans = cases([[fL, `a < ${half.tex()}`], [String(k), `a = ${half.tex()}`], [String(k), `a > ${half.tex()}`]]);
      return {
        question: `$a$ は定数とする。関数 $y = x^2 - 2ax ${signed(k)}$ $(0 \\leqq x \\leqq ${L})$ の最大値を求めよ。`,
        answer: `最大値は $${ans}$（$a = ${half.tex()}$ のときは $x = 0,\\ ${L}$ の両方で最大）`,
        steps: [
          ...head,
          { text: `下に凸なので、最大になるのは定義域の両端のうち軸から遠いほう。軸 $x = a$ と定義域の中央 $x = ${half.tex()}$ を比べて場合分けする。` },
          { text: `(i) $a < ${half.tex()}$ のとき：右端 $x = ${L}$ のほうが軸から遠い。最大値 $${fL}$。` },
          { text: `(ii) $a = ${half.tex()}$ のとき：両端が軸から等距離。$x = 0,\\ ${L}$ で最大値 $${k}$。` },
          { text: `(iii) $a > ${half.tex()}$ のとき：左端 $x = 0$ のほうが軸から遠い。最大値 $${k}$。` },
        ],
        graph: { f: (x, t) => x * x - 2 * t * x + k, param: { name: "a", min: -2, max: L + 2, step: 0.1, value: 0.5 }, domain: () => [0, L] },
        check: { type: "paramExtrema", coefFn: (t) => [1, -2 * t, k], domainFn: () => [0, L], tRange: [-4, L + 4],
          max: (t) => (t < L / 2 ? L * L - 2 * L * t + k : k) },
      };
    }

    // advanced：定義域が動く a ≦ x ≦ a + w の最大・最小
    const p = r.int(1, 4), q = r.int(-4, 4), w = r.pick([1, 2, 3]);
    const { b, c } = std(1, p, q);
    const fa = poly2(1, -2 * p, p * p + q, "a");                       // f(a)
    const faw = poly2(1, 2 * (w - p), (w - p) ** 2 + q, "a");          // f(a + w)
    const mid = new Q(2 * p - w, 2);                                   // a + w/2 = p となる a
    const atMid = new Q(w * w, 4).add(q);
    const minAns = cases([[faw, `a < ${p - w}`], [String(q), `${p - w} \\leqq a \\leqq ${p}`], [fa, `a > ${p}`]]);
    const maxAns = cases([[fa, `a < ${mid.tex()}`], [atMid.tex(), `a = ${mid.tex()}`], [faw, `a > ${mid.tex()}`]]);
    return {
      question: `$a$ は定数とする。関数 $y = ${poly2(1, b, c)}$ $(a \\leqq x \\leqq a + ${w})$ の最小値 $m(a)$ と最大値 $M(a)$ を求めよ。`,
      answer: `$m(a) = ${minAns}$、$M(a) = ${maxAns}$`,
      steps: [
        { text: "平方完成すると、軸は直線 $x = " + p + "$（固定）。今度は定義域のほうが動く。", math: `y = ${vertexForm(1, p, q)}` },
        { text: `【最小値】軸 $x = ${p}$ が定義域 $a \\leqq x \\leqq a + ${w}$ の右外側・内側・左外側のどこにあるかで場合分けする。` },
        { text: `(i) $a + ${w} < ${p}$ すなわち $a < ${p - w}$ のとき：右端 $x = a + ${w}$ で最小。$m(a) = (a + ${w - p})^2 ${signed(q)} = ${faw}$` },
        { text: `(ii) $${p - w} \\leqq a \\leqq ${p}$ のとき：頂点で最小。$m(a) = ${q}$` },
        { text: `(iii) $a > ${p}$ のとき：左端 $x = a$ で最小。$m(a) = ${fa}$` },
        { text: `【最大値】定義域の中央 $x = a + ${new Q(w, 2).tex()}$ と軸 $x = ${p}$ を比べ、軸から遠い端で最大になる。中央が軸と一致するのは $a = ${mid.tex()}$ のとき。` },
        { text: `(i) $a < ${mid.tex()}$ のとき：左端 $x = a$ が遠い。$M(a) = ${fa}$` },
        { text: `(ii) $a = ${mid.tex()}$ のとき：両端で等しく $M(a) = ${atMid.tex()}$` },
        { text: `(iii) $a > ${mid.tex()}$ のとき：右端 $x = a + ${w}$ が遠い。$M(a) = ${faw}$` },
      ],
      graph: { f: (x) => x * x + +b * x + +c, param: { name: "a", min: p - w - 2, max: p + 2, step: 0.1, value: p - w - 1 }, domain: (t) => [t, t + w] },
      check: { type: "paramExtrema", coefFn: () => nums(1, b, c), domainFn: (t) => [t, t + w], tRange: [p - w - 4, p + 4],
        min: (t) => (t < p - w ? (t + w - p) ** 2 + q : t <= p ? q : (t - p) ** 2 + q),
        max: (t) => (t < +mid ? (t - p) ** 2 + q : t === +mid ? +atMid : (t + w - p) ** 2 + q) },
    };
  },
};

// =====================================================================
// 3. 二次方程式・二次不等式とグラフ（トピック m1-3.3）
// =====================================================================
const OPS = { ">": (v) => v > 0, "<": (v) => v < 0, "\\geqq": (v) => v >= 0, "\\leqq": (v) => v <= 0 };
const FLIP = { ">": "<", "<": ">", "\\geqq": "\\leqq", "\\leqq": "\\geqq" };

// x^2 + bx + c (op) 0 の解（a = 1 にそろえた後）
function solveIneq(op, roots) {
  const strict = op === ">" || op === "<";
  const pos = op === ">" || op === "\\geqq";
  if (roots.length === 0) return pos ? { tex: "\\text{すべての実数}", pred: () => true } : { tex: "\\text{解なし}", pred: () => false };
  if (roots.length === 1) {
    const [r0] = roots;
    if (op === ">") return { tex: `x \\neq ${r0}`, pred: (x) => x !== r0, note: `$x = ${r0}$ 以外のすべての実数` };
    if (op === "\\geqq") return { tex: "\\text{すべての実数}", pred: () => true };
    if (op === "<") return { tex: "\\text{解なし}", pred: () => false };
    return { tex: `x = ${r0}`, pred: (x) => x === r0 };
  }
  const [r1, r2] = roots;
  const le = strict ? "<" : "\\leqq";
  const lt = (u, w) => (strict ? u < w : u <= w);
  return pos
    ? { tex: `x ${le} ${r1},\\ ${r2} ${le} x`, pred: (x) => lt(x, r1) || lt(r2, x) }
    : { tex: `${r1} ${le} x ${le} ${r2}`, pred: (x) => lt(r1, x) && lt(x, r2) };
}

const eqGen = {
  id: "m1-3-equation",
  unitId: UNIT,
  topicId: "m1-3.3",
  kind: "方程式・不等式",
  levels: LEVELS,
  generate(level, r) {
    if (level === "basic") {
      const a = r.pick([1, 1, -1]);
      const r1 = r.int(-5, 4), r2 = r.chance(0.15) ? r1 : r.int(r1 + 1, 5);
      const b = -a * (r1 + r2), c = a * r1 * r2;
      const touch = r1 === r2;
      const fac = touch ? `${factor(r1)}^2` : `${factor(r1)}${factor(r2)}`;
      return {
        question: `放物線 $y = ${poly2(a, b, c)}$ と $x$ 軸の共有点の座標を求めよ。`,
        answer: touch ? `$${pt(r1, 0)}$（$x$ 軸に接する）` : `$${pt(r1, 0)},\\ ${pt(r2, 0)}$`,
        steps: [
          { text: "$x$ 軸との共有点の $x$ 座標は、$y = 0$ とおいた二次方程式の実数解。", math: `${poly2(a, b, c)} = 0` },
          a < 0 ? { text: "両辺に $-1$ をかける。", math: `${poly2(1, -b, -c)} = 0` } : null,
          { text: "因数分解する。", math: `${fac} = 0` },
          { text: touch ? `$x = ${r1}$（重解）。重解のとき放物線は $x$ 軸に接する。` : `$x = ${r1},\\ ${r2}$` },
        ].filter(Boolean),
        graph: graph(a, b, c),
        check: { type: "roots", coef: [a, b, c], roots: touch ? [r1] : [r1, r2] },
      };
    }

    if (level === "standard") {
      const a = r.chance(0.7) ? 1 : -1;
      const op = r.pick(Object.keys(OPS));
      const u = r.next();
      let roots, b0, c0, fac;
      if (u < 0.15) {
        const p = r.int(-3, 3), q = r.int(1, 4);
        b0 = -2 * p; c0 = p * p + q; roots = [];
        fac = `${vertexForm(1, p, q)}`;
      } else if (u < 0.25) {
        const r0 = r.int(-4, 4);
        b0 = -2 * r0; c0 = r0 * r0; roots = [r0]; fac = `${factor(r0)}^2`;
      } else {
        const r1 = r.int(-5, 3), r2 = r.int(r1 + 1, 5);
        b0 = -(r1 + r2); c0 = r1 * r2; roots = [r1, r2]; fac = `${factor(r1)}${factor(r2)}`;
      }
      const opN = a === 1 ? op : FLIP[op];
      const sol = solveIneq(opN, roots);
      const steps = [];
      if (a === -1) steps.push({ text: "$x^2$ の係数を正にするため、両辺に $-1$ をかける（不等号の向きが逆になる）。", math: `${poly2(1, b0, c0)} ${opN} 0` });
      if (roots.length === 0) {
        steps.push({ text: "左辺を平方完成すると", math: `${fac} ${opN} 0` });
        steps.push({ text: `$y = ${poly2(1, b0, c0)}$ のグラフは常に $x$ 軸より上にある（判別式 $D < 0$）。左辺は常に正。` });
      } else {
        steps.push({ text: "左辺を因数分解する。", math: `${fac} ${opN} 0` });
        steps.push({ text: `$y = ${poly2(1, b0, c0)}$ のグラフは $x$ 軸と $x = ${list(roots)}$ で${roots.length === 1 ? "接する" : "交わる"}。` });
        steps.push({ text: `グラフが $x$ 軸より${opN === ">" || opN === "\\geqq" ? "上" : "下"}にある（${opN.includes("q") ? "$x$ 軸上も含む" : "$x$ 軸上は含まない"}）$x$ の範囲を読み取る。` });
      }
      return {
        question: `二次不等式 $${poly2(a, a * b0, a * c0)} ${op} 0$ を解け。`,
        answer: sol.note ? `$${sol.tex}$（${sol.note}）` : `$${sol.tex}$`,
        steps,
        graph: graph(a, a * b0, a * c0, { xHighlight: (x) => OPS[op](a * (x * x + b0 * x + c0)) }),
        check: { type: "ineq", coef: [a, a * b0, a * c0], op, pred: sol.pred },
      };
    }

    if (level === "applied") {
      // y = x^2 + 2kx + (sk - p)、D/4 = (k - r1)(k - r2)
      let r1, r2;
      do { r1 = r.int(-4, 3); r2 = r.int(r1 + 1, 5); } while (r1 + r2 === 0);
      const s = r1 + r2, pr = r1 * r2;
      const yTex = terms([[1, "x^2"], [2, "kx"], [s, "k"], [-pr, ""]]);
      const cond = r.pick(["two", "touch", "none"]);
      const d4 = `\\frac{D}{4} = k^2 - (${poly1(s, -pr, "k")}) = ${poly2(1, -s, pr, "k")} = ${factor(r1, "k")}${factor(r2, "k")}`;
      const T = {
        two: { q: "異なる2点で交わる", c: "D > 0", ans: `k < ${r1},\\ ${r2} < k`, pred: (k) => k < r1 || k > r2 },
        touch: { q: "接する", c: "D = 0", ans: `k = ${r1},\\ ${r2}`, pred: (k) => k === r1 || k === r2 },
        none: { q: "共有点をもたない", c: "D < 0", ans: `${r1} < k < ${r2}`, pred: (k) => k > r1 && k < r2 },
      }[cond];
      const extraQ = cond === "touch" ? "また、そのときの接点の座標を求めよ。" : "";
      const extraA = cond === "touch" ? `。接点は $k = ${r1}$ のとき $${pt(-r1, 0)}$、$k = ${r2}$ のとき $${pt(-r2, 0)}$` : "";
      return {
        question: `放物線 $y = ${yTex}$ が $x$ 軸と${T.q}ような定数 $k$ の${cond === "touch" ? "値" : "値の範囲"}を求めよ。${extraQ}`,
        answer: `$${T.ans}$${extraA}`,
        steps: [
          { text: `$x$ 軸との共有点の個数は、$y = 0$ とした二次方程式の判別式 $D$ の符号で決まる。${T.q}条件は $${T.c}$。` },
          { text: "$x$ の係数が $2k$（偶数）なので $\\frac{D}{4}$ を使う。", math: d4 },
          { text: `$${factor(r1, "k")}${factor(r2, "k")} ${T.c.slice(2)}$ を解いて $${T.ans}$。` },
          cond === "touch" ? { text: `接点の $x$ 座標は軸の位置 $x = -k$。よって $k = ${r1}$ のとき $x = ${-r1}$、$k = ${r2}$ のとき $x = ${-r2}$。` } : null,
        ].filter(Boolean),
        graph: { f: (x, t) => x * x + 2 * t * x + s * t - pr, param: { name: "k", min: r1 - 3, max: r2 + 3, step: 0.1, value: r1 - 1 } },
        check: { type: "paramRoots", coefFn: (t) => [1, 2 * t, s * t - pr], cond, pred: T.pred, tRange: [r1 - 5, r2 + 5] },
      };
    }

    // advanced：解の配置 x^2 - 2ax + a + c = 0（c = r2(r2 - 1)）
    const r2 = r.pick([2, 3, 4, 5]), c = r2 * (r2 - 1), r1 = 1 - r2;
    const cond = r.pick(["bothGt", "split", "bothLt"]);
    const C = {
      bothGt: { q: "異なる2つの実数解をもち、それらがともに $1$ より大きい", ans: `${r2} < a < ${1 + c}`, pred: (a) => a > r2 && a < 1 + c },
      split: { q: "$1$ より大きい解と $1$ より小さい解を1つずつもつ", ans: `a > ${1 + c}`, pred: (a) => a > 1 + c },
      bothLt: { q: "異なる2つの実数解をもち、それらがともに $1$ より小さい", ans: `a < ${r1}`, pred: (a) => a < r1 },
    }[cond];
    const eq = `x^2 - 2ax + a ${signed(c)}`;
    const D4 = `\\frac{D}{4} = a^2 - (a ${signed(c)}) = ${poly2(1, -1, -c, "a")} = ${factor(r1, "a")}${factor(r2, "a")}`;
    const f1 = `f(1) = 1 - 2a + a ${signed(c)} = ${poly1(-1, 1 + c, "a")}`;
    const steps = [{ text: `$f(x) = ${eq}$ とおき、$y = f(x)$ のグラフ（下に凸、軸は $x = a$）と $x$ 軸の交わり方を考える。` }];
    if (cond === "split") {
      steps.push({ text: "$1$ をはさんで解をもつ条件は、$f(1) < 0$ だけでよい（下に凸なので、$f(1) < 0$ ならグラフは必ず $x = 1$ の左右で $x$ 軸と交わる）。", math: `${f1} < 0` });
      steps.push({ text: `よって $a > ${1 + c}$。` });
    } else {
      const gt = cond === "bothGt";
      steps.push({ text: `次の3つの条件を同時に満たせばよい：①判別式 $D > 0$、②軸 $x = a$ が $1$ より${gt ? "右" : "左"}、③$f(1) > 0$。` });
      steps.push({ text: "①", math: `${D4} > 0 \\quad \\Rightarrow \\quad a < ${r1},\\ ${r2} < a` });
      steps.push({ text: `② $a ${gt ? ">" : "<"} 1$` });
      steps.push({ text: "③", math: `${f1} > 0 \\quad \\Rightarrow \\quad a < ${1 + c}` });
      steps.push({ text: `①〜③の共通範囲を数直線で求めて $${C.ans}$。` });
    }
    return {
      question: `$x$ の二次方程式 $${eq} = 0$ が${C.q}ような定数 $a$ の値の範囲を求めよ。`,
      answer: `$${C.ans}$`,
      steps,
      graph: { f: (x, t) => x * x - 2 * t * x + t + c, param: { name: "a", min: r1 - 3, max: 1 + c + 3, step: 0.1, value: cond === "bothLt" ? r1 - 1 : r2 + 0.5 }, vlines: [1] },
      check: { type: "paramRoots", coefFn: (t) => [1, -2 * t, t + c], cond, threshold: 1, pred: C.pred, tRange: [r1 - 5, c + 6] },
    };
  },
};

export default [vertexGen, maxminGen, eqGen];

// 大問（src/sets/）からも使う計算
export { f as evalQuad, std, vtx, completeSquare, extrema, extText };
