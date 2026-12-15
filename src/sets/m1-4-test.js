// 数学Ⅰ データの分析（m1-4）大問テーマ：仮説検定の考え方
// シミュレーションの結果（度数）から割合を求める、主張・仮説を立てて判断する、基準の確率を変える、
// 確率を計算して判断する、さいころ、判断できる回数の境目、「判断できない」の意味、少ない方への判断、手順の説明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { Q } from "../lib/frac.js";
import { safeBlanks } from "./mA-2-perm.js";

const N = 1000;  // シミュレーションのセット数
const C = (n, k) => { let v = 1; for (let i = 1; i <= k; i++) v = (v * (n - k + i)) / i; return Math.round(v); };
const pmf = (n, p, i) => C(n, i) * p ** i * (1 - p) ** (n - i);
// 分数は、有限小数になるなら小数で書く
function dec(q) {
  q = Q.of(q);
  if (q.isInt()) return String(q.n);
  let d = q.d;
  while (d % 2 === 0) d /= 2;
  while (d % 5 === 0) d /= 5;
  if (d !== 1) return q.tex();
  return String(+(q.n / q.d).toFixed(6));
}
// 二項分布から独立に N 個の結果を抽出し、度数の合計を N に保つ。
export function simulate(r, n, p) {
  const counts = Array(n + 1).fill(0);
  let total = 0;
  const cdf = counts.map((_, i) => total += pmf(n, p, i));
  for (let set = 0; set < N; set++) {
    const u = r.next();
    const k = cdf.findIndex((bound) => u < bound);
    counts[k < 0 ? n : k]++;
  }
  return counts;
}
// 表に載せる部分：上側なら lo 回以上、下側なら hi 回以下。0 が続く端はまとめる
function table(cnt, side, from) {
  const n = cnt.length - 1, rows = [];
  if (side === "up") {
    let top = n; while (top > from && cnt[top] === 0 && cnt[top - 1] === 0) top--;
    for (let i = from; i < top; i++) rows.push([i, i, cnt[i]]);
    rows.push([top, n, cnt.slice(top).reduce((s, x) => s + x, 0)]);
  } else {
    let bot = 0; while (bot < from && cnt[bot] === 0 && cnt[bot + 1] === 0) bot++;
    rows.push([0, bot, cnt.slice(0, bot + 1).reduce((s, x) => s + x, 0)]);
    for (let i = bot + 1; i <= from; i++) rows.push([i, i, cnt[i]]);
  }
  return rows;
}
const showRows = (rows, n, unit) => rows.map(([lo, hi, c]) => `${lo === hi ? `$${lo}$ ${unit}` : lo === 0 ? `$${hi}$ ${unit}以下` : `$${lo}$ ${unit}以上`}：$${c}$ セット`).join("、");
// k 回以上（下側なら以下）のセット数
const tail = (rows, k, side) => rows.filter(([lo, hi]) => (side === "up" ? lo >= k : hi <= k)).reduce((s, x) => s + x[2], 0);
const rowAt = (rows, k) => rows.find(([lo, hi]) => lo <= k && k <= hi);

const SCENES = [
  { setup: (n, k) => `あるコインを ${n} 回投げたところ、表が ${k} 回出た。`, claim: "このコインは表が出やすい", hyp: "このコインの表と裏の出る確率はどちらも $\\frac{1}{2}$ である", what: "表が出た回数", unit: "回" },
  { setup: (n, k) => `新しい飲み物 A と従来の飲み物 B を ${n} 人に飲み比べてもらったところ、${k} 人が A の方がおいしいと答えた。`, claim: "A の方がおいしいと感じる人が多い", hyp: "各人の回答は独立で、A と答える確率と B と答える確率はどちらも $\\frac{1}{2}$ である", what: "A と答えた人数", unit: "人" },
  { setup: (n, k) => `○か×で答えるクイズ ${n} 問に、ある人が ${k} 問正解した。`, claim: "この結果は当てずっぽうだけでは説明しにくい", hyp: "この人は各問を独立に当てずっぽうで答えていて、正解する確率は $\\frac{1}{2}$ である", what: "正解した問題の数", unit: "問" },
];
const COIN = (n) => `公正なコインを ${n} 回投げて表の出た回数を記録する実験を ${N} セット行ったところ、表の出た回数とセット数は次のようになった（一部）。`;
const DIE = (n) => `公正なさいころを ${n} 回投げて 1 の目の出た回数を記録する実験を ${N} セット行ったところ、1 の目の出た回数とセット数は次のようになった（一部）。`;
const judgeText = (rej, claim) => (rej ? `この結果は仮説のもとでは起こりにくいと判断する。よって「${claim}」と判断してよい。` : `仮説が正しくないとはいえない。よって「${claim}」とは判断できない。`);
const ratioQ = (c) => new Q(c, N);

