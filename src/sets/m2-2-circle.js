// 数学Ⅱ 図形と方程式（m2-2）大問テーマ：円の方程式と円と直線（流れのある大問）
// 本文の円 C と直線 ℓ をもとに、中心と半径 → 円と直線の位置関係、交点 → 弦の長さ、円上の点における接線、
// 接する条件、外接する円の半径、接線の公式の証明まで、前の小問の結果を使いながら解き進める
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）、@{id} は前の小問の結果を使うところ（src/set.js）
import { terms, coef, pt, factor, shift, poly1, poly2 } from "../lib/tex.js";
import { Q } from "../lib/frac.js";
import { safeBlanks } from "./mA-2-perm.js";

const np = (n) => (n < 0 ? `(${n})` : `${n}`);
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
function sqrtSimp(n) {
  let c = 1, r = n;
  for (let k = 2; k * k <= r; k++) while (r % (k * k) === 0) { r /= k * k; c *= k; }
  return [c, r];
}
// c√r の TeX（r = 1 なら c）
const surd = (c, r) => (r === 1 ? `${c}` : `${c === 1 ? "" : c}\\sqrt{${r}}`);
const root = (n) => surd(...sqrtSimp(n));
// n / √S を有理化した TeX
function overRoot(n, S) {
  if (n === 0) return "0";
  const [k, r] = sqrtSimp(S);
  if (r === 1) return new Q(n, k).tex();
  const g = gcd(n, k * r), a = n / g, d = (k * r) / g;
  return d === 1 ? surd(a, r) : `\\frac{${surd(a, r)}}{${d}}`;
}
// a·x1 + b·y1 + c の代入式
function numer(a, b, c, [x, y]) {
  const parts = [[a, np(x)], [b, np(y)], [c, ""]].filter(([k]) => k !== 0);
  return parts.map(([k, v], i) => { const body = v ? `${Math.abs(k) === 1 ? "" : `${Math.abs(k)} \\cdot `}${v}` : `${Math.abs(k)}`; return (k < 0 ? (i ? " - " : "-") : i ? " + " : "") + body; }).join("");
}
// ax + by + c = 0（係数の最大公約数で割り、最初の係数を正に）
function eqTex(a, b, c) {
  const g = gcd(gcd(a, b), c) || 1, s = (a !== 0 ? a : b) < 0 ? -1 : 1;
  return `${terms([[(s * a) / g, "x"], [(s * b) / g, "y"], [(s * c) / g, ""]])} = 0`;
}
// (x - p)^2（p = 0 なら x^2）
const sq = (p, v = "x") => (p === 0 ? `${v}^2` : `(${shift(p, v)})^2`);
// c0 ± a√b の TeX
const pmTex = (c0, s) => `${c0 === 0 ? "" : `${c0} `}\\pm ${s}`;
const P = (name, x, y) => `\\mathrm{${name}}${pt(x, y)}`;
// 半径の2乗と、円周上の格子点のずれ
const OFF = {
  5: [[1, 2], [2, 1]], 10: [[1, 3], [3, 1]], 13: [[2, 3], [3, 2]], 25: [[3, 4], [4, 3], [0, 5], [5, 0]],
};
const offsets = (r2) => OFF[r2].flatMap(([a, b]) => [[a, b], [-a, b], [a, -b], [-a, -b]]).filter((x, i, xs) => xs.findIndex((y) => y[0] === x[0] && y[1] === x[1]) === i);
const SOFF = [[6, 0], [-6, 0], [0, 6], [0, -6], [3, 4], [4, 3], [-3, 4], [-4, 3], [3, -4], [4, -3], [-3, -4], [-4, -3]];

