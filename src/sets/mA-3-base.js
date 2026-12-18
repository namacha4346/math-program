// 数学A 数学と人間の活動（mA-3）大問テーマ：n 進法
// n 進法 ⇔ 10 進法の変換、n 進法どうしの変換、n 進法の計算、n 進法の小数 ⇔ 10 進法の小数、
// k 桁になる数の個数、3 のおもりで量る（パズル）、証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { safeBlanks } from "./mA-2-perm.js";

const sub = (s, b) => `${s}_{(${b})}`;
const pw = (b, i) => (i === 0 ? "1" : i === 1 ? `${b}` : `${b}^{${i}}`);
// 各位の数 × 位の大きさ
const expand = (s, b) => [...s].map((d, i) => `${d} \\times ${pw(b, s.length - 1 - i)}`).join(" + ");
const vals = (s, b) => [...s].map((d, i) => +d * b ** (s.length - 1 - i));
// n を b で割ることをくり返す [割られる数, 商, 余り]
function divRows(n, b) {
  const rows = [];
  while (n > 0) { rows.push([n, Math.floor(n / b), n % b]); n = Math.floor(n / b); }
  return rows;
}
const randDigits = (r, b, len) => [r.int(1, b - 1), ...Array.from({ length: len - 1 }, () => r.int(0, b - 1))].join("");
// 分母が 2 と 5 だけでできる分数 num / den を、有限小数の文字列にする
function decStr(num, den) {
  let k = 0, p = 1;
  while ((num * p) % den !== 0) { p *= 10; k++; }
  const v = (num * p) / den, s = String(v).padStart(k + 1, "0");
  return k ? `${s.slice(0, -k)}.${s.slice(-k)}` : s;
}
const POW3 = [1, 3, 9, 27, 81];
// つり合いの3進法（各位が -1, 0, 1）
function balanced(N) {
  const out = [];
  let carry = 0;
  for (let i = 0; i < 5; i++) {
    const d = (Math.floor(N / 3 ** i) % 3) + carry;
    if (d === 2) { out.push(-1); carry = 1; } else if (d === 3) { out.push(0); carry = 1; } else { out.push(d); carry = 0; }
  }
  return out;
}

