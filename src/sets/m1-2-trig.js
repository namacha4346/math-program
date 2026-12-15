// 数学Ⅰ 図形と計量（m1-2）大問テーマ：三角比の値と相互関係
// 0° ≦ θ ≦ 180° の三角比（鋭角・鈍角）、sin・cos・tan の関係、三角比の方程式、対称式、恒等式の証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { Q } from "../lib/frac.js";

const T = "\\theta";
const deg = (x) => `${x}^\\circ`;
const RANGE = `$${deg(0)} \\leqq ${T} \\leqq ${deg(180)}$`;

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

// N = k^2 m（m は平方因数をもたない）
function sqrtParts(N) {
  let k = 1, m = N;
  for (let f = 2; f * f <= m; f++) while (m % (f * f) === 0) { m /= f * f; k *= f; }
  return { k, m };
}

// c√m の形の数（m = 1 なら有理数）。分母は有理化して表す
class R {
  constructor(c, m = 1) { this.c = Q.of(c); this.m = m; }
  tex() {
    if (this.m === 1 || this.c.isZero()) return this.c.tex();
    const n = Math.abs(this.c.n), d = this.c.d, sg = this.c.n < 0 ? "-" : "";
    const body = `${n === 1 ? "" : n}\\sqrt{${this.m}}`;
    return d === 1 ? `${sg}${body}` : `${sg}\\frac{${body}}{${d}}`;
  }
}

// 有名角の三角比（tex と値）
const S2 = "\\frac{1}{\\sqrt{2}}", S3H = "\\frac{\\sqrt{3}}{2}", HALF = "\\frac{1}{2}", IS3 = "\\frac{1}{\\sqrt{3}}";
const ACUTE = {
  30: { sin: HALF, cos: S3H, tan: IS3 },
  45: { sin: S2, cos: S2, tan: "1" },
  60: { sin: S3H, cos: HALF, tan: "\\sqrt{3}" },
};
const neg = (s) => `-${s}`;
const special = (a, fn) => {
  if (a <= 90) return ACUTE[a][fn];
  const b = 180 - a;
  return fn === "sin" ? ACUTE[b].sin : neg(ACUTE[b][fn]);
};

// 単位円（半径 r）で角 α の点の座標
const POINT = {
  120: { r: "2", x: "-1", y: "\\sqrt{3}" },
  135: { r: "\\sqrt{2}", x: "-1", y: "1" },
  150: { r: "2", x: "-\\sqrt{3}", y: "1" },
};

// sinθ + cosθ = t の t の候補（|t| < 1 のものは θ が鈍角になる）
const SUMS = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [6, 5], [7, 5], [4, 3], [5, 4],
  [-1, 2], [-1, 3], [-2, 3], [-1, 4], [-3, 4], [-1, 5], [-2, 5], [-3, 5], [-4, 5]];

