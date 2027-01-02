// 数学Ⅱ 微分・積分の考え（m2-5）大問テーマ：関数の増減と極値、最大・最小（3次関数、文章題）（流れのある大問）
// 本文の3次関数 f(x) と正方形の厚紙をもとに、導関数と f'(x) = 0 の解 → 増減 → 極値 → 区間での最大・最小、
// 方程式 f(x) = m の実数解の個数・3つの実数解をもつ m の範囲、箱の容積の最大（文章題）、不等式の証明まで、前の小問の結果を使いながら解き進める
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）、@{id} は前の小問の結果を使うところ（src/set.js）
import { terms } from "../lib/tex.js";
import { safeBlanks } from "./mA-2-perm.js";

const sh = (v, name = "x") => (v === 0 ? name : `${name} ${v < 0 ? "+" : "-"} ${Math.abs(v)}`); // x - v
const fac = (v, name = "x") => (v === 0 ? name : `(${sh(v, name)})`);
const cube = ({ k, S, P, d }) => [k, -3 * k * S, 3 * k * P, d]; // x^3, x^2, x, 定数 の係数
const fOf = (ctx) => { const [a, b, c, d] = cube(ctx); return (x) => a * x ** 3 + b * x ** 2 + c * x + d; };
const fTex = (ctx) => { const [a, b, c, d] = cube(ctx); return terms([[a, "x^3"], [b, "x^2"], [c, "x"], [d, ""]]); };
const dTex = (ctx) => { const [a, b, c] = cube(ctx); return terms([[3 * a, "x^2"], [2 * b, "x"], [c, ""]]); };
// 増加・減少の区間（TeX）
const outside = (al, be) => `x \\leqq ${al},\\ ${be} \\leqq x`, inside = (al, be) => `${al} \\leqq x \\leqq ${be}`;

