// 数学A 図形の性質（mA-1）大問テーマ：三角形の性質
// 角の二等分線と比（内角・外角）、三角形の五心と角（内心・外心・垂心）、重心と中線、内接円の接点までの長さ、
// チェバの定理、メネラウスの定理、面積比、証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { Q } from "../lib/frac.js";
import { safeBlanks } from "./mA-2-perm.js";

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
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
// (num/den)√rad を簡単にした TeX
function rootFrac(num, den, rad) {
  let k = 1, m = rad;
  for (let f = 2; f * f <= m; f++) while (m % (f * f) === 0) { m /= f * f; k *= f; }
  const q = new Q(num * k, den);
  if (m === 1) return dec(q);
  const a = Math.abs(q.n), body = `${a === 1 ? "" : a}\\sqrt{${m}}`;
  return (q.n < 0 ? "-" : "") + (q.d === 1 ? body : `\\frac{${body}}{${q.d}}`);
}
const ratio = (x, y) => { const g = gcd(x, y); return [x / g, y / g]; };
const tri = (a, b, c) => a + b > c && b + c > a && c + a > b;
// 三角形の3辺（a = BC, b = CA, c = AB）
function sides(r, ok) {
  for (;;) {
    const a = r.int(4, 12), b = r.int(3, 11), c = r.int(3, 11);
    if (tri(a, b, c) && b !== c && ok(a, b, c)) return { a, b, c };
  }
}

