// 数学A 図形の性質（mA-1）大問テーマ：空間図形（多面体）
// 正多面体の頂点・辺の数、直線の位置関係（ねじれの位置）、2直線のなす角、オイラーの多面体定理、
// 頂点を切り落とした立体、面の中心を結んだ立体、立方体の切り口、五角形・六角形でできた多面体、証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { Q } from "../lib/frac.js";
import { safeBlanks } from "./mA-2-perm.js";

const M = (s) => `\\mathrm{${s}}`;
const deg = (x) => `${x}^\\circ`;
// 分数は、有限小数になるなら小数で書く
function dec(q) {
  q = Q.of(q);
  if (q.isInt()) return String(q.n);
  let d = q.d;
  while (d % 2 === 0) d /= 2;
  while (d % 5 === 0) d /= 5;
  if (d !== 1) return q.tex();
  return String(+(q.n / q.d).toFixed(6));
}
// q√m の TeX（q は分数、m は平方因数のない整数）
function surd(q, m) {
  q = Q.of(q);
  if (m === 1) return dec(q);
  const body = `${q.n === 1 ? "" : q.n}\\sqrt{${m}}`;
  return q.d === 1 ? body : `\\frac{${body}}{${q.d}}`;
}

// 正多面体（面の数 F、面は正 p 角形、1つの頂点に q 面）
const REG = {
  tetra: { name: "正四面体", F: 4, p: 3, q: 3 },
  cube: { name: "正六面体", F: 6, p: 4, q: 3 },
  octa: { name: "正八面体", F: 8, p: 3, q: 4 },
  dodeca: { name: "正十二面体", F: 12, p: 5, q: 3 },
  icosa: { name: "正二十面体", F: 20, p: 3, q: 5 },
};
const POLY = { 3: "正三角形", 4: "正方形", 5: "正五角形", 6: "六角形", 8: "八角形", 10: "十角形" };

// 直線と辺の位置関係（par：平行な辺、skew：ねじれの位置にある辺）
const LINES = {
  "cube-AB": { solid: "立方体 $\\mathrm{ABCD}\\text{-}\\mathrm{EFGH}$", line: "AB", all: 12, par: ["DC", "EF", "HG"], meet: ["AD", "AE", "BC", "BF"], skew: 4,
    how: "辺 $\\mathrm{AB}$ と同じ面にない辺のうち、平行でないもの（$\\mathrm{CG}$、$\\mathrm{DH}$、$\\mathrm{EH}$、$\\mathrm{FG}$）がねじれの位置にある。" },
  "cube-AG": { solid: "立方体 $\\mathrm{ABCD}\\text{-}\\mathrm{EFGH}$", line: "AG", all: 12, par: [], meet: ["AB", "AD", "AE", "GC", "GF", "GH"], skew: 6,
    how: "対角線 $\\mathrm{AG}$ と交わるのは、$\\mathrm{A}$ または $\\mathrm{G}$ を端にもつ辺だけ。平行な辺はない。" },
  "prism3-AB": { solid: "正三角柱 $\\mathrm{ABC}\\text{-}\\mathrm{DEF}$", line: "AB", all: 9, par: ["DE"], meet: ["AC", "AD", "BC", "BE"], skew: 3,
    how: "上の面の $\\mathrm{EF}$、$\\mathrm{FD}$ と、側面の辺 $\\mathrm{CF}$ がねじれの位置にある。" },
  "prism3-AD": { solid: "正三角柱 $\\mathrm{ABC}\\text{-}\\mathrm{DEF}$", line: "AD", all: 9, par: ["BE", "CF"], meet: ["AB", "AC", "DE", "DF"], skew: 2,
    how: "側面の辺はすべて平行。$\\mathrm{A}$、$\\mathrm{D}$ を通らない底面の辺 $\\mathrm{BC}$、$\\mathrm{EF}$ がねじれの位置にある。" },
  "prism6-AB": { solid: "正六角柱 $\\mathrm{ABCDEF}\\text{-}\\mathrm{GHIJKL}$", line: "AB", all: 18, par: ["DE", "GH", "JK"], meet: ["FA", "BC", "CD", "EF", "AG", "BH"], skew: 8,
    how: "底面の辺 $\\mathrm{CD}$、$\\mathrm{EF}$ は、延長すると直線 $\\mathrm{AB}$ と交わる（同じ平面上にある）。ねじれの位置にあるのは、上の面の $\\mathrm{HI}$、$\\mathrm{IJ}$、$\\mathrm{KL}$、$\\mathrm{LG}$ と、側面の辺 $\\mathrm{CI}$、$\\mathrm{DJ}$、$\\mathrm{EK}$、$\\mathrm{FL}$。" },
  "prism6-AG": { solid: "正六角柱 $\\mathrm{ABCDEF}\\text{-}\\mathrm{GHIJKL}$", line: "AG", all: 18, par: ["BH", "CI", "DJ", "EK", "FL"], meet: ["AB", "FA", "GH", "LG"], skew: 8,
    how: "$\\mathrm{A}$、$\\mathrm{G}$ を通らない底面・上の面の辺（それぞれ4本）がねじれの位置にある。" },
};

