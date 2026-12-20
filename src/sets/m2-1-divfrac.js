// 数学Ⅱ いろいろな式（m2-1）大問テーマ：整式の割り算と分数式
// 整式の割り算（1次式・2次式で割る）、割る式を求める、分数式の約分・乗除・加減、繁分数式、
// 部分分数に分けて和を求める、x^n − a^n が x − a で割り切れることの証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { terms } from "../lib/tex.js";
import { safeBlanks } from "./mA-2-perm.js";

// 係数の配列（低い次数から）の計算
const trim = (p) => { const r = [...p]; while (r.length > 1 && r.at(-1) === 0) r.pop(); return r; };
const mul = (p, q) => { const r = Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return r; };
const add = (p, q, s = 1) => trim(Array.from({ length: Math.max(p.length, q.length) }, (_, i) => (p[i] || 0) + s * (q[i] || 0)));
const deg = (p) => trim(p).length - 1;
const mono = (i) => (i === 0 ? "" : i === 1 ? "x" : `x^${i}`);
const P = (c) => terms(trim(c).map((a, i) => [a, mono(i)]).reverse()); // 2x^3 - x + 4
const lin = (k) => `x ${k > 0 ? "+" : "-"} ${Math.abs(k)}`; // x + k
const pl = (k) => `(${lin(k)})`;
// 割り算 A ÷ B（B の最高次の係数は 1）。1段ずつ「商に立てる項・引いたあとの式」を返す
function longDiv(A, B) {
  let cur = trim(A);
  const db = deg(B), Q = Array(Math.max(1, deg(A) - db + 1)).fill(0), rows = [];
  while (deg(cur) >= db && !(cur.length === 1 && cur[0] === 0)) {
    const k = deg(cur) - db, c = cur.at(-1) / B.at(-1);
    Q[k] = c;
    const t = Array(k + 1).fill(0); t[k] = c;
    const next = add(cur, mul(t, B), -1);
    rows.push({ cur, t, next });
    cur = next;
  }
  return { Q: trim(Q), R: cur, rows };
}
const tTex = (t) => P(t); // 商に立てる項（単項式）

