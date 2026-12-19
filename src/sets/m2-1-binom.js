// 数学Ⅱ いろいろな式（m2-1）大問テーマ：3次式の展開・因数分解と二項定理
// 3乗の展開、3乗の形への因数分解、パスカルの三角形による展開、展開式の係数・定数項、
// (a + b + c)^n の係数、二項係数の和、二項定理を使った余り、二項係数の性質の証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { terms } from "../lib/tex.js";
import { safeBlanks } from "./mA-2-perm.js";

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const np = (n) => (n < 0 ? `(${n})` : `${n}`); // 負の数はかっこに入れる
const nCr = (n, r) => { let v = 1; for (let j = 1; j <= r; j++) v = (v * (n - r + j)) / j; return v; };
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const C = (n, r) => `{}_{${n}}\\mathrm{C}_{${r}}`;
const xp = (v, e) => (e === 0 ? "" : e === 1 ? v : `${v}^{${e}}`); // x、x^{2}（0 乗は空）
const kv = (k, v) => (k === 1 ? v : k === -1 ? `-${v}` : `${k}${v}`); // 2x、x、-3y
const pv = (k, v) => (k === 1 ? v : `(${kv(k, v)})`); // かっこ付き：x、(2x)、(-3y)
const pw = (base, e) => (e === 1 ? base : `${base}^{${e}}`);
const sgn = (s) => (s > 0 ? "+" : "-");

