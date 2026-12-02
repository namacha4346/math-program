// 数学Ⅰ 二次関数（m1-3）の大問テーマ
// テーマは「共通の設定（ctx）」と、その設定を使う小問の候補（items）からなる。
// 小問の b は目安偏差値（偏差値 b の生徒の正答率がちょうど 50%）。今は作成者の見積もり（暫定）。
//
// make(ctx) が返すもの（src/formats.js が出題形式に合わせて変換する）
//   question, answer, steps … 解説の ⟦ ⟧ は「穴埋め・会話文で空欄にできる値」
//   check                    … 自動テスト用
//   mistake（任意）          … 会話文の「誤り指摘」用：{ claim: 誤った考え, wrong: 誤った答え, point: 誤りの説明 }
//   why（任意）              … 記述の「理由説明」用：{ question, answer, rubric }
//   kind: "proof"（任意）    … 証明問題
import { Q } from "../lib/frac.js";
import { poly2, poly1, signed, factor, pt, cases, list } from "../lib/tex.js";
import { completeSquare, extrema, extText } from "../generators/m1-3.js";

const UNIT = "m1-3";

// √n を k√m に
function surd(n) {
  let k = 1, m = n;
  for (let i = 2; i * i <= m; i++) while (m % (i * i) === 0) { m /= i * i; k *= i; }
  return { k, m };
}
const surdTex = ({ k, m }) => (m === 1 ? String(k) : `${k === 1 ? "" : k}\\sqrt{${m}}`);

