// 数学Ⅱ いろいろな式（m2-1）大問テーマ：複素数と2次方程式（流れのある大問）
// 本文の2次方程式 ① をもとに、判別式 → 解 → 1/α・α³ の計算、解と係数の関係 → 対称式の値・新しい2次方程式、
// 実数係数の2次方程式の虚数解の性質の証明まで、前の小問の結果を使いながら解き進める
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）、@{id} は前の小問の結果を使うところ（src/set.js）
import { terms, poly1, poly2 } from "../lib/tex.js";
import { Q } from "../lib/frac.js";
import { safeBlanks } from "./mA-2-perm.js";

const np = (n) => (n < 0 ? `(${n})` : `${n}`);
const sg = (k) => (k > 0 ? "+" : "-");
// a + bi の TeX（a、b は整数か Q）
const cpx = (a, b) => terms([[a, ""], [b, "i"]]);
// p ± qi の TeX
const pm = (p, q) => `${p === 0 ? "" : `${p} `}\\pm ${q === 1 ? "" : q}i`;
const SYM = {
  sq: { q: "\\alpha^2 + \\beta^2", f: (s, t) => new Q(s * s - 2 * t) },
  cube: { q: "\\alpha^3 + \\beta^3", f: (s, t) => new Q(s ** 3 - 3 * t * s) },
  frac: { q: "\\displaystyle \\frac{\\beta}{\\alpha} + \\frac{\\alpha}{\\beta}", f: (s, t) => new Q(s * s - 2 * t, t) },
};