const circleTheme = {
  id: "m2-2-set-circle",
  unitId: "m2-2",
  name: "円の方程式と円と直線",
  description: "円 C と直線 ℓ を題材に、円の中心と半径、円と直線の位置関係、交点と弦の長さ、円上の点における接線、接する条件、外接する円の半径、接線の公式の証明まで（前の小問の結果を使って解き進める）",
  flow: true,
  build(r) {
    for (;;) {
      const p = r.int(-3, 3), q = r.int(-3, 3), r2 = r.pick([5, 10, 13, 25]), offs = offsets(r2);
      const u = r.pick(offs), v = r.pick(offs), w = r.pick(offs);
      if (u === v || w === u || w === v) continue;
      const dx = v[0] - u[0], dy = v[1] - u[1], g = gcd(dx, dy), ex = dx / g, ey = dy / g;
      // 直線 ℓ：y = sx + t（form "y"）か x = sy + t（form "x"）。係数が整数になるものだけ使う
      let form, s, t;
      const U = [p + u[0], q + u[1]], V = [p + v[0], q + v[1]];
      if (Math.abs(ex) === 1) { form = "y"; s = ey / ex; t = U[1] - s * U[0]; }
      else if (Math.abs(ey) === 1) { form = "x"; s = ex / ey; t = U[0] - s * U[1]; }
      else continue;
      const so = r.pick(SOFF), L = Math.hypot(...so);
      if (L * L <= r2) continue;
      const m = r.pick([1, -1, 2, -2]);
      return { p, q, r2, U, V, T: [p + w[0], q + w[1]], w, form, s, t, S: [p + so[0], q + so[1]], L, m };
    }
  },
  proofContexts: (ctx) => [ctx],
  intro({ p, q, r2, form, s, t }) {
    const circ = terms([[1, "x^2"], [1, "y^2"], [-2 * p, "x"], [-2 * q, "y"], [p * p + q * q - r2, ""]]);
    const line = form === "y" ? `y = ${poly1(s, t)}` : `x = ${poly1(s, t, "y")}`;
    return `円 $C: ${circ} = 0$ と直線 $\\ell: ${line}$ がある。次の問いに答えよ。`;
  },
  items: [
    {
      id: "center", name: "円の中心と半径", b: 36,
      given: ({ p, q, r2 }) => `円 $C$ の中心は $${pt(p, q)}$、半径は $${root(r2)}$ である。`,
      make({ p, q, r2 }) {
        return {
          question: "円 $C$ の中心の座標と半径を求めよ。",
          answer: `中心 $${pt(p, q)}$、半径 $${root(r2)}$`,
          steps: [
            { text: "$x$、$y$ それぞれについて平方完成すると", math: `${sq(p)} + ${sq(q, "y")} = ⟦${r2}⟧` },
            { text: `よって、中心は $⟦${pt(p, q)}⟧$、半径は $${root(r2) === `\\sqrt{${r2}}` ? "" : `\\sqrt{${r2}} = `}⟦${root(r2)}⟧$。` },
          ],
          mistake: {
            claim: `右辺の $${r2}$ をそのまま半径とした`,
            wrong: `中心 $${pt(p, q)}$、半径 $${r2}$`,
            point: "$(x - a)^2 + (y - b)^2 = r^2$ の右辺は半径の2乗。半径はその正の平方根。",
          },
          check: { type: "circLine", kind: "center", p, q, r2, c: [p, q].map(String), r: root(r2) },
        };
      },
    },
    {
      id: "rel-line", name: "円と直線の位置関係", b: 41, uses: ["center"],
      make({ p, q, r2, form, s, t }) {
        const [A, B, Cc] = (form === "y" ? (s < 0 ? [-s, 1, -t] : s === 0 ? [0, 1, -t] : [s, -1, t]) : [1, -s, -t]), N = Math.abs(A * p + B * q + Cc), S2 = A * A + B * B, d = overRoot(N, S2);
        return {
          question: "円 $C$ の中心と直線 $\\ell$ の距離 $d$ を求め、円 $C$ と直線 $\\ell$ の位置関係を答えよ。",
          answer: `$d = ${d}$、異なる2点で交わる`,
          steps: [
            { text: `@{center}、中心は $${pt(p, q)}$、半径は $${root(r2)}$。直線 $\\ell$ は $${eqTex(A, B, Cc)}$ と表せる。` },
            { text: "点と直線の距離の公式より", math: `d = \\frac{|${numer(A, B, Cc, [p, q]) || "0"}|}{\\sqrt{${S2}}} = ⟦${d}⟧` },
            { text: `$d < r$（$${d} < ${root(r2)}$）なので、円 $C$ と直線 $\\ell$ は⟦異なる2点で交わる⟧。` },
          ],
          why: {
            question: "円の中心と直線の距離 $d$ が半径 $r$ より小さいとき、円と直線が異なる2点で交わるのはなぜか。説明せよ。",
            answer: "中心から直線に下ろした垂線の足を $\\mathrm{H}$ とすると、中心と $\\mathrm{H}$ の距離は $d < r$ なので $\\mathrm{H}$ は円の内部にある。直線上の点は $\\mathrm{H}$ から離れるほど中心から遠くなり、$\\mathrm{H}$ から両側に $\\sqrt{r^2 - d^2}$ だけ離れた2点で中心からの距離がちょうど $r$ になる。よって直線は円と異なる2点で交わる。",
            rubric: [
              { pts: 3, text: "垂線の足 H が円の内部にあることを述べている" },
              { pts: 4, text: "H の両側に中心からの距離がちょうど r の点が1つずつあることを示している（三平方の定理など）" },
              { pts: 3, text: "異なる2点で交わると結論づけている" },
            ],
          },
          check: { type: "circLine", kind: "relLine", p, q, r2, line: [A, B, Cc], d, sort: "異なる2点で交わる" },
        };
      },
    },
    {
      id: "intersect", name: "円と直線の交点", b: 45,
      given: ({ U, V, form }) => { const [P1, P2] = [U, V].sort((a, b) => (form === "y" ? a[0] - b[0] : a[1] - b[1])); return `円 $C$ と直線 $\\ell$ の交点は $${pt(...P1)}$、$${pt(...P2)}$ である。`; },
      make({ p, q, r2, U, V, form, s, t }) {
        const [P1, P2] = [U, V].sort((a, b) => (form === "y" ? a[0] - b[0] : a[1] - b[1]));
        // form "y"：x の2次方程式、form "x"：y の2次方程式。（主の文字, 相手の文字）の中心座標
        const [v1, v2, c1, c2, i1, i2] = form === "y" ? ["x", "y", p, q, 0, 1] : ["y", "x", q, p, 1, 0];
        const a2 = 1 + s * s, b1 = 2 * s * t - 2 * c1 - 2 * c2 * s, c0 = t * t - 2 * c2 * t + c1 * c1 + c2 * c2 - r2;
        return {
          question: "円 $C$ と直線 $\\ell$ の交点の座標を求めよ。",
          answer: `$${pt(...P1)}$、$${pt(...P2)}$`,
          steps: [
            { text: `直線 $\\ell$ の式を円 $C$ の式に代入して整理すると`, math: `${poly2(a2, b1, c0, v1)} = 0` },
            { text: "左辺を因数分解すると", math: `${coef(a2)}${factor(P1[i1], v1)}${factor(P2[i1], v1)} = 0` },
            { text: `よって $${v1} = ⟦${P1[i1]}⟧$、$⟦${P2[i1]}⟧$。直線 $\\ell$ の式に代入すると、それぞれ $${v2} = ⟦${P1[i2]}⟧$、$⟦${P2[i2]}⟧$。` },
          ],
          check: { type: "circLine", kind: "intersect", p, q, r2, line: form === "y" ? [s, -1, t] : [1, -s, -t], P: [P1, P2].map((X) => X.map(String)) },
        };
      },
    },
    {
      id: "chord", name: "弦の長さ", b: 49, uses: ["intersect"],
      make({ p, q, r2, U, V, form, s, t }) {
        const [P1, P2] = [U, V].sort((a, b) => (form === "y" ? a[0] - b[0] : a[1] - b[1]));
        const dx = P2[0] - P1[0], dy = P2[1] - P1[1], len = root(dx * dx + dy * dy);
        return {
          question: "直線 $\\ell$ が円 $C$ によって切り取られる線分の長さを求めよ。",
          answer: `$${len}$`,
          steps: [
            { text: `@{intersect}、交点は $${pt(...P1)}$、$${pt(...P2)}$。` },
            { text: "2点間の距離を求めて", math: `\\sqrt{(${P2[0]} - ${np(P1[0])})^2 + (${P2[1]} - ${np(P1[1])})^2} = \\sqrt{${dx * dx + dy * dy}}${len === `\\sqrt{${dx * dx + dy * dy}}` ? "" : ` = ⟦${len}⟧`}` },
            { text: "（中心と直線の距離 $d$ と半径 $r$ から、$2\\sqrt{r^2 - d^2}$ で求めることもできる。）" },
          ],
          check: { type: "circLine", kind: "chord", p, q, r2, line: form === "y" ? [s, -1, t] : [1, -s, -t], len },
        };
      },
    },
    {
      id: "tangent-pt", name: "円上の点における接線", b: 53, uses: ["center"],
      make({ p, q, r2, T, w }) {
        const e = eqTex(w[0], w[1], -w[0] * p - w[1] * q - r2);
        const xs = p === 0 ? "x" : `(${shift(p)})`, ys = q === 0 ? "y" : `(${shift(q, "y")})`;
        return {
          question: `円 $C$ 上の点 $${P("T", ...T)}$ における接線の方程式を $ax + by + c = 0$ の形で求めよ。`,
          answer: `$${e}$`,
          steps: [
            { text: `@{center}、円 $C$ は $${sq(p)} + ${sq(q, "y")} = ${r2}$ と表せる。` },
            { text: "円 $(x - a)^2 + (y - b)^2 = r^2$ 上の点 $(x_1,\\ y_1)$ における接線は $(x_1 - a)(x - a) + (y_1 - b)(y - b) = r^2$ なので", math: `${terms([[w[0], xs], [w[1], ys]])} = ${r2}` },
            { text: `整理すると $⟦${e}⟧$。` },
          ],
          check: { type: "circLine", kind: "tangentPt", p, q, r2, T, eq: e.replace(/ = 0$/, "") },
        };
      },
    },
    {
      id: "tangent-k", name: "直線が円に接する条件", b: 57, uses: ["center"],
      make({ p, q, r2, m }) {
        const c0 = q - m * p, [cS, rS] = sqrtSimp(r2 * (m * m + 1)), sTex = surd(cS, rS), k = pmTex(c0, sTex);
        const plus = rS === 1 ? String(c0 + cS) : terms([[c0, ""], [cS, `\\sqrt{${rS}}`]]), minus = rS === 1 ? String(c0 - cS) : terms([[c0, ""], [-cS, `\\sqrt{${rS}}`]]);
        return {
          question: `直線 $y = ${poly1(m, 0)} + k$ が円 $C$ に接するような定数 $k$ の値を求めよ。`,
          answer: `$k = ${k}$`,
          steps: [
            { text: `@{center}、中心は $${pt(p, q)}$、半径は $${root(r2)}$。直線を $${eqTex(m, -1, 0).replace(" = 0", " + k = 0")}$ と表す。` },
            { text: "中心と直線の距離が半径に等しいとき接するので", math: `\\frac{|${numer(m, -1, 0, [p, q])} + k|}{\\sqrt{${m * m + 1}}} = ${root(r2)}` },
            { text: `よって $|${poly1(1, -c0, "k")}| = ⟦${sTex}⟧$ となり`, math: `k = ⟦${k}⟧` },
          ],
          mistake: {
            claim: `絶対値をはずすときに正の方だけを考えて $k = ${plus}$ とした`,
            wrong: `$k = ${plus}$`,
            point: "$|X| = a$（$a > 0$）のとき $X = \\pm a$。接する直線は円の両側に1本ずつ、2本ある。",
          },
          check: { type: "circLine", kind: "tangentK", p, q, r2, m, k: [plus, minus] },
        };
      },
    },
    {
      id: "outer", name: "外接する円の半径", b: 61, uses: ["center"],
      make({ p, q, r2, S, L }) {
        const [c, rr] = sqrtSimp(r2), R = rr === 1 ? String(L - c) : terms([[L, ""], [-c, `\\sqrt{${rr}}`]]);
        const W = rr === 1 ? String(L + c) : terms([[L, ""], [c, `\\sqrt{${rr}}`]]);
        return {
          question: `点 $${P("S", ...S)}$ を中心とし、円 $C$ に外接する円 $C'$ の半径を求めよ。`,
          answer: `$${R}$`,
          steps: [
            { text: `@{center}、円 $C$ の中心は $${pt(p, q)}$、半径は $${root(r2)}$。` },
            { text: "2つの円の中心間の距離は", math: `\\sqrt{(${S[0]} - ${np(p)})^2 + (${S[1]} - ${np(q)})^2} = ⟦${L}⟧` },
            { text: "外接するとき、中心間の距離は2つの半径の和に等しい。円 $C'$ の半径を $R$ とすると", math: `R + ${root(r2)} = ${L}` },
            { text: `よって $R = ⟦${R}⟧$。` },
          ],
          mistake: {
            claim: "中心間の距離に円 $C$ の半径を足して、$C'$ の半径とした",
            wrong: `$${W}$`,
            point: "外接は「中心間の距離 ＝ 半径の和」。中心間の距離から円 $C$ の半径を引く。",
          },
          check: { type: "circLine", kind: "outer", p, q, r2, S, R },
        };
      },
    },
    {
      id: "tangent-proof", name: "円の接線の公式の証明", b: 66,
      make() {
        return {
          kind: "proof",
          question: "円 $x^2 + y^2 = r^2$ 上の点 $\\mathrm{P}(x_1,\\ y_1)$ における接線の方程式が $x_1x + y_1y = r^2$ であることを、$x_1 \\neq 0$、$y_1 \\neq 0$ の場合について証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "接線は、接点 $\\mathrm{P}$ を通る半径 $\\mathrm{OP}$ に垂直である。$\\mathrm{OP}$ の傾きは $\\displaystyle \\frac{y_1}{x_1}$ なので、接線の傾きは", math: "⟦-\\frac{x_1}{y_1}⟧" },
            { text: "接線は点 $\\mathrm{P}$ を通るので", math: "y - y_1 = -\\frac{x_1}{y_1}(x - x_1)" },
            { text: "両辺に $y_1$ をかけて整理すると", math: "x_1x + y_1y = x_1^2 + y_1^2" },
            { text: "$\\mathrm{P}$ は円上の点なので $x_1^2 + y_1^2 = ⟦r^2⟧$。よって、接線の方程式は $x_1x + y_1y = r^2$ である。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "接線が半径 OP に垂直であることを使い、接線の傾きを求めている" },
            { pts: 4, text: "点 P を通る直線の式を立て、$x_1x + y_1y = x_1^2 + y_1^2$ に整理している" },
            { pts: 3, text: "$x_1^2 + y_1^2 = r^2$ を使って結論を述べている" },
          ],
          check: { type: "circLine", kind: "tangentProof" },
        };
      },
    },
  ],
};

// 空欄の答え（3文字以上）が問題文に見えるときは、空欄にしない
for (const it of circleTheme.items) {
  const make = it.make;
  it.make = (ctx) => {
    const p = make(ctx);
    const unq = (s) => s && s.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && p.question.includes(x) ? x : whole));
    return { ...p, steps: safeBlanks(p.steps.map((s) => ({ ...s, text: unq(s.text), ...(s.math ? { math: unq(s.math) } : {}) }))) };
  };
}

export default [circleTheme];
