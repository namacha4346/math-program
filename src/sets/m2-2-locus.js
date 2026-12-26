// 数学Ⅱ 図形と方程式（m2-2）大問テーマ：軌跡と領域（流れのある大問）
// 本文の2点 A、B をもとに、AP = BP の軌跡（垂直二等分線）→ 不等式の表す領域、AP : BP = m : n の軌跡（アポロニウスの円）
// → 中点の軌跡・円の内部での1次式の最大値・x² + y² の最小値、アポロニウスの円の証明まで、前の小問の結果を使って解き進める
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）、@{id} は前の小問の結果を使うところ（src/set.js）
import { terms, pt, shift, poly1 } from "../lib/tex.js";
import { Q } from "../lib/frac.js";
import { safeBlanks } from "./mA-2-perm.js";

const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
function sqrtSimp(n) {
  let c = 1, r = n;
  for (let k = 2; k * k <= r; k++) while (r % (k * k) === 0) { r /= k * k; c *= k; }
  return [c, r];
}
const surd = (c, r) => (r === 1 ? `${c}` : `${c === 1 ? "" : c}\\sqrt{${r}}`);
const root = (n) => surd(...sqrtSimp(n));
// ax + by + c（係数の最大公約数で割り、最初の係数を正に）→ [a, b, c]
function norm(a, b, c) {
  const g = gcd(gcd(a, b), c) || 1, s = (a !== 0 ? a : b) < 0 ? -1 : 1;
  return [(s * a) / g, (s * b) / g, (s * c) / g];
}
const lin = ([a, b, c]) => terms([[a, "x"], [b, "y"], [c, ""]]);
// (x - p)^2（p は Q）
const sqQ = (p, v = "x") => (Q.of(p).isZero() ? `${v}^2` : `\\left(${shift(p, v)}\\right)^2`);
const circ = (c, R2) => `${sqQ(c[0])} + ${sqQ(c[1], "y")} = ${Q.of(R2).tex()}`;
const sqPt = (X) => `${sqQ(X[0])} + ${sqQ(X[1], "y")}`;
const np = (n) => (n < 0 ? `(${n})` : `${n}`);
// a·x1 + b·y1 + c の代入式
function numer([a, b, c], [x, y]) {
  const parts = [[a, np(x)], [b, np(y)], [c, ""]].filter(([k]) => k !== 0);
  return parts.map(([k, v], i) => { const body = v ? `${Math.abs(k) === 1 ? "" : `${Math.abs(k)} \\cdot `}${v}` : `${Math.abs(k)}`; return (k < 0 ? (i ? " - " : "-") : i ? " + " : "") + body; }).join("");
}
const k1 = (k) => (k === 1 ? "" : `${k}`);
// 円の周および内部を表す条件（AP : BP = 2 : 1 なら B 側の円の内部が AP ≧ 2BP、1 : 2 なら A 側が AP ≦ BP/2）
const inside = (m) => (m === 2 ? "\\mathrm{AP} \\geqq 2\\mathrm{BP}" : "\\mathrm{AP} \\leqq \\frac{1}{2}\\mathrm{BP}");
const P = (name, x, y) => `\\mathrm{${name}}${pt(x, y)}`;
const W = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const OBJ = [[1, 1], [1, -1], [-1, 1]];

