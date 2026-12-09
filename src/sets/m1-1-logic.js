// 数学Ⅰ 数と式（m1-1）大問テーマ：集合と命題
// 集合の要素と共通部分・和集合・補集合（ド・モルガンの法則）、倍数の個数、範囲で表された集合、
// 必要条件・十分条件、逆・裏・対偶、「すべて」「ある」の否定、集合の要素の個数の最大・最小、
// 対偶を使った証明、背理法による証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { terms } from "../lib/tex.js";
import { safeBlanks } from "./mA-2-perm.js";

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const lin = (a, b, v = "x") => terms([[a, v], [b, ""]]);
const AND = " \\text{ かつ } ", OR = " \\text{ または } ";
// 範囲の不等号（含む → \leqq、含まない → <）
const le = (incl) => (incl ? "\\leqq" : "<");
// 集合を要素で書く
const setTex = (xs) => (xs.length ? `\\{${xs.join(",\\ ")}\\}` : "\\varnothing");
// 条件の否定：= ↔ \neq、< ↔ \geqq、> ↔ \leqq、かつ ↔ または
const NEG = { "=": "\\neq", "\\neq": "=", "<": "\\geqq", "\\geqq": "<", ">": "\\leqq", "\\leqq": ">" };
function negate(cond) {
  const isAnd = cond.includes(AND), parts = cond.split(isAnd ? AND : OR);
  const neg = parts.map((c) => c.replace(/\\neq|\\leqq|\\geqq|=|<|>/, (op) => NEG[op]));
  return neg.join(isAnd ? OR : AND);
}
const LABEL = {
  both: "必要十分条件である",
  suff: "十分条件であるが、必要条件ではない",
  nec: "必要条件であるが、十分条件ではない",
  none: "必要条件でも十分条件でもない",
};
const labelOf = (pq, qp) => (pq && qp ? "both" : pq ? "suff" : qp ? "nec" : "none");
// 反例の書き方
const cexTex = (v) => Object.entries(v).map(([k, x]) => `${k} = ${x}`).join(",\\ ");

// 条件の組（p, q）と、それぞれの向きが真か偽か（偽なら反例、真なら理由）
function condPair(r, kinds) {
  const kind = r.pick(kinds);
  const a = r.pick([1, 2, 3, 4, 5]) * r.pick([1, -1]), b = r.int(-4, 4) || 2;
  if (kind === "sq") return { kind, vars: ["x"], p: `x = ${a}`, q: `x^2 = ${a * a}`,
    pq: { ok: true, txt: `$x = ${a}$ を代入すると $x^2 = ${a * a}$ になるので成り立つ。` },
    qp: { ok: false, cex: { x: -a } } };
  if (kind === "gt") {
    const hi = r.int(-3, 4), lo = hi - r.int(2, 3), op = r.pick([">", "\\geqq"]);
    return { kind, vars: ["x"], p: `x ${op} ${hi}`, q: `x > ${lo}`,
      pq: { ok: true, txt: `$x ${op} ${hi}$ ならば、$${hi} > ${lo}$ なので $x > ${lo}$ も成り立つ。` },
      qp: { ok: false, cex: { x: lo + 1 } } };
  }
  if (kind === "abs") {
    const c = r.int(1, 5);
    return { kind, vars: ["x"], p: `|x| < ${c}`, q: `x < ${c}`,
      pq: { ok: true, txt: `$|x| < ${c}$ は $-${c} < x < ${c}$ と同じなので、$x < ${c}$ が成り立つ。` },
      qp: { ok: false, cex: { x: -c - 1 } } };
  }
  if (kind === "sum") return { kind, vars: ["x", "y"], p: `x = ${a}${AND}y = ${b}`, q: `x + y = ${a + b}`,
    pq: { ok: true, txt: `$x = ${a}$、$y = ${b}$ を代入すると $x + y = ${a + b}$ になるので成り立つ。` },
    qp: { ok: false, cex: { x: a + 1, y: b - 1 } } };
  if (kind === "both") {
    const s = r.int(-3, 3), t = r.int(-3, 3);
    return { kind, vars: ["x", "y"], p: `x > ${s}${AND}y > ${t}`, q: `x + y > ${s + t}`,
      pq: { ok: true, txt: `$x > ${s}$ と $y > ${t}$ の辺どうしを足すと $x + y > ${s + t}$ になるので成り立つ。` },
      qp: { ok: false, cex: { x: s - 1, y: t + 3 } } };
  }
  if (kind === "prod") return { kind, vars: ["x", "y"], p: `(${lin(1, -a)})(${lin(1, -b, "y")}) = 0`, q: `x = ${a}`,
    pq: { ok: false, cex: { x: a + 1, y: b } },
    qp: { ok: true, txt: `$x = ${a}$ ならば $${lin(1, -a)} = 0$ なので、積も 0 になり成り立つ。` } };
  if (kind === "circle") return { kind, vars: ["x", "y"], p: `(${lin(1, -a)})^2 + (${lin(1, -b, "y")})^2 = 0`, q: `x = ${a}${AND}y = ${b}`,
    pq: { ok: true, txt: `2乗は 0 以上なので、2乗の和が 0 になるのは $${lin(1, -a)} = 0$ かつ $${lin(1, -b, "y")} = 0$ のときだけ。よって成り立つ。` },
    qp: { ok: true, txt: `$x = ${a}$、$y = ${b}$ を代入すると左辺は $0 + 0 = 0$ になるので成り立つ。` } };
  if (kind === "pos") return { kind, vars: ["x", "y"], p: `x + y > 0${AND}xy > 0`, q: `x > 0${AND}y > 0`,
    pq: { ok: true, txt: "$xy > 0$ より $x$、$y$ は同じ符号で、$x + y > 0$ より両方とも正。よって成り立つ。" },
    qp: { ok: true, txt: "正の数どうしの和も積も正なので成り立つ。" } };
  if (kind === "neither") {
    const s = r.int(-3, 3), t = r.int(-3, 3);
    return { kind, vars: ["x", "y"], p: `x + y > ${s + t}`, q: `x > ${s}`,
      pq: { ok: false, cex: { x: s - 1, y: t + 3 } }, qp: { ok: false, cex: { x: s + 1, y: t - 3 } } };
  }
  // xy > 0 と x > 0：どちらも成り立たない
  return { kind, vars: ["x", "y"], p: "xy > 0", q: "x > 0",
    pq: { ok: false, cex: { x: -1, y: -1 } }, qp: { ok: false, cex: { x: 1, y: -1 } } };
}
// p と q を入れかえる
const swapPair = (c) => ({ ...c, p: c.q, q: c.p, pq: c.qp, qp: c.pq });
const varsText = (vars) => (vars.length === 1 ? "$x$ は実数とする。" : "$x$、$y$ は実数とする。");