const extTheme = {
  id: "m2-5-set-ext",
  unitId: "m2-5",
  name: "関数の増減と極値、最大・最小（3次関数、文章題）",
  description: "3次関数 f(x) と正方形の厚紙を題材に、導関数と f'(x) = 0 の解、増減、極値、区間での最大値・最小値、方程式 f(x) = m の実数解の個数、3つの実数解をもつ m の範囲、箱の容積の最大値（文章題）、不等式の証明まで（前の小問の結果を使って解き進める）",
  flow: true,
  build(r) {
    for (;;) {
      const k = r.pick([1, -1]), al = r.int(-3, 1), be = al + 2 * r.pick([1, 2]), d = r.int(-5, 5);
      const ctx = { k, al, be, S: (al + be) / 2, P: al * be, d };
      const f = fOf(ctx), fa = f(al), fb = f(be), mx = Math.max(fa, fb), mn = Math.min(fa, fb);
      // 区間 [L, R]：端の値が極値を超え、極値だけで答えると誤りになるものにする
      const L = al - r.int(1, 3), R = be + r.int(1, 3), vals = [f(L), fa, fb, f(R)];
      const Mx = Math.max(...vals), Mn = Math.min(...vals);
      if (Mx === mx && Mn === mn) continue;
      if (vals.filter((v) => v === Mx).length > 1 || vals.filter((v) => v === Mn).length > 1) continue; // 最大・最小をとる x を1つにする
      const mcase = r.pick([3, 2, 1]);
      const m = mcase === 3 ? r.int(mn + 1, mx - 1) : mcase === 2 ? r.pick([mn, mx]) : r.pick([mx + r.int(1, 4), mn - r.int(1, 4)]);
      const Lb = 6 * r.int(1, 5), a = r.int(1, 3);
      return { ...ctx, L, R, m, mcase, Lb, a };
    }
  },
  proofContexts: (ctx) => [ctx],
  intro: (ctx) => `関数 $f(x) = ${fTex(ctx)}$ がある。また、1辺の長さが $${ctx.Lb}\\,\\mathrm{cm}$ の正方形の厚紙がある。次の問いに答えよ。`,
  items: [
    {
      id: "crit", name: "導関数と f'(x) = 0 の解", b: 36,
      given: (ctx) => `$f'(x) = ${dTex(ctx)} = ${3 * ctx.k === 3 ? "3" : "-3"}${fac(ctx.al)}${fac(ctx.be)}$ で、$f'(x) = 0$ の解は $x = ${ctx.al},\\ ${ctx.be}$ である。`,
      make(ctx) {
        const { k, al, be } = ctx, ds = dTex(ctx), fs = `${k === 1 ? "3" : "-3"}${fac(al)}${fac(be)}`;
        return {
          question: "導関数 $f'(x)$ を求め、$f'(x) = 0$ となる $x$ の値を求めよ。",
          answer: `$f'(x) = ${ds}$、$x = ${al},\\ ${be}$`,
          steps: [
            { text: "項ごとに微分すると", math: `f'(x) = ⟦${ds}⟧` },
            { text: "因数分解すると", math: `f'(x) = ${fs} \\quad \\text{より} \\quad x = ⟦${al},\\ ${be}⟧` },
          ],
          check: { type: "extCalc", kind: "crit", co: cube(ctx), ans: ds, xs: [`${al}`, `${be}`] },
        };
      },
    },
    {
      id: "incdec", name: "関数の増減", b: 42, uses: ["crit"],
      given: ({ k, al, be }) => `$f(x)$ は $${k === 1 ? outside(al, be) : inside(al, be)}$ で増加し、$${k === 1 ? inside(al, be) : outside(al, be)}$ で減少する。`,
      make(ctx) {
        const { k, al, be } = ctx, inc = k === 1 ? outside(al, be) : inside(al, be), dec = k === 1 ? inside(al, be) : outside(al, be);
        return {
          question: "$f(x)$ が増加する $x$ の範囲と、減少する $x$ の範囲を求めよ。",
          answer: `増加：$${inc}$、減少：$${dec}$`,
          steps: [
            { text: `@{crit}、$f'(x) = ${k === 1 ? "3" : "-3"}${fac(al)}${fac(be)}$。$x^2$ の係数が${k === 1 ? "正" : "負"}なので、$f'(x)$ は $${al} < x < ${be}$ で${k === 1 ? "負" : "正"}、$x < ${al}$、$${be} < x$ で${k === 1 ? "正" : "負"}。`, math: `f'(x) ${k === 1 ? ">" : "<"} 0 \\ (x < ${al},\\ ${be} < x),\\quad f'(x) ${k === 1 ? "<" : ">"} 0 \\ (${al} < x < ${be})` },
            { text: "$f'(x) > 0$ の範囲で増加、$f'(x) < 0$ の範囲で減少するので", math: `\\text{増加：} ⟦${inc}⟧,\\quad \\text{減少：} ⟦${dec}⟧` },
          ],
          mistake: {
            claim: "$f'(x)$ の符号を逆に読み、増加と減少を取り違えた",
            wrong: `増加：$${dec}$、減少：$${inc}$`,
            point: `$f'(x)$ の符号は $x^2$ の係数で決まる。ここでは係数が${k === 1 ? "正" : "負"}なので、解の間で $f'(x)$ は${k === 1 ? "負" : "正"}になる。`,
          },
          check: { type: "extCalc", kind: "incdec", co: cube(ctx), inc: k === 1 ? ["out", al, be] : ["in", al, be], dec: k === 1 ? ["in", al, be] : ["out", al, be] },
        };
      },
    },
    {
      id: "extreme", name: "極値", b: 46, uses: ["incdec"],
      given: (ctx) => { const f = fOf(ctx), [xM, xm] = ctx.k === 1 ? [ctx.al, ctx.be] : [ctx.be, ctx.al]; return `$x = ${xM}$ で極大値 $${f(xM)}$、$x = ${xm}$ で極小値 $${f(xm)}$ をとる。`; },
      make(ctx) {
        const f = fOf(ctx), { k, al, be } = ctx, [xM, xm] = k === 1 ? [al, be] : [be, al];
        return {
          question: "$f(x)$ の極値と、そのときの $x$ の値を求めよ。",
          answer: `$x = ${xM}$ で極大値 $${f(xM)}$、$x = ${xm}$ で極小値 $${f(xm)}$`,
          steps: [
            { text: `@{incdec}、$f(x)$ は $x = ${xM}$ を境に増加から減少に、$x = ${xm}$ を境に減少から増加に変わる。` , math: `f(${xM}) = ⟦${f(xM)}⟧,\\quad f(${xm}) = ⟦${f(xm)}⟧` },
            { text: `よって、$x = ${xM}$ で極大値 $${f(xM)}$、$x = ${xm}$ で極小値 $${f(xm)}$ をとる。` },
          ],
          mistake: {
            claim: "極大と極小を取り違えた",
            wrong: `$x = ${xm}$ で極大値 $${f(xm)}$、$x = ${xM}$ で極小値 $${f(xM)}$`,
            point: "極大・極小は、その前後で増加から減少へ変わるか、減少から増加へ変わるかで決める。増減表をかいて確かめる。",
          },
          check: { type: "extCalc", kind: "extreme", co: cube(ctx), maxX: xM, maxV: f(xM), minX: xm, minV: f(xm) },
        };
      },
    },
    {
      id: "interval", name: "区間での最大値・最小値", b: 52, uses: ["extreme"],
      make(ctx) {
        const f = fOf(ctx), { k, al, be, L, R } = ctx, [xM, xm] = k === 1 ? [al, be] : [be, al];
        const xs = [L, al, be, R], vs = xs.map(f), iM = vs.indexOf(Math.max(...vs)), im = vs.indexOf(Math.min(...vs));
        return {
          question: `$${L} \\leqq x \\leqq ${R}$ における $f(x)$ の最大値と最小値を求めよ。`,
          answer: `$x = ${xs[iM]}$ で最大値 $${vs[iM]}$、$x = ${xs[im]}$ で最小値 $${vs[im]}$`,
          steps: [
            { text: `@{extreme}、極大値 $${f(xM)}$（$x = ${xM}$）、極小値 $${f(xm)}$（$x = ${xm}$）。区間の両端の値は`, math: `f(${L}) = ⟦${f(L)}⟧,\\quad f(${R}) = ⟦${f(R)}⟧` },
            { text: "極値と両端の値を比べて", math: `\\text{最大値 } ⟦${vs[iM]}⟧ \\ (x = ${xs[iM]}),\\quad \\text{最小値 } ⟦${vs[im]}⟧ \\ (x = ${xs[im]})` },
          ],
          mistake: {
            claim: "極大値を最大値、極小値を最小値とした",
            wrong: `$x = ${xM}$ で最大値 $${f(xM)}$、$x = ${xm}$ で最小値 $${f(xm)}$`,
            point: "区間での最大・最小は、極値だけでなく区間の両端の値とも比べて決める。",
          },
          check: { type: "extCalc", kind: "interval", co: cube(ctx), L, R, maxX: xs[iM], maxV: vs[iM], minX: xs[im], minV: vs[im] },
        };
      },
    },
    {
      id: "count", name: "方程式の実数解の個数", b: 56, uses: ["extreme"],
      make(ctx) {
        const f = fOf(ctx), { al, be, m, mcase } = ctx, mx = Math.max(f(al), f(be)), mn = Math.min(f(al), f(be));
        const rel = mcase === 3 ? `${mn} < ${m} < ${mx}` : mcase === 2 ? `\\text{${m === mx ? "極大値" : "極小値"}} = ${m}` : m > mx ? `${m} > ${mx}` : `${m} < ${mn}`;
        const why = mcase === 3 ? "直線が極大と極小の間を通るので、グラフと3点で交わる" : mcase === 2 ? `直線が${m === mx ? "極大" : "極小"}の点でグラフに接し、ほかに1点で交わる` : `直線が${m > mx ? "極大値より上" : "極小値より下"}を通るので、グラフと1点だけで交わる`;
        return {
          question: `方程式 $f(x) = ${m}$ の異なる実数解の個数を求めよ。`,
          answer: `${mcase} 個`,
          steps: [
            { text: `方程式 $f(x) = ${m}$ の実数解は、グラフ $y = f(x)$ と直線 $y = ${m}$ の共有点の $x$ 座標である。@{extreme}、極大値 $${mx}$、極小値 $${mn}$ なので`, math: rel },
            { text: `${why}。よって、異なる実数解は $⟦${mcase}⟧$ 個。` },
          ],
          why: {
            question: `方程式 $f(x) = ${m}$ の実数解の個数を、グラフ $y = f(x)$ と直線 $y = ${m}$ の共有点の個数で調べてよいのはなぜか。説明せよ。`,
            answer: `$x = s$ が方程式 $f(x) = ${m}$ の解であることと、点 $(s,\\ ${m})$ がグラフ $y = f(x)$ 上にあること、つまり直線 $y = ${m}$ との共有点であることは同じだから。共有点と実数解は $x$ 座標で1つずつ対応する。`,
            rubric: [
              { pts: 4, text: "解 $x = s$ と共有点 $(s,\\ m)$ が対応することを述べている" },
              { pts: 3, text: "共有点の $x$ 座標が実数解になることを述べている" },
              { pts: 3, text: "だから個数が一致すると結論づけている" },
            ],
          },
          check: { type: "extCalc", kind: "count", co: cube(ctx), m, n: mcase },
        };
      },
    },
    {
      id: "m-range", name: "3つの実数解をもつ条件", b: 62, uses: ["extreme"],
      make(ctx) {
        const f = fOf(ctx), { al, be } = ctx, mx = Math.max(f(al), f(be)), mn = Math.min(f(al), f(be));
        return {
          question: "方程式 $f(x) = m$ が異なる3つの実数解をもつような、定数 $m$ の値の範囲を求めよ。",
          answer: `$${mn} < m < ${mx}$`,
          steps: [
            { text: "グラフ $y = f(x)$ と直線 $y = m$ が異なる3点で交わればよい。" },
            { text: `@{extreme}、極大値 $${mx}$、極小値 $${mn}$。直線が極小と極大の間を通るとき3点で交わるので`, math: `⟦${mn} < m < ${mx}⟧` },
          ],
          mistake: {
            claim: "等号をつけて $m$ の範囲を答えた",
            wrong: `$${mn} \\leqq m \\leqq ${mx}$`,
            point: "$m$ が極大値・極小値に等しいとき、直線はグラフに接して共有点は2個になる。異なる3つの解にはならない。",
          },
          check: { type: "extCalc", kind: "mRange", co: cube(ctx), lo: mn, hi: mx, closed: false },
        };
      },
    },
    {
      id: "box", name: "箱の容積の最大値（文章題）", b: 60,
      make({ Lb }) {
        const X = Lb / 6, V = (2 * Lb ** 3) / 27, half = Lb / 2;
        return {
          question: `本文の厚紙の四すみから1辺 $x\\,\\mathrm{cm}$ の正方形を切り取り、残りを折り曲げてふたのない箱を作る。箱の容積を最大にする $x$ の値と、容積の最大値を求めよ。`,
          answer: `$x = ${X}$ のとき最大値 $${V}\\,\\mathrm{cm}^3$`,
          steps: [
            { text: `箱の底面は1辺 $${Lb} - 2x$ の正方形、高さは $x$ なので、容積を $V$ とすると、$0 < x < ${half}$ で`, math: `V = x(${Lb} - 2x)^2 = ${terms([[4, "x^3"], [-4 * Lb, "x^2"], [Lb * Lb, "x"]])}` },
            { text: "微分して因数分解すると", math: `V' = ${terms([[12, "x^2"], [-8 * Lb, "x"], [Lb * Lb, ""]])} = (2x - ${Lb})(6x - ${Lb})` },
            { text: `$0 < x < ${half}$ では、$V'$ は $x = ${X}$ の前後で正から負に変わるので、$x = ⟦${X}⟧$ で最大。最大値は`, math: `V = ${X} \\cdot ${Lb - 2 * X}^2 = ⟦${V}⟧` },
          ],
          check: { type: "extCalc", kind: "box", Lb, X, V },
        };
      },
    },
    {
      id: "ineq-proof", name: "微分を使った不等式の証明", b: 66,
      make({ a }) {
        const lhs = terms([[1, "x^3"], [2 * a ** 3, ""]]), rhs = terms([[3 * a * a, "x"]]);
        const g = terms([[1, "x^3"], [-3 * a * a, "x"], [2 * a ** 3, ""]]);
        return {
          kind: "proof",
          question: `$x \\geqq 0$ のとき、$${lhs} \\geqq ${rhs}$ であることを証明せよ。`,
          answer: "（証明は解説を参照）",
          steps: [
            { text: "左辺と右辺の差を関数とみて、$x \\geqq 0$ での最小値が $0$ 以上であることを示す。" },
            { text: `$g(x) = ${g}$ とおくと`, math: `g'(x) = ${terms([[3, "x^2"], [-3 * a * a, ""]])} = 3${fac(-a)}${fac(a)}` },
            { text: `$x \\geqq 0$ では、$g(x)$ は $0 \\leqq x \\leqq ${a}$ で減少し、$${a} \\leqq x$ で増加する。よって最小値は`, math: `g(${a}) = ${a ** 3} - ${3 * a ** 3} + ${2 * a ** 3} = ⟦0⟧` },
            { text: `したがって $x \\geqq 0$ で $g(x) \\geqq 0$、つまり $${lhs} \\geqq ${rhs}$。等号は $x = ${a}$ のとき成り立つ。（証明終）` },
          ],
          rubric: [
            { pts: 3, text: "差を $g(x)$ とおいて微分している" },
            { pts: 4, text: "$x \\geqq 0$ での増減を調べ、最小値を求めている" },
            { pts: 3, text: "最小値が $0$ 以上であることから結論づけている" },
          ],
          check: { type: "extCalc", kind: "ineqProof", a },
        };
      },
    },
  ],
};

// 空欄の答え（3文字以上）が問題文に見えるときは、空欄にしない
for (const it of extTheme.items) {
  const make = it.make;
  it.make = (ctx) => {
    const p = make(ctx);
    const unq = (s) => s && s.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && p.question.includes(x) ? x : whole));
    return { ...p, steps: safeBlanks(p.steps.map((s) => ({ ...s, text: unq(s.text), ...(s.math ? { math: unq(s.math) } : {}) }))) };
  };
}

export default [extTheme];