const locusTheme = {
  id: "m2-2-set-locus",
  unitId: "m2-2",
  name: "軌跡と領域",
  description: "2点 A、B を題材に、2点から等距離な点の軌跡、アポロニウスの円、円周上を動く点と定点の中点の軌跡、不等式の表す領域、円の内部での最大・最小、アポロニウスの円の証明まで（前の小問の結果を使って解き進める）",
  flow: true,
  build(r) {
    for (;;) {
      const A = [r.int(-2, 2), r.int(-2, 2)], w = r.pick(W), B = [A[0] + 3 * w[0], A[1] + 3 * w[1]];
      const [m, n] = r.pick([[2, 1], [1, 2]]);
      // AP : BP = 2 : 1 なら中心は A + 4w、1 : 2 なら A - w。半径は 2|w|
      const k = m === 2 ? 4 : -1, C = [A[0] + k * w[0], A[1] + k * w[1]], R2 = 4 * (w[0] ** 2 + w[1] ** 2);
      if (C[0] ** 2 + C[1] ** 2 <= R2) continue; // 原点は円の外
      return { A, B, w, m, n, C, R2, obj: r.pick(OBJ) };
    }
  },
  proofContexts: (ctx) => [ctx],
  intro: ({ A, B }) => `座標平面上に2点 $${P("A", ...A)}$、$${P("B", ...B)}$ がある。点 $\\mathrm{P}(x,\\ y)$ について、次の問いに答えよ。`,
  items: [
    {
      id: "bisector", name: "2点から等距離な点の軌跡", b: 36,
      given: ({ A, w }) => `$\\mathrm{AP} = \\mathrm{BP}$ を満たす点 $\\mathrm{P}$ の軌跡は直線 $${lin(norm(2 * w[0], 2 * w[1], -(2 * (w[0] * A[0] + w[1] * A[1]) + 3 * (w[0] ** 2 + w[1] ** 2))))} = 0$ である。`,
      make({ A, B, w }) {
        const L = norm(2 * w[0], 2 * w[1], -(2 * (w[0] * A[0] + w[1] * A[1]) + 3 * (w[0] ** 2 + w[1] ** 2)));
        return {
          question: "$\\mathrm{AP} = \\mathrm{BP}$ を満たす点 $\\mathrm{P}$ の軌跡を求めよ。",
          answer: `直線 $${lin(L)} = 0$`,
          steps: [
            { text: "$\\mathrm{AP} = \\mathrm{BP}$ より $\\mathrm{AP}^2 = \\mathrm{BP}^2$ なので", math: `${sqPt(A)} = ${sqPt(B)}` },
            { text: "展開すると $x^2$、$y^2$ が消えて、整理すると", math: `⟦${lin(L)}⟧ = 0` },
            { text: "逆に、この直線上の点は $\\mathrm{AP} = \\mathrm{BP}$ を満たす。よって軌跡は直線（線分 $\\mathrm{AB}$ の垂直二等分線）である。" },
          ],
          check: { type: "locusReg", kind: "bisector", A, B, eq: lin(L) },
        };
      },
    },
    {
      id: "apollo", name: "アポロニウスの円", b: 42,
      given: ({ m, n, C, R2 }) => `$\\mathrm{AP} : \\mathrm{BP} = ${m} : ${n}$ を満たす点 $\\mathrm{P}$ の軌跡は、中心 $${pt(...C)}$、半径 $${root(R2)}$ の円である。`,
      make({ A, B, m, n, C, R2 }) {
        // 誤り：m²、n² でなく m、n のまま2乗の式に入れた（n·AP² = m·BP²）
        const Cw = [0, 1].map((i) => new Q(n * A[i] - m * B[i], n - m)), Rw = Cw[0].mul(Cw[0]).add(Cw[1].mul(Cw[1])).sub(new Q(n * (A[0] ** 2 + A[1] ** 2) - m * (B[0] ** 2 + B[1] ** 2), n - m));
        return {
          question: `$\\mathrm{AP} : \\mathrm{BP} = ${m} : ${n}$ を満たす点 $\\mathrm{P}$ の軌跡を求めよ。`,
          answer: `中心 $${pt(...C)}$、半径 $${root(R2)}$ の円`,
          steps: [
            { text: `$${k1(n)}\\mathrm{AP} = ${k1(m)}\\mathrm{BP}$ より、両辺を2乗して $${k1(n * n)}\\mathrm{AP}^2 = ${k1(m * m)}\\mathrm{BP}^2$ なので`, math: `${n * n === 1 ? "" : n * n}\\{${sqPt(A)}\\} = ${m * m === 1 ? "" : m * m}\\{${sqPt(B)}\\}` },
            { text: "展開して整理し、平方完成すると", math: `⟦${circ(C, R2)}⟧` },
            { text: `逆に、この円上の点は $\\mathrm{AP} : \\mathrm{BP} = ${m} : ${n}$ を満たす。よって軌跡は中心 $⟦${pt(...C)}⟧$、半径 $⟦${root(R2)}⟧$ の円である。` },
          ],
          mistake: {
            claim: `$\\mathrm{AP} : \\mathrm{BP} = ${m} : ${n}$ を $${k1(n)}\\mathrm{AP}^2 = ${k1(m)}\\mathrm{BP}^2$ と2乗の式にした`,
            wrong: `中心 $${pt(...Cw)}$、半径 $${Rw.isInt() ? root(Rw.n) : `\\sqrt{${Rw.tex()}}`}$ の円`,
            point: `$${k1(n)}\\mathrm{AP} = ${k1(m)}\\mathrm{BP}$ の両辺を2乗すると、係数も2乗されて $${k1(n * n)}\\mathrm{AP}^2 = ${k1(m * m)}\\mathrm{BP}^2$ になる。`,
          },
          check: { type: "locusReg", kind: "apollo", A, B, m, n, c: C.map(String), r: root(R2) },
        };
      },
    },
    {
      id: "midpoint", name: "中点の軌跡", b: 47, uses: ["apollo"],
      make({ A, C, R2, w, m, n }) {
        const M = [0, 1].map((i) => new Q(A[i] + C[i], 2)), r2 = w[0] ** 2 + w[1] ** 2;
        return {
          question: `点 $\\mathrm{Q}$ が $\\mathrm{AQ} : \\mathrm{BQ} = ${m} : ${n}$ を満たしながら動くとき、線分 $\\mathrm{AQ}$ の中点 $\\mathrm{M}$ の軌跡を求めよ。`,
          answer: `中心 $${pt(...M)}$、半径 $${root(r2)}$ の円`,
          steps: [
            { text: `@{apollo}、点 $\\mathrm{Q}(s,\\ t)$ は円 $${circ(C, R2)}$ の上にある。` },
            { text: "$\\mathrm{M}(x,\\ y)$ は $\\mathrm{AQ}$ の中点なので", math: `x = \\frac{${A[0]} + s}{2},\\quad y = \\frac{${A[1]} + t}{2} \\quad \\Longrightarrow \\quad s = ${poly1(2, -A[0])},\\ t = ${poly1(2, -A[1], "y")}` },
            { text: "これを円の式に代入すると", math: `\\left(${poly1(2, -(A[0] + C[0]))}\\right)^2 + \\left(${poly1(2, -(A[1] + C[1]), "y")}\\right)^2 = ${R2}` },
            { text: `両辺を $4$ で割って整理すると $${circ(M, new Q(R2, 4))}$。よって軌跡は中心 $⟦${pt(...M)}⟧$、半径 $⟦${root(r2)}⟧$ の円である。` },
          ],
          check: { type: "locusReg", kind: "midpoint", A, qc: C, qR2: R2, c: M.map((x) => x.tex()), r: root(r2) },
        };
      },
    },
    {
      id: "region-half", name: "不等式の表す領域", b: 51, uses: ["bisector"],
      make({ A, B, w }) {
        const L = norm(2 * w[0], 2 * w[1], -(2 * (w[0] * A[0] + w[1] * A[1]) + 3 * (w[0] ** 2 + w[1] ** 2)));
        const vA = L[0] * A[0] + L[1] * A[1] + L[2], op = vA < 0 ? "<" : ">";
        return {
          question: "$\\mathrm{AP} < \\mathrm{BP}$ を満たす点 $\\mathrm{P}$ 全体の表す領域を、$x$、$y$ の不等式で表せ。",
          answer: `$${lin(L)} ${op} 0$`,
          steps: [
            { text: `@{bisector}、$\\mathrm{AP} = \\mathrm{BP}$ となるのは直線 $${lin(L)} = 0$ の上。領域はこの直線で分けられた片側である。` },
            { text: "点 $\\mathrm{A}$ は $\\mathrm{AP} < \\mathrm{BP}$ を満たす（$\\mathrm{AP} = 0$）。$\\mathrm{A}$ の座標を代入すると", math: `${numer(L, A)} = ⟦${vA}⟧` },
            { text: `よって、求める領域は $\\mathrm{A}$ を含む側で $⟦${lin(L)} ${op} 0⟧$（境界線を含まない）。` },
          ],
          why: {
            question: "直線で分けられた領域のどちら側かを、1点の座標を代入して判定してよいのはなぜか。説明せよ。",
            answer: "直線 $ax + by + c = 0$ は平面を2つの部分に分ける。$ax + by + c$ の値は直線上でだけ $0$ になり、同じ側の点の間を直線をまたがずに動くと符号が変わらないので、一方の側では常に正、他方では常に負である。よって、1点を代入して符号を調べれば、その点を含む側全体の符号がわかる。",
            rubric: [
              { pts: 3, text: "直線が平面を2つの部分に分けることを述べている" },
              { pts: 4, text: "同じ側では $ax + by + c$ の符号が変わらないこと（直線上でだけ 0 になる）を述べている" },
              { pts: 3, text: "1点の符号でその側全体がわかると結論づけている" },
            ],
          },
          check: { type: "locusReg", kind: "half", A, B, ineq: `${lin(L)} ${op} 0` },
        };
      },
    },
    {
      id: "region-max", name: "円の内部での1次式の最大値", b: 56, uses: ["apollo"],
      make({ A, B, m, n, C, R2, obj }) {
        const [s, t] = obj, c0 = s * C[0] + t * C[1], [cS, rS] = sqrtSimp(R2 * (s * s + t * t));
        const mx = rS === 1 ? String(c0 + cS) : terms([[c0, ""], [cS, `\\sqrt{${rS}}`]]);
        const wr = (() => { const [a, b] = sqrtSimp(R2); return b === 1 ? String(c0 + a) : terms([[c0, ""], [a, `\\sqrt{${b}}`]]); })();
        const f = terms([[s, "x"], [t, "y"]]);
        return {
          question: `点 $\\mathrm{P}(x,\\ y)$ が $${inside(m)}$ を満たす範囲を動くとき、$${f}$ の最大値を求めよ。`,
          answer: `$${mx}$`,
          steps: [
            { text: `@{apollo}、点 $\\mathrm{P}$ が動く範囲は、中心 $${pt(...C)}$、半径 $${root(R2)}$ の円の周および内部である。` },
            { text: `$${f} = k$ とおくと、これは直線を表す。この直線が円と共有点をもつ範囲で $k$ が最大になるのは、直線が円に接するときである。中心と直線の距離が半径に等しいので`, math: `\\frac{|${c0} - k|}{\\sqrt{${s * s + t * t}}} = ${root(R2)}` },
            { text: `よって $k = ${c0 === 0 ? "" : `${c0} `}\\pm ${surd(cS, rS)}$ で、最大値は $⟦${mx}⟧$。` },
          ],
          mistake: {
            claim: `中心での値 $${c0}$ に半径 $${root(R2)}$ を足して最大値とした`,
            wrong: `$${wr}$`,
            point: `$${f}$ の値は、直線 $${f} = k$ と中心の距離で決まる。距離には $\\sqrt{${s * s + t * t}}$ で割る分が入るので、半径をそのまま足すのではない。`,
          },
          check: { type: "locusReg", kind: "max", A, B, m, n, side: m === 2 ? "ge" : "le", obj, max: mx },
        };
      },
    },
    {
      id: "region-min", name: "円の内部での x² + y² の最小値", b: 61, uses: ["apollo"],
      make({ A, B, m, n, C, R2 }) {
        const C2 = C[0] ** 2 + C[1] ** 2, [c, r] = sqrtSimp(C2 * R2), mn = r === 1 ? String(C2 + R2 - 2 * c) : terms([[C2 + R2, ""], [-2 * c, `\\sqrt{${r}}`]]);
        return {
          question: `点 $\\mathrm{P}(x,\\ y)$ が $${inside(m)}$ を満たす範囲を動くとき、$x^2 + y^2$ の最小値を求めよ。`,
          answer: `$${mn}$`,
          steps: [
            { text: `@{apollo}、点 $\\mathrm{P}$ が動く範囲は、中心 $\\mathrm{C}${pt(...C)}$、半径 $${root(R2)}$ の円の周および内部である。` },
            { text: `$x^2 + y^2 = \\mathrm{OP}^2$（$\\mathrm{O}$ は原点）。$\\mathrm{OC} = \\sqrt{${C2}}$ は半径より大きいので、$\\mathrm{O}$ は円の外にある。$\\mathrm{OP}$ が最小になるのは、$\\mathrm{P}$ が線分 $\\mathrm{OC}$ と円の交点にあるときで` , math: `\\mathrm{OP} = \\mathrm{OC} - (\\text{半径}) = ⟦${root(C2)} - ${root(R2)}⟧` },
            { text: "よって最小値は", math: `\\left(${root(C2)} - ${root(R2)}\\right)^2 = ⟦${mn}⟧` },
          ],
          mistake: {
            claim: "$\\mathrm{OC}^2$ から半径の2乗を引いて最小値とした",
            wrong: `$${C2 - R2}$`,
            point: "最小になるのは $\\mathrm{OP} = \\mathrm{OC} - (\\text{半径})$ のとき。2乗するのは差をとってから。",
          },
          check: { type: "locusReg", kind: "min", A, B, m, n, side: m === 2 ? "ge" : "le", min: mn },
        };
      },
    },
    {
      id: "apollo-proof", name: "アポロニウスの円の証明", b: 66,
      make() {
        return {
          kind: "proof",
          question: "2点 $\\mathrm{A}(0,\\ 0)$、$\\mathrm{B}(b,\\ 0)$（$b > 0$）と正の数 $m$、$n$（$m \\neq n$）について、$\\mathrm{AP} : \\mathrm{BP} = m : n$ を満たす点 $\\mathrm{P}$ の軌跡が円であることを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$\\mathrm{P}(x,\\ y)$ とする。$n\\mathrm{AP} = m\\mathrm{BP}$ の両辺は正なので、2乗した $n^2\\mathrm{AP}^2 = m^2\\mathrm{BP}^2$ と同じ条件である。", math: "n^2(x^2 + y^2) = m^2\\{(x - b)^2 + y^2\\}" },
            { text: "整理すると、$n^2 - m^2 \\neq 0$ なので両辺を $n^2 - m^2$ で割って", math: "x^2 + y^2 + \\frac{2m^2b}{n^2 - m^2}x - \\frac{m^2b^2}{n^2 - m^2} = 0" },
            { text: "平方完成すると", math: "\\left(x + \\frac{m^2b}{n^2 - m^2}\\right)^2 + y^2 = ⟦\\frac{m^2n^2b^2}{(n^2 - m^2)^2}⟧" },
            { text: "右辺は正なので、これは中心 $\\left(-\\frac{m^2b}{n^2 - m^2},\\ 0\\right)$、半径 $\\frac{mnb}{|n^2 - m^2|}$ の円を表す。式の変形はすべて逆にたどれるので、この円上の点はすべて条件を満たす。よって軌跡は円である。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "条件を $n^2\\mathrm{AP}^2 = m^2\\mathrm{BP}^2$ と座標の式で表している" },
            { pts: 4, text: "$m \\neq n$ を使って割り、平方完成して円の方程式にしている" },
            { pts: 3, text: "右辺が正であることと、逆も成り立つことを述べて結論づけている" },
          ],
          check: { type: "locusReg", kind: "apolloProof" },
        };
      },
    },
  ],
};

// 空欄の答え（3文字以上）が問題文に見えるときは、空欄にしない
for (const it of locusTheme.items) {
  const make = it.make;
  it.make = (ctx) => {
    const p = make(ctx);
    const unq = (s) => s && s.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && p.question.includes(x) ? x : whole));
    return { ...p, steps: safeBlanks(p.steps.map((s) => ({ ...s, text: unq(s.text), ...(s.math ? { math: unq(s.math) } : {}) }))) };
  };
}

export default [locusTheme];