const triTheme = {
  id: "mA-1-set-triangle",
  unitId: "mA-1",
  name: "三角形の性質",
  description: "角の二等分線と比（内角・外角）、内心・外心・垂心と角、重心と中線、内接円の接点までの長さ、チェバの定理、メネラウスの定理、面積比、証明まで",
  build(r) {
    const s1 = sides(r, () => true);
    // ② 鋭角三角形の角（A は偶数）
    const A2 = r.pick([40, 44, 48, 50, 52, 56, 60, 64, 68, 70, 72, 76, 80]);
    const B2 = r.int(91 - A2, 89);
    const s3 = sides(r, (a, b, c) => Math.abs(b - c) >= 1);
    // ④ 中線：2b² + 2c² − a² が平方数でないもの・平方数のものを混ぜる
    const s4 = sides(r, () => true);
    const s5 = sides(r, () => true);
    // ⑥⑦⑧ 比（BD:DC = p:q、CE:EA = u:v）
    const rr = () => { let p, q; do { p = r.int(1, 5); q = r.int(1, 5); } while (p === q || gcd(p, q) !== 1); return [p, q]; };
    let cv;
    do cv = { bd: rr(), ce: rr() }; while (cv.ce[1] * cv.bd[1] === cv.bd[0] * cv.ce[0]);
    const mn = { bd: rr(), ce: rr() };
    const ar = { bd: rr(), ce: rr() };
    const pf = { v: r.pick(["bisector", "ceva"]) };
    return { s1, A2, B2, s3, s4, s5, cv, mn, ar, pf };
  },
  intro: () => "次の問いに答えよ。",
  items: [
    {
      id: "bisector", name: "角の二等分線と比", b: 38,
      make({ s1 }) {
        const { a, b, c } = s1, bd = new Q(a * c, b + c), dc = new Q(a * b, b + c);
        return {
          question: `$${T("ABC")}$ において、$${M("AB")} = ${c}$、$${M("BC")} = ${a}$、$${M("CA")} = ${b}$ とする。$\\angle ${M("A")}$ の二等分線と辺 $${M("BC")}$ の交点を $${M("D")}$ とするとき、線分 $${M("BD")}$、$${M("DC")}$ の長さを求めよ。`,
          answer: `$${M("BD")} = ${dec(bd)}$、$${M("DC")} = ${dec(dc)}$`,
          steps: [
            { text: "角の二等分線は、向かい合う辺を、角をはさむ2辺の比に分ける。", math: `${M("BD")} : ${M("DC")} = ${M("AB")} : ${M("AC")} = ⟦${c}⟧ : ⟦${b}⟧` },
            { text: `$${M("BC")} = ${a}$ を $${c} : ${b}$ に分けるので`, math: `${M("BD")} = ${a} \\times \\frac{${c}}{${b + c}} = ⟦${dec(bd)}⟧,\\quad ${M("DC")} = ${a} \\times \\frac{${b}}{${b + c}} = ⟦${dec(dc)}⟧` },
          ],
          mistake: {
            claim: `比を逆にして $${M("BD")} : ${M("DC")} = ${M("AC")} : ${M("AB")}$ としたもの`,
            wrong: `$${M("BD")} = ${dec(dc)}$`,
            point: `$${M("BD")}$ は頂点 $${M("B")}$ 側なので、$${M("B")}$ 側の辺 $${M("AB")} = ${c}$ に対応する。$${M("BD")} = ${dec(bd)}$ が正しい。`,
          },
          check: { type: "bisector", s: [a, b, c], bd: dec(bd), dc: dec(dc) },
        };
      },
    },
    {
      id: "centers", name: "内心・外心・垂心と角", b: 42,
      make({ A2, B2 }) {
        const C2 = 180 - A2 - B2, I = 90 + A2 / 2, O = 2 * A2, H = 180 - A2;
        return {
          question: `$${T("ABC")}$ は $\\angle ${M("A")} = ${deg(A2)}$、$\\angle ${M("B")} = ${deg(B2)}$ の鋭角三角形である。内心を $${M("I")}$、外心を $${M("O")}$、垂心を $${M("H")}$ とするとき、$\\angle ${M("BIC")}$、$\\angle ${M("BOC")}$、$\\angle ${M("BHC")}$ を求めよ。`,
          answer: `$\\angle ${M("BIC")} = ${deg(I)}$、$\\angle ${M("BOC")} = ${deg(O)}$、$\\angle ${M("BHC")} = ${deg(H)}$`,
          steps: [
            { text: `$\\angle ${M("C")} = 180^\\circ - ${deg(A2)} - ${deg(B2)} = ${deg(C2)}$。内心は角の二等分線の交点なので、$${T("IBC")}$ で`, math: `\\angle ${M("BIC")} = 180^\\circ - \\frac{${B2}^\\circ + ${C2}^\\circ}{2} = ⟦${deg(I)}⟧` },
            { text: `外心 $${M("O")}$ は外接円の中心。$\\angle ${M("BOC")}$ は弧 $${M("BC")}$ に対する中心角で、円周角 $\\angle ${M("A")}$ の2倍なので`, math: `\\angle ${M("BOC")} = 2 \\times ${deg(A2)} = ⟦${deg(O)}⟧` },
            { text: `垂心 $${M("H")}$ は垂線の交点。$${M("B")}$、$${M("C")}$ からの垂線の足を $${M("E")}$、$${M("F")}$ とすると、四角形 $${M("AFHE")}$ は $\\angle ${M("E")} = \\angle ${M("F")} = 90^\\circ$ なので`, math: `\\angle ${M("BHC")} = \\angle ${M("EHF")} = 360^\\circ - 90^\\circ - 90^\\circ - ${deg(A2)} = ⟦${deg(H)}⟧` },
          ],
          mistake: {
            claim: `$\\angle ${M("BOC")}$ を円周角と同じ $${deg(A2)}$ としたもの`,
            wrong: `$\\angle ${M("BOC")} = ${deg(A2)}$`,
            point: `$\\angle ${M("BOC")}$ は中心角なので、同じ弧に対する円周角 $\\angle ${M("A")}$ の2倍で $${deg(O)}$。`,
          },
          check: { type: "centerAngle", A: A2, B: B2, ans: [I, O, H] },
        };
      },
    },
    {
      id: "ext-bisector", name: "外角の二等分線と比", b: 45,
      make({ s3 }) {
        const { a, b, c } = s3, d = Math.abs(c - b), be = new Q(a * c, d), ce = new Q(a * b, d), near = c > b ? "C" : "B";
        return {
          question: `$${T("ABC")}$ において、$${M("AB")} = ${c}$、$${M("BC")} = ${a}$、$${M("CA")} = ${b}$ とする。$\\angle ${M("A")}$ の外角の二等分線と直線 $${M("BC")}$ の交点を $${M("E")}$ とするとき、線分 $${M("BE")}$ の長さを求めよ。`,
          answer: `$${M("BE")} = ${dec(be)}$`,
          steps: [
            { text: "外角の二等分線は、向かい合う辺を、角をはさむ2辺の比に外分する。", math: `${M("BE")} : ${M("EC")} = ${M("AB")} : ${M("AC")} = ${c} : ${b}` },
            { text: c > b ? `$${c} > ${b}$ なので、$${M("E")}$ は辺 $${M("BC")}$ の $${M("C")}$ の側の延長上にあり、$${M("BE")} - ${M("EC")} = ${M("BC")}$。比の差 $${c} - ${b} = ${d}$ が $${M("BC")} = ${a}$ にあたるので` : `$${c} < ${b}$ なので、$${M("E")}$ は辺 $${M("BC")}$ の $${M("B")}$ の側の延長上にあり、$${M("EC")} - ${M("BE")} = ${M("BC")}$。比の差 $${b} - ${c} = ${d}$ が $${M("BC")} = ${a}$ にあたるので`, math: `${M("BE")} = ${a} \\times \\frac{${c}}{${d}} = ⟦${dec(be)}⟧` },
            { text: "EC も同じように求めると", math: `${M("EC")} = ${a} \\times \\frac{${b}}{${d}} = ${dec(ce)}` },
          ],
          mistake: {
            claim: "内角の二等分線と同じように、辺の長さの和で割ったもの",
            wrong: `$${M("BE")} = ${dec(new Q(a * c, b + c))}$`,
            point: `外分なので、$${M("BC")}$ は $${M("BE")}$ と $${M("EC")}$ の差になる。比の差 $${d}$ で割って $${dec(be)}$ が正しい。`,
          },
          check: { type: "extBisector", s: [a, b, c], be: dec(be) },
        };
      },
    },
    {
      id: "median", name: "重心と中線の長さ", b: 48,
      make({ s4 }) {
        const { a, b, c } = s4, rad = 2 * b * b + 2 * c * c - a * a;
        const am = rootFrac(1, 2, rad), ag = rootFrac(1, 3, rad), wr = rootFrac(1, 6, rad);
        return {
          question: `$${T("ABC")}$ において、$${M("AB")} = ${c}$、$${M("BC")} = ${a}$、$${M("CA")} = ${b}$ とする。辺 $${M("BC")}$ の中点を $${M("M")}$、$${T("ABC")}$ の重心を $${M("G")}$ とするとき、$${M("AM")}$、$${M("AG")}$ の長さを求めよ。`,
          answer: `$${M("AM")} = ${am}$、$${M("AG")} = ${ag}$`,
          steps: [
            { text: `中線定理 $${M("AB")}^2 + ${M("AC")}^2 = 2(${M("AM")}^2 + ${M("BM")}^2)$ を使う。$${M("BM")} = \\frac{${a}}{2}$ なので`, math: `${c * c} + ${b * b} = 2\\left(${M("AM")}^2 + \\frac{${a * a}}{4}\\right)` },
            { text: "これを解いて", math: `${M("AM")}^2 = \\frac{${rad}}{4},\\quad ${M("AM")} = ⟦${am}⟧` },
            { text: `重心 $${M("G")}$ は中線 $${M("AM")}$ を $2 : 1$ に内分するので`, math: `${M("AG")} = \\frac{2}{3}${M("AM")} = ⟦${ag}⟧` },
          ],
          mistake: {
            claim: `重心が中線を $1 : 2$ に分けると考えて、$${M("AG")} = \\frac{1}{3}${M("AM")}$ としたもの`,
            wrong: `$${M("AG")} = ${wr}$`,
            point: `重心は中線を頂点の側から $2 : 1$ に内分する。$${M("AG")} = \\frac{2}{3}${M("AM")} = ${ag}$ が正しい。`,
          },
          check: { type: "median", s: [a, b, c], am, ag },
        };
      },
    },
    {
      id: "tangent", name: "内接円の接点までの長さ", b: 51,
      make({ s5 }) {
        const { a, b, c } = s5, bp = new Q(a + c - b, 2), cp = new Q(a + b - c, 2), aq = new Q(b + c - a, 2);
        return {
          question: `$${T("ABC")}$ において、$${M("AB")} = ${c}$、$${M("BC")} = ${a}$、$${M("CA")} = ${b}$ とする。$${T("ABC")}$ の内接円が辺 $${M("BC")}$、$${M("CA")}$、$${M("AB")}$ と接する点をそれぞれ $${M("P")}$、$${M("Q")}$、$${M("R")}$ とするとき、$${M("BP")}$、$${M("CP")}$ の長さを求めよ。`,
          answer: `$${M("BP")} = ${dec(bp)}$、$${M("CP")} = ${dec(cp)}$`,
          steps: [
            { text: "円の外の点から引いた2本の接線の長さは等しいので、$\\mathrm{AQ} = \\mathrm{AR} = x$、$\\mathrm{BP} = \\mathrm{BR} = y$、$\\mathrm{CP} = \\mathrm{CQ} = z$ とおくと", math: `y + z = ${a},\\quad z + x = ${b},\\quad x + y = ${c}` },
            { text: "3つの式を足すと", math: `x + y + z = \\frac{${a} + ${b} + ${c}}{2} = ${dec(new Q(a + b + c, 2))}` },
            { text: "それぞれの式を引いて", math: `x = ${dec(aq)},\\quad y = ⟦${dec(bp)}⟧,\\quad z = ⟦${dec(cp)}⟧` },
          ],
          mistake: {
            claim: `接点 $${M("P")}$ を辺 $${M("BC")}$ の中点と考えたもの`,
            wrong: `$${M("BP")} = ${dec(new Q(a, 2))}$`,
            point: `接点は中点とは限らない。接線の長さが等しいことを使うと $${M("BP")} = \\frac{${M("AB")} + ${M("BC")} - ${M("CA")}}{2} = ${dec(bp)}$。`,
          },
          check: { type: "tangentLen", s: [a, b, c], bp: dec(bp), cp: dec(cp) },
        };
      },
    },
    {
      id: "ceva", name: "チェバの定理", b: 54,
      make({ cv }) {
        const [p, q] = cv.bd, [u, v] = cv.ce, [x, y] = ratio(q * v, p * u), bl = `${p} : ${q}|${u} : ${v}`.includes(`${x} : ${y}`) ? `${x} : ${y}` : `⟦${x} : ${y}⟧`;
        return {
          question: `$${T("ABC")}$ の辺 $${M("BC")}$、$${M("CA")}$、$${M("AB")}$ 上にそれぞれ点 $${M("D")}$、$${M("E")}$、$${M("F")}$ があり、3直線 $${M("AD")}$、$${M("BE")}$、$${M("CF")}$ は1点で交わる。$${M("BD")} : ${M("DC")} = ${p} : ${q}$、$${M("CE")} : ${M("EA")} = ${u} : ${v}$ のとき、$${M("AF")} : ${M("FB")}$ を求めよ。`,
          answer: `$${M("AF")} : ${M("FB")} = ${x} : ${y}$`,
          steps: [
            { text: "チェバの定理より", math: `\\frac{${M("BD")}}{${M("DC")}} \\cdot \\frac{${M("CE")}}{${M("EA")}} \\cdot \\frac{${M("AF")}}{${M("FB")}} = 1` },
            { text: "値を代入すると", math: `\\frac{${p}}{${q}} \\cdot \\frac{${u}}{${v}} \\cdot \\frac{${M("AF")}}{${M("FB")}} = 1` },
            { text: "よって", math: `\\frac{${M("AF")}}{${M("FB")}} = \\frac{${q * v}}{${p * u}},\\quad ${M("AF")} : ${M("FB")} = ${bl}` },
          ],
          mistake: {
            claim: "2つの比をそのまま掛けたものを答えたもの",
            wrong: `$${M("AF")} : ${M("FB")} = ${ratio(p * u, q * v).join(" : ")}$`,
            point: `3つの比の積が 1 になるので、$\\frac{${M("AF")}}{${M("FB")}}$ は残り2つの比の積の逆数。$${x} : ${y}$ が正しい。`,
          },
          check: { type: "ceva", bd: [p, q], ce: [u, v], af: [x, y] },
        };
      },
    },
    {
      id: "menelaus", name: "メネラウスの定理", b: 57,
      make({ mn }) {
        const [p, q] = mn.bd, [u, v] = mn.ce, [x, y] = ratio((p + q) * v, p * u), bl = `${p} : ${q}|${u} : ${v}`.includes(`${x} : ${y}`) ? `${x} : ${y}` : `⟦${x} : ${y}⟧`;
        return {
          question: `$${T("ABC")}$ の辺 $${M("BC")}$ を $${p} : ${q}$ に内分する点を $${M("D")}$、辺 $${M("CA")}$ を $${u} : ${v}$ に内分する点を $${M("E")}$ とし、線分 $${M("AD")}$ と $${M("BE")}$ の交点を $${M("P")}$ とする。$${M("AP")} : ${M("PD")}$ を求めよ。`,
          answer: `$${M("AP")} : ${M("PD")} = ${x} : ${y}$`,
          steps: [
            { text: `$${T("ADC")}$ と直線 $${M("BE")}$ にメネラウスの定理を使う（直線は辺 $${M("AD")}$ と $${M("P")}$、辺 $${M("DC")}$ の延長と $${M("B")}$、辺 $${M("CA")}$ と $${M("E")}$ で交わる）。`, math: `\\frac{${M("AP")}}{${M("PD")}} \\cdot \\frac{${M("DB")}}{${M("BC")}} \\cdot \\frac{${M("CE")}}{${M("EA")}} = 1` },
            { text: `$${M("DB")} : ${M("BC")} = ${p} : ${p + q}$、$${M("CE")} : ${M("EA")} = ${u} : ${v}$ なので`, math: `\\frac{${M("AP")}}{${M("PD")}} \\cdot \\frac{${p}}{${p + q}} \\cdot \\frac{${u}}{${v}} = 1` },
            { text: "よって", math: `\\frac{${M("AP")}}{${M("PD")}} = \\frac{${(p + q) * v}}{${p * u}},\\quad ${M("AP")} : ${M("PD")} = ${bl}` },
          ],
          mistake: {
            claim: `$\\frac{${M("DB")}}{${M("BC")}}$ のところに $\\frac{${M("BD")}}{${M("DC")}}$ を使ったもの`,
            wrong: `$${M("AP")} : ${M("PD")} = ${ratio(q * v, p * u).join(" : ")}$`,
            point: `メネラウスの定理では、頂点から交点、交点から次の頂点へと順にたどる。$${T("ADC")}$ では $${M("D")} \\to ${M("B")} \\to ${M("C")}$ なので $\\frac{${M("DB")}}{${M("BC")}} = \\frac{${p}}{${p + q}}$ を使う。`,
          },
          check: { type: "menelaus", bd: [p, q], ce: [u, v], ap: [x, y] },
        };
      },
    },
    {
      id: "area-ratio", name: "交点と面積比", b: 60,
      make({ ar }) {
        const [p, q] = ar.bd, [u, v] = ar.ce, apn = (p + q) * v, pdn = p * u;  // AP : PD = apn : pdn
        const s = new Q(p, p + q).mul(new Q(pdn, apn + pdn));
        return {
          question: `$${T("ABC")}$ の辺 $${M("BC")}$ を $${p} : ${q}$ に内分する点を $${M("D")}$、辺 $${M("CA")}$ を $${u} : ${v}$ に内分する点を $${M("E")}$ とし、線分 $${M("AD")}$ と $${M("BE")}$ の交点を $${M("P")}$ とする。$${T("PBD")}$ の面積は $${T("ABC")}$ の面積の何倍か。`,
          answer: `$${s.tex()}$ 倍`,
          steps: [
            { text: `メネラウスの定理（$${T("ADC")}$ と直線 $${M("BE")}$）から`, math: `\\frac{${M("AP")}}{${M("PD")}} \\cdot \\frac{${p}}{${p + q}} \\cdot \\frac{${u}}{${v}} = 1 \\quad\\text{より}\\quad ${M("AP")} : ${M("PD")} = ${ratio(apn, pdn).join(" : ")}` },
            { text: `$${T("ABD")}$ と $${T("ABC")}$ は高さが同じで、底辺の比が $${M("BD")} : ${M("BC")} = ${p} : ${p + q}$ なので`, math: `${T("ABD")} = \\frac{${p}}{${p + q}}${T("ABC")}` },
            { text: `$${T("PBD")}$ と $${T("ABD")}$ は底辺 $${M("BD")}$ が共通で、高さの比が $${M("PD")} : ${M("AD")}$ なので`, math: `${T("PBD")} = \\frac{${ratio(pdn, apn + pdn)[0]}}{${ratio(pdn, apn + pdn)[1]}}${T("ABD")} = ⟦${s.tex()}⟧${T("ABC")}` },
          ],
          check: { type: "areaRatio", bd: [p, q], ce: [u, v], s: s.tex() },
        };
      },
    },
    {
      id: "tri-proof", name: "三角形の性質の証明", b: 65,
      make({ pf }) {
        if (pf.v === "bisector") return {
          kind: "proof",
          question: `$${T("ABC")}$ の $\\angle ${M("A")}$ の二等分線と辺 $${M("BC")}$ の交点を $${M("D")}$ とする。$${M("BD")} : ${M("DC")} = ${M("AB")} : ${M("AC")}$ が成り立つことを証明せよ。`,
          answer: "（証明は解説を参照）",
          steps: [
            { text: `点 $${M("C")}$ を通り $${M("AD")}$ に平行な直線と、直線 $${M("AB")}$ の交点を $${M("E")}$ とする。平行線の同位角・錯角より`, math: `\\angle ${M("AEC")} = \\angle ${M("BAD")},\\quad \\angle ${M("ACE")} = \\angle ${M("DAC")}` },
            { text: `$\\angle ${M("BAD")} = \\angle ${M("DAC")}$ なので $\\angle ${M("AEC")} = \\angle ${M("ACE")}$。よって $${T("ACE")}$ は二等辺三角形で`, math: `${M("AE")} = ⟦${M("AC")}⟧` },
            { text: `$${T("BEC")}$ で $${M("AD")} \\parallel ${M("EC")}$ なので、平行線と線分の比の性質より`, math: `${M("BD")} : ${M("DC")} = ${M("BA")} : ${M("AE")} = ${M("AB")} : ${M("AC")}` },
            { text: "よって成り立つ。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "AD に平行な補助線を引いている" },
            { pts: 4, text: "角が等しいことから AE = AC を示している" },
            { pts: 3, text: "平行線と線分の比から結論を導いている" },
          ],
          check: { type: "triProof", v: "bisector" },
        };
        return {
          kind: "proof",
          question: `$${T("ABC")}$ の内部の点 $${M("O")}$ と頂点 $${M("A")}$、$${M("B")}$、$${M("C")}$ を結ぶ直線が、向かい合う辺とそれぞれ点 $${M("D")}$、$${M("E")}$、$${M("F")}$ で交わるとき、$\\frac{${M("BD")}}{${M("DC")}} \\cdot \\frac{${M("CE")}}{${M("EA")}} \\cdot \\frac{${M("AF")}}{${M("FB")}} = 1$ が成り立つことを証明せよ（チェバの定理）。`,
          answer: "（証明は解説を参照）",
          steps: [
            { text: `$${T("OAB")}$ と $${T("OCA")}$ は辺 $${M("OA")}$ が共通なので、面積の比は $${M("B")}$、$${M("C")}$ から直線 $${M("AD")}$ までの距離の比、つまり $${M("BD")} : ${M("DC")}$ に等しい。`, math: `\\frac{${M("BD")}}{${M("DC")}} = \\frac{${T("OAB")}}{${T("OCA")}}` },
            { text: "同じように", math: `\\frac{${M("CE")}}{${M("EA")}} = \\frac{${T("OBC")}}{${T("OAB")}},\\quad \\frac{${M("AF")}}{${M("FB")}} = \\frac{${T("OCA")}}{${T("OBC")}}` },
            { text: "3つの式を掛けると、分母と分子がすべて約分されて", math: `\\frac{${M("BD")}}{${M("DC")}} \\cdot \\frac{${M("CE")}}{${M("EA")}} \\cdot \\frac{${M("AF")}}{${M("FB")}} = \\frac{${T("OAB")}}{${T("OCA")}} \\cdot \\frac{${T("OBC")}}{${T("OAB")}} \\cdot \\frac{${T("OCA")}}{${T("OBC")}} = ⟦1⟧` },
            { text: "よって成り立つ。（証明終）" },
          ],
          rubric: [
            { pts: 4, text: "線分の比を、共通の辺をもつ三角形の面積の比で表している" },
            { pts: 3, text: "3つの比すべてを面積の比で表している" },
            { pts: 3, text: "掛け合わせて約分し、結論を導いている" },
          ],
          check: { type: "triProof", v: "ceva" },
        };
      },
    },
  ],
};

for (const it of triTheme.items) {
  const make = it.make;
  it.make = (ctx) => { const p = make(ctx); return { ...p, steps: safeBlanks(p.steps) }; };
}

export default [triTheme];
