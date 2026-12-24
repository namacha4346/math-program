// 数学Ⅱ 図形と方程式（m2-2）大問テーマ：点と直線（流れのある大問）
// 本文の3点 A、B、C をもとに、2点間の距離・中点 → 重心、内分点・外分点、直線 AB の方程式 → C を通る垂線 → 垂線の足、
// 点と直線の距離 → 三角形の面積、中線定理の証明まで、前の小問の結果を使いながら解き進める
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）、@{id} は前の小問の結果を使うところ（src/set.js）
import { terms, coef, pt, factor, shift } from "../lib/tex.js";
import { Q } from "../lib/frac.js";
import { safeBlanks } from "./mA-2-perm.js";

const np = (n) => (Q.of(n).sign() < 0 ? `(${Q.of(n).tex()})` : Q.of(n).tex());
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
// n = c^2 r（r は平方因数を含まない）
function sqrtSimp(n) {
  let c = 1, r = n;
  for (let k = 2; k * k <= r; k++) while (r % (k * k) === 0) { r /= k * k; c *= k; }
  return [c, r];
}
// c√r の TeX（r = 1 なら c）
const surd = (c, r) => (r === 1 ? `${c}` : `${c === 1 ? "" : c}\\sqrt{${r}}`);
// n / (k√r) を有理化した TeX
function overRoot(n, k, r) {
  if (r === 1) return new Q(n, k).tex();
  const g = gcd(n, k * r), a = n / g, d = (k * r) / g;
  return d === 1 ? surd(a, r) : `\\frac{${surd(a, r)}}{${d}}`;
}
// a·x1 + b·y1 + c の代入式（例：3 \\cdot 2 - 4 \\cdot (-1) + 5）
function numer(a, b, c, [x, y]) {
  const parts = [[a, np(x)], [b, np(y)], [c, ""]].filter(([k]) => k !== 0);
  return parts.map(([k, v], i) => { const body = v ? `${Math.abs(k) === 1 ? "" : `${Math.abs(k)} \\cdot `}${v}` : `${Math.abs(k)}`; return (k < 0 ? (i ? " - " : "-") : i ? " + " : "") + body; }).join("");
}
const eqTex = (a, b, c) => `${terms([[a, "x"], [b, "y"], [c, ""]])} = 0`;
const P = (name, x, y) => `\\mathrm{${name}}${pt(x, y)}`;
const DIRS = [[1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [3, 4], [4, 3], [2, 3], [3, 2]];
const RATIOS = [[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]];

const lineTheme = {
  id: "m2-2-set-line",
  unitId: "m2-2",
  name: "点と直線",
  description: "座標平面上の3点を題材に、2点間の距離・中点・重心、内分点と外分点、直線の方程式、垂直な直線と垂線の足、点と直線の距離、三角形の面積、中線定理の証明まで（前の小問の結果を使って解き進める）",
  flow: true,
  build(r) {
    for (;;) {
      const A = [r.int(-3, 3), r.int(-3, 3)], [p0, q0] = r.pick(DIRS), g = r.pick([1, 1, 2]);
      const p = p0 * r.pick([1, -1]), q = q0 * r.pick([1, -1]);
      const B = [A[0] + g * p, A[1] + g * q], C = [r.int(-5, 5), r.int(-5, 5)];
      if (Math.max(...B.map(Math.abs)) > 6) continue;
      // 直線 AB：ax + by + c = 0（a > 0、係数は互いに素）
      const s = q > 0 ? 1 : -1, a = s * q, b = -s * p, c = -(a * A[0] + b * A[1]);
      const N = a * C[0] + b * C[1] + c;
      if (N === 0) continue;
      const [m, n] = r.pick(RATIOS);
      if (m * B[0] === n * A[0] && m * B[1] === n * A[1]) continue;
      return { A, B, C, p, q, g, a, b, c, N, m, n };
    }
  },
  proofContexts: (ctx) => [ctx],
  intro: ({ A, B, C }) => `座標平面上に3点 $${P("A", ...A)}$、$${P("B", ...B)}$、$${P("C", ...C)}$ がある。線分 $\\mathrm{AB}$ の中点を $\\mathrm{M}$ とする。次の問いに答えよ。`,
  items: [
    {
      id: "dist-mid", name: "2点間の距離と中点", b: 36,
      given: ({ A, B, a, b, g }) => { const [k, r] = sqrtSimp(a * a + b * b); return `$\\mathrm{AB} = ${surd(g * k, r)}$、$${P("M", new Q(A[0] + B[0], 2), new Q(A[1] + B[1], 2))}$ である。`; },
      make({ A, B, a, b, g }) {
        const dx = B[0] - A[0], dy = B[1] - A[1], [k, r] = sqrtSimp(a * a + b * b), AB = surd(g * k, r);
        const Mx = new Q(A[0] + B[0], 2), My = new Q(A[1] + B[1], 2);
        return {
          question: "線分 $\\mathrm{AB}$ の長さと、中点 $\\mathrm{M}$ の座標を求めよ。",
          answer: `$\\mathrm{AB} = ${AB}$、$${P("M", Mx, My)}$`,
          steps: [
            { text: "2点間の距離の公式より", math: `\\mathrm{AB} = \\sqrt{(${B[0]} - ${np(A[0])})^2 + (${B[1]} - ${np(A[1])})^2} = \\sqrt{${dx * dx + dy * dy}}${AB === `\\sqrt{${dx * dx + dy * dy}}` ? "" : ` = ⟦${AB}⟧`}` },
            { text: "中点は、両端の座標をそれぞれ平均して", math: `\\left(\\frac{${A[0]} + ${np(B[0])}}{2},\\ \\frac{${A[1]} + ${np(B[1])}}{2}\\right) = ⟦${pt(Mx, My)}⟧` },
          ],
          check: { type: "ptLine", kind: "distMid", A, B, AB, M: [Mx.tex(), My.tex()] },
        };
      },
    },
    {
      id: "divide", name: "内分点と外分点", b: 40,
      make({ A, B, m, n }) {
        const Pi = [0, 1].map((i) => new Q(n * A[i] + m * B[i], m + n)), Qe = [0, 1].map((i) => new Q(-n * A[i] + m * B[i], m - n));
        const Qw = [0, 1].map((i) => new Q(-n * A[i] + m * B[i], m + n));
        const fi = (i) => `\\frac{${n} \\cdot ${np(A[i])} + ${m} \\cdot ${np(B[i])}}{${m} + ${n}}`;
        const fe = (i) => `\\frac{-${n} \\cdot ${np(A[i])} + ${m} \\cdot ${np(B[i])}}{${m} - ${n}}`;
        return {
          question: `線分 $\\mathrm{AB}$ を $${m} : ${n}$ に内分する点 $\\mathrm{P}$ と、外分する点 $\\mathrm{Q}$ の座標を求めよ。`,
          answer: `$${P("P", ...Pi)}$、$${P("Q", ...Qe)}$`,
          steps: [
            { text: `$m : n$ に内分する点は $\\left(\\frac{nx_1 + mx_2}{m + n},\\ \\frac{ny_1 + my_2}{m + n}\\right)$ なので`, math: `\\mathrm{P}\\left(${fi(0)},\\ ${fi(1)}\\right) = ⟦${pt(...Pi)}⟧` },
            { text: `$m : n$ に外分する点は $\\left(\\frac{-nx_1 + mx_2}{m - n},\\ \\frac{-ny_1 + my_2}{m - n}\\right)$ なので`, math: `\\mathrm{Q}\\left(${fe(0)},\\ ${fe(1)}\\right) = ⟦${pt(...Qe)}⟧` },
          ],
          mistake: {
            claim: "外分点の分母を、内分点と同じ $m + n$ にした",
            wrong: `$${P("P", ...Pi)}$、$${P("Q", ...Qw)}$`,
            point: "外分は $m : (-n)$ に分けると考えるので、分母は $m - n$ になる。",
          },
          check: { type: "ptLine", kind: "divide", A, B, m, n, P: Pi.map((x) => x.tex()), Q: Qe.map((x) => x.tex()) },
        };
      },
    },
    {
      id: "centroid", name: "三角形の重心", b: 43, uses: ["dist-mid"],
      make({ A, B, C }) {
        const M = [0, 1].map((i) => new Q(A[i] + B[i], 2)), G = [0, 1].map((i) => new Q(A[i] + B[i] + C[i], 3));
        const f = (i) => `\\frac{1 \\cdot ${np(C[i])} + 2 \\cdot ${np(M[i])}}{2 + 1}`;
        return {
          question: "三角形 $\\mathrm{ABC}$ の重心 $\\mathrm{G}$ の座標を求めよ。",
          answer: `$${P("G", ...G)}$`,
          steps: [
            { text: `@{dist-mid}、$${P("M", ...M)}$。重心 $\\mathrm{G}$ は中線 $\\mathrm{CM}$ を $⟦2 : 1⟧$ に内分する。` },
            { text: "内分点の公式より", math: `\\mathrm{G}\\left(${f(0)},\\ ${f(1)}\\right) = ⟦${pt(...G)}⟧` },
            { text: `これは3つの頂点の座標の平均 $\\left(\\frac{x_1 + x_2 + x_3}{3},\\ \\frac{y_1 + y_2 + y_3}{3}\\right)$ と一致する。` },
          ],
          check: { type: "ptLine", kind: "centroid", A, B, C, G: G.map((x) => x.tex()) },
        };
      },
    },
    {
      id: "line", name: "2点を通る直線の方程式", b: 46,
      given: ({ a, b, c }) => `直線 $\\mathrm{AB}$ の方程式は $${eqTex(a, b, c)}$ である。`,
      make({ A, B, a, b, c }) {
        const sl = new Q(B[1] - A[1], B[0] - A[0]);
        return {
          question: "直線 $\\mathrm{AB}$ の方程式を $ax + by + c = 0$ の形で求めよ。",
          answer: `$${eqTex(a, b, c)}$`,
          steps: [
            { text: "直線 $\\mathrm{AB}$ の傾きは", math: `\\frac{${B[1]} - ${np(A[1])}}{${B[0]} - ${np(A[0])}} = ⟦${sl.tex()}⟧` },
            { text: `点 $\\mathrm{A}$ を通るので`, math: `${shift(A[1], "y")} = ${coef(sl)}${factor(A[0])}` },
            { text: `整理すると $⟦${eqTex(a, b, c)}⟧$。` },
          ],
          check: { type: "ptLine", kind: "line", A, B, eq: terms([[a, "x"], [b, "y"], [c, ""]]) },
        };
      },
    },
    {
      id: "perp", name: "垂直な直線の方程式", b: 50, uses: ["line"],
      given: ({ C, p, q }) => { const t = p > 0 ? 1 : -1; return `点 $\\mathrm{C}$ を通り直線 $\\mathrm{AB}$ に垂直な直線の方程式は $${eqTex(t * p, t * q, -t * (p * C[0] + q * C[1]))}$ である。`; },
      make({ C, a, b, c, p, q }) {
        const t = p > 0 ? 1 : -1, m = new Q(q, p), mp = new Q(-p, q);
        const e = eqTex(t * p, t * q, -t * (p * C[0] + q * C[1]));
        return {
          question: "点 $\\mathrm{C}$ を通り、直線 $\\mathrm{AB}$ に垂直な直線の方程式を $ax + by + c = 0$ の形で求めよ。",
          answer: `$${e}$`,
          steps: [
            { text: `@{line}、直線 $\\mathrm{AB}$ は $${eqTex(a, b, c)}$ で、傾きは $${m.tex()}$。` },
            { text: "垂直な2直線の傾きの積は $-1$ なので、求める直線の傾きを $m'$ とすると", math: `${m.tex()} \\cdot m' = -1` },
            { text: `よって $m' = ⟦${mp.tex()}⟧$。点 $\\mathrm{C}$ を通るので`, math: `${shift(C[1], "y")} = ${coef(mp)}${factor(C[0])}` },
            { text: `整理すると $⟦${e}⟧$。` },
          ],
          why: {
            question: "傾きが $m_1$、$m_2$ の2直線が垂直であるとき、$m_1m_2 = -1$ となるのはなぜか。説明せよ。",
            answer: "原点を通る2直線 $y = m_1x$、$y = m_2x$ で考えてよい。$x = 1$ の点 $\\mathrm{P}(1,\\ m_1)$、$\\mathrm{Q}(1,\\ m_2)$ をとると、2直線が垂直なのは $\\angle \\mathrm{POQ} = 90^\\circ$、つまり三平方の定理から $\\mathrm{OP}^2 + \\mathrm{OQ}^2 = \\mathrm{PQ}^2$ のとき。$(1 + m_1^2) + (1 + m_2^2) = (m_1 - m_2)^2$ を整理すると $m_1m_2 = -1$ になる。",
            rubric: [
              { pts: 3, text: "平行移動して原点を通る2直線で考え、各直線上の点をとっている" },
              { pts: 4, text: "垂直であることを三平方の定理（$\\mathrm{OP}^2 + \\mathrm{OQ}^2 = \\mathrm{PQ}^2$）で表している" },
              { pts: 3, text: "式を整理して $m_1m_2 = -1$ を導いている" },
            ],
          },
          check: { type: "ptLine", kind: "perp", C, ab: [a, b], eq: terms([[t * p, "x"], [t * q, "y"], [-t * (p * C[0] + q * C[1]), ""]]) },
        };
      },
    },
    {
      id: "foot", name: "垂線の足の座標", b: 54, uses: ["line", "perp"],
      make({ C, a, b, c, p, q, N }) {
        const t = p > 0 ? 1 : -1, S = a * a + b * b, H = [new Q(C[0] * S - N * a, S), new Q(C[1] * S - N * b, S)];
        const k = -t * (p * C[0] + q * C[1]);
        return {
          question: "点 $\\mathrm{C}$ から直線 $\\mathrm{AB}$ に下ろした垂線と直線 $\\mathrm{AB}$ の交点 $\\mathrm{H}$ の座標を求めよ。",
          answer: `$${P("H", ...H)}$`,
          steps: [
            { text: `@{line}、直線 $\\mathrm{AB}$ は $${eqTex(a, b, c)}$。@{perp}、垂線は $${eqTex(t * p, t * q, k)}$。` },
            { text: "$\\mathrm{H}$ は2直線の交点なので、連立方程式", math: `\\begin{cases} ${eqTex(a, b, c)} \\\\ ${eqTex(t * p, t * q, k)} \\end{cases}` },
            { text: `を解くと、$x = ⟦${H[0].tex()}⟧$、$y = ⟦${H[1].tex()}⟧$。` },
          ],
          check: { type: "ptLine", kind: "foot", C, abc: [a, b, c], H: H.map((x) => x.tex()) },
        };
      },
    },
    {
      id: "pldist", name: "点と直線の距離", b: 58, uses: ["line"],
      given: ({ a, b, N }) => { const [k, r] = sqrtSimp(a * a + b * b); return `点 $\\mathrm{C}$ と直線 $\\mathrm{AB}$ の距離は $${overRoot(Math.abs(N), k, r)}$ である。`; },
      make({ C, a, b, c, N }) {
        const S = a * a + b * b, [k, r] = sqrtSimp(S), d = overRoot(Math.abs(N), k, r), wr = new Q(Math.abs(N), S).tex();
        return {
          question: "点 $\\mathrm{C}$ と直線 $\\mathrm{AB}$ の距離 $d$ を求めよ。",
          answer: `$d = ${d}$`,
          steps: [
            { text: `@{line}、直線 $\\mathrm{AB}$ は $${eqTex(a, b, c)}$。` },
            { text: "点 $(x_1,\\ y_1)$ と直線 $ax + by + c = 0$ の距離は $\\displaystyle \\frac{|ax_1 + by_1 + c|}{\\sqrt{a^2 + b^2}}$ なので", math: `d = \\frac{|${numer(a, b, c, C)}|}{\\sqrt{${np(a)}^2 + ${np(b)}^2}} = \\frac{${Math.abs(N)}}{\\sqrt{${S}}} = ⟦${d}⟧` },
          ],
          mistake: {
            claim: "分母の $\\sqrt{a^2 + b^2}$ の根号を忘れて $a^2 + b^2$ で割った",
            wrong: `$d = ${wr}$`,
            point: "分母は $\\sqrt{a^2 + b^2}$（法線の長さ）。根号を付ける。",
          },
          check: { type: "ptLine", kind: "pldist", C, abc: [a, b, c], d },
        };
      },
    },
    {
      id: "area", name: "三角形の面積", b: 62, uses: ["dist-mid", "pldist"],
      make({ A, B, C, a, b, g, N }) {
        const [k, r] = sqrtSimp(a * a + b * b), AB = surd(g * k, r), d = overRoot(Math.abs(N), k, r), S = new Q(g * Math.abs(N), 2);
        return {
          question: "三角形 $\\mathrm{ABC}$ の面積を求めよ。",
          answer: `$${S.tex()}$`,
          steps: [
            { text: `@{dist-mid}、$\\mathrm{AB} = ${AB}$。@{pldist}、点 $\\mathrm{C}$ と直線 $\\mathrm{AB}$ の距離は $${d}$。これが底辺 $\\mathrm{AB}$ に対する高さになる。` },
            { text: "よって、面積は", math: `\\frac{1}{2} \\cdot ${AB} \\cdot ${d} = ⟦${S.tex()}⟧` },
          ],
          mistake: {
            claim: "底辺 × 高さ をそのまま面積とした",
            wrong: `$${S.mul(2).tex()}$`,
            point: "三角形の面積は $\\frac{1}{2} \\times$ 底辺 $\\times$ 高さ。",
          },
          check: { type: "ptLine", kind: "area", A, B, C, S: S.tex() },
        };
      },
    },
    {
      id: "median-proof", name: "中線定理の証明", b: 66,
      make() {
        return {
          kind: "proof",
          question: "三角形 $\\mathrm{ABC}$ で辺 $\\mathrm{AB}$ の中点を $\\mathrm{M}$ とするとき、$\\mathrm{CA}^2 + \\mathrm{CB}^2 = 2(\\mathrm{CM}^2 + \\mathrm{AM}^2)$（中線定理）が成り立つことを、座標を用いて証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$\\mathrm{M}$ を原点、直線 $\\mathrm{AB}$ を $x$ 軸にとり、$\\mathrm{A}(-a,\\ 0)$、$\\mathrm{B}(a,\\ 0)$、$\\mathrm{C}(p,\\ q)$ とする（$a > 0$）。" },
            { text: "左辺は", math: "\\mathrm{CA}^2 + \\mathrm{CB}^2 = \\{(p + a)^2 + q^2\\} + \\{(p - a)^2 + q^2\\} = ⟦2(p^2 + q^2 + a^2)⟧" },
            { text: "右辺は、$\\mathrm{CM}^2 = p^2 + q^2$、$\\mathrm{AM}^2 = a^2$ なので", math: "2(\\mathrm{CM}^2 + \\mathrm{AM}^2) = 2(p^2 + q^2 + a^2)" },
            { text: "よって、$\\mathrm{CA}^2 + \\mathrm{CB}^2 = 2(\\mathrm{CM}^2 + \\mathrm{AM}^2)$ が成り立つ。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "計算しやすいように座標を設定している（M を原点、AB を x 軸など）" },
            { pts: 4, text: "2点間の距離の公式で両辺をそれぞれ計算している" },
            { pts: 3, text: "両辺が等しいことを示し、結論を述べている" },
          ],
          check: { type: "ptLine", kind: "medianProof" },
        };
      },
    },
  ],
};

// 空欄の答え（3文字以上）が問題文に見えるときは、空欄にしない
for (const it of lineTheme.items) {
  const make = it.make;
  it.make = (ctx) => {
    const p = make(ctx);
    const unq = (s) => s && s.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && p.question.includes(x) ? x : whole));
    return { ...p, steps: safeBlanks(p.steps.map((s) => ({ ...s, text: unq(s.text), ...(s.math ? { math: unq(s.math) } : {}) }))) };
  };
}

export default [lineTheme];