// =====================================================================
// テーマ1：文字を含む放物線  f(x) = x^2 - 2ax + a + c
// =====================================================================
const paramTheme = {
  id: "m1-3-set-param",
  unitId: UNIT,
  name: "文字を含む放物線",
  description: "f(x) = x² − 2ax + a + c を題材に、代入した計算から、最小値の場合分け・解の配置・定点の証明まで",
  build(r) {
    const r2 = r.pick([2, 3, 4, 5]), c = r2 * (r2 - 1), r1 = 1 - r2; // a^2 - a - c = (a - r1)(a - r2)
    const cand = [];
    for (let a = -8; a <= 8; a++) if (a !== 0 && (a < r1 || a > r2)) cand.push(a);
    return { r1, r2, c, a0: r.pick(cand), L: r.pick([2, 3, 4]) };
  },
  intro: ({ c }) => `$a$ を定数とし、$f(x) = x^2 - 2ax + a ${signed(c)}$ とする。放物線 $y = f(x)$ について、次の問いに答えよ。`,
  graph: ({ c, L, r1 }) => ({
    f: (x, t) => x * x - 2 * t * x + t + c,
    param: { name: "a", min: r1 - 3, max: c + 4, step: 0.1, value: 0.5 },
    domain: () => [0, L],
    vlines: [1],
    view: { xmin: -8, xmax: 10, ymin: -20, ymax: 30 },
  }),
  items: [
    {
      id: "vertex-at", name: "値を代入して頂点", b: 38,
      make({ a0, c }) {
        const B = -2 * a0, C = a0 + c, q = -a0 * a0 + a0 + c;
        return {
          question: `$a = ${a0}$ のとき、放物線 $y = f(x)$ の頂点の座標を求めよ。`,
          answer: `$${pt(a0, q)}$`,
          steps: [
            { text: `$a = ${a0}$ を代入すると`, math: `f(x) = ⟦${poly2(1, B, C)}⟧` },
            { text: "平方完成する。", math: completeSquare(1, B, C).math },
            { text: `よって頂点は $⟦${pt(a0, q)}⟧$。` },
          ],
          mistake: {
            claim: `$a = ${a0}$ を代入すると $f(x) = ${poly2(1, B, C)} = (x ${signed(-a0)})^2 ${signed(q)}$。頂点の $x$ 座標はかっこの中の数と同じで $${-a0}$`,
            wrong: `$${pt(-a0, q)}$`,
            point: `$y = (x - p)^2 + q$ の頂点は $(p,\\ q)$ なので、$(x ${signed(-a0)})^2$ の頂点の $x$ 座標は、かっこの中の数と符号が逆の $${a0}$ になる。`,
          },
          check: { type: "vertex", coef: [1, B, C], p: a0, q },
        };
      },
    },
    {
      id: "vertex-param", name: "頂点を文字で表す", b: 46,
      make({ c }) {
        const qa = poly2(-1, 1, c, "a");
        return {
          question: "放物線 $y = f(x)$ の頂点の座標を $a$ を用いて表せ。",
          answer: `$\\left(a,\\ ${qa}\\right)$`,
          steps: [
            { text: "$a$ を数と同じように扱って平方完成する。", math: `f(x) = (x - ⟦a⟧)^2 + \\left(⟦${qa}⟧\\right)` },
            { text: `よって頂点は $\\left(a,\\ ${qa}\\right)$。` },
          ],
          check: { type: "vertexParam", coefFn: (t) => [1, -2 * t, t + c], p: (t) => t, q: (t) => -t * t + t + c },
        };
      },
    },
    {
      id: "roots-at", name: "値を代入して x 軸との共有点", b: 50,
      make({ a0, c }) {
        const d4 = a0 * a0 - a0 - c, s = surd(d4);
        const roots = [a0 - Math.sqrt(d4), a0 + Math.sqrt(d4)];
        const ans = s.m === 1 ? `x = ${list([a0 - s.k, a0 + s.k])}` : `x = ${a0} \\pm ${surdTex(s)}`;
        const C = a0 + c;
        const question = `$a = ${a0}$ のとき、放物線 $y = f(x)$ と $x$ 軸の共有点の $x$ 座標を求めよ。`;
        if (C === 0) {
          return {
            question,
            answer: `$${ans}$`,
            steps: [
              { text: `$a = ${a0}$ のとき、$f(x) = 0$ は`, math: `⟦${poly2(1, -2 * a0, 0)}⟧ = 0` },
              { text: "共通因数 $x$ でくくる。", math: `x⟦${factor(2 * a0)}⟧ = 0` },
              { text: `よって $${ans}$。` },
            ],
            check: { type: "roots", coef: [1, -2 * a0, 0], roots },
          };
        }
        const inner = C < 0 ? `(${C})` : String(C);
        return {
          question,
          answer: `$${ans}$`,
          steps: [
            { text: `$a = ${a0}$ のとき、$f(x) = 0$ は`, math: `⟦${poly2(1, -2 * a0, a0 + c)}⟧ = 0` },
            { text: `$x$ の係数が偶数なので、解の公式 $x = -b' \\pm \\sqrt{b'^2 - C}$（$b' = ⟦${-a0}⟧$、$C = ${C}$）を使う。`,
              math: `x = ${a0} \\pm \\sqrt{${a0 * a0} - ${inner}} = ${a0} \\pm \\sqrt{⟦${d4}⟧}` },
            { text: s.m === 1 ? `$\\sqrt{⟦${d4}⟧} = ${s.k}$ なので $${ans}$。` : s.k > 1 ? `$\\sqrt{⟦${d4}⟧} = ⟦${surdTex(s)}⟧$ と簡単にして $${ans}$。` : `よって $${ans}$。` },
          ],
          check: { type: "roots", coef: [1, -2 * a0, a0 + c], roots },
        };
      },
    },
    {
      id: "two-points", name: "x 軸と2点で交わる条件", b: 55,
      make({ r1, r2, c }) {
        return {
          question: "放物線 $y = f(x)$ が $x$ 軸と異なる2点で交わるような $a$ の値の範囲を求めよ。",
          answer: `$a < ${r1},\\ ${r2} < a$`,
          steps: [
            { text: "$x$ 軸と異なる2点で交わる条件は、$f(x) = 0$ の判別式 $D$ が $⟦D > 0⟧$ となること。" },
            { text: "$x$ の係数が $-2a$ なので $\\frac{D}{4}$ を使う。", math: `\\frac{D}{4} = a^2 - (a ${signed(c)}) = ⟦${poly2(1, -1, -c, "a")}⟧ = ⟦${factor(r1, "a")}${factor(r2, "a")}⟧ > 0` },
            { text: `よって $⟦a < ${r1},\\ ${r2} < a⟧$。` },
          ],
          mistake: {
            claim: `$x$ 軸と共有点をもつ条件だから $\\frac{D}{4} = ${factor(r1, "a")}${factor(r2, "a")} \\geqq 0$`,
            wrong: `$a \\leqq ${r1},\\ ${r2} \\leqq a$`,
            point: "「異なる2点で交わる」ので $D > 0$ でなければならない。$D = 0$ のときは $x$ 軸に接する（共有点は1個）。",
          },
          why: {
            question: "放物線 $y = f(x)$ が $x$ 軸と異なる2点で交わる条件が「$f(x) = 0$ の判別式 $D$ について $D > 0$」となる理由を説明せよ。",
            answer: "放物線と $x$ 軸の共有点の $x$ 座標は、$f(x) = 0$ の実数解である。異なる2点で交わることは、$f(x) = 0$ が異なる2つの実数解をもつことと同じで、その条件は判別式 $D > 0$ である。",
            rubric: [
              { pts: 4, text: "共有点の $x$ 座標が $f(x) = 0$ の実数解であることを述べている" },
              { pts: 3, text: "「異なる2点」と「異なる2つの実数解」を結びつけている" },
              { pts: 3, text: "異なる2つの実数解をもつ条件が $D > 0$ であると述べている" },
            ],
          },
          check: { type: "paramRoots", coefFn: (t) => [1, -2 * t, t + c], cond: "two", pred: (t) => t < r1 || t > r2, tRange: [r1 - 5, r2 + 5] },
        };
      },
    },
    {
      id: "touch", name: "x 軸に接する条件と接点", b: 56,
      make({ r1, r2, c }) {
        return {
          question: "放物線 $y = f(x)$ が $x$ 軸に接するような $a$ の値と、そのときの接点の座標を求めよ。",
          answer: `$a = ${r1}$ のとき接点 $${pt(r1, 0)}$、$a = ${r2}$ のとき接点 $${pt(r2, 0)}$`,
          steps: [
            { text: "$x$ 軸に接する条件は、$f(x) = 0$ の判別式 $D$ が $⟦D = 0⟧$ となること。" },
            { text: "$\\frac{D}{4}$ を計算する。", math: `\\frac{D}{4} = a^2 - (a ${signed(c)}) = ⟦${factor(r1, "a")}${factor(r2, "a")}⟧ = 0` },
            { text: `よって $a = ⟦${r1},\\ ${r2}⟧$。` },
            { text: "接点は放物線の頂点なので、接点の $x$ 座標は軸の位置 $x = ⟦a⟧$ と等しい。" },
            { text: `$a = ${r1}$ のとき接点 $${pt(r1, 0)}$、$a = ${r2}$ のとき接点 $${pt(r2, 0)}$。` },
          ],
          check: { type: "paramRoots", coefFn: (t) => [1, -2 * t, t + c], cond: "touch", pred: (t) => t === r1 || t === r2, tRange: [r1 - 5, r2 + 5] },
        };
      },
    },
    {
      id: "fixed-point", name: "定点を通ることの証明", b: 58,
      make({ c }) {
        const y = new Q(4 * c + 1, 4).tex();
        return {
          kind: "proof",
          question: "$a$ の値にかかわらず、放物線 $y = f(x)$ はある定点を通ることを示し、その定点の座標を求めよ。",
          answer: `定点 $\\left(\\frac{1}{2},\\ ${y}\\right)$（証明は解説を参照）`,
          steps: [
            { text: "$f(x)$ を $a$ について整理する。", math: `y = x^2 ${signed(c)} + a(⟦1 - 2x⟧)` },
            { text: "これが $a$ の値にかかわらず成り立つのは、$a$ の係数が $0$ になるときである。", math: `⟦1 - 2x⟧ = 0 \\quad \\text{かつ} \\quad y = x^2 ${signed(c)}` },
            { text: `よって $x = ⟦\\frac{1}{2}⟧$、$y = ⟦${y}⟧$。` },
            { text: `したがって、放物線 $y = f(x)$ は $a$ の値にかかわらず定点 $\\left(\\frac{1}{2},\\ ${y}\\right)$ を通る。（証明終）` },
          ],
          rubric: [
            { pts: 3, text: "$f(x)$ を $a$ について整理している" },
            { pts: 3, text: "「$a$ の値にかかわらず成り立つ ⇔ $a$ の係数が 0」を使っている" },
            { pts: 2, text: "定点の座標を正しく求めている" },
            { pts: 2, text: "結論を明記している" },
          ],
          check: { type: "fixedPoint", coefFn: (t) => [1, -2 * t, t + c], pt: [0.5, c + 0.25] },
        };
      },
    },
    {
      id: "min-case", name: "最小値の場合分け", b: 60,
      make({ c, L }) {
        const f0 = poly1(1, c, "a"), fv = poly2(-1, 1, c, "a"), fL = poly1(1 - 2 * L, L * L + c, "a");
        return {
          question: `$0 \\leqq x \\leqq ${L}$ における $f(x)$ の最小値 $m(a)$ を求めよ。`,
          answer: `$m(a) = ${cases([[f0, "a < 0"], [fv, `0 \\leqq a \\leqq ${L}`], [fL, `a > ${L}`]])}$`,
          steps: [
            { text: "平方完成すると、グラフは下に凸で軸は直線 $x = ⟦a⟧$。", math: `f(x) = (x - a)^2 - a^2 + a ${signed(c)}` },
            { text: `軸 $x = a$ が定義域 $0 \\leqq x \\leqq ${L}$ の左外側・内側・右外側のどこにあるかで場合分けする。` },
            { text: `(i) $a < 0$ のとき：$x = 0$ で最小。$m(a) = f(0) = ⟦${f0}⟧$` },
            { text: `(ii) $0 \\leqq a \\leqq ${L}$ のとき：頂点 $x = a$ で最小。$m(a) = ⟦${fv}⟧$` },
            { text: `(iii) $a > ${L}$ のとき：$x = ${L}$ で最小。$m(a) = f(${L}) = ⟦${fL}⟧$` },
          ],
          mistake: {
            claim: `平方完成すると $f(x) = (x - a)^2 - a^2 + a ${signed(c)}$。下に凸だから頂点で最小になる。よって最小値は $${fv}$`,
            wrong: `$m(a) = ${fv}$`,
            point: `頂点 $x = a$ が定義域 $0 \\leqq x \\leqq ${L}$ の中にあるとは限らない。軸の位置で場合分けが必要。`,
          },
          why: {
            question: `$0 \\leqq x \\leqq ${L}$ における $f(x)$ の最小値を求めるとき、$a$ の値で場合分けが必要になる理由を説明せよ。`,
            answer: `$f(x)$ のグラフは下に凸で、軸は直線 $x = a$ である。軸が定義域 $0 \\leqq x \\leqq ${L}$ の内側にあれば頂点で最小になるが、外側にあれば定義域の端で最小になる。軸の位置は $a$ によって変わるので、$a$ の値で場合分けが必要になる。`,
            rubric: [
              { pts: 3, text: "軸が $x = a$ で、$a$ によって動くことを述べている" },
              { pts: 4, text: "軸が定義域の内側なら頂点、外側なら端で最小になることを述べている" },
              { pts: 3, text: "そのため $a$ の値で場合分けが必要と結論づけている" },
            ],
          },
          check: { type: "paramExtrema", coefFn: (t) => [1, -2 * t, t + c], domainFn: () => [0, L], tRange: [-4, L + 4],
            min: (t) => (t < 0 ? t + c : t <= L ? -t * t + t + c : (1 - 2 * L) * t + L * L + c) },
        };
      },
    },
    {
      id: "split", name: "解の配置（1 をはさむ）", b: 63,
      make({ r1, c }) {
        return {
          question: "方程式 $f(x) = 0$ が $1$ より大きい解と $1$ より小さい解を1つずつもつような $a$ の値の範囲を求めよ。",
          answer: `$a > ${1 + c}$`,
          steps: [
            { text: "$y = f(x)$ のグラフは下に凸。$x = 1$ のときの値が負なら、グラフは $x = 1$ の左右で必ず $x$ 軸と交わる。" },
            { text: "よって条件は $⟦f(1) < 0⟧$ だけでよい（判別式を調べる必要はない）。", math: `f(1) = 1 - 2a + a ${signed(c)} = ⟦${poly1(-1, 1 + c, "a")}⟧ < 0` },
            { text: `これを解いて $⟦a > ${1 + c}⟧$。` },
          ],
          why: {
            question: "方程式 $f(x) = 0$ が $1$ より大きい解と $1$ より小さい解を1つずつもつ条件が「$f(1) < 0$」だけでよい理由を、グラフを用いて説明せよ。",
            answer: "$y = f(x)$ のグラフは下に凸の放物線で、$x$ が十分大きいときも十分小さいときも $y > 0$ となる。$f(1) < 0$ ならグラフは $x = 1$ で $x$ 軸より下にあるので、$x < 1$ と $x > 1$ の両方で $x$ 軸と交わる。したがって判別式などを別に調べる必要はない。",
            rubric: [
              { pts: 3, text: "グラフが下に凸で、左右の遠くでは $y > 0$ であることを述べている" },
              { pts: 4, text: "$f(1) < 0$ なら $x = 1$ の左右で $x$ 軸と交わることを述べている" },
              { pts: 3, text: "判別式などの条件が不要になることを結論づけている" },
            ],
          },
          check: { type: "paramRoots", coefFn: (t) => [1, -2 * t, t + c], cond: "split", threshold: 1, pred: (t) => t > 1 + c, tRange: [r1 - 5, c + 6] },
        };
      },
    },
    {
      id: "max-of-min", name: "最小値 m(a) の最大値", b: 66,
      make({ c, L }) {
        const f0 = poly1(1, c, "a"), fv = poly2(-1, 1, c, "a"), fL = poly1(1 - 2 * L, L * L + c, "a");
        const top = new Q(4 * c + 1, 4).tex();
        return {
          question: `$0 \\leqq x \\leqq ${L}$ における $f(x)$ の最小値を $m(a)$ とする。$m(a)$ の最大値と、そのときの $a$ の値を求めよ。`,
          answer: `$a = \\frac{1}{2}$ のとき最大値 $${top}$`,
          steps: [
            { text: "まず $m(a)$ を求める（軸 $x = a$ と定義域の位置で場合分け）。", math: `m(a) = ${cases([[f0, "a < 0"], [fv, `0 \\leqq a \\leqq ${L}`], [fL, `a > ${L}`]])}` },
            { text: `(i) $a < 0$ では $m(a) = ${f0}$ は増加し、$m(a) < ${c}$。` },
            { text: `(ii) $0 \\leqq a \\leqq ${L}$ では平方完成して`, math: `m(a) = -\\left(a - ⟦\\frac{1}{2}⟧\\right)^2 + ⟦${top}⟧` },
            { text: `(iii) $a > ${L}$ では $m(a) = ${fL}$ は減少し、$m(a) < m(${L})$。` },
            { text: `$b = m(a)$ のグラフをかくと、$a = \\frac{1}{2}$ のとき最大値 $${top}$ をとる。` },
          ],
          check: { type: "maxOfMin", coefFn: (t) => [1, -2 * t, t + c], domainFn: () => [0, L], at: 0.5, v: c + 0.25, tRange: [-4, L + 4] },
        };
      },
    },
    {
      id: "both-gt-1", name: "解の配置（ともに 1 より大）", b: 70,
      make({ r1, r2, c }) {
        return {
          question: "方程式 $f(x) = 0$ が異なる2つの実数解をもち、それらがともに $1$ より大きくなるような $a$ の値の範囲を求めよ。",
          answer: `$${r2} < a < ${1 + c}$`,
          steps: [
            { text: "$y = f(x)$ のグラフ（下に凸、軸は $x = a$）が、$x > 1$ の部分で $x$ 軸と2点で交わる条件を考える。" },
            { text: "①判別式 $D > 0$、②軸 $x = a$ が $1$ より右、③$f(1) > 0$ の3つを同時に満たせばよい。" },
            { text: "①", math: `\\frac{D}{4} = ${factor(r1, "a")}${factor(r2, "a")} > 0 \\quad \\Rightarrow \\quad ⟦a < ${r1},\\ ${r2} < a⟧` },
            { text: "② $⟦a > 1⟧$" },
            { text: "③", math: `f(1) = 1 - 2a + a ${signed(c)} = ${poly1(-1, 1 + c, "a")} > 0 \\quad \\Rightarrow \\quad ⟦a < ${1 + c}⟧` },
            { text: `共通範囲を数直線で求めて $${r2} < a < ${1 + c}$。` },
          ],
          mistake: {
            claim: `判別式 $\\frac{D}{4} = ${factor(r1, "a")}${factor(r2, "a")} > 0$ と、$f(1) = ${poly1(-1, 1 + c, "a")} > 0$ の2つを満たせばいい`,
            wrong: `$a < ${r1},\\ ${r2} < a < ${1 + c}$`,
            point: `軸の条件（軸 $x = a$ が $1$ より右、つまり $a > 1$）が抜けている。$a < ${r1}$ のときは2つの解がともに $1$ より小さくなってしまう。`,
          },
          check: { type: "paramRoots", coefFn: (t) => [1, -2 * t, t + c], cond: "bothGt", threshold: 1, pred: (t) => t > r2 && t < 1 + c, tRange: [r1 - 5, c + 6] },
        };
      },
    },
  ],
};

