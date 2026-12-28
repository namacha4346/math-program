// 数学Ⅱ 指数関数・対数関数（m2-3）大問テーマ：対数とその計算、対数関数（流れのある大問）
// 本文の底 a と数 M（対数の和と差）、常用対数の値をもとに、対数の値 → M の値 → 大小比較・対数方程式 → 対数不等式、
// 累乗の桁数 → 最高位の数字、対数の性質の証明まで、前の小問の結果を使いながら解き進める
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）、@{id} は前の小問の結果を使うところ（src/set.js）
import { Q } from "../lib/frac.js";
import { safeBlanks } from "./mA-2-perm.js";

const rt = (n, inner) => (n === 2 ? `\\sqrt{${inner}}` : `\\sqrt[${n}]{${inner}}`);
const pw = (c, e) => (e === 1 ? `${c}` : `${c}^{${e}}`);
const lg = (b, x) => `\\log_{${b}} ${x}`;
// x - p（p = 0 なら x）
const xm = (p) => (p === 0 ? "x" : p > 0 ? `x - ${p}` : `x + ${-p}`);
const isPow = (a, n) => { while (n % a === 0) n /= a; return n === 1; };
// 常用対数（小数第4位まで、1万倍の整数）
const LG = { 2: 3010, 3: 4771, 4: 6020, 5: 6990, 6: 7781, 8: 9030, 9: 9542, 10: 10000 };
const GLOG = { 2: [3010, "0.3010"], 3: [4771, "0.4771"], 6: [7781, "\\log_{10} 2 + \\log_{10} 3 = 0.7781"], 12: [10791, "2\\log_{10} 2 + \\log_{10} 3 = 1.0791"], 18: [12552, "\\log_{10} 2 + 2\\log_{10} 3 = 1.2552"] };
const dec = (v) => (v / 10000).toFixed(4);
const LGTEX = { 1: "0", 2: "0.3010", 3: "0.4771", 4: "2\\log_{10} 2 = 0.6020", 5: "1 - \\log_{10} 2 = 0.6990", 6: "\\log_{10} 2 + \\log_{10} 3 = 0.7781", 8: "3\\log_{10} 2 = 0.9030", 9: "2\\log_{10} 3 = 0.9542", 10: "1" };

