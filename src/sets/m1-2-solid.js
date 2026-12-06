// 数学Ⅰ 図形と計量（m1-2）大問テーマ：空間図形の計量
// 直方体の角を切り取った四面体（体積・切り口の cos と面積・平面までの距離）、正四角錐の高さと体積、正四面体の高さ・体積・切り口・内接球、公式の証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { Q } from "../lib/frac.js";
import { sqrtParts, R } from "./m1-2-trig.js";

// √n を c√m の形で
const sq = (n) => { const { k, m } = sqrtParts(n); return new R(k, m); };
// a / √n を有理化（a は Q）
const overSqrt = (a, n) => { const { k, m } = sqrtParts(n); return new R(Q.of(a).div(new Q(k * m)), m); };

// 空欄の候補 ⟦x⟧ のうち、x（3文字以上）が解説のほかの場所にも出ているものは空欄にしない（答えが見えてしまうため）
function safeBlanks(steps) {
  const all = steps.map((s) => `${s.text} ${s.math || ""}`).join(" ");
  const fix = (str) => str && str.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && all.replace(whole, "").includes(x) ? x : whole));
  return steps.map((s) => ({ ...s, text: fix(s.text), ...(s.math ? { math: fix(s.math) } : {}) }));
}

const CUBOID = (a, b, c) => `直方体 ABCD-EFGH は $\\mathrm{AB} = ${a}$、$\\mathrm{AD} = ${b}$、$\\mathrm{AE} = ${c}$ である（辺 AE、BF、CG、DH は底面 ABCD に垂直）。`;
const TETRA = (e) => `1辺の長さが ${e} の正四面体 PQRS がある。`;

