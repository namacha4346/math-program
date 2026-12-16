// 数学A 数学と人間の活動（mA-3）大問テーマ：約数と倍数
// 約数の個数・総和、最大公約数・最小公倍数、タイル・カードの文章題、条件つきの約数の個数、
// 最大公約数と最小公倍数から2数を求める、n! に含まれる素因数の個数、約数の個数が k 個の最小の数、証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { safeBlanks } from "./mA-2-perm.js";

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
// 素因数分解 [[素数, 指数], ...]
function fac(n) {
  const f = [];
  for (let p = 2; p * p <= n; p++) {
    let e = 0;
    while (n % p === 0) { n /= p; e++; }
    if (e) f.push([p, e]);
  }
  if (n > 1) f.push([n, 1]);
  return f;
}
const pw = (p, e) => (e === 1 ? `${p}` : `${p}^{${e}}`);
const ftex = (n) => fac(n).map(([p, e]) => pw(p, e)).join(" \\cdot ");
const nDiv = (n) => fac(n).reduce((s, [, e]) => s * (e + 1), 1);
const isPrime = (n) => n > 1 && fac(n).length === 1 && fac(n)[0][1] === 1;
// 「n = 2^3 · 3」の式。素数そのものなら等式にしない
const eqFac = (n) => (isPrime(n) ? `${n}` : `${n} = ${ftex(n)}`);
const LET = ["i", "j", "k"];

// k を 2 以上の整数の積に分ける（大きい順）
function parts(k, max = k) {
  if (k === 1) return [[]];
  const out = [];
  for (let f = Math.min(k, max); f >= 2; f--) if (k % f === 0) for (const rest of parts(k / f, f)) out.push([f, ...rest]);
  return out;
}
const PRIMES = [2, 3, 5, 7, 11, 13];

