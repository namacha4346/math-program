// 数学Ⅰ 数と式（m1-1）大問テーマ：式の展開と因数分解
// 展開（分配法則・2乗の公式）、たすきがけ、3乗の差・和の因数分解、対称式の値、置きかえによる展開・因数分解、2文字の式の因数分解、a³+b³+c³−3abc の証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { terms, coef } from "../lib/tex.js";
import { safeBlanks } from "./mA-2-perm.js";

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const isSq = (n) => n >= 0 && Number.isInteger(Math.sqrt(n));
const np = (n) => (n < 0 ? `(${n})` : `${n}`); // 負の数はかっこに入れる
const lin = (p, q, v = "x") => terms([[p, v], [q, ""]]); // px + q
const quad = (a, b, c, v = "x") => terms([[a, `${v}^2`], [b, v], [c, ""]]); // ax^2 + bx + c
const kx = (k, v = "x") => `${coef(k)}${v}`; // 3x、x、-x
const pm = (s) => (s > 0 ? "+" : "-");

// 係数の配列（低い次数から）の積
const mulArr = (p, q) => { const r = Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return r; };
const arrTex = (c) => terms(c.map((a, i) => [a, i === 0 ? "" : i === 1 ? "x" : `x^${i}`]).reverse());

const expandTheme = {
  id: "m1-1-set-expand",
  unitId: "m1-1",
  name: "式の展開と因数分解",
  description: "分配法則と2乗の公式で展開、たすきがけ、3乗の和・差、対称式の値、組み合わせを工夫した置きかえ、2文字の式を1つの文字について整理する因数分解、a³+b³+c³−3abc の証明まで",
  build(r) {
    const nz = (lo, hi) => r.intNot(lo, hi, [0]);
    // 展開
    const e = { p: r.int(1, 3), q: nz(-6, 6), r: r.int(2, 4), s: nz(-6, 6) };
    // 2乗の公式
    const sq = { a: r.int(2, 5), b: r.int(1, 5), sg: r.pick([1, -1]) };
    // たすきがけ：(ax + b)(cx + d)。組み合わせを入れかえると別の式になるように a ≠ c、b ≠ d
    let t;
    do t = { a: r.int(2, 5), b: nz(-7, 7), c: r.int(1, 3), d: nz(-7, 7) };
    while (t.a === t.c || t.b === t.d || gcd(t.a, t.b) !== 1 || gcd(t.c, t.d) !== 1 || t.a * t.d + t.b * t.c === 0);
    // 3乗の和・差
    let cu;
    do cu = { k: r.int(1, 3), m: r.int(1, 5), sg: r.pick([1, -1]) };
    while (gcd(cu.k, cu.m) !== 1);
    // 対称式：x + y = s, xy = p（x, y は異なる実数）
    let sy;
    do sy = { s: nz(-6, 6), p: nz(-6, 6) };
    while (sy.s === 1 || sy.s * sy.s - 4 * sy.p <= 0);
    // 置きかえで展開：(x+a)(x+b)(x+c)(x+d)、a + d = b + c
    let rx;
    do { const m = nz(-3, 3), f = r.int(1, 3), g = r.int(f + 1, 5); rx = { a: m - g, b: m - f, c: m + f, d: m + g }; }
    while ([rx.a, rx.b, rx.c, rx.d].includes(0));
    // 置きかえで因数分解：(X + m)(X + n)、X = x^2 + px。x^2 + px + m = (x + u)(x + v) は分けられ、x^2 + px + n は分けられない
    let rf;
    do { const u = nz(-5, 5), v = nz(-5, 5), n = nz(-9, 9); rf = { u: Math.min(u, v), v: Math.max(u, v), p: u + v, m: u * v, n }; }
    while (rf.u === rf.v || rf.p === 0 || rf.n === rf.m || rf.m + rf.n === 0 || isSq(rf.p * rf.p - 4 * rf.n));
    // 2文字の式：(x + ay + b)(x + cy + d)
    let tw;
    do tw = { a: nz(-3, 3), b: nz(-5, 5), c: nz(-3, 3), d: nz(-5, 5) };
    while (tw.a >= tw.c || tw.a + tw.c === 0 || tw.b + tw.d === 0 || tw.a * tw.d + tw.b * tw.c === 0);
    return { e, sq, t, cu, sy, rx, rf, tw };
  },
  intro: () => "文字はすべて実数を表すものとする。次の問いに答えよ。",
  items: [
    {
      id: "expand", name: "展開（分配法則）", b: 36,
      make({ e }) {
        const { p, q, r, s } = e;
        const E = `(${lin(p, q)})(${lin(r, s)})`, A = quad(p * r, p * s + q * r, q * s);
        return {
          question: `$${E}$ を展開せよ。`,
          answer: `$${A}$`,
          steps: [
            { text: "分配法則で、前のかっこの各項と後ろのかっこの各項をすべてかけ合わせ、同類項をまとめる。" },
            { text: `$x^2$ の係数は $${p} \\times ${r} = ⟦${p * r}⟧$、$x$ の係数は $${p} \\times ${np(s)} + ${np(q)} \\times ${r} = ⟦${p * s + q * r}⟧$、定数項は $${np(q)} \\times ${np(s)} = ⟦${q * s}⟧$。` },
            { text: "よって", math: `${E} = ${A}` },
          ],
          check: { type: "poly", kind: "expand", expr: E, want: A },
        };
      },
    },
    {
      id: "square", name: "2乗の公式で展開", b: 40,
      make({ sq }) {
        const { a, b, sg } = sq;
        const E = `(${terms([[a, "x"], [sg * b, "y"]])})^2`, A = terms([[a * a, "x^2"], [2 * sg * a * b, "xy"], [b * b, "y^2"]]);
        const W = terms([[a * a, "x^2"], [sg * b * b, "y^2"]]);
        return {
          question: `$${E}$ を展開せよ。`,
          answer: `$${A}$`,
          steps: [
            { text: `公式 $(A ${pm(sg)} B)^2 = A^2 ${pm(sg)} 2AB + B^2$ で、$A = ${a}x$、$B = ${kx(b, "y")}$ とする。` },
            { text: "", math: `(${a}x)^2 ${pm(sg)} 2 \\cdot ${a}x \\cdot ${kx(b, "y")} + (${kx(b, "y")})^2` },
            { text: `$x^2$ の係数は $⟦${a * a}⟧$、$xy$ の係数は $${pm(sg) === "-" ? "-" : ""}2 \\times ${a} \\times ${b} = ⟦${2 * sg * a * b}⟧$、$y^2$ の係数は $⟦${b * b}⟧$ なので`, math: `${E} = ${A}` },
          ],
          mistake: {
            claim: `2乗するときは、かっこの中の $${a}x$ と $${kx(b, "y")}$ をそれぞれ2乗すればよいという考え`,
            wrong: `$${W}$`,
            point: `$(A ${pm(sg)} B)^2 = (A ${pm(sg)} B)(A ${pm(sg)} B)$ を展開すると、$A$ と $B$ をかけた項が2つ出てくる。真ん中の項 $${pm(sg)} 2AB = ${terms([[2 * sg * a * b, "xy"]])}$ を忘れている。`,
          },
          check: { type: "poly", kind: "expand", expr: E, want: A },
        };
      },
    },
    {
      id: "tasuki", name: "たすきがけで因数分解", b: 47,
      make({ t }) {
        const { a, b, c, d } = t;
        const E = quad(a * c, a * d + b * c, b * d), A = `(${lin(a, b)})(${lin(c, d)})`;
        const W = `(${lin(a, d)})(${lin(c, b)})`;
        return {
          question: `$${E}$ を因数分解せよ。`,
          answer: `$${A}$`,
          steps: [
            { text: `$x^2$ の係数 $${a * c}$ を $${a} \\times ${c}$、定数項 $${b * d}$ を $${np(b)} \\times ${np(d)}$ に分けて、たすきがけをする。` },
            { text: "斜めにかけた積の和は", math: `${a} \\times ${np(d)} + ${c} \\times ${np(b)} = ⟦${a * d + b * c}⟧` },
            { text: "これが $x$ の係数と一致するので", math: `${E} = ⟦${A}⟧` },
          ],
          mistake: {
            claim: `$${a * c}x^2$ を $${a}x$ と $${kx(c)}$、$${b * d}$ を $${d}$ と $${b}$ に分けて、そのまま組み合わせた形`,
            wrong: `$${W}$`,
            point: `$${W}$ を展開すると $x$ の係数が $${a} \\times ${np(b)} + ${c} \\times ${np(d)} = ${a * b + c * d}$ になり、もとの式の $${a * d + b * c}$ と合わない。たすきがけでは、斜めにかけた積の和が $x$ の係数になる組み合わせを選ぶ。`,
          },
          check: { type: "poly", kind: "factor", expr: E, want: A },
        };
      },
    },
    {
      id: "symmetric", name: "対称式の値", b: 50,
      make({ sy }) {
        const { s, p } = sy;
        const v2 = s * s - 2 * p, v3 = s ** 3 - 3 * p * s, W = s ** 3 - 3 * p;
        return {
          question: `$x + y = ${s}$、$xy = ${p}$ のとき、$x^2 + y^2$ と $x^3 + y^3$ の値をそれぞれ求めよ。`,
          answer: `$x^2 + y^2 = ${v2}$、$x^3 + y^3 = ${v3}$`,
          steps: [
            { text: "$x^2 + y^2$ と $x^3 + y^3$ は $x$ と $y$ を入れかえても変わらない式（対称式）なので、$x + y$ と $xy$ で表せる。" },
            { text: "$(x + y)^2 = x^2 + 2xy + y^2$ より", math: `x^2 + y^2 = (x + y)^2 - 2xy = ${np(s)}^2 - 2 \\cdot ${np(p)} = ⟦${v2}⟧` },
            { text: "$(x + y)^3 = x^3 + 3x^2y + 3xy^2 + y^3 = x^3 + y^3 + 3xy(x + y)$ より", math: `x^3 + y^3 = (x + y)^3 - ⟦3xy(x + y)⟧ = ${np(s)}^3 - 3 \\cdot ${np(p)} \\cdot ${np(s)} = ⟦${v3}⟧` },
          ],
          mistake: {
            claim: "$x^3 + y^3 = (x + y)^3 - 3xy$ という変形",
            wrong: `$x^2 + y^2 = ${v2}$、$x^3 + y^3 = ${W}$`,
            point: "$(x + y)^3$ から引くのは $3x^2y + 3xy^2 = 3xy(x + y)$ である。$3xy$ に $(x + y)$ をかけ忘れている。",
          },
          check: { type: "symVal", s, p, want2: `${v2}`, want3: `${v3}` },
        };
      },
    },
    {
      id: "cube", name: "3乗の和・差の因数分解", b: 52,
      make({ cu }) {
        const { k, m, sg } = cu;
        const E = terms([[k ** 3, "x^3"], [sg * m ** 3, ""]]), A = `(${lin(k, sg * m)})(${quad(k * k, -sg * k * m, m * m)})`;
        const W = `(${lin(k, sg * m)})(${quad(k * k, -sg * 2 * k * m, m * m)})`;
        const X = kx(k);
        return {
          question: `$${E}$ を因数分解せよ。`,
          answer: `$${A}$`,
          steps: [
            { text: `${k === 1 ? "" : `$${k ** 3}x^3 = (${X})^3$、`}$${m ** 3} = ${m}^3$ なので、公式 $a^3 ${pm(sg)} b^3 = (a ${pm(sg)} b)(a^2 ${pm(-sg)} ab + b^2)$ で $a = ${X}$、$b = ⟦${m}⟧$ とする。` },
            { text: "", math: `${E} = (${X} ${pm(sg)} ${m})\\{${k === 1 ? "x" : `(${X})`}^2 ${pm(-sg)} ${X} \\cdot ${m} + ${m}^2\\}` },
            { text: "2つ目のかっこの中を計算して", math: `= ⟦${A}⟧` },
          ],
          mistake: {
            claim: `公式の2つ目のかっこを、$(a ${pm(-sg)} b)^2$ を展開した $a^2 ${pm(-sg)} 2ab + b^2$ と同じ形と考えた式`,
            wrong: `$${W}$`,
            point: `正しい公式は $a^3 ${pm(sg)} b^3 = (a ${pm(sg)} b)(a^2 ${pm(-sg)} ab + b^2)$ で、2つ目のかっこの真ん中の項は $${pm(-sg)} 2ab$ ではなく $${pm(-sg)} ab$。右辺を展開して確かめると、$2ab$ では $ab$ を含む項が消えずに残ってしまう。`,
          },
          check: { type: "poly", kind: "factor", expr: E, want: A },
        };
      },
    },
    {
      id: "replace-expand", name: "組み合わせを工夫して展開", b: 55,
      make({ rx }) {
        const { a, b, c, d } = rx, S = a + d, p1 = a * d, p2 = b * c;
        const E = [a, b, c, d].map((x) => `(${lin(1, x)})`).join("");
        const A = arrTex([a, b, c, d].map((x) => [x, 1]).reduce(mulArr));
        const Xin = quad(1, S, 0);
        return {
          question: `$${E}$ を展開せよ。`,
          answer: `$${A}$`,
          steps: [
            { text: `定数の和が $${a} + ${np(d)} = ${b} + ${np(c)} = ⟦${S}⟧$ で等しいので、1番目と4番目、2番目と3番目を組にする。` },
            { text: "", math: `(${lin(1, a)})(${lin(1, d)}) = ${quad(1, S, p1)},\\quad (${lin(1, b)})(${lin(1, c)}) = ${quad(1, S, p2)}` },
            { text: `$${Xin} = X$ とおくと、$X$ の係数は $${p1} + ${np(p2)} = ⟦${p1 + p2}⟧$、定数項は $${p1} \\times ${np(p2)} = ⟦${p1 * p2}⟧$ なので`, math: `(X ${pm(p1)} ${Math.abs(p1)})(X ${pm(p2)} ${Math.abs(p2)}) = ${terms([[1, "X^2"], [p1 + p2, "X"], [p1 * p2, ""]])}` },
            { text: "$X$ をもとに戻して展開すると", math: `(${Xin})^2 ${((tl) => (tl.startsWith("-") ? `- ${tl.slice(1)}` : `+ ${tl}`))(terms([[p1 + p2, `(${Xin})`], [p1 * p2, ""]]))} = ${A}` },
          ],
          why: {
            question: `この式を展開するとき、$(${lin(1, a)})(${lin(1, d)})$ と $(${lin(1, b)})(${lin(1, c)})$ を組にするとよい理由を説明せよ。`,
            answer: `定数の和が $${a} + ${np(d)} = ${b} + ${np(c)} = ${S}$ で等しいので、どちらの組の積も $${Xin} + (\\text{定数})$ の形になり、共通の式 $${Xin}$ が現れる。これを1つの文字 $X$ に置きかえると、$X$ の2次式どうしの積として計算できるので、4つの1次式を順にかけるより計算が簡単になる。`,
            rubric: [
              { pts: 4, text: `組にした2つの定数の和が等しい（${S}）ことに着目している` },
              { pts: 3, text: `その結果、共通の式 $${Xin}$ が現れることを述べている` },
              { pts: 3, text: "置きかえによって計算が簡単になることを述べている" },
            ],
          },
          check: { type: "poly", kind: "expand", expr: E, want: A },
        };
      },
    },
    {
      id: "replace-factor", name: "置きかえて因数分解", b: 58,
      make({ rf }) {
        const { u, v, p, m, n } = rf, s = m + n, t = m * n;
        const Xin = quad(1, p, 0);
        const E = `(${Xin})^2 ${pm(s)} ${Math.abs(s) === 1 ? "" : Math.abs(s)}(${Xin}) ${pm(t)} ${Math.abs(t)}`;
        const A = `(${lin(1, u)})(${lin(1, v)})(${quad(1, p, n)})`;
        const W = `(${quad(1, p, m)})(${quad(1, p, n)})`;
        return {
          question: `$${E}$ を因数分解せよ。`,
          answer: `$${A}$`,
          steps: [
            { text: `$${Xin} = X$ とおくと、与えられた式は $${terms([[1, "X^2"], [s, "X"], [t, ""]])}$ となる。` },
            { text: `かけて $${t}$、足して $${s}$ になる2数を見つけて`, math: `${terms([[1, "X^2"], [s, "X"], [t, ""]])} = (X ${pm(m)} ⟦${Math.abs(m)}⟧)(X ${pm(n)} ⟦${Math.abs(n)}⟧)` },
            { text: "$X$ をもとに戻すと $x$ の2次式2つの積になる。そのうち一方はさらに1次式2つの積に分けられ、もう一方は、かけて定数項・足して $x$ の係数になる整数がないので、これ以上分けられない。よって", math: `${E} = ⟦${A}⟧` },
          ],
          mistake: {
            claim: `$${Xin} = X$ と置きかえて $X$ の2次式として因数分解し、$X$ をもとに戻した形`,
            wrong: `$${W}$`,
            point: `$${quad(1, p, m)}$ はさらに $(${lin(1, u)})(${lin(1, v)})$ と因数分解できる。因数分解は、どの因数もこれ以上分けられないところまで行う。`,
          },
          check: { type: "poly", kind: "factor", expr: E, want: A },
        };
      },
    },
    {
      id: "two-letters", name: "2文字の式を整理して因数分解", b: 61,
      make({ tw }) {
        const { a, b, c, d } = tw;
        const E = terms([[1, "x^2"], [a + c, "xy"], [a * c, "y^2"], [b + d, "x"], [a * d + b * c, "y"], [b * d, ""]]);
        const f1 = terms([[1, "x"], [a, "y"], [b, ""]]), f2 = terms([[1, "x"], [c, "y"], [d, ""]]);
        const A = `(${f1})(${f2})`;
        const rest = quad(a * c, a * d + b * c, b * d, "y");
        return {
          question: `$${E}$ を因数分解せよ。`,
          answer: `$${A}$`,
          steps: [
            { text: "$x$ について整理する（$x$ の2次式とみて、$y$ を含む部分は係数・定数項として扱う）。", math: `x^2 + \\{${lin(a + c, b + d, "y")}\\}x + (${rest})` },
            { text: "定数項にあたる部分を因数分解すると", math: `${rest} = ⟦(${lin(a, b, "y")})(${lin(c, d, "y")})⟧` },
            { text: `この2つの和が $x$ の係数 $${lin(a + c, b + d, "y")}$ に等しいので`, math: `${E} = ⟦\\{x + (${lin(a, b, "y")})\\}\\{x + (${lin(c, d, "y")})\\}⟧` },
            { text: "かっこをはずして", math: `= ${A}` },
          ],
          check: { type: "poly", kind: "factor", expr: E, want: A },
        };
      },
    },
    {
      id: "abc-proof", name: "a³+b³+c³−3abc の因数分解と証明", b: 65,
      make() {
        return {
          kind: "proof",
          question: "等式 $a^3 + b^3 + c^3 - 3abc = (a + b + c)(a^2 + b^2 + c^2 - ab - bc - ca)$ を証明せよ。また、これを用いて、$a + b + c = 0$ ならば $a^3 + b^3 + c^3 = 3abc$ が成り立つことを示せ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$a^3 + b^3 = (a + b)^3 - 3ab(a + b)$ を使うと", math: "a^3 + b^3 + c^3 - 3abc = (a + b)^3 + c^3 - 3ab(a + b) - 3abc" },
            { text: "$(a + b)^3 + c^3$ にも同じ変形 $A^3 + B^3 = (A + B)^3 - 3AB(A + B)$ を使い、うしろの2項は $-3ab(a + b + c)$ とまとめる。", math: "= (a + b + c)^3 - 3(a + b)c(a + b + c) - 3ab(a + b + c)" },
            { text: "共通因数 $⟦a + b + c⟧$ でくくると", math: "= (a + b + c)\\{(a + b + c)^2 - 3(a + b)c - 3ab\\}" },
            { text: "中かっこの中を展開して整理すると", math: "= (a + b + c)(⟦a^2 + b^2 + c^2 - ab - bc - ca⟧)" },
            { text: "よって等式が成り立つ。さらに $a + b + c = 0$ のとき右辺は $⟦0⟧$ になるので、$a^3 + b^3 + c^3 - 3abc = 0$、すなわち $a^3 + b^3 + c^3 = 3abc$ が成り立つ。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "$a^3 + b^3 = (a + b)^3 - 3ab(a + b)$ などの変形を正しく使っている" },
            { pts: 3, text: "共通因数 $a + b + c$ でくくり出している" },
            { pts: 2, text: "残りの因数を $a^2 + b^2 + c^2 - ab - bc - ca$ に正しく整理している" },
            { pts: 2, text: "$a + b + c = 0$ のとき右辺が 0 になることから結論を導いている" },
          ],
          check: { type: "poly", kind: "identity", expr: "a^3 + b^3 + c^3 - 3abc", want: "(a + b + c)(a^2 + b^2 + c^2 - ab - bc - ca)" },
        };
      },
    },
  ],
};

for (const it of expandTheme.items) {
  const make = it.make;
  it.make = (ctx) => { const p = make(ctx); return { ...p, steps: safeBlanks(p.steps) }; };
}

export default [expandTheme];