// 立方体の2直線のなす角（how は平行移動の説明）
const ANGLES = [
  { l: ["AB", "CH"], m: "\\angle \\mathrm{DCH}", ans: 45, how: "$\\mathrm{AB} \\parallel \\mathrm{DC}$ なので、なす角は $\\angle \\mathrm{DCH}$。$\\triangle \\mathrm{DCH}$ は直角二等辺三角形" },
  { l: ["AE", "BG"], m: "\\angle \\mathrm{FBG}", ans: 45, how: "$\\mathrm{AE} \\parallel \\mathrm{BF}$ なので、なす角は $\\angle \\mathrm{FBG}$。$\\mathrm{BG}$ は正方形 $\\mathrm{BCGF}$ の対角線" },
  { l: ["AB", "EG"], m: "\\angle \\mathrm{FEG}", ans: 45, how: "$\\mathrm{AB} \\parallel \\mathrm{EF}$ なので、なす角は $\\angle \\mathrm{FEG}$。$\\mathrm{EG}$ は正方形 $\\mathrm{EFGH}$ の対角線" },
  { l: ["AC", "DE"], m: "\\angle \\mathrm{ACF}", ans: 60, how: "$\\mathrm{DE} \\parallel \\mathrm{CF}$ なので、なす角は $\\angle \\mathrm{ACF}$。$\\triangle \\mathrm{ACF}$ は3辺とも面の対角線で正三角形" },
  { l: ["AC", "BG"], m: "\\angle \\mathrm{CAH}", ans: 60, how: "$\\mathrm{BG} \\parallel \\mathrm{AH}$ なので、なす角は $\\angle \\mathrm{CAH}$。$\\triangle \\mathrm{ACH}$ は3辺とも面の対角線で正三角形" },
  { l: ["AF", "CH"], m: "\\mathrm{AF} \\perp \\mathrm{BE}", ans: 90, how: "$\\mathrm{CH} \\parallel \\mathrm{BE}$ なので、なす角は正方形 $\\mathrm{ABFE}$ の対角線 $\\mathrm{AF}$、$\\mathrm{BE}$ のなす角" },
  { l: ["BD", "CG"], m: "\\mathrm{BD} \\perp \\mathrm{CG}", ans: 90, how: "$\\mathrm{CG}$ は平面 $\\mathrm{ABCD}$ に垂直なので、その平面上の直線 $\\mathrm{BD}$ とも垂直" },
  { l: ["BG", "DE"], m: "\\mathrm{BG} \\perp \\mathrm{CF}", ans: 90, how: "$\\mathrm{DE} \\parallel \\mathrm{CF}$ なので、なす角は正方形 $\\mathrm{BCGF}$ の対角線 $\\mathrm{BG}$、$\\mathrm{CF}$ のなす角" },
];