const divTheme = {
  id: "mA-3-set-divisor",
  unitId: "mA-3",
  name: "約数と倍数",
  description: "約数の個数・総和、最大公約数・最小公倍数、タイル・カードの文章題、倍数である約数の個数、最大公約数と最小公倍数から2数を求める、n! に含まれる素因数の個数、約数の個数が決まった最小の数、証明まで",
  build(r) {
    // 約数の個数：2〜3種類の素因数
    let cnt;
    do {
      const k = r.pick([2, 3, 3]);
      const ps = [...PRIMES.slice(0, 5)].sort(() => r.next() - 0.5).slice(0, k).sort((a, b) => a - b);
      cnt = ps.reduce((s, p) => s * p ** r.int(1, 4), 1);
    } while (cnt < 60 || cnt > 30000 || fac(cnt).every(([, e]) => e === 1));
    // 約数の総和：2種類の素因数
    let sm;
    do {
      const [p, q] = [...PRIMES.slice(0, 4)].sort(() => r.next() - 0.5).slice(0, 2).sort((a, b) => a - b);
      sm = p ** r.int(1, 4) * q ** r.int(1, 3);
    } while (sm < 24 || sm > 3000);
    // 最大公約数・最小公倍数
    let gl;
    do {
      const G = r.int(2, 30), x = r.int(2, 15), y = r.int(2, 15);
      gl = { a: G * Math.min(x, y), b: G * Math.max(x, y), G, x, y };
    } while (gl.x === gl.y || gcd(gl.x, gl.y) !== 1 || gl.a < 24 || gl.b > 999 || fac(gl.G).length + fac(gl.x).length + fac(gl.y).length < 3);
    // タイル（最大公約数）・カード（最小公倍数）
    let tile;
    if (r.next() < 0.5) {
      let G, x, y;
      do { G = r.int(6, 30); x = r.int(2, 9); y = r.int(2, 9); } while (x === y || gcd(x, y) !== 1 || G * Math.max(x, y) > 240);
      tile = { v: "gcd", h: G * Math.min(x, y), w: G * Math.max(x, y) };
    } else {
      let h, w;
      do { h = r.int(4, 30); w = r.int(4, 30); } while (h >= w || w % h === 0 || gcd(h, w) === 1 || (h * w) / gcd(h, w) > 240);
      tile = { v: "lcm", h, w };
    }
    // 倍数である約数・奇数の約数
    let mc;
    do {
      const n = 2 ** r.int(1, 4) * 3 ** r.int(1, 3) * 5 ** r.int(1, 2);
      const m = r.pick([0, 6, 10, 12, 15, 18, 20, 30, 45]);
      mc = { n, m };
    } while (mc.m && (mc.n % mc.m !== 0 || mc.n / mc.m < 4));
    // 最大公約数と最小公倍数から2数を求める
    const K = r.pick([6, 10, 12, 14, 15, 18, 20, 21, 24, 28, 30, 36, 40, 42, 45, 60]);
    const gp = { G: r.int(2, 15), K };
    // n! に含まれる素因数の個数（5 は末尾の 0 の個数）
    const p = r.pick([2, 3, 5, 5, 7]);
    const fz = { p, n: p === 2 ? r.int(20, 63) : p === 3 ? r.int(30, 150) : p === 5 ? r.int(30, 250) : r.int(50, 250) };
    const mk = r.pick([6, 8, 10, 12, 14, 15, 16, 18, 20]);
    const pf = { v: r.pick(["odd", "gl"]) };
    return { cnt, sm, gl, tile, mc, gp, fz, mk, pf };
  },
  proofContexts: (ctx) => ["odd", "gl"].map((v) => ({ ...ctx, pf: { v } })),
  intro: () => "次の問いに答えよ。",
  items: [
    {
      id: "count", name: "約数の個数", b: 37,
      make({ cnt: n }) {
        const f = fac(n), c = nDiv(n), naive = f.reduce((s, [, e]) => s * e, 1);
        const form = f.map(([p], i) => `${p}^{${LET[i]}}`).join(" \\cdot ");
        const range = f.map(([, e], i) => `$${LET[i]}$ は $0$ から $${e}$ の ${e + 1} 通り`).join("、");
        return {
          question: `$${n}$ の正の約数の個数を求めよ。`,
          answer: `$${c}$ 個`,
          steps: [
            { text: "素因数分解すると", math: `${n} = ⟦${ftex(n)}⟧` },
            { text: `約数は $${form}$ の形の数で、${range}ある。これらを掛け合わせて`, math: `${f.map(([, e]) => `(${e} + 1)`).join(" \\times ")} = ⟦${c}⟧` },
          ],
          mistake: {
            claim: "指数をそのまま掛け合わせたもの",
            wrong: `$${naive}$ 個`,
            point: `指数が $0$ のとき（その素数を含まない約数）も数える。それぞれの指数に $1$ を足してから掛けるので、$${c}$ 個。`,
          },
          check: { type: "divCount", n, count: c },
        };
      },
    },
    {
      id: "sum", name: "約数の総和", b: 41,
      make({ sm: n }) {
        const f = fac(n);
        const geo = ([p, e]) => Array.from({ length: e + 1 }, (_, i) => (i === 0 ? "1" : pw(p, i))).join(" + ");
        const sums = f.map(([p, e]) => (p ** (e + 1) - 1) / (p - 1)), s = sums[0] * sums[1];
        const [[p, a], [q, b]] = f;
        return {
          question: `$${n}$ の正の約数の総和を求めよ。`,
          answer: `$${s}$`,
          steps: [
            { text: "素因数分解すると", math: `${n} = ${ftex(n)}` },
            { text: "約数はすべて、次の積を展開したときの項として1回ずつ現れる。", math: f.map((t) => `(${geo(t)})`).join("") },
            { text: "それぞれのかっこを計算して", math: `${sums[0]} \\times ${sums[1]} = ⟦${s}⟧` },
          ],
          why: {
            useAnswerAsSteps: true,
            question: `$${n}$ の正の約数の総和が、$(${geo(f[0])})(${geo(f[1])})$ で求められる理由を説明せよ。`,
            answer: `$${n} = ${ftex(n)}$ の約数は、$${p}^{i} \\cdot ${q}^{j}$（$i$ は $0$ から $${a}$、$j$ は $0$ から $${b}$ の整数）の形の数で、どれも1回ずつ現れる。積を展開すると、1つ目のかっこから $${p}^{i}$、2つ目のかっこから $${q}^{j}$ を1つずつ選んで掛けた項が、$i$ と $j$ のすべての組について1回ずつ出てくる。これは約数をちょうど1回ずつ足したものなので、展開した式の値は約数の総和に等しい。`,
            rubric: [
              { pts: 3, text: "約数が素因数の累乗の積の形で表せることを述べている" },
              { pts: 4, text: "展開すると、各かっこから1つずつ選んだ積がすべての組について現れることを述べている" },
              { pts: 3, text: "それが約数を重複なく足したものになることを述べている" },
            ],
          },
          check: { type: "divSum", n, sum: s },
        };
      },
    },
    {
      id: "gcd-lcm", name: "最大公約数と最小公倍数", b: 44,
      make({ gl: { a, b, G } }) {
        const L = (a * b) / G;
        const gt = isPrime(G) ? `⟦${G}⟧` : `${ftex(G)} = ⟦${G}⟧`;
        return {
          question: `$${a}$ と $${b}$ の最大公約数と最小公倍数を求めよ。`,
          answer: `最大公約数 $${G}$、最小公倍数 $${L}$`,
          steps: [
            { text: "それぞれ素因数分解すると", math: `${eqFac(a)},\\quad ${eqFac(b)}` },
            { text: "最大公約数は、共通な素因数を、指数の小さいほうで掛け合わせたもの。", math: gt },
            { text: "最小公倍数は、どちらかに含まれる素因数を、指数の大きいほうで掛け合わせたもの。", math: `${ftex(L)} = ⟦${L}⟧` },
          ],
          mistake: {
            claim: "最小公倍数を、2つの数の積としたもの",
            wrong: `最小公倍数 $${a * b}$`,
            point: `2つの数の積 $${a} \\times ${b}$ は、共通な部分 $${G}$ を2回掛けている。最小公倍数は $${a} \\times ${b} \\div ${G} = ${L}$。`,
          },
          check: { type: "gcdLcm", a, b, G, L },
        };
      },
    },
    {
      id: "tile", name: "タイルとカードの文章題", b: 47,
      make({ tile: { v, h, w } }) {
        const G = gcd(h, w), L = (h * w) / G;
        if (v === "gcd") {
          const cnt = (h / G) * (w / G);
          return {
            question: `縦 ${h} cm、横 ${w} cm の長方形の板に、同じ大きさの正方形のタイルをすき間なくしきつめる。できるだけ大きいタイルを使うとき、タイルの1辺の長さと枚数を求めよ。`,
            answer: `1辺 ${G} cm、${cnt} 枚`,
            steps: [
              { text: `タイルの1辺は、${h} と ${w} の両方を割り切る数（公約数）。いちばん大きいのは最大公約数で`, math: `${eqFac(h)},\\quad ${eqFac(w)} \\quad\\text{より}\\quad ⟦${G}⟧ \\text{ cm}` },
              { text: `縦に $${h} \\div ${G} = ${h / G}$ 枚、横に $${w} \\div ${G} = ${w / G}$ 枚並ぶので`, math: `${h / G} \\times ${w / G} = ⟦${cnt}⟧ \\text{ 枚}` },
            ],
            check: { type: "tileGcd", v, h, w, side: G, count: cnt },
          };
        }
        const cnt = (L / h) * (L / w);
        return {
          question: `縦 ${h} cm、横 ${w} cm の長方形のカードを、同じ向きにすき間なく並べて正方形を作る。できるだけ小さい正方形を作るとき、正方形の1辺の長さと使うカードの枚数を求めよ。`,
          answer: `1辺 ${L} cm、${cnt} 枚`,
          steps: [
            { text: `正方形の1辺は、${h} と ${w} の両方の倍数（公倍数）。いちばん小さいのは最小公倍数で`, math: `${eqFac(h)},\\quad ${eqFac(w)} \\quad\\text{より}\\quad ⟦${L}⟧ \\text{ cm}` },
            { text: `縦に $${L} \\div ${h} = ${L / h}$ 枚、横に $${L} \\div ${w} = ${L / w}$ 枚並ぶので`, math: `${L / h} \\times ${L / w} = ⟦${cnt}⟧ \\text{ 枚}` },
          ],
          check: { type: "tileGcd", v, h, w, side: L, count: cnt },
        };
      },
    },
    {
      id: "mult-count", name: "条件を満たす約数の個数", b: 51,
      make({ mc: { n, m } }) {
        if (!m) {
          const odd = fac(n).filter(([p]) => p !== 2).reduce((s, [p, e]) => s * p ** e, 1), c = nDiv(odd);
          return {
            question: `$${n}$ の正の約数のうち、奇数であるものの個数を求めよ。`,
            answer: `$${c}$ 個`,
            steps: [
              { text: "素因数分解すると", math: `${n} = ${ftex(n)}` },
              { text: `奇数の約数は、素因数 $2$ を含まない約数なので、$${ftex(odd)} = ${odd}$ の約数である。` },
              { text: "よって個数は", math: `${fac(odd).map(([, e]) => `(${e} + 1)`).join(" \\times ")} = ⟦${c}⟧` },
            ],
            check: { type: "divMult", n, m: 0, count: c },
          };
        }
        const q = n / m, c = nDiv(q);
        return {
          question: `$${n}$ の正の約数のうち、${m} の倍数であるものの個数を求めよ。`,
          answer: `$${c}$ 個`,
          steps: [
            { text: "素因数分解すると", math: `${n} = ${ftex(n)},\\quad ${m} = ${ftex(m)}` },
            { text: `${m} の倍数である約数は $${m} \\times d$ の形で、$d$ は $${n} \\div ${m} = ${q}$ の約数である。`, math: eqFac(q) },
            { text: "よって個数は", math: `${fac(q).map(([, e]) => `(${e} + 1)`).join(" \\times ")} = ⟦${c}⟧` },
          ],
          check: { type: "divMult", n, m, count: c },
        };
      },
    },
    {
      id: "gl-pairs", name: "最大公約数と最小公倍数から2数を求める", b: 54,
      make({ gp: { G, K } }) {
        const L = G * K;
        const all = [], co = [];
        for (let x = 1; x * x < K; x++) if (K % x === 0) { all.push([x, K / x]); if (gcd(x, K / x) === 1) co.push([x, K / x]); }
        const show = (ps, s = 1) => ps.map(([x, y]) => `(${s * x}, ${s * y})`).join(",\\ ");
        const pairs = co.map(([x, y]) => [G * x, G * y]);
        return {
          question: `最大公約数が $${G}$、最小公倍数が $${L}$ である2つの自然数 $a$、$b$（$a < b$）の組をすべて求めよ。`,
          answer: `$(a, b) = ${show(co, G)}$`,
          steps: [
            { text: `最大公約数が $${G}$ なので、$a = ${G}a'$、$b = ${G}b'$（$a'$ と $b'$ は互いに素な自然数で $a' < b'$）と表せる。最小公倍数は $${G}a'b'$ なので`, math: `${G}a'b' = ${L},\\quad a'b' = ⟦${K}⟧` },
            { text: "これを満たし、$a'$ と $b'$ が互いに素で $a' < b'$ となるのは", math: `(a', b') = ${show(co)}` },
            { text: "よって", math: `(a, b) = ⟦${show(co, G)}⟧` },
          ],
          ...(all.length > co.length
            ? { mistake: {
                claim: `$a'b' = ${K}$ となる組を、互いに素かどうか確かめずにすべて使ったもの`,
                wrong: `$(a, b) = ${show(all, G)}$`,
                point: `$a'$ と $b'$ に共通な約数があると、最大公約数が $${G}$ より大きくなる。たとえば $(a', b') = (${all.find(([x, y]) => gcd(x, y) > 1).join(", ")})$ は互いに素でないので除く。`,
              } }
            : {}),
          check: { type: "glPairs", G, L, pairs },
        };
      },
    },
    {
      id: "factorial", name: "n! に含まれる素因数の個数", b: 57,
      make({ fz: { n, p } }) {
        const qs = [];
        for (let t = p; t <= n; t *= p) qs.push(Math.floor(n / t));
        const k = qs.reduce((s, x) => s + x, 0);
        const zeros = p === 5;
        const list = qs.map((x, i) => `${pw(p, i + 1)} \\text{ の倍数} : ${x}`).join(",\\ ");
        return {
          question: zeros ? `$${n}!$ を計算したとき、一の位から $0$ が何個続くか求めよ。` : `$${n}!$ が $${p}^{k}$ で割り切れるような最大の自然数 $k$ を求めよ。`,
          answer: zeros ? `$${k}$ 個` : `$k = ${k}$`,
          steps: [
            ...(zeros ? [{ text: `一の位から続く $0$ の個数は、$${n}!$ を素因数分解したとき $10 = 2 \\times 5$ がいくつ作れるかで決まる。素因数 $2$ は $5$ より多いので、素因数 $5$ の個数を数えればよい。` }] : []),
            { text: `$1$ から $${n}$ までの整数のうち、$${pw(p, 1)}$、$${pw(p, 2)}$、… の倍数の個数は、$${n}$ をそれぞれで割った商なので`, math: list },
            { text: `$${pw(p, 2)}$ の倍数は素因数 $${p}$ を2個以上含むので、もう1回ずつ数える（$${pw(p, 3)}$ 以上も同じ）。合計して`, math: `${qs.join(" + ")} = ⟦${k}⟧` },
          ],
          mistake: {
            claim: `$${p}$ の倍数の個数だけを数えたもの`,
            wrong: zeros ? `$${qs[0]}$ 個` : `$k = ${qs[0]}$`,
            point: `$${pw(p, 2)} = ${p * p}$ の倍数は素因数 $${p}$ を2個以上含む。$${pw(p, 2)}$、$${pw(p, 3)}$、… の倍数の個数も足すので、$${k}$。`,
          },
          check: { type: "factPow", n, p, k },
        };
      },
    },
    {
      id: "min-k", name: "約数の個数が決まった最小の数", b: 62,
      make({ mk: k }) {
        const rows = parts(k).map((ps) => {
          const es = ps.map((f) => f - 1);
          return { ps, tex: es.map((e, i) => pw(PRIMES[i], e)).join(" \\cdot "), v: es.reduce((s, e, i) => s * PRIMES[i] ** e, 1) };
        });
        const best = rows.reduce((a, b) => (b.v < a.v ? b : a));
        return {
          question: `正の約数の個数がちょうど $${k}$ 個である自然数のうち、最も小さいものを求めよ。`,
          answer: `$${best.v}$`,
          steps: [
            { text: `$n = p^{a} q^{b} \\cdots$（$p$、$q$、… は異なる素数）とすると、約数の個数は $(a + 1)(b + 1) \\cdots$ である。$${k}$ を2以上の整数の積に分けて、指数の大きいものから小さい素数 $2$、$3$、$5$、… を割り当てると、それぞれの形で最も小さい数は次のとおり。` },
            ...rows.map((rw) => ({
              text: `$${rw.ps.join(" \\times ")}$ のとき${rw === best ? "（これが最も小さい）" : ""}`,
              math: `${rw.tex} = ${rw === best ? `⟦${rw.v}⟧` : rw.v}`,
            })),
          ],
          check: { type: "minDivK", k, n: best.v },
        };
      },
    },
    {
      id: "div-proof", name: "約数と倍数の証明", b: 66,
      make({ pf }) {
        if (pf.v === "odd") return {
          kind: "proof",
          question: "自然数 $n$ の正の約数の個数が奇数であるための必要十分条件は、$n$ が平方数（ある自然数の2乗）であることを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$n = 1$ のとき、約数は1個で $1 = 1^2$ なので成り立つ。$n \\geqq 2$ のとき、$n = p_1^{a_1} p_2^{a_2} \\cdots p_m^{a_m}$ と素因数分解すると、約数の個数は", math: "(a_1 + 1)(a_2 + 1) \\cdots (a_m + 1)" },
            { text: "この積が奇数になるのは、どのかっこ $a_i + 1$ も奇数のとき、つまりすべての指数 $a_i$ が⟦偶数⟧のときである。" },
            { text: "このとき $a_i = 2b_i$ と書けるので", math: "n = \\left(p_1^{b_1} p_2^{b_2} \\cdots p_m^{b_m}\\right)^2" },
            { text: "となり、$n$ は平方数である。逆に $n = c^2$ のとき、$n$ の指数は $c$ を素因数分解したときの指数の2倍になる。よって、約数の個数が奇数であることと $n$ が平方数であることは同値である。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "素因数分解を使って約数の個数を積で表している" },
            { pts: 4, text: "積が奇数 ⇔ すべての指数が偶数 を示している" },
            { pts: 3, text: "すべての指数が偶数 ⇔ 平方数 を両方向とも示している" },
          ],
          check: { type: "divProof", v: "odd" },
        };
        return {
          kind: "proof",
          question: "2つの自然数 $a$、$b$ の最大公約数を $G$、最小公倍数を $L$ とするとき、$ab = GL$ が成り立つことを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$a = Ga'$、$b = Gb'$ とおくと、$a'$ と $b'$ は互いに素な自然数である（1より大きい公約数 $d$ があると、$Gd$ が $a$、$b$ の公約数になり、$G$ が最大であることに反する）。" },
            { text: "$a$、$b$ の公倍数 $M$ は $a$ の倍数なので $M = Ga'k$（$k$ は自然数）と書ける。$M$ は $b = Gb'$ の倍数でもあるので $a'k$ は $b'$ の倍数で、$a'$ と $b'$ は互いに素だから $k$ は $b'$ の倍数である。最も小さい公倍数は $k = b'$ のときなので", math: "L = ⟦Ga'b'⟧" },
            { text: "したがって", math: "ab = Ga' \\cdot Gb' = G \\times G a' b' = GL" },
            { text: "よって $ab = GL$ が成り立つ。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "a = Ga′、b = Gb′ とおき、a′ と b′ が互いに素であることを示している" },
            { pts: 4, text: "最小公倍数が Ga′b′ であることを示している" },
            { pts: 3, text: "ab = GL を導いている" },
          ],
          check: { type: "divProof", v: "gl" },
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