const logicTheme = {
  id: "m1-1-set-logic",
  unitId: "m1-1",
  name: "集合と命題",
  description: "集合の要素と共通部分・和集合・補集合（ド・モルガンの法則）、倍数の個数、範囲で表された集合、必要条件・十分条件、逆・裏・対偶、「すべて」「ある」を含む命題の否定、アンケートの人数の最大・最小、対偶を使った証明、背理法による証明まで",
  build(r) {
    // ① U = {1, …, N}、A = p の倍数、B = M の約数
    let se;
    do {
      se = { N: r.int(10, 20), p: r.pick([2, 3]), M: r.pick([12, 16, 18, 20, 24, 30, 36]) };
      const U = Array.from({ length: se.N }, (_, i) => i + 1);
      se.U = U; se.A = U.filter((x) => x % se.p === 0); se.B = U.filter((x) => se.M % x === 0);
    } while (se.B.length < 4 || se.A.filter((x) => se.B.includes(x)).length < 1 || se.B.filter((x) => !se.A.includes(x)).length < 1);
    // ② 1 から N までの整数で、p または q で割り切れるもの
    let cd;
    do {
      const [p, q] = r.pick([[2, 3], [3, 4], [4, 6], [6, 8], [3, 5], [4, 10], [6, 9], [2, 7], [5, 6], [6, 10], [4, 14], [8, 12]]);
      cd = { N: r.int(60, 300), p, q, l: (p * q) / gcd(p, q) };
    } while (cd.N < 2 * cd.l);
    // ③ 範囲で表された集合 A = {a1 ? x ? a2}、B = {b1 ? x ? b2}（a1 < b1 < a2 < b2）
    let iv;
    do iv = { a1: r.int(-8, 2), b1: r.int(-5, 5), a2: r.int(-2, 7), b2: r.int(0, 10), inc: [0, 1, 2, 3].map(() => r.next() < 0.5) };
    while (!(iv.a1 < iv.b1 && iv.b1 < iv.a2 && iv.a2 < iv.b2));
    // ④ 必要条件・十分条件（p と q を入れかえることもある）
    let cn = condPair(r, ["sq", "gt", "abs", "sum", "both", "prod", "circle", "pos", "neither", "prodpos"]);
    if (r.next() < 0.5) cn = swapPair(cn);
    // ⑤ 逆・裏・対偶（もとの命題が偽のこともある）
    let cv = condPair(r, ["sq", "gt", "abs", "sum", "both", "prod"]);
    if (r.next() < 0.4) cv = swapPair(cv);
    // ⑥ 「すべての x」「ある x」を含む命題の否定：f(x) = x^2 − 2ax + (a^2 + d)
    const qt = { a: r.int(-4, 4), d: r.int(-4, 4), form: r.pick(["all>", "all>=", "some<", "some<="]) };
    // ⑦ アンケートの人数の最大・最小（a + b > N）
    let sv;
    do {
      const N = r.pick([30, 35, 40, 45, 50, 60, 80, 100]);
      sv = { N, a: r.int(Math.ceil(N * 0.4), N - 2), scene: r.pick(["subject", "commute", "movie", "pet"]) };
      sv.b = r.int(N - sv.a + 2, N - 2);
    } while (sv.a === sv.b || sv.b < 1);
    // ⑧ 対偶を使った証明、⑨ 背理法による証明
    const cp = { v: r.pick(["sq2", "sq3", "prod", "sum"]) };
    const pq2 = r.pick([[2, 3], [2, 5], [3, 5], [2, 7], [3, 7], [5, 7]]);
    const ct = { v: r.pick(["sqrt", "sum", "lin"]), p: r.pick([2, 3, 5, 7]), pp: pq2[0], qq: pq2[1] };
    return { se, cd, iv, cn, cv, qt, sv, cp, ct };
  },
  intro: () => "次の問いに答えよ。",
  items: [
    {
      id: "set-elem", name: "集合の要素と補集合", b: 38,
      make({ se }) {
        const { N, p, M, U, A, B } = se;
        const AB = A.filter((x) => B.includes(x)), nAB = B.filter((x) => !A.includes(x));
        const nU = U.filter((x) => !A.includes(x) && !B.includes(x)), nI = U.filter((x) => !AB.includes(x));
        const [t1, t2, t3] = [setTex(AB), setTex(nAB), setTex(nU)];
        return {
          question: `${N} 以下の自然数全体の集合を全体集合 $U$ とする。$U$ の部分集合のうち、${p} の倍数全体の集合を $A$、${M} の約数全体の集合を $B$ とするとき、集合 $A \\cap B$、$\\overline{A} \\cap B$、$\\overline{A \\cup B}$ を、要素を書き並べて表せ。`,
          answer: `$A \\cap B = ${t1}$、$\\overline{A} \\cap B = ${t2}$、$\\overline{A \\cup B} = ${t3}$`,
          steps: [
            { text: "まず $A$、$B$ の要素を書き出す。", math: `A = ${setTex(A)},\\quad B = ${setTex(B)}` },
            { text: "$A \\cap B$ は $A$ と $B$ の両方に属する要素の集合なので", math: `A \\cap B = ⟦${t1}⟧` },
            { text: `$\\overline{A} \\cap B$ は $B$ の要素のうち、${p} の倍数 ⟦でない⟧ ものの集合なので`, math: `\\overline{A} \\cap B = ⟦${t2}⟧` },
            { text: "$\\overline{A \\cup B}$ は $A$ にも $B$ にも属さない要素の集合（ド・モルガンの法則より $\\overline{A} \\cap \\overline{B}$ と同じ）なので", math: `\\overline{A \\cup B} = ⟦${t3}⟧` },
          ],
          mistake: {
            claim: "$\\overline{A \\cup B}$ を $\\overline{A} \\cup \\overline{B}$ と同じだと考えて求めたもの",
            wrong: `$\\overline{A \\cup B} = ${setTex(nI)}$`,
            point: `$\\overline{A} \\cup \\overline{B}$ は $\\overline{A \\cap B}$ と同じで、$A$ と $B$ の両方に属するもの以外をすべて含む。ド・モルガンの法則は $\\overline{A \\cup B} = \\overline{A} \\cap \\overline{B}$（∪ が ∩ に変わる）。`,
          },
          check: { type: "setElems", N, p, M, ans: [t1, t2, t3] },
        };
      },
    },
    {
      id: "count-mult", name: "倍数の個数（和集合と補集合）", b: 43,
      make({ cd }) {
        const { N, p, q, l } = cd;
        const nA = Math.floor(N / p), nB = Math.floor(N / q), nC = Math.floor(N / l), un = nA + nB - nC, rest = N - un;
        const wC = Math.floor(N / (p * q)), wrongUn = nA + nB - wC;
        return {
          question: `1 から ${N} までの整数のうち、${p} または ${q} で割り切れる数の個数と、${p} でも ${q} でも割り切れない数の個数を求めよ。`,
          answer: `${p} または ${q} で割り切れる数は ${un} 個、${p} でも ${q} でも割り切れない数は ${rest} 個`,
          steps: [
            { text: `${p} の倍数の集合を $A$、${q} の倍数の集合を $B$ とする。$${N} \\div ${p}$、$${N} \\div ${q}$ の商から`, math: `n(A) = ⟦${nA}⟧,\\quad n(B) = ⟦${nB}⟧` },
            { text: `$A \\cap B$ は ${p} と ${q} の両方の倍数、つまり最小公倍数 ⟦${l}⟧ の倍数の集合なので`, math: `n(A \\cap B) = ${nC}` },
            { text: `${p} または ${q} で割り切れる数は $A \\cup B$ なので`, math: `n(A \\cup B) = n(A) + n(B) - n(A \\cap B) = ${nA} + ${nB} - ${nC} = ⟦${un}⟧` },
            { text: "どちらでも割り切れない数は、ド・モルガンの法則より $\\overline{A} \\cap \\overline{B} = \\overline{A \\cup B}$ なので", math: `n(\\overline{A \\cup B}) = ${N} - ${un} = ⟦${rest}⟧` },
          ],
          ...(gcd(p, q) > 1 && wC !== nC ? {
            mistake: {
              claim: `両方で割り切れる数を「${p * q} の倍数」として数えたもの`,
              wrong: `${wrongUn} 個と ${N - wrongUn} 個`,
              point: `${p} と ${q} は公約数 ${gcd(p, q)} をもつので、両方で割り切れる数は ${p * q} の倍数ではなく、最小公倍数 ${l} の倍数。たとえば ${l} は両方で割り切れるが ${p * q} の倍数ではない。`,
            },
          } : {}),
          check: { type: "countDiv", N, p, q, un, rest },
        };
      },
    },
    {
      id: "interval", name: "範囲で表された集合", b: 47,
      make({ iv }) {
        const { a1, a2, b1, b2, inc: [aL, aR, bL, bR] } = iv;
        const Ar = `${a1} ${le(aL)} x ${le(aR)} ${a2}`, Br = `${b1} ${le(bL)} x ${le(bR)} ${b2}`;
        const I = `${b1} ${le(bL)} x ${le(aR)} ${a2}`, Un = `${a1} ${le(aL)} x ${le(bR)} ${b2}`, D = `${a2} ${le(!aR)} x ${le(bR)} ${b2}`;
        const Dw = `${a2} ${le(aR)} x ${le(bR)} ${b2}`;
        // 空欄にする範囲が問題文などの一部に見えてしまう（例：-4 ≦ x ≦ 5 の中の 4 ≦ x ≦ 5）ときは空欄にしない
        const seen = [Ar, Br, I, Un, D];
        const bk = (s) => (seen.some((t) => t !== s && t.includes(s)) ? s : `⟦${s}⟧`);
        return {
          question: `実数全体を全体集合とし、$A = \\{x \\mid ${Ar}\\}$、$B = \\{x \\mid ${Br}\\}$ とする。集合 $A \\cap B$、$A \\cup B$、$\\overline{A} \\cap B$ を求めよ。`,
          answer: `$A \\cap B = \\{x \\mid ${I}\\}$、$A \\cup B = \\{x \\mid ${Un}\\}$、$\\overline{A} \\cap B = \\{x \\mid ${D}\\}$`,
          steps: [
            { text: `数直線に $A$、$B$ をかく。$${a1} < ${b1} < ${a2} < ${b2}$ なので、2つの範囲は $${b1}$ から $${a2}$ の間で重なる。端の値を含むかどうかは、もとの不等号の「＝」で決まる。` },
            { text: "重なっている部分が共通部分なので", math: `A \\cap B = \\{x \\mid ${bk(I)}\\}` },
            { text: "どちらかに入っている部分をあわせると", math: `A \\cup B = \\{x \\mid ${bk(Un)}\\}` },
            { text: `$\\overline{A}$ は $x ${aL ? "<" : "\\leqq"} ${a1}$ または $x ${aR ? ">" : "\\geqq"} ${a2}$。$x = ${a2}$ は $A$ に ⟦${aR ? "含まれる" : "含まれない"}⟧ ので、$\\overline{A}$ には ${aR ? "含まれない" : "含まれる"}。$B$ との共通部分は`, math: `\\overline{A} \\cap B = \\{x \\mid ${bk(D)}\\}` },
          ],
          mistake: {
            claim: `$\\overline{A} \\cap B$ の端 $x = ${a2}$ の扱いを、$A$ と同じにしたもの`,
            wrong: `$\\overline{A} \\cap B = \\{x \\mid ${Dw}\\}$`,
            point: `補集合をとると、端の値を含むかどうかは逆になる。$x = ${a2}$ は $A$ に${aR ? "含まれる" : "含まれない"}ので、$\\overline{A}$ には${aR ? "含まれない" : "含まれる"}。`,
          },
          check: { type: "setInterval", A: Ar, B: Br, and: I, or: Un, diff: D },
        };
      },
    },
    {
      id: "condition", name: "必要条件・十分条件", b: 51,
      make({ cn }) {
        const { p, q, pq, qp, vars } = cn, lab = labelOf(pq.ok, qp.ok), ans = LABEL[lab];
        const say = (from, to, d) => ({
          text: d.ok ? `命題「$${from}$ ならば $${to}$」は ⟦真⟧。${d.txt}` : `命題「$${from}$ ならば $${to}$」は ⟦偽⟧。反例は $${cexTex(d.cex)}$（$${from}$ を満たすが $${to}$ を満たさない）。`,
          math: `${from} \\Longrightarrow ${to}`,
        });
        const bad = !pq.ok ? { from: p, to: q, d: pq, what: "十分条件" } : !qp.ok ? { from: q, to: p, d: qp, what: "必要条件" } : null;
        return {
          question: `${varsText(vars)}$${p}$ は $${q}$ であるための何条件か。「必要十分条件である」「必要条件であるが十分条件ではない」「十分条件であるが必要条件ではない」「必要条件でも十分条件でもない」のうち、あてはまるものを答えよ。`,
          answer: ans,
          steps: [
            { text: "条件 $p$、$q$ について、「$p$ ならば $q$」が真のとき $p$ は $q$ であるための十分条件、「$q$ ならば $p$」が真のとき $p$ は $q$ であるための必要条件。2つの向きの命題の真偽を調べる。" },
            say(p, q, pq),
            say(q, p, qp),
            { text: `よって $${p}$ は $${q}$ であるための${ans}。` },
          ],
          ...(lab === "suff" || lab === "nec" ? {
            mistake: {
              claim: "必要条件と十分条件を取り違えたもの",
              wrong: LABEL[lab === "suff" ? "nec" : "suff"],
              point: `真なのは「$${lab === "suff" ? p : q}$ ならば $${lab === "suff" ? q : p}$」。「$p \\Rightarrow q$」が真のとき、矢印の出発点の $p$ が十分条件、行き先の $q$ が必要条件になる。`,
            },
          } : {}),
          ...(bad ? {
            why: {
              question: `$${p}$ が $${q}$ であるための${bad.what}ではないことを、反例をあげて説明せよ。`,
              answer: `${bad.what}であるためには命題「$${bad.from}$ ならば $${bad.to}$」が真でなければならない。しかし $${cexTex(bad.d.cex)}$ のとき $${bad.from}$ は成り立つが $${bad.to}$ は成り立たない。この反例があるので命題は偽で、${bad.what}ではない。`,
              rubric: [
                { pts: 4, text: `${bad.what}であることと、命題「$${bad.from}$ ならば $${bad.to}$」が真であることの関係を述べている` },
                { pts: 4, text: "正しい反例をあげ、仮定を満たし結論を満たさないことを確かめている" },
                { pts: 2, text: `よって${bad.what}ではないと結論している` },
              ],
            },
          } : {}),
          check: { type: "condition", p, q, vars, pq: pq.ok, qp: qp.ok, cex: [pq.cex, qp.cex].filter(Boolean), label: ans },
        };
      },
    },
    {
      id: "converse", name: "逆・裏・対偶", b: 55,
      make({ cv }) {
        const { p, q, pq, qp, vars } = cv, np = negate(p), nq = negate(q);
        const tf = (b) => (b ? "真" : "偽");
        const T = [pq.ok, qp.ok, qp.ok, pq.ok];
        const why = (d) => (d.ok ? "" : `（反例：$${cexTex(d.cex)}$）`);
        const hasAnd = p.includes(AND) || q.includes(AND);
        return {
          question: `${varsText(vars)}命題「$${p}$ ならば $${q}$」の逆・裏・対偶を述べ、それぞれの真偽を答えよ。`,
          answer: `逆「$${q}$ ならば $${p}$」は${tf(T[1])}、裏「$${np}$ ならば $${nq}$」は${tf(T[2])}、対偶「$${nq}$ ならば $${np}$」は${tf(T[3])}`,
          steps: [
            { text: `もとの命題は${tf(T[0])}${why(pq)}。条件の否定は、等号・不等号を否定し、「かつ」と「または」を入れかえて $\\overline{p}$：$${np}$、$\\overline{q}$：$${nq}$。` },
            { text: `逆は仮定と結論を入れかえたもので、⟦${tf(T[1])}⟧${why(qp)}。`, math: `${q} \\Longrightarrow ${p}` },
            { text: `裏は仮定と結論をそれぞれ否定したもの。裏は逆の ⟦対偶⟧ なので、逆と同じく${tf(T[2])}。`, math: `${np} \\Longrightarrow ${nq}` },
            { text: `対偶は仮定と結論を入れかえて、それぞれ否定したもの。もとの命題と真偽が一致するので ⟦${tf(T[3])}⟧。`, math: `${nq} \\Longrightarrow ${np}` },
          ],
          mistake: hasAnd ? {
            claim: "条件の否定で「かつ」をそのまま残したもの",
            wrong: `$${(p.includes(AND) ? np : nq).replace(OR, AND)}$`,
            point: `「A かつ B」の否定は「A でない または B でない」（ド・モルガンの法則）。正しくは $${p.includes(AND) ? np : nq}$。`,
          } : {
            claim: "対偶を「$\\overline{p}$ ならば $\\overline{q}$」としたもの（裏と取り違え）",
            wrong: `対偶「$${np}$ ならば $${nq}$」`,
            point: `対偶は仮定と結論を入れかえて、両方を否定したもの。「$${nq}$ ならば $${np}$」が対偶で、「$${np}$ ならば $${nq}$」は裏。`,
          },
          check: { type: "converse", p, q, np, nq, vars, truth: T, cex: [pq.cex, qp.cex].filter(Boolean) },
        };
      },
    },
    {
      id: "quant", name: "「すべて」「ある」を含む命題の否定", b: 58,
      make({ qt }) {
        const { a, d, form } = qt, c = a * a + d;
        const f = terms([[1, "x^2"], [-2 * a, "x"], [c, ""]]);
        const all = form.startsWith("all"), op = { "all>": ">", "all>=": "\\geqq", "some<": "<", "some<=": "\\leqq" }[form];
        const nop = NEG[op], Qf = all ? "すべての実数 $x$ について" : "ある実数 $x$ について", nQ = all ? "ある実数 $x$ について" : "すべての実数 $x$ について";
        const holdsMin = { ">": d > 0, "\\geqq": d >= 0 }, orig = all ? holdsMin[op] : (op === "<" ? d < 0 : d <= 0);
        const tf = (b) => (b ? "真" : "偽");
        const vf = a === 0 ? `x^2${d ? (d > 0 ? ` + ${d}` : ` - ${-d}`) : ""}` : `(${lin(1, -a)})^2${d ? (d > 0 ? ` + ${d}` : ` - ${-d}`) : ""}`;
        return {
          question: `命題「${Qf} $${f} ${op} 0$」の否定を述べよ。また、もとの命題とその否定の真偽をそれぞれ答えよ。`,
          answer: `否定は「${nQ} $${f} ${nop} 0$」。もとの命題は${tf(orig)}、否定は${tf(!orig)}`,
          steps: [
            { text: `「すべての $x$ について」の否定は「ある $x$ について」、「ある $x$ について」の否定は「すべての $x$ について」。さらに不等号 $${op}$ を否定すると $${nop}$ になるので、否定は「⟦${all ? "ある" : "すべての"}⟧実数 $x$ について」`, math: `${f} ⟦${nop}⟧ 0` },
            { text: "平方完成すると", math: `${f} = ${vf}` },
            { text: `よって $x = ${a}$ のとき最小値 ⟦${d}⟧ をとる。${all ? `最小値が ${d} なので、すべての $x$ で $${op} 0$ ${orig ? "が成り立つ" : "とはいえない"}` : `最小値が ${d} なので、$${op} 0$ となる $x$ が${orig ? "ある" : "ない"}`}。` },
            { text: `もとの命題は ⟦${tf(orig)}⟧、否定は ⟦${tf(!orig)}⟧（命題とその否定は、真偽が必ず逆になる）。` },
          ],
          mistake: {
            claim: `否定を「${Qf} $${f} ${nop} 0$」としたもの（「${all ? "すべて" : "ある"}」を入れかえていない）`,
            wrong: `「${Qf} $${f} ${nop} 0$」`,
            point: `「${all ? "すべての x で成り立つ" : "成り立つ x がある"}」の否定は「${all ? "成り立たない x がある" : "どの x でも成り立たない"}」。「すべて」と「ある」も入れかえて、「${nQ} $${f} ${nop} 0$」とする。`,
          },
          check: { type: "quant", f, all, op, nop, nAll: !all, orig, neg: !orig },
        };
      },
    },
    {
      id: "survey", name: "集合の要素の個数の最大・最小", b: 61,
      make({ sv }) {
        const { N, a, b, scene } = sv, mx = Math.min(a, b), mn = a + b - N;
        const S = {
          subject: [`クラスの生徒 ${N} 人に調査したところ、数学が好きな生徒は ${a} 人、英語が好きな生徒は ${b} 人であった。`, "数学と英語の両方が好きな生徒"],
          commute: [`ある学年の生徒 ${N} 人のうち、通学に電車を使う生徒は ${a} 人、バスを使う生徒は ${b} 人である。`, "電車とバスの両方を使う生徒"],
          movie: [`${N} 人にアンケートをとったところ、映画 X を見た人は ${a} 人、映画 Y を見た人は ${b} 人であった。`, "X と Y の両方を見た人"],
          pet: [`${N} 世帯に調査したところ、犬を飼っている世帯は ${a} 世帯、猫を飼っている世帯は ${b} 世帯であった。`, "犬と猫の両方を飼っている世帯"],
        }[scene];
        const unit = scene === "pet" ? "世帯" : "人";
        return {
          question: `${S[0]}${S[1]}の数として考えられる最大値と最小値を求めよ。`,
          answer: `最大値 ${mx} ${unit}、最小値 ${mn} ${unit}`,
          steps: [
            { text: `2つの集合を $A$、$B$ とすると $n(A) = ${a}$、$n(B) = ${b}$ で、求めるのは $x = n(A \\cap B)$。` },
            { text: `$A \\cap B$ は $A$ にも $B$ にも含まれるので、$x \\leqq ${a}$ かつ $x \\leqq ${b}$。$${a < b ? "A \\subset B" : "B \\subset A"}$ のとき等号が成り立つので、最大値は`, math: `x = ⟦${mx}⟧` },
            { text: `$A \\cup B$ は全体の ${N} ${unit}をこえないので`, math: `n(A \\cup B) = ${a} + ${b} - x \\leqq ${N}` },
            { text: `よって $x \\geqq ${mn}$。$A \\cup B$ が全体と一致するとき等号が成り立つので、最小値は ⟦${mn}⟧。` },
          ],
          mistake: {
            claim: "最小値を 0 としたもの",
            wrong: `最大値 ${mx} ${unit}、最小値 0 ${unit}`,
            point: `$${a} + ${b} = ${a + b}$ は全体の ${N} をこえるので、両方に当てはまるものが少なくとも $${a + b} - ${N} = ${mn}$ ${unit}ある。$n(A \\cup B) \\leqq ${N}$ を使う。`,
          },
          check: { type: "surveyMinMax", N, a, b, max: mx, min: mn },
        };
      },
    },
    {
      id: "contra-proof", name: "対偶を使った証明", b: 64,
      make({ cp }) {
        const V = {
          sq2: { st: "整数 $n$ について、$n^2$ が偶数ならば $n$ は偶数である", ct: "$n$ が奇数ならば $n^2$ は奇数である",
            set: "$n$ が奇数のとき、整数 $k$ を使って $n = 2k + 1$ と表せる。", ids: [["(2k + 1)^2", "2(2k^2 + 2k) + 1", "k"]],
            end: "$2k^2 + 2k$ は整数なので $n^2$ は ⟦奇数⟧。" },
          sq3: { st: "整数 $n$ について、$n^2$ が 3 の倍数ならば $n$ は 3 の倍数である", ct: "$n$ が 3 の倍数でないならば $n^2$ は 3 の倍数でない",
            set: "$n$ が 3 の倍数でないとき、整数 $k$ を使って $n = 3k + 1$ または $n = 3k + 2$ と表せる。", ids: [["(3k + 1)^2", "3(3k^2 + 2k) + 1", "k"], ["(3k + 2)^2", "3(3k^2 + 4k + 1) + 1", "k"]],
            end: "どちらも 3 で割ると ⟦1⟧ 余るので、$n^2$ は 3 の倍数でない。" },
          prod: { st: "整数 $m$、$n$ について、$mn$ が偶数ならば $m$、$n$ の少なくとも一方は偶数である", ct: "$m$、$n$ がともに奇数ならば $mn$ は奇数である",
            set: "$m$、$n$ がともに奇数のとき、整数 $j$、$k$ を使って $m = 2j + 1$、$n = 2k + 1$ と表せる。", ids: [["(2j + 1)(2k + 1)", "2(2jk + j + k) + 1", "jk"]],
            end: "$2jk + j + k$ は整数なので $mn$ は ⟦奇数⟧。" },
          sum: { st: "整数 $m$、$n$ について、$m^2 + n^2$ が奇数ならば $m + n$ は奇数である", ct: "$m + n$ が偶数ならば $m^2 + n^2$ は偶数である",
            set: "$m + n$ が偶数のとき、$m^2 + n^2$ を $m + n$ を使って表す。", ids: [["m^2 + n^2", "(m + n)^2 - 2mn", "mn"]],
            end: "$m + n$ が偶数なので $(m + n)^2$ は偶数、$2mn$ も偶数。偶数どうしの差なので $m^2 + n^2$ は ⟦偶数⟧。" },
        }[cp.v];
        return {
          kind: "proof",
          question: `${V.st}。このことを証明せよ。`,
          answer: "（証明は解説を参照）",
          steps: [
            { text: `もとの命題と対偶は真偽が一致するので、対偶「${V.ct}」を証明すればよい。直接示しにくい「〜ならば…」は、⟦対偶⟧ を考えると仮定が使いやすい形になる。` },
            ...V.ids.map(([l, r], i) => ({ text: i === 0 ? `${V.set}このとき` : "また", math: `${l} = ${r}` })),
            { text: `${V.end}よって対偶が真なので、もとの命題も真である。（証明終）` },
          ],
          rubric: [
            { pts: 3, text: "対偶を正しく述べ、対偶を示せばよいことを書いている" },
            { pts: 4, text: "仮定を文字で表し、式を変形している" },
            { pts: 3, text: "対偶の結論を導き、もとの命題が真であると結論している" },
          ],
          check: { type: "contraProof", v: cp.v, ids: V.ids },
        };
      },
    },
    {
      id: "absurd-proof", name: "背理法による証明", b: 68,
      make({ ct }) {
        const { v, p, pp, qq } = ct;
        if (v === "sqrt") return {
          kind: "proof",
          question: `$\\sqrt{${p}}$ が無理数であることを、背理法を用いて証明せよ。ただし、整数 $m$ について「$m^2$ が ${p} の倍数ならば $m$ は ${p} の倍数である」（${p} は素数）ことは用いてよい。`,
          answer: "（証明は解説を参照）",
          steps: [
            { text: `$\\sqrt{${p}}$ が無理数でない、つまり ⟦有理数⟧ であると仮定する。このとき、1 以外に正の公約数をもたない自然数 $m$、$n$ を使って $\\sqrt{${p}} = \\frac{m}{n}$ と表せる。` },
            { text: "両辺を2乗して分母をはらうと", math: `m^2 = ${p}n^2` },
            { text: `よって $m^2$ は ${p} の倍数なので $m$ も ${p} の倍数。$m = ${p}k$（$k$ は自然数）とおいて代入すると $${p * p}k^2 = ${p}n^2$ より`, math: `n^2 = ${p}k^2` },
            { text: `よって $n$ も ${p} の倍数になり、$m$、$n$ が公約数 ⟦${p}⟧ をもつ。これは $m$、$n$ が 1 以外に正の公約数をもたないことに ⟦矛盾⟧ する。したがって $\\sqrt{${p}}$ は無理数である。（証明終）` },
          ],
          rubric: [
            { pts: 2, text: "有理数であると仮定し、既約分数で表している" },
            { pts: 3, text: `$m^2 = ${p}n^2$ から $m$ が ${p} の倍数であることを導いている` },
            { pts: 3, text: `$n$ も ${p} の倍数であることを導いている` },
            { pts: 2, text: "既約であることに矛盾すると述べ、結論を書いている" },
          ],
          check: { type: "absurdProof", v, p, ids: [[`${p}k^2`, `\\frac{(${p}k)^2}{${p}}`, "k"]] },
        };
        if (v === "sum") return {
          kind: "proof",
          question: `$\\sqrt{${pp}} + \\sqrt{${qq}}$ が無理数であることを、背理法を用いて証明せよ。ただし、$\\sqrt{${pp * qq}}$ が無理数であることは用いてよい。`,
          answer: "（証明は解説を参照）",
          steps: [
            { text: `$\\sqrt{${pp}} + \\sqrt{${qq}}$ が ⟦有理数⟧ であると仮定し、$\\sqrt{${pp}} + \\sqrt{${qq}} = r$（$r$ は有理数）とおく。` },
            { text: "両辺を2乗すると", math: `(\\sqrt{${pp}} + \\sqrt{${qq}})^2 = ${pp + qq} + 2\\sqrt{${pp * qq}} = r^2` },
            { text: "よって", math: `\\sqrt{${pp * qq}} = \\frac{r^2 - ${pp + qq}}{2}` },
            { text: `$r$ は有理数なので右辺は ⟦有理数⟧ になり、$\\sqrt{${pp * qq}}$ が無理数であることに ⟦矛盾⟧ する。したがって $\\sqrt{${pp}} + \\sqrt{${qq}}$ は無理数である。（証明終）` },
          ],
          rubric: [
            { pts: 2, text: "有理数 $r$ に等しいと仮定している" },
            { pts: 4, text: `2乗して $\\sqrt{${pp * qq}}$ を $r$ で表している` },
            { pts: 4, text: "右辺が有理数になることから矛盾を導き、結論を書いている" },
          ],
          check: { type: "absurdProof", v, p: pp * qq, ids: [[`(\\sqrt{${pp}} + \\sqrt{${qq}})^2`, `${pp + qq} + 2\\sqrt{${pp * qq}}`, ""]] },
        };
        return {
          kind: "proof",
          question: `有理数 $a$、$b$ が $a + b\\sqrt{${p}} = 0$ を満たすならば、$a = b = 0$ であることを証明せよ。ただし、$\\sqrt{${p}}$ が無理数であることは用いてよい。`,
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$b \\neq 0$ であると仮定する（背理法）。" },
            { text: "$a + b\\sqrt{" + p + "} = 0$ を $\\sqrt{" + p + "}$ について解くと", math: `\\sqrt{${p}} = ⟦-\\frac{a}{b}⟧` },
            { text: `$a$、$b$ は有理数なので右辺は有理数となり、$\\sqrt{${p}}$ が無理数であることに ⟦矛盾⟧ する。よって $b = ⟦0⟧$。` },
            { text: `$b = 0$ をもとの式に代入すると $a = 0$。したがって $a = b = 0$ である。（証明終）` },
          ],
          rubric: [
            { pts: 3, text: "$b \\neq 0$ と仮定している" },
            { pts: 4, text: `$\\sqrt{${p}}$ を $a$、$b$ で表し、有理数になることから矛盾を導いている` },
            { pts: 3, text: "$b = 0$ から $a = 0$ を導き、結論を書いている" },
          ],
          check: { type: "absurdProof", v, p, ids: [[`a + b\\sqrt{${p}}`, `b(\\sqrt{${p}} + \\frac{a}{b})`, "ab"]] },
        };
      },
    },
  ],
};

for (const it of logicTheme.items) {
  const make = it.make;
  it.make = (ctx) => { const p = make(ctx); return { ...p, steps: safeBlanks(p.steps) }; };
}

export { negate };
export default [logicTheme];
