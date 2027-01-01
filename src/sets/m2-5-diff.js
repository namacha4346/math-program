// 数学Ⅱ 微分・積分の考え（m2-5）大問テーマ：微分係数と導関数、接線の方程式（流れのある大問）
// 本文の3次関数 f(x) = x^3 + px^2 + qx + r と曲線上の点 A をもとに、平均変化率 → 定義による微分係数、導関数 → 接線 →
// 接線と曲線のもう1つの共有点・点 A を通る接線、傾きを指定した接線、導関数の定義による証明まで、前の小問の結果を使いながら解き進める
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）、@{id} は前の小問の結果を使うところ（src/set.js）
import { terms, pt } from "../lib/tex.js";
import { safeBlanks } from "./mA-2-perm.js";

const fx = (p, q, r) => (x) => x ** 3 + p * x ** 2 + q * x + r;
const dfx = (p, q) => (x) => 3 * x ** 2 + 2 * p * x + q;
const par = (v) => (v < 0 ? `(${v})` : `${v}`);
const line = (m, n) => terms([[m, "x"], [n, ""]]);
const sh = (v, name = "x") => (v === 0 ? name : `${name} ${v < 0 ? "+" : "-"} ${Math.abs(v)}`); // x - v
const fac = (v, name = "x") => (v === 0 ? name : `(${sh(v, name)})`); // 因数 (x - v)

