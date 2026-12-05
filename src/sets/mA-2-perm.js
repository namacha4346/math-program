// 数学A 場合の数と確率（mA-2）大問テーマ：順列
// 1列に並べる、選んで並べる、両端の条件、隣り合う・隣り合わない、数字を並べた整数・偶数、円順列、重複順列（部屋分け）、公式の証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）

const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const P = (n, r) => (r === 0 ? 1 : n * P(n - 1, r - 1));
const C = (n, r) => P(n, r) / fact(r);
const nPr = (n, r) => `{}_{${n}}\\mathrm{P}_{${r}}`;
const nCr = (n, r) => `{}_{${n}}\\mathrm{C}_{${r}}`;
const ROLES = { 2: "委員長・副委員長", 3: "委員長・副委員長・書記" };

// 空欄の候補 ⟦x⟧ のうち、x（3文字以上）が解説のほかの場所にも出ているものは空欄にしない（答えが見えてしまうため）
function safeBlanks(steps) {
  const all = steps.map((s) => `${s.text} ${s.math || ""}`).join(" ");
  const fix = (str) => str && str.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && all.replace(whole, "").includes(x) ? x : whole));
  return steps.map((s) => ({ ...s, text: fix(s.text), ...(s.math ? { math: fix(s.math) } : {}) }));
}

