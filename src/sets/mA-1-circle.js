// 数学A 図形の性質（mA-1）大問テーマ：円の性質
// 円周角と中心角、円に内接する四角形、接線と弦のつくる角、接線の長さ、方べきの定理（2つの弦・割線と接線）、
// 2つの円の位置関係と共通接線の本数、共通接線の長さ、証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { Q } from "../lib/frac.js";
import { safeBlanks } from "./mA-2-perm.js";

const M = (s) => `\\mathrm{${s}}`;
const T = (s) => `\\triangle \\mathrm{${s}}`;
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
// k√rad を簡単にした TeX（k は整数）
function root(k, rad) {
  let m = rad;
  for (let f = 2; f * f <= m; f++) while (m % (f * f) === 0) { m /= f * f; k *= f; }
  if (m === 1) return String(k);
  return `${k === 1 ? "" : k}\\sqrt{${m}}`;
}

// 2つの円の位置関係（半径 r1 > r2、中心間の距離 d）
const REL = {
  out: { name: "互いに外部にある", n: 4 },
  ext: { name: "外接する", n: 3 },
  cross: { name: "2点で交わる", n: 2 },
  int: { name: "内接する", n: 1 },
  in: { name: "一方が他方の内部にある", n: 0 },
};

const circleTheme = {
  id: "mA-1-set-circle",
  unitId: "mA-1",
  name: "円の性質",
  description: "円周角と中心角、円に内接する四角形、接線と弦のつくる角、接線の長さ、方べきの定理、2つの円の位置関係、共通接線の長さ、証明まで",
  build(r) {
    // ① ∠OBC = t、A は優弧上か劣弧上
    const ins = { t: r.int(15, 70), major: r.next() < 0.6 };
    // ② 内接四角形の ∠A、∠B
    let qa, qb;
    do { qa = r.int(50, 130); qb = r.int(50, 130); } while (qa === qb || qa === 90 || qb === 90);
    // ③ 接弦定理：∠BAT = θ、∠ABC = φ
    let th, ph;
    do { th = r.int(30, 80); ph = r.int(30, 100); } while (th + ph > 160 || th === ph);
    // ④ 接線の長さ：半径 r、OP = d
    const tr = r.int(2, 8), td = tr + r.int(1, 9);
    // ⑤ 2つの弦：PA = a、PB = b、PC = c
    let ca, cb, cc;
    do { ca = r.int(2, 12); cb = r.int(2, 12); cc = r.int(2, 12); } while (cc === ca || cc === cb);
    // ⑥ 割線と接線：PA = a、AB = m、PC = c（c² < a(a + m)）
    let sa, sm, sc;
    do { sa = r.int(2, 9); sm = r.int(2, 12); sc = r.int(2, 12); } while (sc === sa || sa * (sa + sm) / sc - sc < 1);
    // ⑦ 2つの円の位置関係
    const rel = r.pick(Object.keys(REL));
    let r1, r2, dd;
    for (;;) {
      r1 = r.int(3, 12); r2 = r.int(1, r1 - 1);
      const lo = r1 - r2, hi = r1 + r2;
      if (rel === "out") dd = r.int(hi + 1, hi + 8);
      else if (rel === "ext") dd = hi;
      else if (rel === "cross") { if (hi - lo < 2) continue; dd = r.int(lo + 1, hi - 1); }
      else if (rel === "int") dd = lo;
      else { if (lo < 2) continue; dd = r.int(1, lo - 1); }
      break;
    }
    // ⑧ 共通接線：離れている2円
    const R1 = r.int(3, 10), R2 = r.int(1, R1 - 1), D8 = R1 + R2 + r.int(1, 10);
    const pf = { v: r.pick(["chords", "tangentChord"]) };
    return { ins, qa, qb, th, ph, tr, td, ch: [ca, cb, cc], sec: [sa, sm, sc], two: { rel, r1, r2, d: dd }, ct: [R1, R2, D8], pf };
  },
  intro: () => "次の問いに答えよ。",
  items: [
    {
      id: "inscribed", name: "円周角と中心角", b: 37,
      make({ ins }) {
        const { t, major } = ins, boc = 180 - 2 * t, bac = major ? 90 - t : 90 + t;
        return {
          question: `中心 $${M("O")}$ の円の周上に3点 $${M("A")}$、$${M("B")}$、$${M("C")}$ がある。$\\angle ${M("OBC")} = ${deg(t)}$ で、点 $${M("A")}$ は弧 $${M("BC")}$ のうち${major ? "長い方（中心 O の側）" : "短い方（中心 O と反対の側）"}にある。$\\angle ${M("BOC")}$、$\\angle ${M("BAC")}$ を求めよ。`,
          answer: `$\\angle ${M("BOC")} = ${deg(boc)}$、$\\angle ${M("BAC")} = ${deg(bac)}$`,
          steps: [
            { text: `$${M("OB")} = ${M("OC")}$（半径）なので $${T("OBC")}$ は二等辺三角形で、$\\angle ${M("OCB")} = ${deg(t)}$。`, math: `\\angle ${M("BOC")} = 180^\\circ - 2 \\times ${deg(t)} = ⟦${deg(boc)}⟧` },
            major
              ? { text: `$\\angle ${M("BAC")}$ は弧 $${M("BC")}$（短い方）に対する円周角で、中心角の半分なので`, math: `\\angle ${M("BAC")} = \\frac{1}{2} \\times ${deg(boc)} = ⟦${deg(bac)}⟧` }
              : { text: `$${M("A")}$ が短い方の弧にあるので、$\\angle ${M("BAC")}$ は長い方の弧 $${M("BC")}$ に対する円周角。その中心角は $360^\\circ - ${deg(boc)} = ${deg(360 - boc)}$ なので`, math: `\\angle ${M("BAC")} = \\frac{1}{2} \\times ${deg(360 - boc)} = ⟦${deg(bac)}⟧` },
          ],
          mistake: major
            ? {
                claim: "円周角を中心角と同じ大きさとしたもの",
                wrong: `$\\angle ${M("BAC")} = ${deg(boc)}$`,
                point: `円周角は、同じ弧に対する中心角の半分。$\\angle ${M("BAC")} = ${deg(bac)}$ が正しい。`,
              }
            : {
                claim: `$${M("A")}$ の位置を考えずに、$\\angle ${M("BOC")}$ の半分としたもの`,
                wrong: `$\\angle ${M("BAC")} = ${deg(boc / 2)}$`,
                point: `$${M("A")}$ が短い方の弧にあるときは、長い方の弧に対する円周角になる。$180^\\circ - ${deg(boc / 2)} = ${deg(bac)}$ が正しい。`,
              },
          check: { type: "inscribedAngle", t, major, boc, bac },
        };
      },
    },
    {
      id: "cyclic", name: "円に内接する四角形", b: 41,
      make({ qa, qb }) {
        const c = 180 - qa, d = 180 - qb;
        return {
          question: `円に内接する四角形 $${M("ABCD")}$ において、$\\angle ${M("BAD")} = ${deg(qa)}$、$\\angle ${M("ABC")} = ${deg(qb)}$ である。辺 $${M("BC")}$ の $${M("C")}$ の側の延長上に点 $${M("E")}$ をとるとき、$\\angle ${M("BCD")}$、$\\angle ${M("ADC")}$、$\\angle ${M("DCE")}$ を求めよ。`,
          answer: `$\\angle ${M("BCD")} = ${deg(c)}$、$\\angle ${M("ADC")} = ${deg(d)}$、$\\angle ${M("DCE")} = ${deg(qa)}$`,
          steps: [
            { text: "円に内接する四角形の向かい合う角の和は $180^\\circ$ なので", math: `\\angle ${M("BCD")} = 180^\\circ - ${deg(qa)} = ⟦${deg(c)}⟧,\\quad \\angle ${M("ADC")} = 180^\\circ - ${deg(qb)} = ⟦${deg(d)}⟧` },
            { text: `$\\angle ${M("DCE")}$ は $\\angle ${M("C")}$ の外角なので、向かい合う角 $\\angle ${M("A")}$ に等しい。`, math: `\\angle ${M("DCE")} = 180^\\circ - ${deg(c)} = ⟦${deg(qa)}⟧` },
          ],
          mistake: {
            claim: `$\\angle ${M("DCE")}$ を、となりの角 $\\angle ${M("B")}$ と等しいとしたもの`,
            wrong: `$\\angle ${M("DCE")} = ${deg(qb)}$`,
            point: `内接四角形の外角は、となりではなく向かい合う内角に等しい。$\\angle ${M("DCE")} = \\angle ${M("BAD")} = ${deg(qa)}$ が正しい。`,
          },
          check: { type: "cyclicAngle", A: qa, B: qb, ans: [c, d, qa] },
        };
      },
    },
    {
      id: "tangent-chord", name: "接線と弦のつくる角", b: 45,
      make({ th, ph }) {
        const a = 180 - th - ph;
        return {
          question: `円に内接する $${T("ABC")}$ があり、点 $${M("A")}$ における円の接線上に、直線 $${M("AB")}$ について点 $${M("C")}$ と反対の側に点 $${M("T")}$ をとる。$\\angle ${M("BAT")} = ${deg(th)}$、$\\angle ${M("ABC")} = ${deg(ph)}$ のとき、$\\angle ${M("ACB")}$、$\\angle ${M("BAC")}$ を求めよ。`,
          answer: `$\\angle ${M("ACB")} = ${deg(th)}$、$\\angle ${M("BAC")} = ${deg(a)}$`,
          steps: [
            { text: `接線と弦 $${M("AB")}$ のつくる角は、その角の内部にある弧 $${M("AB")}$ に対する円周角に等しい（接弦定理）。`, math: `\\angle ${M("ACB")} = \\angle ${M("BAT")} = ⟦${deg(th)}⟧` },
            { text: `$${T("ABC")}$ の内角の和から`, math: `\\angle ${M("BAC")} = 180^\\circ - ${deg(ph)} - ${deg(th)} = ⟦${deg(a)}⟧` },
          ],
          mistake: {
            claim: `$\\angle ${M("ACB")}$ を $\\angle ${M("BAT")}$ の補角としたもの`,
            wrong: `$\\angle ${M("ACB")} = ${deg(180 - th)}$`,
            point: `$\\angle ${M("BAT")}$ は弦 $${M("AB")}$ と接線の角なので、等しいのは弧 $${M("AB")}$ に対する円周角 $\\angle ${M("ACB")}$。$\\angle ${M("ACB")} = ${deg(th)}$ が正しい。`,
          },
          check: { type: "tangentChord", T: th, B: ph, ans: [th, a] },
        };
      },
    },
    {
      id: "tangent-len", name: "接線の長さ", b: 48,
      make({ tr, td }) {
        const rad = td * td - tr * tr, pa = root(1, rad), s = root(tr, rad);
        return {
          question: `中心 $${M("O")}$、半径 $${tr}$ の円がある。$${M("OP")} = ${td}$ である点 $${M("P")}$ からこの円に2本の接線を引き、接点を $${M("A")}$、$${M("B")}$ とする。線分 $${M("PA")}$ の長さと、四角形 $${M("PAOB")}$ の面積を求めよ。`,
          answer: `$${M("PA")} = ${pa}$、面積 $${s}$`,
          steps: [
            { text: `接線は接点を通る半径に垂直なので、$\\angle ${M("OAP")} = 90^\\circ$。三平方の定理より`, math: `${M("PA")} = \\sqrt{${td}^2 - ${tr}^2} = ${pa === `\\sqrt{${rad}}` ? "" : `\\sqrt{${rad}} = `}⟦${pa}⟧` },
            { text: `四角形 $${M("PAOB")}$ は、合同な直角三角形 $${T("OAP")}$、$${T("OBP")}$ を合わせたものなので`, math: `2 \\times \\frac{1}{2} \\times ${tr} \\times ${pa} = ⟦${s}⟧` },
          ],
          mistake: {
            claim: `$${M("PA")}$ を $${M("OP")}$ と半径の差としたもの`,
            wrong: `$${M("PA")} = ${td - tr}$`,
            point: `$${M("P")}$、$${M("A")}$、$${M("O")}$ は一直線上にない。直角三角形 $${M("OAP")}$ で三平方の定理を使い、$${M("PA")} = ${pa}$。`,
          },
          check: { type: "tangentLength", r: tr, d: td, pa, s },
        };
      },
    },
    {
      id: "power-chords", name: "方べきの定理（2つの弦）", b: 51,
      make({ ch }) {
        const [a, b, c] = ch, pd = new Q(a * b, c), cd = pd.add(c);
        return {
          question: `円の2つの弦 $${M("AB")}$、$${M("CD")}$ が円の内部の点 $${M("P")}$ で交わっている。$${M("PA")} = ${a}$、$${M("PB")} = ${b}$、$${M("PC")} = ${c}$ のとき、$${M("PD")}$ と弦 $${M("CD")}$ の長さを求めよ。`,
          answer: `$${M("PD")} = ${dec(pd)}$、$${M("CD")} = ${dec(cd)}$`,
          steps: [
            { text: "方べきの定理より", math: `${M("PA")} \\cdot ${M("PB")} = ${M("PC")} \\cdot ${M("PD")}` },
            { text: "値を代入すると", math: `${a} \\times ${b} = ${c} \\times ${M("PD")},\\quad ${M("PD")} = ⟦${dec(pd)}⟧` },
            { text: `$${M("P")}$ は弦 $${M("CD")}$ 上にあるので`, math: `${M("CD")} = ${c} + ${M("PD")} = ⟦${dec(cd)}⟧` },
          ],
          mistake: {
            claim: `$${M("PA")} : ${M("PB")} = ${M("PC")} : ${M("PD")}$ としたもの`,
            wrong: `$${M("PD")} = ${dec(new Q(b * c, a))}$`,
            point: `等しいのは積 $${M("PA")} \\cdot ${M("PB")} = ${M("PC")} \\cdot ${M("PD")}$。比で書くなら $${M("PA")} : ${M("PC")} = ${M("PD")} : ${M("PB")}$ で、$${M("PD")} = ${dec(pd)}$。`,
          },
          check: { type: "powerChords", a, b, c, pd: dec(pd), cd: dec(cd) },
        };
      },
    },
    {
      id: "power-secant", name: "方べきの定理（割線と接線）", b: 54,
      make({ sec }) {
        const [a, m, c] = sec, pw = a * (a + m), pt = root(1, pw), pd = new Q(pw, c), cd = pd.sub(c);
        return {
          question: `円の外の点 $${M("P")}$ から引いた直線が円と2点 $${M("A")}$、$${M("B")}$（$${M("PA")} < ${M("PB")}$）で交わり、$${M("PA")} = ${a}$、$${M("AB")} = ${m}$ である。$${M("P")}$ から引いた接線の接点を $${M("T")}$ とする。また、$${M("P")}$ を通る別の直線が円と2点 $${M("C")}$、$${M("D")}$（$${M("PC")} < ${M("PD")}$）で交わり、$${M("PC")} = ${c}$ である。$${M("PT")}$ と $${M("CD")}$ の長さを求めよ。`,
          answer: `$${M("PT")} = ${pt}$、$${M("CD")} = ${dec(cd)}$`,
          steps: [
            { text: `方べきの定理より $${M("PT")}^2 = ${M("PA")} \\cdot ${M("PB")}$。$${M("PB")} = ${a} + ${m} = ${a + m}$ なので`, math: `${M("PT")}^2 = ${a} \\times ${a + m} = ${pw},\\quad ${M("PT")} = ⟦${pt}⟧` },
            { text: `同じく $${M("PC")} \\cdot ${M("PD")} = ${M("PA")} \\cdot ${M("PB")}$ なので`, math: `${c} \\times ${M("PD")} = ${pw},\\quad ${M("PD")} = ${dec(pd)}` },
            { text: "よって", math: `${M("CD")} = ${M("PD")} - ${M("PC")} = ${dec(pd)} - ${c} = ⟦${dec(cd)}⟧` },
          ],
          mistake: {
            claim: `$${M("PT")}^2 = ${M("PA")} \\cdot ${M("AB")}$ としたもの`,
            wrong: `$${M("PT")} = ${root(1, a * m)}$`,
            point: `方べきの定理は $${M("P")}$ からの長さどうしの積。$${M("AB")}$ ではなく $${M("PB")} = ${a + m}$ を使い、$${M("PT")} = ${pt}$。`,
          },
          check: { type: "powerSecant", a, m, c, pt, cd: dec(cd) },
        };
      },
    },
    {
      id: "two-circles", name: "2つの円の位置関係", b: 57,
      make({ two }) {
        const { rel, r1, r2, d } = two, R = REL[rel], sum = r1 + r2, dif = r1 - r2;
        const cmp = rel === "out" ? `${d} > ${sum}` : rel === "ext" ? `${d} = ${sum}` : rel === "cross" ? `${dif} < ${d} < ${sum}` : rel === "int" ? `${d} = ${dif}` : `${d} < ${dif}`;
        return {
          question: `半径 $${r1}$ の円 $${M("O")}$ と半径 $${r2}$ の円 $${M("O'")}$ があり、中心間の距離は $${M("OO'")} = ${d}$ である。2つの円の位置関係を答え、共通接線は何本あるかを求めよ。`,
          answer: `${R.name}。共通接線は $${R.n}$ 本`,
          steps: [
            { text: "半径の和と差を求める。", math: `r + r' = ${r1} + ${r2} = ${sum},\\quad r - r' = ${r1} - ${r2} = ${dif}` },
            { text: `中心間の距離 $d = ${d}$ と比べると $${cmp}$ なので、2つの円は${R.name}。` },
            { text: "円が離れている場合の4本を基準に、接する場合は重なる接線、交わる場合は引けなくなる内側の接線を考えると、共通接線は", math: `⟦${R.n}⟧ \\text{ 本}` },
          ],
          check: { type: "twoCircles", r1, r2, d, rel: R.name, n: R.n },
        };
      },
    },
    {
      id: "common-tangent", name: "共通接線の長さ", b: 60,
      make({ ct }) {
        const [r1, r2, d] = ct, ex = root(1, d * d - (r1 - r2) ** 2), inn = root(1, d * d - (r1 + r2) ** 2);
        return {
          question: `半径 $${r1}$ の円 $${M("O")}$ と半径 $${r2}$ の円 $${M("O'")}$ があり、$${M("OO'")} = ${d}$ である。共通外接線が2つの円に接する点を $${M("A")}$、$${M("B")}$、共通内接線が2つの円に接する点を $${M("C")}$、$${M("D")}$ とするとき、$${M("AB")}$、$${M("CD")}$ の長さを求めよ。`,
          answer: `$${M("AB")} = ${ex}$、$${M("CD")} = ${inn}$`,
          steps: [
            { text: `$${M("O'")}$ から $${M("OA")}$ に垂線 $${M("O'H")}$ を引くと、四角形 $${M("AHO'B")}$ は長方形で $${M("OH")} = ${r1} - ${r2} = ${r1 - r2}$。$${T("OHO'")}$ で三平方の定理より`, math: `${M("AB")} = ${M("HO'")} = \\sqrt{${d}^2 - ${r1 - r2}^2} = ⟦${ex}⟧` },
            { text: `共通内接線では、$${M("O'")}$ から直線 $${M("OC")}$ に垂線 $${M("O'K")}$ を引くと $${M("OK")} = ${r1} + ${r2} = ${r1 + r2}$ なので`, math: `${M("CD")} = ${M("KO'")} = \\sqrt{${d}^2 - ${r1 + r2}^2} = ⟦${inn}⟧` },
          ],
          mistake: {
            claim: `共通外接線の長さで、半径の和 $${r1 + r2}$ を使ったもの`,
            wrong: `$${M("AB")} = ${inn}$`,
            point: `共通外接線では2つの半径が同じ側にあるので、$${M("OH")}$ は半径の差 $${r1 - r2}$。$${M("AB")} = ${ex}$ が正しい。`,
          },
          check: { type: "commonTangent", r1, r2, d, ex, inn },
        };
      },
    },
    {
      id: "circle-proof", name: "円の性質の証明", b: 65,
      make({ pf }) {
        if (pf.v === "chords") return {
          kind: "proof",
          question: `円の2つの弦 $${M("AB")}$、$${M("CD")}$ が円の内部の点 $${M("P")}$ で交わるとき、$${M("PA")} \\cdot ${M("PB")} = ${M("PC")} \\cdot ${M("PD")}$ が成り立つことを証明せよ（方べきの定理）。`,
          answer: "（証明は解説を参照）",
          steps: [
            { text: `$${T("PAC")}$ と $${T("PDB")}$ において、弧 $${M("BC")}$ に対する円周角は等しいので`, math: `\\angle ${M("PAC")} = ⟦\\angle ${M("PDB")}⟧` },
            { text: "対頂角は等しいので", math: `\\angle ${M("APC")} = \\angle ${M("DPB")}` },
            { text: "2組の角がそれぞれ等しいので", math: `${T("PAC")} \\sim ${T("PDB")}` },
            { text: "対応する辺の比は等しいので", math: `${M("PA")} : ${M("PD")} = ${M("PC")} : ${M("PB")} \\quad\\text{より}\\quad ${M("PA")} \\cdot ${M("PB")} = ${M("PC")} \\cdot ${M("PD")}` },
            { text: "よって成り立つ。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "円周角が等しいことを使って、1組の角が等しいことを示している" },
            { pts: 3, text: "対頂角を使い、相似を正しく示している" },
            { pts: 4, text: "相似な三角形の辺の比から積の形を導いている" },
          ],
          check: { type: "circleProof", v: "chords" },
        };
        return {
          kind: "proof",
          question: `円に内接する $${T("ABC")}$ において、点 $${M("A")}$ における接線上に、直線 $${M("AB")}$ について点 $${M("C")}$ と反対の側に点 $${M("T")}$ をとる。$\\angle ${M("ACB")}$ が鋭角のとき、$\\angle ${M("BAT")} = \\angle ${M("ACB")}$ が成り立つことを証明せよ（接弦定理）。`,
          answer: "（証明は解説を参照）",
          steps: [
            { text: `円の中心を $${M("O")}$ とし、直径 $${M("AA'")}$ を引く。接線は接点を通る半径に垂直なので`, math: `\\angle ${M("A'AT")} = 90^\\circ` },
            { text: `$${M("AA'")}$ は直径なので、半円の弧に対する円周角より`, math: `\\angle ${M("ABA'")} = 90^\\circ` },
            { text: `$${T("ABA'")}$ の内角の和と、$\\angle ${M("BAT")} = 90^\\circ - \\angle ${M("BAA'")}$ から`, math: `\\angle ${M("BAT")} = 90^\\circ - \\angle ${M("BAA'")} = ⟦\\angle ${M("AA'B")}⟧` },
            { text: "弧 $\\mathrm{AB}$ に対する円周角は等しいので", math: `\\angle ${M("AA'B")} = \\angle ${M("ACB")}` },
            { text: "よって $\\angle \\mathrm{BAT} = \\angle \\mathrm{ACB}$ が成り立つ。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "直径 AA' を引き、接線と半径が垂直であることを使っている" },
            { pts: 3, text: "直径に対する円周角が 90° であることを使っている" },
            { pts: 4, text: "円周角の定理で ∠AA'B = ∠ACB を示し、結論を導いている" },
          ],
          check: { type: "circleProof", v: "tangentChord" },
        };
      },
    },
  ],
};

for (const it of circleTheme.items) {
  const make = it.make;
  it.make = (ctx) => { const p = make(ctx); return { ...p, steps: safeBlanks(p.steps) }; };
}

export default [circleTheme];
