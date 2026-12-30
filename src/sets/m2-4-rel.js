// 数学Ⅱ 三角関数（m2-4）大問テーマ：三角関数の相互関係と方程式・不等式（流れのある大問）
// 本文の角 θ（sin θ の値と範囲）と、0 ≦ x < 2π で考える式をもとに、cos θ・tan θ → 式の値（2つ）、
// 基本の方程式 → 不等式、2次方程式に直す方程式 → 最大値・最小値、相互関係の証明まで、前の小問の結果を使いながら解き進める
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）、@{id} は前の小問の結果を使うところ（src/set.js）
import { terms } from "../lib/tex.js";
import { Q } from "../lib/frac.js";
import { safeBlanks } from "./mA-2-perm.js";

function pi(q) {
  q = Q.of(q);
  if (q.isZero()) return "0";
  const s = q.n < 0 ? "-" : "", n = Math.abs(q.n);
  if (q.d === 1) return `${s}${n === 1 ? "" : n}\\pi`;
  return n === 1 ? `${s}\\frac{\\pi}{${q.d}}` : `${s}\\frac{${n}}{${q.d}}\\pi`;
}
const list = (qs) => qs.map(pi).join(",\\ ");
const fr = (n, d) => new Q(n, d).tex();
const TRIPLES = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25]];
// 基本の方程式：値の種類（1/2、√2/2、√3/2）ごとの、式の形と sin・cos の基準の角
const VAL = {
  h: { tex: "\\frac{1}{2}", lead: "2", c: [1, ""], sinRef: new Q(1, 6), cosRef: new Q(1, 3) },
  r2: { tex: "\\frac{\\sqrt{2}}{2}", lead: "\\sqrt{2}", c: [1, ""], sinRef: new Q(1, 4), cosRef: new Q(1, 4) },
  r3: { tex: "\\frac{\\sqrt{3}}{2}", lead: "2", c: [1, "\\sqrt{3}"], sinRef: new Q(1, 3), cosRef: new Q(1, 6) },
};
// f x = s（s の符号 sg）の [0, 2π) の解（π 単位、小さい順）
function roots(f, key, sg) {
  if (f === "sin") { const r = VAL[key].sinRef; return sg > 0 ? [r, new Q(1).sub(r)] : [new Q(1).add(r), new Q(2).sub(r)]; }
  const r = VAL[key].cosRef; return sg > 0 ? [r, new Q(2).sub(r)] : [new Q(1).sub(r), new Q(1).add(r)];
}
const other = (f) => (f === "sin" ? "cos" : "sin");