// 面の種類から辺・頂点の数を求める凸多面体
const EULER = {
  cubocta: (n) => ({ faces: [[3, 8], [4, 6]] }),
  icosidodeca: (n) => ({ faces: [[3, 20], [5, 12]] }),
  antiprism: (n) => ({ faces: [[3, 2 * n], [n, 2]], n }),
  bipyramid: (n) => ({ faces: [[3, 2 * n]], n }),
};
const faceName = (p, kind) => (kind === "bipyramid" ? "合同な二等辺三角形" : p === 3 ? "正三角形" : p === 4 ? "正方形" : p === 5 ? "正五角形" : `正${["", "", "", "", "", "", "六", "七", "八"][p]}角形`);

// 立方体の切り口
const SECTIONS = {
  equi: { pts: ["B", "D", "E"], name: "正三角形", area: [[1, 2], 3] },
  rect: { pts: ["A", "C", "G"], name: "長方形", area: [[1, 1], 2] },
  hex: { pts: ["mAB", "mBC", "mGH"], name: "正六角形", area: [[3, 4], 3] },
  iso: { pts: ["B", "D", "mAE"], name: "二等辺三角形", area: [[1, 4], 6] },
  trap: { pts: ["E", "G", "mAB"], name: "等脚台形", area: [[9, 8], 1] },
  rhombus: { pts: ["A", "G", "mBF"], name: "ひし形", area: [[1, 2], 6] },
};
const ptName = (p) => (p.startsWith("m") ? `辺 $${M(p.slice(1))}$ の中点` : `頂点 $${M(p)}$`);

