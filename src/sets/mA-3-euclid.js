// 数学A 数学と人間の活動（mA-3）大問テーマ：ユークリッドの互除法と不定方程式
// 互除法で最大公約数・約分、ax = by の整数解、1組の解から一般の解、互除法で ax + by = 1 を解く、
// 自然数解、2つの数で割った余りから数を求める、代金の文章題、証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { safeBlanks } from "./mA-2-perm.js";

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const mod = (a, m) => ((a % m) + m) % m;
// 互除法の割り算 [割られる数, 割る数, 商, 余り]
function divs(a, b) {
  const rows = [];
  while (b) { rows.push([a, b, Math.floor(a / b), a % b]); [a, b] = [b, a % b]; }
  return rows;
}
// m k + c の TeX
function lin(m, c, v = "k") {
  const t = m === 0 ? "" : m === 1 ? v : m === -1 ? `-${v}` : `${m}${v}`;
  if (!t) return `${c}`;
  return c > 0 ? `${t} + ${c}` : c < 0 ? `${t} - ${-c}` : t;
}
// x - c（c = 0 なら x）。paren を付けると (x - c)
const sh = (v, c, paren = false) => (c === 0 ? v : paren ? `(${sh(v, c)})` : c > 0 ? `${v} - ${c}` : `${v} + ${-c}`);
// A x + B y の左辺
const lhs = (A, B) => `${A}x ${B < 0 ? "-" : "+"} ${Math.abs(B)}y`;
const par = (v) => (v < 0 ? `(${v})` : `${v}`);
const coprimePair = (r, lo, hi) => {
  let a, b;
  do { a = r.int(lo, hi); b = r.int(lo, hi); } while (a === b || gcd(a, b) !== 1);
  return [a, b];
};

