// 数学Ⅰ 図形と計量（m1-2）大問テーマ：三角形の面積と内接円
// 2辺とその間の角から面積、3辺から面積、角の二等分線と辺の比、内接円の半径、面積から辺、角の二等分線の長さ、面積の公式の証明、円に内接する四角形
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { Q } from "../lib/frac.js";
import { sqrtParts, R, special, deg } from "./m1-2-trig.js";
import { family } from "./m1-2-laws.js";

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
// sin α = √m / 2（30°・150° は m = 1、45°・135° は m = 2、60°・120° は m = 3）
const SM = { 30: 1, 150: 1, 45: 2, 135: 2, 60: 3, 120: 3 };
const sinTex = (a) => (a === 90 ? "1" : special(a, "sin"));
const SIXTY = family(-1, 16, false), ONE20 = family(1, 16, false);

// 3辺 a, b, c（整数）で三角形ができるか
const isTri = (a, b, c) => a < b + c && b < c + a && c < a + b;
// cos と sin（sin は c√m の形）。cos A = N / (2bc)、sin A = √(4b²c² − N²) / (2bc)
function cosSin(a, b, c) {
  const N = b * b + c * c - a * a, K = 4 * b * b * c * c - N * N;
  const { k, m } = sqrtParts(K);
  return { N, K, k, m, cos: new Q(N, 2 * b * c), sin: new R(new Q(k, 2 * b * c), m) };
}

// 面積の公式の証明
const FORMULAS = [
  {
    q: "△ABC の内接円の半径を $r$、面積を $S$ とする。$S = \\frac{1}{2} r (a + b + c)$ が成り立つことを証明せよ。",
    steps: [
      { text: "内接円の中心（内心）を I とする。I から3辺 BC、CA、AB までの距離は、どれも内接円の半径 $r$ に等しい。" },
      { text: "△ABC は、I を頂点とする3つの三角形 △IBC、△ICA、△IAB に分けられる。それぞれ底辺を $a$、$b$、$c$ とすると高さは $r$ なので", math: "S = \\triangle \\mathrm{IBC} + \\triangle \\mathrm{ICA} + \\triangle \\mathrm{IAB} = \\frac{1}{2} a r + ⟦\\frac{1}{2} b r⟧ + \\frac{1}{2} c r" },
      { text: "よって $S = \\frac{1}{2} r (a + b + c)$。（証明終）" },
    ],
    rubric: [
      { pts: 3, text: "内心から各辺までの距離が $r$ であることを述べている" },
      { pts: 4, text: "△ABC を内心を頂点とする3つの三角形に分けている" },
      { pts: 3, text: "3つの面積を足して $\\frac{1}{2}r(a+b+c)$ を導いている" },
    ],
    check: { type: "formula", kind: "tri", f: (t) => t.S - (t.r * (t.a + t.b + t.c)) / 2 },
  },
  {
    q: "△ABC の外接円の半径を $R$、面積を $S$ とする。$S = \\frac{abc}{4R}$ が成り立つことを証明せよ。",
    steps: [
      { text: "2辺とその間の角を使うと、面積は", math: "S = ⟦\\frac{1}{2} ab \\sin C⟧" },
      { text: "正弦定理 $\\frac{c}{\\sin C} = 2R$ より $\\sin C = ⟦\\frac{c}{2R}⟧$。" },
      { text: "これを代入すると $S = \\frac{1}{2} ab \\cdot \\frac{c}{2R} = \\frac{abc}{4R}$。（証明終）" },
    ],
    rubric: [
      { pts: 3, text: "面積を $\\frac{1}{2}ab\\sin C$ で表している" },
      { pts: 4, text: "正弦定理で $\\sin C$ を $c$ と $R$ で表している" },
      { pts: 3, text: "代入して $\\frac{abc}{4R}$ を導いている" },
    ],
    check: { type: "formula", kind: "tri", f: (t) => t.S - (t.a * t.b * t.c) / (4 * t.R) },
  },
  {
    q: "四角形 ABCD の対角線 AC、BD の長さを $p$、$q$、そのなす角を $\\theta$ とする。四角形 ABCD の面積 $S$ について、$S = \\frac{1}{2} pq \\sin\\theta$ が成り立つことを証明せよ。ただし、四角形 ABCD はへこみのない四角形とする。",
    steps: [
      { text: "対角線の交点を O とし、$\\mathrm{OA} = p_1$、$\\mathrm{OC} = p_2$、$\\mathrm{OB} = q_1$、$\\mathrm{OD} = q_2$ とする（$p_1 + p_2 = p$、$q_1 + q_2 = q$）。" },
      { text: "O のまわりの4つの角は $\\theta$ か $180^\\circ - \\theta$ で、$\\sin(180^\\circ - \\theta) = \\sin\\theta$ なので、4つの三角形の面積はどれも $\\frac{1}{2} \\times$（2辺）$\\times \\sin\\theta$ で表せる。", math: "S = \\frac{1}{2} \\sin\\theta \\,(p_1 q_1 + q_1 p_2 + p_2 q_2 + q_2 p_1)" },
      { text: "かっこの中を因数分解すると", math: "p_1 q_1 + q_1 p_2 + p_2 q_2 + q_2 p_1 = ⟦(p_1 + p_2)(q_1 + q_2)⟧ = pq" },
      { text: "よって $S = \\frac{1}{2} pq \\sin\\theta$。（証明終）" },
    ],
    rubric: [
      { pts: 3, text: "対角線で4つの三角形に分け、それぞれの面積を sin で表している" },
      { pts: 3, text: "$\\sin(180^\\circ - \\theta) = \\sin\\theta$ を使っている" },
      { pts: 4, text: "和を $(p_1 + p_2)(q_1 + q_2)$ にまとめて結論を導いている" },
    ],
    check: { type: "formula", kind: "quad", f: (t) => t.S - (t.p * t.q * Math.sin(t.theta)) / 2 },
  },
];