// 恒等式の証明（0° < θ < 90°）
const IDS = [
  {
    lhs: `\\frac{1}{1 + \\sin ${T}} + \\frac{1}{1 - \\sin ${T}}`, rhs: `\\frac{2}{\\cos^2 ${T}}`,
    L: (s, c) => 1 / (1 + s) + 1 / (1 - s), Rt: (s, c) => 2 / (c * c),
    steps: [
      { text: "左辺を通分する。", math: `\\frac{(1 - \\sin ${T}) + (1 + \\sin ${T})}{(1 + \\sin ${T})(1 - \\sin ${T})} = \\frac{⟦2⟧}{⟦1 - \\sin^2 ${T}⟧}` },
      { text: `$\\sin^2 ${T} + \\cos^2 ${T} = 1$ より、分母は $⟦\\cos^2 ${T}⟧$ に等しい。` },
      { text: `よって 左辺 $= \\frac{2}{\\cos^2 ${T}} =$ 右辺 となり、等式が成り立つ。（証明終）` },
    ],
    rubric: [
      { pts: 3, text: "左辺を正しく通分している" },
      { pts: 4, text: "$\\sin^2\\theta + \\cos^2\\theta = 1$ を使って分母を $\\cos^2\\theta$ に直している" },
      { pts: 3, text: "左辺 = 右辺 を結論として述べている" },
    ],
  },
  {
    lhs: `\\frac{\\cos ${T}}{1 + \\sin ${T}} + \\tan ${T}`, rhs: `\\frac{1}{\\cos ${T}}`,
    L: (s, c) => c / (1 + s) + s / c, Rt: (s, c) => 1 / c,
    steps: [
      { text: `$\\tan ${T} = ⟦\\frac{\\sin ${T}}{\\cos ${T}}⟧$ として通分する。`, math: `\\frac{\\cos ${T}}{1 + \\sin ${T}} + \\frac{\\sin ${T}}{\\cos ${T}} = \\frac{\\cos^2 ${T} + \\sin ${T} + \\sin^2 ${T}}{(1 + \\sin ${T}) \\cos ${T}}` },
      { text: `$\\sin^2 ${T} + \\cos^2 ${T} = ⟦1⟧$ より、分子は $1 + \\sin ${T}$ になり、分母の $1 + \\sin ${T}$ と約分できる。` },
      { text: `よって 左辺 $= \\frac{1}{\\cos ${T}} =$ 右辺 となり、等式が成り立つ。（証明終）` },
    ],
    rubric: [
      { pts: 3, text: "$\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}$ に直して通分している" },
      { pts: 4, text: "$\\sin^2\\theta + \\cos^2\\theta = 1$ を使って分子を $1 + \\sin\\theta$ にしている" },
      { pts: 3, text: "約分して 左辺 = 右辺 を示している" },
    ],
  },
  {
    lhs: `(\\sin ${T} + \\cos ${T})^2 + (\\sin ${T} - \\cos ${T})^2`, rhs: "2",
    L: (s, c) => (s + c) ** 2 + (s - c) ** 2, Rt: () => 2,
    steps: [
      { text: "それぞれ展開する。", math: `(\\sin ${T} + \\cos ${T})^2 = \\sin^2 ${T} + ⟦2 \\sin ${T} \\cos ${T}⟧ + \\cos^2 ${T}` },
      { text: `同様に $(\\sin ${T} - \\cos ${T})^2 = \\sin^2 ${T} - 2 \\sin ${T} \\cos ${T} + \\cos^2 ${T}$。足すと $\\sin ${T} \\cos ${T}$ の項が消える。`, math: `\\text{左辺} = ⟦2(\\sin^2 ${T} + \\cos^2 ${T})⟧` },
      { text: `$\\sin^2 ${T} + \\cos^2 ${T} = 1$ より 左辺 $= 2 =$ 右辺。（証明終）` },
    ],
    rubric: [
      { pts: 4, text: "2つの式を正しく展開している" },
      { pts: 3, text: "$\\sin\\theta\\cos\\theta$ の項が消えることを示している" },
      { pts: 3, text: "$\\sin^2\\theta + \\cos^2\\theta = 1$ を使って 2 になることを示している" },
    ],
  },
  {
    lhs: `\\tan^2 ${T} - \\sin^2 ${T}`, rhs: `\\tan^2 ${T} \\sin^2 ${T}`,
    L: (s, c) => (s / c) ** 2 - s * s, Rt: (s, c) => (s / c) ** 2 * s * s,
    steps: [
      { text: `$\\tan ${T} = \\frac{\\sin ${T}}{\\cos ${T}}$ を使う。`, math: `\\text{左辺} = \\frac{\\sin^2 ${T}}{\\cos^2 ${T}} - \\sin^2 ${T} = \\frac{\\sin^2 ${T} (⟦1 - \\cos^2 ${T}⟧)}{\\cos^2 ${T}}` },
      { text: `$1 - \\cos^2 ${T} = ⟦\\sin^2 ${T}⟧$ なので`, math: `\\text{左辺} = \\frac{\\sin^2 ${T}}{\\cos^2 ${T}} \\cdot \\sin^2 ${T} = ⟦\\tan^2 ${T}⟧ \\sin^2 ${T}` },
      { text: "よって 左辺 = 右辺 となり、等式が成り立つ。（証明終）" },
    ],
    rubric: [
      { pts: 3, text: "$\\tan\\theta$ を $\\sin\\theta$、$\\cos\\theta$ で表している" },
      { pts: 4, text: "$1 - \\cos^2\\theta = \\sin^2\\theta$ を使って変形している" },
      { pts: 3, text: "左辺 = 右辺 を示している" },
    ],
  },
];

