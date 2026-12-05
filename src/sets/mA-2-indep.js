// 数学A 場合の数と確率（mA-2）大問テーマ：独立な試行・反復試行
// さいころと硬貨・2つの袋（独立な試行）、n 回中 k 回、初めて勝つのが r 回目、少なくとも2回、3勝先取の勝負、勝負が決まる回、数直線上の点の移動、反復試行の確率の証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { Q } from "../lib/frac.js";
import { C, nCr, safeBlanks } from "./mA-2-perm.js";

const pw = (x, e) => { let r = new Q(1); for (let i = 0; i < e; i++) r = r.mul(x); return r; };
// (a/b)^e の TeX（e = 1 なら a/b、e = 0 なら書かない）
const powTex = (x, e) => (e === 0 ? "" : e === 1 ? x.tex() : `\\left(${x.tex()}\\right)^{${e}}`);
const term = (n, k, p, q) => [n === k || k === 0 ? "" : nCr(n, k), powTex(p, k), powTex(q, n - k)].filter(Boolean).join(" ");
const PROBS = [[1, 3], [2, 3], [1, 2], [2, 5], [3, 5], [1, 4], [3, 4]];
const EVENTS = [
  { name: "3の倍数の目", k: 2 }, { name: "偶数の目", k: 3 }, { name: "1の目", k: 1 }, { name: "5以上の目", k: 2 }, { name: "4以下の目", k: 4 },
];