const areaTheme = {
  id: "m1-2-set-area",
  unitId: "m1-2",
  name: "三角形の面積と内接円",
  description: "2辺とその間の角・3辺からの面積、角の二等分線と辺の比・長さ、内接円の半径、面積から辺を求める、面積の公式の証明、円に内接する四角形まで",
  build(r) {
    const tri = () => { let a, b, c; do { a = r.int(3, 9); b = r.int(3, 9); c = r.int(3, 9); } while (!isTri(a, b, c) || (a === b && b === c)); return [a, b, c]; };
    let bs; do bs = tri(); while (bs[1] === bs[2]);
    const two = (lo, hi) => { let b, c; do { b = r.int(lo, hi); c = r.int(lo, hi); } while (b === c); return [b, c]; };
    // 円に内接する四角形：cos B = (a² + b² − c² − d²) / (2(ab + cd)) が −1 と 1 の間、ab ≠ cd
    let q4; do q4 = [r.int(2, 8), r.int(2, 8), r.int(2, 8), r.int(2, 8)];
    while (Math.abs(q4[0] ** 2 + q4[1] ** 2 - q4[2] ** 2 - q4[3] ** 2) >= 2 * (q4[0] * q4[1] + q4[2] * q4[3]) || q4[0] * q4[1] === q4[2] * q4[3]);
    const sp = r.chance(0.5);
    return {
      sas: { b: r.int(2, 12), c: r.int(2, 12), A: r.pick([30, 45, 60, 120, 135, 150]) },
      sss: tri(),
      bis: bs,
      inr: { t: r.pick(sp ? SIXTY : ONE20), A: sp ? 60 : 120, swap: r.chance(0.5) },
      fromS: { bc: two(2, 10), A: r.pick([60, 120]) },
      bisLen: { bc: two(2, 10), A: r.pick([60, 90, 120]) },
      formula: r.int(0, FORMULAS.length - 1),
      quad: q4,
    };
  },
  proofContexts: (ctx) => FORMULAS.map((_, formula) => ({ ...ctx, formula })),
  intro: () => "△ABC において、$\\mathrm{BC} = a$、$\\mathrm{CA} = b$、$\\mathrm{AB} = c$ とし、$\\angle \\mathrm{A}$、$\\angle \\mathrm{B}$、$\\angle \\mathrm{C}$ の大きさをそれぞれ $A$、$B$、$C$ で表す。また、△ABC の面積を $S$ とする。次の問いに答えよ。",
  items: [
    {
      id: "area-sas", name: "2辺とその間の角から面積", b: 38,
      make({ sas: { b, c, A } }) {
        const m = SM[A], S = new R(new Q(b * c, 4), m);
        return {
          question: `$b = ${b}$、$c = ${c}$、$A = ${deg(A)}$ のとき、△ABC の面積 $S$ を求めよ。`,
          answer: `$S = ${S.tex()}$`,
          steps: [
            { text: `2辺とその間の角がわかっているので、$S = \\frac{1}{2} bc \\sin A$ を使う。$\\sin ${deg(A)} = ⟦${special(A, "sin")}⟧$ より`, math: `S = \\frac{1}{2} \\cdot ${b} \\cdot ${c} \\cdot ${special(A, "sin")} = ⟦${S.tex()}⟧` },
          ],
          check: { type: "triangle", given: { b, c, A }, want: { S: S.tex() } },
        };
      },
    },
    {
      id: "area-sss", name: "3辺から cos と面積", b: 45,
      make({ sss: [a, b, c] }) {
        const { K, k, m, cos, sin } = cosSin(a, b, c);
        const S = new R(new Q(k, 4), m), W = new R(new Q(k, 2), m);
        return {
          question: `$a = ${a}$、$b = ${b}$、$c = ${c}$ のとき、$\\cos A$ の値と △ABC の面積 $S$ を求めよ。`,
          answer: `$\\cos A = ${cos.tex()}$、$S = ${S.tex()}$`,
          steps: [
            { text: "余弦定理より", math: `\\cos A = \\frac{b^2 + c^2 - a^2}{2bc} = \\frac{${b}^2 + ${c}^2 - ${a}^2}{2 \\cdot ${b} \\cdot ${c}} = ⟦${cos.tex()}⟧` },
            { text: `$\\sin^2 A = 1 - \\cos^2 A = ⟦${new Q(K, 4 * b * b * c * c).tex()}⟧$ で、$\\sin A > 0$ より $\\sin A = ⟦${sin.tex()}⟧$。` },
            { text: "よって", math: `S = \\frac{1}{2} bc \\sin A = \\frac{1}{2} \\cdot ${b} \\cdot ${c} \\cdot ${sin.tex()} = ⟦${S.tex()}⟧` },
          ],
          mistake: {
            claim: `面積の公式を $S = bc \\sin A$ と覚えていて、$S = ${b} \\cdot ${c} \\cdot ${sin.tex()}$`,
            wrong: `$S = ${W.tex()}$`,
            point: `三角形の面積は「底辺 × 高さ ÷ 2」。辺 AB を底辺とすると高さは $b \\sin A$ なので、$S = \\frac{1}{2} bc \\sin A$ と $\\frac{1}{2}$ が付く。`,
          },
          check: { type: "triangle", given: { a, b, c }, want: { cosA: cos.tex(), S: S.tex() } },
        };
      },
    },
    {
      id: "bisector-ratio", name: "角の二等分線と辺の比", b: 48,
      make({ bis: [a, b, c] }) {
        const BD = new Q(a * c, b + c), W = new Q(a * b, b + c);
        return {
          question: `$a = ${a}$、$b = ${b}$、$c = ${c}$ とする。$\\angle \\mathrm{A}$ の二等分線と辺 BC の交点を D とするとき、線分 BD の長さを求めよ。`,
          answer: `$\\mathrm{BD} = ${BD.tex()}$`,
          steps: [
            { text: "角の二等分線は、向かいの辺を、角をはさむ2辺の比に分ける。", math: `\\mathrm{BD} : \\mathrm{DC} = \\mathrm{AB} : \\mathrm{AC} = ${c} : ${b}` },
            { text: "よって", math: `\\mathrm{BD} = ${a} \\times \\frac{${c}}{${c} + ${b}} = ⟦${BD.tex()}⟧` },
          ],
          mistake: {
            claim: `$\\mathrm{BD} : \\mathrm{DC} = \\mathrm{AC} : \\mathrm{AB} = ${b} : ${c}$`,
            wrong: `$\\mathrm{BD} = ${W.tex()}$`,
            point: `B の側の線分 BD に対応するのは、B の側の辺 AB（$= ${c}$）。$\\mathrm{BD} : \\mathrm{DC} = \\mathrm{AB} : \\mathrm{AC} = ${c} : ${b}$ が正しい。`,
          },
          check: { type: "triangle", given: { a, b, c }, want: { BD: BD.tex() } },
        };
      },
    },
    {
      id: "inradius", name: "内接円の半径", b: 51,
      make({ inr: { t: [x, y, z], A, swap } }) {
        const [b, c] = swap ? [z, y] : [y, z];
        const S = new R(new Q(y * z, 4), 3), rr = new R(new Q(y * z, 2 * (x + y + z)), 3);
        const ct = A === 60 ? "\\frac{1}{2}" : "-\\frac{1}{2}";
        return {
          question: `$a = ${x}$、$b = ${b}$、$c = ${c}$ のとき、△ABC の面積 $S$ と内接円の半径 $r$ を求めよ。`,
          answer: `$S = ${S.tex()}$、$r = ${rr.tex()}$`,
          steps: [
            { text: "余弦定理より", math: `\\cos A = \\frac{${b}^2 + ${c}^2 - ${x}^2}{2 \\cdot ${b} \\cdot ${c}} = ${ct}, \\qquad A = ⟦${deg(A)}⟧` },
            { text: "2辺とその間の角から面積を求める。", math: `S = \\frac{1}{2} \\cdot ${b} \\cdot ${c} \\cdot \\sin ${deg(A)} = ⟦${S.tex()}⟧` },
            { text: `内接円の半径を $r$ とすると $S = \\frac{1}{2} r (a + b + c)$。$a + b + c = ⟦${x + y + z}⟧$ なので`, math: `r = \\frac{2S}{a + b + c} = ⟦${rr.tex()}⟧` },
          ],
          check: { type: "triangle", given: { a: x, b, c }, want: { S: S.tex(), r: rr.tex() } },
        };
      },
    },
    {
      id: "area-to-side", name: "面積から辺の長さ", b: 54,
      make({ fromS: { bc: [b, c], A } }) {
        const S = new R(new Q(b * c, 4), 3);
        const N = b * b + c * c + (A === 120 ? b * c : -b * c);
        const { k, m } = sqrtParts(N), av = new R(k, m);
        const ct = A === 60 ? "\\frac{1}{2}" : "-\\frac{1}{2}";
        return {
          question: `$b = ${b}$、$A = ${deg(A)}$ で、△ABC の面積が $${S.tex()}$ のとき、$c$ と $a$ を求めよ。`,
          answer: `$c = ${c}$、$a = ${av.tex()}$`,
          steps: [
            { text: `$S = \\frac{1}{2} bc \\sin A$ に代入する。`, math: `\\frac{1}{2} \\cdot ${b} \\cdot c \\cdot \\frac{\\sqrt{3}}{2} = ${S.tex()}, \\qquad c = ⟦${c}⟧` },
            { text: `余弦定理より（$\\cos ${deg(A)} = ${ct}$）`, math: `a^2 = ${b}^2 + ⟦${c}⟧^2 - 2 \\cdot ${b} \\cdot ⟦${c}⟧ \\cdot \\left(${ct}\\right) = ⟦${N}⟧` },
            // 面積と同じ式になるときは空欄にしない（問題文に答えが見えてしまう）
            { text: `$a > 0$ より $a = ${S.tex().includes(av.tex()) ? av.tex() : `⟦${av.tex()}⟧`}$。` },
          ],
          check: { type: "areaFind", b, A, S: S.tex(), want: { c: `${c}`, a: av.tex() } },
        };
      },
    },
    {
      id: "bisector-length", name: "角の二等分線の長さ", b: 58,
      make({ bisLen: { bc: [b, c], A } }) {
        const h = A / 2, m = { 60: 3, 90: 2, 120: 1 }[A];
        const AD = new R(new Q(b * c, b + c), m);
        return {
          question: `$b = ${b}$、$c = ${c}$、$A = ${deg(A)}$ とする。$\\angle \\mathrm{A}$ の二等分線と辺 BC の交点を D とするとき、線分 AD の長さを求めよ。`,
          answer: `$\\mathrm{AD} = ${AD.tex()}$`,
          steps: [
            { text: `$\\mathrm{AD} = x$ とする。$\\angle \\mathrm{BAD} = \\angle \\mathrm{DAC} = ⟦${deg(h)}⟧$ で、△ABD + △ADC = △ABC なので` , math: `\\frac{1}{2} \\cdot ${c} \\cdot x \\sin ${deg(h)} + \\frac{1}{2} \\cdot ${b} \\cdot x \\sin ${deg(h)} = \\frac{1}{2} \\cdot ${b} \\cdot ${c} \\sin ${deg(A)}` },
            { text: `$\\sin ${deg(h)} = ${sinTex(h)}$、$\\sin ${deg(A)} = ${sinTex(A)}$ を代入して整理すると`, math: `⟦${b + c}⟧ \\cdot ${sinTex(h)} \\, x = ${b * c} \\cdot ${sinTex(A)}` },
            { text: "よって", math: `x = ⟦${AD.tex()}⟧` },
          ],
          why: {
            useAnswerAsSteps: true,
            question: `$b = ${b}$、$c = ${c}$、$A = ${deg(A)}$ のとき、角の二等分線 AD の長さが面積を使って求められる理由を説明せよ。`,
            answer: `AD は △ABC を △ABD と △ADC に分けるので、2つの面積の和は △ABC の面積に等しい。△ABD の面積は $\\frac{1}{2} \\cdot ${c} \\cdot \\mathrm{AD} \\sin ${deg(h)}$、△ADC の面積は $\\frac{1}{2} \\cdot ${b} \\cdot \\mathrm{AD} \\sin ${deg(h)}$ と AD を使って表せる。△ABC の面積は $\\frac{1}{2} \\cdot ${b} \\cdot ${c} \\sin ${deg(A)}$ と数で求まるので、面積の等式は AD についての1次方程式になり、AD が求まる。`,
            rubric: [
              { pts: 4, text: "△ABD と △ADC の面積の和が △ABC の面積に等しいことを述べている" },
              { pts: 3, text: "2つの三角形の面積を AD と $\\sin\\frac{A}{2}$ で表している" },
              { pts: 3, text: "AD についての方程式が得られるので求まると結論づけている" },
            ],
          },
          check: { type: "triangle", given: { b, c, A }, want: { AD: AD.tex() } },
        };
      },
    },
    {
      id: "formula-proof", name: "面積の公式の証明", b: 61,
      make({ formula }) {
        const F = FORMULAS[formula];
        return { kind: "proof", similarKey: formula, numericVariation: false, question: F.q, answer: "（証明は解説を参照）", steps: F.steps, rubric: F.rubric, check: F.check };
      },
    },
    {
      id: "cyclic-quad", name: "円に内接する四角形の面積", b: 66,
      make({ quad: [a, b, c, d] }) {
        const cos = new Q(a * a + b * b - c * c - d * d, 2 * (a * b + c * d));
        const { k, m } = sqrtParts(cos.d * cos.d - cos.n * cos.n);
        const sin = new R(new Q(k, cos.d), m);
        const S = new R(new Q((a * b + c * d) * k, 2 * cos.d), m);
        const W = new R(new Q(Math.abs(a * b - c * d) * k, 2 * cos.d), m);
        return {
          question: `円に内接する四角形 ABCD で、$\\mathrm{AB} = ${a}$、$\\mathrm{BC} = ${b}$、$\\mathrm{CD} = ${c}$、$\\mathrm{DA} = ${d}$ である。$\\cos \\angle \\mathrm{B}$ の値と、四角形 ABCD の面積を求めよ。`,
          answer: `$\\cos \\angle \\mathrm{B} = ${cos.tex()}$、面積 $${S.tex()}$`,
          steps: [
            { text: `円に内接する四角形の向かい合う角の和は $180^\\circ$ なので、$\\angle \\mathrm{D} = 180^\\circ - \\angle \\mathrm{B}$、$\\cos \\angle \\mathrm{D} = ⟦-\\cos \\angle \\mathrm{B}⟧$。` },
            { text: "△ABC と △ACD で余弦定理を使い、$\\mathrm{AC}^2$ を2通りに表す。", math: `\\mathrm{AC}^2 = ${a}^2 + ${b}^2 - 2 \\cdot ${a} \\cdot ${b} \\cos \\angle \\mathrm{B} = ${c}^2 + ${d}^2 + 2 \\cdot ${c} \\cdot ${d} \\cos \\angle \\mathrm{B}` },
            { text: "これを解くと", math: `${2 * (a * b + c * d)} \\cos \\angle \\mathrm{B} = ${a * a + b * b - c * c - d * d}, \\qquad \\cos \\angle \\mathrm{B} = ⟦${cos.tex()}⟧` },
            { text: `$\\sin \\angle \\mathrm{B} = \\sqrt{1 - \\cos^2 \\angle \\mathrm{B}} = ⟦${sin.tex()}⟧$。$\\sin \\angle \\mathrm{D} = \\sin \\angle \\mathrm{B}$ なので`, math: `\\text{面積} = \\frac{1}{2} \\cdot ${a} \\cdot ${b} \\sin \\angle \\mathrm{B} + \\frac{1}{2} \\cdot ${c} \\cdot ${d} \\sin \\angle \\mathrm{D} = ⟦${S.tex()}⟧` },
          ],
          mistake: {
            claim: `$\\angle \\mathrm{D} = 180^\\circ - \\angle \\mathrm{B}$ なので $\\sin \\angle \\mathrm{D} = -\\sin \\angle \\mathrm{B}$ で、面積は △ABC と △ACD の面積の差`,
            wrong: `$${W.tex()}$`,
            point: `$\\sin(180^\\circ - \\theta) = \\sin\\theta$ なので $\\sin \\angle \\mathrm{D} = \\sin \\angle \\mathrm{B}$。符号が変わるのは cos の方で、面積は2つの三角形の和になる。`,
          },
          check: { type: "cyclicQuad", sides: [a, b, c, d], want: { cosB: cos.tex(), S: S.tex() } },
        };
      },
    },
  ],
};

export default [areaTheme];