// 値の計算に使う式（90° − β、180° − β の関係）
const EXPRS = {
  one: [
    { tex: (b) => `\\sin^2 ${deg(b)} + \\sin^2 ${deg(90 - b)}`, terms: (b) => [[1, [["sin", b, 2]]], [1, [["sin", 90 - b, 2]]]],
      why: (b) => `$\\sin ${deg(90 - b)} = \\cos ${deg(b)}$ より $⟦\\sin^2 ${deg(b)} + \\cos^2 ${deg(b)}⟧ = 1$` },
    { tex: (b) => `\\tan ${deg(b)} \\tan ${deg(90 - b)}`, terms: (b) => [[1, [["tan", b, 1], ["tan", 90 - b, 1]]]],
      why: (b) => `$\\tan ${deg(90 - b)} = ⟦\\frac{1}{\\tan ${deg(b)}}⟧$ より、積は $1$` },
  ],
  zero: [
    { tex: (b) => `\\sin ${deg(180 - b)} - \\cos ${deg(90 - b)}`, terms: (b) => [[1, [["sin", 180 - b, 1]]], [-1, [["cos", 90 - b, 1]]]],
      why: (b) => `$\\sin ${deg(180 - b)} = \\sin ${deg(b)}$、$\\cos ${deg(90 - b)} = ⟦\\sin ${deg(b)}⟧$ より、差は $0$` },
    { tex: (b) => `\\cos ${deg(b)} + \\cos ${deg(180 - b)}`, terms: (b) => [[1, [["cos", b, 1]]], [1, [["cos", 180 - b, 1]]]],
      why: (b) => `$\\cos ${deg(180 - b)} = ⟦-\\cos ${deg(b)}⟧$ より、和は $0$` },
  ],
};
const scaled = (c, s) => (c === 1 ? s : `${c}\\left(${s}\\right)`);

