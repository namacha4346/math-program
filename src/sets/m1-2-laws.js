// 数学Ⅰ 図形と計量（m1-2）大問テーマ：正弦定理・余弦定理で三角形を解く
// 外接円の半径、余弦定理で辺・角、正弦定理で辺、辺の比と最大の角、2つの三角形ができる場合、鈍角三角形となる条件、三角形の形の証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { Q } from "../lib/frac.js";
import { sqrtParts, R, special, deg } from "./m1-2-trig.js";

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const L = ["A", "B", "C"], S = ["a", "b", "c"];
const SIDE = { a: "\\mathrm{BC}", b: "\\mathrm{CA}", c: "\\mathrm{AB}" };
// sin α = √m / 2（30°・150° は m = 1、45°・135° は m = 2、60°・120° は m = 3）
const SM = { 30: 1, 150: 1, 45: 2, 135: 2, 60: 3, 120: 3 };
const sqrtR = (N) => { const { k, m } = sqrtParts(N); return new R(k, m); };

// X ± Y（X、Y は c√m の形）。根号の中が同じならまとめる
function pm(X, Y, sign) {
  if (X.m === Y.m) return new R(sign > 0 ? X.c.add(Y.c) : X.c.sub(Y.c), X.m).tex();
  return `${X.tex()} ${sign > 0 ? "+" : "-"} ${Y.tex()}`;
}

// 1つの角が 60° または 120° になる、辺が整数の三角形（x が特別な角の向かいの辺、y < z）
function family(sign, zmax, primitive) {
  const out = [];
  for (let z = 2; z <= zmax; z++) for (let y = 1; y < z; y++) {
    const N = y * y + z * z + sign * y * z, x = Math.round(Math.sqrt(N));
    if (x * x !== N || (primitive && gcd(y, z) !== 1)) continue;
    out.push([x, y, z]);
  }
  return out;
}
const SIXTY = family(-1, 24, false); // 60°（x は最大の辺ではない）
const ONE20 = family(1, 40, true); //  120°（x は最大の辺）

// 3つの文字への割り当て：X が特別な角、Y・Z が残り
const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const sides3 = (perm, [x, y, z]) => { const s = []; s[perm[0]] = x; s[perm[1]] = y; s[perm[2]] = z; return s; };
const sideList = (s) => s.map((v, i) => `$${SIDE[S[i]]} = ${v}$`).join("、");