const solidTheme = {
  id: "mA-1-set-solid",
  unitId: "mA-1",
  name: "空間図形（多面体）",
  description: "正多面体、ねじれの位置、2直線のなす角、オイラーの多面体定理、頂点を切り落とした立体、面の中心を結んだ立体、立方体の切り口、証明まで",
  build(r) {
    const keys = Object.keys(REG);
    const reg = r.pick(keys);
    const ln = r.pick(Object.keys(LINES));
    let a1, a2;
    do { a1 = r.int(0, ANGLES.length - 1); a2 = r.int(0, ANGLES.length - 1); } while (a1 === a2 || ANGLES[a1].ans === ANGLES[a2].ans);
    const ek = r.pick(Object.keys(EULER)), en = ek === "antiprism" ? r.int(4, 8) : ek === "bipyramid" ? r.int(4, 9) : 0;
    const tr = r.pick(keys);
    const du = r.pick(["cube", "octa", "tetra"]), da = r.int(2, 12);
    const sec = r.pick(Object.keys(SECTIONS)), sa = r.int(2, 12);
    const hx = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 24, 30]);
    const pf = { v: r.pick(["five", "euler"]) };
    return { reg, ln, ang: [a1, a2], eu: { k: ek, n: en }, tr, du, da, sec, sa, hx, pf };
  },
  intro: () => "次の問いに答えよ。",
  items: [
    {
      id: "regular", name: "正多面体の頂点と辺の数", b: 37,
      make({ reg }) {
        const { name, F, p, q } = REG[reg], E = (p * F) / 2, V = (p * F) / q;
        return {
          question: `${name}は、どの面も合同な${POLY[p]}で、どの頂点にも ${q} 個の面が集まっている。${name}の辺の数と頂点の数を求めよ。`,
          answer: `辺の数 $${E}$、頂点の数 $${V}$`,
          steps: [
            { text: `面は ${F} 個で、1つの面に辺が ${p} 本ある。1本の辺は2つの面に共有されるので`, math: `\\text{辺の数} = \\frac{${p} \\times ${F}}{2} = ⟦${E}⟧` },
            { text: `1つの面に頂点が ${p} 個ある。1つの頂点には ${q} 個の面が集まるので`, math: `\\text{頂点の数} = \\frac{${p} \\times ${F}}{${q}} = ⟦${V}⟧` },
            { text: "確かめ：オイラーの多面体定理 $v - e + f = 2$ に代入すると", math: `${V} - ${E} + ${F} = 2` },
          ],
          mistake: {
            claim: `頂点の数を、面の数 × ${p} としたもの`,
            wrong: `頂点の数 $${p * F}$`,
            point: `1つの頂点は ${q} 個の面に共有されるので、$${p} \\times ${F}$ を ${q} で割る。頂点の数は $${V}$。`,
          },
          check: { type: "polyCount", solid: reg, V, E, F },
        };
      },
    },
    {
      id: "skew", name: "ねじれの位置にある辺", b: 41,
      make({ ln }) {
        const L = LINES[ln], np = L.par.length, nm = L.meet.length;
        const list = (a) => a.map((s) => `$${M(s)}$`).join("、");
        return {
          question: `${L.solid} において、直線 $${M(L.line)}$ と平行な辺の数、ねじれの位置にある辺の数をそれぞれ求めよ。`,
          answer: `平行な辺 $${np}$ 本、ねじれの位置にある辺 $${L.skew}$ 本`,
          steps: [
            { text: `辺は全部で ${L.all} 本。${np ? `直線 $${M(L.line)}$ と平行な辺は ${list(L.par)}。` : `直線 $${M(L.line)}$ と平行な辺はない。`}`, math: `\\text{平行} : ⟦${np}⟧ \\text{ 本}` },
            { text: `直線 $${M(L.line)}$ と交わる辺（延長して交わるものも含む）は ${list(L.meet)}。`, math: `\\text{交わる} : ${nm} \\text{ 本}` },
            { text: `${L.how}残りがねじれの位置にある辺なので`, math: `${L.all} - 1 - ${np} - ${nm} = ⟦${L.skew}⟧ \\text{ 本}` },
          ],
          ...(ln === "prism6-AB"
            ? { mistake: {
                claim: "底面の辺 CD、EF もねじれの位置にあると数えたもの",
                wrong: `ねじれの位置にある辺 $${L.skew + 2}$ 本`,
                point: `$${M("CD")}$、$${M("EF")}$ は直線 $${M("AB")}$ と同じ底面上にあり、延長すると交わる。同じ平面上の平行でない2直線はねじれの位置ではないので、$${L.skew}$ 本。`,
              } }
            : { why: {
                question: `同じ平面上にある2直線が、ねじれの位置にならないのはなぜか。`,
                answer: "同じ平面上の2直線は、平行でなければ必ず1点で交わる。ねじれの位置は「平行でなく、交わらない」関係なので、同じ平面上にはない。",
                rubric: [
                  { pts: 5, text: "同じ平面上の2直線は、平行か交わるかのどちらかであることを述べている" },
                  { pts: 5, text: "ねじれの位置の意味（平行でなく交わらない）と結びつけている" },
                ],
              } }),
          check: { type: "skewCount", key: ln, par: np, skew: L.skew },
        };
      },
    },
    {
      id: "line-angle", name: "2直線のなす角", b: 45,
      make({ ang }) {
        const [x, y] = ang.map((i) => ANGLES[i]), mth = (z) => (z.ans === 90 ? `${z.m} \\quad\\text{より}\\quad ⟦${deg(90)}⟧` : `${z.m} = ⟦${deg(z.ans)}⟧`);
        return {
          question: `立方体 $${M("ABCD")}\\text{-}${M("EFGH")}$ において、次の2直線のなす角を求めよ。（ア）$${M(x.l[0])}$ と $${M(x.l[1])}$　（イ）$${M(y.l[0])}$ と $${M(y.l[1])}$`,
          answer: `（ア）$${deg(x.ans)}$　（イ）$${deg(y.ans)}$`,
          steps: [
            { text: `2直線のなす角は、一方を平行移動して交わらせたときの角。（ア）${x.how}なので`, math: mth(x) },
            { text: `（イ）${y.how}なので`, math: mth(y) },
          ],
          check: { type: "cubeAngle", pairs: [x.l, y.l], ans: [x.ans, y.ans] },
        };
      },
    },
    {
      id: "euler", name: "オイラーの多面体定理", b: 48,
      make({ eu }) {
        const { k, n } = eu, { faces } = EULER[k](n);
        const F = faces.reduce((s, [, c]) => s + c, 0), sum = faces.reduce((s, [p, c]) => s + p * c, 0), E = sum / 2, V = 2 - F + E;
        const desc = faces.map(([p, c]) => `${faceName(p, k)} ${c} 面`).join("と");
        return {
          question: `${desc}でできた凸多面体がある。この多面体の辺の数と頂点の数を求めよ。`,
          answer: `辺の数 $${E}$、頂点の数 $${V}$`,
          steps: [
            { text: `面の数は ${F}。どの辺も2つの面に共有されるので、面の辺の数の合計を2で割る。`, math: `\\text{辺の数} = \\frac{${faces.map(([p, c]) => `${p} \\times ${c}`).join(" + ")}}{2} = ⟦${E}⟧` },
            { text: "オイラーの多面体定理 $v - e + f = 2$ より", math: `v = 2 + e - f = 2 + ${E} - ${F} = ⟦${V}⟧` },
          ],
          mistake: {
            claim: "面の辺の数の合計を、2で割らずに辺の数としたもの",
            wrong: `辺の数 $${sum}$`,
            point: `どの辺も2つの面で数えられているので、合計 $${sum}$ を2で割る。辺の数は $${E}$。`,
          },
          check: { type: "polyCount", solid: k, n, V, E, F, faces },
        };
      },
    },
    {
      id: "truncate", name: "頂点を切り落とした立体", b: 51,
      make({ tr }) {
        const { name, F, p, q } = REG[tr], E = (p * F) / 2, V = (p * F) / q;
        const V2 = 2 * E, E2 = E + V * q, F2 = F + V;
        return {
          question: `${name}の各頂点のまわりを、その頂点を端とする辺の3等分点のうち頂点に近い方の点をすべて通る平面で切り落とす。できる立体の面の数、辺の数、頂点の数を求めよ。`,
          answer: `面の数 $${F2}$、辺の数 $${E2}$、頂点の数 $${V2}$`,
          steps: [
            { text: `${name}の面は ${F}、辺は ${E}、頂点は ${V}。1つの頂点を切り落とすと、そこに${POLY[q]}の面が1つでき、もとの面は${2 * p}角形になる。`, math: `\\text{面の数} = ${F} + ${V} = ⟦${F2}⟧` },
            { text: `もとの辺 ${E} 本は短くなって残り、切り口の${POLY[q]}の辺が1つの頂点につき ${q} 本増える。`, math: `\\text{辺の数} = ${E} + ${q} \\times ${V} = ⟦${E2}⟧` },
            { text: "もとの1本の辺の上に新しい頂点が2つずつできるので", math: `\\text{頂点の数} = 2 \\times ${E} = ⟦${V2}⟧` },
            { text: "確かめ：オイラーの多面体定理より", math: `${V2} - ${E2} + ${F2} = 2` },
          ],
          check: { type: "polyCount", solid: `trunc-${tr}`, V: V2, E: E2, F: F2 },
        };
      },
    },
    {
      id: "dual", name: "面の中心を結んだ立体", b: 54,
      make({ du, da }) {
        const a = da;
        const D = {
          cube: { from: "立方体", to: "正八面体", n: 8, edge: surd(new Q(a, 2), 2),
            how: `隣り合う2つの面の中心を結ぶ線分は、辺の中点をはさむ直角二等辺三角形の斜辺で、等しい2辺は $\\frac{${a}}{2}$`, math: `\\sqrt{2} \\times \\frac{${a}}{2} = ⟦${surd(new Q(a, 2), 2)}⟧` },
          octa: { from: "正八面体", to: "立方体", n: 6, edge: surd(new Q(a, 3), 2),
            how: `隣り合う2つの面（正三角形）の中心は、共通の辺の中点から $\\frac{1}{3}$ の位置にある。2つの面の、共通の辺の対頂点どうしの距離は $${a}\\sqrt{2}$（正方形の対角線）なので、相似比 $1 : 3$ を使うと`, math: `\\frac{1}{3} \\times ${a}\\sqrt{2} = ⟦${surd(new Q(a, 3), 2)}⟧` },
          tetra: { from: "正四面体", to: "正四面体", n: 4, edge: dec(new Q(a, 3)),
            how: `2つの面の中心は、共通の辺の中点から中線の $\\frac{1}{3}$ の位置にあるので、2つの中心を結ぶ線分は、共通の辺の対頂点どうしを結ぶ辺（長さ $${a}$）と平行で、長さはその $\\frac{1}{3}$`, math: `\\frac{1}{3} \\times ${a} = ⟦${dec(new Q(a, 3))}⟧` },
        }[du];
        return {
          question: `1辺の長さが $${a}$ の${D.from}の、隣り合う面の中心どうしを結んでできる立体について、その立体の名前と1辺の長さを求めよ。`,
          answer: `${D.to}、1辺の長さ $${D.edge}$`,
          steps: [
            { text: `${D.from}の面は ${D.n} 個なので、新しい立体の頂点は ${D.n} 個。どの面の中心も合同な位置にあるので、できるのは${D.to === "正四面体" ? "頂点が4個の正多面体" : D.to === "正八面体" ? "頂点が6個の正多面体" : "頂点が8個の正多面体"}で、${du === "tetra" ? D.to : `⟦${D.to}⟧`}。` },
            { text: `${D.how}。`, math: D.math },
          ],
          ...(du === "cube"
            ? { mistake: { claim: "面の中心どうしの距離を、立方体の1辺の半分としたもの", wrong: `1辺の長さ $${dec(new Q(a, 2))}$`, point: `2つの中心は辺をはさんで直角に折れた位置にあるので、$\\frac{${a}}{2}$ の $\\sqrt{2}$ 倍で $${D.edge}$。` } }
            : {}),
          check: { type: "dualSolid", solid: du, a, name: D.to, edge: D.edge },
        };
      },
    },
    {
      id: "section", name: "立方体の切り口", b: 57,
      make({ sec, sa }) {
        const S = SECTIONS[sec], a = sa, [[an, ad], am] = S.area, area = surd(new Q(an * a * a, ad), am);
        const sq2 = (k) => surd(new Q(k * a, 1), 2);
        const body = {
          equi: [
            { text: `$${M("BD")}$、$${M("DE")}$、$${M("EB")}$ はどれも正方形の対角線で、長さは $${sq2(1)}$。切り口は⟦正三角形⟧ $${M("BDE")}$。`, math: `\\frac{\\sqrt{3}}{4} \\times (${sq2(1)})^2 = ⟦${area}⟧` },
          ],
          rect: [
            { text: `$${M("AE")} \\parallel ${M("CG")}$ なので、平面は頂点 $${M("E")}$ も通る。切り口は四角形 $${M("ACGE")}$ で、$${M("CG")}$ は面 $${M("ABCD")}$ に垂直なので⟦長方形⟧。`, math: `${M("AC")} \\times ${M("CG")} = ${sq2(1)} \\times ${a} = ⟦${area}⟧` },
          ],
          hex: [
            { text: `平面は辺 $${M("CG")}$、$${M("HE")}$、$${M("EA")}$ の中点も通る。6つの中点は、立方体の中心からの距離がすべて等しく、同一平面上にある。中心もこの平面にあるため、6点は同じ円周上にある。切り口の6辺はどれも、となり合う辺の中点を結ぶ線分で、長さは $${surd(new Q(a, 2), 2)}$。同じ円の等しい6本の弦で囲まれるので、切り口は⟦正六角形⟧。`, math: `6 \\times \\frac{\\sqrt{3}}{4} \\times \\left(${surd(new Q(a, 2), 2)}\\right)^2 = ⟦${area}⟧` },
          ],
          iso: [
            { text: `辺 $${M("AE")}$ の中点を $${M("M")}$ とする。$${M("BM")} = ${M("DM")} = \\sqrt{${a}^2 + \\left(\\frac{${a}}{2}\\right)^2}$、$${M("BD")} = ${sq2(1)}$ なので⟦二等辺三角形⟧。$${M("BD")}$ の中点を $${M("O")}$ とすると`, math: `${M("MO")} = \\sqrt{${M("MB")}^2 - ${M("BO")}^2} = ${surd(new Q(a, 2), 3)}` },
            { text: "面積は", math: `\\frac{1}{2} \\times ${sq2(1)} \\times ${surd(new Q(a, 2), 3)} = ⟦${area}⟧` },
          ],
          trap: [
            { text: `辺 $${M("AB")}$ の中点を $${M("P")}$ とする。$${M("EG")} \\parallel ${M("AC")}$ なので、平面は $${M("AC")}$ に平行な $${M("PQ")}$（$${M("Q")}$ は辺 $${M("BC")}$ の中点）を通る。$${M("EP")} = ${M("GQ")}$ なので、切り口は⟦等脚台形⟧ $${M("PQGE")}$。`, math: `${M("PQ")} = ${surd(new Q(a, 2), 2)},\\quad ${M("EG")} = ${sq2(1)},\\quad ${M("EP")} = ${surd(new Q(a, 2), 5)}` },
            { text: "高さは", math: `\\sqrt{${M("EP")}^2 - \\left(\\frac{${M("EG")} - ${M("PQ")}}{2}\\right)^2} = ${surd(new Q(3 * a, 4), 2)}` },
            { text: "面積は", math: `\\frac{1}{2} \\times \\left(${surd(new Q(a, 2), 2)} + ${sq2(1)}\\right) \\times ${surd(new Q(3 * a, 4), 2)} = ⟦${area}⟧` },
          ],
          rhombus: [
            { text: `辺 $${M("BF")}$ の中点を $${M("M")}$ とすると、平面は辺 $${M("DH")}$ の中点 $${M("N")}$ も通る。$${M("AM")} = ${M("MG")} = ${M("GN")} = ${M("NA")} = ${surd(new Q(a, 2), 5)}$ なので、切り口は⟦ひし形⟧ $${M("AMGN")}$。対角線は`, math: `${M("AG")} = ${surd(new Q(a, 1), 3)},\\quad ${M("MN")} = ${sq2(1)}` },
            { text: "面積は", math: `\\frac{1}{2} \\times ${surd(new Q(a, 1), 3)} \\times ${sq2(1)} = ⟦${area}⟧` },
          ],
        }[sec];
        return {
          question: `1辺の長さが $${a}$ の立方体 $${M("ABCD")}\\text{-}${M("EFGH")}$（$${M("AE")}$、$${M("BF")}$、$${M("CG")}$、$${M("DH")}$ は側面の辺）を、${S.pts.map(ptName).join("、")}を通る平面で切る。切り口の図形の名前と面積を求めよ。`,
          answer: `${S.name}、面積 $${area}$`,
          steps: body,
          ...(sec === "rhombus"
            ? { mistake: { claim: "4辺が等しいので正方形と考えたもの", wrong: `正方形、面積 $${surd(new Q(5 * a * a, 4), 1)}$`, point: `対角線 $${M("AG")} = ${surd(new Q(a, 1), 3)}$、$${M("MN")} = ${sq2(1)}$ の長さが違うので正方形ではない。ひし形で面積は $${area}$。` } }
            : {}),
          check: { type: "cubeSection", a, pts: S.pts, name: S.name, area },
        };
      },
    },
    {
      id: "fullerene", name: "五角形と六角形でできた多面体", b: 60,
      make({ hx }) {
        const h = hx, t6 = h ? ` + ${6 * h}` : "", th = h ? ` + ${h}` : "", x = 12, F = x + h, E = (5 * x + 6 * h) / 2, V = (5 * x + 6 * h) / 3;
        return {
          question: `正五角形と正六角形だけでできた凸多面体があり、どの頂点にもちょうど3つの面が集まっている。正六角形の面が ${h} 個のとき、正五角形の面の数、辺の数、頂点の数を求めよ。`,
          answer: `正五角形 $${x}$ 面、辺の数 $${E}$、頂点の数 $${V}$`,
          steps: [
            { text: "正五角形の面を $x$ 個とする。どの辺も2つの面に共有され、どの頂点も3つの面に共有されるので", math: `e = \\frac{5x${t6}}{2},\\quad v = \\frac{5x${t6}}{3},\\quad f = x${th}` },
            { text: "オイラーの多面体定理 $v - e + f = 2$ に代入して、両辺を 6 倍すると", math: `2(5x${t6}) - 3(5x${t6}) + 6(x${th}) = 12` },
            { text: "$x$ の項を整理すると $x = 12$（六角形の数によらない）。", math: `x = ⟦${x}⟧,\\quad e = \\frac{60${t6}}{2} = ⟦${E}⟧,\\quad v = \\frac{60${t6}}{3} = ⟦${V}⟧` },
          ],
          why: {
            question: "正六角形の面が何個でも、正五角形の面の数が変わらないのはなぜか。",
            answer: "オイラーの多面体定理の式で、六角形の数 $h$ の項が $2 \\cdot 6h - 3 \\cdot 6h + 6h = 0$ と打ち消し合い、五角形の数だけが残るから。",
            rubric: [
              { pts: 5, text: "オイラーの多面体定理に、辺・頂点の数を代入している" },
              { pts: 5, text: "六角形の数の項が打ち消し合うことを示している" },
            ],
          },
          check: { type: "fullerene", h, x, V, E },
        };
      },
    },
    {
      id: "solid-proof", name: "多面体の性質の証明", b: 65,
      make({ pf }) {
        if (pf.v === "five") return {
          kind: "proof",
          question: "正多面体は、正四面体・正六面体・正八面体・正十二面体・正二十面体の5種類しかないことを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "正多面体の面を正 $p$ 角形、1つの頂点に集まる面の数を $q$ とする（$p \\geqq 3$、$q \\geqq 3$）。1つの頂点に集まる角の和は $360^\\circ$ より小さいので", math: `q \\times \\frac{180^\\circ \\times (p - 2)}{p} < 360^\\circ` },
            { text: "両辺を整理すると", math: `q(p - 2) < 2p \\quad\\text{すなわち}\\quad (p - 2)(q - 2) < ⟦4⟧` },
            { text: "$p - 2 \\geqq 1$、$q - 2 \\geqq 1$ の整数で積が 4 より小さいのは $(p - 2, q - 2) = (1, 1), (1, 2), (1, 3), (2, 1), (3, 1)$ なので", math: `(p, q) = (3, 3),\\ (3, 4),\\ (3, 5),\\ (4, 3),\\ (5, 3)` },
            { text: "これらはそれぞれ正四面体・正八面体・正二十面体・正六面体・正十二面体にあたる。よって5種類しかない。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "1つの頂点に集まる角の和が 360° より小さいことを使っている" },
            { pts: 4, text: "(p − 2)(q − 2) < 4 の形に整理している" },
            { pts: 3, text: "整数の組をすべて挙げ、5種類に対応させている" },
          ],
          check: { type: "solidProof", v: "five" },
        };
        return {
          kind: "proof",
          question: "すべての面が正三角形で、どの頂点にもちょうど5つの面が集まる凸多面体の面の数は 20 であることを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "面の数を $f$、辺の数を $e$、頂点の数を $v$ とする。どの面も辺が3本で、どの辺も2つの面に共有されるので", math: "e = \\frac{3f}{2}" },
            { text: "どの面も頂点が3個で、どの頂点も5つの面に共有されるので", math: "v = \\frac{3f}{5}" },
            { text: "オイラーの多面体定理 $v - e + f = 2$ に代入すると", math: "\\frac{3f}{5} - \\frac{3f}{2} + f = 2 \\quad\\text{より}\\quad \\frac{f}{10} = 2" },
            { text: "よって $f = 20$ である。（証明終）", math: "f = ⟦20⟧" },
          ],
          rubric: [
            { pts: 3, text: "辺の数を面の数で表している" },
            { pts: 3, text: "頂点の数を面の数で表している" },
            { pts: 4, text: "オイラーの多面体定理に代入して f = 20 を導いている" },
          ],
          check: { type: "solidProof", v: "euler" },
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