const indepTheme = {
  id: "mA-2-set-indep",
  unitId: "mA-2",
  name: "独立な試行・反復試行",
  description: "さいころと硬貨・2つの袋（独立な試行）、n 回中 k 回起こる確率、初めて勝つ回、少なくとも2回、3勝先取の勝負、勝負が決まる回、数直線上の点の移動、反復試行の確率の証明まで",
  build(r) {
    const [a, b] = r.pick(PROBS), n = r.int(4, 6), wn = r.int(4, 6);
    const xs = []; for (let x = -(wn - 2); x <= wn - 2; x += 2) xs.push(x);
    return {
      p: [a, b],
      n, k: r.int(1, n - 1),
      first: r.int(2, 4),
      ev: r.pick(EVENTS),
      bags: [r.int(1, 5), r.int(1, 5), r.int(1, 5), r.int(1, 5)],
      walk: { n: wn, x: r.pick(xs) },
    };
  },
  intro: ({ p: [a, b] }) => `A と B が何回か試合をする。1回の試合で A が勝つ確率は $${new Q(a, b).tex()}$ で、引き分けはなく、各試合の結果はほかの試合の結果に影響しないものとする。次の問いに答えよ。`,
  items: [
    {
      id: "dice-coin", name: "さいころと硬貨（独立な試行）", b: 36,
      make({ ev: { name, k } }) {
        const pd = new Q(k, 6), v = pd.mul(new Q(1, 2)).tex();
        return {
          question: `1個のさいころと1枚の硬貨を同時に投げるとき、さいころは${name}が出て、硬貨は表が出る確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: `さいころを投げる試行と硬貨を投げる試行は、互いの結果に影響しない（独立）。` },
            { text: `さいころで${name}が出る確率は $⟦${pd.tex()}⟧$、硬貨で表が出る確率は $\\frac{1}{2}$。` },
            { text: "独立な試行の確率は積になるので", math: `${pd.tex()} \\times \\frac{1}{2} = ⟦${v}⟧` },
          ],
          check: { type: "trials", kind: "diceCoin", ev: name, want: v },
        };
      },
    },
    {
      id: "bags", name: "2つの袋から1個ずつ", b: 42,
      make({ bags: [r1, w1, r2, w2] }) {
        const t1 = r1 + w1, t2 = r2 + w2, v = new Q(r1 * r2 + w1 * w2, t1 * t2).tex(), W = new Q(r1 * r2, t1 * t2).tex();
        const rr = new Q(r1, t1).mul(new Q(r2, t2)), ww = new Q(w1, t1).mul(new Q(w2, t2));
        return {
          question: `袋 X には赤玉 ${r1} 個と白玉 ${w1} 個、袋 Y には赤玉 ${r2} 個と白玉 ${w2} 個が入っている。X、Y から1個ずつ玉を取り出すとき、2個が同じ色である確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: "X から取り出す試行と Y から取り出す試行は独立。「同じ色」は「2個とも赤」と「2個とも白」に分かれ、この2つは同時には起こらない（排反）。" },
            { text: "2個とも赤：", math: `\\frac{${r1}}{${t1}} \\times \\frac{${r2}}{${t2}} = ⟦${rr.tex()}⟧` },
            { text: "2個とも白：", math: `\\frac{${w1}}{${t1}} \\times \\frac{${w2}}{${t2}} = ⟦${ww.tex()}⟧` },
            { text: "加法定理より、2つの確率を足して", math: `(\\text{2個とも赤}) + (\\text{2個とも白}) = ⟦${v}⟧` },
          ],
          mistake: {
            claim: "同じ色になるのは2個とも赤のときと考えて、赤の確率どうしをかけた値",
            wrong: `$${W}$`,
            point: "「同じ色」には「2個とも白」の場合もある。2つの場合は排反なので、それぞれの確率を足す。",
          },
          check: { type: "trials", kind: "bags", bags: [r1, w1, r2, w2], want: v },
        };
      },
    },
    {
      id: "exact", name: "n 試合中ちょうど k 回勝つ（反復試行）", b: 46,
      make({ p: [a, b], n, k }) {
        const p = new Q(a, b), q = new Q(b - a, b), one = pw(p, k).mul(pw(q, n - k)), v = one.mul(new Q(C(n, k))).tex();
        return {
          question: `${n} 回試合をするとき、A がちょうど ${k} 回勝つ確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: `A が負ける確率は $1 - ${p.tex()} = ${q.tex()}$。` },
            { text: `たとえば「最初の ${k} 回勝ち、残りの ${n - k} 回負ける」順番になる確率は $${powTex(p, k)} ${powTex(q, n - k)} = ⟦${one.tex()}⟧$。` },
            { text: `${n} 回のうちどの ${k} 回で勝つかは $${nCr(n, k)} = ⟦${C(n, k)}⟧$ 通りあり、どの順番でも確率は同じなので`, math: `${term(n, k, p, q)} = ⟦${v}⟧` },
          ],
          mistake: {
            claim: `勝つ確率を ${k} 回、負ける確率を ${n - k} 回かけた $${powTex(p, k)} ${powTex(q, n - k)}$`,
            wrong: `$${one.tex()}$`,
            point: `それは勝ち負けの順番を1つに決めたときの確率。${n} 回のうちどの ${k} 回で勝つかが $${nCr(n, k)}$ 通りあるので、その数をかける。`,
          },
          check: { type: "trials", kind: "exact", p: [a, b], n, k, want: v },
        };
      },
    },
    {
      id: "first-win", name: "初めて勝つのが r 試合目", b: 49,
      make({ p: [a, b], first: r }) {
        const p = new Q(a, b), q = new Q(b - a, b), v = pw(q, r - 1).mul(p).tex();
        return {
          question: `試合を続けて行うとき、A が初めて勝つのが ${r} 試合目である確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: `「初めて勝つのが ${r} 試合目」は、1〜${r - 1} 試合目がすべて負けで、${r} 試合目に勝つこと。順番は1通りに決まっている。` },
            { text: "各試合は独立なので", math: `${powTex(q, r - 1)} \\times ${p.tex()} = ⟦${v}⟧` },
          ],
          check: { type: "trials", kind: "firstAt", p: [a, b], r, want: v },
        };
      },
    },
    {
      id: "at-least-two", name: "少なくとも2回勝つ", b: 54,
      make({ p: [a, b], n }) {
        const p = new Q(a, b), q = new Q(b - a, b), z = pw(q, n), o = pw(q, n - 1).mul(p).mul(new Q(n));
        const v = new Q(1).sub(z).sub(o).tex();
        return {
          question: `${n} 回試合をするとき、A が少なくとも2回勝つ確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: "余事象「勝つのが0回または1回」の確率を求めて、1から引く。" },
            { text: "0回勝つ（全部負ける）：", math: `${powTex(q, n)} = ⟦${z.tex()}⟧` },
            { text: "ちょうど1回勝つ：", math: `${nCr(n, 1)} \\, ${p.tex()} ${powTex(q, n - 1)} = ⟦${o.tex()}⟧` },
            { text: "よって", math: `1 - \\left\\{(\\text{0回}) + (\\text{1回})\\right\\} = ⟦${v}⟧` },
          ],
          check: { type: "trials", kind: "atLeast2", p: [a, b], n, want: v },
        };
      },
    },
    {
      id: "ends-at-4", name: "勝負が4試合目で決まる", b: 56,
      make({ p: [a, b] }) {
        const p = new Q(a, b), q = new Q(b - a, b), Aw = pw(p, 3).mul(q).mul(new Q(3)), Bw = pw(q, 3).mul(p).mul(new Q(3)), v = Aw.add(Bw).tex();
        return {
          question: "先に3回勝った方を優勝とする（優勝が決まったら試合をやめる）。ちょうど4試合目で優勝が決まる確率を求めよ。",
          answer: `$${v}$`,
          steps: [
            { text: "4試合目で決まるのは、3試合目までに一方が2勝1敗で、4試合目にその人が勝つ場合。" },
            { text: "A が優勝する場合：3試合目までに A が2勝1敗（$" + nCr(3, 2) + "$ 通りの順番）で、4試合目に A が勝つので", math: `${nCr(3, 2)} \\, ${powTex(p, 2)} ${q.tex()} \\times ${p.tex()} = ⟦${Aw.tex()}⟧` },
            { text: "B が優勝する場合も同じように", math: `${nCr(3, 2)} \\, ${powTex(q, 2)} ${p.tex()} \\times ${q.tex()} = ⟦${Bw.tex()}⟧` },
            { text: "2つは排反なので、足して", math: `(\\text{A が優勝}) + (\\text{B が優勝}) = ⟦${v}⟧` },
          ],
          check: { type: "trials", kind: "endsAt4", p: [a, b], want: v },
        };
      },
    },
    {
      id: "series", name: "3勝先取で A が優勝する", b: 59,
      make({ p: [a, b] }) {
        const p = new Q(a, b), q = new Q(b - a, b);
        const t3 = pw(p, 3), t4 = pw(p, 3).mul(q).mul(new Q(3)), t5 = pw(p, 3).mul(pw(q, 2)).mul(new Q(6));
        const v = t3.add(t4).add(t5).tex(), W = pw(p, 3).mul(pw(q, 2)).mul(new Q(10)).tex();
        return {
          question: "先に3回勝った方を優勝とする（優勝が決まったら試合をやめる）。A が優勝する確率を求めよ。",
          answer: `$${v}$`,
          steps: [
            { text: "A が優勝する試合数（3・4・5試合目）で場合分けする。どの場合も、最後の試合は A が勝つ。" },
            { text: "3試合で優勝（3連勝）：", math: `${powTex(p, 3)} = ⟦${t3.tex()}⟧` },
            { text: "4試合で優勝（3試合目までに2勝1敗、4試合目に勝つ）：", math: `${nCr(3, 2)} \\, ${powTex(p, 2)} ${q.tex()} \\times ${p.tex()} = ⟦${t4.tex()}⟧` },
            { text: "5試合で優勝（4試合目までに2勝2敗、5試合目に勝つ）：", math: `${nCr(4, 2)} \\, ${powTex(p, 2)} ${powTex(q, 2)} \\times ${p.tex()} = ⟦${t5.tex()}⟧` },
            { text: "3つの場合は排反なので", math: `(\\text{3試合}) + (\\text{4試合}) + (\\text{5試合}) = ⟦${v}⟧` },
          ],
          mistake: {
            claim: `5試合のうち3回勝てばよいと考えて、$${nCr(5, 3)} ${powTex(p, 3)} ${powTex(q, 2)}$`,
            wrong: `$${W}$`,
            point: "優勝が決まったら試合をやめるので、5試合目まで行くとは限らない。また、3連勝や3勝1敗で決まる場合もある。何試合目で優勝するかで場合分けし、最後の試合は A が勝つことに注意する。",
          },
          check: { type: "trials", kind: "series", p: [a, b], want: v },
        };
      },
    },
    {
      id: "walk", name: "数直線上の点の移動", b: 62,
      make({ p: [a, b], walk: { n, x } }) {
        const p = new Q(a, b), q = new Q(b - a, b), u = (n + x) / 2, v = pw(p, u).mul(pw(q, n - u)).mul(new Q(C(n, u))).tex();
        return {
          question: `数直線上の原点に点 P がある。A と B が1回試合をするごとに、A が勝てば P を正の向きに 1、B が勝てば負の向きに 1 だけ動かす。${n} 回試合をした後に P が座標 ${x} の点にある確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: `A が勝つ回数を $m$ とすると、B が勝つ回数は $${n} - m$ で、P の座標は $m - (${n} - m) = 2m - ${n}$。` },
            { text: `$2m - ${n} = ${x}$ より $m = ⟦${u}⟧$。つまり ${n} 回中 A がちょうど ${u} 回勝つ確率を求めればよい。` },
            { text: "反復試行の確率より", math: `${term(n, u, p, q)} = ⟦${v}⟧` },
          ],
          why: {
            question: `P が座標 ${x} にあるかどうかが、試合の勝ち負けの順番によらず、A の勝った回数だけで決まるのはなぜか。説明せよ。`,
            answer: `P の座標は、正の向きに動いた回数（A の勝ち数）から負の向きに動いた回数（B の勝ち数）を引いたもので、足し算は順番を入れかえても値が変わらないから。A の勝ち数を $m$ とすると座標は $2m - ${n}$ となり、$m$ だけで決まる。`,
            rubric: [
              { pts: 4, text: "座標が（正の向きの回数）−（負の向きの回数）で表されることを述べている" },
              { pts: 3, text: "動く順番を変えても和が変わらないことを述べている" },
              { pts: 3, text: `座標を $2m - ${n}$ のように A の勝ち数で表している` },
            ],
          },
          check: { type: "trials", kind: "walk", p: [a, b], n, x, want: v },
        };
      },
    },
    {
      id: "repeat-proof", name: "反復試行の確率の証明", b: 65,
      make() {
        return {
          kind: "proof",
          question: "1回の試行で事象 $E$ が起こる確率を $p$ とし、$q = 1 - p$ とする。この試行を $n$ 回くり返すとき、$E$ がちょうど $r$ 回起こる確率が ${}_n\\mathrm{C}_r \\, p^r q^{n-r}$ であることを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$n$ 回のうち $E$ が起こる回を決めると、起こり方が1つ決まる。たとえば最初の $r$ 回だけ $E$ が起こる起こり方の確率は、各回が独立なので", math: "\\underbrace{p \\times \\cdots \\times p}_{r \\text{ 個}} \\times \\underbrace{q \\times \\cdots \\times q}_{n - r \\text{ 個}} = ⟦p^r q^{n-r}⟧" },
            { text: "$E$ が起こる回が別の $r$ 回でも、かける $p$ と $q$ の個数は同じなので、確率はどれも $p^r q^{n-r}$。" },
            { text: "$E$ が起こる $r$ 回の選び方は $⟦{}_n\\mathrm{C}_r⟧$ 通りあり、これらの起こり方は互いに排反。" },
            { text: "加法定理より、求める確率は ${}_n\\mathrm{C}_r \\, p^r q^{n-r}$。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "起こる回を決めた1つの起こり方の確率を、独立性から $p^r q^{n-r}$ と求めている" },
            { pts: 3, text: "どの $r$ 回を選んでも確率が同じであることを述べている" },
            { pts: 4, text: "選び方が ${}_n\\mathrm{C}_r$ 通りで互いに排反なので足せることを述べている" },
          ],
          check: { type: "trialsIdentity" },
        };
      },
    },
  ],
};

for (const it of indepTheme.items) {
  const make = it.make;
  it.make = (ctx) => { const p = make(ctx); return { ...p, steps: safeBlanks(p.steps) }; };
}

export default [indepTheme];
