// 数学Ⅱ いろいろな式（m2-1）大問テーマ：剰余の定理・因数定理と高次方程式（流れのある大問）
// 本文の3次式 P(x) をもとに、剰余の定理 → 整数解 → 因数分解 → 3次方程式を解く → 2次式で割った余り、
// 3次方程式の解と係数の関係、虚数解から係数を決める、因数定理の証明まで、前の小問の結果を使いながら解き進める
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）、@{id} は前の小問の結果を使うところ（src/set.js）
import { terms, poly1, poly2, factor } from "../lib/tex.js";
import { safeBlanks } from "./mA-2-perm.js";

const np = (n) => (n < 0 ? `(${n})` : `${n}`);
const poly3 = (a, b, c) => terms([[1, "x^3"], [a, "x^2"], [b, "x"], [c, ""]]);
// u ± vi の TeX
const pm = (u, v) => `${u === 0 ? "" : `${u} `}\\pm ${v === 1 ? "" : v}i`;
// 係数 [1, A, B, C] の3次式に x を代入した式（例：(-2)^3 - 3 \cdot (-2)^2 + 4 \cdot (-2) - 6）
function subst(cf, x) {
  const pw = [`${np(x)}^3`, `${np(x)}^2`, np(x), ""];
  let out = "";
  cf.forEach((c, i) => {
    if (!c) return;
    const a = Math.abs(c), body = i === 3 ? `${a}` : a === 1 ? pw[i] : `${a} \\cdot ${pw[i]}`;
    out += out === "" ? (c < 0 ? "-" : "") + body : (c < 0 ? " - " : " + ") + body;
  });
  return out;
}
const val = (cf, x) => cf.reduce((t, c) => t * x + c, 0);

