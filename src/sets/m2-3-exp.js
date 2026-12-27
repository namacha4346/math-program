// 数学Ⅱ 指数関数・対数関数（m2-3）大問テーマ：指数の拡張と指数関数（流れのある大問）
// 本文の関数 f(x) = b^x と数 X をもとに、有理数の指数の値 → X を累乗で表す → 大小比較・方程式 → 不等式、
// 置き換えによる方程式 → 最小値、累乗根の性質の証明まで、前の小問の結果を使いながら解き進める
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）、@{id} は前の小問の結果を使うところ（src/set.js）
import { terms } from "../lib/tex.js";
import { Q } from "../lib/frac.js";
import { safeBlanks } from "./mA-2-perm.js";

// n 乗根（n = 2 は √）
const rt = (n, inner) => (n === 2 ? `\\sqrt{${inner}}` : `\\sqrt[${n}]{${inner}}`);
// c^e（e は整数、1 なら c）
const pw = (c, e) => (e === 1 ? `${c}` : `${c}^{${e}}`);
// c^q（q は Q）
const pq = (c, q) => (Q.of(q).eq(1) ? `${c}` : `${c}^{${Q.of(q).tex()}}`);
// c^m の値（m が負なら分数）
// 係数つきの b^x の式（係数と底の数字がつながらないよう \cdot を入れる）
const bx = (b, list) => terms(list.map(([k, v]) => [k, v === "" ? "" : Math.abs(k) === 1 ? v : `\\cdot ${v}`])).replace(/(\d) \\cdot/g, "$1 \\cdot");
const powVal = (c, m) => (m >= 0 ? `${c ** m}` : `\\frac{1}{${c ** -m}}`);

