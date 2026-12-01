// 数学Ⅰ 二次関数（m1-3）大問テーマ：連立2次不等式
//   ① x^2 - (r1 + r2)x + r1 r2 < 0      （解は r1 < x < r2、m < r1）
//   ② x^2 - (a + m)x + ma ≦ 0  = (x - m)(x - a) ≦ 0
import { poly2, factor, cases, terms } from "../lib/tex.js";

const ineqTheme = {
  id: "m1-3-set-ineq",
  unitId: "m1-3",
  name: "連立2次不等式",
  description: "2つの2次不等式を題材に、それぞれを解く問題から、文字を含む場合分け・整数解の個数まで",
  build(r) {
    const m = r.int(-2, 2);
    const r1 = m + r.int(1, 3), r2 = r1 + r.int(4, 6);
    const a0 = r.pick([-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7].filter((a) => a !== m));
    return { m, r1, r2, a0 };
  },
  intro: ({ m, r1, r2 }) => `$a$ を定数とし、2つの不等式 ① $${poly2(1, -(r1 + r2), r1 * r2)} < 0$、② $${ineq2(m)}$ について、次の問いに答えよ。`,
  graph: ({ m, r1, r2 }) => ({
    f: (x, t) => (x - m) * (x - t),
    param: { name: "a", min: m - 4, max: r2 + 2, step: 0.1, value: r1 + 2.5 },
    vlines: [r1, r2],
    xHighlight: (x) => x > r1 && x < r2,
  }),
  items: [
    {
      id: "solve-1", name: "① を解く", b: 42,
      make({ r1, r2 }) {
        return {
          question: "不等式 ① を解け。",
          answer: `$${r1} < x < ${r2}$`,
          steps: [
            { text: "左辺を因数分解する。", math: `${factor(r1)}${factor(r2)} < 0` },
            { text: `$y = ${factor(r1)}${factor(r2)}$ のグラフ（下に凸）が $x$ 軸より下にある範囲なので、$${r1} < x < ${r2}$。` },
          ],
          check: { type: "ineq", coef: [1, -(r1 + r2), r1 * r2], op: "<", pred: (x) => x > r1 && x < r2 },
        };
      },
    },
    {
      id: "solve-2-at", name: "a に値を代入して ② を解く", b: 46,
      make({ m, a0 }) {
        const lo = Math.min(m, a0), hi = Math.max(m, a0);
        return {
          question: `$a = ${a0}$ のとき、不等式 ② を解け。`,
          answer: `$${lo} \\leqq x \\leqq ${hi}$`,
          steps: [
            { text: `$a = ${a0}$ を代入する。`, math: `${poly2(1, -(a0 + m), a0 * m)} \\leqq 0` },
            { text: "因数分解する。", math: `${factor(lo)}${factor(hi)} \\leqq 0` },
            { text: `よって $${lo} \\leqq x \\leqq ${hi}$。` },
          ],
          check: { type: "ineq", coef: [1, -(a0 + m), a0 * m], op: "\\leqq", pred: (x) => x >= lo && x <= hi },
        };
      },
    },
    {
      id: "solve-2", name: "文字を含む ② を場合分けして解く", b: 56,
      make({ m }) {
        return {
          question: "不等式 ② を解け。",
          answer: `$${cases([[`a \\leqq x \\leqq ${m}`, `a < ${m}`], [`x = ${m}`, `a = ${m}`], [`${m} \\leqq x \\leqq a`, `a > ${m}`]])}$`,
          steps: [
            { text: "左辺を因数分解する。", math: `${factor(m)}(x - a) \\leqq 0` },
            { text: `2つの数 $${m}$ と $a$ のどちらが大きいかで、答えの形が変わる。$a$ と $${m}$ の大小で場合分けする。` },
            { text: `(i) $a < ${m}$ のとき：$a \\leqq x \\leqq ${m}$` },
            { text: `(ii) $a = ${m}$ のとき：$${factor(m)}^2 \\leqq 0$ となり、$x = ${m}$` },
            { text: `(iii) $a > ${m}$ のとき：$${m} \\leqq x \\leqq a$` },
          ],
          check: { type: "paramIneq", truth: (a, x) => (x - m) * (x - a) <= 0,
            pred: (a, x) => (a < m ? x >= a && x <= m : a === m ? x === m : x >= m && x <= a) },
        };
      },
    },
    {
      id: "exists", name: "① と ② を同時に満たす x が存在する条件", b: 62,
      make({ m, r1, r2 }) {
        return {
          question: "① と ② を同時に満たす $x$ が存在するような $a$ の値の範囲を求めよ。",
          answer: `$a > ${r1}$`,
          steps: [
            { text: `① の解は $${r1} < x < ${r2}$。② の解は、$a < ${m}$ なら $a \\leqq x \\leqq ${m}$、$a = ${m}$ なら $x = ${m}$、$a > ${m}$ なら $${m} \\leqq x \\leqq a$。` },
            { text: `$a \\leqq ${m}$ のとき、② の解はすべて $x \\leqq ${m}$ なので、① の範囲（$x > ${r1}$）と重ならない。` },
            { text: `$a > ${m}$ のとき、② の解 $${m} \\leqq x \\leqq a$ が ① と重なるのは、右端 $a$ が $${r1}$ より大きいとき。` },
            { text: `数直線で確かめて、$a > ${r1}$。（$a = ${r1}$ のときは、① が $x = ${r1}$ を含まないので重ならない）` },
          ],
          check: { type: "existsX", m, r1, r2, pred: (a) => a > r1 },
        };
      },
    },
    {
      id: "int-count", name: "同時に満たす整数がちょうど2個", b: 70,
      make({ m, r1, r2 }) {
        return {
          question: "① と ② を同時に満たす整数 $x$ がちょうど2個となるような $a$ の値の範囲を求めよ。",
          answer: `$${r1 + 2} \\leqq a < ${r1 + 3}$`,
          steps: [
            { text: `① を満たす整数は $x = ${r1 + 1},\\ ${r1 + 2},\\ ${r1 + 3},\\ \\cdots$（$${r1}$ より大きい）。` },
            { text: `共通部分ができるのは $a > ${r1}$ のときで、共通部分は $${r1} < x \\leqq a$（ただし $x < ${r2}$）の形になる。` },
            { text: `この範囲に整数がちょうど2個（$${r1 + 1}$ と $${r1 + 2}$）入ればよい。$${r1 + 2}$ は含み、$${r1 + 3}$ は含まない。` },
            { text: `よって $${r1 + 2} \\leqq a < ${r1 + 3}$。（$a = ${r1 + 2}$ のときは $x = ${r1 + 2}$ を含むので2個になる）` },
          ],
          check: { type: "intCount", m, r1, r2, count: 2, pred: (a) => a >= r1 + 2 && a < r1 + 3 },
        };
      },
    },
  ],
};

// ② の式：x^2 - (a + m)x + ma ≦ 0
function ineq2(m) {
  if (m === 0) return "x^2 - ax \\leqq 0";
  const inner = m > 0 ? `a + ${m}` : `a - ${-m}`;
  return `x^2 - (${inner})x ${terms([[m, "a"]]).startsWith("-") ? "- " + terms([[-m, "a"]]) : "+ " + terms([[m, "a"]])} \\leqq 0`;
}

export default [ineqTheme];
