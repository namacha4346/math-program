// 数学Ⅰ 二次関数（m1-3）大問テーマ：放物線の移動
// 放物線 C: y = A(x - p)^2 + q を、平行移動・対称移動する
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { Q } from "../lib/frac.js";
import { poly2, vertexForm, pt, shift, coef, factor } from "../lib/tex.js";
import { std, completeSquare } from "../generators/m1-3.js";

const SYM = {
  x: { name: "$x$ 軸", rule: "(x,\\ y) \\to (x,\\ -y)", how: "$y$ を $-y$ に置き換える", map: ([p, q]) => [p, -q], flipA: true },
  y: { name: "$y$ 軸", rule: "(x,\\ y) \\to (-x,\\ y)", how: "$x$ を $-x$ に置き換える", map: ([p, q]) => [-p, q], flipA: false },
  o: { name: "原点", rule: "(x,\\ y) \\to (-x,\\ -y)", how: "$x$ を $-x$、$y$ を $-y$ に置き換える", map: ([p, q]) => [-p, -q], flipA: true },
};
const k = (A) => (A === 1 ? "" : A === -1 ? "-" : String(A));

const moveTheme = {
  id: "m1-3-set-move",
  unitId: "m1-3",
  name: "放物線の移動",
  description: "放物線 C の平行移動・対称移動から、条件に合うように移動する問題・共有点の証明まで",
  build(r) {
    const A = r.pick([1, 1, 2, -1]);
    const p = r.int(-3, 3), q = r.int(-4, 4);
    const s = r.intNot(-4, 4, [0]), t = r.intNot(-5, 5, [0]);
    const sym = r.pick(["x", "y", "o"]);
    const sym2 = r.pick(["x", "y"]);
    const P2 = p + r.intNot(-3, 3, [0]), Q2 = q + r.intNot(-4, 4, [0]);
    const x1 = P2 + r.intNot(-3, 2, [0]);
    const x2 = x1 + r.pick([1, 2, 3]);
    const pts = [x1, x2].map((x) => [x, A * (x - P2) ** 2 + Q2]);
    const x0 = r.int(-3, 3), d = r.pick([1, 2, 3]);
    return { A, p, q, s, t, sym, sym2, P2, Q2, pts, x0, d, y0: A * d * d };
  },
  intro: ({ A, p, q }) => {
    const { b, c } = std(A, p, q);
    return `放物線 $C: y = ${poly2(A, b, c)}$ について、次の問いに答えよ。`;
  },
  graph: ({ A, p, q }) => {
    const { b, c } = std(A, p, q);
    return { f: (x) => A * x * x + +b * x + +c };
  },
  items: [
    {
      id: "vertex", name: "頂点と軸", b: 40,
      make({ A, p, q }) {
        const { b, c } = std(A, p, q);
        const cs = completeSquare(A, b, c);
        return {
          question: "$C$ の頂点の座標と軸の方程式を求めよ。",
          answer: `頂点 $${pt(p, q)}$、軸は直線 $x = ${p}$`,
          steps: [
            { text: "平方完成する。", math: cs.math.replace(/&= ([^\\]*)\\end\{aligned\}$/, `&= ⟦$1⟧\\end{aligned}`) },
            { text: `よって頂点は $⟦${pt(p, q)}⟧$、軸は直線 $x = ⟦${p}⟧$。` },
          ],
          check: { type: "vertex", coef: [A, +b, +c], p, q },
        };
      },
    },
    {
      id: "translate", name: "平行移動した放物線", b: 47,
      make({ A, p, q, s, t }) {
        const o = std(A, p, q), n = std(A, p + s, q + t), w = std(A, p - s, q + t);
        return {
          question: `$C$ を $x$ 軸方向に $${s}$、$y$ 軸方向に $${t}$ だけ平行移動した放物線の方程式を求めよ。`,
          answer: `$y = ${poly2(A, n.b, n.c)}$`,
          steps: [
            { text: `$C$ の頂点は $⟦${pt(p, q)}⟧$。平行移動すると頂点は $⟦${pt(p + s, q + t)}⟧$ に移り、$x^2$ の係数 $${A}$ は変わらない。` },
            { text: "よって", math: `y = ${vertexForm(A, p + s, q + t)} = ⟦${poly2(A, n.b, n.c)}⟧` },
            { text: `別解：$C$ の式の $x$ を $${shift(s)}$、$y$ を $${shift(t, "y")}$ に置き換えて整理してもよい。` },
          ],
          mistake: {
            claim: `$x$ 軸方向に $${s}$ 動かすから、$C$ の式の $x$ を $${shift(-s)}$ に置き換えて、$y$ 軸方向は最後に $${t}$ を足せばいい`,
            wrong: `$y = ${poly2(A, w.b, w.c)}$`,
            point: `$x$ 軸方向に $${s}$ 平行移動するときは、$x$ を $${shift(s)}$ に置き換える（符号が逆になる）。頂点で考えると $${pt(p, q)} \\to ${pt(p + s, q + t)}$ になる。`,
          },
          check: { type: "translate", orig: [A, +o.b, +o.c], s, t, ans: [A, +n.b, +n.c] },
        };
      },
    },
    {
      id: "reflect", name: "対称移動した放物線", b: 50,
      make({ A, p, q, sym }) {
        const S = SYM[sym];
        const [P, R] = S.map([p, q]);
        const A2 = S.flipA ? -A : A;
        const n = std(A2, P, R), o = std(A, p, q);
        const wrongA = S.flipA ? A : -A, wn = std(wrongA, P, R);
        return {
          question: `$C$ を${S.name}に関して対称移動した放物線の方程式を求めよ。`,
          answer: `$y = ${poly2(A2, n.b, n.c)}$`,
          steps: [
            { text: `${S.name}に関する対称移動は $${S.rule}$。` },
            { text: `頂点 $${pt(p, q)}$ は $⟦${pt(P, R)}⟧$ に移る。${S.flipA ? `グラフの上下が逆になるので、$x^2$ の係数は $${A} \\to ⟦${A2}⟧$。` : `グラフの上下は変わらないので、$x^2$ の係数は $⟦${A}⟧$ のまま。`}` },
            { text: "よって", math: `y = ${vertexForm(A2, P, R)} = ⟦${poly2(A2, n.b, n.c)}⟧` },
            { text: `別解：$C$ の式で${S.how}と、直接求められる。` },
          ],
          mistake: {
            claim: `頂点は $${pt(p, q)} \\to ${pt(P, R)}$ に移る。${S.flipA ? "放物線の開き方は変わらないから" : "対称移動するとグラフはひっくり返るから"}、$x^2$ の係数は $${wrongA}$`,
            wrong: `$y = ${poly2(wrongA, wn.b, wn.c)}$`,
            point: S.flipA
              ? `${S.name}に関する対称移動では $y$ の符号が変わるので、グラフの上下が逆になり $x^2$ の係数は $${A2}$ になる。`
              : `$y$ 軸に関する対称移動では左右が入れかわるだけで、グラフの上下は変わらない。$x^2$ の係数は $${A}$ のまま。`,
          },
          check: { type: "reflect", orig: [A, +o.b, +o.c], sym, ans: [A2, +n.b, +n.c] },
        };
      },
    },
    {
      id: "combo", name: "平行移動してから対称移動", b: 55,
      make({ A, p, q, s, t, sym2 }) {
        const S = SYM[sym2];
        const [P, R] = S.map([p + s, q + t]);
        const A2 = S.flipA ? -A : A;
        const n = std(A2, P, R), o = std(A, p, q);
        return {
          question: `$C$ を $x$ 軸方向に $${s}$、$y$ 軸方向に $${t}$ だけ平行移動し、さらに${S.name}に関して対称移動した放物線の方程式を求めよ。`,
          answer: `$y = ${poly2(A2, n.b, n.c)}$`,
          steps: [
            { text: "頂点の動きを順に追う。" },
            { text: `平行移動で $${pt(p, q)} \\to ⟦${pt(p + s, q + t)}⟧$。` },
            { text: `${S.name}に関する対称移動（$${S.rule}$）で $${pt(p + s, q + t)} \\to ⟦${pt(P, R)}⟧$。$x^2$ の係数は ${S.flipA ? `$${A} \\to ⟦${A2}⟧$` : `$${A}$ のまま`}。` },
            { text: "よって", math: `y = ${vertexForm(A2, P, R)} = ⟦${poly2(A2, n.b, n.c)}⟧` },
          ],
          check: { type: "translateReflect", orig: [A, +o.b, +o.c], s, t, sym: sym2, ans: [A2, +n.b, +n.c] },
        };
      },
    },
    {
      id: "common-point-proof", name: "平行移動した放物線との共有点の証明", b: 60,
      make({ A, p, q, s, t }) {
        // A(x-p)^2 + q = A(x-p-s)^2 + q + t  →  2As(x - p) = As^2 + t  →  x = p + s/2 + t/(2As)
        const X = new Q(p).add(new Q(s, 2)).add(new Q(t, 2 * A * s));
        const Y = Q.of(A).mul(X.sub(p)).mul(X.sub(p)).add(q);
        const lhs = 2 * A * s, rhs = A * s * s + t;
        return {
          kind: "proof",
          question: `$C$ を $x$ 軸方向に $${s}$、$y$ 軸方向に $${t}$ だけ平行移動した放物線を $C'$ とする。$C$ と $C'$ はただ1つの共有点をもつことを示し、その座標を求めよ。`,
          answer: `共有点 $${pt(X, Y)}$（証明は解説を参照）`,
          steps: [
            { text: "$C$ と $C'$ の式は", math: `C: y = ${vertexForm(A, p, q)}, \\qquad C': y = ⟦${vertexForm(A, p + s, q + t)}⟧` },
            { text: "共有点の $x$ 座標は、2つの式の右辺が等しくなる $x$。$y$ を消去して整理すると、$x^2$ の項が消えて一次方程式になる。", math: `${coef(lhs)}(${shift(p)}) = ⟦${rhs}⟧` },
            { text: `$${lhs} \\neq 0$ なので、この一次方程式はただ1つの解 $x = ⟦${X.tex()}⟧$ をもつ。` },
            { text: `このとき $y = ⟦${Y.tex()}⟧$。よって $C$ と $C'$ はただ1つの共有点 $${pt(X, Y)}$ をもつ。（証明終）` },
          ],
          rubric: [
            { pts: 2, text: "$C'$ の式を正しく求めている" },
            { pts: 3, text: "$y$ を消去すると $x^2$ の項が消え、一次方程式になることを示している" },
            { pts: 3, text: "$x$ の係数が 0 でないことから解がただ1つであると述べている" },
            { pts: 2, text: "共有点の座標を正しく求めている" },
          ],
          check: { type: "uniqueCommon", f: [A, p, q], g: [A, p + s, q + t], pt: [+X, +Y] },
        };
      },
    },
    {
      id: "through-two", name: "2点を通るように平行移動", b: 61,
      make({ A, p, q, P2, Q2, pts }) {
        const [[x1, y1], [x2, y2]] = pts;
        const s = P2 - p, t = Q2 - q;
        const eq = (x, y) => `${y} = ${k(A)}(${x} - P)^2 + Q`;
        return {
          question: `$C$ を平行移動した放物線が、2点 $${pt(x1, y1)}$、$${pt(x2, y2)}$ を通る。どのように平行移動したか答えよ。`,
          answer: `$x$ 軸方向に $${s}$、$y$ 軸方向に $${t}$`,
          steps: [
            { text: `平行移動しても $x^2$ の係数は $⟦${A}⟧$ のまま。移動後の頂点を $(P,\\ Q)$ とおくと、$y = ${k(A)}(x - P)^2 + Q$。` },
            { text: "2点の座標を代入する。", math: `${eq(x1, y1)} \\quad \\cdots ①, \\qquad ${eq(x2, y2)} \\quad \\cdots ②` },
            { text: "② − ① で $Q$ を消すと、$P$ の一次方程式になる。", math: `${y2 - y1} = ${k(A)}\\left\\{(${x2} - P)^2 - (${x1} - P)^2\\right\\} = ⟦${coef(A * (x2 - x1))}(${x1 + x2} - 2P)⟧` },
            { text: `これを解いて $P = ⟦${P2}⟧$、①に代入して $Q = ⟦${Q2}⟧$。` },
            { text: `頂点が $${pt(p, q)} \\to ${pt(P2, Q2)}$ と動いたので、$x$ 軸方向に $${s}$、$y$ 軸方向に $${t}$ だけ平行移動した。` },
          ],
          check: { type: "moveThrough", A, p, q, s, t, pts },
        };
      },
    },
    {
      id: "tangent-through", name: "x 軸に接し点を通るように平行移動", b: 66,
      make({ A, x0, d, y0 }) {
        const Ps = [x0 - d, x0 + d];
        const ans = Ps.map((P) => std(A, P, 0));
        return {
          question: `$C$ を平行移動した放物線で、$x$ 軸に接し、点 $${pt(x0, y0)}$ を通るものの方程式をすべて求めよ。`,
          answer: ans.map((n) => `$y = ${poly2(A, n.b, n.c)}$`).join("、"),
          steps: [
            { text: `$x$ 軸に接するので頂点は $x$ 軸上にある。頂点を $(P,\\ ⟦0⟧)$ とおくと $y = ${k(A)}(x - P)^2$（平行移動なので係数は $${A}$）。` },
            { text: `点 $${pt(x0, y0)}$ を通るので`, math: `${y0} = ${k(A)}(${x0} - P)^2 \\quad \\Rightarrow \\quad ${factor(x0, "P")}^2 = ⟦${d * d}⟧` },
            { text: `$${shift(x0, "P")} = \\pm ${d}$ より $P = ⟦${Ps[0]},\\ ${Ps[1]}⟧$。` },
            { text: "よって", math: Ps.map((P, i) => {
              const vf = vertexForm(A, P, 0), ex = poly2(A, ans[i].b, ans[i].c);
              return vf === ex ? `y = ${ex}` : `y = ${vf} = ${ex}`;
            }).join(", \\quad ") },
          ],
          mistake: {
            claim: `頂点を $(P,\\ 0)$ とおいて、点 $${pt(x0, y0)}$ を代入すると $${factor(x0, "P")}^2 = ${d * d}$。だから $${shift(x0, "P")} = ${d}$ で $P = ${x0 + d}$`,
            wrong: `$y = ${poly2(A, ans[1].b, ans[1].c)}$ だけ`,
            point: `$${factor(x0, "P")}^2 = ${d * d}$ の解は $${shift(x0, "P")} = \\pm ${d}$ の2つある。負の方を見落としているので、答えは2つになる。`,
          },
          check: { type: "tangentThrough", A, x0, y0, answers: ans.map((n) => [A, +n.b, +n.c]) },
        };
      },
    },
  ],
};

export default [moveTheme];