const solidTheme = {
  id: "m1-2-set-solid",
  unitId: "m1-2",
  name: "空間図形の計量",
  description: "直方体の角を切り取った四面体の体積・切り口の三角形・平面までの距離、正四角錐の高さと体積、正四面体の高さ・体積・切り口・内接球の半径、公式の証明まで",
  build(r) {
    let box; do box = [r.int(1, 8), r.int(1, 8), r.int(1, 8)]; while (box[0] === box[1] && box[1] === box[2]);
    const a = r.int(2, 10);
    return {
      box,
      pyr: { a, l: a + r.int(1, 4) },
      e: r.int(2, 12),
    };
  },
  intro: () => "空間図形について、次の問いに答えよ。ただし、角錐の体積は $\\frac{1}{3} \\times$（底面積）$\\times$（高さ）である。",
  items: [
    {
      id: "corner-volume", name: "直方体の角を切り取った四面体の体積", b: 40,
      make({ box: [a, b, c] }) {
        const V = new Q(a * b * c, 6), W = new Q(a * b * c, 2);
        return {
          question: `${CUBOID(a, b, c)}4点 A、B、C、F を頂点とする四面体 ABCF の体積を求めよ。`,
          answer: `$${V.tex()}$`,
          steps: [
            { text: `△ABC を底面とすると、$\\angle \\mathrm{ABC} = 90^\\circ$ なので底面積は $\\frac{1}{2} \\cdot ${a} \\cdot ${b} = ⟦${new Q(a * b, 2).tex()}⟧$。` },
            { text: `辺 BF は底面に垂直なので、高さは $\\mathrm{BF} = ${c}$。` },
            { text: "よって", math: `\\frac{1}{3} \\cdot ⟦${new Q(a * b, 2).tex()}⟧ \\cdot ${c} = ⟦${V.tex()}⟧` },
          ],
          mistake: {
            claim: "底面積と高さをかけて、四面体の体積は（底面積）×（高さ）",
            wrong: `$${W.tex()}$`,
            point: "四面体（三角錐）の体積は $\\frac{1}{3} \\times$（底面積）$\\times$（高さ）。三角柱の体積と区別する。",
          },
          check: { type: "solid", mode: "box", dims: [a, b, c], want: { V: V.tex() } },
        };
      },
    },
    {
      id: "pyramid", name: "正四角錐の高さと体積", b: 44,
      make({ pyr: { a, l } }) {
        const h = sq(2 * (2 * l * l - a * a)), H = new R(h.c.div(new Q(2)), h.m);
        const V = new R(H.c.mul(new Q(a * a, 3)), H.m), W = sq(l * l - a * a);
        return {
          question: `底面が1辺 ${a} の正方形 KLMN で、$\\mathrm{OK} = \\mathrm{OL} = \\mathrm{OM} = \\mathrm{ON} = ${l}$ の正四角錐 O-KLMN がある。この正四角錐の高さと体積を求めよ。`,
          answer: `高さ $${H.tex()}$、体積 $${V.tex()}$`,
          steps: [
            { text: "底面の正方形の対角線の交点を I とすると、O から底面に下ろした垂線は I を通る（OK = OL = OM = ON のため）。" },
            { text: `対角線 $\\mathrm{KM} = ${a}\\sqrt{2}$ なので $\\mathrm{KI} = ⟦${new R(new Q(a, 2), 2).tex()}⟧$。` },
            { text: "直角三角形 OKI で三平方の定理より", math: `\\mathrm{OI}^2 = \\mathrm{OK}^2 - \\mathrm{KI}^2 = ${l}^2 - \\mathrm{KI}^2 = ⟦${new Q(2 * l * l - a * a, 2).tex()}⟧` },
            { text: `よって高さは $\\mathrm{OI} = ⟦${H.tex()}⟧$。` },
            { text: "体積は", math: `\\frac{1}{3} \\cdot ${a}^2 \\cdot \\mathrm{OI} = ⟦${V.tex()}⟧` },
          ],
          mistake: {
            claim: `底面の中心から頂点 K までの長さを1辺と同じ ${a} と考えて、高さは $\\sqrt{${l}^2 - ${a}^2}$`,
            wrong: `高さ $${W.tex()}$`,
            point: `底面の中心 I から頂点 K までは、対角線の半分 $\\frac{${a}\\sqrt{2}}{2}$。1辺の長さではない。`,
          },
          check: { type: "solid", mode: "pyramid", a, l, want: { h: H.tex(), V: V.tex() } },
        };
      },
    },
    {
      id: "section-cos", name: "切り口の三角形の cos", b: 46,
      make({ box: [a, b, c] }) {
        const AF = sq(a * a + c * c), AC = sq(a * a + b * b), CF = sq(b * b + c * c);
        const cos = overSqrt(a * a, (a * a + c * c) * (a * a + b * b));
        return {
          question: `${CUBOID(a, b, c)}△AFC において、$\\cos \\angle \\mathrm{FAC}$ の値を求めよ。`,
          answer: `$\\cos \\angle \\mathrm{FAC} = ${cos.tex()}$`,
          steps: [
            { text: "△AFC の3辺は、直方体の面の対角線なので、三平方の定理より" , math: `\\mathrm{AF} = ⟦${AF.tex()}⟧, \\quad \\mathrm{AC} = ⟦${AC.tex()}⟧, \\quad \\mathrm{CF} = ⟦${CF.tex()}⟧` },
            { text: "余弦定理より", math: `\\cos \\angle \\mathrm{FAC} = \\frac{\\mathrm{AF}^2 + \\mathrm{AC}^2 - \\mathrm{CF}^2}{2 \\cdot \\mathrm{AF} \\cdot \\mathrm{AC}} = \\frac{${a * a + c * c} + ${a * a + b * b} - ${b * b + c * c}}{2 \\cdot ${AF.tex()} \\cdot ${AC.tex()}} = ⟦${cos.tex()}⟧` },
          ],
          check: { type: "solid", mode: "box", dims: [a, b, c], want: { cosA: cos.tex() } },
        };
      },
    },
    {
      id: "tetra-volume", name: "正四面体の高さと体積", b: 48,
      make({ e }) {
        const h = new R(new Q(e, 3), 6), V = new R(new Q(e ** 3, 12), 2), G = new R(new Q(e, 3), 3);
        return {
          question: `${TETRA(e)}頂点 P から △QRS に下ろした垂線の長さ（高さ）と、正四面体の体積を求めよ。`,
          answer: `高さ $${h.tex()}$、体積 $${V.tex()}$`,
          steps: [
            { text: "P から △QRS に下ろした垂線の足を G とすると、$\\mathrm{PQ} = \\mathrm{PR} = \\mathrm{PS}$ より $\\mathrm{GQ} = \\mathrm{GR} = \\mathrm{GS}$ で、G は △QRS の外接円の中心。" },
            { text: `正弦定理より $\\mathrm{GQ} = \\frac{${e}}{2 \\sin 60^\\circ} = ⟦${G.tex()}⟧$。` },
            { text: "直角三角形 PGQ で三平方の定理より", math: `\\mathrm{PG} = \\sqrt{\\mathrm{PQ}^2 - \\mathrm{GQ}^2} = \\sqrt{${e}^2 - \\mathrm{GQ}^2} = ⟦${h.tex()}⟧` },
            { text: `△QRS の面積は $\\frac{1}{2} \\cdot ${e}^2 \\sin 60^\\circ = ⟦${new R(new Q(e * e, 4), 3).tex()}⟧$ なので、体積は`, math: `\\frac{1}{3} \\cdot \\triangle \\mathrm{QRS} \\cdot \\mathrm{PG} = ⟦${V.tex()}⟧` },
          ],
          check: { type: "solid", mode: "tetra", e, want: { h: h.tex(), V: V.tex() } },
        };
      },
    },
    {
      id: "section-area", name: "切り口の三角形の面積", b: 52,
      make({ box: [a, b, c] }) {
        const N = a * a * b * b + b * b * c * c + c * c * a * a, S = sq(N), half = new R(S.c.div(new Q(2)), S.m);
        const AF = sq(a * a + c * c), AC = sq(a * a + b * b);
        const cos = overSqrt(a * a, (a * a + c * c) * (a * a + b * b));
        return {
          question: `${CUBOID(a, b, c)}△AFC の面積を求めよ。`,
          answer: `$${half.tex()}$`,
          steps: [
            { text: `3辺は $\\mathrm{AF} = ${AF.tex()}$、$\\mathrm{AC} = ${AC.tex()}$、$\\mathrm{CF} = ${sq(b * b + c * c).tex()}$。余弦定理より $\\cos \\angle \\mathrm{FAC} = ⟦${cos.tex()}⟧$。` },
            { text: "$\\sin \\angle \\mathrm{FAC} > 0$ より", math: `\\sin \\angle \\mathrm{FAC} = \\sqrt{1 - \\cos^2 \\angle \\mathrm{FAC}} = \\frac{\\sqrt{${N}}}{\\sqrt{${(a * a + c * c) * (a * a + b * b)}}}` },
            { text: "よって", math: `\\triangle \\mathrm{AFC} = \\frac{1}{2} \\cdot \\mathrm{AF} \\cdot \\mathrm{AC} \\cdot \\sin \\angle \\mathrm{FAC} = \\frac{1}{2} \\sqrt{${N}} = ⟦${half.tex()}⟧` },
          ],
          check: { type: "solid", mode: "box", dims: [a, b, c], want: { S: half.tex() } },
        };
      },
    },
    {
      id: "tetra-section", name: "正四面体の切り口（辺の中点を通る）", b: 55,
      make({ e }) {
        const AM = new R(new Q(e, 2), 3), S = new R(new Q(e * e, 4), 2), W = new R(new Q(e * e, 4), 3);
        return {
          question: `${TETRA(e)}辺 RS の中点を M とするとき、$\\cos \\angle \\mathrm{PMQ}$ の値と △PQM の面積を求めよ。`,
          answer: `$\\cos \\angle \\mathrm{PMQ} = \\frac{1}{3}$、$\\triangle \\mathrm{PQM} = ${S.tex()}$`,
          steps: [
            { text: `PM、QM は正三角形 PRS、QRS の中線なので、$\\mathrm{PM} = \\mathrm{QM} = ${e} \\sin 60^\\circ = ⟦${AM.tex()}⟧$。` },
            { text: "余弦定理より", math: `\\cos \\angle \\mathrm{PMQ} = \\frac{\\mathrm{PM}^2 + \\mathrm{QM}^2 - \\mathrm{PQ}^2}{2 \\cdot \\mathrm{PM} \\cdot \\mathrm{QM}} = \\frac{${new Q(3 * e * e, 4).tex()} + ${new Q(3 * e * e, 4).tex()} - ${e * e}}{2 \\cdot ${new Q(3 * e * e, 4).tex()}} = ⟦\\frac{1}{3}⟧` },
            { text: `$\\sin \\angle \\mathrm{PMQ} = \\sqrt{1 - \\frac{1}{9}} = ⟦\\frac{2\\sqrt{2}}{3}⟧$ なので`, math: `\\triangle \\mathrm{PQM} = \\frac{1}{2} \\cdot \\mathrm{PM} \\cdot \\mathrm{QM} \\cdot \\sin \\angle \\mathrm{PMQ} = ⟦${S.tex()}⟧` },
          ],
          mistake: {
            claim: `△PQM は1辺 ${e} の正三角形とみて、面積は $\\frac{\\sqrt{3}}{4} \\cdot ${e}^2$`,
            wrong: `$\\triangle \\mathrm{PQM} = ${W.tex()}$`,
            point: `PQ は正四面体の辺で長さ ${e}、PM と QM は正三角形の中線で長さ $${AM.tex()}$。△PQM は PM = QM の二等辺三角形で、正三角形ではない。`,
          },
          check: { type: "solid", mode: "tetra", e, want: { cosM: "\\frac{1}{3}", SM: S.tex() } },
        };
      },
    },
    {
      id: "plane-distance", name: "平面までの距離（体積を2通りに）", b: 58,
      make({ box: [a, b, c] }) {
        const N = a * a * b * b + b * b * c * c + c * c * a * a, S = sq(N), half = new R(S.c.div(new Q(2)), S.m);
        const d = overSqrt(a * b * c, N);
        return {
          question: `${CUBOID(a, b, c)}頂点 B から3点 A、C、F を通る平面に下ろした垂線の長さを求めよ。`,
          answer: `$${d.tex()}$`,
          steps: [
            { text: `四面体 ABCF の体積は、△ABC を底面、BF を高さとみて $\\frac{1}{3} \\cdot \\frac{1}{2} \\cdot ${a} \\cdot ${b} \\cdot ${c} = ⟦${new Q(a * b * c, 6).tex()}⟧$。` },
            { text: `△AFC の面積は（3辺 $${sq(a * a + c * c).tex()}$、$${sq(a * a + b * b).tex()}$、$${sq(b * b + c * c).tex()}$ から余弦定理と $\\frac{1}{2}bc\\sin A$ で求めて）$⟦${half.tex()}⟧$。` },
            { text: "求める長さを $d$ とすると、△AFC を底面とみた体積も同じなので", math: "\\frac{1}{3} \\cdot \\triangle \\mathrm{AFC} \\cdot d = (\\text{四面体 ABCF の体積})" },
            { text: "よって", math: `d = ⟦${d.tex()}⟧` },
          ],
          why: {
            useAnswerAsSteps: true,
            question: `${CUBOID(a, b, c)}頂点 B から3点 A、C、F を通る平面までの距離を $d$ とする。四面体 ABCF の体積を2通りに表すと $d$ を求められるのはなぜか。説明せよ。`,
            answer: "垂線の足の位置はすぐにはわからないが、同じ四面体 ABCF の体積は、△ABC を底面（高さ BF）とみても、△AFC を底面（高さ d）とみても等しい。前者は簡単に計算できるので、等式から d が求まる。",
            rubric: [
              { pts: 4, text: "同じ四面体の体積を、底面を変えて2通りに表せることを述べている" },
              { pts: 3, text: "△ABC を底面とすると高さ BF がわかり、体積が計算できることを述べている" },
              { pts: 3, text: "2つの式が等しいことから d が求まることを述べている" },
            ],
          },
          check: { type: "solid", mode: "box", dims: [a, b, c], want: { d: d.tex() } },
        };
      },
    },
    {
      id: "insphere", name: "正四面体に内接する球の半径", b: 62,
      make({ e }) {
        const r = new R(new Q(e, 12), 6), V = new R(new Q(e ** 3, 12), 2), F = new R(new Q(e * e, 4), 3), T = new R(new Q(e * e), 3);
        return {
          question: `${TETRA(e)}この正四面体の4つの面すべてに接する球の半径を求めよ。`,
          answer: `$${r.tex()}$`,
          steps: [
            { text: `正四面体の体積は $⟦${V.tex()}⟧$、1つの面の面積は $⟦${F.tex()}⟧$。` },
            { text: "球の中心を I、半径を $r$ とすると、正四面体は I を頂点とし各面を底面とする4つの三角錐に分けられ、どれも高さは $r$。" },
            { text: `4つの三角錐の底面積の和は、1つの面の面積の4倍で $⟦${T.tex()}⟧$。体積を比べて`, math: "\\frac{1}{3} \\cdot (\\text{4つの面の面積の和}) \\cdot r = (\\text{正四面体の体積})" },
            { text: "よって", math: `r = ⟦${r.tex()}⟧` },
          ],
          why: {
            useAnswerAsSteps: true,
            question: "内接する球の半径を求めるとき、正四面体を4つの三角錐に分けて体積を比べるのはなぜか。説明せよ。",
            answer: "球の中心から4つの面までの距離はどれも半径 r に等しい。中心を頂点として4つの三角錐に分けると、どれも底面が正四面体の面で高さが r になるので、体積の和が r の式で表せ、正四面体の体積と等しいことから r が求まる。",
            rubric: [
              { pts: 4, text: "中心から各面までの距離が r であることを述べている" },
              { pts: 3, text: "4つの三角錐の高さがどれも r であることを述べている" },
              { pts: 3, text: "体積の和が正四面体の体積と等しいことから r が求まることを述べている" },
            ],
          },
          check: { type: "solid", mode: "tetra", e, want: { r: r.tex() } },
        };
      },
    },
    {
      id: "area-proof", name: "直角に交わる3辺と切り口の面積の証明", b: 66,
      make() {
        return {
          kind: "proof",
          question: "四面体 OXYZ で、$\\angle \\mathrm{XOY} = \\angle \\mathrm{YOZ} = \\angle \\mathrm{ZOX} = 90^\\circ$、$\\mathrm{OX} = x$、$\\mathrm{OY} = y$、$\\mathrm{OZ} = z$ とする。△XYZ の面積を $S$ とするとき、$S^2 = (\\triangle \\mathrm{OXY})^2 + (\\triangle \\mathrm{OYZ})^2 + (\\triangle \\mathrm{OZX})^2$ が成り立つことを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "三平方の定理より $\\mathrm{XY}^2 = x^2 + y^2$、$\\mathrm{YZ}^2 = y^2 + z^2$、$\\mathrm{ZX}^2 = z^2 + x^2$。" },
            { text: "△XYZ で余弦定理より", math: "\\cos \\angle \\mathrm{YXZ} = \\frac{(x^2 + y^2) + (z^2 + x^2) - (y^2 + z^2)}{2 \\, \\mathrm{XY} \\cdot \\mathrm{XZ}} = ⟦\\frac{x^2}{\\mathrm{XY} \\cdot \\mathrm{XZ}}⟧" },
            { text: "$S = \\frac{1}{2} \\mathrm{XY} \\cdot \\mathrm{XZ} \\sin \\angle \\mathrm{YXZ}$ と $\\sin^2 = 1 - \\cos^2$ より", math: "S^2 = \\frac{1}{4} \\left( \\mathrm{XY}^2 \\cdot \\mathrm{XZ}^2 - x^4 \\right) = \\frac{1}{4} \\left( (x^2 + y^2)(z^2 + x^2) - x^4 \\right)" },
            { text: "展開すると", math: "S^2 = \\frac{1}{4} (x^2 y^2 + y^2 z^2 + z^2 x^2) = ⟦\\left(\\frac{1}{2} xy\\right)^2⟧ + \\left(\\frac{1}{2} yz\\right)^2 + \\left(\\frac{1}{2} zx\\right)^2" },
            { text: "右辺はそれぞれ △OXY、△OYZ、△OZX の面積の2乗なので、等式が成り立つ。（証明終）" },
          ],
          rubric: [
            { pts: 2, text: "△XYZ の3辺の2乗を x, y, z で表している" },
            { pts: 3, text: "余弦定理で cos を求めている" },
            { pts: 3, text: "$S^2$ を x, y, z の式で表している" },
            { pts: 2, text: "直角三角形3つの面積の2乗の和と一致することを示している" },
          ],
          check: { type: "solidFormula" },
        };
      },
    },
  ],
};

for (const it of solidTheme.items) {
  const make = it.make;
  it.make = (ctx) => { const p = make(ctx); return { ...p, steps: safeBlanks(p.steps) }; };
}

export default [solidTheme];
