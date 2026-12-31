// 数学Ⅱ 三角関数（m2-4）大問テーマ：加法定理・2倍角の公式・三角関数の合成（流れのある大問）
// 本文の角 α、β（sin α と cos β の値と範囲）と関数 f(x) = p sin x + q cos x をもとに、加法定理の値、
// sin(α + β) → cos(α + β)・2倍角、合成 → 範囲つきの最大値・最小値・方程式、2倍角の公式の証明まで、前の小問の結果を使いながら解き進める
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）、@{id} は前の小問の結果を使うところ（src/set.js）
import { Q } from "../lib/frac.js";
import { safeBlanks } from "./mA-2-perm.js";

function pi(q) {
  q = Q.of(q);
  if (q.isZero()) return "0";
  const s = q.n < 0 ? "-" : "", n = Math.abs(q.n);
  if (q.d === 1) return `${s}${n === 1 ? "" : n}\\pi`;
  return n === 1 ? `${s}\\frac{\\pi}{${q.d}}` : `${s}\\frac{${n}}{${q.d}}\\pi`;
}
const mod2 = (q) => { let x = Q.of(q); while (x.lt(0)) x = x.add(2); while (!x.lt(2)) x = x.sub(2); return x; };
const list = (qs) => qs.map(pi).join(",\\ ");
const fr = (n, d) => new Q(n, d).tex();
const TRIPLES = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]];
// 30°・45°・60°・120° の sin・cos
const SC = { 30: ["\\frac{1}{2}", "\\frac{\\sqrt{3}}{2}"], 45: ["\\frac{\\sqrt{2}}{2}", "\\frac{\\sqrt{2}}{2}"], 60: ["\\frac{\\sqrt{3}}{2}", "\\frac{1}{2}"], 120: ["\\frac{\\sqrt{3}}{2}", "-\\frac{1}{2}"] };
const P = "\\frac{\\sqrt{6} + \\sqrt{2}}{4}", M = "\\frac{\\sqrt{6} - \\sqrt{2}}{4}";
// 加法定理の値：[角, 関数, A, 符号, B, 値]
const ADD = [[15, "sin", 45, "-", 30, M], [15, "cos", 45, "-", 30, P], [75, "sin", 45, "+", 30, P], [75, "cos", 45, "+", 30, M], [105, "sin", 60, "+", 45, P], [105, "cos", 60, "+", 45, "\\frac{\\sqrt{2} - \\sqrt{6}}{4}"], [165, "sin", 120, "+", 45, M], [165, "cos", 120, "+", 45, `-${P}`]];
// 合成：[p の TeX（sin x の係数）, q の TeX（cos x の係数）, p の値, q の値, r の TeX, r^2, φ（π 単位）, cos φ の TeX, sin φ の TeX]
const COMP = [
  ["", "\\sqrt{3}", 1, Math.sqrt(3), "2", 4, new Q(1, 3), "\\frac{1}{2}", "\\frac{\\sqrt{3}}{2}"],
  ["\\sqrt{3}", "", Math.sqrt(3), 1, "2", 4, new Q(1, 6), "\\frac{\\sqrt{3}}{2}", "\\frac{1}{2}"],
  ["", "-\\sqrt{3}", 1, -Math.sqrt(3), "2", 4, new Q(-1, 3), "\\frac{1}{2}", "-\\frac{\\sqrt{3}}{2}"],
  ["\\sqrt{3}", "-", Math.sqrt(3), -1, "2", 4, new Q(-1, 6), "\\frac{\\sqrt{3}}{2}", "-\\frac{1}{2}"],
  ["-", "\\sqrt{3}", -1, Math.sqrt(3), "2", 4, new Q(2, 3), "-\\frac{1}{2}", "\\frac{\\sqrt{3}}{2}"],
  ["", "", 1, 1, "\\sqrt{2}", 2, new Q(1, 4), "\\frac{\\sqrt{2}}{2}", "\\frac{\\sqrt{2}}{2}"],
  ["", "-", 1, -1, "\\sqrt{2}", 2, new Q(-1, 4), "\\frac{\\sqrt{2}}{2}", "-\\frac{\\sqrt{2}}{2}"],
  ["-", "", -1, 1, "\\sqrt{2}", 2, new Q(3, 4), "-\\frac{\\sqrt{2}}{2}", "\\frac{\\sqrt{2}}{2}"],
];
const fTex = (c) => `${c[0]}\\sin x ${c[1].startsWith("-") ? "-" : "+"} ${c[1].replace(/^-/, "")}\\cos x`;
const qTex = (c) => (c[1] === "" ? "1" : c[1] === "-" ? "-1" : c[1]); // q の値の TeX
const negTex = (t) => (t.startsWith("-") ? t.slice(1) : `-${t}`);
const par = (t) => (t.startsWith("-") ? `\\left(${t}\\right)` : t);
const shiftTex = (phi) => `x ${phi.n > 0 ? "+" : "-"} ${pi(phi.abs())}`;