const permTheme = {
  id: "mA-2-set-perm",
  unitId: "mA-2",
  name: "順列",
  description: "1列に並ぶ・選んで並べる、両端の条件、隣り合う・隣り合わない、数字のカードで整数・偶数を作る、円形に座る、部屋分け（重複順列）、順列の性質の証明まで",
  build(r) {
    const m = r.int(2, 4), f = r.int(2, 3);
    return { m, f, n: m + f, role: r.pick([2, 3]), dig: { k: r.int(4, 6), d: r.pick([3, 4]) } };
  },
  intro: ({ m, f, n }) => `男子 ${m} 人と女子 ${f} 人の、合わせて ${n} 人のグループがある。${n} 人はすべて区別する。次の問いに答えよ。`,
  items: [
    {
      id: "line-all", name: "全員が1列に並ぶ", b: 36,
      make({ n }) {
        return {
          question: `${n} 人全員が1列に並ぶとき、並び方は何通りあるか。`,
          answer: `${fact(n)} 通り`,
          steps: [
            { text: `左端から順に決めると、1番目は ${n} 通り、2番目は残りの ${n - 1} 通り、…と1通りずつ減っていく。` },
            { text: "積の法則より", math: `${n}! = ${Array.from({ length: n }, (_, i) => n - i).join(" \\times ")} = ⟦${fact(n)}⟧` },
          ],
          check: { type: "count", kind: "line", n, want: fact(n) },
        };
      },
    },
    {
      id: "choose-arrange", name: "選んで並べる（役員を選ぶ）", b: 40,
      make({ n, role }) {
        const v = P(n, role);
        return {
          question: `${n} 人の中から${ROLES[role]}を1人ずつ選ぶ。選び方は何通りあるか。ただし、1人が2つ以上の役を兼ねることはないものとする。`,
          answer: `${v} 通り`,
          steps: [
            { text: `役には区別があるので、${n} 人から ${role} 人を選んで1列に並べる順列と同じ。` },
            { text: "よって", math: `${nPr(n, role)} = ${Array.from({ length: role }, (_, i) => n - i).join(" \\times ")} = ⟦${v}⟧` },
          ],
          mistake: {
            claim: `${n} 人から ${role} 人を選ぶので、組合せの $${nCr(n, role)}$`,
            wrong: `${C(n, role)} 通り`,
            point: `役には区別があり、同じ ${role} 人でも役の割り当てが違えば別の選び方になる。並べ方まで数える順列 $${nPr(n, role)}$ を使う（$${nCr(n, role)}$ はその ${role}! 分の 1）。`,
          },
          check: { type: "count", kind: "pick", n, r: role, want: v },
        };
      },
    },
    {
      id: "ends", name: "両端が女子", b: 45,
      make({ m, f, n }) {
        const v = P(f, 2) * fact(n - 2), W = C(f, 2) * fact(n - 2);
        return {
          question: `${n} 人全員が1列に並ぶとき、両端が女子になる並び方は何通りあるか。`,
          answer: `${v} 通り`,
          steps: [
            { text: `まず両端に女子を並べる。左端・右端は区別されるので $${nPr(f, 2)} = ⟦${P(f, 2)}⟧$ 通り。` },
            { text: `残りの ${n - 2} 人を間に並べるのは $${n - 2}! = ⟦${fact(n - 2)}⟧$ 通り。` },
            { text: "積の法則より", math: `${P(f, 2)} \\times ${fact(n - 2)} = ⟦${v}⟧` },
          ],
          mistake: {
            claim: `両端に入る女子2人の選び方は $${nCr(f, 2)}$ 通りなので、$${nCr(f, 2)} \\times ${n - 2}!$`,
            wrong: `${W} 通り`,
            point: "左端と右端は別の場所なので、選んだ2人の入れかえも別の並び方になる。両端は組合せではなく順列 $" + nPr(f, 2) + "$ で数える。",
          },
          check: { type: "count", kind: "ends", m, f, want: v },
        };
      },
    },
    {
      id: "adjacent", name: "女子が全員隣り合う", b: 48,
      make({ m, f, n }) {
        const v = fact(m + 1) * fact(f);
        return {
          question: `${n} 人全員が1列に並ぶとき、女子 ${f} 人が${f === 2 ? "" : "全員"}隣り合う並び方は何通りあるか。`,
          answer: `${v} 通り`,
          steps: [
            { text: `女子 ${f} 人をひとまとめにして1人とみると、男子 ${m} 人と合わせて ${m + 1} 人の並び方で $${m + 1}! = ⟦${fact(m + 1)}⟧$ 通り。` },
            { text: `そのそれぞれで、まとめた女子 ${f} 人の中の並び方が $${f}! = ⟦${fact(f)}⟧$ 通りある。` },
            { text: "積の法則より", math: `${fact(m + 1)} \\times ${fact(f)} = ⟦${v}⟧` },
          ],
          mistake: {
            claim: `女子をひとまとめにして ${m + 1} 人の並び方を数えた $${m + 1}!$`,
            wrong: `${fact(m + 1)} 通り`,
            point: `ひとまとめにした女子 ${f} 人の中でも、並ぶ順番が $${f}!$ 通りある。これをかけ忘れている。`,
          },
          check: { type: "count", kind: "adj", m, f, want: v },
        };
      },
    },
    {
      id: "digits", name: "数字のカードで整数を作る", b: 50,
      make({ dig: { k, d } }) {
        const v = k * P(k, d - 1), W = P(k + 1, d);
        const cards = Array.from({ length: k + 1 }, (_, i) => i).join("、");
        return {
          question: `${k + 1} 枚のカード ${cards} から ${d} 枚を取り出して並べ、${d} 桁の整数を作る。整数は何個できるか。`,
          answer: `${v} 個`,
          steps: [
            { text: `最高位（${d === 3 ? "百" : "千"}の位）には 0 を置けないので、0 以外の ⟦${k}⟧ 通り。` },
            { text: `残りの ${d - 1} 桁には、残りの ${k} 枚（0 を含む）から ${d - 1} 枚を並べるので $${nPr(k, d - 1)} = ⟦${P(k, d - 1)}⟧$ 通り。` },
            { text: "よって", math: `${k} \\times ${P(k, d - 1)} = ⟦${v}⟧` },
          ],
          mistake: {
            claim: `${k + 1} 枚から ${d} 枚を並べるので $${nPr(k + 1, d)}$`,
            wrong: `${W} 個`,
            point: `最高位が 0 の並べ方（たとえば ${["0", ...Array.from({ length: d - 1 }, (_, i) => String(i + 1))].join("")}）は ${d} 桁の整数にならない。最高位に 0 を置かない条件を先に考える。`,
          },
          check: { type: "count", kind: "digits", k, d, want: v },
        };
      },
    },
    {
      id: "not-adjacent", name: "女子どうしが隣り合わない", b: 53,
      make({ m, f, n }) {
        const v = fact(m) * P(m + 1, f);
        return {
          question: `${n} 人全員が1列に並ぶとき、女子どうしが隣り合わない並び方は何通りあるか。`,
          answer: `${v} 通り`,
          steps: [
            { text: `まず男子 ${m} 人を1列に並べる。$${m}! = ⟦${fact(m)}⟧$ 通り。` },
            { text: `男子の間と両端の、合わせて ⟦${m + 1}⟧ か所のすき間から ${f} か所を選んで女子を1人ずつ入れれば、女子どうしは隣り合わない。女子の入れ方は $${nPr(m + 1, f)} = ⟦${P(m + 1, f)}⟧$ 通り。` },
            { text: "積の法則より", math: `${fact(m)} \\times ${P(m + 1, f)} = ⟦${v}⟧` },
          ],
          why: {
            question: "女子どうしが隣り合わない並び方を数えるとき、先に男子を並べてから、そのすき間に女子を入れるのはなぜか。説明せよ。",
            answer: "女子を男子の間か両端のすき間に1人ずつ入れれば、女子と女子の間には必ず男子がいるので隣り合わない。逆に、女子どうしが隣り合わない並び方は、どれも男子の並びのすき間に女子が1人ずつ入った形になっている。そのため、条件を満たす並び方を漏れなく重複なく数えられる。",
            rubric: [
              { pts: 4, text: "すき間に1人ずつ入れると女子どうしが隣り合わないことを述べている" },
              { pts: 4, text: "条件を満たす並び方がすべてこの形になる（漏れがない）ことを述べている" },
              { pts: 2, text: "重複なく数えられることを述べている" },
            ],
          },
          check: { type: "count", kind: "nonadj", m, f, want: v },
        };
      },
    },
    {
      id: "rooms2", name: "2つの部屋に分ける（重複順列）", b: 56,
      make({ n }) {
        const v = 2 ** n - 2, W = n * n;
        return {
          question: `${n} 人を2つの部屋 X、Y に入れる。どちらの部屋にも少なくとも1人は入るような入れ方は何通りあるか。`,
          answer: `${v} 通り`,
          steps: [
            { text: `1人ずつ X か Y かを選ぶので、空の部屋があってもよい入れ方は $2^{${n}} = ⟦${2 ** n}⟧$ 通り（重複順列）。` },
            { text: "このうち、全員が X に入る場合と全員が Y に入る場合の ⟦2⟧ 通りは、空の部屋ができるので除く。" },
            { text: "よって", math: `${2 ** n} - 2 = ⟦${v}⟧` },
          ],
          mistake: {
            claim: `${n} 人を2つの部屋に入れるので、$${n}^2$`,
            wrong: `${W} 通り`,
            point: `部屋を選ぶのは ${n} 人のそれぞれで、1人につき2通り。$2 \\times 2 \\times \\cdots$（${n} 個）$= 2^{${n}}$ で、底と指数が逆になっている。そのうえで空の部屋ができる2通りを除く。`,
          },
          check: { type: "count", kind: "rooms", n, k: 2, want: v },
        };
      },
    },
    {
      id: "circle", name: "円形に座る（円順列）", b: 58,
      make({ n }) {
        const all = fact(n - 1), v = 2 * fact(n - 2);
        return {
          question: `${n} 人が円形のテーブルのまわりに等間隔に座る。回転して同じになる座り方は同じものとみなすとき、座り方は全部で何通りあるか。また、そのうち特定の2人 A、B が隣り合う座り方は何通りあるか。`,
          answer: `全部で ${all} 通り、A と B が隣り合うのは ${v} 通り`,
          steps: [
            { text: `1人を固定して残りの ${n - 1} 人を並べると考えて、円順列は $(${n} - 1)! = ⟦${all}⟧$ 通り。` },
            { text: `A と B をひとまとめにすると、${n - 1} 人の円順列で $(${n - 1} - 1)! = ⟦${fact(n - 2)}⟧$ 通り。` },
            { text: "A と B の並び方（A が右か左か）が2通りあるので", math: `${fact(n - 2)} \\times 2 = ⟦${v}⟧` },
          ],
          check: { type: "count", kind: "circle", n, want: { all, adj: v } },
        };
      },
    },
    {
      id: "even", name: "偶数を作る（場合分け）", b: 60,
      make({ dig: { k, d } }) {
        const ev = Math.floor(k / 2); // 0 以外の偶数のカードの枚数
        const z = P(k, d - 1), nz = ev * (k - 1) * P(k - 1, d - 2), v = z + nz;
        const evens = Array.from({ length: ev }, (_, i) => 2 * (i + 1)).join("、");
        const cards = Array.from({ length: k + 1 }, (_, i) => i).join("、");
        return {
          question: `${k + 1} 枚のカード ${cards} から ${d} 枚を取り出して並べ、${d} 桁の整数を作る。偶数は何個できるか。`,
          answer: `${v} 個`,
          steps: [
            { text: "一の位が 0 かどうかで、最高位に置けるカードの枚数が変わるので場合分けする。" },
            { text: `一の位が 0 のとき：残りの ${d - 1} 桁に残り ${k} 枚から並べて $${nPr(k, d - 1)} = ⟦${z}⟧$ 通り。` },
            { text: `一の位が ${evens} のいずれか（${ev} 通り）のとき：最高位は 0 と一の位のカードを除いた ${k - 1} 通り、残りの ${d - 2} 桁は残り ${k - 1} 枚から並べて $${nPr(k - 1, d - 2)}$ 通り。`, math: `${ev} \\times ${k - 1} \\times ${P(k - 1, d - 2)} = ⟦${nz}⟧` },
            { text: "和の法則より", math: `${z} + ${nz} = ⟦${v}⟧` },
          ],
          check: { type: "count", kind: "even", k, d, want: v },
        };
      },
    },
    {
      id: "perm-proof", name: "順列の性質の証明", b: 64,
      make() {
        return {
          kind: "proof",
          question: "$2 \\le r < n$ のとき、${}_n\\mathrm{P}_r = {}_{n-1}\\mathrm{P}_r + r \\cdot {}_{n-1}\\mathrm{P}_{r-1}$ が成り立つことを、異なる $n$ 個のものから $r$ 個を取り出して並べる順列を考えて証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$n$ 個のものの中の特定の1個を $a$ とし、$r$ 個の並びを「$a$ を含まないもの」と「$a$ を含むもの」に分ける。この2つは重ならず、合わせるとすべての並び（${}_n\\mathrm{P}_r$ 通り）になる。" },
            { text: "$a$ を含まない並びは、$a$ 以外の $n - 1$ 個から $r$ 個を並べるので", math: "⟦{}_{n-1}\\mathrm{P}_r⟧ \\text{ 通り}" },
            { text: "$a$ を含む並びは、$a$ を置く位置が $⟦r⟧$ 通りあり、残りの $r - 1$ か所に $a$ 以外の $n - 1$ 個から並べるので", math: "r \\times ⟦{}_{n-1}\\mathrm{P}_{r-1}⟧ \\text{ 通り}" },
            { text: "和の法則より、等式が成り立つ。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "特定の1個を含むか含まないかで、重なりなく2つに分けている" },
            { pts: 3, text: "含まない並びが ${}_{n-1}\\mathrm{P}_r$ 通りであることを示している" },
            { pts: 4, text: "含む並びが $r \\cdot {}_{n-1}\\mathrm{P}_{r-1}$ 通りであることを、位置の選び方とあわせて示している" },
          ],
          check: { type: "permIdentity" },
        };
      },
    },
    {
      id: "rooms3", name: "3つの部屋に分ける（空き部屋なし）", b: 67,
      make({ n }) {
        const all = 3 ** n, one = 3 * (2 ** n - 2), v = all - one - 3;
        return {
          question: `${n} 人を3つの部屋 X、Y、Z に入れる。どの部屋にも少なくとも1人は入るような入れ方は何通りあるか。`,
          answer: `${v} 通り`,
          steps: [
            { text: `空の部屋があってもよい入れ方は $3^{${n}} = ⟦${all}⟧$ 通り。ここから、空の部屋がある入れ方を除く。` },
            { text: `ちょうど1つの部屋が空：空の部屋の選び方が3通り、残り2部屋にどちらも空でないように入れるのが $2^{${n}} - 2$ 通りなので $3 \\times (2^{${n}} - 2) = ⟦${one}⟧$ 通り。` },
            { text: "ちょうど2つの部屋が空（全員が1つの部屋）：⟦3⟧ 通り。" },
            { text: "よって", math: `${all} - ${one} - 3 = ⟦${v}⟧` },
          ],
          why: {
            question: `空の部屋がある入れ方を「X が空の場合 $2^{${n}}$ 通り」として3倍し、$3^{${n}} - 3 \\cdot 2^{${n}}$ と計算すると正しい答えにならない。その理由を説明せよ。`,
            answer: `「X が空の場合 $2^{${n}}$ 通り」には、全員が Y に入る場合のように、X と Z の2つが空になる入れ方も含まれる。こうした入れ方は「X が空」と「Z が空」の両方で数えられるので、3倍すると2回ずつ数えてしまい、引きすぎになる。`,
            rubric: [
              { pts: 4, text: "2つの部屋が空になる入れ方が、複数の場合に重複して含まれることを述べている" },
              { pts: 3, text: "その結果、引きすぎになることを述べている" },
              { pts: 3, text: "具体例（全員が1つの部屋に入る場合など）を挙げている" },
            ],
          },
          check: { type: "count", kind: "rooms", n, k: 3, want: v },
        };
      },
    },
  ],
};

for (const it of permTheme.items) {
  const make = it.make;
  it.make = (ctx) => { const p = make(ctx); return { ...p, steps: safeBlanks(p.steps) }; };
}

export { fact, P, C, nPr, nCr, safeBlanks };
export default [permTheme];
