// 数学A 場合の数と確率（mA-2）大問テーマ：組合せ
// 選び方（特定の人を含む・含まない、男女の人数、少なくとも1人）、多角形の三角形と対角線、最短経路、同じ文字を含む並べ方、組分け、組合せの性質の証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { fact, C, nCr, safeBlanks } from "./mA-2-perm.js";

// 同じ文字を含む単語（文字ごとの個数）
const WORDS = ["BANANA", "LETTER", "PEPPER", "COFFEE", "TOMATO", "ALPACA", "SUCCESS", "ADDED"];
const counts = (w) => { const o = {}; for (const ch of w) o[ch] = (o[ch] || 0) + 1; return o; };
// 組分けの人数（全体の人数ごと）
const SIZES = { 6: [2, 2, 2], 7: [2, 2, 3], 8: [2, 3, 3], 9: [3, 3, 3] };

const combTheme = {
  id: "mA-2-set-comb",
  unitId: "mA-2",
  name: "組合せ",
  description: "特定の人を含む・含まない選び方、男女の人数を決めた選び方、少なくとも1人、多角形の三角形と対角線、最短経路、同じ文字を含む並べ方、組分け、組合せの性質の証明まで",
  build(r) {
    const m = r.int(3, 5), f = r.int(3, 4), p = r.int(3, 6), q = r.int(2, 5);
    return {
      m, f, n: m + f, r: r.int(3, Math.min(4, m)),
      mf: [r.int(1, 2), r.int(1, 2)],
      N: r.int(6, 10),
      grid: { p, q, a: r.int(1, p - 1), b: r.int(1, q - 1) },
      word: r.pick(WORDS),
    };
  },
  intro: ({ m, f, n }) => `男子 ${m} 人と女子 ${f} 人の、合わせて ${n} 人のグループがある。${n} 人はすべて区別する。次の問いに答えよ。`,
  items: [
    {
      id: "choose", name: "選び方（組合せ）", b: 36,
      make({ n, r }) {
        const v = C(n, r);
        return {
          question: `${n} 人の中から ${r} 人の代表を選ぶ。選び方は何通りあるか。`,
          answer: `${v} 通り`,
          steps: [
            { text: `選ぶ ${r} 人の順番は区別しないので、組合せで数える。` },
            { text: "よって", math: `${nCr(n, r)} = \\frac{${Array.from({ length: r }, (_, i) => n - i).join(" \\cdot ")}}{${Array.from({ length: r }, (_, i) => r - i).join(" \\cdot ")}} = ⟦${v}⟧` },
          ],
          check: { type: "count", kind: "choose", n, r, want: v },
        };
      },
    },
    {
      id: "include", name: "特定の人を含む・含まない", b: 42,
      make({ n, r }) {
        const v = C(n - 2, r - 1);
        return {
          question: `${n} 人の中に A さんと B さんがいる。${n} 人の中から ${r} 人を選ぶとき、A さんを含み B さんを含まない選び方は何通りあるか。`,
          answer: `${v} 通り`,
          steps: [
            { text: `A さんは必ず選ぶので、残りの ⟦${r - 1}⟧ 人を選べばよい。` },
            { text: `B さんは選ばないので、A さんと B さん以外の ⟦${n - 2}⟧ 人から選ぶ。`, math: `${nCr(n - 2, r - 1)} = ⟦${v}⟧` },
          ],
          check: { type: "count", kind: "include", n, r, want: v },
        };
      },
    },
    {
      id: "gender", name: "男女の人数を決めて選ぶ", b: 44,
      make({ m, f, n, mf: [a, b] }) {
        const v = C(m, a) * C(f, b), W = C(n, a + b);
        return {
          question: `男子から ${a} 人、女子から ${b} 人を選ぶ。選び方は何通りあるか。`,
          answer: `${v} 通り`,
          steps: [
            { text: `男子 ${m} 人から ${a} 人を選ぶのは $${nCr(m, a)} = ⟦${C(m, a)}⟧$ 通り、女子 ${f} 人から ${b} 人を選ぶのは $${nCr(f, b)} = ⟦${C(f, b)}⟧$ 通り。` },
            { text: "それぞれの組み合わせ方があるので、積の法則より", math: `${C(m, a)} \\times ${C(f, b)} = ⟦${v}⟧` },
          ],
          mistake: {
            claim: `合わせて ${a + b} 人を選ぶので、${n} 人から ${a + b} 人を選ぶ $${nCr(n, a + b)}$`,
            wrong: `${W} 通り`,
            point: `$${nCr(n, a + b)}$ には、男子と女子の人数が指定と違う選び方（たとえば全員男子）も入っている。男子から ${a} 人、女子から ${b} 人を別々に選んでかける。`,
          },
          check: { type: "count", kind: "gender", m, f, a, b, want: v },
        };
      },
    },
    {
      id: "polygon", name: "多角形の三角形と対角線", b: 47,
      make({ N }) {
        const tri = C(N, 3), dia = C(N, 2) - N;
        return {
          question: `正${N}角形の ${N} 個の頂点のうち3個を結んでできる三角形の個数と、正${N}角形の対角線の本数を求めよ。`,
          answer: `三角形 ${tri} 個、対角線 ${dia} 本`,
          steps: [
            { text: `どの3個の頂点も一直線上にないので、3個の頂点を選ぶと三角形が1個決まる。$${nCr(N, 3)} = ⟦${tri}⟧$ 個。` },
            { text: `2個の頂点を結ぶ線分は $${nCr(N, 2)} = ⟦${C(N, 2)}⟧$ 本。このうち ${N} 本は正${N}角形の辺なので、対角線は`, math: `${C(N, 2)} - ${N} = ⟦${dia}⟧` },
          ],
          check: { type: "count", kind: "polygon", N, want: { tri, dia } },
        };
      },
    },
    {
      id: "path", name: "最短経路", b: 50,
      make({ grid: { p, q } }) {
        const v = C(p + q, p);
        return {
          question: `右の方向に ${p} 区画、上の方向に ${q} 区画の、碁盤の目のような道がある。左下の地点 S から右上の地点 G まで、遠回りしないで行く道順は何通りあるか。`,
          answer: `${v} 通り`,
          steps: [
            { text: `遠回りしない道順は、「右へ1区画」を ${p} 回、「上へ1区画」を ${q} 回、合わせて ⟦${p + q}⟧ 回進む。` },
            { text: `道順は、${p + q} 回のうちどの ${p} 回で右へ進むかで決まるので`, math: `${nCr(p + q, p)} = ⟦${v}⟧` },
          ],
          mistake: {
            claim: `右へ ${p} 区画、上へ ${q} 区画なので、かけ算で ${p} × ${q}`,
            wrong: `${p * q} 通り`,
            point: `道順は「右・上」を進む順番の並べ方で決まる。${p + q} 回の中から右へ進む ${p} 回を選ぶので $${nCr(p + q, p)}$。`,
          },
          check: { type: "count", kind: "path", p, q, want: v },
        };
      },
    },
    {
      id: "letters", name: "同じ文字を含む並べ方", b: 52,
      make({ word }) {
        const cs = counts(word), L = word.length, reps = Object.entries(cs).filter(([, k]) => k > 1);
        const v = fact(L) / reps.reduce((t, [, k]) => t * fact(k), 1);
        const listed = Object.entries(cs).map(([ch, k]) => `${ch} が ${k} 個`).join("、");
        return {
          question: `${L} 個の文字 ${word.split("").join("、")} を1列に並べる。並べ方は何通りあるか。`,
          answer: `${v} 通り`,
          steps: [
            { text: `文字は ${listed}。同じ文字どうしを入れかえても同じ並びになる。` },
            { text: `${L} 個をすべて区別したときの $${L}! = ⟦${fact(L)}⟧$ 通りでは、同じ文字の入れかえ（${reps.map(([ch, k]) => `${ch} は $${k}!$ 通り`).join("、")}）の分だけ同じ並びを重ねて数えているので`, math: `\\frac{${L}!}{${reps.map(([, k]) => `${k}!`).join(" \\, ")}} = ⟦${v}⟧` },
          ],
          check: { type: "count", kind: "letters", word, want: v },
        };
      },
    },
    {
      id: "at-least", name: "女子を少なくとも1人含む", b: 54,
      make({ m, f, n, r }) {
        const v = C(n, r) - C(m, r), W = f * C(n - 1, r - 1);
        return {
          question: `${n} 人の中から ${r} 人を選ぶとき、女子が少なくとも1人含まれる選び方は何通りあるか。`,
          answer: `${v} 通り`,
          steps: [
            { text: `「少なくとも1人」は、全体から「女子を1人も含まない（全員男子）」場合を除くと考える。` },
            { text: `全体は $${nCr(n, r)} = ⟦${C(n, r)}⟧$ 通り、全員男子は $${nCr(m, r)} = ⟦${C(m, r)}⟧$ 通り。` },
            { text: "よって", math: `${C(n, r)} - ${C(m, r)} = ⟦${v}⟧` },
          ],
          mistake: {
            claim: `先に女子を1人選び（${f} 通り）、残りの ${r - 1} 人を残りの ${n - 1} 人から選んで $${f} \\times ${nCr(n - 1, r - 1)}$`,
            wrong: `${W} 通り`,
            point: `女子が2人以上入る選び方を重ねて数えている（先に選んだ女子と後で選んだ女子を入れかえた選び方も別に数えてしまう）。全体から全員男子の場合を引く。`,
          },
          check: { type: "count", kind: "atLeast", m, f, r, want: v },
        };
      },
    },
    {
      id: "through", name: "途中の地点を通る最短経路", b: 57,
      make({ grid: { p, q, a, b } }) {
        const s1 = C(a + b, a), s2 = C(p - a + q - b, p - a), v = s1 * s2;
        return {
          question: `右の方向に ${p} 区画、上の方向に ${q} 区画の碁盤の目のような道で、左下の地点 S から右上の地点 G まで遠回りしないで行く。S から右へ ${a} 区画、上へ ${b} 区画の地点 P を通る道順は何通りあるか。`,
          answer: `${v} 通り`,
          steps: [
            { text: `S から P までは、右へ ${a} 回・上へ ${b} 回なので $${nCr(a + b, a)} = ⟦${s1}⟧$ 通り。` },
            { text: `P から G までは、右へ ${p - a} 回・上へ ${q - b} 回なので $${nCr(p - a + q - b, p - a)} = ⟦${s2}⟧$ 通り。` },
            { text: "積の法則より", math: `${s1} \\times ${s2} = ⟦${v}⟧` },
          ],
          check: { type: "count", kind: "through", p, q, a, b, want: v },
        };
      },
    },
    {
      id: "groups", name: "組分け", b: 60,
      make({ n }) {
        const sz = SIZES[n], named = fact(n) / sz.reduce((t, k) => t * fact(k), 1);
        const mult = Object.values(counts(sz.join(""))).filter((k) => k > 1)[0] || 1, v = named / fact(mult);
        const eq = sz.filter((k, _, arr) => arr.filter((x) => x === k).length > 1)[0];
        const cs = []; let left = n;
        for (const k of sz) { cs.push(nCr(left, k)); left -= k; }
        return {
          question: `${n} 人を、${sz.join(" 人、")} 人の3つの組に分ける。組に区別がある（組 X、Y、Z に、この順に ${sz.join(" 人、")} 人を入れる）場合と、組に区別がない場合の、分け方はそれぞれ何通りあるか。`,
          answer: `区別がある場合 ${named} 通り、区別がない場合 ${v} 通り`,
          steps: [
            { text: `組 X、Y、Z の順に人を選ぶと、積の法則より`, math: `${cs.join(" \\times ")} = ⟦${named}⟧` },
            { text: `組に区別がないとき、${eq} 人の組 ${mult} つは入れかえても同じ分け方になる。区別がある分け方では、その入れかえ $${mult}! = ⟦${fact(mult)}⟧$ 通りを別々に数えているので` , math: `${named} \\div ${fact(mult)} = ⟦${v}⟧` },
          ],
          mistake: {
            claim: `組に区別がなくても、順に選んでかけた $${cs.join(" \\times ")}$`,
            wrong: `${named} 通り`,
            point: `組に名前がないと、同じ人数（${eq} 人）の組を入れかえても同じ分け方になる。区別がある場合の数を $${mult}!$ で割る。`,
          },
          why: {
            question: `組に区別がない場合、区別がある場合の数を $${mult}!$ で割るのはなぜか。説明せよ。`,
            answer: `区別がない分け方1つに対して、同じ人数（${eq} 人）の ${mult} つの組に X、Y、Z の名前を付ける付け方が $${mult}!$ 通りあり、それぞれが区別がある分け方として別々に数えられている。つまり、区別がある分け方は区別がない分け方のちょうど $${mult}!$ 倍あるので、$${mult}!$ で割る。`,
            rubric: [
              { pts: 4, text: "同じ人数の組は入れかえても同じ分け方であることを述べている" },
              { pts: 3, text: `1つの分け方が $${mult}!$ 回ずつ数えられていることを述べている` },
              { pts: 3, text: "だから割ればよいと結論している" },
            ],
          },
          check: { type: "count", kind: "groups", n, sizes: sz, want: { named, v } },
        };
      },
    },
    {
      id: "comb-proof", name: "組合せの性質の証明", b: 64,
      make() {
        return {
          kind: "proof",
          question: "$1 \\le r \\le n - 1$ のとき、${}_n\\mathrm{C}_r = {}_{n-1}\\mathrm{C}_{r-1} + {}_{n-1}\\mathrm{C}_r$ が成り立つことを、$n$ 人の中から $r$ 人を選ぶ選び方を考えて証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$n$ 人の中の特定の1人を A とし、$r$ 人の選び方を「A を含むもの」と「A を含まないもの」に分ける。この2つは重ならず、合わせるとすべての選び方（${}_n\\mathrm{C}_r$ 通り）になる。" },
            { text: "A を含む選び方は、残りの $r - 1$ 人を A 以外の $n - 1$ 人から選ぶので", math: "⟦{}_{n-1}\\mathrm{C}_{r-1}⟧ \\text{ 通り}" },
            { text: "A を含まない選び方は、$r$ 人全員を A 以外の $n - 1$ 人から選ぶので", math: "⟦{}_{n-1}\\mathrm{C}_r⟧ \\text{ 通り}" },
            { text: "和の法則より、等式が成り立つ。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "特定の1人を含むか含まないかで、重なりなく2つに分けている" },
            { pts: 3, text: "含む選び方が ${}_{n-1}\\mathrm{C}_{r-1}$ 通りであることを示している" },
            { pts: 4, text: "含まない選び方が ${}_{n-1}\\mathrm{C}_r$ 通りで、和の法則で結論している" },
          ],
          check: { type: "combIdentity" },
        };
      },
    },
    {
      id: "no-side", name: "多角形と辺を共有しない三角形", b: 63,
      make({ N }) {
        const all = C(N, 3), two = N, one = N * (N - 4), v = all - two - one;
        return {
          question: `正${N}角形の ${N} 個の頂点のうち3個を結んでできる三角形のうち、正${N}角形と辺を共有しないものは何個あるか。`,
          answer: `${v} 個`,
          steps: [
            { text: `三角形は全部で $${nCr(N, 3)} = ⟦${all}⟧$ 個。ここから、正${N}角形と辺を共有するものを除く。` },
            { text: `2辺を共有する三角形は、となり合う3頂点で作るもので、まん中の頂点の選び方だけあるので ⟦${two}⟧ 個。` },
            { text: `1辺だけを共有する三角形は、共有する辺の選び方が ${N} 通り、残りの頂点はその辺の両端ととなり合う2頂点を除いた $${N} - 4 = ${N - 4}$ 通りなので $${N} \\times ${N - 4} = ⟦${one}⟧$ 個。` },
            { text: "よって", math: `${all} - ${two} - ${one} = ⟦${v}⟧` },
          ],
          check: { type: "count", kind: "noSide", N, want: v },
        };
      },
    },
  ],
};

for (const it of combTheme.items) {
  const make = it.make;
  it.make = (ctx) => { const p = make(ctx); return { ...p, steps: safeBlanks(p.steps) }; };
}

export default [combTheme];