const binomTheme = {
  id: "m2-1-set-binom",
  unitId: "m2-1",
  name: "3次式の展開・因数分解と二項定理",
  description: "3乗の展開と因数分解、パスカルの三角形、二項定理による展開式の係数・定数項、(a + b + c)^n の係数、二項係数の和、二項定理を使った余り、二項係数の性質の証明まで",
  build(r) {
    let ce;
    do ce = { a: r.int(1, 3), b: r.int(1, 5), s: r.pick([1, -1]) }; while ((ce.a === 1 && ce.b === 1) || gcd(ce.a, ce.b) !== 1);
    let cf;
    do cf = { a: r.int(1, 3), b: r.int(1, 3), s: r.pick([1, -1]) }; while ((cf.a === 1 && cf.b === 1) || gcd(cf.a, cf.b) !== 1);
    const pn = r.int(4, 6), pa = { n: pn, k: pn === 4 ? r.pick([1, 2, 3, -1, -2, -3]) : r.pick([1, 2, -1, -2]) };
    let co;
    do { const n = r.int(5, 7); co = { a: r.int(1, 3), b: r.pick([1, 2, 3, -1, -2, -3]), n, q: r.int(1, n - 1) }; } while (Math.abs(co.a) === 1 && Math.abs(co.b) === 1);
    const [al, be] = r.pick([[1, 1], [2, 1], [1, 2]]);
    const ct = { al, be, n: al === be ? r.pick([4, 6, 8]) : r.pick([3, 6, 9]), c: r.pick([2, 3, -1, -2, -3]) };
    let mu;
    do { const n = r.int(5, 7), q = r.int(1, 3), rr = r.int(1, Math.min(3, n - q - 1)); mu = { n, b: r.pick([1, 2, -1, -2]), c: r.pick([1, 2, 3, -1, -2]), p: n - q - rr, q, r: rr }; }
    while (Math.abs(mu.b) === 1 && Math.abs(mu.c) === 1);
    const sm = { n: r.int(4, 7), m: r.pick([2, 3, -2, -3]) };
    let md;
    do md = { k: r.int(1, 9), e: r.pick([1, -1]), n: r.int(11, 49) }; while ((md.k * md.n) % 10 === 0);
    const pf = { v: r.pick(["ksum", "square"]) };
    return { ce, cf, pa, co, ct, mu, sm, md, pf };
  },
  proofContexts: (ctx) => ["ksum", "square"].map((v) => ({ ...ctx, pf: { v } })),
  intro: () => "次の問いに答えよ。",
  items: [
    {
      id: "cube-expand", name: "3乗の展開", b: 36,
      make({ ce: { a, b, s } }) {
        const A = kv(a, "x"), PA = pv(a, "x"), E = `(${A} ${sgn(s)} ${b})^3`;
        const ans = terms([[a ** 3, "x^3"], [3 * a * a * s * b, "x^2"], [3 * a * b * b, "x"], [s * b ** 3, ""]]);
        const t1 = `${PA}^3`, t2 = `3 \\cdot ${PA}^2 \\cdot ${b}`, t3 = `3 \\cdot ${A} \\cdot ${b}^2`, t4 = `${b}^3`;
        return {
          question: `$${E}$ を展開せよ。`,
          answer: `$${ans}$`,
          steps: [
            { text: "3乗の展開の公式を使う。", math: s > 0 ? "(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3" : "(a - b)^3 = a^3 - 3a^2b + 3ab^2 - b^3" },
            { text: `$a = ${A}$、$b = ${b}$ とすると`, math: `${E} = ${t1} ${sgn(s)} ${t2} + ${t3} ${sgn(s)} ${t4}` },
            { text: "計算すると", math: `${E} = ⟦${ans}⟧` },
          ],
          mistake: {
            claim: "3乗をそれぞれの項に分けて計算したもの",
            wrong: `$${terms([[a ** 3, "x^3"], [s * b ** 3, ""]])}$`,
            point: `$(a ${sgn(s)} b)^3$ は $a^3 ${sgn(s)} b^3$ ではない。$3a^2b$、$3ab^2$ の項を忘れないこと。`,
          },
          check: { type: "poly", kind: "expand", expr: E, want: ans },
        };
      },
    },
    {
      id: "cube-factor", name: "3乗の形への因数分解", b: 40,
      make({ cf: { a, b, s } }) {
        const E = terms([[a ** 3, "x^3"], [3 * a * a * s * b, "x^2y"], [3 * a * b * b, "xy^2"], [s * b ** 3, "y^3"]]);
        const A = kv(a, "x"), PA = pv(a, "x"), B = kv(s * b, "y"), PB = pv(s * b, "y"), ans = `(${A} ${sgn(s)} ${kv(b, "y")})^3`;
        return {
          question: `$${E}$ を因数分解せよ。`,
          answer: `$${ans}$`,
          steps: [
            { text: "最初の項と最後の項は、それぞれ3乗の形になっている。", math: `${kv(a ** 3, "x^3")} = ${PA}^3,\\quad ${kv(s * b ** 3, "y^3")} = ${PB}^3` },
            { text: `$(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$ で $a = ${A}$、$b = ${B}$ とすると、真ん中の2つの項は`, math: `3 \\cdot ${PA}^2 \\cdot ${PB} = ${kv(3 * a * a * s * b, "x^2y")},\\quad 3 \\cdot ${A} \\cdot ${PB}^2 = ${kv(3 * a * b * b, "xy^2")}` },
            { text: "どちらも問題の式の項と一致するので", math: `${E} = ⟦${ans}⟧` },
          ],
          check: { type: "cubeForm", expr: E, want: ans },
        };
      },
    },
    {
      id: "pascal", name: "パスカルの三角形で展開", b: 43,
      make({ pa: { n, k } }) {
        const rows = Array.from({ length: n + 1 }, (_, m) => Array.from({ length: m + 1 }, (_, j) => nCr(m, j)));
        const E = `(x ${sgn(k)} ${Math.abs(k)})^{${n}}`;
        const raw = rows[n].map((c, j) => {
          const xs = xp("x", n - j), ks = j === 0 ? "" : pw(np(k), j);
          const body = [c === 1 ? "" : `${c}`, xs].join("");
          return body && ks ? `${body} \\cdot ${ks}` : body || ks;
        }).join(" + ");
        const ans = terms(rows[n].map((c, j) => [c * k ** j, xp("x", n - j)]));
        return {
          question: `パスカルの三角形を利用して、$${E}$ を展開せよ。`,
          answer: `$${ans}$`,
          steps: [
            { text: "パスカルの三角形は、両端が 1 で、それ以外の数は左上と右上の数の和になっている。", math: `\\begin{array}{c} ${rows.slice(1).map((rw) => rw.join(" \\quad ")).join(" \\\\ ")} \\end{array}` },
            { text: `いちばん下の段の数 $${rows[n].join(",\\ ")}$ が、$(a + b)^{${n}}$ の展開式の係数になる。$a = x$、$b = ${k}$ として`, math: `${E} = ${raw}` },
            { text: "計算すると", math: `${E} = ⟦${ans}⟧` },
          ],
          check: { type: "poly", kind: "expand", expr: E, want: ans },
        };
      },
    },
    {
      id: "coef", name: "展開式の項の係数", b: 47,
      make({ co: { a, b, n, q } }) {
        const p = n - q, A = kv(a, "x"), E = `(${A} ${sgn(b)} ${kv(Math.abs(b), "y")})^{${n}}`;
        const c = nCr(n, q), val = c * a ** p * b ** q;
        const mon = `${xp("x", p)}${xp("y", q)}`;
        const parts = [`${c}`, ...(a === 1 ? [] : [pw(`${a}`, p)]), ...(b === 1 ? [] : [pw(np(b), q)])];
        return {
          question: `$${E}$ の展開式における $${mon}$ の項の係数を求めよ。`,
          answer: `$${val}$`,
          steps: [
            { text: "二項定理より、展開式の一般項は", math: `${C(n, "r")} ${pv(a, "x")}^{${n} - r} ${pv(b, "y")}^{r}` },
            { text: `$${mon}$ の項は $r = ${q}$ のときで`, math: `${C(n, q)} ${pv(a, "x")}^{${p}} ${pv(b, "y")}^{${q}} = ${parts.join(" \\cdot ")} \\, ${mon}` },
            { text: "よって、係数は", math: `${parts.join(" \\cdot ")} = ${c} \\cdot ${np(a ** p * b ** q)} = ⟦${val}⟧` },
          ],
          mistake: {
            claim: `二項係数 $${C(n, q)}$ だけを係数としたもの`,
            wrong: `$${c}$`,
            point: `$${pv(a, "x")}^{${p}} ${pv(b, "y")}^{${q}}$ の中の ${[a !== 1 ? `$${a}$` : "", b !== 1 ? `$${b}$` : ""].filter(Boolean).join(" や ")} も累乗して掛ける。係数は $${val}$。`,
          },
          check: { type: "binomCoef", expr: E, mono: { x: p, y: q }, want: val },
        };
      },
    },
    {
      id: "const", name: "展開式の定数項", b: 52,
      make({ ct: { al, be, n, c } }) {
        const X = xp("x", al), F = `\\frac{${Math.abs(c)}}{${xp("x", be)}}`, E = `\\left(${X} ${sgn(c)} ${F}\\right)^{${n}}`;
        const r = (al * n) / (al + be), val = nCr(n, r) * c ** r;
        const Fs = `${c < 0 ? "-" : ""}${F}`;
        return {
          question: `$${E}$ の展開式における定数項を求めよ。`,
          answer: `$${val}$`,
          steps: [
            { text: "二項定理より、展開式の一般項は", math: `${C(n, "r")} ${al === 1 ? `x^{${n} - r}` : `(${X})^{${n} - r}`} \\left(${Fs}\\right)^{r} = ${C(n, "r")} \\cdot ${np(c)}^{r} \\cdot \\frac{x^{${al === 1 ? "" : al}${al === 1 ? `${n} - r` : `(${n} - r)`}}}{x^{${be === 1 ? "r" : `${be}r`}}}` },
            { text: `$x$ の指数は $${al === 1 ? `${n} - r` : `${al}(${n} - r)`} - ${be === 1 ? "r" : `${be}r`} = ${al * n} - ${al + be}r$ なので、定数項になるのは`, math: `${al * n} - ${al + be}r = 0 \\quad \\text{より} \\quad r = ⟦${r}⟧` },
            { text: "よって、定数項は", math: `${C(n, r)} \\cdot ${np(c)}^{${r}} = ${nCr(n, r)} \\cdot ${np(c ** r)} = ⟦${val}⟧` },
          ],
          check: { type: "binomConst", al, be, n, c, want: val },
        };
      },
    },
    {
      id: "multinom", name: "(a + b + c)^n の展開式の係数", b: 56,
      make({ mu: { n, b, c, p, q, r } }) {
        const E = `(x ${sgn(b)} ${kv(Math.abs(b), "y")} ${sgn(c)} ${kv(Math.abs(c), "z")})^{${n}}`;
        const mon = `${xp("x", p)}${xp("y", q)}${xp("z", r)}`, M = fact(n) / (fact(p) * fact(q) * fact(r)), k = b ** q * c ** r, val = M * k;
        return {
          question: `$${E}$ の展開式における $${mon}$ の項の係数を求めよ。`,
          answer: `$${val}$`,
          steps: [
            { text: `展開式の $${mon}$ の項は、$${n}$ 個の因数のうち $${p}$ 個から $x$、$${q}$ 個から $${kv(b, "y")}$、$${r}$ 個から $${kv(c, "z")}$ を選んで掛けたもの。その選び方は`, math: `\\frac{${n}!}{${p}!\\,${q}!\\,${r}!} = ⟦${M}⟧ \\text{ 通り}` },
            { text: "1通りの選び方でできる項は", math: `${xp("x", p)} \\cdot ${pw(pv(b, "y"), q)} \\cdot ${pw(pv(c, "z"), r)} = ${kv(k, mon)}` },
            { text: "これが選び方の数だけあるので、係数は", math: `${M} \\times ${np(k)} = ⟦${val}⟧` },
          ],
          check: { type: "multiCoef", expr: E, mono: { x: p, y: q, z: r }, want: val },
        };
      },
    },
    {
      id: "binom-sum", name: "二項係数を含む和", b: 59,
      make({ sm: { n, m } }) {
        const S = `${C(n, 0)} + ${C(n, 1)} \\cdot ${np(m)} + ${C(n, 2)} \\cdot ${np(m)}^2 + \\cdots + ${C(n, n)} \\cdot ${np(m)}^{${n}}`;
        const val = (1 + m) ** n;
        return {
          question: `次の和を求めよ。$${S}$`,
          answer: `$${val}$`,
          steps: [
            { text: "二項定理より、どんな $x$ についても", math: `(1 + x)^{${n}} = ${C(n, 0)} + ${C(n, 1)} x + ${C(n, 2)} x^2 + \\cdots + ${C(n, n)} x^{${n}}` },
            { text: `$x = ${m}$ を代入すると、右辺は求める和になる。左辺を計算して`, math: `(1 ${sgn(m)} ${Math.abs(m)})^{${n}} = ${np(1 + m)}^{${n}} = ⟦${val}⟧` },
          ],
          why: {
            question: `この和が $(1 ${sgn(m)} ${Math.abs(m)})^{${n}}$ に等しくなる理由を説明せよ。`,
            answer: `二項定理 $(1 + x)^{${n}} = ${C(n, 0)} + ${C(n, 1)} x + \\cdots + ${C(n, n)} x^{${n}}$ は、$x$ がどんな数でも成り立つ等式（恒等式）である。両辺に $x = ${m}$ を代入すると、右辺は問題の和になり、左辺は $(1 ${sgn(m)} ${Math.abs(m)})^{${n}}$ になる。よって、和は $(1 ${sgn(m)} ${Math.abs(m)})^{${n}}$ に等しい。`,
            rubric: [
              { pts: 3, text: "(1 + x)^n の二項定理の式を書いている" },
              { pts: 3, text: "その式が x の値によらず成り立つことを述べている" },
              { pts: 4, text: `x = ${m} を代入すると右辺が問題の和になることを述べている` },
            ],
          },
          check: { type: "binomSum", n, m, want: val },
        };
      },
    },
    {
      id: "mod", name: "二項定理を使った余り", b: 62,
      make({ md: { k, e, n } }) {
        const t = 10 * k, a = t + e, V = e ** n + n * t * e ** (n - 1), rem = ((V % 100) + 100) % 100, q = (V - rem) / 100;
        const ex = e > 0
          ? `1 + ${C(n, 1)} \\cdot ${t} + ${C(n, 2)} \\cdot ${t}^2 + \\cdots + ${t}^{${n}}`
          : `(-1)^{${n}} + ${C(n, 1)} (-1)^{${n - 1}} \\cdot ${t} + ${C(n, 2)} (-1)^{${n - 2}} \\cdot ${t}^2 + \\cdots + ${t}^{${n}}`;
        const first = `${e ** n}`, second = `${e ** (n - 1) > 0 ? "+" : "-"} ${n} \\cdot ${t}`;
        const wrongRem = ((e ** n) % 100 + 100) % 100;
        return {
          question: `$${a}^{${n}}$ を $100$ で割った余りを求めよ。`,
          answer: `$${rem}$`,
          steps: [
            { text: `$${a} = ${e > 0 ? `1 + ${t}` : `-1 + ${t}`}$ と考えて、二項定理で展開すると`, math: `${a}^{${n}} = (${e} + ${t})^{${n}} = ${ex}` },
            { text: `第3項以降は $${t}^2 = ${t * t}$ を因数にもつので、$100$ の倍数である。よって、$100$ で割った余りは、最初の2項の和を $100$ で割った余りに等しい。`, math: `${first} ${second} = ⟦${V}⟧` },
            { text: `$${V}$ を $100$ で割ると`, math: `${V} = 100 \\times ${np(q)} + ${rem}` },
            { text: "よって、余りは", math: `⟦${rem}⟧` },
          ],
          mistake: {
            claim: "第2項も 100 の倍数として捨て、最初の項だけで考えたもの",
            wrong: `$${wrongRem}$`,
            point: `第2項 $${C(n, 1)} \\cdot ${t}${e < 0 ? ` \\cdot (-1)^{${n - 1}}` : ""}$ は $${t}$ が1回しか掛かっていないので、$100$ の倍数とは限らない。$100$ の倍数になるのは $${t}^2$ を因数にもつ第3項以降。`,
          },
          check: { type: "powMod", a, n, m: 100, want: rem },
        };
      },
    },
    {
      id: "binom-proof", name: "二項係数の性質の証明", b: 66,
      make({ pf }) {
        if (pf.v === "ksum") return {
          kind: "proof",
          question: "$n$ を自然数とする。次の等式を証明せよ。$1 \\cdot {}_n\\mathrm{C}_1 + 2 \\cdot {}_n\\mathrm{C}_2 + 3 \\cdot {}_n\\mathrm{C}_3 + \\cdots + n \\cdot {}_n\\mathrm{C}_n = n \\cdot 2^{n-1}$",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$1 \\leqq k \\leqq n$ のとき", math: "k \\cdot {}_n\\mathrm{C}_k = k \\cdot \\frac{n!}{k!\\,(n-k)!} = n \\cdot \\frac{(n-1)!}{(k-1)!\\,(n-k)!} = n \\cdot ⟦{}_{n-1}\\mathrm{C}_{k-1}⟧" },
            { text: "よって、左辺は", math: "n\\left({}_{n-1}\\mathrm{C}_0 + {}_{n-1}\\mathrm{C}_1 + \\cdots + {}_{n-1}\\mathrm{C}_{n-1}\\right)" },
            { text: "二項定理 $(1 + x)^{n-1} = {}_{n-1}\\mathrm{C}_0 + {}_{n-1}\\mathrm{C}_1 x + \\cdots + {}_{n-1}\\mathrm{C}_{n-1} x^{n-1}$ に $x = 1$ を代入すると、かっこの中の和は", math: "{}_{n-1}\\mathrm{C}_0 + {}_{n-1}\\mathrm{C}_1 + \\cdots + {}_{n-1}\\mathrm{C}_{n-1} = ⟦(1 + 1)^{n-1}⟧" },
            { text: "したがって、左辺は $n \\cdot 2^{n-1}$ に等しい。（証明終）" },
          ],
          rubric: [
            { pts: 4, text: "k·ₙCₖ = n·ₙ₋₁Cₖ₋₁ を示している" },
            { pts: 3, text: "左辺を n·（ₙ₋₁C の和）に書きかえている" },
            { pts: 3, text: "二項定理に x = 1 を代入して和が 2^(n−1) であることを示している" },
          ],
          check: { type: "binomProof", v: "ksum" },
        };
        return {
          kind: "proof",
          question: "$n$ を自然数とする。次の等式を証明せよ。$\\left({}_n\\mathrm{C}_0\\right)^2 + \\left({}_n\\mathrm{C}_1\\right)^2 + \\cdots + \\left({}_n\\mathrm{C}_n\\right)^2 = {}_{2n}\\mathrm{C}_n$",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "等式 $(1 + x)^n (1 + x)^n = (1 + x)^{2n}$ の両辺で、$x^n$ の係数を比べる。右辺の $x^n$ の係数は、二項定理より", math: "{}_{2n}\\mathrm{C}_n" },
            { text: "左辺は $(1 + x)^n = {}_n\\mathrm{C}_0 + {}_n\\mathrm{C}_1 x + \\cdots + {}_n\\mathrm{C}_n x^n$ を2つ掛けたもの。$x^n$ の項は、一方から $x^k$ の項、他方から $x^{n-k}$ の項を選んで掛けたものなので、その係数は", math: "{}_n\\mathrm{C}_0 \\cdot {}_n\\mathrm{C}_n + {}_n\\mathrm{C}_1 \\cdot ⟦{}_n\\mathrm{C}_{n-1}⟧ + \\cdots + {}_n\\mathrm{C}_n \\cdot {}_n\\mathrm{C}_0" },
            { text: "${}_n\\mathrm{C}_{n-k} = {}_n\\mathrm{C}_k$ なので、これは", math: "\\left({}_n\\mathrm{C}_0\\right)^2 + \\left({}_n\\mathrm{C}_1\\right)^2 + \\cdots + \\left({}_n\\mathrm{C}_n\\right)^2" },
            { text: "両辺の $x^n$ の係数は等しいので、等式が成り立つ。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "(1 + x)^n (1 + x)^n = (1 + x)^{2n} の x^n の係数を比べる方針を立てている" },
            { pts: 4, text: "左辺の x^n の係数を ₙCₖ·ₙCₙ₋ₖ の和で表している" },
            { pts: 3, text: "ₙCₙ₋ₖ = ₙCₖ を使って結論を導いている" },
          ],
          check: { type: "binomProof", v: "square" },
        };
      },
    },
  ],
};

// 空欄の答え（3文字以上）が問題文や本文のほかの場所に見えるときは、空欄にしない
for (const it of binomTheme.items) {
  const make = it.make;
  it.make = (ctx) => {
    const p = make(ctx);
    const unq = (s) => s && s.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && p.question.includes(x) ? x : whole));
    return { ...p, steps: safeBlanks(p.steps.map((s) => ({ ...s, text: unq(s.text), ...(s.math ? { math: unq(s.math) } : {}) }))) };
  };
}

export default [binomTheme];