const trigTheme = {
  id: "m1-2-set-trig",
  unitId: "m1-2",
  name: "三角比の値と相互関係",
  description: "0°〜180° の三角比の値、sin・cos・tan の相互関係、三角比の方程式、sinθ + cosθ の値から求める問題、等式の証明まで",
  build(r) {
    // 鋭角：cosθ = a/c、鈍角：sinθ = a/c（a と c は互いに素）
    const frac = () => { let a, c; do { c = r.int(3, 9); a = r.int(1, c - 1); } while (gcd(a, c) !== 1); return [a, c]; };
    const ac = frac();
    let ob; do ob = frac(); while (ob[0] === ac[0] && ob[1] === ac[1]);
    let u, v; do { u = r.int(1, 7); v = r.int(1, 7); } while (gcd(u, v) !== 1 || u === v);
    const fn = r.pick(["sin", "sin", "cos", "tan"]);
    const eqA = fn === "sin" ? r.pick([30, 45, 60]) : r.pick([30, 45, 60, 120, 135, 150]);
    const one = r.int(0, 1), zero = r.int(0, 1);
    const sum = r.pick(SUMS);
    const diffs = SUMS.filter(([p, q]) => Math.abs(p) < q);
    const dsum = r.pick(diffs);
    return {
      spA: r.pick([120, 135, 150]),
      ac, ob, uv: [u, v], fn, eqA,
      beta: r.pick([10, 15, 20, 25, 35, 40, 50, 55, 65, 70, 75, 80]),
      one, zero, c1: r.int(1, 3), c2: r.pick([1, 2, 3, -1, -2]),
      sum, dsum, id: r.int(0, IDS.length - 1),
    };
  },
  proofContexts: (ctx) => IDS.map((_, id) => ({ ...ctx, id })),
  intro: () => `三角比について、次の問いに答えよ。ただし、角 $${T}$ は特に断りがなければ ${RANGE} の範囲とする。`,
  items: [
    {
      id: "special-obtuse", name: "鈍角の三角比の値", b: 40,
      make({ spA }) {
        const P = POINT[spA];
        const [s, c, t] = ["sin", "cos", "tan"].map((f) => special(spA, f));
        return {
          question: `$\\sin ${deg(spA)}$、$\\cos ${deg(spA)}$、$\\tan ${deg(spA)}$ の値を求めよ。`,
          answer: `$\\sin ${deg(spA)} = ${s}$、$\\cos ${deg(spA)} = ${c}$、$\\tan ${deg(spA)} = ${t}$`,
          steps: [
            { text: `原点を中心とする半径 $${P.r}$ の半円上で、$x$ 軸の正の向きから $${deg(spA)}$ 回った点 $\\mathrm{P}$ をとる。$${deg(180 - spA)}$ の直角三角形を考えると、$\\mathrm{P}$ の座標は $(${P.x},\\ ${P.y})$。` },
            { text: `$\\sin ${T} = \\frac{y}{r}$、$\\cos ${T} = \\frac{x}{r}$、$\\tan ${T} = \\frac{y}{x}$ より`, math: `\\sin ${deg(spA)} = ⟦${s}⟧, \\quad \\cos ${deg(spA)} = ⟦${c}⟧, \\quad \\tan ${deg(spA)} = ⟦${t}⟧` },
          ],
          check: { type: "trigValues", deg: spA, sin: s, cos: c, tan: t },
        };
      },
    },
    {
      id: "acute-others", name: "鋭角で cos から sin・tan", b: 43,
      make({ ac: [a, c] }) {
        const { k, m } = sqrtParts(c * c - a * a);
        const sin = new R(new Q(k, c), m), tan = new R(new Q(k, a), m);
        const s2 = new Q(c * c - a * a, c * c);
        return {
          question: `$${deg(0)} < ${T} < ${deg(90)}$ で $\\cos ${T} = \\frac{${a}}{${c}}$ のとき、$\\sin ${T}$ と $\\tan ${T}$ の値を求めよ。`,
          answer: `$\\sin ${T} = ${sin.tex()}$、$\\tan ${T} = ${tan.tex()}$`,
          steps: [
            { text: `$\\sin^2 ${T} + \\cos^2 ${T} = 1$ より`, math: `\\sin^2 ${T} = 1 - \\left(\\frac{${a}}{${c}}\\right)^2 = ⟦${s2.tex()}⟧` },
            { text: `$${deg(0)} < ${T} < ${deg(90)}$ では $\\sin ${T} > 0$ なので $\\sin ${T} = ⟦${sin.tex()}⟧$。` },
            { text: `$\\tan ${T} = \\frac{\\sin ${T}}{\\cos ${T}}$ より $\\tan ${T} = ⟦${tan.tex()}⟧$。` },
          ],
          check: { type: "trigFromGiven", given: ["cos", a / c], range: [0, 90], want: { sin: sin.tex(), tan: tan.tex() } },
        };
      },
    },
    {
      id: "complement", name: "90° − θ・180° − θ の関係で式の値", b: 46,
      make({ beta: b, one, zero, c1, c2 }) {
        const E1 = EXPRS.one[one], E2 = EXPRS.zero[zero];
        const sign = c2 < 0 ? "-" : "+";
        const second = c2 === -1 ? `\\left(${E2.tex(b)}\\right)` : scaled(Math.abs(c2), E2.tex(b));
        const tex = `${scaled(c1, E1.tex(b))} ${sign} ${second}`;
        const terms = [...E1.terms(b).map(([k, f]) => [k * c1, f]), ...E2.terms(b).map(([k, f]) => [k * c2, f])];
        return {
          question: `次の式の値を求めよ。$\\displaystyle ${tex}$`,
          answer: `$${c1}$`,
          steps: [
            { text: `前の部分：${E1.why(b)}。` },
            { text: `後の部分：${E2.why(b)}。` },
            { text: `よって、式の値は $${c1} \\times 1 ${sign} ${Math.abs(c2)} \\times 0 = ${c1}$。` },
          ],
          check: { type: "trigExpr", terms, value: c1 },
        };
      },
    },
    {
      id: "equation", name: "三角比の方程式", b: 48,
      make({ fn, eqA }) {
        const v = special(eqA, fn);
        const sols = fn === "sin" ? [eqA, 180 - eqA] : [eqA];
        const ans = sols.map((x) => `$${T} = ${deg(x)}$`).join("、");
        const coord = fn === "sin" ? "$y$ 座標" : "$x$ 座標";
        const steps = fn === "tan"
          ? [
            { text: `単位円で考える。$\\tan ${T}$ は、角 $${T}$ の動径（またはその延長）と直線 $x = 1$ の交点の $y$ 座標に等しい。` },
            { text: `点 $(1,\\ ${v})$ と原点を結ぶ直線のうち、原点から上半平面に向かう半直線が $x$ 軸の正の向きとなす角を、$${deg(0)} \\leqq ${T} \\leqq ${deg(180)}$ の範囲で探すと $${T} = ⟦${deg(eqA)}⟧$。` },
            { text: `$${T} = ${deg(90)}$ では $\\tan ${T}$ は定義されず、ほかに条件を満たす角はない。よって ${ans}。` },
          ]
          : [
            { text: `単位円（半径 $1$ の半円）上の点 $(\\cos ${T},\\ \\sin ${T})$ で考える。${coord}が $${v}$ となる点を探す。` },
            { text: fn === "sin"
              ? `直線 $y = ${v}$ と半円は $y$ 軸に関して対称な2点で交わる。その角は $⟦${deg(eqA)}⟧$ と $180^\\circ - ${deg(eqA)} = ⟦${deg(180 - eqA)}⟧$。`
              : `直線 $x = ${v}$ と半円の交点は1つで、その角は $⟦${deg(eqA)}⟧$。` },
            { text: `よって ${ans}。` },
          ];
        const pos = !v.startsWith("-");
        const mistake = fn === "sin"
          ? { claim: `$\\sin ${deg(eqA)} = ${v}$ なので、解は $${deg(eqA)}$`, wrong: `$${T} = ${deg(eqA)}$ だけ`,
            point: `${RANGE} では鈍角も考える。$\\sin(180^\\circ - ${T}) = \\sin ${T}$ なので $${deg(180 - eqA)}$ も解になる。` }
          : pos
            ? { claim: `sin のときと同じように、$${deg(eqA)}$ と $180^\\circ - ${deg(eqA)}$ の2つの角が解`, wrong: `$${T} = ${deg(eqA)},\\ ${deg(180 - eqA)}$`,
              point: `$\\${fn}(180^\\circ - ${T}) = -\\${fn} ${T}$ なので、$${deg(180 - eqA)}$ では値の符号が逆になる。${fn === "cos" ? "$\\cos\\theta$" : "$\\tan\\theta$"} の値が1つ決まると、$${T}$ はただ1つに決まる。` }
            : { claim: `符号を気にせず $\\${fn} ${T} = ${v.slice(1)}$ を解くと、解は $${deg(180 - eqA)}$`, wrong: `$${T} = ${deg(180 - eqA)}$`,
              point: `値が負なので $${T}$ は鈍角になる。$\\${fn} ${deg(180 - eqA)} = ${v.slice(1)}$ だが、求めるのは $\\${fn} ${T} = ${v}$ となる $${T} = ${deg(eqA)}$。` };
        return {
          question: `${RANGE} のとき、方程式 $\\${fn} ${T} = ${v}$ を解け。`,
          answer: ans,
          steps,
          mistake,
          check: { type: "trigEquation", fn, value: v, sols },
        };
      },
    },
    {
      id: "obtuse-others", name: "鈍角で sin から cos・tan", b: 51,
      make({ ob: [a, c] }) {
        const { k, m } = sqrtParts(c * c - a * a);
        const cos = new R(new Q(-k, c), m), tan = new R(new Q(-a, k * m), m);
        const c2 = new Q(c * c - a * a, c * c);
        const wc = new R(new Q(k, c), m), wt = new R(new Q(a, k * m), m);
        return {
          question: `$${deg(90)} < ${T} < ${deg(180)}$ で $\\sin ${T} = \\frac{${a}}{${c}}$ のとき、$\\cos ${T}$ と $\\tan ${T}$ の値を求めよ。`,
          answer: `$\\cos ${T} = ${cos.tex()}$、$\\tan ${T} = ${tan.tex()}$`,
          steps: [
            { text: `$\\sin^2 ${T} + \\cos^2 ${T} = 1$ より`, math: `\\cos^2 ${T} = 1 - \\left(\\frac{${a}}{${c}}\\right)^2 = ⟦${c2.tex()}⟧` },
            { text: `$${T}$ は鈍角なので $\\cos ${T} ⟦<⟧ 0$。よって $\\cos ${T} = ⟦${cos.tex()}⟧$。` },
            { text: `$\\tan ${T} = \\frac{\\sin ${T}}{\\cos ${T}}$ より $\\tan ${T} = ⟦${tan.tex()}⟧$。` },
          ],
          mistake: {
            claim: `$\\cos^2 ${T} = ${c2.tex()}$ なので、$\\cos ${T} = ${wc.tex()}$`,
            wrong: `$\\cos ${T} = ${wc.tex()}$、$\\tan ${T} = ${wt.tex()}$`,
            point: `$${deg(90)} < ${T} < ${deg(180)}$ では $\\cos ${T} < 0$、$\\tan ${T} < 0$ である。$\\cos^2 ${T} = ${c2.tex()}$ から負の方を選ぶ必要がある。`,
          },
          why: {
            useAnswerAsSteps: true,
            question: `$${deg(90)} < ${T} < ${deg(180)}$ のとき $\\cos ${T} < 0$ となる理由を、単位円を用いて説明せよ。`,
            answer: `$\\cos ${T}$ は、原点を中心とする半径 $1$ の円周上で、$x$ 軸の正の向きから角 $${T}$ だけ回った点の $x$ 座標である。$${deg(90)} < ${T} < ${deg(180)}$ のときこの点は第2象限（$y$ 軸より左側）にあるので、$x$ 座標は負、つまり $\\cos ${T} < 0$ となる。`,
            rubric: [
              { pts: 4, text: "$\\cos\\theta$ が単位円上の点の $x$ 座標であることを述べている" },
              { pts: 4, text: "鈍角のとき点が $y$ 軸より左側（第2象限）にあることを述べている" },
              { pts: 2, text: "そのため $x$ 座標、つまり $\\cos\\theta$ が負になると結論づけている" },
            ],
          },
          check: { type: "trigFromGiven", given: ["sin", a / c], range: [90, 180], want: { cos: cos.tex(), tan: tan.tex() } },
        };
      },
    },
    {
      id: "tan-given", name: "tan から sin・cos", b: 56,
      make({ uv: [u, v] }) {
        const { k, m } = sqrtParts(u * u + v * v);
        const cos = new R(new Q(-v, k * m), m), sin = new R(new Q(u, k * m), m), wc = new R(new Q(v, k * m), m);
        const t = new Q(-u, v);
        const c2 = new Q(v * v, u * u + v * v);
        return {
          question: `${RANGE} で $\\tan ${T} = ${t.tex()}$ のとき、$\\sin ${T}$ と $\\cos ${T}$ の値を求めよ。`,
          answer: `$\\sin ${T} = ${sin.tex()}$、$\\cos ${T} = ${cos.tex()}$`,
          steps: [
            { text: `$1 + \\tan^2 ${T} = \\frac{1}{\\cos^2 ${T}}$ より`, math: `\\frac{1}{\\cos^2 ${T}} = 1 + ${new Q(u * u, v * v).tex()} = ${new Q(u * u + v * v, v * v).tex()}, \\qquad \\cos^2 ${T} = ⟦${c2.tex()}⟧` },
            { text: `$\\tan ${T} < 0$ なので $${T}$ は鈍角で、$\\cos ${T} < 0$。よって $\\cos ${T} = ⟦${cos.tex()}⟧$。` },
            { text: `$\\sin ${T} = \\tan ${T} \\cos ${T}$ より $\\sin ${T} = ${t.tex()} \\times \\left(${cos.tex()}\\right) = ⟦${sin.tex()}⟧$。` },
          ],
          mistake: {
            claim: `$\\cos^2 ${T} = ${c2.tex()}$ なので $\\cos ${T} = ${wc.tex()}$、$\\sin ${T} = \\tan ${T} \\cos ${T}$`,
            wrong: `$\\sin ${T} = ${new R(new Q(-u, k * m), m).tex()}$、$\\cos ${T} = ${wc.tex()}$`,
            point: `$\\tan ${T} < 0$ なので $${T}$ は鈍角で $\\cos ${T} < 0$。また ${RANGE} では $\\sin ${T} \\geqq 0$ なので、負の $\\sin ${T}$ は出てこない。`,
          },
          check: { type: "trigFromGiven", given: ["tan", -u / v], range: [90, 180], want: { sin: sin.tex(), cos: cos.tex() } },
        };
      },
    },
    {
      id: "sym-product", name: "sinθ + cosθ の値から", b: 58,
      make({ sum: [p, q] }) {
        const t = new Q(p, q);
        const sc = t.mul(t).sub(1).div(2);
        const cube = t.mul(new Q(1).sub(sc));
        return {
          question: `$\\sin ${T} + \\cos ${T} = ${t.tex()}$ のとき、$\\sin ${T} \\cos ${T}$ と $\\sin^3 ${T} + \\cos^3 ${T}$ の値を求めよ。`,
          answer: `$\\sin ${T} \\cos ${T} = ${sc.tex()}$、$\\sin^3 ${T} + \\cos^3 ${T} = ${cube.tex()}$`,
          steps: [
            { text: "条件の式の両辺を2乗する。", math: `\\sin^2 ${T} + 2 \\sin ${T} \\cos ${T} + \\cos^2 ${T} = ${t.mul(t).tex()}` },
            { text: `$\\sin^2 ${T} + \\cos^2 ${T} = 1$ より $1 + 2 \\sin ${T} \\cos ${T} = ${t.mul(t).tex()}$、よって $\\sin ${T} \\cos ${T} = ⟦${sc.tex()}⟧$。` },
            { text: "3乗の和を因数分解する。", math: `\\sin^3 ${T} + \\cos^3 ${T} = (\\sin ${T} + \\cos ${T})(⟦1 - \\sin ${T} \\cos ${T}⟧) = ${t.tex()} \\times ${new Q(1).sub(sc).tex()} = ⟦${cube.tex()}⟧` },
          ],
          check: { type: "symSum", t: p / q, want: { prod: sc.tex(), cube: cube.tex() } },
        };
      },
    },
    {
      id: "identity-proof", name: "三角比の等式の証明", b: 61,
      make({ id }) {
        const I = IDS[id];
        return {
          kind: "proof",
          similarKey: id,
          numericVariation: false,
          question: `$${deg(0)} < ${T} < ${deg(90)}$ のとき、次の等式が成り立つことを証明せよ。$\\displaystyle ${I.lhs} = ${I.rhs}$`,
          answer: "（証明は解説を参照）",
          steps: I.steps,
          rubric: I.rubric,
          check: { type: "identity", lhs: I.L, rhs: I.Rt, range: [0, 90] },
        };
      },
    },
    {
      id: "sym-diff", name: "sinθ − cosθ の値（符号の判断）", b: 66,
      make({ dsum: [p, q] }) {
        const t = new Q(p, q);
        const sc = t.mul(t).sub(1).div(2);
        const d2 = new Q(1).sub(sc.mul(2));
        const { k, m } = sqrtParts(2 * q * q - p * p);
        const d = new R(new Q(k, q), m);
        return {
          question: `${RANGE} で $\\sin ${T} + \\cos ${T} = ${t.tex()}$ のとき、$\\sin ${T} - \\cos ${T}$ の値を求めよ。`,
          answer: `$\\sin ${T} - \\cos ${T} = ${d.tex()}$`,
          steps: [
            { text: `条件の式を2乗して $\\sin^2 ${T} + \\cos^2 ${T} = 1$ を使うと`, math: `1 + 2 \\sin ${T} \\cos ${T} = ${t.mul(t).tex()}, \\qquad \\sin ${T} \\cos ${T} = ⟦${sc.tex()}⟧` },
            { text: `$\\sin ${T} \\cos ${T} < 0$ で、${RANGE} では $\\sin ${T} \\geqq 0$ なので、$\\sin ${T} > 0$、$\\cos ${T} < 0$。よって $\\sin ${T} - \\cos ${T} ⟦>⟧ 0$。` },
            { text: "差の2乗を求める。", math: `(\\sin ${T} - \\cos ${T})^2 = 1 - 2 \\sin ${T} \\cos ${T} = ⟦${d2.tex()}⟧` },
            { text: `$\\sin ${T} - \\cos ${T} ⟦>⟧ 0$ より $\\sin ${T} - \\cos ${T} = ⟦${d.tex()}⟧$。` },
          ],
          mistake: {
            claim: `$(\\sin ${T} - \\cos ${T})^2 = ${d2.tex()}$ なので、$\\sin ${T} - \\cos ${T} = \\pm ${d.tex()}$ の両方`,
            wrong: `$\\pm ${d.tex()}$`,
            point: `$\\sin ${T} \\cos ${T} = ${sc.tex()} < 0$ と $\\sin ${T} \\geqq 0$ から $\\cos ${T} < 0$ がわかり、$\\sin ${T} - \\cos ${T} > 0$ と符号が決まる。`,
          },
          why: {
            useAnswerAsSteps: true,
            question: `${RANGE} で $\\sin ${T} + \\cos ${T} = ${t.tex()}$ のとき、$\\sin ${T} - \\cos ${T} > 0$ と言える理由を説明せよ。`,
            answer: `条件の式を2乗すると $1 + 2\\sin ${T} \\cos ${T} = ${t.mul(t).tex()}$ より $\\sin ${T} \\cos ${T} = ${sc.tex()} < 0$。${RANGE} では $\\sin ${T} \\geqq 0$ で、積が負なので $\\sin ${T} > 0$、$\\cos ${T} < 0$。したがって $\\sin ${T} - \\cos ${T}$ は正の数から負の数を引いたものなので正である。`,
            rubric: [
              { pts: 4, text: "$\\sin\\theta\\cos\\theta$ の値を求め、負であることを示している" },
              { pts: 3, text: "$\\sin\\theta \\geqq 0$ から $\\cos\\theta < 0$ を導いている" },
              { pts: 3, text: "$\\sin\\theta - \\cos\\theta > 0$ と結論づけている" },
            ],
          },
          check: { type: "symSum", t: p / q, want: { diff: d.tex() } },
        };
      },
    },
  ],
};

export { sqrtParts, R, special, deg };
export default [trigTheme];
