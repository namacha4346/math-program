// 数学Ⅱ 三角関数（m2-4）大問テーマ：一般角・弧度法と三角関数のグラフ（流れのある大問）
// 本文の角 D° と関数 f(θ) = A sin(kθ - kα) + d をもとに、弧度法 → 扇形、一般角の三角関数の値、
// 最大値・最小値・周期 → 平行移動・最大値をとる θ → 方程式、周期の証明まで、前の小問の結果を使いながら解き進める
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）、@{id} は前の小問の結果を使うところ（src/set.js）
import { terms } from "../lib/tex.js";
import { Q } from "../lib/frac.js";
import { safeBlanks } from "./mA-2-perm.js";

// q π（q は Q）の TeX：π/3、5/6 π、-π/4、2π など
function pi(q) {
  q = Q.of(q);
  if (q.isZero()) return "0";
  const s = q.n < 0 ? "-" : "", n = Math.abs(q.n);
  if (q.d === 1) return `${s}${n === 1 ? "" : n}\\pi`;
  return n === 1 ? `${s}\\frac{\\pi}{${q.d}}` : `${s}\\frac{${n}}{${q.d}}\\pi`;
}
// [0, 2) に直す（π を単位として）
const mod2 = (q) => { let x = Q.of(q); while (x.lt(0)) x = x.add(2); while (!x.lt(2)) x = x.sub(2); return x; };
// sin・cos の引数（負なら かっこで囲む）
const arg = (q) => (Q.of(q).n < 0 ? `\\left(${pi(q)}\\right)` : pi(q));
const list = (qs) => qs.map(pi).join(",\\ ");
// 基準の角（π/6、π/4、π/3）の sin・cos の絶対値
const SIN = { 6: "\\frac{1}{2}", 4: "\\frac{\\sqrt{2}}{2}", 3: "\\frac{\\sqrt{3}}{2}" };
const COS = { 6: "\\frac{\\sqrt{3}}{2}", 4: "\\frac{\\sqrt{2}}{2}", 3: "\\frac{1}{2}" };
const sg = (neg, t) => (neg ? `-${t}` : t);
// sin t = s の解（[0, 2) で、π 単位）と s の TeX
const SOL = { "1/2": [[1, 6], [5, 6], "\\frac{1}{2}", [1, ""]], "-1/2": [[7, 6], [11, 6], "-\\frac{1}{2}", [-1, ""]], "r3/2": [[1, 3], [2, 3], "\\frac{\\sqrt{3}}{2}", [1, "\\sqrt{3}"]], "-r3/2": [[4, 3], [5, 3], "-\\frac{\\sqrt{3}}{2}", [-1, "\\sqrt{3}"]] };
const BASES = [[2, 3], [3, 4], [5, 6], [7, 6], [5, 4], [4, 3], [5, 3], [7, 4], [11, 6]];

