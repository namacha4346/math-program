// 数学A 場合の数と確率（mA-2）大問テーマ：確率の基本
// さいころ（和・少なくとも1個・最大値）、カード（2枚とも偶数・倍数の和事象）、くじ（1本だけ当たり・少なくとも1本）、並び方・選び方の確率、和事象の確率の証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { Q } from "../lib/frac.js";
import { C, nCr, safeBlanks } from "./mA-2-perm.js";

const q = (a, b) => new Q(a, b).tex();
// さいころの目についての条件（1個のときの確率は k/6）
const EVENTS = [
  { id: "even", name: "偶数の目", k: 3 },
  { id: "mul3", name: "3の倍数の目", k: 2 },
  { id: "one", name: "1の目", k: 1 },
  { id: "ge5", name: "5以上の目", k: 2 },
];
const lcm = (a, b) => { const g = (x, y) => (y ? g(y, x % y) : x); return (a * b) / g(a, b); };

const probTheme = {
  id: "mA-2-set-prob",
  unitId: "mA-2",
  name: "確率の基本",
  description: "さいころの目の和・少なくとも1個・最大値、カードの取り出し、倍数の和事象、くじ（1本だけ当たる・少なくとも1本当たる）、並び方・選び方の確率、和事象の確率の証明まで",
  build(r) {
    const m = r.int(2, 4), f = r.int(2, 3);
    return {
      s: r.int(3, 11),
      N: r.int(6, 10),
      lot: { n: r.int(6, 10), w: r.int(2, 3) },
      mul: { N: r.int(20, 50), xy: r.pick([[2, 3], [2, 5], [3, 4], [3, 5]]) },
      m, f,
      ev: r.pick(EVENTS),
      com: { a: r.int(1, 2) },
      k: r.int(2, 5),
    };
  },
  intro: () => "さいころはどの目が出ることも同様に確からしいとし、カードやくじは、どれを取り出すことも同様に確からしいとする。次の問いに答えよ。",
  items: [
    {
      id: "dice-sum", name: "2個のさいころの目の和", b: 36,
      make({ s }) {
        const pairs = [];
        for (let a = 1; a <= 6; a++) { const b = s - a; if (b >= 1 && b <= 6) pairs.push(`(${a}, ${b})`); }
        const v = q(pairs.length, 36);
        return {
          question: `大小2個のさいころを同時に投げるとき、出る目の和が ${s} になる確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: "目の出方は全部で $6 \\times 6 = ⟦36⟧$ 通りで、どれも同様に確からしい。" },
            { text: `和が ${s} になるのは、（大, 小）＝ ${pairs.join("、")} の ⟦${pairs.length}⟧ 通り。` },
            { text: "よって", math: `\\frac{${pairs.length}}{36} = ⟦${v}⟧` },
          ],
          check: { type: "prob", kind: "diceSum", s, want: v },
        };
      },
    },
    {
      id: "cards-even", name: "カードを2枚取り出す", b: 40,
      make({ N }) {
        const E = Math.floor(N / 2), v = q(C(E, 2), C(N, 2));
        return {
          question: `1 から ${N} までの数字が1つずつ書かれた ${N} 枚のカードから、同時に2枚を取り出すとき、2枚とも偶数である確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: `2枚の取り出し方は全部で $${nCr(N, 2)} = ⟦${C(N, 2)}⟧$ 通り。` },
            { text: `偶数のカードは ${E} 枚あり、そこから2枚を取り出すのは $${nCr(E, 2)} = ⟦${C(E, 2)}⟧$ 通り。` },
            { text: "よって", math: `\\frac{${C(E, 2)}}{${C(N, 2)}} = ⟦${v}⟧` },
          ],
          check: { type: "prob", kind: "cardsEven", N, want: v },
        };
      },
    },
    {
      id: "lottery-one", name: "くじで1本だけ当たる", b: 44,
      make({ lot: { n, w } }) {
        const v = q(w * (n - w), C(n, 2)), W = q(w * (n - w), n * (n - 1));
        return {
          question: `${n} 本のくじの中に当たりくじが ${w} 本ある。このくじから同時に2本を引くとき、1本だけ当たる確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: `2本の引き方は全部で $${nCr(n, 2)} = ⟦${C(n, 2)}⟧$ 通り。` },
            { text: `当たり ${w} 本から1本、はずれ ${n - w} 本から1本を選ぶので $${w} \\times ${n - w} = ⟦${w * (n - w)}⟧$ 通り。` },
            { text: "よって", math: `\\frac{${w * (n - w)}}{${C(n, 2)}} = ⟦${v}⟧` },
          ],
          mistake: {
            claim: `1本目が当たりで2本目がはずれと考えて、$\\frac{${w}}{${n}} \\times \\frac{${n - w}}{${n - 1}}$`,
            wrong: `$${W}$`,
            point: `同時に引くことを順に引くと考えるなら、「1本目がはずれで2本目が当たり」の場合も同じだけある。2つの場合を合わせる（2倍する）か、組合せで数える。`,
          },
          check: { type: "prob", kind: "lotteryOne", n, w, want: v },
        };
      },
    },
    {
      id: "multiple-or", name: "倍数の確率（和事象）", b: 47,
      make({ mul: { N, xy: [x, y] } }) {
        const L = lcm(x, y), a = Math.floor(N / x), b = Math.floor(N / y), c = Math.floor(N / L);
        const v = q(a + b - c, N), W = q(a + b, N);
        return {
          question: `1 から ${N} までの数字が1つずつ書かれた ${N} 枚のカードから1枚を取り出すとき、その数が ${x} の倍数または ${y} の倍数である確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: `${x} の倍数は ⟦${a}⟧ 枚、${y} の倍数は ⟦${b}⟧ 枚。` },
            { text: `両方に数えたのは ${x} と ${y} の公倍数、つまり ${L} の倍数で ⟦${c}⟧ 枚。` },
            { text: `${x} の倍数または ${y} の倍数は $${a} + ${b} - ${c} = ⟦${a + b - c}⟧$ 枚なので、確率は`, math: `\\frac{${a + b - c}}{${N}} = ⟦${v}⟧` },
          ],
          mistake: {
            claim: `${x} の倍数と ${y} の倍数の枚数を足して $\\frac{${a} + ${b}}{${N}}$`,
            wrong: `$${W}$`,
            point: `${L} の倍数（たとえば ${L}）は ${x} の倍数でも ${y} の倍数でもあるので、2回数えている。和事象は $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$ で、重なりを引く。`,
          },
          check: { type: "prob", kind: "multOr", N, x, y, want: v },
        };
      },
    },
    {
      id: "ends", name: "並び方の確率（両端が女子）", b: 49,
      make({ m, f }) {
        const n = m + f, v = q(f * (f - 1), n * (n - 1));
        return {
          question: `男子 ${m} 人と女子 ${f} 人がくじで順番を決めて1列に並ぶ。両端がどちらも女子になる確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: `${n} 人の並び方は全部で $${n}!$ 通りで、どれも同様に確からしい。` },
            { text: `両端の女子の並び方が $${f} \\times ${f - 1} = ⟦${f * (f - 1)}⟧$ 通り、間の ${n - 2} 人の並び方が $${n - 2}!$ 通り。` },
            { text: "よって", math: `\\frac{${f * (f - 1)} \\times ${n - 2}!}{${n}!} = \\frac{${f * (f - 1)}}{${n} \\times ${n - 1}} = ⟦${v}⟧` },
          ],
          check: { type: "prob", kind: "ends", m, f, want: v },
        };
      },
    },
    {
      id: "atleast-dice", name: "少なくとも1個（余事象）", b: 51,
      make({ ev: { id, name, k } }) {
        const none = q((6 - k) ** 3, 216), v = q(216 - (6 - k) ** 3, 216), W = q(3 * k, 6);
        return {
          question: `1個のさいころを3回投げるとき、少なくとも1回は${name}が出る確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: `「少なくとも1回は${name}」の余事象は「3回とも${name}以外」。` },
            { text: `1回で${name}以外が出る確率は $\\frac{${6 - k}}{6}$ なので、3回とも${name}以外の確率は`, math: `\\left(\\frac{${6 - k}}{6}\\right)^3 = ⟦${none}⟧` },
            { text: "よって", math: `1 - \\left(\\frac{${6 - k}}{6}\\right)^3 = ⟦${v}⟧` },
          ],
          mistake: {
            claim: `1回で${name}が出る確率 $\\frac{${k}}{6}$ が3回分あるので、3倍した $\\frac{${3 * k}}{6}$`,
            wrong: `$${W}$`,
            point: "「1回目に出る」「2回目に出る」…は同時に起こりうる（排反でない）ので、確率を足すことはできない。余事象「1回も出ない」の確率を1から引く。",
          },
          check: { type: "prob", kind: "atLeastDice", ev: id, want: v },
        };
      },
    },
    {
      id: "committee", name: "選び方の確率（男女の人数）", b: 53,
      make({ m, f, com: { a } }) {
        const n = m + f, b = 3 - a, num = C(m, a) * C(f, b), v = q(num, C(n, 3));
        return {
          question: `男子 ${m} 人と女子 ${f} 人の中から、くじで3人を選ぶ。男子が ${a} 人、女子が ${b} 人選ばれる確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: `3人の選び方は全部で $${nCr(n, 3)} = ⟦${C(n, 3)}⟧$ 通り。` },
            { text: `男子 ${a} 人、女子 ${b} 人の選び方は $${nCr(m, a)} \\times ${nCr(f, b)} = ⟦${num}⟧$ 通り。` },
            { text: "よって", math: `\\frac{${num}}{${C(n, 3)}} = ⟦${v}⟧` },
          ],
          check: { type: "prob", kind: "committee", m, f, a, want: v },
        };
      },
    },
    {
      id: "atleast-hit", name: "くじで少なくとも1本当たる", b: 56,
      make({ lot: { n, w } }) {
        const none = q(C(n - w, 3), C(n, 3)), v = q(C(n, 3) - C(n - w, 3), C(n, 3));
        return {
          question: `${n} 本のくじの中に当たりくじが ${w} 本ある。このくじから同時に3本を引くとき、少なくとも1本当たる確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: "余事象「3本ともはずれ」の確率を求める。" },
            { text: `3本の引き方は $${nCr(n, 3)} = ⟦${C(n, 3)}⟧$ 通り、3本ともはずれは $${nCr(n - w, 3)} = ⟦${C(n - w, 3)}⟧$ 通りなので、確率は $⟦${none}⟧$。` },
            { text: "よって", math: `1 - ${none} = ⟦${v}⟧` },
          ],
          why: {
            question: "「少なくとも1本当たる」確率を求めるとき、余事象を使うと考えやすいのはなぜか。説明せよ。",
            answer: "「少なくとも1本当たる」は、当たりが1本・2本・…の場合に分かれ、それぞれを数えて足す必要がある。一方、その余事象「1本も当たらない（すべてはずれ）」は1つの場合だけなので数えやすく、1 からその確率を引けば求められる。",
            rubric: [
              { pts: 4, text: "直接求めると、当たりの本数で場合分けが必要になることを述べている" },
              { pts: 3, text: "余事象が「すべてはずれ」の1つの場合で済むことを述べている" },
              { pts: 3, text: "$P(A) = 1 - P(\\overline{A})$ で求められることを述べている" },
            ],
          },
          check: { type: "prob", kind: "atLeastHit", n, w, want: v },
        };
      },
    },
    {
      id: "dice-max", name: "3個のさいころの最大値", b: 60,
      make({ k }) {
        const le = k ** 3, lt = (k - 1) ** 3, v = q(le - lt, 216), W = q(le, 216);
        return {
          question: `3個のさいころを同時に投げるとき、出る目の最大値が ${k} である確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: `「最大値が ${k} 以下」は、3個とも ${k} 以下の目が出ることなので $${k}^3 = ⟦${le}⟧$ 通り。` },
            { text: `「最大値が ${k - 1} 以下」は $${k - 1}^3 = ⟦${lt}⟧$ 通り。` },
            { text: `「最大値が ${k}」は「${k} 以下」から「${k - 1} 以下」を除いたものなので`, math: `\\frac{${le} - ${lt}}{216} = ⟦${v}⟧` },
          ],
          mistake: {
            claim: `3個とも ${k} 以下の目が出ればよいので $\\left(\\frac{${k}}{6}\\right)^3$`,
            wrong: `$${W}$`,
            point: `3個とも ${k} 以下でも、${k} の目が1個も出ていなければ最大値は ${k} にならない。「最大値が ${k - 1} 以下」の場合を除く。`,
          },
          check: { type: "prob", kind: "diceMax", k, want: v },
        };
      },
    },
    {
      id: "union-proof", name: "和事象の確率の証明", b: 64,
      make() {
        return {
          kind: "proof",
          question: "全事象 $U$ の根元事象がどれも同様に確からしいとき、事象 $A$、$B$ について $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$ が成り立つことを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "集合の要素の個数を $n(\\ )$ で表す。$A \\cup B$ は、重なりのない3つの部分「$A$ だけ」「$B$ だけ」「$A \\cap B$」に分けられる。" },
            { text: "$n(A) = n(A \\text{ だけ}) + n(A \\cap B)$、$n(B) = n(B \\text{ だけ}) + n(A \\cap B)$ なので", math: "n(A \\cup B) = n(A \\text{ だけ}) + n(B \\text{ だけ}) + n(A \\cap B) = n(A) + n(B) - ⟦n(A \\cap B)⟧" },
            { text: "両辺を $⟦n(U)⟧$ で割ると、確率は（その事象の起こる場合の数）÷（全体の場合の数）なので", math: "P(A \\cup B) = P(A) + P(B) - P(A \\cap B)" },
            { text: "（証明終）" },
          ],
          rubric: [
            { pts: 4, text: "$A \\cup B$ を重なりのない部分に分けている" },
            { pts: 3, text: "$n(A \\cup B) = n(A) + n(B) - n(A \\cap B)$ を導いている" },
            { pts: 3, text: "$n(U)$ で割って確率の式にしている" },
          ],
          check: { type: "probIdentity" },
        };
      },
    },
  ],
};

for (const it of probTheme.items) {
  const make = it.make;
  it.make = (ctx) => { const p = make(ctx); return { ...p, steps: safeBlanks(p.steps) }; };
}

export default [probTheme];