const cpxTheme = {
  id: "m2-1-set-cpx",
  unitId: "m2-1",
  name: "複素数と2次方程式",
  description: "虚数解をもつ2次方程式を題材に、判別式・解・複素数の計算（1/α、α³）、解と係数の関係・対称式の値・2数を解とする2次方程式、虚数解の性質の証明まで（前の小問の結果を使って解き進める）",
  flow: true,
  build(r) {
    const p = r.intNot(-4, 4, [0]), q = r.int(1, 5);
    return { p, q, B: -2 * p, C: p * p + q * q, k: r.intNot(-3, 3, [0]), sym: r.pick(["sq", "cube", "frac"]) };
  },
  proofContexts: (ctx) => [ctx],
  intro: ({ B, C }) => `2次方程式 $${poly2(1, B, C)} = 0$ …① がある。①の2つの解を $\\alpha$、$\\beta$ とし、$\\alpha$ は虚部が正の方の解とする。次の問いに答えよ。`,
  items: [
    {
      id: "disc", name: "判別式と解の種類", b: 36,
      given: ({ q }) => `①の判別式は $D = ${-4 * q * q}$ である。`,
      make({ q, B, C }) {
        const D = -4 * q * q;
        return {
          question: "①の判別式 $D$ を求め、①の解の種類を答えよ。",
          answer: `$D = ${D}$、異なる2つの虚数解`,
          steps: [
            { text: `①の係数は $a = 1$、$b = ⟦${B}⟧$、$c = ⟦${C}⟧$ なので`, math: `D = b^2 - 4ac = ${np(B)}^2 - 4 \\cdot 1 \\cdot ${C} = ⟦${D}⟧` },
            { text: "$D < 0$ なので、①は異なる2つの⟦虚数解⟧をもつ。" },
          ],
          mistake: {
            claim: "$D < 0$ なので、①は解をもたない",
            wrong: `$D = ${D}$、解をもたない`,
            point: "複素数の範囲で考えると、$D < 0$ の2次方程式は異なる2つの虚数解をもつ。「実数解をもたない」と「解をもたない」は違う。",
          },
          check: { type: "cpxQuad", kind: "disc", B, C, want: String(D), sort: "異なる2つの虚数解" },
        };
      },
    },
    {
      id: "solve", name: "2次方程式を解く（虚数解）", b: 40, uses: ["disc"],
      given: ({ p, q }) => `①の解は $x = ${pm(p, q)}$ である。`,
      make({ p, q, B, C }) {
        const D = -4 * q * q, ans = pm(p, q);
        return {
          question: "①を解け。",
          answer: `$x = ${ans}$`,
          steps: [
            { text: `@{disc}、$D = ${D}$。$\\sqrt{${D}} = \\sqrt{${4 * q * q}}\\,i = ⟦${2 * q}i⟧$ なので、解の公式より`, math: `x = \\frac{${np(-B)} \\pm ${2 * q}i}{2} = ⟦${ans}⟧` },
          ],
          check: { type: "cpxQuad", kind: "roots", B, C, re: String(p), im: String(q) },
        };
      },
    },
    {
      id: "sum-prod", name: "解と係数の関係", b: 43,
      given: ({ p, C }) => `$\\alpha + \\beta = ${2 * p}$、$\\alpha\\beta = ${C}$ である。`,
      make({ p, B, C }) {
        return {
          question: "$\\alpha + \\beta$ と $\\alpha\\beta$ の値を求めよ。",
          answer: `$\\alpha + \\beta = ${2 * p}$、$\\alpha\\beta = ${C}$`,
          steps: [
            { text: "解と係数の関係より", math: `\\alpha + \\beta = -\\frac{b}{a} = -${np(B)} = ⟦${2 * p}⟧, \\quad \\alpha\\beta = \\frac{c}{a} = ⟦${C}⟧` },
          ],
          mistake: {
            claim: `$\\alpha + \\beta = \\frac{b}{a}$ と考えて、$\\alpha + \\beta = ${B}$`,
            wrong: `$\\alpha + \\beta = ${B}$、$\\alpha\\beta = ${C}$`,
            point: "解と係数の関係は $\\alpha + \\beta = -\\frac{b}{a}$、$\\alpha\\beta = \\frac{c}{a}$。和には符号のマイナスが付く。",
          },
          check: { type: "cpxQuad", kind: "sumprod", B, C, sum: String(2 * p), prod: String(C) },
        };
      },
    },
    {
      id: "recip", name: "1/α を a + bi の形に", b: 47, uses: ["solve"],
      make({ p, q, C }) {
        const ans = cpx(new Q(p, C), new Q(-q, C));
        return {
          question: "$\\displaystyle \\frac{1}{\\alpha}$ を $a + bi$（$a$、$b$ は実数）の形で表せ。",
          answer: `$\\displaystyle ${ans}$`,
          steps: [
            { text: `@{solve}、$\\alpha = ${cpx(p, q)}$。分母と分子に、分母と共役な複素数 $⟦${cpx(p, -q)}⟧$ をかける。` },
            { text: `分母は $(${cpx(p, q)})(${cpx(p, -q)}) = ${p * p} - ${q === 1 ? "i" : `(${q}i)`}^2 = ${p * p} + ${q * q} = ⟦${C}⟧$ なので`, math: `\\frac{1}{\\alpha} = \\frac{${cpx(p, -q)}}{${C}} = ⟦${ans}⟧` },
          ],
          check: { type: "cpxQuad", kind: "recip", B: -2 * p, C, want: ans },
        };
      },
    },
    {
      id: "sym", name: "対称式の値", b: 51, uses: ["sum-prod"],
      make({ p, C, sym }) {
        const s = 2 * p, t = C, S = SYM[sym], v = S.f(s, t).tex();
        const steps = [{ text: `@{sum-prod}、$\\alpha + \\beta = ${s}$、$\\alpha\\beta = ${t}$。` }];
        let mistake;
        if (sym === "sq") {
          steps.push({ text: "$\\alpha^2 + \\beta^2$ を $\\alpha + \\beta$ と $\\alpha\\beta$ で表して", math: `\\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2 - ⟦2\\alpha\\beta⟧ = ${np(s)}^2 - 2 \\cdot ${t} = ⟦${v}⟧` });
          mistake = { claim: `$\\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2$ と考えて $${np(s)}^2$`, wrong: `$${s * s}$`, point: "$(\\alpha + \\beta)^2 = \\alpha^2 + 2\\alpha\\beta + \\beta^2$ なので、$2\\alpha\\beta$ を引く必要がある。" };
        } else if (sym === "cube") {
          steps.push({ text: "$\\alpha^3 + \\beta^3$ を $\\alpha + \\beta$ と $\\alpha\\beta$ で表して", math: `\\alpha^3 + \\beta^3 = (\\alpha + \\beta)^3 - ⟦3\\alpha\\beta(\\alpha + \\beta)⟧ = ${np(s)}^3 - 3 \\cdot ${t} \\cdot ${np(s)} = ⟦${v}⟧` });
          mistake = { claim: `$\\alpha^3 + \\beta^3 = (\\alpha + \\beta)^3 - 3\\alpha\\beta$ と考えて $${np(s)}^3 - 3 \\cdot ${t}$`, wrong: `$${s ** 3 - 3 * t}$`, point: "$(\\alpha + \\beta)^3 = \\alpha^3 + \\beta^3 + 3\\alpha\\beta(\\alpha + \\beta)$ なので、引くのは $3\\alpha\\beta(\\alpha + \\beta)$。" };
        } else {
          steps.push({ text: "通分して、分子を $\\alpha + \\beta$ と $\\alpha\\beta$ で表す。", math: `\\frac{\\beta}{\\alpha} + \\frac{\\alpha}{\\beta} = \\frac{\\alpha^2 + \\beta^2}{\\alpha\\beta} = \\frac{(\\alpha + \\beta)^2 - 2\\alpha\\beta}{\\alpha\\beta} = \\frac{⟦${s * s - 2 * t}⟧}{${t}} = ⟦${v}⟧` });
          mistake = { claim: `通分したあと分母 $\\alpha\\beta$ を忘れて、$\\alpha^2 + \\beta^2 = ${s * s - 2 * t}$ を答えにした`, wrong: `$${s * s - 2 * t}$`, point: "$\\frac{\\beta}{\\alpha} + \\frac{\\alpha}{\\beta} = \\frac{\\alpha^2 + \\beta^2}{\\alpha\\beta}$ なので、最後に $\\alpha\\beta$ で割る。" };
        }
        return {
          question: `$${S.q}$ の値を求めよ。`,
          answer: `$${v}$`,
          steps,
          mistake,
          check: { type: "cpxQuad", kind: "sym", B: -2 * p, C, sym, want: v },
        };
      },
    },
    {
      id: "new-eq", name: "2数を解とする2次方程式", b: 55, uses: ["sum-prod"],
      make({ p, C, k }) {
        const s = 2 * p, t = C, S = s + 2 * k, P = t + k * s + k * k, eq = `${poly2(1, -S, P)} = 0`;
        const a = `\\alpha ${sg(k)} ${Math.abs(k)}`, b = `\\beta ${sg(k)} ${Math.abs(k)}`;
        return {
          question: `2つの数 $${a}$、$${b}$ を解とする2次方程式を1つ作れ。ただし、$x^2$ の係数は $1$ とする。`,
          answer: `$${eq}$`,
          steps: [
            { text: `@{sum-prod}、$\\alpha + \\beta = ${s}$、$\\alpha\\beta = ${t}$。` },
            { text: "2数の和は", math: `(${a}) + (${b}) = (\\alpha + \\beta) ${sg(k)} ${2 * Math.abs(k)} = ⟦${S}⟧` },
            { text: "2数の積は", math: `(${a})(${b}) = \\alpha\\beta ${sg(k)} ${Math.abs(k)}(\\alpha + \\beta) + ${k * k} = ⟦${P}⟧` },
            { text: `和が $${S}$、積が $${P}$ の2数を解とする2次方程式は $x^2 - (\\text{和})x + (\\text{積}) = 0$ なので $${eq}$。` },
          ],
          why: {
            question: "2つの数 $m$、$n$ を解とする2次方程式として、$x^2 - (m + n)x + mn = 0$ を使ってよいのはなぜか。説明せよ。",
            answer: "$x^2 - (m + n)x + mn = (x - m)(x - n)$ と因数分解できるので、この式は $x = m$ のときも $x = n$ のときも $0$ になる。よって $m$、$n$ はこの2次方程式の解であり、2次方程式の解は2つまでなので、解はちょうど $m$、$n$ になる。",
            rubric: [
              { pts: 4, text: "$x^2 - (m + n)x + mn = (x - m)(x - n)$ と因数分解できることを述べている" },
              { pts: 3, text: "$x = m$、$x = n$ を代入すると $0$ になることを述べている" },
              { pts: 3, text: "解がちょうど $m$、$n$ であると結論づけている" },
            ],
          },
          check: { type: "cpxQuad", kind: "neweq", B: -2 * p, C, k, want: eq },
        };
      },
    },
    {
      id: "power", name: "割り算を使って α³ を求める", b: 60, uses: ["solve"],
      make({ p, q, B, C }) {
        const a1 = B * B - C, a0 = B * C, R = poly1(a1, a0), ans = cpx(a1 * p + a0, a1 * q);
        return {
          question: `$x^3$ を①の左辺 $${poly2(1, B, C)}$ で割ったときの余りを求めよ。また、それを用いて $\\alpha^3$ の値を $a + bi$（$a$、$b$ は実数）の形で表せ。`,
          answer: `余り $${R}$、$\\alpha^3 = ${ans}$`,
          steps: [
            { text: "割り算をすると", math: `x^3 = (${poly2(1, B, C)})(⟦${poly1(1, -B)}⟧) + ⟦${R}⟧` },
            { text: `$\\alpha$ は①の解なので $${poly2(1, B, C, "\\alpha")} = ⟦0⟧$。上の式に $x = \\alpha$ を代入すると、商の部分は $0$ になる。` },
            { text: `@{solve}、$\\alpha = ${cpx(p, q)}$ なので`, math: `\\alpha^3 = ${poly1(a1, a0, `(${cpx(p, q)})`)} = ⟦${ans}⟧` },
          ],
          check: { type: "cpxQuad", kind: "power", B, C, rem: R, want: ans },
        };
      },
    },
    {
      id: "conj-proof", name: "虚数解の共役も解であることの証明", b: 66,
      make() {
        return {
          kind: "proof",
          question: "①のように係数がすべて実数である2次方程式 $ax^2 + bx + c = 0$ が虚数解 $z$ をもつとき、$z$ と共役な複素数 $\\overline{z}$ もこの方程式の解であることを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$z$ は解なので", math: "az^2 + bz + c = 0" },
            { text: "両辺の共役な複素数をとる。共役な複素数について $\\overline{z_1 + z_2} = \\overline{z_1} + \\overline{z_2}$、$\\overline{z_1 z_2} = \\overline{z_1}\\,\\overline{z_2}$ が成り立ち、実数 $a$ は $\\overline{a} = a$ なので", math: "\\overline{az^2 + bz + c} = ⟦a\\overline{z}^2 + b\\overline{z} + c⟧" },
            { text: "右辺は $\\overline{0} = 0$ なので", math: "a\\overline{z}^2 + b\\overline{z} + c = 0" },
            { text: "よって、$\\overline{z}$ もこの方程式の解である。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "$az^2 + bz + c = 0$ の両辺の共役な複素数をとっている" },
            { pts: 4, text: "和・積の共役の性質と、係数が実数であること（$\\overline{a} = a$ など）を使っている" },
            { pts: 3, text: "$a\\overline{z}^2 + b\\overline{z} + c = 0$ を示し、結論を述べている" },
          ],
          check: { type: "cpxQuad", kind: "conjProof" },
        };
      },
    },
  ],
};

// 空欄の答え（3文字以上）が問題文や本文のほかの場所に見えるときは、空欄にしない
for (const it of cpxTheme.items) {
  const make = it.make;
  it.make = (ctx) => {
    const p = make(ctx);
    const unq = (s) => s && s.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && p.question.includes(x) ? x : whole));
    return { ...p, steps: safeBlanks(p.steps.map((s) => ({ ...s, text: unq(s.text), ...(s.math ? { math: unq(s.math) } : {}) }))) };
  };
}

export default [cpxTheme];