// 三角形の形の証明（U・V・W は A・B・C を回した文字）
const SHAPES = [
  {
    cond: (U, V, W) => `\\sin ${U} = 2 \\sin ${V} \\cos ${W}`,
    concl: (U, V, W, u, v, w) => `$${SIDE[v]} = ${SIDE[w]}$ の二等辺三角形`,
    steps: (U, V, W, u, v, w) => [
      { text: `外接円の半径を $R$ とすると、正弦定理・余弦定理より`, math: `\\sin ${U} = \\frac{${u}}{2R}, \\quad \\sin ${V} = \\frac{${v}}{2R}, \\quad \\cos ${W} = ⟦\\frac{${u}^2 + ${v}^2 - ${w}^2}{2${u}${v}}⟧` },
      { text: "これらを条件の式に代入する。", math: `\\frac{${u}}{2R} = 2 \\cdot \\frac{${v}}{2R} \\cdot \\frac{${u}^2 + ${v}^2 - ${w}^2}{2${u}${v}}` },
      { text: `両辺に $2R$ を掛けて整理すると`, math: `${u} = \\frac{${u}^2 + ${v}^2 - ${w}^2}{${u}}, \\qquad ${u}^2 = ${u}^2 + ${v}^2 - ${w}^2, \\qquad ⟦${v}^2 = ${w}^2⟧` },
      { text: `$${v} > 0$、$${w} > 0$ より $${v} = ${w}$。よって △ABC は $${SIDE[v]} = ${SIDE[w]}$ の二等辺三角形である。（証明終）` },
    ],
    rubric: [
      { pts: 4, text: "正弦定理と余弦定理で、角の三角比を辺の長さで表している" },
      { pts: 4, text: "代入して整理し、2辺の長さの関係を導いている" },
      { pts: 2, text: "辺の長さが正であることから二等辺三角形と結論づけている" },
    ],
    // 数値の確かめ：条件の式の左辺 − 右辺、結論（0 になる量）、結論を満たす三角形の族
    resid: (a, i, j, k) => Math.sin(a[i]) - 2 * Math.sin(a[j]) * Math.cos(a[k]),
    goal: (a, i, j, k) => Math.sin(a[j]) - Math.sin(a[k]),
    on: (t, i, j, k) => { const a = []; a[i] = t * Math.PI; a[j] = a[k] = (Math.PI - a[i]) / 2; return a; },
  },
  {
    cond: (U, V, W, u, v) => `${u} \\cos ${V} = ${v} \\cos ${U}`,
    concl: (U, V, W, u, v) => `$${SIDE[u]} = ${SIDE[v]}$ の二等辺三角形`,
    steps: (U, V, W, u, v, w) => [
      { text: "余弦定理より", math: `\\cos ${V} = \\frac{${w}^2 + ${u}^2 - ${v}^2}{2${w}${u}}, \\quad \\cos ${U} = ⟦\\frac{${v}^2 + ${w}^2 - ${u}^2}{2${v}${w}}⟧` },
      { text: "これらを条件の式に代入する。", math: `${u} \\cdot \\frac{${w}^2 + ${u}^2 - ${v}^2}{2${w}${u}} = ${v} \\cdot \\frac{${v}^2 + ${w}^2 - ${u}^2}{2${v}${w}}` },
      { text: `約分して両辺に $2${w}$ を掛けると`, math: `${w}^2 + ${u}^2 - ${v}^2 = ${v}^2 + ${w}^2 - ${u}^2, \\qquad ⟦${u}^2 = ${v}^2⟧` },
      { text: `$${u} > 0$、$${v} > 0$ より $${u} = ${v}$。よって △ABC は $${SIDE[u]} = ${SIDE[v]}$ の二等辺三角形である。（証明終）` },
    ],
    rubric: [
      { pts: 4, text: "余弦定理で2つの cos を辺の長さで表している" },
      { pts: 4, text: "代入して整理し、等しい2辺の長さの2乗が一致することを導いている" },
      { pts: 2, text: "辺の長さが正であることから二等辺三角形と結論づけている" },
    ],
    resid: (a, i, j) => Math.sin(a[i]) * Math.cos(a[j]) - Math.sin(a[j]) * Math.cos(a[i]),
    goal: (a, i, j) => Math.sin(a[i]) - Math.sin(a[j]),
    on: (t, i, j, k) => { const a = []; a[k] = t * Math.PI; a[i] = a[j] = (Math.PI - a[k]) / 2; return a; },
  },
  {
    cond: (U, V, W) => `\\sin^2 ${U} = \\sin^2 ${V} + \\sin^2 ${W}`,
    concl: (U) => `$${U} = ${deg(90)}$ の直角三角形`,
    steps: (U, V, W, u, v, w) => [
      { text: `外接円の半径を $R$ とすると、正弦定理より $\\sin ${U} = ⟦\\frac{${u}}{2R}⟧$、$\\sin ${V} = \\frac{${v}}{2R}$、$\\sin ${W} = \\frac{${w}}{2R}$。` },
      { text: "これらを条件の式に代入する。", math: `\\left(\\frac{${u}}{2R}\\right)^2 = \\left(\\frac{${v}}{2R}\\right)^2 + \\left(\\frac{${w}}{2R}\\right)^2` },
      { text: `両辺に $4R^2$ を掛けると $⟦${u}^2 = ${v}^2 + ${w}^2⟧$。` },
      { text: `三平方の定理の逆より、△ABC は $${U} = ${deg(90)}$ の直角三角形である。（証明終）` },
    ],
    rubric: [
      { pts: 4, text: "正弦定理で sin を辺の長さと外接円の半径で表している" },
      { pts: 3, text: "代入して、直角の向かいの辺の2乗が他の2辺の2乗の和に等しいことを導いている" },
      { pts: 3, text: "三平方の定理の逆から直角三角形と結論づけている" },
    ],
    resid: (a, i, j, k) => Math.sin(a[i]) ** 2 - Math.sin(a[j]) ** 2 - Math.sin(a[k]) ** 2,
    goal: (a, i) => a[i] - Math.PI / 2,
    on: (t, i, j, k) => { const a = []; a[i] = Math.PI / 2; a[j] = (t * Math.PI) / 2; a[k] = Math.PI / 2 - a[j]; return a; },
  },
];