const divTheme = {
  id: "m2-1-set-divfrac",
  unitId: "m2-1",
  name: "整式の割り算と分数式",
  description: "整式を1次式・2次式で割る、割る式を求める、分数式の約分・乗法と除法・加法、繁分数式、部分分数に分けて和を求める、x^n − a^n が x − a で割り切れることの証明まで",
  build(r) {
    const nz = (lo, hi) => r.intNot(lo, hi, [0]);
    const d1 = { d: nz(-5, 5), Q: [r.int(-5, 5), r.int(-5, 5), r.int(1, 3)], R: nz(-9, 9) };
    let d2;
    do d2 = { B: [nz(-4, 4), r.int(-3, 3), 1], Q: r.pick([[nz(-4, 4), r.int(1, 3)], [r.int(-4, 4), r.int(-3, 3), 1]]), R: [r.int(-6, 6), nz(-5, 5)] };
    while (d2.B[0] === 0);
    const fb = { B: [nz(-5, 5), r.int(-4, 4), 1], s: nz(-4, 4), R: nz(-9, 9) };
    let rd;
    do rd = { a: nz(-6, 6), b: nz(-6, 6), c: nz(-6, 6) }; while (new Set([rd.a, rd.b, rd.c]).size < 3 || rd.a + rd.b === 0 || rd.a + rd.c === 0);
    let md;
    do md = { a: nz(-6, 6), b: nz(-6, 6), c: nz(-6, 6), d: nz(-6, 6), e: nz(-6, 6) }; while (new Set([md.a, md.b, md.c, md.d, md.e]).size < 5);
    let ad;
    do ad = { a: nz(-5, 5), b: nz(-5, 5), p: nz(-6, 6), q: nz(-6, 6) };
    while (ad.p === ad.q || ad.a + ad.b === 0 || [ad.p, ad.q].some((t) => (ad.a + ad.b) * -t + ad.a * ad.q + ad.b * ad.p === 0));
    const cf = { a: r.int(2, 6), f: r.pick(["A", "B"]) };
    const tl = { n: r.int(3, 4), d: r.int(1, 3) };
    const pf = { v: r.pick(["diff", "odd"]) };
    return { d1, d2, fb, rd, md, ad, cf, tl, pf };
  },
  proofContexts: (ctx) => ["diff", "odd"].map((v) => ({ ...ctx, pf: { v } })),
  intro: () => "次の問いに答えよ。",
  items: [
    {
      id: "div1", name: "1次式で割る", b: 36,
      make({ d1: { d, Q, R } }) {
        const B = [d, 1], A = add(mul(B, Q), [R]), dv = longDiv(A, B);
        return {
          question: `整式 $${P(A)}$ を $${lin(d)}$ で割ったときの商と余りを求めよ。`,
          answer: `商 $${P(dv.Q)}$、余り $${P(dv.R)}$`,
          steps: [
            ...dv.rows.map((rw, i) => ({
              text: `${i === 0 ? "最高次の項から順に消していく。" : ""}$${P(rw.cur)}$ の最高次の項を消すように、商に $${tTex(rw.t)}$ を立てて $${tTex(rw.t)}${pl(d)}$ を引くと`,
              math: `(${P(rw.cur)}) - (${P(mul(rw.t, B))}) = ${P(rw.next)}`,
            })),
            { text: `余りの次数が割る式 $${lin(d)}$ の次数より小さくなったので終わり。商と余りは`, math: `\\text{商 } ⟦${P(dv.Q)}⟧,\\quad \\text{余り } ⟦${P(dv.R)}⟧` },
          ],
          check: { type: "polyDiv", A: P(A), B: lin(d), Q: P(dv.Q), R: P(dv.R) },
        };
      },
    },
    {
      id: "div2", name: "2次式で割る", b: 40,
      make({ d2: { B, Q, R } }) {
        const A = add(mul(B, Q), R), dv = longDiv(A, B);
        return {
          question: `整式 $${P(A)}$ を $${P(B)}$ で割ったときの商と余りを求めよ。`,
          answer: `商 $${P(dv.Q)}$、余り $${P(dv.R)}$`,
          steps: [
            ...dv.rows.map((rw, i) => ({
              text: `${i === 0 ? "最高次の項から順に消していく。" : ""}商に $${tTex(rw.t)}$ を立てて $${tTex(rw.t)}(${P(B)})$ を引くと`,
              math: `(${P(rw.cur)}) - (${P(mul(rw.t, B))}) = ${P(rw.next)}`,
            })),
            { text: "余りが1次以下（割る式の次数 2 より小さい）になったので終わり。商と余りは", math: `\\text{商 } ⟦${P(dv.Q)}⟧,\\quad \\text{余り } ⟦${P(dv.R)}⟧` },
          ],
          check: { type: "polyDiv", A: P(A), B: P(B), Q: P(dv.Q), R: P(dv.R) },
        };
      },
    },
    {
      id: "find-div", name: "割る式を求める", b: 44,
      make({ fb: { B, s, R } }) {
        const Qp = [s, 1], A = add(mul(B, Qp), [R]), AR = add(A, [R], -1), dv = longDiv(AR, Qp);
        return {
          question: `整式 $${P(A)}$ をある整式 $B$ で割ると、商が $${lin(s)}$、余りが $${R}$ であった。$B$ を求めよ。`,
          answer: `$B = ${P(B)}$`,
          steps: [
            { text: "割られる式 ＝ 割る式 × 商 ＋ 余り なので", math: `${P(A)} = B${pl(s)} ${R > 0 ? "+" : "-"} ${Math.abs(R)}` },
            { text: "余りを移項すると", math: `B${pl(s)} = ⟦${P(AR)}⟧` },
            { text: `よって $B$ は、この式を $${lin(s)}$ で割った商。割り算をすると（割り切れる）`, math: `B = ⟦${P(dv.Q)}⟧` },
          ],
          check: { type: "polyDivisor", A: P(A), Q: lin(s), R: `${R}`, B: P(dv.Q) },
        };
      },
    },
    {
      id: "reduce", name: "分数式の約分", b: 47,
      make({ rd: { a, b, c } }) {
        const N = [a * b, a + b, 1], D = [a * c, a + c, 1], E = `\\frac{${P(N)}}{${P(D)}}`, ans = `\\frac{${lin(b)}}{${lin(c)}}`;
        return {
          question: `分数式 $\\displaystyle ${E}$ を約分せよ。`,
          answer: `$\\displaystyle ${ans}$`,
          steps: [
            { text: "分子と分母をそれぞれ因数分解すると", math: `${E} = \\frac{${pl(a)}${pl(b)}}{${pl(a)}${pl(c)}}` },
            { text: `共通な因数 $${lin(a)}$ で分子と分母を割って`, math: `= ⟦${ans}⟧` },
          ],
          mistake: {
            claim: "分子と分母の $x^2$ を消したもの",
            wrong: `$\\displaystyle \\frac{${P([a * b, a + b])}}{${P([a * c, a + c])}}$`,
            point: `約分できるのは、分子と分母に共通な「因数」（掛け算の形の一部）だけ。$x^2$ は足し算の項なので消せない。因数分解してから共通な因数 $${lin(a)}$ で割る。`,
          },
          check: { type: "fracEq", expr: E, num: lin(b), den: lin(c), want: ans },
        };
      },
    },
    {
      id: "muldiv", name: "分数式の除法", b: 51,
      make({ md: { a, b, c, d, e } }) {
        const F1 = `\\frac{${P(mul([a, 1], [b, 1]))}}{${P(mul([c, 1], [d, 1]))}}`, F2 = `\\frac{${P(mul([a, 1], [e, 1]))}}{${lin(c)}}`;
        const E = `${F1} \\div ${F2}`, num = lin(b), den = `${pl(d)}${pl(e)}`, ans = `\\frac{${num}}{${den}}`;
        return {
          question: `次の計算をせよ。$\\displaystyle ${E}$`,
          answer: `$\\displaystyle ${ans}$`,
          steps: [
            { text: "割り算は、割る式の分子と分母を入れかえた式を掛ける。因数分解しておくと", math: `${E} = \\frac{${pl(a)}${pl(b)}}{${pl(c)}${pl(d)}} \\times \\frac{${lin(c)}}{${pl(a)}${pl(e)}}` },
            { text: `共通な因数 $${lin(a)}$、$${lin(c)}$ で約分して`, math: `= ⟦${ans}⟧` },
          ],
          check: { type: "fracEq", expr: E, num, den, want: ans },
        };
      },
    },
    {
      id: "addfrac", name: "分数式の加法", b: 55,
      make({ ad: { a, b, p, q } }) {
        const E = `\\frac{${a}}{${lin(p)}} ${b > 0 ? "+" : "-"} \\frac{${Math.abs(b)}}{${lin(q)}}`;
        const num = P([a * q + b * p, a + b]), den = `${pl(p)}${pl(q)}`, ans = `\\frac{${num}}{${den}}`;
        return {
          question: `次の計算をせよ。$\\displaystyle ${E}$`,
          answer: `$\\displaystyle ${ans}$`,
          steps: [
            { text: `分母を $${den}$ にそろえる（通分する）と`, math: `${E} = \\frac{${a}${pl(q)}}{${den}} ${b > 0 ? "+" : "-"} \\frac{${Math.abs(b)}${pl(p)}}{${den}}` },
            { text: "分子を計算して", math: `= \\frac{${P([a * q, a])} ${b > 0 ? "+" : "-"} (${P([Math.abs(b) * p, Math.abs(b)])})}{${den}} = ⟦${ans}⟧` },
          ],
          mistake: {
            claim: "分子どうし・分母どうしをそのまま足したもの",
            wrong: `$\\displaystyle \\frac{${a + b}}{${P([p + q, 2])}}$`,
            point: "分数式の足し算は、分数と同じように分母をそろえて（通分して）から分子を足す。",
          },
          check: { type: "fracEq", expr: E, num, den, want: ans },
        };
      },
    },
    {
      id: "complex", name: "繁分数式", b: 58,
      make({ cf: { a, f } }) {
        if (f === "A") {
          const E = `\\frac{\\frac{x}{${a}} - \\frac{${a}}{x}}{\\frac{1}{${a}} + \\frac{1}{x}}`;
          return {
            question: `次の式を簡単にせよ。$\\displaystyle ${E}$`,
            answer: `$x - ${a}$`,
            steps: [
              { text: `分子と分母に $${a}x$ を掛けて、分数をなくすと`, math: `${E} = \\frac{x^2 - ${a * a}}{x + ${a}}` },
              { text: "分子を因数分解して約分すると", math: `= \\frac{(x + ${a})(x - ${a})}{x + ${a}} = ⟦x - ${a}⟧` },
            ],
            check: { type: "fracEq", expr: E, num: `x - ${a}`, den: "1", want: `x - ${a}` },
          };
        }
        const E = `\\frac{1 - \\frac{${a * a}}{x^2}}{1 - \\frac{${a}}{x}}`, ans = `\\frac{x + ${a}}{x}`;
        return {
          question: `次の式を簡単にせよ。$\\displaystyle ${E}$`,
          answer: `$\\displaystyle ${ans}$`,
          steps: [
            { text: "分子と分母に $x^2$ を掛けて、分数をなくすと", math: `${E} = \\frac{x^2 - ${a * a}}{x^2 - ${a}x}` },
            { text: "分子と分母を因数分解して約分すると", math: `= \\frac{(x + ${a})(x - ${a})}{x(x - ${a})} = ⟦${ans}⟧` },
          ],
          check: { type: "fracEq", expr: E, num: `x + ${a}`, den: "x", want: ans },
        };
      },
    },
    {
      id: "telescope", name: "部分分数に分けて和を求める", b: 61,
      make({ tl: { n, d } }) {
        const f = (k) => (k === 0 ? "x" : `(x + ${k * d})`), g = (k) => (k === 0 ? "x" : `x + ${k * d}`);
        const E = Array.from({ length: n }, (_, k) => `\\frac{1}{${f(k)}${f(k + 1)}}`).join(" + ");
        const ans = `\\frac{${n}}{x(x + ${n * d})}`, pre = d === 1 ? "" : `\\frac{1}{${d}}`;
        const br = (k) => `\\left(\\frac{1}{${g(k)}} - \\frac{1}{${g(k + 1)}}\\right)`;
        const diffs = (n <= 3 ? [0, 1, 2].map(br) : [br(0), br(1), "\\cdots", br(n - 1)]).join(" + ");
        return {
          question: `次の計算をせよ。$\\displaystyle ${E}$`,
          answer: `$\\displaystyle ${ans}$`,
          steps: [
            { text: "それぞれの項は、2つの分数の差に分けられる。", math: `\\frac{1}{x(x + ${d})} = ${pre}\\left(\\frac{1}{x} - \\frac{1}{x + ${d}}\\right)` },
            { text: "ほかの項も同じように分けて足すと", math: `${E} = ${pre}\\left\\{${diffs}\\right\\}` },
            { text: "となり合う項が打ち消し合って、最初と最後だけが残る。", math: `= ${pre}\\left(\\frac{1}{x} - \\frac{1}{x + ${n * d}}\\right) = ${pre}${d === 1 ? "" : " \\cdot "}\\frac{${n * d}}{x(x + ${n * d})} = ⟦${ans}⟧` },
          ],
          why: {
            question: `$\\frac{1}{x(x + ${d})} = ${pre}\\left(\\frac{1}{x} - \\frac{1}{x + ${d}}\\right)$ が成り立つ理由を説明せよ。`,
            answer: `右辺のかっこの中を通分すると $\\frac{1}{x} - \\frac{1}{x + ${d}} = \\frac{(x + ${d}) - x}{x(x + ${d})} = \\frac{${d}}{x(x + ${d})}$ となる。${d === 1 ? "これは左辺と等しい。" : `これに $\\frac{1}{${d}}$ を掛けると $\\frac{1}{x(x + ${d})}$ となり、左辺と等しい。`}`,
            rubric: [
              { pts: 4, text: "右辺のかっこの中を通分している" },
              { pts: 3, text: `分子が ${d} になることを示している` },
              { pts: 3, text: "左辺と等しくなることを結論づけている" },
            ],
          },
          check: { type: "fracEq", expr: E, num: `${n}`, den: `x(x + ${n * d})`, want: ans },
        };
      },
    },
    {
      id: "div-proof", name: "割り切れることの証明", b: 66,
      make({ pf }) {
        if (pf.v === "diff") return {
          kind: "proof",
          question: "$n$ を 2 以上の自然数、$a$ を定数とする。整式 $x^n - a^n$ は $x - a$ で割り切れることを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$Q = x^{n-1} + x^{n-2}a + x^{n-3}a^2 + \\cdots + xa^{n-2} + a^{n-1}$ とおく。$Q$ に $x$ を掛けたものと $a$ を掛けたものは", math: "xQ = x^n + x^{n-1}a + \\cdots + x a^{n-1},\\quad aQ = ⟦x^{n-1}a + \\cdots + xa^{n-1} + a^n⟧" },
            { text: "辺々引くと、$x^n$ と $a^n$ 以外の項は打ち消し合うので", math: "(x - a)Q = xQ - aQ = x^n - a^n" },
            { text: "$Q$ は整式なので、$x^n - a^n$ は $x - a$ で割り切れる（商は $Q$）。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "商となる整式 Q を具体的に示している" },
            { pts: 4, text: "xQ と aQ を書き、項が打ち消し合うことを示している" },
            { pts: 3, text: "(x − a)Q = xⁿ − aⁿ から割り切れることを結論づけている" },
          ],
          check: { type: "powDivProof", v: "diff" },
        };
        return {
          kind: "proof",
          question: "$n$ を奇数、$a$ を定数とする。整式 $x^n + a^n$ は $x + a$ で割り切れることを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$x^n - b^n$ が $x - b$ で割り切れること（$x^n - b^n = (x - b)(x^{n-1} + x^{n-2}b + \\cdots + b^{n-1})$）を使う。$b = -a$ とすると", math: "x^n - (-a)^n = \\{x - (-a)\\}\\left\\{x^{n-1} + x^{n-2}(-a) + \\cdots + (-a)^{n-1}\\right\\}" },
            { text: "$n$ は奇数なので $(-a)^n = ⟦-a^n⟧$。よって左辺は", math: "x^n - (-a)^n = x^n + a^n" },
            { text: "右辺は $(x + a)$ と整式の積なので、$x^n + a^n$ は $x + a$ で割り切れる。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "xⁿ − bⁿ = (x − b)(…) の形の因数分解を使っている" },
            { pts: 4, text: "b = −a とし、n が奇数なので (−a)ⁿ = −aⁿ であることを使っている" },
            { pts: 3, text: "x + a と整式の積になることから結論づけている" },
          ],
          check: { type: "powDivProof", v: "odd" },
        };
      },
    },
  ],
};

// 空欄の答え（3文字以上）が問題文や本文のほかの場所に見えるときは、空欄にしない
for (const it of divTheme.items) {
  const make = it.make;
  it.make = (ctx) => {
    const p = make(ctx);
    const unq = (s) => s && s.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && p.question.includes(x) ? x : whole));
    return { ...p, steps: safeBlanks(p.steps.map((s) => ({ ...s, text: unq(s.text), ...(s.math ? { math: unq(s.math) } : {}) }))) };
  };
}

export default [divTheme];