// =====================================================================
// テーマ2：長方形の面積（文章題）  周の長さ 2P、縦 x、面積 S = x(P - x)
// =====================================================================
// 場面（単位も変わる）
const SCENES = [
  { unit: "cm", intro: (L) => `周の長さが $${L}$ cm の長方形がある。縦の長さを $x$ cm、面積を $S$ cm² とする。` },
  { unit: "cm", intro: (L) => `長さ $${L}$ cm のひもを使って長方形を作る。縦の長さを $x$ cm、面積を $S$ cm² とする。` },
  { unit: "m", intro: (L) => `長さ $${L}$ m のロープで、長方形の花だんを囲む。縦の長さを $x$ m、面積を $S$ m² とする。` },
];

const areaTheme = {
  id: "m1-3-set-area",
  unitId: UNIT,
  name: "長方形の面積（文章題）",
  description: "周の長さが決まった長方形の面積を二次関数で表し、最大値・不等式・動く範囲の最大値・正方形が最大の証明まで",
  build(r) {
    const P = r.pick([6, 8, 10, 12, 14, 16, 18, 20, 24]);
    const x1 = r.int(1, P / 2 - 1);
    const u = r.int(1, P / 2 - 2);
    const v = r.int(u + 2, P - 2);
    const scene = r.pick(SCENES);
    return { P, x1, u, v, scene, unit: scene.unit };
  },
  intro: ({ P, scene }) => scene.intro(2 * P),
  graph: ({ P }) => ({ f: (x) => -x * x + P * x, domain: () => [0, P], openDomain: true }),
  items: [
    {
      id: "width", name: "横の長さを式で表す", b: 36,
      make({ P, unit }) {
        return {
          question: "横の長さを $x$ を用いて表せ。",
          answer: `$${P} - x$（${unit}）`,
          steps: [
            { text: "縦と横の長さの和は、周の長さの半分。", math: `x + (\\text{横}) = ${2 * P} \\div 2 = ⟦${P}⟧` },
            { text: `よって横の長さは $⟦${P} - x⟧$ ${unit}。` },
          ],
          mistake: {
            claim: `周の長さが $${2 * P}$ だから、横の長さは $${2 * P} - x$`,
            wrong: `$${2 * P} - x$`,
            point: `周の長さは（縦＋横）× 2。縦と横の和は周の長さの半分の $${P}$ なので、横は $${P} - x$。`,
          },
          check: { type: "perimeter", P, width: (x) => P - x },
        };
      },
    },
    {
      id: "area-expr", name: "面積を式で表し、x の範囲を求める", b: 44,
      make({ P }) {
        return {
          question: "$S$ を $x$ の式で表せ。また、$x$ のとりうる値の範囲を求めよ。",
          answer: `$S = ${poly2(-1, P, 0)}$、$0 < x < ${P}$`,
          steps: [
            { text: "面積は（縦）×（横）。", math: `S = x(⟦${P} - x⟧) = ⟦${poly2(-1, P, 0)}⟧` },
            { text: `縦も横も正なので $x > 0$ かつ $${P} - x > 0$。よって $⟦0 < x < ${P}⟧$。` },
          ],
          mistake: {
            claim: `$S = x(${P} - x) = ${poly2(-1, P, 0)}$。$x$ は長さだから $0$ 以上で、$${P}$ 以下`,
            wrong: `$S = ${poly2(-1, P, 0)}$、$0 \\leqq x \\leqq ${P}$`,
            point: `$x = 0$ や $x = ${P}$ のときは縦か横が $0$ になり、長方形にならない。$0 < x < ${P}$ が正しい。`,
          },
          check: { type: "area", P, coef: [-1, P, 0], range: [0, P] },
        };
      },
    },
    {
      id: "area-max", name: "面積の最大値", b: 50,
      make({ P, unit }) {
        const h = P / 2, top = (P * P) / 4;
        return {
          question: "$S$ が最大となる $x$ の値と、$S$ の最大値を求めよ。",
          answer: `$x = ${h}$ のとき最大値 $${top}$（${unit}²）`,
          steps: [
            { text: "平方完成する。", math: `S = ${poly2(-1, P, 0)} = -(x - ⟦${h}⟧)^2 + ⟦${top}⟧` },
            { text: `$0 < x < ${P}$ の範囲に頂点 $x = ${h}$ が含まれるので、$x = ${h}$ のとき最大値 $${top}$。このとき縦と横が等しく、正方形になる。` },
          ],
          check: { type: "max", coef: [-1, P, 0], domain: [0, P], v: top, xs: [h] },
        };
      },
    },
    {
      id: "range-max-min", name: "範囲を制限したときの最大・最小", b: 53,
      make({ P, u, v }) {
        const e = extrema(-1, P, 0, u, v), h = P / 2;
        const where = h < u ? "範囲の左外側" : h > v ? "範囲の右外側" : "範囲の内側";
        return {
          question: `縦の長さを $${u} \\leqq x \\leqq ${v}$ の範囲で変えるとき、$S$ の最大値と最小値を求めよ。`,
          answer: `${extText("最大値", e.max)}、${extText("最小値", e.min)}`,
          steps: [
            { text: "平方完成すると、グラフは上に凸で軸は直線 $x = ⟦" + h + "⟧$。", math: `S = -(x - ${h})^2 + ${(P * P) / 4}` },
            { text: `軸 $x = ${h}$ は${where}にある。両端${h > u && h < v ? "と頂点" : ""}の値を比べる：$x = ${u}$ のとき $S = ⟦${u * (P - u)}⟧$、$x = ${v}$ のとき $S = ⟦${v * (P - v)}⟧$${h > u && h < v ? `、$x = ${h}$ のとき $S = ${(P * P) / 4}$` : ""}。` },
          ],
          check: { type: "extrema", coef: [-1, P, 0], domain: [u, v], min: { v: +e.min.v, xs: e.min.xs.map(Number) }, max: { v: +e.max.v, xs: e.max.xs.map(Number) } },
        };
      },
    },
    {
      id: "square-proof", name: "正方形のとき面積が最大になることの証明", b: 54,
      make({ P }) {
        const h = P / 2, top = (P * P) / 4;
        return {
          kind: "proof",
          question: "周の長さが一定の長方形のうち、面積が最大になるのは正方形のときであることを示せ。",
          answer: `（証明は解説を参照）$x = ${h}$（正方形）のとき最大値 $${top}$`,
          steps: [
            { text: "縦の長さを $x$ とすると、横の長さは $" + P + " - x$、面積は", math: `S = x(${P} - x) = ⟦${poly2(-1, P, 0)}⟧ \\quad (0 < x < ${P})` },
            { text: "平方完成する。", math: `S = -(x - ⟦${h}⟧)^2 + ⟦${top}⟧` },
            { text: `$(x - ${h})^2 \\geqq 0$ なので $S \\leqq ${top}$ であり、等号は $x = ${h}$ のときに成り立つ。` },
            { text: `$x = ${h}$ のとき横の長さも $${P} - ${h} = ⟦${h}⟧$ となり、縦と横が等しい。` },
            { text: "よって面積が最大になるのは正方形のときである。（証明終）" },
          ],
          rubric: [
            { pts: 2, text: "面積を $x$ の式で表し、$x$ の範囲を書いている" },
            { pts: 3, text: "平方完成して最大値を求めている" },
            { pts: 3, text: "最大となるとき縦と横が等しいことを示している" },
            { pts: 2, text: "結論を明記している" },
          ],
          check: { type: "max", coef: [-1, P, 0], domain: [0, P], v: top, xs: [h] },
        };
      },
    },
    {
      id: "area-ineq", name: "面積が一定以上になる範囲", b: 57,
      make({ P, x1, unit }) {
        const A = x1 * (P - x1), x2 = P - x1;
        return {
          question: `面積 $S$ が $${A}$ ${unit}² 以上となるような $x$ の値の範囲を求めよ。`,
          answer: `$${x1} \\leqq x \\leqq ${x2}$`,
          steps: [
            { text: "不等式をつくって整理する。", math: `${poly2(-1, P, 0)} \\geqq ${A} \\quad \\Rightarrow \\quad ⟦${poly2(1, -P, A)}⟧ \\leqq 0` },
            { text: "左辺を因数分解する。", math: `⟦${factor(x1)}${factor(x2)}⟧ \\leqq 0` },
            { text: `よって $⟦${x1} \\leqq x \\leqq ${x2}⟧$。これは $0 < x < ${P}$ を満たしている。` },
          ],
          mistake: {
            claim: `$${poly2(-1, P, 0)} \\geqq ${A}$ を整理すると $${factor(x1)}${factor(x2)} \\geqq 0$`,
            wrong: `$x \\leqq ${x1},\\ ${x2} \\leqq x$`,
            point: "両辺に $-1$ をかけて $x^2$ の係数を正にするとき、不等号の向きを逆にしていない。正しくは $(x - " + x1 + ")(x - " + x2 + ") \\leqq 0$。",
          },
          check: { type: "domainIneq", domain: [0, P], truth: (x) => x * (P - x) >= A, pred: (x) => x >= x1 && x <= x2 },
        };
      },
    },
    {
      id: "moving-max", name: "動く範囲での最大値", b: 68,
      make({ P }) {
        const h = P / 2, top = (P * P) / 4;
        const left = poly2(-1, P - 4, 2 * P - 4, "t"), right = poly2(-1, P, 0, "t");
        return {
          question: `$t$ を正の定数とし、縦の長さを $t \\leqq x \\leqq t + 2$ の範囲で変える（ただし $t + 2 < ${P}$）。このときの $S$ の最大値 $M(t)$ を求めよ。`,
          answer: `$M(t) = ${cases([[left, `0 < t \\leqq ${h - 2}`], [String(top), `${h - 2} < t < ${h}`], [right, `${h} \\leqq t < ${P - 2}`]])}$`,
          steps: [
            { text: "グラフは上に凸で軸は直線 $x = " + h + "$。範囲 $t \\leqq x \\leqq t + 2$ と軸の位置で場合分けする。", math: `S = -(x - ${h})^2 + ${top}` },
            { text: `(i) $t + 2 \\leqq ${h}$ すなわち $t \\leqq ⟦${h - 2}⟧$ のとき：範囲の右端 $x = t + 2$ で最大。`, math: `M(t) = -(t + 2)^2 + ${P}(t + 2) = ⟦${left}⟧` },
            { text: `(ii) $t < ${h} < t + 2$ すなわち $⟦${h - 2}⟧ < t < ${h}$ のとき：頂点で最大。$M(t) = ⟦${top}⟧$` },
            { text: `(iii) $t \\geqq ${h}$ のとき：範囲の左端 $x = t$ で最大。$M(t) = ⟦${right}⟧$` },
          ],
          check: { type: "paramExtrema", coefFn: () => [-1, P, 0], domainFn: (t) => [t, t + 2], tRange: [0.25, P - 2.25],
            max: (t) => (t <= h - 2 ? -(t + 2) * (t + 2) + P * (t + 2) : t < h ? top : -t * t + P * t) },
        };
      },
    },
  ],
};

export default [paramTheme, areaTheme];