const logTheme = {
  id: "m2-3-set-log",
  unitId: "m2-3",
  name: "対数とその計算、対数関数",
  description: "底 a の対数と常用対数を題材に、対数の値、対数の和と差の計算、底の変換を使った大小比較、真数条件に注意する対数方程式・対数不等式、累乗の桁数と最高位の数字、対数の性質の証明まで（前の小問の結果を使って解き進める）",
  flow: true,
  build(r) {
    for (;;) {
      const a = r.pick([2, 3]);
      const m = r.int(1, 5), n = r.pick([2, 3]);
      if (m % n === 0) continue;
      // M = log_a A + log_a B - log_a C = s1 + s2
      const w = r.pick(a === 2 ? [3, 5] : [2, 5]), s1 = r.int(1, 2), s2 = r.int(0, 1), k = s1 + s2;
      const A = a ** s1 * w, B = a ** s2 * w, C = w * w;
      // 大小比較：M、log_a c、log_{a^2} e^2
      const cand = [...Array(29).keys()].map((v) => v + 2).filter((v) => !isPow(a, v));
      const c = r.pick(cand), e = r.pick(cand);
      if (c === e) continue;
      // 対数方程式：(x - p)(x - q) = a^k、x - p = u、x - q = v
      const p = r.int(-3, 3), i = r.int(0, k);
      if (2 * i === k) continue;
      const u = a ** i, v = a ** (k - i), X1 = p + u, q = X1 - v, X2 = X1 - u - v;
      // 桁数と最高位
      const g = r.pick([2, 3, 6, 12, 18]), N = r.int(20, 60), L = N * GLOG[g][0], fr = L % 10000;
      const dig = [1, 2, 3, 4, 5, 6, 7, 8, 9].find((d) => (LG[d] || 0) <= fr && fr < (LG[d + 1] ?? 99999));
      if (fr < 100 || fr > 9900 || dig === 6 || dig === 7 || [2, 3, 4, 5, 6, 8, 9].some((d) => Math.abs(fr - LG[d]) < 30)) continue;
      return { a, m, n, w, s1, s2, k, A, B, C, c, e, p, q, u, v, X1, X2, g, N, L, fr, dig };
    }
  },
  proofContexts: (ctx) => [ctx],
  intro: ({ a, A, B, C }) => `$a = ${a}$ とし、数 $M = ${lg(a, A)} + ${lg(a, B)} - ${lg(a, C)}$ を考える。また、$\\log_{10} 2 = 0.3010$、$\\log_{10} 3 = 0.4771$ とする。次の問いに答えよ。`,
  items: [
    {
      id: "value", name: "対数の値", b: 36,
      make({ a, m, n }) {
        const arg = `\\frac{1}{${rt(n, pw(a, m))}}`, ans = new Q(-m, n);
        return {
          question: `$${lg(a, arg)}$ の値を求めよ。`,
          answer: `$${ans.tex()}$`,
          steps: [
            { text: `真数を $${a}$ の累乗で表すと $${rt(n, pw(a, m))} = ${a}^{\\frac{${m}}{${n}}}$ なので、$${arg} = ${a}^{${ans.tex()}}$。` },
            { text: "$\\log_a a^r = r$ より", math: `${lg(a, arg)} = ${lg(a, `${a}^{${ans.tex()}}`)} = ⟦${ans.tex()}⟧` },
          ],
          mistake: {
            claim: `$${lg(a, arg)} = ${new Q(m, n).tex()}$ とした`,
            wrong: `$${new Q(m, n).tex()}$`,
            point: `$\\frac{1}{a^r} = a^{-r}$ なので、逆数の対数には負の符号が付く。`,
          },
          check: { type: "logFn", kind: "value", a, arg, ans: ans.tex() },
        };
      },
    },
    {
      id: "calc", name: "対数の和と差", b: 40,
      given: ({ k }) => `$M = ${k}$ である。`,
      make({ a, A, B, C, k }) {
        return {
          question: "$M$ の値を求めよ。",
          answer: `$M = ${k}$`,
          steps: [
            { text: "$\\log_a X + \\log_a Y = \\log_a XY$、$\\log_a X - \\log_a Y = \\log_a \\frac{X}{Y}$ より", math: `M = ${lg(a, `\\frac{${A} \\times ${B}}{${C}}`)} = ${lg(a, `${(A * B) / C}`)}` },
            { text: `$${(A * B) / C} = ${pw(a, k)}$ なので`, math: `M = ⟦${k}⟧` },
          ],
          check: { type: "logFn", kind: "calc", a, A, B, C, ans: String(k) },
        };
      },
    },
    {
      id: "compare", name: "底の変換と大小比較", b: 44, uses: ["calc"],
      make({ a, k, c, e }) {
        const Y = lg(a, c), Z = lg(a * a, e * e);
        const list = [["M", a ** k], [Y, c], [Z, e]].sort((x, y) => x[1] - y[1]);
        return {
          question: `$M$、$${Y}$、$${Z}$ を小さい順に並べよ。`,
          answer: `$${list.map((x) => x[0]).join(" < ")}$`,
          steps: [
            { text: `@{calc}、$M = ${k} = ${lg(a, pw(a, k))}$。底の変換公式より`, math: `${Z} = \\frac{${lg(a, e * e)}}{${lg(a, a * a)}} = \\frac{${lg(a, e * e)}}{2} = ${lg(a, e)}` },
            { text: `底 $${a}$ は $1$ より大きいので、真数が大きいほど対数は大きい。真数 $${a ** k}$、$${c}$、$${e}$ を比べて、小さい順に`, math: `⟦${list.map((x) => x[0]).join(" < ")}⟧` },
          ],
          check: { type: "logFn", kind: "compare", nums: { M: [a, a ** k], [Y]: [a, c], [Z]: [a * a, e * e] }, ans: list.map((x) => x[0]) },
        };
      },
    },
    {
      id: "eq", name: "対数方程式と真数条件", b: 48, uses: ["calc"],
      given: ({ a, p, q, X1 }) => `方程式 $${lg(a, `(${xm(p)})`)} + ${lg(a, `(${xm(q)})`)} = M$ の解は $x = ${X1}$ である。`,
      make({ a, k, p, q, X1, X2 }) {
        const lo = Math.max(p, q);
        return {
          question: `方程式 $${lg(a, `(${xm(p)})`)} + ${lg(a, `(${xm(q)})`)} = M$ を解け。`,
          answer: `$x = ${X1}$`,
          steps: [
            { text: `真数は正なので、$${xm(p)} > 0$ かつ $${xm(q)} > 0$ より $x > ${lo}$。` },
            { text: `@{calc}、$M = ${k}$。左辺をまとめて`, math: `${lg(a, `(${xm(p)})(${xm(q)})`)} = ${k} \\quad \\text{より} \\quad (${xm(p)})(${xm(q)}) = ${a ** k}` },
            { text: "展開して整理し、因数分解すると", math: `(${xm(X1)})(${xm(X2)}) = 0` },
            { text: `$x = ${X1}$、$${X2}$ のうち、$x > ${lo}$ を満たすのは $x = ⟦${X1}⟧$。` },
          ],
          mistake: {
            claim: "2次方程式の解をそのまま両方とも答えにした",
            wrong: `$x = ${X1},\\ ${X2}$`,
            point: `対数の真数は正でなければならない。$x = ${X2}$ では $${xm(p)} < 0$ となり、もとの方程式の対数が定義されない。`,
          },
          check: { type: "logFn", kind: "eq", a, k, p, q, ans: [String(X1)] },
        };
      },
    },
    {
      id: "ineq", name: "対数不等式と真数条件", b: 52, uses: ["eq"],
      make({ a, k, p, q, X1, X2 }) {
        const lo = Math.max(p, q);
        return {
          question: `不等式 $${lg(a, `(${xm(p)})`)} + ${lg(a, `(${xm(q)})`)} < M$ を解け。`,
          answer: `$${lo} < x < ${X1}$`,
          steps: [
            { text: `真数条件より $x > ${lo}$。` },
            { text: `@{eq}、左辺をまとめると $${lg(a, `(${xm(p)})(${xm(q)})`)} < ${lg(a, a ** k)}$。底 $${a}$ は $1$ より大きいので`, math: `(${xm(p)})(${xm(q)}) < ${a ** k} \\quad \\text{より} \\quad (${xm(X1)})(${xm(X2)}) < 0 \\quad \\text{よって} \\quad ${X2} < x < ${X1}` },
            { text: `真数条件 $x > ${lo}$ とあわせて $⟦${lo} < x < ${X1}⟧$。` },
          ],
          mistake: {
            claim: "真数条件を考えずに、2次不等式の解をそのまま答えにした",
            wrong: `$${X2} < x < ${X1}$`,
            point: `真数条件 $x > ${lo}$ との共通部分をとる。`,
          },
          check: { type: "logFn", kind: "ineq", a, k, p, q, ans: [lo, X1] },
        };
      },
    },
    {
      id: "digits", name: "累乗の桁数", b: 56,
      given: ({ g, N, L }) => `$\\log_{10} ${g}^{${N}} = ${dec(L)}$ である。`,
      make({ g, N, L }) {
        const I = Math.floor(L / 10000);
        return {
          question: `$${g}^{${N}}$ は何桁の整数か。`,
          answer: `$${I + 1}$ 桁`,
          steps: [
            { text: `$\\log_{10} ${g} = ${GLOG[g][1]}$ なので`, math: `\\log_{10} ${g}^{${N}} = ${N} \\log_{10} ${g} = ${N} \\times ${dec(GLOG[g][0])} = ${dec(L)}` },
            { text: `よって $${I} < \\log_{10} ${g}^{${N}} < ${I + 1}$ で`, math: `10^{${I}} < ${g}^{${N}} < 10^{${I + 1}}` },
            { text: `$10^{${I}}$ は $${I + 1}$ 桁の最小の整数なので、$${g}^{${N}}$ は $⟦${I + 1}⟧$ 桁の整数である。` },
          ],
          why: {
            question: `$10^{${I}} \\leqq x < 10^{${I + 1}}$ を満たす整数 $x$ が $${I + 1}$ 桁であるのはなぜか。説明せよ。`,
            answer: `$10^{${I}}$ は $1$ の後に $0$ が $${I}$ 個並ぶ $${I + 1}$ 桁の最小の整数で、$10^{${I + 1}}$ は $${I + 2}$ 桁の最小の整数である。よって、その間にある整数はすべて $${I + 1}$ 桁である。`,
            rubric: [
              { pts: 4, text: `$10^{${I}}$ が $${I + 1}$ 桁の最小の整数であることを述べている` },
              { pts: 3, text: `$10^{${I + 1}}$ が $${I + 2}$ 桁の最小の整数であることを述べている` },
              { pts: 3, text: `その間の整数は $${I + 1}$ 桁と結論づけている` },
            ],
          },
          check: { type: "logFn", kind: "digits", g, N, ans: String(I + 1) },
        };
      },
    },
    {
      id: "top", name: "最高位の数字", b: 61, uses: ["digits"],
      make({ g, N, L, fr, dig }) {
        const I = Math.floor(L / 10000);
        return {
          question: `$${g}^{${N}}$ の最高位の数字を求めよ。`,
          answer: `$${dig}$`,
          steps: [
            { text: `@{digits}、$\\log_{10} ${g}^{${N}} = ${dec(L)} = ${I} + ${dec(fr)}$ なので、$${g}^{${N}} = 10^{${dec(fr)}} \\times 10^{${I}}$。` },
            { text: `$\\log_{10} ${dig} = ${LGTEX[dig]}$、$\\log_{10} ${dig + 1} = ${LGTEX[dig + 1]}$ なので`, math: `\\log_{10} ${dig} < ${dec(fr)} < \\log_{10} ${dig + 1} \\quad \\text{より} \\quad ${dig} < 10^{${dec(fr)}} < ${dig + 1}` },
            { text: `よって $${dig} \\times 10^{${I}} < ${g}^{${N}} < ${dig + 1} \\times 10^{${I}}$ で、最高位の数字は $⟦${dig}⟧$。` },
          ],
          check: { type: "logFn", kind: "top", g, N, ans: String(dig) },
        };
      },
    },
    {
      id: "log-proof", name: "対数の性質の証明", b: 66,
      make() {
        return {
          kind: "proof",
          question: "$a > 0$、$a \\neq 1$、$X > 0$、$Y > 0$ のとき、$\\log_a XY = \\log_a X + \\log_a Y$ であることを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$\\log_a X = p$、$\\log_a Y = q$ とおくと、対数の定義より $X = a^p$、$Y = a^q$。" },
            { text: "指数法則より", math: "XY = a^p \\times a^q = ⟦a^{p+q}⟧" },
            { text: "対数の定義より $\\log_a XY = p + q$。よって $\\log_a XY = \\log_a X + \\log_a Y$。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "$\\log_a X = p$、$\\log_a Y = q$ とおいて指数の形 $X = a^p$、$Y = a^q$ に直している" },
            { pts: 4, text: "指数法則で $XY = a^{p+q}$ を導いている" },
            { pts: 3, text: "対数の定義に戻して結論づけている" },
          ],
          check: { type: "logFn", kind: "logProof" },
        };
      },
    },
  ],
};

// 空欄の答え（3文字以上）が問題文に見えるときは、空欄にしない
for (const it of logTheme.items) {
  const make = it.make;
  it.make = (ctx) => {
    const p = make(ctx);
    const unq = (s) => s && s.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && p.question.includes(x) ? x : whole));
    return { ...p, steps: safeBlanks(p.steps.map((s) => ({ ...s, text: unq(s.text), ...(s.math ? { math: unq(s.math) } : {}) }))) };
  };
}

export default [logTheme];