const remTheme = {
  id: "m2-1-set-rem",
  unitId: "m2-1",
  name: "剰余の定理・因数定理と高次方程式",
  description: "3次式 P(x) を題材に、剰余の定理・因数定理で整数解を見つけて因数分解し、3次方程式を解く。2次式で割った余り、3次方程式の解と係数の関係、虚数解から係数を決める問題、因数定理の証明まで（前の小問の結果を使って解き進める）",
  flow: true,
  build(r) {
    for (;;) {
      const rt = r.intNot(-3, 3, [0]), u = r.int(-2, 2), v = r.int(1, 3), d = r.intNot(-3, 3, [0, rt]), s = r.intNot(-3, 3, [0, rt]);
      const p = -2 * u, q = u * u + v * v, A = p - rt, B = q - p * rt, C = -q * rt;
      // 剰余の定理の誤答（P(-d)）が正しい答えと同じになる設定、和の符号の誤答が同じになる設定は使わない
      if (d * d + B === 0 || A === 0) continue;
      return { rt, u, v, d, s, p, q, A, B, C };
    }
  },
  proofContexts: (ctx) => [ctx],
  intro: ({ A, B, C }) => `整式 $P(x) = ${poly3(A, B, C)}$ がある。次の問いに答えよ。`,
  items: [
    {
      id: "rem", name: "剰余の定理で余りを求める", b: 36,
      given: ({ A, B, C, d }) => `$P(${d}) = ${val([1, A, B, C], d)}$ である。`,
      make({ A, B, C, d }) {
        const cf = [1, A, B, C], R = val(cf, d);
        return {
          question: `$P(x)$ を $${factor(d).replace(/^\(|\)$/g, "")}$ で割ったときの余りを求めよ。`,
          answer: `$${R}$`,
          steps: [
            { text: `剰余の定理より、$P(x)$ を $x - a$ で割った余りは $P(a)$。ここでは $a = ⟦${d}⟧$ なので`, math: `P(${d}) = ${subst(cf, d)} = ⟦${R}⟧` },
          ],
          mistake: {
            claim: `$x ${d > 0 ? "-" : "+"} ${Math.abs(d)}$ の符号をそのまま使って、余りを $P(${-d})$ と計算した`,
            wrong: `$${val(cf, -d)}$`,
            point: `$x - a$ で割った余りは $P(a)$。$x ${d > 0 ? "-" : "+"} ${Math.abs(d)} = x - (${d})$ なので、代入するのは $x = ${d}$。`,
          },
          check: { type: "highEq", kind: "rem", cf, d, want: String(R) },
        };
      },
    },
    {
      id: "root", name: "因数定理で整数解を見つける", b: 40,
      given: ({ rt }) => `$x = ${rt}$ は $P(x) = 0$ の解である。`,
      make({ A, B, C, rt }) {
        const cf = [1, A, B, C];
        return {
          question: "$P(x) = 0$ は整数の解をただ1つもつ。その解を求めよ。",
          answer: `$x = ${rt}$`,
          steps: [
            { text: `整数の解は、定数項 $${C}$ の約数（正と負）のどれかである。これらを順に代入して調べる。` },
            { text: `$x = ${rt}$ のとき`, math: `P(${rt}) = ${subst(cf, rt)} = ⟦0⟧` },
            { text: `よって、$x = ${rt}$ が解である。` },
          ],
          check: { type: "highEq", kind: "root", cf, want: String(rt) },
        };
      },
    },
    {
      id: "factor", name: "因数分解する", b: 44, uses: ["root"],
      given: ({ rt, p, q }) => `$P(x) = ${factor(rt)}(${poly2(1, p, q)})$ と因数分解できる。`,
      make({ A, B, C, rt, p, q }) {
        const ans = `${factor(rt)}(${poly2(1, p, q)})`, k = factor(rt).replace(/^\(|\)$/g, "");
        return {
          question: "$P(x)$ を、係数が実数の範囲で因数分解せよ。",
          answer: `$P(x) = ${ans}$`,
          steps: [
            { text: `@{root}、$P(${rt}) = 0$。因数定理より、$P(x)$ は $⟦${k}⟧$ で割り切れる。` },
            { text: `$P(x)$ を $${k}$ で割ると、商は $⟦${poly2(1, p, q)}⟧$、余りは $0$ なので`, math: `P(x) = ⟦${ans}⟧` },
            { text: `$${poly2(1, p, q)}$ は判別式 $${p * p - 4 * q}$ が負なので、実数の範囲ではこれ以上因数分解できない。` },
          ],
          check: { type: "highEq", kind: "factor", cf: [1, A, B, C], want: ans },
        };
      },
    },
    {
      id: "solve", name: "3次方程式を解く", b: 48, uses: ["factor"],
      given: ({ rt, u, v }) => `$P(x) = 0$ の解は $x = ${rt},\\ ${pm(u, v)}$ である。`,
      make({ A, B, C, rt, u, v, p, q }) {
        const D = p * p - 4 * q, ans = `x = ${rt},\\ ${pm(u, v)}`;
        return {
          question: "方程式 $P(x) = 0$ を解け。",
          answer: `$${ans}$`,
          steps: [
            { text: `@{factor}、$P(x) = ${factor(rt)}(${poly2(1, p, q)})$。` },
            { text: `$P(x) = 0$ より、$${factor(rt).replace(/^\(|\)$/g, "")} = 0$ または $${poly2(1, p, q)} = 0$。後者を解の公式で解くと`, math: `x = \\frac{${-p === 0 ? "" : `${-p} `}\\pm \\sqrt{${D}}}{2} = \\frac{${-p === 0 ? "" : `${-p} `}\\pm ${2 * v}i}{2} = ⟦${pm(u, v)}⟧` },
            { text: `よって、解は $x = ${rt}$、$${pm(u, v)}$。` },
          ],
          check: { type: "highEq", kind: "solve", cf: [1, A, B, C], real: String(rt), re: String(u), im: String(v) },
        };
      },
    },
    {
      id: "rem-quad", name: "2次式で割った余り", b: 52, uses: ["rem", "root"],
      make({ A, B, C, rt, d, p, q }) {
        const cf = [1, A, B, C], Pd = val(cf, d), a = d * d + p * d + q, b = -a * rt, R = poly1(a, b);
        return {
          question: `$P(x)$ を $${factor(rt)}${factor(d)}$ で割ったときの余りを求めよ。`,
          answer: `$${R}$`,
          steps: [
            { text: "2次式で割った余りは1次以下の式なので、商を $S(x)$、余りを $ax + b$ とおくと", math: `P(x) = ${factor(rt)}${factor(d)}S(x) + ax + b` },
            { text: `@{root}、$P(${rt}) = 0$。@{rem}、$P(${d}) = ${Pd}$。$x = ${rt}$、$${d}$ を代入すると`, math: `\\begin{cases} ${terms([[rt, "a"], [1, "b"]])} = 0 \\\\ ${terms([[d, "a"], [1, "b"]])} = ${Pd} \\end{cases}` },
            { text: `これを解いて $a = ⟦${a}⟧$、$b = ⟦${b}⟧$。よって、余りは $${R}$。` },
          ],
          mistake: {
            claim: `剰余の定理から、余りは $P(${d}) = ${Pd}$ だと考えた`,
            wrong: `$${Pd}$`,
            point: `$P(${d})$ は $${factor(d).replace(/^\(|\)$/g, "")}$ で割った余り。2次式で割った余りは1次以下なので $ax + b$ とおき、2つの条件から $a$、$b$ を決める。`,
          },
          why: {
            question: "2次式で割ったときの余りを $ax + b$ とおいてよいのはなぜか。説明せよ。",
            answer: "整式の割り算では、余りの次数は割る式の次数より小さい。割る式は2次式なので、余りは1次以下の式であり、$ax + b$（$a = 0$ のときは定数）と表せる。",
            rubric: [
              { pts: 4, text: "余りの次数は割る式の次数より小さいことを述べている" },
              { pts: 3, text: "割る式が2次式なので、余りは1次以下であることを述べている" },
              { pts: 3, text: "1次以下の式は $ax + b$ と表せる（定数の場合も含む）と結論づけている" },
            ],
          },
          check: { type: "highEq", kind: "remq", cf, rt, d, want: R },
        };
      },
    },
    {
      id: "sym3", name: "3次方程式の解と係数の関係", b: 56, uses: ["solve"],
      make({ A, B, C, rt, u, v }) {
        const ans = `$x_1 + x_2 + x_3 = ${-A}$、$x_1x_2 + x_2x_3 + x_3x_1 = ${B}$、$x_1x_2x_3 = ${-C}$`;
        return {
          question: "$P(x) = 0$ の3つの解を $x_1$、$x_2$、$x_3$ とするとき、$x_1 + x_2 + x_3$、$x_1x_2 + x_2x_3 + x_3x_1$、$x_1x_2x_3$ の値を求めよ。",
          answer: ans,
          steps: [
            { text: "3次方程式 $ax^3 + bx^2 + cx + d = 0$ の解と係数の関係より", math: `x_1 + x_2 + x_3 = -\\frac{b}{a} = ⟦${-A}⟧, \\quad x_1x_2 + x_2x_3 + x_3x_1 = \\frac{c}{a} = ⟦${B}⟧, \\quad x_1x_2x_3 = -\\frac{d}{a} = ⟦${-C}⟧` },
            { text: `@{solve}、解は $${rt}$、$${pm(u, v)}$。たとえば和は $${rt} + ${np(2 * u)} = ${-A}$ となり、確かに一致する。` },
          ],
          mistake: {
            claim: `係数をそのまま使って $x_1 + x_2 + x_3 = ${A}$ とした`,
            wrong: `$x_1 + x_2 + x_3 = ${A}$、$x_1x_2 + x_2x_3 + x_3x_1 = ${B}$、$x_1x_2x_3 = ${-C}$`,
            point: "3つの解の和は $-\\frac{b}{a}$、積は $-\\frac{d}{a}$。符号のマイナスを忘れない。",
          },
          check: { type: "highEq", kind: "sym3", cf: [1, A, B, C], sum: String(-A), pair: String(B), prod: String(-C) },
        };
      },
    },
    {
      id: "coef", name: "虚数解から係数を決める", b: 60, uses: ["solve"],
      make({ A, B, C, u, v, s, p, q }) {
        const a = p - s, b = q - p * s, c = -q * s, Qx = poly2(1, p, q);
        return {
          question: `$P(x) = 0$ の虚数解の1つを $\\alpha$ とする。実数の定数 $a$、$b$、$c$ について、3次方程式 $x^3 + ax^2 + bx + c = 0$ が $x = \\alpha$ と $x = ${s}$ を解にもつとき、$a$、$b$、$c$ の値を求めよ。`,
          answer: `$a = ${a}$、$b = ${b}$、$c = ${c}$`,
          steps: [
            { text: `@{solve}、$\\alpha = ${pm(u, v)}$（どちらか）。` },
            { text: "係数が実数なので、$\\alpha$ と共役な複素数 $\\overline{\\alpha}$ も解になる。$\\alpha$、$\\overline{\\alpha}$ を解とする2次方程式は", math: `x^2 - (\\alpha + \\overline{\\alpha})x + \\alpha\\overline{\\alpha} = ⟦${Qx}⟧ = 0` },
            { text: `3つの解は $${s}$、$\\alpha$、$\\overline{\\alpha}$ なので`, math: `x^3 + ax^2 + bx + c = ${factor(s)}(${Qx}) = ⟦${poly3(a, b, c)}⟧` },
            { text: `係数を比べて、$a = ⟦${a}⟧$、$b = ⟦${b}⟧$、$c = ⟦${c}⟧$。` },
          ],
          check: { type: "highEq", kind: "coef", cf: [1, A, B, C], s, a: String(a), b: String(b), c: String(c) },
        };
      },
    },
    {
      id: "factor-proof", name: "因数定理の証明", b: 66,
      make() {
        return {
          kind: "proof",
          question: "$P(x)$ のような整式 $F(x)$ と定数 $k$ について、$F(k) = 0$ ならば $F(x)$ は $x - k$ で割り切れること（因数定理）を証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$F(x)$ を $x - k$ で割ったときの商を $S(x)$、余りを $R$ とする。割る式は1次式なので、余り $R$ は⟦定数⟧で", math: "F(x) = (x - k)S(x) + R" },
            { text: "両辺に $x = k$ を代入すると", math: "F(k) = 0 \\cdot S(k) + R = ⟦R⟧" },
            { text: "$F(k) = 0$ なので $R = 0$。よって、$F(x) = (x - k)S(x)$ となり、$F(x)$ は $x - k$ で割り切れる。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "$F(x) = (x - k)S(x) + R$ とおき、余り $R$ が定数であることを述べている" },
            { pts: 4, text: "$x = k$ を代入して $F(k) = R$ を導いている" },
            { pts: 3, text: "$F(k) = 0$ から $R = 0$ を示し、割り切れると結論づけている" },
          ],
          check: { type: "highEq", kind: "factorProof" },
        };
      },
    },
  ],
};

// 空欄の答え（3文字以上）が問題文に見えるときは、空欄にしない
for (const it of remTheme.items) {
  const make = it.make;
  it.make = (ctx) => {
    const p = make(ctx);
    const unq = (s) => s && s.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && p.question.includes(x) ? x : whole));
    return { ...p, steps: safeBlanks(p.steps.map((s) => ({ ...s, text: unq(s.text), ...(s.math ? { math: unq(s.math) } : {}) }))) };
  };
}

export default [remTheme];
