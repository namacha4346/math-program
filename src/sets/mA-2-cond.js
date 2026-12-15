// 数学A 場合の数と確率（mA-2）大問テーマ：条件付き確率と期待値
// 表から条件付き確率、くじを引く順番、乗法定理、さいころの条件付き確率、検査の文章題、得点・賞金の期待値、最大値・最小値の期待値、参加するか判断、乗法定理の証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { Q } from "../lib/frac.js";
import { safeBlanks } from "./mA-2-perm.js";

const q = (a, b = 1) => new Q(a, b).tex();
// 2個・3個のさいころの最大値・最小値の期待値（解説用の各値の個数）
function maxMinCounts(n, kind) {
  const out = [];
  for (let k = 1; k <= 6; k++) {
    const le = kind === "max" ? k ** n - (k - 1) ** n : (7 - k) ** n - (6 - k) ** n;
    out.push([k, le]);
  }
  return out;
}

const condTheme = {
  id: "mA-2-set-cond",
  unitId: "mA-2",
  name: "条件付き確率と期待値",
  description: "表から条件付き確率、くじを引く順番、乗法定理、さいころの条件付き確率、検査の文章題、得点・賞金の期待値、最大値・最小値の期待値、参加するかの判断、乗法定理の証明まで",
  build(r) {
    const m = r.int(15, 25), f = r.int(15, 25), n = r.int(8, 12), w = r.int(2, 4);
    const x = r.int(1, 2), y = r.int(2, 5), N = r.pick([20, 50, 100]);
    // 誤り指摘の答え g1 / (g1 + g2) が正しい答え g1 / m と同じにならないように g1 + g2 ≠ m
    let g1, g2; do { g1 = r.int(3, m - 3); g2 = r.int(3, f - 3); } while (g1 + g2 === m);
    return {
      tbl: { m, f, g1, g2 },
      lot: { n, w },
      dk: r.int(3, 5),
      prize: { N, x, y, a: r.pick([1000, 2000, 5000]), b: r.pick([100, 200, 500]) },
      cost: r.chance(0.5),
      T: r.int(8, 10),
      bay: { a: r.pick([1, 2, 5, 10]), s: r.pick([90, 95, 98]), fp: r.pick([2, 5, 10]) },
      mm: { n: r.pick([2, 3]), kind: r.pick(["max", "min"]) },
    };
  },
  intro: () => "どの場合も、それぞれの起こり方は同様に確からしいとする。事象 $A$ が起こったときに事象 $B$ が起こる条件付き確率を $P_A(B)$ で表す。次の問いに答えよ。",
  items: [
    {
      id: "table", name: "表から条件付き確率", b: 40,
      make({ tbl: { m, f, g1, g2 } }) {
        const v = q(g1, m), W = q(g1, g1 + g2);
        return {
          question: `あるクラスの生徒は、男子 ${m} 人（そのうち眼鏡をかけている人 ${g1} 人）、女子 ${f} 人（そのうち眼鏡をかけている人 ${g2} 人）である。このクラスから1人を選ぶとき、選んだ人が男子であったときに、その人が眼鏡をかけている条件付き確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: "「男子である」を事象 $A$、「眼鏡をかけている」を事象 $B$ とする。$A$ が起こったときは、男子だけを全体と考えればよい。" },
            { text: `$n(A) = ⟦${m}⟧$、$n(A \\cap B) = ⟦${g1}⟧$ なので`, math: `P_A(B) = \\frac{n(A \\cap B)}{n(A)} = \\frac{${g1}}{${m}} = ⟦${v}⟧` },
          ],
          mistake: {
            claim: `眼鏡をかけている ${g1 + g2} 人のうち男子が ${g1} 人なので、$\\frac{${g1}}{${g1 + g2}}$`,
            wrong: `$${W}$`,
            point: "それは「眼鏡をかけている人を選んだとき、その人が男子である確率」$P_B(A)$。条件（男子であった）の側を全体にして、男子のうち眼鏡をかけている割合を求める。",
          },
          check: { type: "cond", kind: "table", m, f, g1, g2, want: v },
        };
      },
    },
    {
      id: "order", name: "くじを引く順番", b: 44,
      make({ lot: { n, w } }) {
        const hh = new Q(w, n).mul(new Q(w - 1, n - 1)), mh = new Q(n - w, n).mul(new Q(w, n - 1)), v = q(w, n), W = q(w - 1, n - 1);
        return {
          question: `${n} 本のくじの中に当たりが ${w} 本ある。A、B の2人がこの順に1本ずつ引く（引いたくじはもとに戻さない）。B が当たる確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: "A が当たるかはずれるかで場合分けする。" },
            { text: "A が当たり、B も当たる：", math: `\\frac{${w}}{${n}} \\times \\frac{${w - 1}}{${n - 1}} = ⟦${hh.tex()}⟧` },
            { text: "A がはずれ、B が当たる：", math: `\\frac{${n - w}}{${n}} \\times \\frac{${w}}{${n - 1}} = ⟦${mh.tex()}⟧` },
            { text: "2つは排反なので、足して", math: `(\\text{A が当たり B も当たる}) + (\\text{A がはずれ B が当たる}) = ⟦${v}⟧` },
            { text: "B が当たる確率は、A が当たる確率と同じになり、引く順番によらない。" },
          ],
          mistake: {
            claim: `A が先に1本引いて当たりが1本減るので、$\\frac{${w} - 1}{${n} - 1}$`,
            wrong: `$${W}$`,
            point: "それは A が当たったとき（条件付き）の確率。A がはずれることもあるので、A が当たる場合とはずれる場合に分けて、それぞれの確率を足す。",
          },
          check: { type: "cond", kind: "order", n, w, want: v },
        };
      },
    },
    {
      id: "both", name: "乗法定理（2人とも当たる）", b: 46,
      make({ lot: { n, w } }) {
        const v = new Q(w, n).mul(new Q(w - 1, n - 1)).tex();
        return {
          question: `${n} 本のくじの中に当たりが ${w} 本ある。A、B の2人がこの順に1本ずつ引く（引いたくじはもとに戻さない）。2人とも当たる確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: `A が当たる確率は $\\frac{${w}}{${n}}$。A が当たったとき、残りは ${n - 1} 本で当たりは ${w - 1} 本なので、そのときに B が当たる条件付き確率は $⟦${q(w - 1, n - 1)}⟧$。` },
            { text: "乗法定理 $P(A \\cap B) = P(A) \\, P_A(B)$ より、2つの確率をかけて", math: `P(A \\cap B) = ⟦${v}⟧` },
          ],
          check: { type: "cond", kind: "both", n, w, want: v },
        };
      },
    },
    {
      id: "dice-score", name: "さいころの得点の期待値", b: 48,
      make({ dk: k }) {
        const faces = []; for (let d = k; d <= 6; d++) faces.push(d);
        const s = faces.reduce((t, d) => t + d, 0), v = q(s, 6);
        return {
          question: `1個のさいころを投げて、${k} 以上の目が出たらその目の数を得点とし、${k - 1} 以下の目が出たら得点を 0 とする。得点の期待値を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: `得点は 0、${faces.join("、")} のいずれか。0 点になる確率は $\\frac{${k - 1}}{6}$、${faces.join("、")} 点になる確率はそれぞれ $\\frac{1}{6}$。` },
            { text: "期待値は（値）×（確率）の和なので", math: `0 \\times \\frac{${k - 1}}{6} + (${faces.join(" + ")}) \\times \\frac{1}{6} = \\frac{⟦${s}⟧}{6} = ⟦${v}⟧` },
          ],
          check: { type: "cond", kind: "diceScore", k, want: v },
        };
      },
    },
    {
      id: "prize", name: "くじの賞金の期待値", b: 51,
      make({ prize: { N, x, y, a, b } }) {
        const v = q(a * x + b * y, N), W = q(a + b, 2);
        return {
          question: `${N} 本のくじの中に、1等 ${a} 円が ${x} 本、2等 ${b} 円が ${y} 本あり、残りははずれ（0 円）である。このくじを1本引くとき、もらえる金額の期待値を求めよ。`,
          answer: `$${v}$ 円`,
          steps: [
            { text: `もらえる金額は ${a} 円・${b} 円・0 円で、それぞれの確率は $\\frac{${x}}{${N}}$、$\\frac{${y}}{${N}}$、$\\frac{${N - x - y}}{${N}}$。` },
            { text: "よって期待値は", math: `${a} \\times \\frac{${x}}{${N}} + ${b} \\times \\frac{${y}}{${N}} + 0 \\times \\frac{${N - x - y}}{${N}} = ⟦${v}⟧` },
          ],
          mistake: {
            claim: `賞金は ${a} 円と ${b} 円なので、その平均`,
            wrong: `$${W}$ 円`,
            point: "期待値は、それぞれの金額にその金額をもらえる確率をかけて足したもの。当たりくじの本数（確率）とはずれ（0 円）を考えに入れる。",
          },
          check: { type: "cond", kind: "prize", N, x, y, a, b, want: v },
        };
      },
    },
    {
      id: "dice-cond", name: "さいころの条件付き確率", b: 54,
      make({ T }) {
        const A = [], AB = [];
        for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j >= T) { A.push([i, j]); if (i === 6 || j === 6) AB.push([i, j]); }
        const v = q(AB.length, A.length);
        return {
          question: `大小2個のさいころを投げたところ、出た目の和が ${T} 以上であった。このとき、少なくとも一方のさいころの目が 6 である条件付き確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: `「和が ${T} 以上」を $A$、「少なくとも一方が 6」を $B$ とする。$A$ の起こり方を（大, 小）で数えると ⟦${A.length}⟧ 通り。` },
            { text: `そのうち $B$ も起こるのは、${AB.map(([i, j]) => `(${i}, ${j})`).join("、")} の ⟦${AB.length}⟧ 通り。` },
            { text: "よって", math: `P_A(B) = \\frac{n(A \\cap B)}{n(A)} = \\frac{${AB.length}}{${A.length}} = ⟦${v}⟧` },
          ],
          check: { type: "cond", kind: "diceCond", T, want: v },
        };
      },
    },
    {
      id: "test", name: "検査の文章題（陽性のときに病気である確率）", b: 58,
      make({ bay: { a, s, fp } }) {
        const tp = a * s, fpos = (100 - a) * fp, v = q(tp, tp + fpos), W = q(s, 100);
        return {
          question: `ある病気にかかっている人の割合は ${a}% である。この病気の検査では、かかっている人の ${s}% が陽性と出て、かかっていない人の ${fp}% も陽性と出る。この検査で陽性と出た人が、実際にこの病気にかかっている確率を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: "1万人が検査を受けたと考えて人数で数える。" },
            { text: `かかっている人は ${a * 100} 人で、そのうち陽性は $${a * 100} \\times \\frac{${s}}{100} = ⟦${tp}⟧$ 人。` },
            { text: `かかっていない人は ${(100 - a) * 100} 人で、そのうち陽性は $${(100 - a) * 100} \\times \\frac{${fp}}{100} = ⟦${fpos}⟧$ 人。` },
            { text: "陽性の人のうちかかっている人の割合なので", math: `\\frac{(\\text{かかっていて陽性})}{(\\text{陽性の人全体})} = ⟦${v}⟧` },
          ],
          mistake: {
            claim: `かかっている人の ${s}% が陽性と出る検査なので、陽性ならかかっている確率も ${s}% で $\\frac{${s}}{100}$`,
            wrong: `$${W}$`,
            point: `${s}% は「かかっているときに陽性になる」条件付き確率。求めるのは「陽性のときにかかっている」条件付き確率で、条件が逆。かかっていない人の数が多いので、その中の陽性の人も考える。`,
          },
          why: {
            question: `この検査で陽性と出ても、病気にかかっている確率が ${s}% よりずっと小さくなるのはなぜか。説明せよ。`,
            answer: `病気にかかっている人の割合が ${a}% と小さく、かかっていない人が ${100 - a}% と多い。かかっていない人の ${fp}% という小さな割合でも、もとの人数が多いので陽性の人数はかなり多くなり、陽性の人の中でかかっている人の割合が小さくなるから。`,
            rubric: [
              { pts: 3, text: "かかっていない人の方がずっと多いことを述べている" },
              { pts: 4, text: "かかっていない人の中からも陽性の人がかなりの数出ることを述べている" },
              { pts: 3, text: "陽性の人の中でかかっている人の割合が小さくなると結論している" },
            ],
          },
          check: { type: "cond", kind: "test", a, s, fp, want: v },
        };
      },
    },
    {
      id: "maxmin", name: "さいころの最大値・最小値の期待値", b: 61,
      make({ mm: { n, kind } }) {
        const cs = maxMinCounts(n, kind), tot = 6 ** n, sum = cs.reduce((t, [k, c]) => t + k * c, 0), v = q(sum, tot);
        const word = kind === "max" ? "最大値" : "最小値", cmp = kind === "max" ? "以下" : "以上";
        return {
          question: `${n} 個のさいころを同時に投げるとき、出た目の${word}の期待値を求めよ。`,
          answer: `$${v}$`,
          steps: [
            { text: `${word}が $k$ になる起こり方は、「全部 $k$ ${cmp}」から「全部 ${kind === "max" ? "$k - 1$ 以下" : "$k + 1$ 以上"}」を除いたもの。` },
            { text: `たとえば ${word}が ${kind === "max" ? 6 : 1} になるのは $6^{${n}} - 5^{${n}} = ⟦${6 ** n - 5 ** n}⟧$ 通り。同じように、${word}が ${cs.map(([k]) => k).join("、")} になる起こり方は ${cs.map(([, c]) => c).join("、")} 通り（全部で ${tot} 通り）。` },
            { text: "期待値は", math: `\\frac{${cs.map(([k, c]) => `${k} \\cdot ${c}`).join(" + ")}}{${tot}} = ${new Q(sum, tot).d !== tot ?`\\frac{⟦${sum}⟧}{${tot}} = ⟦${v}⟧` : `⟦${v}⟧`}` },
          ],
          check: { type: "cond", kind: "maxmin", n, mm: kind, want: v },
        };
      },
    },
    {
      id: "decide", name: "参加すると得か（期待値で判断）", b: 63,
      make({ prize: { N, x, y, a, b }, cost }) {
        const E = new Q(a * x + b * y, N), Ev = (a * x + b * y) / N;
        // 参加費は期待値から少しずらした 10 円単位の金額
        const c = Math.max(10, Math.round(Ev / 10) * 10 + (cost ? 10 : -10));
        const gain = E.sub(new Q(c)), good = Ev > c;
        return {
          question: `${N} 本のくじの中に、1等 ${a} 円が ${x} 本、2等 ${b} 円が ${y} 本あり、残りははずれである。参加費 ${c} 円を払ってこのくじを1本引くゲームに参加するのは、得といえるか。期待値をもとに判断せよ。`,
          answer: `もらえる金額の期待値は $${E.tex()}$ 円で、参加費 ${c} 円より${good ? "大きい" : "小さい"}ので、${good ? "得" : "損"}といえる`,
          steps: [
            { text: "もらえる金額の期待値は", math: `${a} \\times \\frac{${x}}{${N}} + ${b} \\times \\frac{${y}}{${N}} = ⟦${E.tex()}⟧` },
            { text: `参加費を引いた損得の期待値は $(\\text{期待値}) - ${c} = ⟦${gain.tex()}⟧$（円）。` },
            { text: `これが${good ? "正" : "負"}なので、平均すると${good ? "得" : "損"}をする。` },
          ],
          check: { type: "cond", kind: "decide", N, x, y, a, b, c, want: E.tex(), good },
        };
      },
    },
    {
      id: "mult-proof", name: "乗法定理の証明", b: 66,
      make() {
        return {
          kind: "proof",
          question: "全事象 $U$ の根元事象がどれも同様に確からしいとし、$n(A) > 0$ とする。条件付き確率を $P_A(B) = \\frac{n(A \\cap B)}{n(A)}$ と定めるとき、$P(A \\cap B) = P(A) \\, P_A(B)$ が成り立つことを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "確率の定義より $P(A) = \\frac{n(A)}{n(U)}$、$P(A \\cap B) = ⟦\\frac{n(A \\cap B)}{n(U)}⟧$。" },
            { text: "右辺を計算すると、$n(A)$ が約分できて", math: "P(A) \\, P_A(B) = \\frac{n(A)}{n(U)} \\times \\frac{n(A \\cap B)}{⟦n(A)⟧} = \\frac{n(A \\cap B)}{n(U)}" },
            { text: "これは $P(A \\cap B)$ に等しい。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "$P(A)$ と $P(A \\cap B)$ を場合の数で表している" },
            { pts: 4, text: "$P(A) \\, P_A(B)$ を計算し、$n(A)$ を約分している" },
            { pts: 3, text: "$P(A \\cap B)$ と一致することを結論している" },
          ],
          check: { type: "condIdentity" },
        };
      },
    },
  ],
};

for (const it of condTheme.items) {
  const make = it.make;
  it.make = (ctx) => { const p = make(ctx); return { ...p, steps: safeBlanks(p.steps) }; };
}

export default [condTheme];