// 上側の判断の問題：観測値 k と表を作る。want: "rej" | "keep" | "mid"（1% と 5% の間）| "any"
function upProblem(r, n, p, want) {
  for (;;) {
    const cnt = simulate(r, n, p), mean = n * p;
    const k = r.int(Math.ceil(mean) + 2, n - 1);
    const from = Math.max(Math.ceil(mean) + 1, k - 3), rows = table(cnt, "up", from);
    if (!rowAt(rows, k) || rowAt(rows, k)[0] !== k) continue;  // k はまとめた行に入らない
    const c = tail(rows, k, "up"), q = c / N;
    if (c === 0 || Math.abs(q - 0.05) < 0.008) continue;
    if (want === "rej" && q > 0.05) continue;
    if (want === "keep" && q <= 0.05) continue;
    if (want === "mid" && !(q > 0.012 && q < 0.045)) continue;
    if (rowAt(rows, k)[2] === c) continue;  // k 回ちょうどと k 回以上が同じだと誤りの例にならない
    return { n, k, rows, c };
  }
}

const testTheme = {
  id: "m1-4-set-test",
  unitId: "m1-4",
  name: "仮説検定の考え方",
  description: "シミュレーションの結果から割合を求め、主張と仮説を立てて判断する。基準の確率を変える、確率を計算して判断する、さいころ、判断できる回数の境目、「判断できない」の意味、少ない方への判断、手順の説明まで",
  build(r) {
    const nn = () => r.pick([16, 20, 24]);
    const p1 = upProblem(r, nn(), 1 / 2, "any");
    const p2 = { ...upProblem(r, nn(), 1 / 2, r.next() < 0.5 ? "rej" : "keep"), sc: r.pick(SCENES) };
    const p3 = { ...upProblem(r, nn(), 1 / 2, "mid"), sc: r.pick(SCENES) };
    // ④ 確率を計算（n が小さい）
    let p4;
    do { const n = r.int(5, 8); p4 = { n, k: r.int(n - 2, n), sc: r.pick(SCENES) }; }
    while (Math.abs(p4k(p4) - 0.05) < 0.01);
    const p5 = upProblem(r, r.pick([12, 18, 24]), 1 / 6, "any");
    // ⑥ 判断できる回数の境目（表の中に境目がある）
    let p6;
    for (;;) {
      const n = nn(), cnt = simulate(r, n, 1 / 2), from = Math.ceil(n / 2) + 2, rows = table(cnt, "up", from);
      const ks = rows.filter(([lo, hi]) => lo === hi).map(([lo]) => lo);
      const ok = ks.filter((k) => tail(rows, k, "up") <= 50);
      if (ok.length && ok[0] > ks[0] && Math.abs(tail(rows, ok[0], "up") - 50) >= 5 && Math.abs(tail(rows, ok[0] - 1, "up") - 50) >= 5) { p6 = { n, rows, k: ok[0], sc: r.pick(SCENES) }; break; }
    }
    const p7 = { ...upProblem(r, nn(), 1 / 2, "keep"), sc: r.pick(SCENES) };
    // ⑧ 少ない方への判断（下側）
    let p8;
    for (;;) {
      const n = nn(), cnt = simulate(r, n, 1 / 2), k = r.int(1, Math.floor(n / 2) - 2), rows = table(cnt, "down", Math.max(k + 1, Math.min(k + 3, Math.floor(n / 2) - 1)));
      const at = rowAt(rows, k);
      if (!at || at[1] !== k) continue;
      const c = tail(rows, k, "down");
      if (c === 0 || Math.abs(c / N - 0.05) < 0.008 || at[2] === c) continue;
      p8 = { n, k, rows, c }; break;
    }
    const p9 = { ...upProblem(r, nn(), 1 / 2, r.next() < 0.5 ? "rej" : "keep"), sc: r.pick(SCENES) };
    return { p1, p2, p3, p4, p5, p6, p7, p8, p9 };
  },
  intro: () => "次の問いに答えよ。",
  items: [
    {
      id: "sim-ratio", name: "シミュレーションの結果から割合", b: 38,
      make({ p1 }) {
        const { n, k, rows, c } = p1, up = rows.filter(([lo]) => lo >= k);
        return {
          question: `${COIN(n)}${showRows(rows, n, "回")}。表が $${k}$ 回以上出たセットの割合を求めよ。`,
          answer: `$${dec(ratioQ(c))}$`,
          steps: [
            { text: `表が ${k} 回以上出たセット数は`, math: `${up.map((x) => x[2]).join(" + ")} = ⟦${c}⟧` },
            { text: `全体は ${N} セットなので、割合は`, math: `\\frac{${c}}{${N}} = ⟦${dec(ratioQ(c))}⟧` },
          ],
          mistake: {
            claim: `表がちょうど $${k}$ 回出たセットだけを数えたもの`,
            wrong: `$${dec(ratioQ(rowAt(rows, k)[2]))}$`,
            point: `「${k} 回以上」なので、${k} 回より多いセットもすべて足す。セット数は $${c}$、割合は $${dec(ratioQ(c))}$ が正しい。`,
          },
          check: { type: "simJudge", n, p: [1, 2], rows, k, side: "up", ratio: dec(ratioQ(c)) },
        };
      },
    },
    {
      id: "judge", name: "仮説を立てて判断する", b: 43,
      make({ p2 }) {
        const { n, k, rows, c, sc } = p2, q = c / N, rej = q <= 0.05;
        return {
          question: `${sc.setup(n, k)}このことから「${sc.claim}」と判断してよいか。基準となる確率を $0.05$ とし、次の実験の結果を用いて考えよ。${COIN(n)}${showRows(rows, n, "回")}。`,
          answer: `${k} 回以上となる割合は $${dec(ratioQ(c))}$ で、$0.05$ ${rej ? "以下" : "より大きい"}。${judgeText(rej, sc.claim)}`,
          steps: [
            { text: `主張に反する仮説「${sc.hyp}」を立てる。この仮説のもとでは、${sc.what}はコインを ${n} 回投げて表が出た回数と同じように考えられる。` },
            { text: `実験の結果で、${k} 回以上となったセット数は`, math: `${rows.filter(([lo]) => lo >= k).map((x) => x[2]).join(" + ")} = ${c}` },
            { text: "その割合は", math: `\\frac{${c}}{${N}} = ⟦${dec(ratioQ(c))}⟧` },
            { text: `この割合は基準の $0.05$ ${rej ? "以下" : "より大きい"}。つまり、仮説のもとで${rej ? "は、めったに起こらないことが起こった" : "も、このくらいのことは起こりうる"}。${judgeText(rej, sc.claim)}` },
          ],
          check: { type: "simJudge", n, p: [1, 2], rows, k, side: "up", ratio: dec(ratioQ(c)), alpha: [0.05], reject: [rej] },
        };
      },
    },
    {
      id: "alpha", name: "基準となる確率を変える", b: 47,
      make({ p3 }) {
        const { n, k, rows, c, sc } = p3;
        return {
          question: `${sc.setup(n, k)}${COIN(n)}${showRows(rows, n, "回")}。この結果を用いて、基準となる確率を $0.05$ としたとき、$0.01$ としたときのそれぞれについて、「${sc.claim}」と判断してよいか答えよ。`,
          answer: `割合は $${dec(ratioQ(c))}$。基準が $0.05$ なら判断してよい。基準が $0.01$ なら判断できない。`,
          steps: [
            { text: `仮説「${sc.hyp}」のもとで、${k} 回以上となる割合は`, math: `\\frac{${rows.filter(([lo]) => lo >= k).map((x) => x[2]).join(" + ")}}{${N}} = \\frac{${c}}{${N}} = ⟦${dec(ratioQ(c))}⟧` },
            { text: "基準が 0.05 のとき：割合は 0.05 以下なので、仮説は正しくなかったと考えられ、主張は正しいと判断してよい。", math: `${dec(ratioQ(c))} \\leqq 0.05` },
            { text: "基準が 0.01 のとき：割合は 0.01 より大きいので、仮説が正しくないとはいえず、主張が正しいとは判断できない。", math: `${dec(ratioQ(c))} > 0.01` },
            { text: "基準となる確率を小さくするほど、判断は慎重になる（主張が正しいと判断しにくくなる）。" },
          ],
          check: { type: "simJudge", n, p: [1, 2], rows, k, side: "up", ratio: dec(ratioQ(c)), alpha: [0.05, 0.01], reject: [true, false] },
        };
      },
    },
    {
      id: "exact", name: "確率を計算して判断する", b: 51,
      make({ p4 }) {
        const { n, k, sc } = p4, terms = [];
        for (let i = k; i <= n; i++) terms.push(C(n, i));
        const pr = new Q(terms.reduce((s, x) => s + x, 0), 2 ** n), rej = pr.valueOf() <= 0.05, one = new Q(C(n, k), 2 ** n);
        return {
          question: `${sc.setup(n, k)}「${sc.hyp}」という仮説のもとで、${sc.what}が ${k} ${sc.unit}以上となる確率を求め、基準となる確率を $0.05$ として、「${sc.claim}」と判断してよいか答えよ。`,
          answer: `確率は $${pr.tex()}$。${rej ? "$0.05$ 以下なので、判断してよい" : "$0.05$ より大きいので、判断できない"}。`,
          steps: [
            { text: `仮説のもとでは、${n} ${sc.unit}のうち ${k} ${sc.unit}以上となる確率は、反復試行の確率の和で`, math: terms.map((t, j) => `{}_{${n}}\\mathrm{C}_{${k + j}}\\left(\\frac{1}{2}\\right)^{${n}}`).join(" + ") },
            { text: "計算すると", math: terms.length > 1 || pr.d !== 2 ** n ? `\\frac{${terms.join(" + ")}}{${2 ** n}} = ⟦${pr.tex()}⟧` : `⟦${pr.tex()}⟧` },
            { text: `これは約 $${pr.valueOf().toFixed(3)}$ で、基準の $0.05$ ${rej ? "以下" : "より大きい"}。${judgeText(rej, sc.claim)}` },
          ],
          ...(k < n ? {
            mistake: {
              claim: `ちょうど $${k}$ ${sc.unit}となる確率だけを求めたもの`,
              wrong: `確率は $${one.tex()}$`,
              point: `判断には「${k} ${sc.unit}以上」、つまり観測した結果か、それより極端な結果になる確率を使う。正しい確率は $${pr.tex()}$。`,
            },
          } : {}),
          check: { type: "exactTail", n, k, prob: pr.tex(), reject: rej },
        };
      },
    },
    {
      id: "dice", name: "さいころの目の出やすさ", b: 54,
      make({ p5 }) {
        const { n, k, rows, c } = p5, rej = c / N <= 0.05;
        const claim = "このさいころは 1 の目が出やすい";
        return {
          question: `あるさいころを ${n} 回投げたところ、1 の目が ${k} 回出た。このことから「${claim}」と判断してよいか。基準となる確率を $0.05$ とし、次の実験の結果を用いて考えよ。${DIE(n)}${showRows(rows, n, "回")}。`,
          answer: `${k} 回以上となる割合は $${dec(ratioQ(c))}$ で、$0.05$ ${rej ? "以下" : "より大きい"}。${judgeText(rej, claim)}`,
          steps: [
            { text: "主張に反する仮説「このさいころの 1 の目が出る確率は $\\frac{1}{6}$ である」を立てる。公正なさいころの実験の結果が、この仮説のもとでの結果にあたる。" },
            { text: `${k} 回以上となったセット数と、その割合は`, math: `\\frac{${rows.filter(([lo]) => lo >= k).map((x) => x[2]).join(" + ")}}{${N}} = \\frac{${c}}{${N}} = ⟦${dec(ratioQ(c))}⟧` },
            { text: `この割合は基準の $0.05$ ${rej ? "以下" : "より大きい"}。${judgeText(rej, claim)}` },
          ],
          check: { type: "simJudge", n, p: [1, 6], rows, k, side: "up", ratio: dec(ratioQ(c)), alpha: [0.05], reject: [rej] },
        };
      },
    },
    {
      id: "min-k", name: "判断できる回数の境目", b: 57,
      make({ p6 }) {
        const { n, rows, k, sc } = p6, ks = rows.filter(([lo, hi]) => lo === hi && lo >= k - 1).map(([lo]) => lo).slice(0, 3);
        return {
          question: `${sc.setup(n, "$a$")}${COIN(n)}${showRows(rows, n, "回")}。基準となる確率を $0.05$ とするとき、「${sc.claim}」と判断できるのは、$a$ がいくつ以上のときか。`,
          answer: `$a \\geqq ${k}$`,
          steps: [
            { text: `仮説「${sc.hyp}」のもとで、$a$ 回以上となる割合が $0.05$ 以下、つまりセット数が ${N} × 0.05 = 50 以下になればよい。` },
            { text: "上から順にセット数を足していくと", math: ks.map((t) => `${t}\\text{ 回以上：}${tail(rows, t, "up")}`).join(",\\quad ") },
            { text: `50 以下になる最初の回数を表から読み取る。よって判断できるのは`, math: `a \\geqq ⟦${k}⟧` },
          ],
          check: { type: "minK", n, p: [1, 2], rows, k },
        };
      },
    },
    {
      id: "not-reject", name: "「判断できない」の意味", b: 60,
      make({ p7 }) {
        const { n, k, rows, c, sc } = p7;
        return {
          question: `${sc.setup(n, k)}${COIN(n)}${showRows(rows, n, "回")}。基準となる確率を $0.05$ として、「${sc.claim}」と判断してよいか答えよ。`,
          answer: `割合は $${dec(ratioQ(c))}$ で $0.05$ より大きい。${judgeText(false, sc.claim)}`,
          steps: [
            { text: `仮説「${sc.hyp}」のもとで、${k} 回以上となる割合は`, math: `\\frac{${c}}{${N}} = ⟦${dec(ratioQ(c))}⟧` },
            { text: "この割合は基準の 0.05 より大きいので、仮説のもとでもこのくらいのことは起こりうる。", math: `${dec(ratioQ(c))} > 0.05` },
            { text: `よって仮説が正しくないとはいえず、「${sc.claim}」とは判断できない。ただし、これで仮説が正しいと決まったわけではない。` },
          ],
          mistake: {
            claim: "割合が基準より大きいので、仮説が正しいと結論したもの",
            wrong: `「${sc.hyp}」と判断できる`,
            point: "割合が基準より大きいときは、仮説を否定できないだけで、仮説が正しいと示されたわけではない。結論は「主張が正しいとは判断できない」となる。",
          },
          why: {
            question: `割合が $0.05$ より大きいとき、「${sc.hyp}」が正しいとはいえない理由を説明せよ。`,
            answer: "仮説検定でわかるのは、仮説のもとでこの結果が「めったに起こらないことかどうか」だけである。割合が大きいときは、仮説のもとでも起こりうる結果だとわかるが、仮説が誤りでも同じような結果は起こりうるので、仮説が正しいことまでは示せない。",
            rubric: [
              { pts: 4, text: "仮説のもとでも起こりうる結果だとわかるだけだと述べている" },
              { pts: 4, text: "仮説が誤りでも同じ結果が起こりうることを述べている" },
              { pts: 2, text: "よって仮説が正しいとは結論できないとまとめている" },
            ],
          },
          check: { type: "simJudge", n, p: [1, 2], rows, k, side: "up", ratio: dec(ratioQ(c)), alpha: [0.05], reject: [false] },
        };
      },
    },
    {
      id: "lower", name: "少ない方への判断", b: 62,
      make({ p8 }) {
        const { n, k, rows, c } = p8, rej = c / N <= 0.05, at = rowAt(rows, k);
        const claim = "現在、賛成する人の割合は半分より少ない";
        return {
          question: `ある提案について、それぞれ独立な回答をするものとして、 ${n} 人に聞いたところ、賛成する人は ${k} 人だった。このことから「${claim}」と判断してよいか。基準となる確率を $0.05$ とし、次の実験の結果を用いて考えよ。${COIN(n)}${showRows(rows, n, "回")}。`,
          answer: `${k} 回以下となる割合は $${dec(ratioQ(c))}$ で、$0.05$ ${rej ? "以下" : "より大きい"}。${judgeText(rej, claim)}`,
          steps: [
            { text: "主張に反する仮説「賛成する確率は $\\frac{1}{2}$ である」を立てる。賛成する人数は、コインを投げて表が出た回数と同じように考えられる。" },
            { text: `主張は「半分より少ない」なので、${k} 回以下（観測した結果か、それより少ない結果）となる割合を調べる。`, math: `\\frac{${rows.filter(([, hi]) => hi <= k).map((x) => x[2]).join(" + ")}}{${N}} = \\frac{${c}}{${N}} = ⟦${dec(ratioQ(c))}⟧` },
            { text: `この割合は基準の $0.05$ ${rej ? "以下" : "より大きい"}。${judgeText(rej, claim)}` },
          ],
          mistake: {
            claim: `表がちょうど $${k}$ 回のセットだけで割合を求めたもの`,
            wrong: `割合は $${dec(ratioQ(at[2]))}$`,
            point: `少ない方への判断では「${k} 回以下」のセットをすべて足す。割合は $${dec(ratioQ(c))}$ が正しい。`,
          },
          check: { type: "simJudge", n, p: [1, 2], rows, k, side: "down", ratio: dec(ratioQ(c)), alpha: [0.05], reject: [rej] },
        };
      },
    },
    {
      id: "explain", name: "仮説検定の手順を説明する", b: 66,
      make({ p9 }) {
        const { n, k, rows, c, sc } = p9, rej = c / N <= 0.05;
        return {
          kind: "proof",
          question: `${sc.setup(n, k)}${COIN(n)}${showRows(rows, n, "回")}。この結果を用いて、「${sc.claim}」と判断してよいかを、基準となる確率を $0.05$ として、手順がわかるように説明せよ。`,
          answer: "（説明は解説を参照）",
          steps: [
            { text: `① 主張「${sc.claim}」に反する仮説「${sc.hyp}」を立てる。` },
            { text: `② 仮説のもとでは、${sc.what}は公正なコインを ${n} 回投げて表が出た回数と同じように考えられるので、実験の結果を使う。${k} 回以上となる割合は`, math: `\\frac{${c}}{${N}} = ⟦${dec(ratioQ(c))}⟧` },
            { text: `③ この割合を基準の $0.05$ と比べると、${rej ? "0.05 以下である" : "0.05 より大きい"}。` },
            { text: `④ ${judgeText(rej, sc.claim)}` },
          ],
          rubric: [
            { pts: 3, text: "主張に反する仮説を立てている" },
            { pts: 3, text: "実験の結果から、観測した結果以上となる割合を求めている" },
            { pts: 4, text: "基準と比べて、主張について正しく結論している（判断できないときに仮説が正しいとしていない）" },
          ],
          check: { type: "simJudge", n, p: [1, 2], rows, k, side: "up", ratio: dec(ratioQ(c)), alpha: [0.05], reject: [rej] },
        };
      },
    },
  ],
};
// ④ の確率（build で使う）
function p4k({ n, k }) { let s = 0; for (let i = k; i <= n; i++) s += C(n, i); return s / 2 ** n; }

for (const it of testTheme.items) {
  const make = it.make;
  it.make = (ctx) => { const p = make(ctx); return { ...p, steps: safeBlanks(p.steps) }; };
}

export default [testTheme];