const graphTheme = {
  id: "m2-4-set-graph",
  unitId: "m2-4",
  name: "一般角・弧度法と三角関数のグラフ",
  description: "角 D° と関数 f(θ) = A sin(kθ − kα) + d を題材に、弧度法と扇形の弧の長さ・面積、一般角の三角関数の値、最大値・最小値・周期、グラフの平行移動、最大値をとる θ、三角関数を含む方程式、周期の証明まで（前の小問の結果を使って解き進める）",
  flow: true,
  build(r) {
    for (;;) {
      const D = r.pick([120, 135, 150, 210, 225, 240, 300, 315, 330]), rad = new Q(D, 180), R = r.int(2, 6);
      const [bn, bd] = r.pick(BASES), gq = new Q(bn, bd).add(2 * r.pick([-2, -1, 1, 2]));
      const A = r.pick([2, 4]), k = r.pick([2, 3]), al = new Q(r.pick([-1, 1]), r.pick([6, 4, 3])), d = r.intNot(-2, 2, [0]);
      const sKey = r.pick(Object.keys(SOL));
      // 誤答（θ 軸方向に kα）が周期のずれだけで正しい移動と同じグラフになる設定（k = 3、α = ±π/3）は使わない
      if (k === 3 && al.d === 3) continue;
      return { D, rad, R, bn, bd, gq, A, k, al, d, sKey };
    }
  },
  proofContexts: (ctx) => [ctx],
  intro: ({ D, A, k, al, d }) => `角 $${D}^\\circ$ と、関数 $f(\\theta) = ${A}\\sin\\left(${k}\\theta ${al.n > 0 ? "-" : "+"} ${pi(al.mul(k).abs())}\\right) ${d > 0 ? "+" : "-"} ${Math.abs(d)}$ がある。次の問いに答えよ。`,
  items: [
    {
      id: "radian", name: "弧度法", b: 36,
      given: ({ D, rad }) => `$${D}^\\circ = ${pi(rad)}$ である。`,
      make({ D, rad }) {
        return {
          question: `$${D}^\\circ$ を弧度法で表せ。`,
          answer: `$${pi(rad)}$`,
          steps: [
            { text: "$180^\\circ = \\pi$ ラジアンなので、$1^\\circ = \\frac{\\pi}{180}$ ラジアン。" },
            { text: "よって", math: `${D}^\\circ = ${D} \\times \\frac{\\pi}{180} = ⟦${pi(rad)}⟧` },
          ],
          check: { type: "trigFn", kind: "radian", D, ans: pi(rad) },
        };
      },
    },
    {
      id: "sector", name: "扇形の弧の長さと面積", b: 40, uses: ["radian"],
      make({ D, rad, R }) {
        const arc = rad.mul(R), area = rad.mul(R * R).div(2);
        return {
          question: `半径 $${R}$、中心角 $${D}^\\circ$ の扇形の弧の長さ $l$ と面積 $S$ を求めよ。`,
          answer: `$l = ${pi(arc)}$、$S = ${pi(area)}$`,
          steps: [
            { text: `@{radian}、中心角は $${pi(rad)}$。半径 $r$、中心角 $\\theta$ の扇形では $l = r\\theta$、$S = \\frac{1}{2}r^2\\theta$ なので` , math: `l = ${R} \\times ${pi(rad)} = ⟦${pi(arc)}⟧` },
            { text: "面積は", math: `S = \\frac{1}{2} \\times ${R}^2 \\times ${pi(rad)} = ⟦${pi(area)}⟧` },
          ],
          mistake: {
            claim: "面積を $S = r^2\\theta$ として計算した",
            wrong: `$l = ${pi(arc)}$、$S = ${pi(rad.mul(R * R))}$`,
            point: "扇形の面積は $S = \\frac{1}{2}r^2\\theta$（$= \\frac{1}{2}lr$）。円の面積 $\\pi r^2$ の $\\frac{\\theta}{2\\pi}$ 倍と考えるとわかる。",
          },
          check: { type: "trigFn", kind: "sector", D, R, l: pi(arc), S: pi(area) },
        };
      },
    },
    {
      id: "general", name: "一般角の三角関数の値", b: 44,
      make({ bn, bd, gq }) {
        const base = new Q(bn, bd), ref = bd, n = gq.sub(base).mul(new Q(1, 2)).n;
        const sNeg = base.gt(1), cNeg = base.gt(new Q(1, 2)) && base.lt(new Q(3, 2));
        const sv = sg(sNeg, SIN[ref]), cv = sg(cNeg, COS[ref]);
        return {
          question: `$\\sin ${arg(gq)}$ と $\\cos ${arg(gq)}$ の値を求めよ。`,
          answer: `$\\sin ${arg(gq)} = ${sv}$、$\\cos ${arg(gq)} = ${cv}$`,
          steps: [
            { text: "$2\\pi$ だけ回ると動径は同じ位置にもどるので、$0 \\leqq \\theta < 2\\pi$ の角に直すと", math: `${pi(gq)} = ${pi(base)} ${n > 0 ? "+" : "-"} 2\\pi \\times ${Math.abs(n)}` },
            { text: `動径は第${base.lt(new Q(1, 2)) ? 1 : base.lt(1) ? 2 : base.lt(new Q(3, 2)) ? 3 : 4}象限にあり、単位円上の点の座標から`, math: `\\sin ${arg(gq)} = \\sin ${pi(base)} = ⟦${sv}⟧,\\quad \\cos ${arg(gq)} = \\cos ${pi(base)} = ⟦${cv}⟧` },
          ],
          mistake: {
            claim: "符号を考えずに、どちらも正の値とした",
            wrong: `$\\sin ${arg(gq)} = ${SIN[ref]}$、$\\cos ${arg(gq)} = ${COS[ref]}$`,
            point: "動径がどの象限にあるかで符号が決まる。単位円上の点の $x$ 座標が $\\cos$、$y$ 座標が $\\sin$。",
          },
          check: { type: "trigFn", kind: "general", angle: pi(gq), sin: sv, cos: cv },
        };
      },
    },
    {
      id: "period", name: "最大値・最小値と周期", b: 48,
      given: ({ A, k, d }) => `$f(\\theta)$ の最大値は $${A + d}$、最小値は $${-A + d}$、周期は $${pi(new Q(2, k))}$ である。`,
      make({ A, k, al, d }) {
        const P = new Q(2, k);
        return {
          question: "$f(\\theta)$ の最大値・最小値と周期を求めよ。",
          answer: `最大値 $${A + d}$、最小値 $${-A + d}$、周期 $${pi(P)}$`,
          steps: [
            { text: `$-1 \\leqq \\sin\\left(${k}\\theta \\cdots\\right) \\leqq 1$ なので、$${-A} \\leqq ${A}\\sin\\left(${k}\\theta \\cdots\\right) \\leqq ${A}$。` },
            { text: "よって", math: `⟦${-A + d}⟧ \\leqq f(\\theta) \\leqq ⟦${A + d}⟧` },
            { text: `$\\sin \\theta$ の周期は $2\\pi$。$\\sin ${k}\\theta$ は $\\theta$ が $\\frac{2\\pi}{${k}}$ 増えるごとに同じ値をくり返すので、周期は $⟦${pi(P)}⟧$。` },
          ],
          mistake: {
            claim: `周期を $2\\pi \\times ${k}$ とした`,
            wrong: `最大値 $${A + d}$、最小値 $${-A + d}$、周期 $${pi(new Q(2 * k))}$`,
            point: `$\\theta$ の係数が $${k}$ だと、$\\theta$ の変化の ${k} 倍の速さで角が進む。周期は $2\\pi$ の $\\frac{1}{${k}}$ 倍になる。`,
          },
          check: { type: "trigFn", kind: "period", A, k, ph: al.mul(k).tex(), d, max: String(A + d), min: String(-A + d), P: pi(P) },
        };
      },
    },
    {
      id: "shift", name: "グラフの平行移動", b: 52, uses: ["period"],
      given: ({ A, k, al, d }) => `$y = f(\\theta)$ のグラフは、$y = ${A}\\sin ${k}\\theta$ のグラフを $\\theta$ 軸方向に $${pi(al)}$、$y$ 軸方向に $${d}$ だけ平行移動したものである。`,
      make({ A, k, al, d }) {
        const ka = al.mul(k);
        return {
          question: `$y = f(\\theta)$ のグラフは、$y = ${A}\\sin ${k}\\theta$ のグラフをどのように平行移動したものか。`,
          answer: `$\\theta$ 軸方向に $${pi(al)}$、$y$ 軸方向に $${d}$`,
          steps: [
            { text: `@{period}、周期は $${pi(new Q(2, k))}$ で、$\\theta$ の係数は $${k}$。かっこの中を $\\theta$ の係数でくくると`, math: `f(\\theta) = ${A}\\sin ${k}\\left(\\theta ${al.n > 0 ? "-" : "+"} ${pi(al.abs())}\\right) ${d > 0 ? "+" : "-"} ${Math.abs(d)}` },
            { text: `よって、$\\theta$ 軸方向に $⟦${pi(al)}⟧$、$y$ 軸方向に $⟦${d}⟧$ だけ平行移動したものである。` },
          ],
          mistake: {
            claim: `かっこの中の $${pi(ka.abs())}$ をそのまま $\\theta$ 軸方向の移動量とした`,
            wrong: `$\\theta$ 軸方向に $${pi(ka)}$、$y$ 軸方向に $${d}$`,
            point: `$\\theta$ の係数 $${k}$ でくくってから読む。$${k}\\theta ${ka.n > 0 ? "-" : "+"} ${pi(ka.abs())} = ${k}\\left(\\theta ${al.n > 0 ? "-" : "+"} ${pi(al.abs())}\\right)$ なので、移動量は $${pi(al)}$。`,
          },
          check: { type: "trigFn", kind: "shift", A, k, ph: ka.tex(), d, dx: pi(al), dy: String(d) },
        };
      },
    },
    {
      id: "maxpt", name: "最大値をとる θ", b: 56, uses: ["period"],
      make({ A, k, al, d }) {
        const xs = [...Array(k).keys()].map((n) => mod2(al.add(new Q(1, 2 * k)).add(new Q(2 * n, k)))).sort((u, v) => u.cmp(v));
        return {
          question: `$0 \\leqq \\theta < 2\\pi$ のとき、$f(\\theta)$ が最大値をとる $\\theta$ をすべて求めよ。`,
          answer: `$\\theta = ${list(xs)}$`,
          steps: [
            { text: `@{period}、最大値は $${A + d}$ で、このとき $\\sin\\left(${k}\\theta \\cdots\\right) = 1$。` },
            { text: `$t = ${k}\\theta ${al.n > 0 ? "-" : "+"} ${pi(al.mul(k).abs())}$ とおくと、$\\sin t = 1$ より $t = \\frac{\\pi}{2} + 2n\\pi$（$n$ は整数）なので`, math: `\\theta = ${pi(al.add(new Q(1, 2 * k)))} + ${k === 2 ? "n\\pi" : "\\frac{2n\\pi}{3}"}` },
            { text: `$0 \\leqq \\theta < 2\\pi$ にあるものを選んで $\\theta = ⟦${list(xs)}⟧$。` },
          ],
          check: { type: "trigFn", kind: "maxpt", A, k, ph: al.mul(k).tex(), d, ans: xs.map(pi) },
        };
      },
    },
    {
      id: "eq", name: "三角関数を含む方程式", b: 60, uses: ["shift"],
      make({ A, k, al, d, sKey }) {
        const [t1, t2, sTex, [sg1, sv]] = SOL[sKey], ka = al.mul(k);
        const rhs = terms([[d, ""], [(sg1 * A) / 2, sv]]);
        const ts = [t1, t2].map(([n, m]) => new Q(n, m));
        const xs = [];
        for (const t of ts) for (let n = 0; n < k; n++) xs.push(mod2(t.add(2 * n).div(k).add(al)));
        xs.sort((u, v) => u.cmp(v));
        const lo = ka.neg(), hi = new Q(2 * k).sub(ka);
        return {
          question: `$0 \\leqq \\theta < 2\\pi$ のとき、方程式 $f(\\theta) = ${rhs}$ を解け。`,
          answer: `$\\theta = ${list(xs)}$`,
          steps: [
            { text: `@{shift}、$f(\\theta) = ${A}\\sin ${k}\\left(\\theta ${al.n > 0 ? "-" : "+"} ${pi(al.abs())}\\right) ${d > 0 ? "+" : "-"} ${Math.abs(d)}$。方程式を整理すると $\\sin ${k}\\left(\\theta ${al.n > 0 ? "-" : "+"} ${pi(al.abs())}\\right) = ${sTex}$。` },
            { text: `$t = ${k}\\left(\\theta ${al.n > 0 ? "-" : "+"} ${pi(al.abs())}\\right)$ とおくと、$0 \\leqq \\theta < 2\\pi$ より`, math: `${pi(lo)} \\leqq t < ${pi(hi)}` },
            { text: `この範囲で $\\sin t = ${sTex}$ を満たす $t$ は $${ts.map(pi).join(",\\ ")}$ に $2\\pi$ の整数倍を加えたもので、${2 * k} 個ある。$\\theta = \\frac{t}{${k}} ${al.n > 0 ? "+" : "-"} ${pi(al.abs())}$ より`, math: `\\theta = ⟦${list(xs)}⟧` },
          ],
          why: {
            question: `$t$ の範囲を $${pi(lo)} \\leqq t < ${pi(hi)}$ と変えて考えるのはなぜか。説明せよ。`,
            answer: `$t = ${k}\\theta ${ka.n > 0 ? "-" : "+"} ${pi(ka.abs())}$ と置き換えたので、$\\theta$ が $0 \\leqq \\theta < 2\\pi$ を動くとき、$t$ が動く範囲は $${pi(lo)} \\leqq t < ${pi(hi)}$ になる。この範囲で $\\sin t = ${sTex}$ を満たす $t$ を、もれなく重なりなく求めるためである。`,
            rubric: [
              { pts: 4, text: "置き換えた $t$ の動く範囲が $\\theta$ の範囲から決まることを述べている" },
              { pts: 3, text: "範囲の端を正しく求めている" },
              { pts: 3, text: "その範囲で解をもれなく求めるためと結論づけている" },
            ],
          },
          check: { type: "trigFn", kind: "eq", A, k, ph: ka.tex(), d, rhs, ans: xs.map(pi) },
        };
      },
    },
    {
      id: "period-proof", name: "周期の証明", b: 66,
      make() {
        return {
          kind: "proof",
          question: "$k$ を正の数とするとき、$\\frac{2\\pi}{k}$ は関数 $y = \\sin k\\theta$ の周期であること、すなわち、すべての $\\theta$ について $\\sin k\\left(\\theta + \\frac{2\\pi}{k}\\right) = \\sin k\\theta$ が成り立つことを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "左辺のかっこを展開して、$\\sin$ が $2\\pi$ を周期にもつことを使う。" },
            { text: "展開すると", math: "\\sin k\\left(\\theta + \\frac{2\\pi}{k}\\right) = \\sin\\left(k\\theta + ⟦2\\pi⟧\\right)" },
            { text: "動径を $2\\pi$ 回転すると同じ位置にもどるので、すべての角 $x$ について $\\sin(x + 2\\pi) = \\sin x$。$x = k\\theta$ とすると $\\sin(k\\theta + 2\\pi) = \\sin k\\theta$。よって $\\sin k\\left(\\theta + \\frac{2\\pi}{k}\\right) = \\sin k\\theta$。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "$k\\left(\\theta + \\frac{2\\pi}{k}\\right) = k\\theta + 2\\pi$ と変形している" },
            { pts: 4, text: "$\\sin(x + 2\\pi) = \\sin x$ を理由（動径が同じ位置）とともに使っている" },
            { pts: 3, text: "すべての $\\theta$ で成り立つと結論づけている" },
          ],
          check: { type: "trigFn", kind: "periodProof" },
        };
      },
    },
  ],
};

// 空欄の答え（3文字以上）が問題文に見えるときは、空欄にしない
for (const it of graphTheme.items) {
  const make = it.make;
  it.make = (ctx) => {
    const p = make(ctx);
    const unq = (s) => s && s.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && p.question.includes(x) ? x : whole));
    return { ...p, steps: safeBlanks(p.steps.map((s) => ({ ...s, text: unq(s.text), ...(s.math ? { math: unq(s.math) } : {}) }))) };
  };
}

export default [graphTheme];