const relTheme = {
  id: "m2-4-set-rel",
  unitId: "m2-4",
  name: "三角関数の相互関係と方程式・不等式",
  description: "sin θ の値と範囲が与えられた角 θ と、0 ≦ x < 2π で考える式を題材に、cos θ・tan θ の値、相互関係を使った式の値、基本の方程式・不等式、2次方程式に直す方程式と最大値・最小値、相互関係の証明まで（前の小問の結果を使って解き進める）",
  flow: true,
  build(r) {
    const [a, b, c] = r.pick(TRIPLES), quad = r.pick([2, 3]);
    const f = r.pick(["sin", "cos"]), key = r.pick(Object.keys(VAL)), sg = r.pick([1, -1]), op = r.pick(["<", ">"]);
    // 2次方程式：A g^2 x + p h x + q = 0（g は h でない方）。t = h x の解 t1 = ±1/2、t2 は範囲外
    const opts = [[2, -2], [4, -3 / 2], [4, -2]];
    const [A, t2b] = r.pick(opts), s1 = r.pick([1, -1]), t1 = new Q(s1, 2), t2 = Q.of(t2b * 2).div(2).mul(s1);
    const p = t1.add(t2).mul(A), q = t1.mul(t2).mul(-A).sub(A);
    const h = r.pick(["sin", "cos"]);
    return { a, b, c, quad, f, key, sg, op, A, t1, t2, p, q, h };
  },
  proofContexts: (ctx) => [ctx],
  intro: ({ a, c, quad }) => `角 $\\theta$ は $${quad === 2 ? "\\frac{\\pi}{2} < \\theta < \\pi" : "\\pi < \\theta < \\frac{3}{2}\\pi"}$ を満たし、$\\sin\\theta = ${quad === 2 ? "" : "-"}\\frac{${a}}{${c}}$ である。また、$x$ は $0 \\leqq x < 2\\pi$ の範囲で考える。次の問いに答えよ。`,
  items: [
    {
      id: "cos-tan", name: "相互関係で cos・tan を求める", b: 36,
      given: ({ a, b, c, quad }) => `$\\cos\\theta = -\\frac{${b}}{${c}}$、$\\tan\\theta = ${quad === 2 ? "-" : ""}\\frac{${a}}{${b}}$ である。`,
      make({ a, b, c, quad }) {
        const sn = quad === 2 ? "" : "-", ct = `-\\frac{${b}}{${c}}`, tt = `${quad === 2 ? "-" : ""}\\frac{${a}}{${b}}`;
        return {
          question: "$\\cos\\theta$ と $\\tan\\theta$ の値を求めよ。",
          answer: `$\\cos\\theta = ${ct}$、$\\tan\\theta = ${tt}$`,
          steps: [
            { text: "$\\sin^2\\theta + \\cos^2\\theta = 1$ より", math: `\\cos^2\\theta = 1 - \\left(${sn}\\frac{${a}}{${c}}\\right)^2 = \\frac{${b * b}}{${c * c}}` },
            { text: `$\\theta$ は第${quad}象限の角なので $\\cos\\theta < 0$。よって $\\cos\\theta = ⟦${ct}⟧$。` },
            { text: "$\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}$ より", math: `\\tan\\theta = ${sn}\\frac{${a}}{${c}} \\div \\left(${ct}\\right) = ⟦${tt}⟧` },
          ],
          mistake: {
            claim: "$\\cos\\theta$ を正の値とした",
            wrong: `$\\cos\\theta = \\frac{${b}}{${c}}$、$\\tan\\theta = ${quad === 2 ? "" : "-"}\\frac{${a}}{${b}}$`,
            point: `$\\cos^2\\theta$ から $\\cos\\theta$ を求めるときは、$\\theta$ の範囲で符号を決める。第${quad}象限では $\\cos\\theta < 0$。`,
          },
          check: { type: "trigRel", kind: "cosTan", s: `${sn}\\frac{${a}}{${c}}`, quad, cos: ct, tan: tt },
        };
      },
    },
    {
      id: "expr", name: "相互関係を使った式の値", b: 40, uses: ["cos-tan"],
      make({ a, b, c, quad }) {
        const ex = "\\frac{\\cos\\theta}{1 - \\sin\\theta} + \\frac{\\cos\\theta}{1 + \\sin\\theta}", ans = fr(-2 * c, b);
        return {
          question: `$${ex}$ の値を求めよ。`,
          answer: `$${ans}$`,
          steps: [
            { text: "通分すると、分母は $(1 - \\sin\\theta)(1 + \\sin\\theta) = 1 - \\sin^2\\theta = \\cos^2\\theta$ なので", math: `${ex} = \\frac{2\\cos\\theta}{\\cos^2\\theta} = \\frac{2}{\\cos\\theta}` },
            { text: `@{cos-tan}、$\\cos\\theta = -\\frac{${b}}{${c}}$ なので`, math: `\\frac{2}{\\cos\\theta} = ⟦${ans}⟧` },
          ],
          check: { type: "trigRel", kind: "expr", s: `${quad === 2 ? "" : "-"}\\frac{${a}}{${c}}`, quad, ans },
        };
      },
    },
    {
      id: "quartic", name: "4乗の式の値", b: 44, uses: ["cos-tan"],
      make({ a, b, c, quad }) {
        const ans = fr(a * a - b * b, c * c);
        return {
          question: "$\\sin^4\\theta - \\cos^4\\theta$ の値を求めよ。",
          answer: `$${ans}$`,
          steps: [
            { text: "因数分解して $\\sin^2\\theta + \\cos^2\\theta = 1$ を使うと", math: "\\sin^4\\theta - \\cos^4\\theta = (\\sin^2\\theta + \\cos^2\\theta)(\\sin^2\\theta - \\cos^2\\theta) = \\sin^2\\theta - \\cos^2\\theta" },
            { text: `@{cos-tan}、$\\cos\\theta = -\\frac{${b}}{${c}}$ なので`, math: `\\sin^2\\theta - \\cos^2\\theta = \\frac{${a * a}}{${c * c}} - \\frac{${b * b}}{${c * c}} = ⟦${ans}⟧` },
          ],
          check: { type: "trigRel", kind: "quartic", s: `${quad === 2 ? "" : "-"}\\frac{${a}}{${c}}`, quad, ans },
        };
      },
    },
    {
      id: "basic-eq", name: "三角関数の方程式", b: 47,
      given: ({ f, key, sg }) => `方程式 $${VAL[key].lead}\\${f} x ${sg > 0 ? "-" : "+"} ${terms([VAL[key].c])} = 0$ の解は $x = ${list(roots(f, key, sg))}$ である。`,
      make({ f, key, sg }) {
        const V = VAL[key], lhs = `${V.lead}\\${f} x ${sg > 0 ? "-" : "+"} ${terms([V.c])}`, xs = roots(f, key, sg), s = `${sg > 0 ? "" : "-"}${V.tex}`;
        return {
          question: `方程式 $${lhs} = 0$ を解け。`,
          answer: `$x = ${list(xs)}$`,
          steps: [
            { text: "式を変形すると", math: `\\${f} x = ${s}` },
            { text: `単位円で${f === "sin" ? " $y$ 座標" : " $x$ 座標"}が $${s}$ となる点を考えると、$0 \\leqq x < 2\\pi$ では`, math: `x = ⟦${list(xs)}⟧` },
          ],
          check: { type: "trigRel", kind: "eq", lhs: lhs.replace(`\\${f} x`, `\\${f}(x)`), f, ans: xs.map(pi) },
        };
      },
    },
    {
      id: "ineq", name: "三角関数の不等式", b: 51, uses: ["basic-eq"],
      make({ f, key, sg, op }) {
        const V = VAL[key], lhs = `${V.lead}\\${f} x ${sg > 0 ? "-" : "+"} ${terms([V.c])}`, [x1, x2] = roots(f, key, sg), s = `${sg > 0 ? "" : "-"}${V.tex}`;
        // (x1, x2) の中点で不等式が成り立つか
        const mid = (x1.valueOf() + x2.valueOf()) / 2 * Math.PI, val = (f === "sin" ? Math.sin(mid) : Math.cos(mid)) - (sg > 0 ? 1 : -1) * { h: 0.5, r2: Math.SQRT1_2, r3: Math.sqrt(3) / 2 }[key];
        const inside = op === ">" ? val > 0 : val < 0;
        const ivIn = [[pi(x1), pi(x2)]], ivOut = [["0", pi(x1)], [pi(x2), "2\\pi"]];
        const tx = (iv) => (iv.length === 1 ? `${iv[0][0]} < x < ${iv[0][1]}` : `0 \\leqq x < ${iv[0][1]},\\ ${iv[1][0]} < x < 2\\pi`);
        const ans = inside ? ivIn : ivOut, wr = inside ? ivOut : ivIn;
        return {
          question: `不等式 $${lhs} ${op} 0$ を解け。`,
          answer: `$${tx(ans)}$`,
          steps: [
            { text: `式を変形すると $\\${f} x ${op} ${s}$。` },
            { text: `@{basic-eq}、$\\${f} x = ${s}$ となるのは $x = ${list([x1, x2])}$。単位円で${f === "sin" ? " $y$ 座標" : " $x$ 座標"}が $${s}$ より${op === ">" ? "大きい" : "小さい"}部分を考えると`, math: `⟦${tx(ans)}⟧` },
          ],
          mistake: {
            claim: `$\\${f} x = ${s}$ の解の外側と内側を取り違えた`,
            wrong: `$${tx(wr)}$`,
            point: `単位円の図で、${f === "sin" ? "$y$ 座標" : "$x$ 座標"}が $${s}$ より${op === ">" ? "大きい" : "小さい"}のがどの弧かを確かめる。境目の角だけで判断しない。`,
          },
          check: { type: "trigRel", kind: "ineq", lhs: lhs.replace(`\\${f} x`, `\\${f}(x)`), f, op, ans },
        };
      },
    },
    {
      id: "quad-eq", name: "2次方程式に直す方程式", b: 55,
      given: ({ A, p, q, h, t1 }) => `$t = \\${h} x$ とおくと、$${A}\\${other(h)}^2 x ${p.n < 0 ? "-" : "+"} ${p.abs().eq(1) ? "" : p.abs().tex()}\\${h} x${q.isZero() ? "" : ` ${q.n < 0 ? "-" : "+"} ${q.abs().tex()}`}$ は $t$ の2次式 $${terms([[-A, "t^2"], [p.valueOf(), "t"], [q.add(A).valueOf(), ""]])}$ になる（$-1 \\leqq t \\leqq 1$）。`,
      make({ A, p, q, h, t1, t2 }) {
        const g = other(h), lhs = `${A}\\${g}^2 x ${p.n < 0 ? "-" : "+"} ${p.abs().eq(1) ? "" : p.abs().tex()}\\${h} x${q.isZero() ? "" : ` ${q.n < 0 ? "-" : "+"} ${q.abs().tex()}`}`;
        const xs = roots(h, "h", t1.n);
        const quad = terms([[A, "t^2"], [p.neg().valueOf(), "t"], [q.add(A).neg().valueOf(), ""]]);
        // A(t - t1)(t - t2) を整数係数で：t2 が整数なら (A/2)(2t ∓ 1)(t - t2)、半整数なら (A/4)(2t ∓ 1)(2t - 2t2)
        const f1 = `(2t ${t1.n > 0 ? "-" : "+"} 1)`, k2 = t2.mul(2);
        const f2 = t2.isInt() ? `(${terms([[1, "t"], [t2.neg().valueOf(), ""]])})` : `(${terms([[2, "t"], [k2.neg().valueOf(), ""]])})`;
        const cf = t2.isInt() ? A / 2 : A / 4, coef = cf === 1 ? "" : `${cf}`;
        return {
          question: `方程式 $${lhs} = 0$ を解け。`,
          answer: `$x = ${list(xs)}$`,
          steps: [
            { text: `$\\${g}^2 x = 1 - \\${h}^2 x$ を使い、$t = \\${h} x$ とおくと $-1 \\leqq t \\leqq 1$ で`, math: `${quad} = 0` },
            { text: "因数分解すると", math: `${coef}${f1}${f2} = 0 \\quad \\text{より} \\quad t = ${t1.tex()},\\ ${t2.tex()}` },
            { text: `$-1 \\leqq t \\leqq 1$ なので $t = ⟦${t1.tex()}⟧$。$\\${h} x = ${t1.tex()}$ より $x = ⟦${list(xs)}⟧$。` },
          ],
          why: {
            question: `$t = ${t2.tex()}$ を解から除いてよいのはなぜか。説明せよ。`,
            answer: `$t = \\${h} x$ で、どんな $x$ に対しても $-1 \\leqq \\${h} x \\leqq 1$ である。$${t2.tex()}$ はこの範囲にないので、$\\${h} x = ${t2.tex()}$ となる $x$ はない。`,
            rubric: [
              { pts: 4, text: `$-1 \\leqq \\${h} x \\leqq 1$ であることを述べている` },
              { pts: 3, text: `$${t2.tex()}$ がその範囲にないことを述べている` },
              { pts: 3, text: "だから解から除くと結論づけている" },
            ],
          },
          check: { type: "trigRel", kind: "eq", lhs: lhs.replace(new RegExp(`\\\\(sin|cos)(\\^2)? x`, "g"), (m, fn, sq) => `\\${fn}${sq || ""}(x)`), f: h, ans: xs.map(pi) },
        };
      },
    },
    {
      id: "maxmin", name: "置き換えによる最大値・最小値", b: 60, uses: ["quad-eq"],
      make({ A, p, q, h }) {
        const g = other(h), lhs = `${A}\\${g}^2 x ${p.n < 0 ? "-" : "+"} ${p.abs().eq(1) ? "" : p.abs().tex()}\\${h} x${q.isZero() ? "" : ` ${q.n < 0 ? "-" : "+"} ${q.abs().tex()}`}`;
        const y = (t) => Q.of(t).mul(Q.of(t)).mul(-A).add(p.mul(t)).add(q).add(A);
        const ts = p.div(2 * A), mx = y(ts), far = ts.n > 0 ? -1 : 1, near = -far, mn = y(far), wr = y(near);
        const sq = `\\left(t ${ts.n > 0 ? "-" : "+"} ${ts.abs().tex()}\\right)^2`;
        return {
          question: `$y = ${lhs}$ の最大値と最小値を求めよ。`,
          answer: `最大値 $${mx.tex()}$、最小値 $${mn.tex()}$`,
          steps: [
            { text: `@{quad-eq}、$t = \\${h} x$ とおくと $-1 \\leqq t \\leqq 1$ で、平方完成すると`, math: `y = ${terms([[-A, "t^2"], [p.valueOf(), "t"], [q.add(A).valueOf(), ""]])} = -${A}${sq} + ${mx.tex()}` },
            { text: `軸 $t = ${ts.tex()}$ は範囲の中にあるので、$t = ${ts.tex()}$ のとき最大値 $⟦${mx.tex()}⟧$。` },
            { text: `軸から遠い端 $t = ${far}$ のとき最小値をとり、最小値は $⟦${mn.tex()}⟧$。` },
          ],
          mistake: {
            claim: `最小値を、軸に近い端 $t = ${near}$ のときの値とした`,
            wrong: `最大値 $${mx.tex()}$、最小値 $${wr.tex()}$`,
            point: "上に凸の放物線では、軸から遠い端ほど値が小さい。両端の値を比べてから決める。",
          },
          check: { type: "trigRel", kind: "maxmin", lhs: lhs.replace(new RegExp(`\\\\(sin|cos)(\\^2)? x`, "g"), (m, fn, sq2) => `\\${fn}${sq2 || ""}(x)`), max: mx.tex(), min: mn.tex() },
        };
      },
    },
    {
      id: "rel-proof", name: "相互関係の証明", b: 66,
      make() {
        return {
          kind: "proof",
          question: "$\\cos\\theta \\neq 0$ のとき、$1 + \\tan^2\\theta = \\frac{1}{\\cos^2\\theta}$ であることを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}$ を代入して通分し、$\\sin^2\\theta + \\cos^2\\theta = 1$ を使う。" },
            { text: "左辺を変形すると", math: "1 + \\tan^2\\theta = 1 + \\frac{\\sin^2\\theta}{\\cos^2\\theta} = \\frac{⟦\\cos^2\\theta + \\sin^2\\theta⟧}{\\cos^2\\theta}" },
            { text: "単位円上の点 $(\\cos\\theta,\\ \\sin\\theta)$ は $x^2 + y^2 = 1$ を満たすので、分子は $1$。よって $1 + \\tan^2\\theta = \\frac{1}{\\cos^2\\theta}$。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "$\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}$ を代入している" },
            { pts: 4, text: "通分して分子を $\\sin^2\\theta + \\cos^2\\theta$ にしている" },
            { pts: 3, text: "$\\sin^2\\theta + \\cos^2\\theta = 1$ を使って結論づけている" },
          ],
          check: { type: "trigRel", kind: "relProof" },
        };
      },
    },
  ],
};

// 空欄の答え（3文字以上）が問題文に見えるときは、空欄にしない
for (const it of relTheme.items) {
  const make = it.make;
  it.make = (ctx) => {
    const p = make(ctx);
    const unq = (s) => s && s.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && p.question.includes(x) ? x : whole));
    return { ...p, steps: safeBlanks(p.steps.map((s) => ({ ...s, text: unq(s.text), ...(s.math ? { math: unq(s.math) } : {}) }))) };
  };
}

export default [relTheme];