const baseTheme = {
  id: "mA-3-set-base",
  unitId: "mA-3",
  name: "n 進法",
  description: "n 進法と 10 進法の変換、n 進法どうしの変換、n 進法の計算、n 進法の小数、k 桁になる数の個数、3 進法とおもりのパズル、証明まで",
  build(r) {
    const tb = r.int(2, 9), td = { b: tb, s: randDigits(r, tb, tb === 2 ? r.int(5, 7) : r.int(3, 4)) };
    let fd;
    do { const b = r.int(2, 9); fd = { b, N: r.int(30, b === 2 ? 100 : 500) }; } while (fd.N % fd.b === 0 || [...fd.N.toString(fd.b)].reverse().join("") === fd.N.toString(fd.b));
    let bb;
    do { const p = r.int(3, 9), q = r.int(3, 9); bb = { p, q, s: randDigits(r, p, 3) }; } while (bb.p === bb.q);
    const ab = r.pick([2, 3, 4, 5]), op = r.pick(["+", "x"]);
    const len = op === "+" ? (ab === 2 ? r.int(4, 5) : r.int(2, 3)) : ab === 2 ? 3 : 2;
    let ar;
    do { ar = { b: ab, op, a: randDigits(r, ab, len), c: randDigits(r, ab, op === "+" ? r.int(len - 1, len) : len) }; } while (ar.a === ar.c || (op === "x" && /^10*$/.test(ar.a + ar.c)));
    const fb = r.pick([2, 4, 5, 8]), fm = fb === 2 ? 3 : fb === 4 ? r.int(2, 3) : 2;
    let ff;
    do { ff = { b: fb, i: randDigits(r, fb, r.int(1, 2)), f: Array.from({ length: fm }, () => r.int(0, fb - 1)).join("") }; } while (ff.f.endsWith("0"));
    const db = r.pick([2, 2, 4, 5]), dm = db === 2 ? r.int(3, 4) : 2;
    let dj;
    do { dj = r.int(1, db ** dm - 1); } while (dj % db === 0);
    const dk = r.int(2, 9);
    const dg = { b: dk, k: r.int(3, dk <= 3 ? 6 : dk <= 6 ? 5 : 4) };
    let wN;
    do { wN = r.int(5, 121); } while (!balanced(wN).includes(-1));
    const pf = { v: r.pick(["digitsum", "max"]) };
    return { td, fd, bb, ar, ff, df: { b: db, m: dm, j: dj }, dg, wN, pf };
  },
  proofContexts: (ctx) => ["digitsum", "max"].map((v) => ({ ...ctx, pf: { v } })),
  intro: () => "次の問いに答えよ。",
  items: [
    {
      id: "to-dec", name: "n 進法を 10 進法に直す", b: 36,
      make({ td: { b, s } }) {
        const N = parseInt(s, b);
        return {
          question: `${b} 進法で表された数 $${sub(s, b)}$ を 10 進法で表せ。`,
          answer: `$${N}$`,
          steps: [
            { text: `各位の数に、位の大きさ（$${b}$ の累乗）を掛けて足す。`, math: `${sub(s, b)} = ${expand(s, b)}` },
            { text: "計算すると", math: `${vals(s, b).join(" + ")} = ⟦${N}⟧` },
          ],
          check: { type: "baseToDec", b, s, N },
        };
      },
    },
    {
      id: "from-dec", name: "10 進法を n 進法に直す", b: 40,
      make({ fd: { b, N } }) {
        const rows = divRows(N, b), s = N.toString(b), rev = [...s].reverse().join("");
        return {
          question: `10 進法で表された数 $${N}$ を ${b} 進法で表せ。`,
          answer: `$${sub(s, b)}$`,
          steps: [
            ...rows.map(([n, q, rr], i) => ({ text: i === 0 ? `$${N}$ を $${b}$ で割り、商をさらに $${b}$ で割ることをくり返す。` : "続けて", math: `${n} \\div ${b} = ${q} \\quad \\text{余り } ${rr}` })),
            { text: "余りを下から順に並べると", math: `${N} = ⟦${sub(s, b)}⟧` },
          ],
          mistake: {
            claim: "余りを上から順に並べたもの",
            wrong: `$${sub(rev, b)}$`,
            point: `最初に出る余り $${rows[0][2]}$ は一の位の数。余りは下から順に並べるので $${sub(s, b)}$。`,
          },
          check: { type: "decToBase", b, N, s },
        };
      },
    },
    {
      id: "base-to-base", name: "n 進法どうしの変換", b: 44,
      make({ bb: { p, q, s } }) {
        const N = parseInt(s, p), t = N.toString(q), rows = divRows(N, q);
        return {
          question: `${p} 進法で表された数 $${sub(s, p)}$ を ${q} 進法で表せ。`,
          answer: `$${sub(t, q)}$`,
          steps: [
            { text: "まず 10 進法で表すと", math: `${sub(s, p)} = ${vals(s, p).join(" + ")} = ⟦${N}⟧` },
            ...rows.map(([n, qq, rr], i) => ({ text: i === 0 ? `これを $${q}$ で割ることをくり返す。` : "続けて", math: `${n} \\div ${q} = ${qq} \\quad \\text{余り } ${rr}` })),
            { text: "余りを下から順に並べると", math: `⟦${sub(t, q)}⟧` },
          ],
          check: { type: "baseConv", p, q, s, t },
        };
      },
    },
    {
      id: "arith", name: "n 進法の計算", b: 47,
      make({ ar: { b, op, a, c } }) {
        const va = parseInt(a, b), vc = parseInt(c, b), res = op === "+" ? va + vc : va * vc, R = res.toString(b);
        const ot = op === "+" ? "+" : "\\times";
        // 繰り上がりを考えずに各位をそのまま足したもの
        const w = a.length >= c.length ? [a, c.padStart(a.length, "0")] : [a.padStart(c.length, "0"), c];
        const naive = [...w[0]].map((d, i) => String(+d + +w[1][i])).join("");
        const carry = op === "+" && naive !== R && [...naive].some((d) => +d >= b);
        return {
          question: `${b} 進法で表された数の計算 $${sub(a, b)} ${ot} ${sub(c, b)}$ をして、結果を ${b} 進法で答えよ。`,
          answer: `$${sub(R, b)}$`,
          steps: [
            { text: "10 進法に直すと", math: `${sub(a, b)} = ${va},\\quad ${sub(c, b)} = ${vc}` },
            { text: "10 進法で計算すると", math: `${va} ${ot} ${vc} = ⟦${res}⟧` },
            { text: `これを $${b}$ で割ることをくり返し、余りを下から並べて ${b} 進法で表すと`, math: `${res} = ⟦${sub(R, b)}⟧` },
          ],
          ...(carry
            ? { mistake: {
                claim: "繰り上がりを考えずに、各位の数をそのまま足したもの",
                wrong: `$${sub(naive, b)}$`,
                point: `${b} 進法では、各位の数は $0$ から $${b - 1}$ まで。和が $${b}$ 以上になった位は、$${b}$ ごとに1つ上の位へ繰り上げる。`,
              } }
            : {}),
          check: { type: "baseArith", b, op, a, c, R },
        };
      },
    },
    {
      id: "frac-to-dec", name: "n 進法の小数を 10 進法に直す", b: 51,
      make({ ff: { b, i, f } }) {
        const s = `${i}.${f}`, m = f.length, M = parseInt(i + f, b), den = b ** m, dec = decStr(M, den);
        const fracTerms = [...f].map((d, k) => `${d} \\times \\frac{1}{${pw(b, k + 1)}}`);
        const fracVals = [...f].map((d, k) => (+d === 0 ? "0" : `\\frac{${d}}{${b ** (k + 1)}}`));
        return {
          question: `${b} 進法で表された小数 $${sub(s, b)}$ を 10 進法の小数で表せ。`,
          answer: `$${dec}$`,
          steps: [
            { text: `小数点より下の位は、順に $\\frac{1}{${b}}$ の位、$\\frac{1}{${pw(b, 2)}}$ の位、… なので`, math: `${sub(s, b)} = ${[expand(i, b), ...fracTerms].join(" + ")}` },
            { text: "計算すると", math: `${[...vals(i, b), ...fracVals].join(" + ")} = ⟦${dec}⟧` },
          ],
          check: { type: "baseFracToDec", b, s, num: M, den, dec },
        };
      },
    },
    {
      id: "dec-to-frac", name: "10 進法の小数を n 進法に直す", b: 55,
      make({ df: { b, m, j } }) {
        const den = b ** m, x = decStr(j, den);
        const rows = [];
        let cur = j;
        for (let k = 0; k < m; k++) {
          const v = cur * b, d = Math.floor(v / den);
          rows.push({ from: decStr(cur, den), to: decStr(v, den), d });
          cur = v - d * den;
        }
        const s = `0.${rows.map((rw) => rw.d).join("")}`;
        return {
          question: `10 進法で表された小数 $${x}$ を ${b} 進法の小数で表せ。`,
          answer: `$${sub(s, b)}$`,
          steps: [
            ...rows.map((rw, k) => ({
              text: k === 0 ? `小数部分に $${b}$ を掛け、整数部分を取り出すことをくり返す。` : "残った小数部分に掛けて",
              math: `${rw.from} \\times ${b} = ${rw.to} \\quad (\\text{整数部分 } ${rw.d})`,
            })),
            { text: "小数部分が 0 になったので、整数部分を上から順に並べて", math: `${x} = ⟦${sub(s, b)}⟧` },
          ],
          why: {
            question: `小数に $${b}$ を掛けたときの整数部分が、${b} 進法で表したときの小数第1位の数になる理由を説明せよ。`,
            answer: `${b} 進法で $x = 0.a_1 a_2 a_3 \\cdots{}_{(${b})}$ と表すと、$x = \\frac{a_1}{${b}} + \\frac{a_2}{${pw(b, 2)}} + \\frac{a_3}{${pw(b, 3)}} + \\cdots$ である。$${b}$ を掛けると $${b}x = a_1 + \\left(\\frac{a_2}{${b}} + \\frac{a_3}{${pw(b, 2)}} + \\cdots\\right)$ となり、かっこの中は $0.a_2 a_3 \\cdots{}_{(${b})}$ なので 0 以上 1 未満。よって $${b}x$ の整数部分は $a_1$ で、残りの小数部分に同じことをくり返すと $a_2$、$a_3$、… が順に求まる。`,
            rubric: [
              { pts: 3, text: `x を ${b} の累乗の分数の和で表している` },
              { pts: 4, text: `${b} を掛けると a₁ と 1 未満の数の和になることを示している` },
              { pts: 3, text: "くり返すと次の位の数が求まることを述べている" },
            ],
          },
          check: { type: "decToBaseFrac", b, num: j, den, x, s },
        };
      },
    },
    {
      id: "digits", name: "k 桁になる数の個数", b: 58,
      make({ dg: { b, k } }) {
        const lo = b ** (k - 1), hi = b ** k - 1, cnt = hi - lo + 1;
        return {
          question: `${b} 進法で表すと、ちょうど ${k} 桁になる自然数は何個あるか。`,
          answer: `$${cnt}$ 個`,
          steps: [
            { text: "最も小さいものは", math: `${sub("1" + "0".repeat(k - 1), b)} = ${pw(b, k - 1)} = ${lo}` },
            { text: `最も大きいものは、すべての位が $${b - 1}$ の数で`, math: `${sub(String(b - 1).repeat(k), b)} = ${pw(b, k)} - 1 = ${hi}` },
            { text: `$${lo}$ から $${hi}$ までの自然数の個数なので`, math: `${hi} - ${lo} + 1 = ⟦${cnt}⟧` },
          ],
          mistake: {
            claim: "最も大きい数から最も小さい数を引いただけのもの",
            wrong: `$${cnt - 1}$ 個`,
            point: `$${lo}$ から $${hi}$ までの個数は、差に 1 を足して $${hi} - ${lo} + 1 = ${cnt}$ 個。`,
          },
          check: { type: "baseDigits", b, k, count: cnt },
        };
      },
    },
    {
      id: "weights", name: "3 進法とおもり", b: 61,
      make({ wN: N }) {
        const co = balanced(N), t3 = N.toString(3);
        const idx = [4, 3, 2, 1, 0].filter((i) => co[i] !== 0);
        const signed = idx.map((i, k) => (co[i] > 0 ? `${k ? " + " : ""}${POW3[i]}` : ` - ${POW3[i]}`)).join("");
        const pos = idx.filter((i) => co[i] > 0).map((i) => POW3[i]), neg = idx.filter((i) => co[i] < 0).map((i) => POW3[i]);
        const g = (a) => a.map((v) => `${v} g`).join("、");
        return {
          question: `1 g、3 g、9 g、27 g、81 g のおもりが1個ずつある。上皿てんびんの両方の皿におもりをのせてよいとき、${N} g の物を量るには、どのおもりをどちらの皿にのせればよいか。`,
          answer: `量る物と同じ皿に ${g(neg)}、反対の皿に ${g(pos)}`,
          steps: [
            { text: `$${N}$ を 3 進法で表すと`, math: `${N} = ${sub(t3, 3)}` },
            { text: "3 進法で 2 になる位は、$2 = 3 - 1$ と考えて1つ上の位に1を繰り上げ、その位を $-1$ にする（繰り上がりで 3 になった位は 0 にして、さらに繰り上げる）。これをくり返すと", math: `${N} = ⟦${signed}⟧` },
            { text: "引くおもりを量る物と同じ皿に、足すおもりを反対の皿にのせればつり合う。", math: `${N} + ${neg.join(" + ")} = ${pos.join(" + ")}` },
          ],
          check: { type: "ternaryWeights", N, pos, neg },
        };
      },
    },
    {
      id: "base-proof", name: "n 進法の性質の証明", b: 66,
      make({ pf }) {
        if (pf.v === "digitsum") return {
          kind: "proof",
          question: "$n$ を 2 以上の整数とする。$n$ 進法で $a_k a_{k-1} \\cdots a_1 a_0{}_{(n)}$ と表される自然数 $N$ について、$N$ が $n - 1$ の倍数であることと、各位の数の和 $a_k + a_{k-1} + \\cdots + a_0$ が $n - 1$ の倍数であることは同値であることを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$N = a_k n^k + a_{k-1} n^{k-1} + \\cdots + a_1 n + a_0$ である。各位の数の和を $S$ とすると", math: "N - S = a_k(n^k - 1) + a_{k-1}(n^{k-1} - 1) + \\cdots + a_1(n - 1)" },
            { text: "$i \\geqq 1$ のとき、次のように因数分解できるので、$n^i - 1$ はどれも $n - 1$ の倍数である。", math: "n^i - 1 = (n - 1)(⟦n^{i-1} + n^{i-2} + \\cdots + 1⟧)" },
            { text: "よって $N - S$ は $n - 1$ の倍数である。$N = (N - S) + S$ なので、$N$ が $n - 1$ の倍数であることと、$S$ が $n - 1$ の倍数であることは同値である。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "N を n の累乗を使って表し、N − S を作っている" },
            { pts: 4, text: "n^i − 1 が n − 1 の倍数であることを示している" },
            { pts: 3, text: "N − S が n − 1 の倍数であることから同値を結論づけている" },
          ],
          check: { type: "baseProof", v: "digitsum" },
        };
        return {
          kind: "proof",
          question: "$n$ を 2 以上の整数、$k$ を自然数とする。$n$ 進法で表すとちょうど $k$ 桁になる自然数のうち、最も大きいものは $n^k - 1$ であることを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$n$ 進法の各位の数は $n - 1$ 以下なので、$k$ 桁の自然数で最も大きいものは、すべての位の数が $n - 1$ の数で", math: "N = (n - 1)n^{k-1} + (n - 1)n^{k-2} + \\cdots + (n - 1)n + (n - 1)" },
            { text: "$n - 1$ でくくると", math: "N = (n - 1)(⟦n^{k-1} + n^{k-2} + \\cdots + n + 1⟧)" },
            { text: "展開すると、となり合う項が打ち消し合って", math: "N = (n^k + n^{k-1} + \\cdots + n) - (n^{k-1} + \\cdots + n + 1) = n^k - 1" },
            { text: "よって、最も大きいものは $n^k - 1$ である。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "すべての位が n − 1 の数が最大であることを述べている" },
            { pts: 4, text: "その数を n の累乗の和で表し、n − 1 でくくっている" },
            { pts: 3, text: "計算して n^k − 1 を導いている" },
          ],
          check: { type: "baseProof", v: "max" },
        };
      },
    },
  ],
};

// 空欄の答え（3文字以上）が問題文や本文のほかの場所に見えるときは、空欄にしない
for (const it of baseTheme.items) {
  const make = it.make;
  it.make = (ctx) => {
    const p = make(ctx);
    const unq = (s) => s && s.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && p.question.includes(x) ? x : whole));
    return { ...p, steps: safeBlanks(p.steps.map((s) => ({ ...s, text: unq(s.text), ...(s.math ? { math: unq(s.math) } : {}) }))) };
  };
}

export default [baseTheme];
