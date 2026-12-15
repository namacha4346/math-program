// 数学Ⅰ 図形と計量（m1-2）大問テーマ：測量の文章題
// 見上げる角で高さ、見下ろす角で距離、2地点からの観測、川幅、ドローン（両側から）、2そうの船、空間の測量、公式の証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { Q } from "../lib/frac.js";
import { sqrtParts, R, special, deg } from "./m1-2-trig.js";

// 2つの c√m の和・差（m が同じならまとめる）
function pm(X, Y, sign) {
  if (X.m === Y.m) return new R(sign > 0 ? X.c.add(Y.c) : X.c.sub(Y.c), X.m).tex();
  return `${X.tex()} ${sign > 0 ? "+" : "-"} ${Y.tex()}`;
}
// d tanθ（θ = 30°, 45°, 60°）
const tanMul = (d, t) => (t === 30 ? new R(new Q(d, 3), 3) : t === 45 ? new R(d) : new R(d, 3));
// H ÷ tanθ（= H × 1/tanθ）
const cotMul = (H, t) => (t === 30 ? new R(H, 3) : t === 45 ? new R(H) : new R(new Q(H, 3), 3));
const cotTex = (t) => (t === 30 ? "\\sqrt{3}" : t === 45 ? "1" : "\\frac{1}{\\sqrt{3}}");

// 空欄の候補 ⟦x⟧ のうち、x（3文字以上）が解説のほかの場所にも出ているものは空欄にしない（答えが見えてしまうため）
function safeBlanks(steps) {
  const all = steps.map((s) => `${s.text} ${s.math || ""}`).join(" ");
  const fix = (str) => str && str.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => {
    if (x.length < 3) return whole;
    const rest = all.replace(whole, "");
    return rest.includes(x) ? x : whole;
  });
  return steps.map((s) => ({ ...s, text: fix(s.text), ...(s.math ? { math: fix(s.math) } : {}) }));
}

// 設問に与えた長さと一致する値は、計算の空欄にしない。
const blankLength = (value, given) => value === String(given) ? value : `⟦${value}⟧`;

// 場面
const TALL = [["木", "木"], ["電柱", "電柱"], ["時計台", "時計台"], ["旗ざお", "旗ざお"], ["鉄塔", "鉄塔"], ["給水塔", "給水塔"]];
const HIGH = [["灯台", "灯台の頂上"], ["がけ", "がけの上"], ["展望台", "展望台"], ["ビル", "ビルの屋上"]];
const BOAT = ["船", "ボート", "ブイ"];
const FLY = ["ドローン", "気球", "たこ"];
const WATER = ["川", "池", "谷"];

// 2地点（同じ側）：A から α、B から β（α < β）。高さ H = AB · tanα tanβ / (tanβ − tanα)
const SAME = {
  "30,60": (a) => ({ H: new R(new Q(a, 2), 3).tex(), BH: new R(new Q(a, 2)).tex() }),
  "30,45": (a) => ({ H: pm(new R(new Q(a, 2), 3), new R(new Q(a, 2)), 1), BH: pm(new R(new Q(a, 2), 3), new R(new Q(a, 2)), 1) }),
  "45,60": (a) => ({ H: pm(new R(new Q(3 * a, 2)), new R(new Q(a, 2), 3), 1), BH: pm(new R(new Q(a, 2), 3), new R(new Q(a, 2)), 1) }),
};
// 両側から：H = a / (1/tanα + 1/tanβ)
const OPP = {
  "30,30": (a) => new R(new Q(a, 6), 3).tex(),
  "30,45": (a) => pm(new R(new Q(a, 2), 3), new R(new Q(a, 2)), -1),
  "30,60": (a) => new R(new Q(a, 4), 3).tex(),
  "45,45": (a) => new R(new Q(a, 2)).tex(),
  "45,60": (a) => pm(new R(new Q(3 * a, 2)), new R(new Q(a, 2), 3), -1),
  "60,60": (a) => new R(new Q(a, 2), 3).tex(),
};
// 川幅：∠CAB = α、∠CBA = β、AB = a。AC = a sinβ / sinγ、幅 w = AC sinα（[α, β, AC の係数 c√m, w の係数 c√m]）
const RIVER = [
  [30, 30, [new Q(1, 3), 3], [new Q(1, 6), 3]],
  [30, 60, [new Q(1, 2), 3], [new Q(1, 4), 3]],
  [60, 30, [new Q(1, 2), 1], [new Q(1, 4), 3]],
  [45, 45, [new Q(1, 2), 2], [new Q(1, 2), 1]],
  [30, 90, [new Q(2, 3), 3], [new Q(1, 3), 3]],
  [60, 90, [new Q(2), 1], [new Q(1), 3]],
  [45, 90, [new Q(1), 2], [new Q(1), 1]],
  [30, 120, [new Q(1), 3], [new Q(1, 2), 3]],
  [60, 60, [new Q(1), 1], [new Q(1, 2), 3]],
];
const mulR = ([c, m], a) => new R(c.mul(Q.of(a)), m);