const lawsTheme = {
  id: "m1-2-set-laws",
  unitId: "m1-2",
  name: "正弦定理・余弦定理で三角形を解く",
  description: "外接円の半径、余弦定理で辺・角を求める、正弦定理で辺を求める、辺の比と最大の角、三角形が2つできる場合、鈍角三角形になる条件、三角形の形の証明まで",
  build(r) {
    const rA = r.pick([30, 45, 60, 120, 135, 150]);
    const sA = r.pick([30, 45, 60, 120, 135]);
    let sB; do sB = r.pick([30, 45, 60, 120, 135]); while (sB === sA || sA + sB >= 180);
    let cb, cc; do { cb = r.int(2, 9); cc = r.int(2, 9); } while (cb === cc);
    // 2つの三角形ができる場合：A = 45° なら b = k√2、A = 30° なら b = 2k（b sin A = k）、k < a < b
    const amb = r.pick([30, 45]);
    let k, a; do { k = r.int(2, 8); a = r.int(k + 1, 2 * k); } while (a * a >= (amb === 45 ? 2 : 4) * k * k);
    let p, q; do { p = r.int(1, 4); q = r.int(p + 1, p + 4); } while (gcd(p, q) !== 1 && r.chance(0.5));
    return {
      circ: { a: r.int(2, 12), A: rA, B: r.int(10, 170 - rA) },
      cos: { b: cb, c: cc, A: r.pick([60, 120]) },
      sixty: { t: r.pick(SIXTY), perm: r.pick(PERMS) },
      sine: { a: r.int(2, 10), A: sA, B: sB },
      big: { t: r.pick(ONE20), perm: r.pick(PERMS) },
      amb: { A: amb, k, a },
      obt: { p, q },
      shape: { id: r.int(0, SHAPES.length - 1), rot: r.int(0, 2) },
    };
  },
  proofContexts: (ctx) => SHAPES.flatMap((_, id) => L.map((_, rot) => ({ ...ctx, shape: { id, rot } }))),
  intro: () => "△ABC において、$\\mathrm{BC} = a$、$\\mathrm{CA} = b$、$\\mathrm{AB} = c$ とし、$\\angle \\mathrm{A}$、$\\angle \\mathrm{B}$、$\\angle \\mathrm{C}$ の大きさをそれぞれ $A$、$B$、$C$ で表す。また、外接円の半径を $R$ とする。次の問いに答えよ。",
  items: [
    {
      id: "circumradius", name: "正弦定理で外接円の半径", b: 40,
      make({ circ: { a, A, B } }) {
        const m = SM[A];
        const Rv = new R(new Q(a, m), m), twoR = new R(new Q(2 * a, m), m);
        const s = special(A, "sin");
        return {
          question: `$a = ${a}$、$A = ${deg(A)}$ のとき、外接円の半径 $R$ を求めよ。`,
          answer: `$R = ${Rv.tex()}$`,
          steps: [
            { text: `正弦定理より $\\frac{a}{\\sin A} = 2R$。$\\sin ${deg(A)} = ⟦${s}⟧$ なので`, math: `2R = \\frac{${a}}{\\sin ${deg(A)}} = ⟦${twoR.tex()}⟧` },
            { text: `よって $R = ⟦${Rv.tex()}⟧$。` },
          ],
          check: { type: "triangle", given: { a, A, B }, want: { R: Rv.tex() } },
        };
      },
    },
    {
      id: "cosine-side", name: "余弦定理で辺の長さ", b: 44,
      make({ cos: { b, c, A } }) {
        const sg = A === 120 ? 1 : -1;
        const N = b * b + c * c + sg * b * c, W = b * b + c * c - sg * b * c;
        const av = sqrtR(N), wv = sqrtR(W);
        const ct = A === 120 ? "-\\frac{1}{2}" : "\\frac{1}{2}";
        return {
          question: `$b = ${b}$、$c = ${c}$、$A = ${deg(A)}$ のとき、$a$ を求めよ。`,
          answer: `$a = ${av.tex()}$`,
          steps: [
            { text: `余弦定理 $a^2 = b^2 + c^2 - 2bc\\cos A$ に、$\\cos ${deg(A)} = ⟦${ct}⟧$ を代入する。`, math: `a^2 = ${b}^2 + ${c}^2 - 2 \\cdot ${b} \\cdot ${c} \\cdot \\left(${ct}\\right) = ⟦${N}⟧` },
            { text: `$a > 0$ より $a = ⟦${av.tex()}⟧$。` },
          ],
          mistake: {
            claim: `余弦定理を $a^2 = b^2 + c^2 + 2bc\\cos A$ と覚えていて、$a^2 = ${W}$`,
            wrong: `$a = ${wv.tex()}$`,
            point: `余弦定理は $a^2 = b^2 + c^2 - 2bc\\cos A$（$2bc\\cos A$ を引く）。$\\cos ${deg(A)} = ${ct}$ を代入すると $a^2 = ${N}$ になる。`,
          },
          check: { type: "triangle", given: { b, c, A }, want: { a: av.tex() } },
        };
      },
    },
    {
      id: "cosine-angle", name: "余弦定理で角の大きさ", b: 47,
      make({ sixty: { t, perm } }) {
        const s = sides3(perm, t);
        const [X, Y, Z] = perm;
        const [x, y, z] = t;
        const num = y * y + z * z - x * x;
        return {
          question: `${sideList(s)} のとき、$${L[X]}$ を求めよ。`,
          answer: `$${L[X]} = ${deg(60)}$`,
          steps: [
            { text: `$${L[X]}$ は辺 $${SIDE[S[X]]}$ の向かいの角なので、余弦定理より`, math: `\\cos ${L[X]} = \\frac{${S[Y]}^2 + ${S[Z]}^2 - ${S[X]}^2}{2${S[Y]}${S[Z]}} = \\frac{${y}^2 + ${z}^2 - ${x}^2}{2 \\cdot ${y} \\cdot ${z}} = \\frac{⟦${num}⟧}{${2 * y * z}} = ⟦\\frac{1}{2}⟧` },
            { text: `$${deg(0)} < ${L[X]} < ${deg(180)}$ より $${L[X]} = ⟦${deg(60)}⟧$。` },
          ],
          check: { type: "triangle", given: { a: s[0], b: s[1], c: s[2] }, want: { [L[X]]: 60 } },
        };
      },
    },
    {
      id: "sine-side", name: "正弦定理で辺の長さ", b: 50,
      make({ sine: { a, A, B } }) {
        const { k, m } = sqrtParts(SM[A] * SM[B]);
        const bv = new R(new Q(a * k, SM[A]), m), wv = new R(new Q(a * k, SM[B]), m);
        const [sa, sb] = [special(A, "sin"), special(B, "sin")];
        return {
          question: `$a = ${a}$、$A = ${deg(A)}$、$B = ${deg(B)}$ のとき、$b$ を求めよ。`,
          answer: `$b = ${bv.tex()}$`,
          steps: [
            { text: `正弦定理より $\\frac{a}{\\sin A} = \\frac{b}{\\sin B}$ なので、$b = ⟦\\frac{a \\sin B}{\\sin A}⟧$。` },
            { text: `$\\sin ${deg(A)} = ${sa}$、$\\sin ${deg(B)} = ${sb}$ を代入する。`, math: `b = ${a} \\times ${sb} \\div ${sa} = ⟦${bv.tex()}⟧` },
          ],
          mistake: {
            claim: `$\\frac{a}{\\sin B} = \\frac{b}{\\sin A}$ と組み合わせを取り違えて、$b = \\frac{a \\sin A}{\\sin B}$`,
            wrong: `$b = ${wv.tex()}$`,
            point: `正弦定理は、辺とその向かいの角の sin の組（$a$ と $\\sin A$、$b$ と $\\sin B$）の比が等しいという定理。$b = \\frac{a \\sin B}{\\sin A}$ が正しい。`,
          },
          check: { type: "triangle", given: { a, A, B }, want: { b: bv.tex() } },
        };
      },
    },
    {
      id: "ratio-angle", name: "sin の比から最大の角", b: 55,
      make({ big: { t, perm } }) {
        const s = sides3(perm, t);
        const [X, Y, Z] = perm;
        const [x, y, z] = t;
        const ratio = `\\sin A : \\sin B : \\sin C = ${s.join(" : ")}`;
        const num = y * y + z * z - x * x;
        return {
          question: `$${ratio}$ のとき、△ABC の最も大きい角の大きさを求めよ。`,
          answer: `$${L[X]} = ${deg(120)}$`,
          steps: [
            { text: `正弦定理より $a : b : c = \\sin A : \\sin B : \\sin C$ なので、正の数 $k$ を用いて`, math: `a = ${s[0]}k, \\quad b = ${s[1]}k, \\quad c = ${s[2]}k` },
            { text: `最も長い辺は $${S[X]}$ なので、最も大きい角は $${L[X]}$。余弦定理より`, math: `\\cos ${L[X]} = \\frac{(${y}k)^2 + (${z}k)^2 - (${x}k)^2}{2 \\cdot ${y}k \\cdot ${z}k} = \\frac{⟦${num}⟧}{${2 * y * z}} = ⟦-\\frac{1}{2}⟧` },
            { text: `よって $${L[X]} = ⟦${deg(120)}⟧$。` },
          ],
          why: {
            useAnswerAsSteps: true,
            question: `$${ratio}$ のとき、△ABC が鈍角三角形であることを説明せよ。`,
            answer: `正弦定理より $a : b : c = ${s.join(" : ")}$ なので、正の数 $k$ を用いて辺を $${s[0]}k$、$${s[1]}k$、$${s[2]}k$ と表せる。最も長い辺 $${S[X]} = ${x}k$ の向かいの角 $${L[X]}$ について、余弦定理より $\\cos ${L[X]} = \\frac{${y}^2 + ${z}^2 - ${x}^2}{2 \\cdot ${y} \\cdot ${z}}$ で、分子は $${y * y + z * z} - ${x * x} = ${num} < 0$ なので $\\cos ${L[X]} < 0$。よって $${L[X]}$ は鈍角で、△ABC は鈍角三角形である。`,
            rubric: [
              { pts: 3, text: "正弦定理から辺の比が sin の比に等しいことを使っている" },
              { pts: 4, text: "最も長い辺の向かいの角について、余弦定理で cos を計算している" },
              { pts: 3, text: "cos が負であることから鈍角三角形と結論づけている" },
            ],
          },
          check: { type: "triangle", given: { a: s[0], b: s[1], c: s[2] }, want: { [L[X]]: 120, max: L[X] } },
        };
      },
    },
    {
      id: "ambiguous", name: "三角形が2つできる場合", b: 59,
      make({ amb: { A, k, a } }) {
        const b45 = A === 45;
        const btex = b45 ? `${k}\\sqrt{2}` : `${2 * k}`;
        const bnum = b45 ? k * Math.SQRT2 : 2 * k;
        const X = new R(k, b45 ? 1 : 3); // b cos A
        const Y = sqrtR(a * a - k * k); // √(a² − (b sin A)²)
        const hi = pm(X, Y, 1), lo = pm(X, Y, -1);
        const coef = new R(2 * k, b45 ? 1 : 3).tex(), cst = (b45 ? 2 : 4) * k * k - a * a;
        const ct = b45 ? "\\frac{1}{\\sqrt{2}}" : "\\frac{\\sqrt{3}}{2}";
        return {
          question: `$a = ${a}$、$b = ${btex}$、$A = ${deg(A)}$ のとき、$c$ を求めよ。`,
          answer: `$c = ${hi}$、$${lo}$`,
          steps: [
            { text: `余弦定理 $a^2 = b^2 + c^2 - 2bc\\cos A$ に代入する（$\\cos ${deg(A)} = ${ct}$）。`, math: `${a}^2 = ${b45 ? `(${btex})` : btex}^2 + c^2 - 2 \\cdot ${btex} \\cdot c \\cdot ${ct}` },
            { text: "整理すると", math: `c^2 - ⟦${coef}⟧\\,c + ⟦${cst}⟧ = 0` },
            { text: "解の公式より", math: `c = ⟦${hi}⟧,\\ ⟦${lo}⟧` },
            { text: "どちらも正なので、条件を満たす三角形は2つあり、$c$ の値も2つある。" },
          ],
          mistake: {
            claim: `正弦定理で $\\sin B$ を求めれば $B$ が1つに決まるので、三角形も1つ`,
            wrong: `$c = ${hi}$ だけ`,
            point: `$\\sin B$ の値が同じになる $B$ は、鋭角と鈍角の2つある。$c$ の2次方程式の解はどちらも正なので、三角形は2つでき、$c = ${lo}$ も答えになる。`,
          },
          why: {
            useAnswerAsSteps: true,
            question: `$a = ${a}$、$b = ${btex}$、$A = ${deg(A)}$ を満たす三角形が2つあることを、図をかき、それをもとに説明せよ。`,
            answer: `頂点 C から、角 A のもう一方の辺（AB を含む直線）までの距離は $b \\sin A = ${k}$ である。$a = ${a}$ はこの距離より長く、$b = ${btex}$ より短い。そのため、C を中心とする半径 $${a}$ の円は、A から B に向かう半直線と2点で交わる。B の位置が2通りあるので、三角形は2つできる。`,
            rubric: [
              { pts: 4, text: "C から AB を含む直線までの距離 $b\\sin A$ を求めている" },
              { pts: 3, text: "$b\\sin A < a < b$ であることを示している" },
              { pts: 3, text: "円と辺が2点で交わり、B の位置が2つあると結論づけている" },
            ],
          },
          check: { type: "triangle", given: { a, b: bnum, A }, want: { c: [hi, lo] } },
        };
      },
    },
    {
      id: "obtuse-range", name: "鈍角三角形になる x の範囲", b: 64,
      make({ obt: { p, q } }) {
        const d = q - p;
        const Y = sqrtR(2 * q * d);
        const hi = pm(new R(d), Y, 1);
        return {
          question: `3辺の長さが $x$、$x + ${p}$、$x + ${q}$ である三角形が鈍角三角形となるような、$x$ の値の範囲を求めよ。`,
          answer: `$${d} < x < ${hi}$`,
          steps: [
            { text: `最も長い辺は $x + ${q}$。三角形ができる条件は $x + ${q} < x + (x + ${p})$、つまり $x > ⟦${d}⟧$。` },
            { text: `最も大きい角は辺 $x + ${q}$ の向かいの角で、これが鈍角になる条件は、余弦定理より（cos が負）`, math: `(x + ${q})^2 > x^2 + (x + ${p})^2, \\qquad x^2 - ⟦${2 * d}⟧x - ⟦${q * q - p * p}⟧ < 0` },
            { text: "この2次不等式を解くと", math: `${pm(new R(d), Y, -1)} < x < ⟦${hi}⟧` },
            { text: `三角形ができる条件とあわせて $⟦${d}⟧ < x < ⟦${hi}⟧$。` },
          ],
          mistake: {
            claim: `必要な条件は、鈍角になる条件の不等式と $x > 0$ の2つ`,
            wrong: `$0 < x < ${hi}$`,
            point: `3辺の長さがあっても三角形ができるとは限らない。最も長い辺が他の2辺の和より短いこと（$x > ${d}$）も必要。`,
          },
          check: { type: "obtuseRange", p, q, lo: `${d}`, hi },
        };
      },
    },
    {
      id: "shape-proof", name: "三角形の形の証明", b: 68,
      make({ shape: { id, rot } }) {
        const sh = SHAPES[id];
        const [i, j, k] = [rot, (rot + 1) % 3, (rot + 2) % 3];
        const args = [L[i], L[j], L[k], S[i], S[j], S[k]];
        return {
          kind: "proof",
          similarKey: `${id}:${rot}`,
          numericVariation: false,
          question: `△ABC において $${sh.cond(...args)}$ が成り立つとき、△ABC は ${sh.concl(...args)}であることを証明せよ。`,
          answer: "（証明は解説を参照）",
          steps: sh.steps(...args),
          rubric: sh.rubric,
          check: {
            type: "triShape",
            resid: (ang) => sh.resid(ang, i, j, k),
            goal: (ang) => sh.goal(ang, i, j, k),
            on: (t) => sh.on(t, i, j, k),
          },
        };
      },
    },
  ],
};

export { family };
export default [lawsTheme];