const euclidTheme = {
  id: "mA-3-set-euclid",
  unitId: "mA-3",
  name: "ユークリッドの互除法と不定方程式",
  description: "互除法で最大公約数・約分、ax = by の整数解、1組の解から一般の解、互除法で ax + by = 1 を解く、自然数解、余りの条件から数を求める、代金の文章題、証明まで",
  build(r) {
    // 互除法（割り算が3回以上）
    let eu;
    do {
      const G = r.int(2, 30), [x, y] = coprimePair(r, 5, 300);
      eu = { a: G * Math.max(x, y), b: G * Math.min(x, y), G };
    } while (eu.a < 300 || eu.a > 9999 || eu.b < 100 || divs(eu.a, eu.b).length < 3 || divs(eu.a, eu.b).length > 5);
    // 約分（割り算が2〜4回）
    let fr;
    do {
      const G = r.int(7, 99), [x, y] = coprimePair(r, 3, 60);
      fr = { den: G * Math.max(x, y), num: G * Math.min(x, y), G };
    } while (fr.den > 9999 || divs(fr.den, fr.num).length < 2 || divs(fr.den, fr.num).length > 4);
    // ax = by
    const [za, zb] = coprimePair(r, 2, 13);
    const zero = { a: za, b: zb, g: r.pick([1, 1, 2, 3, 4]) };
    // Ax + By = C（1組の解を見つけて一般の解）
    let lc;
    do {
      const [A, b0] = coprimePair(r, 2, 11), B = r.next() < 0.5 ? b0 : -b0;
      lc = { A, B, C: A * r.int(-6, 6) + B * r.int(-6, 6) };
    } while (lc.C === 0 || Math.abs(lc.C) > 80 || lc.C % lc.B === 0 || lc.C % lc.A === 0);
    // 自然数解（2〜5組）
    let nat;
    do {
      const [A, B] = coprimePair(r, 3, 13);
      nat = { A, B, C: r.int(A + B, 6 * A * B) };
    } while (natSols(nat).length < 2 || natSols(nat).length > 5);
    // 互除法で Ax + By = 1（割り算 2〜4 回で余り 1）
    let le;
    do { const [A, B] = coprimePair(r, 20, 99); le = { A: Math.max(A, B), B: Math.min(A, B) }; } while (toOne(le.A, le.B).length < 2 || toOne(le.A, le.B).length > 4);
    // 余りの条件
    let cr;
    do {
      const [a, b] = coprimePair(r, 3, 13);
      cr = { a, b, r1: r.int(1, a - 1), r2: r.int(1, b - 1) };
    } while (cr.r1 === cr.r2);
    // 代金の文章題（2〜5通り）
    let wd;
    do {
      const [p, q] = coprimePair(r, 7, 19);
      wd = { p, q, t: r.int(p + q, 5 * p * q) };
    } while (natSols({ A: wd.p, B: wd.q, C: wd.t }).length < 2 || natSols({ A: wd.p, B: wd.q, C: wd.t }).length > 5);
    const pf = { v: r.pick(["euclid", "coprime"]) };
    return { eu, fr, zero, lc, nat, le, cr, wd, pf };
  },
  proofContexts: (ctx) => ["euclid", "coprime"].map((v) => ({ ...ctx, pf: { v } })),
  intro: () => "次の問いに答えよ。",
  items: [
    {
      id: "euclid", name: "互除法で最大公約数を求める", b: 37,
      make({ eu: { a, b, G } }) {
        const rows = divs(a, b);
        const g = (v) => (v === G ? `⟦${v}⟧` : `${v}`);
        return {
          question: `互除法を用いて、$${a}$ と $${b}$ の最大公約数を求めよ。`,
          answer: `$${G}$`,
          steps: [
            ...rows.map(([u, v, q, rr], i) => ({
              text: i === 0 ? `$${u}$ を $${v}$ で割ると` : `割る数 $${g(u)}$ を余り $${g(v)}$ で割ると`,
              math: rr ? `${g(u)} = ${g(v)} \\times ${q} + ${g(rr)}` : `${g(u)} = ${g(v)} \\times ${q}`,
            })),
            { text: "余りが 0 になったので、最大公約数は最後に割った数で", math: `⟦${G}⟧` },
          ],
          mistake: {
            claim: "1回目の割り算の余りを最大公約数としたもの",
            wrong: `$${rows[0][3]}$`,
            point: `余りが 0 になるまで割り算を続ける。最後に割った数 $${G}$ が最大公約数。`,
          },
          check: { type: "euclidGcd", a, b, G, rows },
        };
      },
    },
    {
      id: "reduce", name: "互除法で約分する", b: 41,
      make({ fr: { den, num, G } }) {
        const rows = divs(den, num);
        return {
          question: `分数 $\\frac{${num}}{${den}}$ を約分して、既約分数にせよ。`,
          answer: `$\\frac{${num / G}}{${den / G}}$`,
          steps: [
            ...rows.map(([u, v, q, rr], i) => ({ text: i === 0 ? "分母と分子の最大公約数を互除法で求める。" : "続けて", math: rr ? `${u} = ${v} \\times ${q} + ${rr}` : `${u} = ${v} \\times ${q}` })),
            { text: "余りが 0 になったときに割った数が最大公約数なので、分母と分子を $" + G + "$ で割って", math: `\\frac{${num}}{${den}} = ⟦\\frac{${num / G}}{${den / G}}⟧` },
          ],
          check: { type: "reduceFrac", num, den, a: num / G, b: den / G },
        };
      },
    },
    {
      id: "lin-zero", name: "ax = by の整数解", b: 44,
      make({ zero: { a, b, g } }) {
        return {
          question: `方程式 $${g * a}x = ${g * b}y$ を満たす整数 $x$、$y$ の組をすべて求めよ。`,
          answer: `$x = ${b}k$、$y = ${a}k$（$k$ は整数）`,
          steps: [
            ...(g > 1 ? [{ text: `両辺を $${g}$ で割ると`, math: `${a}x = ${b}y` }] : []),
            { text: `$${a}$ と $${b}$ は互いに素で、$${a}x$ は $${b}$ の倍数なので、$x$ は $${b}$ の倍数である。$k$ を整数として`, math: `x = ⟦${b}k⟧` },
            { text: `これを代入すると $${a} \\times ${b}k = ${b}y$ なので`, math: `y = ⟦${a}k⟧` },
          ],
          why: {
            question: `$${g * a}x = ${g * b}y$ を満たす整数 $x$ が、$${b}$ の倍数になる理由を説明せよ。`,
            answer: `${g > 1 ? `両辺を $${g}$ で割ると $${a}x = ${b}y$。` : ""}右辺は $${b}$ の倍数なので、$${a}x$ も $${b}$ の倍数である。$${a}$ と $${b}$ は互いに素で共通の素因数をもたないので、$${b}$ の素因数はすべて $x$ に含まれる。よって $x$ は $${b}$ の倍数である。`,
            rubric: [
              { pts: 3, text: `${a}x が ${b} の倍数であることを述べている` },
              { pts: 4, text: `${a} と ${b} が互いに素であることを使っている` },
              { pts: 3, text: `x が ${b} の倍数であると結論づけている` },
            ],
          },
          check: { type: "linDio", A: g * a, B: -g * b, C: 0, x0: 0, y0: 0, dx: b, dy: a },
        };
      },
    },
    {
      id: "lin-c", name: "1組の解から整数解をすべて求める", b: 48,
      make({ lc: { A, B, C } }) {
        let x0 = 0;
        while ((C - A * x0) % B !== 0) x0++;
        const y0 = (C - A * x0) / B, aB = Math.abs(B);
        const dx = aB, dy = B > 0 ? -A : A;
        return {
          question: `方程式 $${lhs(A, B)} = ${C}$ を満たす整数 $x$、$y$ の組をすべて求めよ。`,
          answer: `$x = ${lin(dx, x0)}$、$y = ${lin(dy, y0)}$（$k$ は整数）`,
          steps: [
            { text: "1組の解を見つける。$x = 0, 1, 2, \\ldots$ と順に調べると、$y$ が整数になるのは", math: `x = ${x0},\\quad y = ${y0}` },
            { text: `$${A} \\times ${par(x0)} ${B < 0 ? "-" : "+"} ${aB} \\times ${par(y0)} = ${C}$ を、もとの式から引くと`, math: `${A}${sh("x", x0, true)} = ${-B}${sh("y", y0, true)}` },
            { text: `$${A}$ と $${aB}$ は互いに素なので、$${sh("x", x0)}$ は $${aB}$ の倍数である。$k$ を整数として $${sh("x", x0)} = ${aB}k$ とおくと`, math: `${sh("y", y0)} = ${lin(dy, 0)}` },
            { text: "よって", math: `x = ⟦${lin(dx, x0)}⟧,\\quad y = ⟦${lin(dy, y0)}⟧ \\quad (k \\text{ は整数})` },
          ],
          mistake: {
            claim: "$y$ の式の $k$ の係数の符号を逆にしたもの",
            wrong: `$x = ${lin(dx, x0)}$、$y = ${lin(-dy, y0)}$`,
            point: `$x$ が $${dx}$ 増えると、$${A}x$ は $${A * dx}$ 増える。合計 $${C}$ が変わらないように、$${B < 0 ? "-" : ""}${aB}y$ は $${A * dx}$ 減らなければならないので、$y$ の増え方は $${dy}$。正しくは $y = ${lin(dy, y0)}$。`,
          },
          check: { type: "linDio", A, B, C, x0, y0, dx, dy },
        };
      },
    },
    {
      id: "natural", name: "自然数解をすべて求める", b: 52,
      make({ nat }) {
        const { A, B, C } = nat, sols = natSols(nat), [x1, y1] = sols[0];
        const ks = sols.map((_, i) => i);
        const show = (ps) => ps.map(([x, y]) => `(${x}, ${y})`).join(",\\ ");
        const zeros = [];
        if (C % B === 0) zeros.push([0, C / B]);
        if (C % A === 0) zeros.push([C / A, 0]);
        return {
          question: `方程式 $${A}x + ${B}y = ${C}$ を満たす自然数 $x$、$y$ の組をすべて求めよ。`,
          answer: `$(x, y) = ${show(sols)}$`,
          steps: [
            { text: `$x = 1, 2, 3, \\ldots$ と順に調べると、$y$ が自然数になる最も小さい $x$ は`, math: `x = ${x1},\\quad y = ${y1}` },
            { text: `$${A}$ と $${B}$ は互いに素なので、すべての整数解は $k$ を整数として`, math: `x = ${lin(B, x1)},\\quad y = ${lin(-A, y1)}` },
            { text: "$x \\geqq 1$ より $k \\geqq 0$。$y \\geqq 1$ となる整数 $k$ は", math: `${y1} - ${A}k \\geqq 1 \\quad\\text{より}\\quad k = ${ks.join(",\\ ")}` },
            { text: "よって", math: `(x, y) = ⟦${show(sols)}⟧` },
          ],
          ...(zeros.length
            ? { mistake: {
                claim: "$x$ や $y$ が 0 になる組も含めたもの",
                wrong: `$(x, y) = ${show([...sols, ...zeros].sort((u, w) => u[0] - w[0]))}$`,
                point: "自然数は 1 以上の整数なので、$x = 0$ や $y = 0$ の組は含めない。",
              } }
            : {}),
          check: { type: "natSol", A, B, C, sols },
        };
      },
    },
    {
      id: "lin-euclid", name: "互除法で ax + by = 1 を解く", b: 55,
      make({ le: { A, B } }) {
        const R = toOne(A, B); // [u, v, q, r] で r = u - v q、最後の r が 1
        // 下から順に代入：1 = s × R[j][0] + t × R[j][1]
        let s = 1, t = -R.at(-1)[2];
        const back = [[R.at(-1)[0], s, R.at(-1)[1], t]];
        for (let j = R.length - 2; j >= 0; j--) {
          const [u, v, q] = R[j];
          [s, t] = [t, s - t * q];
          back.push([u, s, v, t]);
        }
        const [, x0, , y0] = back.at(-1);
        return {
          question: `方程式 $${A}x + ${B}y = 1$ を満たす整数 $x$、$y$ の組をすべて求めよ。`,
          answer: `$x = ${lin(B, x0)}$、$y = ${lin(-A, y0)}$（$k$ は整数）`,
          steps: [
            ...R.map(([u, v, q, rr], i) => ({ text: i === 0 ? "互除法の割り算を、余りについて解いた形で書くと" : "続けて", math: `${rr} = ${u} - ${v} \\times ${q}` })),
            ...back.map(([u, a, v, b], i) => ({ text: i === 0 ? "最後の式から始めて、上の式を順に代入していくと" : "代入して整理すると", math: `1 = ${u} \\times ${par(a)} + ${v} \\times ${par(b)}` })),
            { text: `よって $x = ${x0}$、$y = ${y0}$ は1組の解。$${A}$ と $${B}$ は互いに素なので、すべての整数解は`, math: `x = ⟦${lin(B, x0)}⟧,\\quad y = ⟦${lin(-A, y0)}⟧ \\quad (k \\text{ は整数})` },
          ],
          check: { type: "linDio", A, B, C: 1, x0, y0, dx: B, dy: -A },
        };
      },
    },
    {
      id: "crt", name: "割った余りから数を求める", b: 58,
      make({ cr: { a, b, r1, r2 } }) {
        let x0 = 0;
        while (mod(a * x0 + r1 - r2, b) !== 0) x0++;
        const y0 = (a * x0 + r1 - r2) / b, n0 = a * x0 + r1, L = a * b;
        const k = Math.max(0, Math.ceil((100 - n0) / L)), ans = L * k + n0;
        return {
          question: `$${a}$ で割ると $${r1}$ 余り、$${b}$ で割ると $${r2}$ 余る3桁の自然数のうち、最も小さいものを求めよ。`,
          answer: `$${ans}$`,
          steps: [
            { text: `求める数を $n$ とすると、整数 $x$、$y$ を用いて $n = ${a}x + ${r1} = ${b}y + ${r2}$ と表せるので`, math: `${a}x - ${b}y = ${r2 - r1}` },
            { text: "$y$ が整数になる 0 以上の最も小さい $x$ を探すと", math: `x = ${x0},\\quad y = ${y0}` },
            { text: `$${a}$ と $${b}$ は互いに素なので、$k$ を整数として $x = ${lin(b, x0)}$ と表せる。よって`, math: `n = ${a}(${lin(b, x0)}) + ${r1} = ⟦${lin(L, n0)}⟧` },
            { text: "3桁で最も小さいものは", math: `${L} \\times ${k} + ${n0} = ⟦${ans}⟧` },
          ],
          check: { type: "crtMin", a, r1, b, r2, n: ans, L, n0 },
        };
      },
    },
    {
      id: "word", name: "代金の文章題", b: 61,
      make({ wd: { p, q, t } }) {
        const sols = natSols({ A: p, B: q, C: t }), [x1, y1] = sols[0];
        const best = sols.reduce((u, w) => (w[0] + w[1] > u[0] + u[1] ? w : u));
        const show = (ps) => ps.map(([x, y]) => `(${x}, ${y})`).join(",\\ ");
        return {
          question: `1個 ${10 * p} 円の品物 A と、1個 ${10 * q} 円の品物 B を、どちらも1個以上買って、代金の合計をちょうど ${10 * t} 円にしたい。買う個数の合計が最も多くなるのは、A と B をそれぞれ何個買うときか。`,
          answer: `A を ${best[0]} 個、B を ${best[1]} 個`,
          steps: [
            { text: "A を $x$ 個、B を $y$ 個買うとすると（$x$、$y$ は自然数）", math: `${10 * p}x + ${10 * q}y = ${10 * t},\\quad ${p}x + ${q}y = ${t}` },
            { text: `$y$ が自然数になる最も小さい $x$ を探すと $x = ${x1}$、$y = ${y1}$。$${p}$ と $${q}$ は互いに素なので、$k$ を 0 以上の整数として`, math: `x = ${lin(q, x1)},\\quad y = ${lin(-p, y1)}` },
            { text: "$y \\geqq 1$ となるものをすべて挙げると", math: `(x, y) = ⟦${show(sols)}⟧` },
            { text: `個数の合計 $x + y$ を比べると、${p < q ? "安い A " : "安い B "}を多く買うほど多くなるので、最も多いのは`, math: `x = ${best[0]},\\quad y = ${best[1]} \\quad (\\text{合計 } ${best[0] + best[1]} \\text{ 個})` },
          ],
          check: { type: "buyMax", p, q, t, x: best[0], y: best[1], sols },
        };
      },
    },
    {
      id: "euclid-proof", name: "互除法と互いに素の証明", b: 66,
      make({ pf }) {
        if (pf.v === "euclid") return {
          kind: "proof",
          question: "自然数 $a$、$b$ について、$a$ を $b$ で割った商を $q$、余りを $r$ とする（$a = bq + r$、$r \\geqq 1$）。$a$ と $b$ の最大公約数は、$b$ と $r$ の最大公約数に等しいことを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$a$ と $b$ の公約数を $d$ とすると、整数 $a'$、$b'$ を用いて $a = da'$、$b = db'$ と書ける。このとき", math: "r = a - bq = d(⟦a' - b'q⟧)" },
            { text: "なので $d$ は $r$ の約数で、$d$ は $b$ と $r$ の公約数である。逆に、$b$ と $r$ の公約数を $e$ とすると、$b = eb''$、$r = er''$ と書けて", math: "a = bq + r = e(⟦b''q + r''⟧)" },
            { text: "なので $e$ は $a$ の約数で、$e$ は $a$ と $b$ の公約数である。よって、$a$ と $b$ の公約数全体と、$b$ と $r$ の公約数全体は一致し、その最大のものも等しい。（証明終）" },
          ],
          rubric: [
            { pts: 4, text: "a と b の公約数が r の約数になることを示している" },
            { pts: 4, text: "b と r の公約数が a の約数になることを示している" },
            { pts: 2, text: "公約数全体が一致するので最大公約数も等しいと結論づけている" },
          ],
          check: { type: "euclidProof", v: "euclid" },
        };
        return {
          kind: "proof",
          question: "$a$、$b$ は互いに素な自然数とする。整数 $k$ について、$ak$ が $b$ の倍数ならば、$k$ は $b$ の倍数であることを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$b = 1$ のときは明らかなので、$b \\geqq 2$ とし、$b = p_1^{e_1} p_2^{e_2} \\cdots p_m^{e_m}$ と素因数分解する。$ak$ は $b$ の倍数なので、どの $p_i^{e_i}$ でも割り切れる。" },
            { text: "$a$ と $b$ は互いに素なので、$a$ は素因数 $p_i$ を1つも含まない。よって $ak$ に含まれる素因数 $p_i$ は、すべて $k$ に含まれ、$k$ は $p_i^{e_i}$ で割り切れる。$p_1, \\ldots, p_m$ は異なる素数なので、$l$ を整数として", math: "k = p_1^{e_1} p_2^{e_2} \\cdots p_m^{e_m} \\times l = ⟦bl⟧" },
            { text: "となり、$k$ は $b$ の倍数である。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "b を素因数分解し、ak が各素因数の累乗で割り切れることを述べている" },
            { pts: 4, text: "a が b の素因数を含まないことから、それらが k に含まれることを示している" },
            { pts: 3, text: "k が b の倍数であると結論づけている" },
          ],
          check: { type: "euclidProof", v: "coprime" },
        };
      },
    },
  ],
};

// 自然数解（x の小さい順）
function natSols({ A, B, C }) {
  const out = [];
  for (let x = 1; A * x < C; x++) if ((C - A * x) % B === 0) out.push([x, (C - A * x) / B]);
  return out;
}
// 互除法で余り 1 まで：[割られる数, 割る数, 商, 余り]
function toOne(a, b) {
  const rows = divs(a, b);
  return rows.slice(0, rows.findIndex((x) => x[3] === 1) + 1);
}

// 空欄の答え（3文字以上）が問題文や本文のほかの場所に見えるときは、空欄にしない
for (const it of euclidTheme.items) {
  const make = it.make;
  it.make = (ctx) => {
    const p = make(ctx);
    const unq = (s) => s && s.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && p.question.includes(x) ? x : whole));
    return { ...p, steps: safeBlanks(p.steps.map((s) => ({ ...s, text: unq(s.text), ...(s.math ? { math: unq(s.math) } : {}) }))) };
  };
}

export default [euclidTheme];