const addTheme = {
  id: "m2-4-set-add",
  unitId: "m2-4",
  name: "加法定理・2倍角の公式・三角関数の合成",
  description: "角 α、β と関数 f(x) = p sin x + q cos x を題材に、加法定理による三角関数の値、sin(α + β)・cos(α + β)、2倍角の公式、三角関数の合成、範囲つきの最大値・最小値、合成を使う方程式、2倍角の公式の証明まで（前の小問の結果を使って解き進める）",
  flow: true,
  build(r) {
    for (;;) {
      const add = r.pick(ADD), [a, b, c] = r.pick(TRIPLES), [a2, b2, c2] = r.pick(TRIPLES);
      if (b * a2 - a * b2 === 0) continue; // sin(α + β) = 0 は使わない
      const ci = r.int(0, COMP.length - 1), ks = r.pick([1, -1]);
      return { add, a, b, c, a2, b2, c2, ci, ks };
    }
  },
  proofContexts: (ctx) => [ctx],
  intro: ({ a, c, b2, c2, ci }) => `$0 < \\alpha < \\frac{\\pi}{2}$、$\\frac{\\pi}{2} < \\beta < \\pi$ で、$\\sin\\alpha = \\frac{${a}}{${c}}$、$\\cos\\beta = -\\frac{${b2}}{${c2}}$ とする。また、関数 $f(x) = ${fTex(COMP[ci])}$ がある。次の問いに答えよ。`,
  items: [
    {
      id: "add", name: "加法定理と三角関数の値", b: 36,
      make({ add }) {
        const [D, f, A, op, B, val] = add, [sA, cA] = SC[A], [sB, cB] = SC[B];
        const rhs = f === "sin" ? `\\sin ${A}^\\circ \\cos ${B}^\\circ ${op} \\cos ${A}^\\circ \\sin ${B}^\\circ` : `\\cos ${A}^\\circ \\cos ${B}^\\circ ${op === "+" ? "-" : "+"} \\sin ${A}^\\circ \\sin ${B}^\\circ`;
        const num = f === "sin" ? `${par(sA)} \\cdot ${par(cB)} ${op} ${par(cA)} \\cdot ${par(sB)}` : `${par(cA)} \\cdot ${par(cB)} ${op === "+" ? "-" : "+"} ${par(sA)} \\cdot ${par(sB)}`;
        const [fa, fb] = f === "sin" ? [sA, sB] : [cA, cB];
        return {
          question: `$\\${f} ${D}^\\circ$ の値を求めよ。`,
          answer: `$${val}$`,
          steps: [
            { text: `$${D}^\\circ = ${A}^\\circ ${op} ${B}^\\circ$ と考え、加法定理を使うと`, math: `\\${f} ${D}^\\circ = ${rhs}` },
            { text: "値を代入して", math: `${num} = ⟦${val}⟧` },
          ],
          mistake: {
            claim: `$\\${f}(${A}^\\circ ${op} ${B}^\\circ) = \\${f} ${A}^\\circ ${op} \\${f} ${B}^\\circ$ とした`,
            wrong: `$${fa} ${op} ${par(fb)}$`,
            point: `$\\${f}(A ${op} B)$ は $\\${f} A ${op} \\${f} B$ ではない。加法定理で、sin と cos の積の和や差に直す。`,
          },
          check: { type: "trigAdd", kind: "add", deg: D, f, ans: val },
        };
      },
    },
    {
      id: "sinab", name: "sin(α + β) の値", b: 40,
      given: ({ a, b, c, a2, b2, c2 }) => `$\\cos\\alpha = \\frac{${b}}{${c}}$、$\\sin\\beta = \\frac{${a2}}{${c2}}$ で、$\\sin(\\alpha + \\beta) = ${fr(b * a2 - a * b2, c * c2)}$ である。`,
      make({ a, b, c, a2, b2, c2 }) {
        const ans = fr(b * a2 - a * b2, c * c2);
        return {
          question: "$\\sin(\\alpha + \\beta)$ の値を求めよ。",
          answer: `$${ans}$`,
          steps: [
            { text: `$0 < \\alpha < \\frac{\\pi}{2}$ より $\\cos\\alpha > 0$、$\\frac{\\pi}{2} < \\beta < \\pi$ より $\\sin\\beta > 0$。$\\sin^2 + \\cos^2 = 1$ から`, math: `\\cos\\alpha = ⟦\\frac{${b}}{${c}}⟧,\\quad \\sin\\beta = ⟦\\frac{${a2}}{${c2}}⟧` },
            { text: "加法定理より", math: `\\sin(\\alpha + \\beta) = \\sin\\alpha\\cos\\beta + \\cos\\alpha\\sin\\beta = \\frac{${a}}{${c}} \\cdot \\left(-\\frac{${b2}}{${c2}}\\right) + \\frac{${b}}{${c}} \\cdot \\frac{${a2}}{${c2}} = ⟦${ans}⟧` },
          ],
          check: { type: "trigAdd", kind: "sinab", s: `\\frac{${a}}{${c}}`, cb: `-\\frac{${b2}}{${c2}}`, ans },
        };
      },
    },
    {
      id: "cosab", name: "cos(α + β) の値", b: 44, uses: ["sinab"],
      make({ a, b, c, a2, b2, c2 }) {
        const ans = fr(-b * b2 - a * a2, c * c2);
        return {
          question: "$\\cos(\\alpha + \\beta)$ の値を求めよ。",
          answer: `$${ans}$`,
          steps: [
            { text: `@{sinab}、$\\cos\\alpha = \\frac{${b}}{${c}}$、$\\sin\\beta = \\frac{${a2}}{${c2}}$。加法定理より`, math: `\\cos(\\alpha + \\beta) = \\cos\\alpha\\cos\\beta - \\sin\\alpha\\sin\\beta = \\frac{${b}}{${c}} \\cdot \\left(-\\frac{${b2}}{${c2}}\\right) - \\frac{${a}}{${c}} \\cdot \\frac{${a2}}{${c2}} = ⟦${ans}⟧` },
          ],
          check: { type: "trigAdd", kind: "cosab", s: `\\frac{${a}}{${c}}`, cb: `-\\frac{${b2}}{${c2}}`, ans },
        };
      },
    },
    {
      id: "double", name: "2倍角の公式", b: 48, uses: ["sinab"],
      make({ a, b, c }) {
        const s2 = fr(2 * a * b, c * c), c2v = fr(b * b - a * a, c * c);
        return {
          question: "$\\sin 2\\alpha$ と $\\cos 2\\alpha$ の値を求めよ。",
          answer: `$\\sin 2\\alpha = ${s2}$、$\\cos 2\\alpha = ${c2v}$`,
          steps: [
            { text: `@{sinab}、$\\cos\\alpha = \\frac{${b}}{${c}}$。2倍角の公式より`, math: `\\sin 2\\alpha = 2\\sin\\alpha\\cos\\alpha = 2 \\cdot \\frac{${a}}{${c}} \\cdot \\frac{${b}}{${c}} = ⟦${s2}⟧` },
            { text: "また", math: `\\cos 2\\alpha = 1 - 2\\sin^2\\alpha = 1 - 2 \\cdot \\frac{${a * a}}{${c * c}} = ⟦${c2v}⟧` },
          ],
          mistake: {
            claim: "$\\sin 2\\alpha = 2\\sin\\alpha$、$\\cos 2\\alpha = 2\\cos\\alpha$ とした",
            wrong: `$\\sin 2\\alpha = ${fr(2 * a, c)}$、$\\cos 2\\alpha = ${fr(2 * b, c)}$`,
            point: "角を2倍しても値は2倍にならない。$\\sin 2\\alpha = 2\\sin\\alpha\\cos\\alpha$ は加法定理で $\\beta = \\alpha$ としたもの。",
          },
          check: { type: "trigAdd", kind: "double", s: `\\frac{${a}}{${c}}`, sin2: s2, cos2: c2v },
        };
      },
    },
    {
      id: "compose", name: "三角関数の合成", b: 52,
      given: ({ ci }) => { const C = COMP[ci]; return `$f(x) = ${C[4]}\\sin\\left(${shiftTex(C[6])}\\right)$ と表せる。`; },
      make({ ci }) {
        const C = COMP[ci], [, , pv, qv, rT, r2, phi, cT, sT] = C, ans = `${C[4]}\\sin\\left(${shiftTex(phi)}\\right)`;
        const wrongR = `${Math.abs(pv) === 1 ? "1" : "\\sqrt{3}"} + ${Math.abs(qv) === 1 ? "1" : "\\sqrt{3}"}`;
        return {
          question: "$f(x)$ を $r\\sin(x + \\varphi)$（$r > 0$、$-\\pi < \\varphi \\leqq \\pi$）の形に表せ。",
          answer: `$f(x) = ${ans}$`,
          steps: [
            { text: `係数を座標とする点 $(${pv === 1 ? 1 : pv === -1 ? -1 : "\\sqrt{3}"},\\ ${qTex(C)})$ を考えると、原点からの距離は`, math: `r = \\sqrt{${r2 === 4 ? `${Math.abs(pv) === 1 ? 1 : 3} + ${Math.abs(qv) === 1 ? 1 : 3}` : "1 + 1"}} = ⟦${rT}⟧` },
            { text: `$\\cos\\varphi = ${cT}$、$\\sin\\varphi = ${sT}$ となる角は $\\varphi = ⟦${pi(phi)}⟧$。加法定理 $r\\sin(x + \\varphi) = r\\cos\\varphi\\sin x + r\\sin\\varphi\\cos x$ と係数を比べて`, math: `f(x) = ⟦${ans}⟧` },
          ],
          mistake: {
            claim: "$r$ を係数の和（絶対値の和）とした",
            wrong: `$f(x) = (${wrongR})\\sin\\left(${shiftTex(phi)}\\right)$`,
            point: "$r$ は係数を座標とする点と原点の距離 $\\sqrt{p^2 + q^2}$。係数をそのまま足すのではない。",
          },
          check: { type: "trigAdd", kind: "compose", p: pv, q: qv, r: rT, phi: pi(phi) },
        };
      },
    },
    {
      id: "range", name: "範囲つきの最大値・最小値", b: 56, uses: ["compose"],
      make({ ci }) {
        const C = COMP[ci], [, , pv, qv, rT, , phi] = C, q = qTex(C);
        // t = x + φ は [φ, φ + π] を動く。π/2・3π/2（+2nπ）を含むか
        const lo = phi, hi = phi.add(1), has = (v) => [-2, 0, 2].some((n) => { const w = v.add(n); return !w.lt(lo) && !w.gt(hi); });
        const hasMax = has(new Q(1, 2)), hasMin = has(new Q(3, 2));
        const ends = qv > 0 ? [q, negTex(q)] : [negTex(q), q]; // [大きい方, 小さい方]（端の値は q と -q）
        const mx = hasMax ? rT : ends[0], mn = hasMin ? `-${rT}` : ends[1];
        return {
          question: "$0 \\leqq x \\leqq \\pi$ における $f(x)$ の最大値と最小値を求めよ。",
          answer: `最大値 $${mx}$、最小値 $${mn}$`,
          steps: [
            { text: `@{compose}、$f(x) = ${rT}\\sin\\left(${shiftTex(phi)}\\right)$。$t = ${shiftTex(phi)}$ とおくと、$0 \\leqq x \\leqq \\pi$ より`, math: `${pi(lo)} \\leqq t \\leqq ${pi(hi)}` },
            { text: `${hasMax ? "この範囲に $t = \\frac{\\pi}{2}$ が入るので最大値は $" + rT + "$" : "$t = \\frac{\\pi}{2}$ は範囲に入らないので、最大値は端の値 $f(0) = " + q + "$、$f(\\pi) = " + negTex(q) + "$ の大きい方"}。${hasMin ? "$t = \\frac{3}{2}\\pi$ が入るので最小値は $-" + rT + "$" : "$t = \\frac{3}{2}\\pi$ は範囲に入らないので、最小値は端の値の小さい方"}。` },
            { text: `よって、最大値 $⟦${mx}⟧$、最小値 $⟦${mn}⟧$。` },
          ],
          mistake: {
            claim: "$x$ の範囲を考えずに、$\\sin$ の最大値 $1$・最小値 $-1$ をそのまま使った",
            wrong: `最大値 $${rT}$、最小値 $-${rT}$`,
            point: "置き換えた $t$ の動く範囲を求め、その範囲で $\\sin t$ がとる値を単位円で確かめる。",
          },
          check: { type: "trigAdd", kind: "range", p: pv, q: qv, max: mx, min: mn },
        };
      },
    },
    {
      id: "eq", name: "合成を使う方程式", b: 60, uses: ["compose"],
      make({ ci, ks }) {
        const C = COMP[ci], [, , pv, qv, rT, r2, phi] = C;
        const s = r2 === 4 ? new Q(ks, 2) : null, sT = r2 === 4 ? (ks > 0 ? "\\frac{1}{2}" : "-\\frac{1}{2}") : ks > 0 ? "\\frac{\\sqrt{2}}{2}" : "-\\frac{\\sqrt{2}}{2}";
        const base = r2 === 4 ? (ks > 0 ? [new Q(1, 6), new Q(5, 6)] : [new Q(7, 6), new Q(11, 6)]) : ks > 0 ? [new Q(1, 4), new Q(3, 4)] : [new Q(5, 4), new Q(7, 4)];
        const xs = base.map((t) => mod2(t.sub(phi))).sort((u, v) => u.cmp(v));
        return {
          question: `$0 \\leqq x < 2\\pi$ のとき、方程式 $f(x) = ${ks > 0 ? "" : "-"}1$ を解け。`,
          answer: `$x = ${list(xs)}$`,
          steps: [
            { text: `@{compose}、$${rT}\\sin\\left(${shiftTex(phi)}\\right) = ${ks > 0 ? "" : "-"}1$ より $\\sin\\left(${shiftTex(phi)}\\right) = ${sT}$。` },
            { text: `$t = ${shiftTex(phi)}$ とおくと、$0 \\leqq x < 2\\pi$ より`, math: `${pi(phi)} \\leqq t < ${pi(phi.add(2))}` },
            { text: `この範囲で $\\sin t = ${sT}$ を満たす $t$ を求め、$x = t ${phi.n > 0 ? "-" : "+"} ${pi(phi.abs())}$ から`, math: `x = ⟦${list(xs)}⟧` },
          ],
          why: {
            question: `$t$ の範囲を $${pi(phi)} \\leqq t < ${pi(phi.add(2))}$ と考えるのはなぜか。説明せよ。`,
            answer: `$t = ${shiftTex(phi)}$ と置き換えたので、$x$ が $0 \\leqq x < 2\\pi$ を動くとき、$t$ は $${pi(phi)} \\leqq t < ${pi(phi.add(2))}$ を動く。この範囲で $\\sin t = ${sT}$ を満たす $t$ を、もれなく重なりなく求めるためである。`,
            rubric: [
              { pts: 4, text: "置き換えた $t$ の動く範囲が $x$ の範囲から決まることを述べている" },
              { pts: 3, text: "範囲の端を正しく求めている" },
              { pts: 3, text: "その範囲で解をもれなく求めるためと結論づけている" },
            ],
          },
          check: { type: "trigAdd", kind: "eq", p: pv, q: qv, k: ks, ans: xs.map(pi) },
        };
      },
    },
    {
      id: "double-proof", name: "2倍角の公式の証明", b: 66,
      make() {
        return {
          kind: "proof",
          question: "加法定理を用いて、$\\cos 2\\theta = 1 - 2\\sin^2\\theta$ であることを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "加法定理 $\\cos(\\alpha + \\beta) = \\cos\\alpha\\cos\\beta - \\sin\\alpha\\sin\\beta$ で $\\alpha = \\beta = \\theta$ とする。" },
            { text: "すると", math: "\\cos 2\\theta = \\cos^2\\theta - \\sin^2\\theta" },
            { text: "$\\cos^2\\theta = 1 - \\sin^2\\theta$ を代入して", math: "\\cos 2\\theta = (1 - \\sin^2\\theta) - \\sin^2\\theta = ⟦1 - 2\\sin^2\\theta⟧" },
            { text: "よって $\\cos 2\\theta = 1 - 2\\sin^2\\theta$。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "加法定理で $\\alpha = \\beta = \\theta$ としている" },
            { pts: 3, text: "$\\cos 2\\theta = \\cos^2\\theta - \\sin^2\\theta$ を導いている" },
            { pts: 4, text: "$\\sin^2\\theta + \\cos^2\\theta = 1$ を使って結論づけている" },
          ],
          check: { type: "trigAdd", kind: "doubleProof" },
        };
      },
    },
  ],
};

// 空欄の答え（3文字以上）が問題文に見えるときは、空欄にしない
for (const it of addTheme.items) {
  const make = it.make;
  it.make = (ctx) => {
    const p = make(ctx);
    const unq = (s) => s && s.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && p.question.includes(x) ? x : whole));
    return { ...p, steps: safeBlanks(p.steps.map((s) => ({ ...s, text: unq(s.text), ...(s.math ? { math: unq(s.math) } : {}) }))) };
  };
}

export default [addTheme];