const surveyTheme = {
  id: "m1-2-set-survey",
  unitId: "m1-2",
  name: "測量の文章題",
  description: "見上げる角（仰角）・見下ろす角（俯角）で高さや距離を求める。2地点からの観測、川幅、両側からの観測、空間の測量、公式の証明まで",
  build(r) {
    const pair = (keys) => r.pick(keys).split(",").map(Number);
    const rv = r.pick(RIVER);
    return {
      elev: { obj: r.pick(TALL)[0], d: 3 * r.int(2, 8), t: r.pick([30, 45, 60]), e: r.pick([new Q(3, 2), new Q(8, 5), new Q(2)]) },
      dep: { place: r.pick(HIGH), boat: r.pick(BOAT), H: 10 * r.int(2, 9), t: r.pick([30, 60]) },
      same: { obj: r.pick(TALL)[0], a: 2 * r.int(5, 25), ab: pair(Object.keys(SAME)) },
      river: { w: r.pick(WATER), a: 10 * r.int(2, 12), rv },
      opp: { fly: r.pick(FLY), a: 2 * r.int(5, 30), ab: pair(Object.keys(OPP)) },
      ships: { place: r.pick(HIGH), boat: r.pick(BOAT), H: 10 * r.int(2, 12), ab: pair(["30,60", "30,45", "45,60"]) },
      space: { obj: r.pick(TALL)[0], a: 10 * r.int(1, 10), al: r.pick([30, 45, 60]), be: r.pick([30, 45, 60]) },
    };
  },
  intro: () => "地面は水平な平面とし、建物や木は地面に垂直に立っているものとする。目の高さは、問題に書かれていないときは考えない。次の問いに答えよ。",
  items: [
    {
      id: "elev-height", name: "見上げる角で高さ", b: 37,
      make({ elev: { obj, d, t, e } }) {
        const X = tanMul(d, t), H = pm(X, new R(e), 1), eTex = e.tex(), eDec = (e.n / e.d).toString();
        return {
          question: `${obj}の根もとから水平に ${d} m 離れた地点に立ち、${obj}の先端を見上げたところ、見上げる角（仰角）は $${deg(t)}$ であった。目の高さが ${eDec} m のとき、${obj}の高さを求めよ。`,
          answer: `$${H}$ m`,
          steps: [
            { text: `目の位置を通る水平線と${obj}の交わる点を考えると、目の位置・その点・${obj}の先端で、直角三角形ができる。` },
            { text: `水平な辺が ${d} m、角が $${deg(t)}$ なので、目の高さより上の部分は $${d} \\tan ${deg(t)}$ で、$\\tan ${deg(t)} = ${special(t, "tan")}$ より`, math: `${d} \\times ${special(t, "tan")} = ${blankLength(X.tex(), d)}` },
            { text: `目の高さ $${eTex}$ m を足して、高さは $⟦${H}⟧$ m。` },
          ],
          mistake: {
            claim: `高さは $${d} \\tan ${deg(t)}$ で求まるので、目の高さはいらない`,
            wrong: `$${X.tex()}$ m`,
            point: `$${d} \\tan ${deg(t)}$ は「目の高さより上の部分」の長さ。地面からの高さにするには目の高さ ${eDec} m を足す必要がある。`,
          },
          check: { type: "survey", mode: "elev", d, t, e: e.n / e.d, want: { H } },
        };
      },
    },
    {
      id: "depression", name: "見下ろす角で距離", b: 41,
      make({ dep: { place: [pl, top], boat, H, t } }) {
        const D = cotMul(H, t), W = tanMul(H, t);
        return {
          question: `高さ ${H} m の${pl}がある。${top}から海上の${boat}を見下ろしたところ、見下ろす角（俯角）は $${deg(t)}$ であった。${pl}の真下の地点から${boat}までの距離を求めよ。`,
          answer: `$${D.tex()}$ m`,
          steps: [
            { text: `見下ろす角は、水平線から下へ測った角。水平線と海面は平行なので、${boat}から${top}を見上げる角も $${deg(t)}$（錯角）。` },
            { text: `${pl}の真下の地点を H、${boat}の位置を P とすると、直角三角形の高さが ${H} m、角 P が $${deg(t)}$ なので`, math: `\\mathrm{HP} = \\frac{${H}}{\\tan ${deg(t)}} = ${H} \\times ${cotTex(t)} = ⟦${D.tex()}⟧` },
          ],
          mistake: {
            claim: `距離は高さに $\\tan ${deg(t)}$ をかけたもの`,
            wrong: `$${W.tex()}$ m`,
            point: `$\\tan$ は「（向かいの辺）÷（となりの辺）」。角 P から見て高さ ${H} m は向かいの辺、求める距離はとなりの辺なので、高さを $\\tan ${deg(t)}$ で割る。`,
          },
          check: { type: "survey", mode: "depress", H, t, want: { d: D.tex() } },
        };
      },
    },
    {
      id: "two-points", name: "2地点から見上げて高さ", b: 47,
      make({ same: { obj, a, ab: [al, be] } }) {
        const { H, BH } = SAME[`${al},${be}`](a);
        const W = tanMul(a, be).tex();
        return {
          question: `${obj}に向かってまっすぐ進む道がある。地点 A から${obj}の先端を見上げる角は $${deg(al)}$、A から${obj}の方へ ${a} m 進んだ地点 B から見上げる角は $${deg(be)}$ であった。${obj}の根もとを H とし、B は A と根もと H の間にあるものとする。${obj}の高さを求めよ。`,
          answer: `$${H}$ m`,
          steps: [
            { text: `${obj}の根もとを H、高さを $h$ m とする。直角三角形 BHT（T は先端）で $\\mathrm{BH} = \\frac{h}{\\tan ${deg(be)}}$、直角三角形 AHT で $\\mathrm{AH} = \\frac{h}{\\tan ${deg(al)}}$。` },
            { text: `$\\mathrm{AH} - \\mathrm{BH} = \\mathrm{AB} = ${a}$ なので`, math: `${cotTex(al)} \\, h - ${cotTex(be)} \\, h = ${a}` },
            { text: "これを解くと", math: `h = ⟦${H}⟧` },
            { text: `（このとき B から根もとまでの距離は $\\mathrm{BH} = ⟦${BH}⟧$ m）` },
          ],
          mistake: {
            claim: `B から${obj}までが ${a} m だと考えて、$h = ${a} \\tan ${deg(be)}$`,
            wrong: `$${W}$ m`,
            point: `${a} m は A と B の間の距離で、B から根もとまでの距離ではない。AH と BH をそれぞれ $h$ で表し、その差が ${a} m になることから式を立てる。`,
          },
          check: { type: "survey", mode: "same", a, al, be, want: { H, BH } },
        };
      },
    },
    {
      id: "river", name: "向こう岸までの距離（川幅）", b: 50,
      make({ river: { w, a, rv: [al, be, ac, wc] } }) {
        const ga = 180 - al - be, AC = mulR(ac, a), Wd = mulR(wc, a);
        const sb = be === 90 ? "1" : special(be, "sin"), sg = ga === 90 ? "1" : special(ga, "sin"), sa = special(al, "sin");
        return {
          question: `${w}の向こう岸の地点 C までの距離を測るため、手前の岸に ${a} m 離れた2地点 A、B をとったところ、$\\angle \\mathrm{CAB} = ${deg(al)}$、$\\angle \\mathrm{CBA} = ${deg(be)}$ であった。2地点 A、C の間の距離と、C から直線 AB までの距離を求めよ。`,
          answer: `$\\mathrm{AC} = ${AC.tex()}$ m、C から直線 AB までの距離は $${Wd.tex()}$ m`,
          steps: [
            { text: `△ABC で $\\angle \\mathrm{ACB} = 180^\\circ - ${deg(al)} - ${deg(be)} = ⟦${deg(ga)}⟧$。` },
            { text: "正弦定理より $\\frac{\\mathrm{AC}}{\\sin B} = \\frac{\\mathrm{AB}}{\\sin C}$ なので", math: `\\mathrm{AC} = \\frac{${a} \\sin ${deg(be)}}{\\sin ${deg(ga)}} = \\frac{${a} \\times ${sb}}{${sg}} = ${blankLength(AC.tex(), a)}` },
            { text: `C から直線 AB に下ろした垂線の長さは、直角三角形で $\\mathrm{AC} \\sin ${deg(al)}$ なので`, math: `\\mathrm{AC} \\times ${sa} = ${blankLength(Wd.tex(), a)}` },
          ],
          check: { type: "survey", mode: "river", a, al, be, want: { AC: AC.tex(), w: Wd.tex() } },
        };
      },
    },
    {
      id: "drone", name: "両側から見上げて高さ", b: 54,
      make({ opp: { fly, a, ab: [al, be] } }) {
        const H = OPP[`${al},${be}`](a);
        return {
          question: `水平な地面の2地点 A、B は ${a} m 離れている。A と B の間の真上に${fly}があり、A から見上げる角は $${deg(al)}$、B から見上げる角は $${deg(be)}$ であった。${fly}の地面からの高さを求めよ。`,
          answer: `$${H}$ m`,
          steps: [
            { text: `${fly}の位置を P、P の真下の地点を H、高さを $h$ m とする。H は線分 AB 上にある。` },
            { text: `直角三角形 AHP、BHP で $\\mathrm{AH} = \\frac{h}{\\tan ${deg(al)}} = ${cotTex(al)} \\, h$、$\\mathrm{BH} = \\frac{h}{\\tan ${deg(be)}} = ${cotTex(be)} \\, h$。` },
            { text: `$\\mathrm{AH} + \\mathrm{BH} = ${a}$ なので`, math: `\\left(${cotTex(al)} + ${cotTex(be)}\\right) h = ${a}` },
            { text: "これを解いて（分母を有理化して）", math: `h = ⟦${H}⟧` },
          ],
          check: { type: "survey", mode: "opp", a, al, be, want: { H } },
        };
      },
    },
    {
      id: "two-ships", name: "2つのものの間の距離（見下ろす角）", b: 56,
      make({ ships: { place: [pl, top], boat, H, ab: [al, be] } }) {
        const P = cotMul(H, al), Qd = cotMul(H, be), PQ = pm(P, Qd, -1);
        return {
          question: `高さ ${H} m の${pl}がある。${top}から、同じ向きの一直線上にある2つの${boat} P、Q を見下ろしたところ、見下ろす角は P が $${deg(al)}$、Q が $${deg(be)}$ であった。P と Q の間の距離を求めよ。ただし、P、Q と${pl}の真下の地点は一直線上にあるものとする。`,
          answer: `$${PQ}$ m`,
          steps: [
            { text: `${pl}の真下の地点を H とする。見下ろす角と、${boat}から見上げる角は錯角で等しいので、P から見上げる角は $${deg(al)}$、Q から見上げる角は $${deg(be)}$。` },
            { text: "直角三角形で", math: `\\mathrm{HP} = \\frac{${H}}{\\tan ${deg(al)}} = ${blankLength(P.tex(), H)}, \\quad \\mathrm{HQ} = \\frac{${H}}{\\tan ${deg(be)}} = ${blankLength(Qd.tex(), H)}` },
            { text: "見下ろす角が小さい P のほうが遠いので", math: `\\mathrm{PQ} = \\mathrm{HP} - \\mathrm{HQ} = ⟦${PQ}⟧` },
          ],
          why: {
            useAnswerAsSteps: true,
            question: `${top}から海面上の地点 P を見下ろす角が $${deg(al)}$ のとき、P から${top}を見上げる角も $${deg(al)}$ になるのはなぜか。説明せよ。`,
            answer: `見下ろす角は${top}を通る水平線から測った角で、見上げる角は海面（水平）から測った角である。2本の水平線は平行なので、${top}と P を結ぶ直線と2本の水平線がつくる角は錯角になり、等しい。`,
            rubric: [
              { pts: 4, text: "見下ろす角・見上げる角がそれぞれ水平線から測った角であることを述べている" },
              { pts: 6, text: "2本の水平線が平行で、錯角が等しいことを使っている" },
            ],
          },
          check: { type: "survey", mode: "ships", H, al, be, want: { PQ } },
        };
      },
    },
    {
      id: "space-height", name: "空間の測量（直角に見る2地点）", b: 60,
      make({ space: { obj, a, al, be } }) {
        // h² (cot²α + cot²β) = a²
        const c2 = (t) => (t === 30 ? new Q(3) : t === 45 ? new Q(1) : new Q(1, 3));
        const K = c2(al).add(c2(be));
        const { k, m } = sqrtParts(K.n * K.d);
        const h = new R(new Q(a * k, K.n), m), h2 = new Q(a * a).div(K);
        return {
          question: `${obj}の根もとを H とする。地面の2地点 A、B は $\\angle \\mathrm{AHB} = 90^\\circ$、$\\mathrm{AB} = ${a}$ m を満たし、A から${obj}の先端を見上げる角は $${deg(al)}$、B から見上げる角は $${deg(be)}$ であった。${obj}の高さを求めよ。`,
          answer: `$${h.tex()}$ m`,
          steps: [
            { text: `高さを $h$ m とすると、直角三角形 AHT、BHT（T は先端）で $\\mathrm{AH} = ${cotTex(al)} \\, h$、$\\mathrm{BH} = ${cotTex(be)} \\, h$。` },
            { text: "△AHB は H が直角の直角三角形なので、三平方の定理より", math: `\\mathrm{AH}^2 + \\mathrm{BH}^2 = \\mathrm{AB}^2 \\quad\\text{すなわち}\\quad ⟦${K.tex()}⟧ h^2 = ${a * a}` },
            { text: "よって", math: `h^2 = ⟦${h2.tex()}⟧` },
            { text: `$h > 0$ より $h = ⟦${h.tex()}⟧$。` },
          ],
          check: { type: "survey", mode: "space", a, al, be, want: { h: h.tex() } },
        };
      },
    },
    {
      id: "formula-proof", name: "2地点から測る公式の証明", b: 64,
      make() {
        return {
          kind: "proof",
          numericVariation: false,
          question: "塔に向かってまっすぐ進む道の地点 A から塔の先端を見上げる角が $\\alpha$、A から塔の方へ $a$ 進んだ地点 B から見上げる角が $\\beta$ であった（$0^\\circ < \\alpha < \\beta < 90^\\circ$）。塔の根もとを H とし、B は A と根もと H の間にあるものとする。塔の高さ $h$ が $h = \\frac{a \\tan\\alpha \\tan\\beta}{\\tan\\beta - \\tan\\alpha}$ で表されることを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "塔の根もとを H、先端を T とする。直角三角形 AHT、BHT で", math: "\\mathrm{AH} = \\frac{h}{\\tan\\alpha}, \\quad \\mathrm{BH} = ⟦\\frac{h}{\\tan\\beta}⟧" },
            { text: "B は A と H の間にあるので $\\mathrm{AH} - \\mathrm{BH} = a$。よって", math: "h \\left(\\frac{1}{\\tan\\alpha} - \\frac{1}{\\tan\\beta}\\right) = a" },
            { text: "両辺に $\\tan\\alpha \\tan\\beta$ をかけると", math: "h(\\tan\\beta - \\tan\\alpha) = a \\tan\\alpha \\tan\\beta" },
            { text: "$0^\\circ < \\alpha < \\beta < 90^\\circ$ では、角が大きいほど tan の値は大きいので、かっこの中の式は正である。両辺をかっこの中の式で割ると、示す式が得られる。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "AH、BH を $h$ と tan で表している" },
            { pts: 3, text: "$\\mathrm{AH} - \\mathrm{BH} = a$ を使って式を立てている" },
            { pts: 4, text: "$\\tan\\beta - \\tan\\alpha > 0$ を確かめて $h$ について解いている" },
          ],
          check: { type: "surveyFormula", f: (a, al, be) => (a * Math.tan(al) * Math.tan(be)) / (Math.tan(be) - Math.tan(al)) },
        };
      },
    },
  ],
};

// steps の空欄候補を整える
for (const it of surveyTheme.items) {
  const make = it.make;
  it.make = (ctx) => { const p = make(ctx); return { ...p, steps: safeBlanks(p.steps) }; };
}

export default [surveyTheme];