const expTheme = {
  id: "m2-3-set-exp",
  unitId: "m2-3",
  name: "指数の拡張と指数関数",
  description: "関数 f(x) = b^x と累乗根を含む数 X を題材に、有理数の指数の値、指数法則、累乗根を含む数の大小、指数方程式・指数不等式、置き換えによる方程式と最小値、累乗根の性質の証明まで（前の小問の結果を使って解き進める）",
  flow: true,
  build(r) {
    for (;;) {
      const c = r.pick([2, 3]), k = r.pick([2, 3]), b = c ** k;
      // f(m/k) の値（m は k の倍数でない）
      const m = r.pick([-2, -1, 1, 2, 4, 5].filter((v) => v % k !== 0));
      if (new Q(b * m, k).eq(m >= 0 ? c ** m : new Q(1, c ** -m))) continue; // 誤答（b × m/k）が正しい値と同じ
      // X = ³√(c^e1) × √(c^e2) ÷ c^e3 = c^q
      const e1 = r.pick([1, 2, 4, 5]), e2 = r.pick([1, 3, 5]), e3 = r.pick([1, 2]);
      const q = new Q(e1, 3).add(new Q(e2, 2)).sub(e3);
      // 大小比較の2数：⁴√(c^y) = c^(y/4)、c / ⁶√(c^z) = c^(1 - z/6)
      const y = r.pick([1, 3, 5, 7]), z = r.pick([1, 5, 7]);
      const ey = new Q(y, 4), ez = new Q(1).sub(new Q(z, 6));
      if (q.eq(ey) || q.eq(ez) || ey.eq(ez)) continue;
      // 置き換えの方程式：t = b^x の解 t1 = c^i（正）と -d（負）
      const i = r.int(1, k + 1), d = r.int(1, 3), t1 = c ** i;
      if (t1 === d || i % k === 0) continue;
      // 最小値：y = b^{2x} - 2p b^x + s（p = c^j）
      const j = r.int(1, 2), p = c ** j, s = p * p + r.intNot(-6, 6, [0]);
      return { c, k, b, m, e1, e2, e3, q, y, z, ey, ez, i, d, t1, j, p, s };
    }
  },
  proofContexts: (ctx) => [ctx],
  intro: ({ b, c, e1, e2, e3 }) => `関数 $f(x) = ${b}^{x}$ と、数 $X = ${rt(3, pw(c, e1))} \\times ${rt(2, pw(c, e2))} \\div ${pw(c, e3)}$ がある。次の問いに答えよ。`,
  items: [
    {
      id: "value", name: "有理数の指数の値", b: 36,
      make({ b, c, k, m }) {
        const x = new Q(m, k), ans = powVal(c, m);
        return {
          question: `$f\\left(${x.tex()}\\right)$ の値を求めよ。`,
          answer: `$${ans}$`,
          steps: [
            { text: `$${b} = ${pw(c, k)}$ なので、指数法則 $(a^r)^s = a^{rs}$ を使う。` },
            { text: "代入して", math: `f\\left(${x.tex()}\\right) = ${b}^{${x.tex()}} = \\left(${pw(c, k)}\\right)^{${x.tex()}} = ${c}^{⟦${k} \\times ${x.tex().replace(/^-/, "(-")}${m < 0 ? ")" : ""}⟧}` },
            pw(c, m) === ans ? { text: `よって値は $⟦${ans}⟧$ である。` } : { text: "よって", math: `${pw(c, m)} = ⟦${ans}⟧` },
          ],
          mistake: {
            claim: `$${b}^{${x.tex()}}$ を $${b} \\times ${x.tex().replace(/^-/, "(-")}${m < 0 ? ")" : ""}$ と計算した`,
            wrong: `$${new Q(b * m, k).tex()}$`,
            point: `$a^{r}$ は $a$ に $r$ を掛けた数ではない。$${b} = ${pw(c, k)}$ と表して、指数法則 $(a^r)^s = a^{rs}$ を使う。`,
          },
          check: { type: "expoFn", kind: "value", b, x: x.tex(), ans },
        };
      },
    },
    {
      id: "law", name: "指数法則と累乗根", b: 40,
      given: ({ c, q }) => `$X = ${pq(c, q)}$ である。`,
      make({ c, e1, e2, e3, q }) {
        return {
          question: `$X$ を $${c}^{r}$（$r$ は有理数）の形で表せ。`,
          answer: `$X = ${pq(c, q)}$`,
          steps: [
            { text: "累乗根を有理数の指数で表すと", math: `${rt(3, pw(c, e1))} = ${c}^{\\frac{${e1}}{3}},\\quad ${rt(2, pw(c, e2))} = ${c}^{\\frac{${e2}}{2}}` },
            { text: "指数法則 $a^r a^s = a^{r+s}$、$a^r \\div a^s = a^{r-s}$ より", math: `X = ${c}^{\\frac{${e1}}{3} + \\frac{${e2}}{2} - ${e3}} = ⟦${pq(c, q)}⟧` },
          ],
          check: { type: "expoFn", kind: "law", c, e: [e1, e2, e3], ans: pq(c, q) },
        };
      },
    },
    {
      id: "compare", name: "累乗根を含む数の大小", b: 44, uses: ["law"],
      make({ c, q, y, z, ey, ez }) {
        const Y = rt(4, pw(c, y)), Z = `\\frac{${c}}{${rt(6, pw(c, z))}}`;
        const list = [["X", q], [Y, ey], [Z, ez]].sort((u, v) => u[1].cmp(v[1]));
        const tw = (e) => e.mul(12);
        return {
          question: `$X$、$${Y}$、$${Z}$ を小さい順に並べよ。`,
          answer: `$${list.map((u) => u[0]).join(" < ")}$`,
          steps: [
            { text: `@{law}、$X = ${pq(c, q)}$。ほかの2数も $${c}$ の累乗で表すと`, math: `${Y} = ${pq(c, ey)},\\quad ${Z} = ${c}^{1 - \\frac{${z}}{6}} = ${pq(c, ez)}` },
            { text: `底 $${c}$ は $1$ より大きいので、指数が大きいほど値は大きい。指数を分母 $12$ でそろえると`, math: `${q.tex()} = \\frac{${tw(q).tex()}}{12},\\quad ${ey.tex()} = \\frac{${tw(ey).tex()}}{12},\\quad ${ez.tex()} = \\frac{${tw(ez).tex()}}{12}` },
            { text: "よって小さい順に", math: `⟦${list.map((u) => u[0]).join(" < ")}⟧` },
          ],
          check: { type: "expoFn", kind: "compare", X: pq(c, q), nums: ["X", Y, Z], ans: list.map((u) => u[0]) },
        };
      },
    },
    {
      id: "eq", name: "指数方程式", b: 48, uses: ["law"],
      given: ({ c, q, k }) => `方程式 $f(x) = X$ の解は $x = ${q.div(k).tex()}$ である。`,
      make({ b, c, k, q }) {
        const x0 = q.div(k);
        return {
          question: "方程式 $f(x) = X$ を解け。",
          answer: `$x = ${x0.tex()}$`,
          steps: [
            { text: `@{law}、$X = ${pq(c, q)}$。また $${b} = ${pw(c, k)}$ なので $f(x) = ${b}^{x} = ${c}^{${k}x}$。` },
            { text: "両辺の底をそろえると", math: `${c}^{${k}x} = ${pq(c, q)}` },
            { text: "指数を比べて", math: `${k}x = ${q.tex()} \\quad \\text{より} \\quad x = ⟦${x0.tex()}⟧` },
          ],
          check: { type: "expoFn", kind: "eq", b, X: pq(c, q), ans: x0.tex() },
        };
      },
    },
    {
      id: "ineq", name: "指数不等式", b: 52, uses: ["eq"],
      make({ b, c, k, q }) {
        const x0 = q.div(k), v = x0.neg();
        return {
          question: `不等式 $\\left(\\frac{1}{${b}}\\right)^{x} < X$ を解け。`,
          answer: `$x > ${v.tex()}$`,
          steps: [
            { text: `@{eq}、$X = ${b}^{${x0.tex()}} = \\left(\\frac{1}{${b}}\\right)^{${v.tex()}}$ なので、不等式は次のようになる。`, math: `\\left(\\frac{1}{${b}}\\right)^{x} < \\left(\\frac{1}{${b}}\\right)^{${v.tex()}}` },
            { text: "底 $\\frac{1}{" + b + "}$ は $0$ より大きく $1$ より小さいので、指数が大きいほど値は小さい。よって不等号の向きが変わり", math: `x > ⟦${v.tex()}⟧` },
          ],
          mistake: {
            claim: "指数を比べるときに、不等号の向きをそのままにした",
            wrong: `$x < ${v.tex()}$`,
            point: "底が $0$ と $1$ の間の指数関数は減少する。指数を比べるときは不等号の向きが変わる。",
          },
          check: { type: "expoFn", kind: "ineq", b, X: pq(c, q), ans: `x > ${v.tex()}` },
        };
      },
    },
    {
      id: "quad", name: "置き換えによる指数方程式", b: 56,
      given: ({ b }) => `$t = ${b}^{x}$ とおくと $t > 0$ で、$${b}^{2x} = t^2$ である。`,
      make({ b, c, k, i, d, t1 }) {
        const eq = bx(b, [[1, `${b}^{2x}`], [-(t1 - d), `${b}^{x}`], [-t1 * d, ""]]), x0 = new Q(i, k);
        return {
          question: `方程式 $${eq} = 0$ を解け。`,
          answer: `$x = ${x0.tex()}$`,
          steps: [
            { text: `$t = ${b}^{x}$ とおくと $t > 0$ で、$${b}^{2x} = (${b}^{x})^2 = t^2$ なので`, math: `${terms([[1, "t^2"], [-(t1 - d), "t"], [-t1 * d, ""]])} = 0` },
            { text: "左辺を因数分解して", math: `(t - ${t1})(t + ${d}) = 0` },
            { text: `$t > 0$ なので $t = ⟦${t1}⟧$。$${b}^{x} = ${pw(c, i)}$ で、$${b} = ${pw(c, k)}$ より $${c}^{${k}x} = ${pw(c, i)}$。よって $x = ⟦${x0.tex()}⟧$。` },
          ],
          why: {
            question: `$t = -${d}$ を解から除いてよいのはなぜか。説明せよ。`,
            answer: `$t = ${b}^{x}$ で、指数関数 $${b}^{x}$ の値はどんな実数 $x$ に対しても正である。よって $t = ${b}^{x} = -${d}$ となる実数 $x$ はなく、$t = -${d}$ からは解が得られない。`,
            rubric: [
              { pts: 4, text: `$${b}^{x} > 0$（指数関数の値は常に正）であることを述べている` },
              { pts: 3, text: `$${b}^{x} = -${d}$ となる実数 $x$ がないことを述べている` },
              { pts: 3, text: "だから解から除くと結論づけている" },
            ],
          },
          check: { type: "expoFn", kind: "quad", eq, ans: x0.tex() },
        };
      },
    },
    {
      id: "minval", name: "置き換えによる最小値", b: 61, uses: ["quad"],
      make({ b, c, k, j, p, s }) {
        const fx = bx(b, [[1, `${b}^{2x}`], [-2 * p, `${b}^{x}`], [s, ""]]), x0 = new Q(j, k), mn = s - p * p;
        return {
          question: `関数 $y = ${fx}$ の最小値と、そのときの $x$ の値を求めよ。`,
          answer: `$x = ${x0.tex()}$ のとき最小値 $${mn}$`,
          steps: [
            { text: `@{quad}、$t = ${b}^{x}$ とおくと $t > 0$ で、$${b}^{2x} = t^2$。よって`, math: `y = ${terms([[1, "t^2"], [-2 * p, "t"], [s, ""]])} = (t - ${p})^2 ${mn < 0 ? "-" : "+"} ${Math.abs(mn)}` },
            { text: `$t > 0$ の範囲で、$y$ は $t = ${p}$ のとき最小値 $⟦${mn}⟧$ をとる。` },
            { text: `$${b}^{x} = ${pw(c, j)}$ で、$${b} = ${pw(c, k)}$ より $${c}^{${k}x} = ${pw(c, j)}$。よって $x = ⟦${x0.tex()}⟧$。` },
          ],
          mistake: {
            claim: `$${b}^{x} = ${pw(c, j)}$ から、そのまま $x = ${j}$ とした`,
            wrong: `$x = ${j}$ のとき最小値 $${mn}$`,
            point: `底 $${b}$ と $${c}$ は違う。$${b} = ${pw(c, k)}$ と表して底をそろえてから指数を比べる。`,
          },
          check: { type: "expoFn", kind: "minval", fx, x: x0.tex(), min: String(mn) },
        };
      },
    },
    {
      id: "root-proof", name: "累乗根の性質の証明", b: 66,
      make() {
        return {
          kind: "proof",
          question: "$a > 0$、$b > 0$、$n$ を2以上の整数とするとき、$\\sqrt[n]{a}\\sqrt[n]{b} = \\sqrt[n]{ab}$ であることを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$\\sqrt[n]{ab}$ は、$n$ 乗すると $ab$ になる正の数である。そこで、左辺が正であることと、$n$ 乗すると $ab$ になることを示す。" },
            { text: "$\\sqrt[n]{a} > 0$、$\\sqrt[n]{b} > 0$ なので、$\\sqrt[n]{a}\\sqrt[n]{b} > 0$。また指数法則 $(xy)^n = x^n y^n$ より", math: "\\left(\\sqrt[n]{a}\\sqrt[n]{b}\\right)^n = \\left(\\sqrt[n]{a}\\right)^n\\left(\\sqrt[n]{b}\\right)^n = ⟦ab⟧" },
            { text: "よって $\\sqrt[n]{a}\\sqrt[n]{b}$ は $n$ 乗すると $ab$ になる正の数であり、そのような正の数はただ1つなので、$\\sqrt[n]{a}\\sqrt[n]{b} = \\sqrt[n]{ab}$。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "$\\sqrt[n]{ab}$ が「$n$ 乗して $ab$ になる正の数」であることを使っている" },
            { pts: 4, text: "左辺が正で、$n$ 乗すると $ab$ になることを示している" },
            { pts: 3, text: "正の $n$ 乗根がただ1つであることから結論づけている" },
          ],
          check: { type: "expoFn", kind: "rootProof" },
        };
      },
    },
  ],
};

// 空欄の答え（3文字以上）が問題文に見えるときは、空欄にしない
for (const it of expTheme.items) {
  const make = it.make;
  it.make = (ctx) => {
    const p = make(ctx);
    const unq = (s) => s && s.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && p.question.includes(x) ? x : whole));
    return { ...p, steps: safeBlanks(p.steps.map((s) => ({ ...s, text: unq(s.text), ...(s.math ? { math: unq(s.math) } : {}) }))) };
  };
}

export default [expTheme];
