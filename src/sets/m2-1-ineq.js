// 数学Ⅱ いろいろな式（m2-1）大問テーマ：等式・不等式の証明
// 恒等式の係数決定、部分分数分解、比例式の値、相加平均と相乗平均による最小値・最大値、
// 平方根を含む数の大小、x² + y² の最小値、等式・不等式の証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { terms } from "../lib/tex.js";
import { Q } from "../lib/frac.js";
import { safeBlanks } from "./mA-2-perm.js";

const np = (n) => (n < 0 ? `(${n})` : `${n}`);
const lin = (k) => `x ${k > 0 ? "+" : "-"} ${Math.abs(k)}`; // x + k
const sgn = (k) => (k > 0 ? "+" : "-");
const isSq = (n) => Number.isInteger(Math.sqrt(n));
const qt = (n, d = 1) => new Q(n, d).tex();

const ineqTheme = {
  id: "m2-1-set-ineq",
  unitId: "m2-1",
  name: "等式・不等式の証明",
  description: "恒等式の係数決定、部分分数分解、比例式の値、相加平均と相乗平均による最小値・最大値、平方根を含む数の大小、条件つきの x² + y² の最小値、等式・不等式の証明まで",
  build(r) {
    const nz = (lo, hi) => r.intNot(lo, hi, [0]);
    const id = { h: nz(-3, 3), a: nz(-3, 3), b: nz(-5, 5), c: r.int(-6, 6) };
    let pf;
    do pf = { a: nz(-5, 5), b: nz(-5, 5), p: nz(-5, 5), q: nz(-5, 5) }; while (pf.p === pf.q || pf.a + pf.b === 0);
    let ra;
    do ra = { a: r.int(2, 7), b: r.int(2, 7), c: r.int(2, 7) }; while (new Set([ra.a, ra.b, ra.c]).size < 3);
    const am = { m: r.int(1, 4), t: r.int(2, 6) };
    let ap;
    do ap = { a: r.int(1, 3), b: r.int(1, 9), c: r.int(1, 3), d: r.int(1, 9) }; while (!isSq(ap.a * ap.b * ap.c * ap.d) || ap.a * ap.d === ap.b * ap.c);
    let al;
    do al = { a: r.int(1, 5), b: r.int(1, 5), s: r.int(4, 12) }; while (al.a === al.b);
    let sc;
    do { const p = r.int(2, 14), q = r.int(2, 14), rr = r.int(2, 14); sc = { p, q, r: rr, u: p + q - rr }; }
    while (sc.u < 2 || new Set([sc.p, sc.q, sc.r, sc.u]).size < 4 || sc.p * sc.q === sc.r * sc.u || [sc.p, sc.q, sc.r, sc.u].some(isSq) || sc.p > sc.q || sc.r > sc.u);
    const cs = { a: nz(-4, 4), b: nz(-4, 4), c: nz(-10, 10) };
    const pv = { v: r.pick(["sq", "ratio"]) };
    return { id, pf, ra, am, ap, al, sc, cs, pv };
  },
  proofContexts: (ctx) => ["sq", "ratio"].map((v) => ({ ...ctx, pv: { v } })),
  intro: () => "次の問いに答えよ。",
  items: [
    {
      id: "identity", name: "恒等式の係数を決める", b: 36,
      make({ id: { h, a, b, c } }) {
        const p = a, q = -2 * a * h + b, rr = a * h * h - b * h + c, L = terms([[p, "x^2"], [q, "x"], [rr, ""]]);
        const X = `(${lin(-h)})`;
        return {
          question: `等式 $${L} = a${X}^2 + b${X} + c$ が $x$ についての恒等式となるように、定数 $a$、$b$、$c$ の値を定めよ。`,
          answer: `$a = ${a},\\ b = ${b},\\ c = ${c}$`,
          steps: [
            { text: "右辺を展開して $x$ について整理すると", math: `a${X}^2 + b${X} + c = ax^2 + (${terms([[-2 * h, "a"], [1, "b"]])})x + (${terms([[h * h, "a"], [-h, "b"], [1, "c"]])})` },
            { text: "両辺の同じ次数の項の係数を比べると", math: `a = ${p},\\quad ${terms([[-2 * h, "a"], [1, "b"]])} = ${q},\\quad ${terms([[h * h, "a"], [-h, "b"], [1, "c"]])} = ${rr}` },
            { text: "これを解いて", math: `a = ${a},\\quad b = ⟦${b}⟧,\\quad c = ⟦${c}⟧` },
          ],
          check: { type: "identCoef", lhs: L, h, a, b, c },
        };
      },
    },
    {
      id: "partial", name: "部分分数に分ける", b: 40,
      make({ pf: { a, b, p, q } }) {
        const k = a + b, m = a * q + b * p, N = terms([[k, "x"], [m, ""]]), D = `(${lin(p)})(${lin(q)})`;
        const E = `\\frac{${N}}{${D}}`;
        return {
          question: `等式 $\\displaystyle ${E} = \\frac{a}{${lin(p)}} + \\frac{b}{${lin(q)}}$ が $x$ についての恒等式となるように、定数 $a$、$b$ の値を定めよ。`,
          answer: `$a = ${a},\\ b = ${b}$`,
          steps: [
            { text: "両辺に $" + D + "$ を掛けると", math: `${N} = a(${lin(q)}) + b(${lin(p)}) = (a + b)x + (${terms([[q, "a"], [p, "b"]])})` },
            { text: "両辺の係数を比べると", math: `a + b = ${k},\\quad ${terms([[q, "a"], [p, "b"]])} = ${m}` },
            { text: "これを解いて", math: `a = ⟦${a}⟧,\\quad b = ⟦${b}⟧` },
          ],
          check: { type: "partialFrac", expr: E, p, q, a, b },
        };
      },
    },
    {
      id: "ratio", name: "比例式の値", b: 44,
      make({ ra: { a, b, c } }) {
        const num = a * b + b * c + c * a, den = a * a + b * b + c * c, ans = qt(num, den);
        return {
          question: `$\\displaystyle \\frac{x}{${a}} = \\frac{y}{${b}} = \\frac{z}{${c}}$（ただし $xyz \\neq 0$）のとき、$\\displaystyle \\frac{xy + yz + zx}{x^2 + y^2 + z^2}$ の値を求めよ。`,
          answer: `$${ans}$`,
          steps: [
            { text: "比例式の値を $k$ とおくと、$k \\neq 0$ で", math: `x = ${a}k,\\quad y = ${b}k,\\quad z = ${c}k` },
            { text: "代入すると、分子と分母はどちらも $k^2$ を因数にもつので", math: `\\frac{xy + yz + zx}{x^2 + y^2 + z^2} = \\frac{(${a * b} + ${b * c} + ${c * a})k^2}{(${a * a} + ${b * b} + ${c * c})k^2} = ${ans === `\\frac{${num}}{${den}}` ? `⟦${ans}⟧` : `\\frac{${num}}{${den}} = ⟦${ans}⟧`}` },
          ],
          check: { type: "ratioVal", a, b, c, want: ans },
        };
      },
    },
    {
      id: "amgm-min", name: "相加平均と相乗平均で最小値", b: 47,
      make({ am: { m, t } }) {
        const E = `x + \\frac{${t * t}}{x - ${m}}`;
        return {
          question: `$x > ${m}$ のとき、$\\displaystyle ${E}$ の最小値と、そのときの $x$ の値を求めよ。`,
          answer: `$x = ${m + t}$ のとき最小値 $${2 * t + m}$`,
          steps: [
            { text: `$x - ${m} > 0$ なので、$x - ${m}$ の形をつくると`, math: `${E} = (x - ${m}) + \\frac{${t * t}}{x - ${m}} + ${m}` },
            { text: "相加平均と相乗平均の大小関係より", math: `(x - ${m}) + \\frac{${t * t}}{x - ${m}} \\geqq 2\\sqrt{(x - ${m}) \\cdot \\frac{${t * t}}{x - ${m}}} = ⟦${2 * t}⟧` },
            { text: `等号は $x - ${m} = \\frac{${t * t}}{x - ${m}}$、すなわち $(x - ${m})^2 = ${t * t}$ のときで、$x - ${m} > 0$ より`, math: `x = ⟦${m + t}⟧` },
            { text: "よって、最小値は", math: `${2 * t} + ${m} = ⟦${2 * t + m}⟧` },
          ],
          check: { type: "amgmMin", expr: E, lo: m, min: 2 * t + m, at: m + t },
        };
      },
    },
    {
      id: "amgm-prod", name: "積の形の式の最小値", b: 52,
      make({ ap: { a, b, c, d } }) {
        const A = (k, v) => (k === 1 ? v : `${k}${v}`);
        const E = `\\left(${A(a, "x")} + \\frac{${b}}{x}\\right)\\left(${A(c, "x")} + \\frac{${d}}{x}\\right)`;
        const s = Math.sqrt(a * b * c * d), mn = 2 * s + a * d + b * c;
        return {
          question: `$x > 0$ のとき、$\\displaystyle ${E}$ の最小値を求めよ。`,
          answer: `$${mn}$`,
          steps: [
            { text: "展開すると", math: `${E} = ${A(a * c, "x^2")} + \\frac{${b * d}}{x^2} + ${a * d + b * c}` },
            { text: "$x^2 > 0$ なので、相加平均と相乗平均の大小関係より", math: `${A(a * c, "x^2")} + \\frac{${b * d}}{x^2} \\geqq 2\\sqrt{${A(a * c, "x^2")} \\cdot \\frac{${b * d}}{x^2}} = ⟦${2 * s}⟧` },
            { text: `等号は $${A(a * c, "x^2")} = \\frac{${b * d}}{x^2}$、すなわち $x^4 = ${qt(b * d, a * c)}$ のときで、これを満たす正の数 $x$ はある。よって、最小値は`, math: `${2 * s} + ${a * d + b * c} = ⟦${mn}⟧` },
          ],
          mistake: {
            claim: `それぞれのかっこに相加平均と相乗平均の大小関係を使い、$2\\sqrt{${a * b}} \\cdot 2\\sqrt{${c * d}} = ${4 * s}$ を最小値としたもの`,
            wrong: `$${4 * s}$`,
            point: `1つ目のかっこの等号は $x^2 = ${qt(b, a)}$、2つ目は $x^2 = ${qt(d, c)}$ のときで、同時には成り立たない。等号が成り立つかを必ず確かめる。展開してから使えば、等号の条件は1つになる。`,
          },
          check: { type: "amgmMin", expr: E, lo: 0, min: mn },
        };
      },
    },
    {
      id: "amgm-max", name: "条件つきの積の最大値", b: 55,
      make({ al: { a, b, s } }) {
        const mx = qt(s * s, 4 * a * b), X = qt(s, 2 * a), Y = qt(s, 2 * b);
        const ax = a === 1 ? "x" : `${a}x`, by = b === 1 ? "y" : `${b}y`;
        return {
          question: `$x > 0$、$y > 0$ で $${ax} + ${by} = ${s}$ のとき、$xy$ の最大値と、そのときの $x$、$y$ の値を求めよ。`,
          answer: `$x = ${X},\\ y = ${Y}$ のとき最大値 $${mx}$`,
          steps: [
            { text: `$${ax} > 0$、$${by} > 0$ なので、相加平均と相乗平均の大小関係より`, math: `${s} = ${ax} + ${by} \\geqq 2\\sqrt{${ax} \\cdot ${by}} = 2\\sqrt{${a * b === 1 ? "" : a * b}xy}` },
            { text: "両辺は正なので2乗して", math: `${s * s} \\geqq ${4 * a * b}xy \\quad \\text{より} \\quad xy \\leqq ⟦${mx}⟧` },
            { text: `等号は $${ax} = ${by}$ のときで、$${ax} + ${by} = ${s}$ と合わせて $${ax} = ${by} = ${qt(s, 2)}$。よって`, math: `x = ⟦${X}⟧,\\quad y = ⟦${Y}⟧` },
          ],
          mistake: {
            claim: `$x + y \\geqq 2\\sqrt{xy}$ の形だけを覚えていて、係数を考えずに $xy \\leqq ${qt(s * s, 4)}$ としたもの`,
            wrong: `$${qt(s * s, 4)}$`,
            point: `条件は $${ax} + ${by} = ${s}$ なので、$${ax}$ と $${by}$ の2数に使う。すると $${s} \\geqq 2\\sqrt{${a * b === 1 ? "" : a * b}xy}$ となり、最大値は $${mx}$。`,
          },
          check: { type: "amgmLinear", a, b, s, max: mx, x: X, y: Y },
        };
      },
    },
    {
      id: "compare", name: "平方根を含む数の大小", b: 58,
      make({ sc: { p, q, r, u } }) {
        const L = `\\sqrt{${p}} + \\sqrt{${q}}`, R = `\\sqrt{${r}} + \\sqrt{${u}}`, big = p * q > r * u;
        return {
          question: `$${L}$ と $${R}$ の大小を比べよ。`,
          answer: big ? `$${L} > ${R}$` : `$${L} < ${R}$`,
          steps: [
            { text: "どちらも正の数なので、2乗して比べる。", math: `(${L})^2 = ${p + q} + 2\\sqrt{${p * q}},\\quad (${R})^2 = ${r + u} + 2\\sqrt{${r * u}}` },
            { text: `2乗した数の $${p + q}$ の部分は等しいので、$\\sqrt{${p * q}}$ と $\\sqrt{${r * u}}$ の大小で決まり`, math: big ? `\\sqrt{${p * q}} > \\sqrt{${r * u}}` : `\\sqrt{${p * q}} < \\sqrt{${r * u}}` },
            { text: "2乗の大小と、もとの数の大小は一致するので", math: big ? `⟦${L} > ${R}⟧` : `⟦${L} < ${R}⟧` },
          ],
          why: {
            question: "正の数 $A$、$B$ の大小を、$A^2$ と $B^2$ の大小で比べてよい理由を説明せよ。",
            answer: "$A^2 - B^2 = (A + B)(A - B)$ で、$A > 0$、$B > 0$ より $A + B > 0$ である。よって $A^2 - B^2$ と $A - B$ は同じ符号になり、$A^2 > B^2 \\iff A > B$ が成り立つ。",
            rubric: [
              { pts: 3, text: "A² − B² = (A + B)(A − B) と因数分解している" },
              { pts: 4, text: "A + B > 0 から、A² − B² と A − B が同じ符号であることを述べている" },
              { pts: 3, text: "A² > B² ⇔ A > B を結論づけている" },
            ],
          },
          check: { type: "sqrtCompare", big: big ? [p, q] : [r, u], small: big ? [r, u] : [p, q] },
        };
      },
    },
    {
      id: "cs-min", name: "x² + y² の最小値", b: 62,
      make({ cs: { a, b, c } }) {
        const S = a * a + b * b, mn = qt(c * c, S), X = qt(a * c, S), Y = qt(b * c, S);
        const cond = terms([[a, "x"], [b, "y"]]);
        return {
          question: `実数 $x$、$y$ が $${cond} = ${c}$ を満たすとき、$x^2 + y^2$ の最小値と、そのときの $x$、$y$ の値を求めよ。`,
          answer: `$x = ${X},\\ y = ${Y}$ のとき最小値 $${mn}$`,
          steps: [
            { text: "次の不等式（コーシー・シュワルツの不等式）を使う。差をとると $(ay - bx)^2 \\geqq 0$ になることから示せる。", math: "(a^2 + b^2)(x^2 + y^2) \\geqq (ax + by)^2" },
            { text: `$a = ${a}$、$b = ${b}$ とすると`, math: `${S}(x^2 + y^2) \\geqq (${cond})^2 = ${c * c} \\quad \\text{より} \\quad x^2 + y^2 \\geqq ⟦${mn}⟧` },
            { text: `等号は $${terms([[a, "y"], [-b, "x"]])} = 0$、すなわち $x : y = ${a} : ${b}$ のとき。$x = ${a === 1 ? "" : a === -1 ? "-" : a}t$、$y = ${b === 1 ? "" : b === -1 ? "-" : b}t$ とおいて条件に代入すると $${S}t = ${c}$ なので`, math: `x = ⟦${X}⟧,\\quad y = ⟦${Y}⟧` },
          ],
          check: { type: "csMin", a, b, c, min: mn, x: X, y: Y },
        };
      },
    },
    {
      id: "ineq-proof", name: "等式・不等式の証明", b: 66,
      make({ pv }) {
        if (pv.v === "sq") return {
          kind: "proof",
          question: "実数 $a$、$b$、$c$ について、不等式 $a^2 + b^2 + c^2 \\geqq ab + bc + ca$ を証明せよ。また、等号が成り立つのはどのようなときか。",
          answer: "（証明は解説を参照）等号は $a = b = c$ のとき",
          steps: [
            { text: "左辺から右辺を引いたものを2倍すると", math: "2(a^2 + b^2 + c^2 - ab - bc - ca) = (a^2 - 2ab + b^2) + (b^2 - 2bc + c^2) + (c^2 - 2ca + a^2)" },
            { text: "それぞれ平方の形になるので", math: "= (a - b)^2 + ⟦(b - c)^2⟧ + (c - a)^2 \\geqq 0" },
            { text: "よって $a^2 + b^2 + c^2 \\geqq ab + bc + ca$ が成り立つ。等号は $a - b = 0$、$b - c = 0$、$c - a = 0$、すなわち $a = b = c$ のときに成り立つ。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "左辺 − 右辺 を考え、2倍している" },
            { pts: 4, text: "平方の和 (a − b)² + (b − c)² + (c − a)² に変形している" },
            { pts: 3, text: "0 以上であることと、等号の条件 a = b = c を述べている" },
          ],
          check: { type: "ineqProof", v: "sq" },
        };
        return {
          kind: "proof",
          question: "$\\displaystyle \\frac{a}{b} = \\frac{c}{d}$（ただし $a \\neq b$、$c \\neq d$、$bd \\neq 0$）のとき、等式 $\\displaystyle \\frac{a + b}{a - b} = \\frac{c + d}{c - d}$ を証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$\\frac{a}{b} = \\frac{c}{d} = k$ とおくと", math: "a = bk,\\quad c = dk" },
            { text: "左辺に代入すると（$a \\neq b$ より $k \\neq 1$）", math: "\\frac{a + b}{a - b} = \\frac{bk + b}{bk - b} = \\frac{⟦b(k + 1)⟧}{b(k - 1)} = \\frac{k + 1}{k - 1}" },
            { text: "右辺も同じようにして", math: "\\frac{c + d}{c - d} = \\frac{dk + d}{dk - d} = \\frac{k + 1}{k - 1}" },
            { text: "よって、左辺と右辺は等しい。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "比の値を k とおき、a = bk、c = dk と表している" },
            { pts: 4, text: "左辺を k だけの式にしている" },
            { pts: 3, text: "右辺も同じ式になることを示している" },
          ],
          check: { type: "ineqProof", v: "ratio" },
        };
      },
    },
  ],
};

// 空欄の答え（3文字以上）が問題文や本文のほかの場所に見えるときは、空欄にしない
for (const it of ineqTheme.items) {
  const make = it.make;
  it.make = (ctx) => {
    const p = make(ctx);
    const unq = (s) => s && s.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && p.question.includes(x) ? x : whole));
    return { ...p, steps: safeBlanks(p.steps.map((s) => ({ ...s, text: unq(s.text), ...(s.math ? { math: unq(s.math) } : {}) }))) };
  };
}

export default [ineqTheme];