const diffTheme = {
  id: "m2-5-set-diff",
  unitId: "m2-5",
  name: "微分係数と導関数、接線の方程式",
  description: "3次関数 f(x) = x³ + px² + qx + r と曲線上の点 A を題材に、平均変化率、定義による微分係数、導関数、接線の方程式、傾きを指定した接線、接線と曲線のもう1つの共有点、点 A を通る接線、導関数の定義による証明まで（前の小問の結果を使って解き進める）",
  flow: true,
  build(r) {
    for (;;) {
      const m = r.pick([-2, -1, 1, 2]), p = 3 * m, q = r.intNot(-6, 6, [0]), c = r.intNot(-5, 5, [0]), t = r.intNot(-3, 3, [0]), d = r.int(1, 3);
      if (t === -m) continue; // 接線が変曲点で引かれると、もう1つの共有点がない
      if ((t + p) % 2 !== 0) continue; // 点 A を通るもう1本の接線の接点 (-t - p)/2 を整数にする
      if (fx(p, q, c)(t) === 0) continue; // 接点の y 座標が 0 だと、誤答例が正しい答えと同じになる
      return { m, p, q, r: c, t, d };
    }
  },
  proofContexts: (ctx) => [ctx],
  intro: ({ p, q, r, t }) => `関数 $f(x) = ${terms([[1, "x^3"], [p, "x^2"], [q, "x"], [r, ""]])}$ があり、曲線 $y = f(x)$ 上に点 $\\mathrm{A}${pt(t, fx(p, q, r)(t))}$ をとる。次の問いに答えよ。`,
  items: [
    {
      id: "avg", name: "平均変化率", b: 36,
      given: ({ p, q, t }) => `$x$ が $${t}$ から $${t} + h$ まで変わるときの平均変化率は $${terms([[1, "h^2"], [3 * t + p, "h"], [dfx(p, q)(t), ""]])}$ である。`,
      make({ p, q, r, t }) {
        const A = dfx(p, q)(t), B = 3 * t + p, f = fx(p, q, r), ans = terms([[1, "h^2"], [B, "h"], [A, ""]]);
        return {
          question: `$x$ が $${t}$ から $${t} + h$ まで変わるときの $f(x)$ の平均変化率を、$h$ の式で表せ（$h \\neq 0$）。`,
          answer: `$${ans}$`,
          steps: [
            { text: `$f(${t}) = ${f(t)}$ で、$f(${t} + h)$ を展開して整理すると`, math: `f(${t} + h) - f(${t}) = ${terms([[1, "h^3"], [B, "h^2"], [A, "h"]])}` },
            { text: "平均変化率は、これを $x$ の増加量 $h$ で割って", math: `\\frac{f(${t} + h) - f(${t})}{h} = ⟦${ans}⟧` },
          ],
          check: { type: "diffCalc", kind: "avg", p, q, r, t, ans },
        };
      },
    },
    {
      id: "coef", name: "定義による微分係数", b: 40, uses: ["avg"],
      make({ p, q, t }) {
        const A = dfx(p, q)(t), B = 3 * t + p;
        return {
          question: `微分係数 $f'(${t})$ を、定義に従って求めよ。`,
          answer: `$f'(${t}) = ${A}$`,
          steps: [
            { text: `@{avg}、平均変化率は $${terms([[1, "h^2"], [B, "h"], [A, ""]])}$。$h$ を $0$ に限りなく近づけると` , math: `f'(${t}) = \\lim_{h \\to 0} \\frac{f(${t} + h) - f(${t})}{h} = \\lim_{h \\to 0} \\left(${terms([[1, "h^2"], [B, "h"], [A, ""]])}\\right) = ⟦${A}⟧` },
          ],
          check: { type: "diffCalc", kind: "coef", p, q, r: 0, t, ans: `${A}` },
        };
      },
    },
    {
      id: "deriv", name: "導関数", b: 44,
      given: ({ p, q }) => `$f'(x) = ${terms([[3, "x^2"], [2 * p, "x"], [q, ""]])}$ である。`,
      make({ p, q, r }) {
        const ans = terms([[3, "x^2"], [2 * p, "x"], [q, ""]]);
        return {
          question: "導関数 $f'(x)$ を求めよ。",
          answer: `$f'(x) = ${ans}$`,
          steps: [
            { text: "$(x^n)' = nx^{n-1}$、定数の導関数は $0$ を使って、項ごとに微分すると", math: `f'(x) = 3x^2 ${p < 0 ? "-" : "+"} ${Math.abs(p)} \\cdot 2x ${q < 0 ? "-" : "+"} ${Math.abs(q)} \\cdot 1 + 0 = ⟦${ans}⟧` },
          ],
          mistake: {
            claim: "定数項をそのまま残した",
            wrong: `$f'(x) = ${terms([[3, "x^2"], [2 * p, "x"], [q + r, ""]])}$`,
            point: `定数 $${r}$ の導関数は $0$。$x$ が変わっても変わらない項は、微分すると消える。`,
          },
          check: { type: "diffCalc", kind: "deriv", p, q, r, ans },
        };
      },
    },
    {
      id: "tangent", name: "接線の方程式", b: 48, uses: ["deriv"],
      given: ({ p, q, r, t }) => { const k = dfx(p, q)(t); return `点 A における接線の方程式は $y = ${line(k, fx(p, q, r)(t) - k * t)}$ である。`; },
      make({ p, q, r, t }) {
        const k = dfx(p, q)(t), y = fx(p, q, r)(t), n = y - k * t, ans = line(k, n);
        return {
          question: "点 A における曲線 $y = f(x)$ の接線の方程式を求めよ。",
          answer: `$y = ${ans}$`,
          steps: [
            { text: `@{deriv}、$f'(x) = ${terms([[3, "x^2"], [2 * p, "x"], [q, ""]])}$ なので、接線の傾きは`, math: `f'(${t}) = ⟦${k}⟧` },
            { text: `点 $\\mathrm{A}${pt(t, y)}$ を通り傾き $${k}$ の直線なので`, math: `y - ${par(y)} = ${k}(${sh(t)}) \\quad \\text{より} \\quad y = ⟦${ans}⟧` },
          ],
          mistake: {
            claim: "$y = f'(a)(x - a)$ とし、接点の $y$ 座標を足さなかった",
            wrong: `$y = ${line(k, -k * t)}$`,
            point: `接線は点 A を通る。$y - f(a) = f'(a)(x - a)$ のように、接点の $y$ 座標 $${y}$ も使う。`,
          },
          check: { type: "diffCalc", kind: "tangent", p, q, r, t, ans },
        };
      },
    },
    {
      id: "slope", name: "傾きを指定した接線", b: 52, uses: ["deriv"],
      make({ m, p, q, r, d }) {
        const s1 = -m - d, s2 = -m + d, k = dfx(p, q)(s1), f = fx(p, q, r);
        const ls = [s1, s2].map((s) => line(k, f(s) - k * s));
        return {
          question: `曲線 $y = f(x)$ の接線のうち、傾きが $${k}$ であるものをすべて求めよ。`,
          answer: `$y = ${ls[0]}$、$y = ${ls[1]}$`,
          steps: [
            { text: `@{deriv}、接点の $x$ 座標を $s$ とすると $f'(s) = ${k}$ より`, math: `${terms([[3, "s^2"], [2 * p, "s"], [q - k, ""]])} = 0 \\quad \\text{より} \\quad 3${fac(s1, "s")}${fac(s2, "s")} = 0` },
            { text: `よって $s = ⟦${s1},\\ ${s2}⟧$。接点はそれぞれ $${pt(s1, f(s1))}$、$${pt(s2, f(s2))}$ なので、接線は`, math: `y = ⟦${ls[0]}⟧,\\quad y = ⟦${ls[1]}⟧` },
          ],
          mistake: {
            claim: "接点を1つだけ求めて終わった",
            wrong: `$y = ${ls[0]}$`,
            point: "$f'(s) = k$ は $s$ の2次方程式。解が2つあれば、接線も2本ある。",
          },
          check: { type: "diffCalc", kind: "slope", p, q, r, k, lines: ls },
        };
      },
    },
    {
      id: "meet", name: "接線と曲線のもう1つの共有点", b: 56, uses: ["tangent"],
      make({ p, q, r, t }) {
        const k = dfx(p, q)(t), f = fx(p, q, r), n = f(t) - k * t, u = -p - 2 * t;
        return {
          question: "点 A における接線と曲線 $y = f(x)$ の、点 A 以外の共有点の座標を求めよ。",
          answer: `$${pt(u, f(u))}$`,
          steps: [
            { text: `@{tangent}、接線は $y = ${line(k, n)}$。$y$ を消去すると`, math: `${terms([[1, "x^3"], [p, "x^2"], [q - k, "x"], [r - n, ""]])} = 0` },
            { text: `$x = ${t}$ で接するので、左辺は $(${sh(t)})^2$ で割り切れる。因数分解すると`, math: `(${sh(t)})^2 ${fac(u)} = 0` },
            { text: `よって、点 A 以外の共有点の $x$ 座標は $x = ⟦${u}⟧$、座標は $⟦${pt(u, f(u))}⟧$。` },
          ],
          why: {
            question: `$x$ の3次方程式の左辺が $(${sh(t)})^2$ で割り切れるのはなぜか。説明せよ。`,
            answer: `左辺を $g(x) = f(x) - (${line(k, n)})$ とおく。接点では曲線と接線の $y$ 座標が等しいので $g(${t}) = 0$、傾きも等しいので $g'(${t}) = f'(${t}) - ${par(k)} = 0$。$g(x) = (${sh(t)})h(x)$ とおくと $g'(${t}) = h(${t}) = 0$ となり、$h(x)$ も $${sh(t)}$ で割り切れるからである。`,
            rubric: [
              { pts: 3, text: "接点で曲線と接線の値が等しいこと（$g(a) = 0$）を述べている" },
              { pts: 4, text: "接点で傾きが等しいこと（$g'(a) = 0$）を述べている" },
              { pts: 3, text: "その2つから $(x - a)^2$ で割り切れると結論づけている" },
            ],
          },
          check: { type: "diffCalc", kind: "meet", p, q, r, t, x: `${u}`, y: `${f(u)}` },
        };
      },
    },
    {
      id: "through", name: "曲線上の点を通る接線", b: 60, uses: ["tangent"],
      make({ p, q, r, t }) {
        const f = fx(p, q, r), df = dfx(p, q), w = (-t - p) / 2;
        const ls = [t, w].map((s) => line(df(s), f(s) - df(s) * s));
        const cub = terms([[2, "s^3"], [-(3 * t - p), "s^2"], [-2 * p * t, "s"], [f(t) - q * t - r, ""]]);
        return {
          question: "点 A を通る曲線 $y = f(x)$ の接線を、すべて求めよ。",
          answer: `$y = ${ls[0]}$、$y = ${ls[1]}$`,
          steps: [
            { text: `接点の $x$ 座標を $s$ とすると、接線は $y = f'(s)(x - s) + f(s)$。これが点 $\\mathrm{A}${pt(t, f(t))}$ を通るので、$x = ${t}$、$y = ${f(t)}$ を代入して整理すると`, math: `${cub} = 0` },
            { text: `$s = ${t}$（点 A での接線）は解で、しかも接点なので左辺は $${fac(t, "s")}^2$ で割り切れる。因数分解すると`, math: `2${fac(t, "s")}^2 ${fac(w, "s")} = 0 \\quad \\text{より} \\quad s = ⟦${t},\\ ${w}⟧` },
            { text: `$s = ${t}$ のときは @{tangent} の $y = ${ls[0]}$。$s = ${w}$ のとき、接点は $${pt(w, f(w))}$、傾きは $f'(${w}) = ${df(w)}$ なので`, math: `y = ⟦${ls[1]}⟧` },
          ],
          mistake: {
            claim: "点 A における接線だけを答えた",
            wrong: `$y = ${ls[0]}$`,
            point: "「点 A を通る接線」は、点 A が接点とは限らない。接点を $s$ とおいて、点 A を通る条件から $s$ をすべて求める。",
          },
          check: { type: "diffCalc", kind: "through", p, q, r, t, lines: ls },
        };
      },
    },
    {
      id: "deriv-proof", name: "導関数の定義による証明", b: 66,
      make() {
        return {
          kind: "proof",
          question: "導関数の定義に従って、$(x^3)' = 3x^2$ であることを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$f(x) = x^3$ として、$\\frac{f(x + h) - f(x)}{h}$ を計算し、$h \\to 0$ の極限を求める。" },
            { text: "$(x + h)^3$ を展開すると", math: "\\frac{(x + h)^3 - x^3}{h} = \\frac{3x^2 h + 3xh^2 + h^3}{h} = ⟦3x^2 + 3xh + h^2⟧" },
            { text: "$h \\to 0$ とすると $3xh$ と $h^2$ は $0$ に近づくので", math: "(x^3)' = \\lim_{h \\to 0} (3x^2 + 3xh + h^2) = 3x^2" },
            { text: "よって $(x^3)' = 3x^2$。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "導関数の定義の式を立てている" },
            { pts: 4, text: "$(x + h)^3$ を展開して $h$ で割っている" },
            { pts: 3, text: "$h \\to 0$ の極限を求めて結論づけている" },
          ],
          check: { type: "diffCalc", kind: "derivProof" },
        };
      },
    },
  ],
};

// 空欄の答え（3文字以上）が問題文に見えるときは、空欄にしない
for (const it of diffTheme.items) {
  const make = it.make;
  it.make = (ctx) => {
    const p = make(ctx);
    const unq = (s) => s && s.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && p.question.includes(x) ? x : whole));
    return { ...p, steps: safeBlanks(p.steps.map((s) => ({ ...s, text: unq(s.text), ...(s.math ? { math: unq(s.math) } : {}) }))) };
  };
}

export default [diffTheme];
