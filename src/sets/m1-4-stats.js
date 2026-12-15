// 数学Ⅰ データの分析（m1-4）大問テーマ：代表値・分散・標準偏差
// 平均値・中央値・最頻値、四分位数と四分位範囲、分散と標準偏差（定義・2乗の平均を使う公式）、
// 変量の変換 y = ax + b、外れ値、2つのグループを合わせた平均値と分散、記録の誤りの訂正、分散の公式の証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { Q } from "../lib/frac.js";
import { safeBlanks } from "./mA-2-perm.js";

const sum = (xs) => xs.reduce((s, x) => s + x, 0);
const meanQ = (xs) => new Q(sum(xs), xs.length);
// 分散（偏差の2乗の平均）
const varQ = (xs) => { const m = meanQ(xs); return xs.reduce((s, x) => s.add(Q.of(x).sub(m).mul(Q.of(x).sub(m))), new Q(0)).div(xs.length); };
const sorted = (xs) => [...xs].sort((a, b) => a - b);
const medQ = (s) => (s.length % 2 ? new Q(s[(s.length - 1) / 2]) : new Q(s[s.length / 2 - 1] + s[s.length / 2], 2));
// 四分位数：中央値で下半分・上半分に分け（個数が奇数なら中央の値は除く）、それぞれの中央値
function quart(xs) {
  const s = sorted(xs), n = s.length, h = Math.floor(n / 2);
  return { s, q1: medQ(s.slice(0, h)), q2: medQ(s), q3: medQ(s.slice(n - h)) };
}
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
// √n を k√m の形に
function sqrtTex(n, coef = 1) {
  let k = 1, m = n;
  for (let f = 2; f * f <= m; f++) while (m % (f * f) === 0) { m /= f * f; k *= f; }
  k *= coef;
  if (m === 1) return String(k);
  return `${k === 1 ? "" : k}\\sqrt{${m}}`;
}
const list = (xs) => xs.join(",\\ ");
// 平均・分散が条件を満たすデータを作る
function genData(r, n, lo, hi, ok, tries = 20000) {
  for (let t = 0; t < tries; t++) {
    const xs = Array.from({ length: n }, () => r.int(lo, hi));
    if (ok(xs)) return xs;
  }
  throw new Error("genData: 条件に合うデータが作れない");
}
const SCENES = [
  { what: "小テスト（10点満点）の得点", unit: "点", lo: 0, hi: 10 },
  { what: "1週間の読書時間", unit: "時間", lo: 0, hi: 12 },
  { what: "通学にかかる時間", unit: "分", lo: 5, hi: 40 },
  { what: "1か月に図書館で借りた本の冊数", unit: "冊", lo: 0, hi: 15 },
  { what: "ハンドボール投げの記録", unit: "m", lo: 12, hi: 35 },
];

const statsTheme = {
  id: "m1-4-set-stats",
  unitId: "m1-4",
  name: "代表値・分散・標準偏差",
  description: "平均値・中央値・最頻値、四分位数と四分位範囲、偏差から分散と標準偏差、2乗の平均を使う分散の公式、変量の変換 y = ax + b、外れ値、2つのグループを合わせた平均値と分散、記録の誤りの訂正、分散の公式の証明まで",
  build(r) {
    const sc = () => r.pick(SCENES);
    // ① 平均値・中央値・最頻値（最頻値はただ1つ、並べかえないと中央値を間違える並び）
    const s1 = sc();
    const d1 = genData(r, r.int(7, 10), s1.lo, s1.hi, (xs) => {
      const c = new Map(); for (const x of xs) c.set(x, (c.get(x) || 0) + 1);
      const top = Math.max(...c.values()), modes = [...c].filter(([, v]) => v === top);
      const n = xs.length, raw = n % 2 ? new Q(xs[(n - 1) / 2]) : new Q(xs[n / 2 - 1] + xs[n / 2], 2);
      return top >= 2 && modes.length === 1 && !raw.eq(medQ(sorted(xs))) && dec(meanQ(xs)).length <= 5 && !dec(meanQ(xs)).includes("frac");
    });
    // ② 四分位数
    const s2 = sc();
    const d2 = genData(r, r.int(8, 11), s2.lo, s2.hi, (xs) => {
      const { q1, q3 } = quart(xs), n = xs.length;
      if (n % 2 === 0) return q3.gt(q1);
      const s = sorted(xs), h = (n + 1) / 2;
      return q3.gt(q1) && !medQ(s.slice(0, h)).eq(q1);  // 奇数個：中央の値を含めると Q1 が変わる
    });
    // ③ 偏差から分散・標準偏差（平均・分散は整数）
    const s3 = sc();
    const d3 = genData(r, r.int(5, 6), s3.lo, s3.hi, (xs) => meanQ(xs).isInt() && varQ(xs).isInt() && !varQ(xs).isZero());
    // ④ 2乗の平均を使って分散（平均は整数）
    const s4 = sc();
    const d4 = genData(r, r.int(5, 6), s4.lo, s4.hi, (xs) => meanQ(xs).isInt() && !varQ(xs).isZero() && !varQ(xs).isInt());
    // ⑤ 変量の変換 y = ax + b
    const s5 = sc();
    const d5 = genData(r, r.int(5, 7), s5.lo, s5.hi, (xs) => meanQ(xs).isInt() && varQ(xs).isInt() && !varQ(xs).isZero());
    const tf = { a: r.pick([2, 3, 5, -1, -2, -3]), b: r.pick([-20, -10, -5, 5, 10, 20, 50]) };
    // ⑥ 外れ値：まとまったデータに、とびぬけた値を1〜2個
    let d6;
    for (;;) {
      const base = r.int(20, 60), w = r.int(6, 14), n = r.int(8, 10);
      const xs = Array.from({ length: n }, () => base + r.int(0, w));
      const k = r.int(1, 2);
      for (let i = 0; i < k; i++) xs.push(r.next() < 0.7 ? base + w + r.int(15, 40) : Math.max(0, base - r.int(15, 30)));
      const { q1, q3 } = quart(xs), iqr = q3.sub(q1), lo = q1.sub(iqr.mul(new Q(3, 2))), hi = q3.add(iqr.mul(new Q(3, 2)));
      const out = xs.filter((x) => !lo.lt(x) || !hi.gt(x));
      if (out.length >= 1 && out.length <= 2 && iqr.gt(0)) { d6 = r.next() < 0.5 ? xs : [...xs].reverse(); break; }
    }
    // ⑦ 2つのグループを合わせる（各グループの平均・分散は整数）
    const g = (n) => genData(r, n, 40, 90, (xs) => meanQ(xs).isInt() && varQ(xs).isInt() && !varQ(xs).isZero());
    let cb;
    do cb = { A: g(r.int(4, 6)), B: g(r.int(4, 6)), scene: r.pick(["クラス", "部"]) };
    while (meanQ(cb.A).eq(meanQ(cb.B)));
    // ⑧ 記録の誤り：記録したデータ（平均・分散は整数）の1つの値が間違っていた
    const s8 = sc();
    let co;
    do {
      const W = genData(r, r.int(6, 10), s8.lo + 1, s8.hi - 1, (xs) => meanQ(xs).isInt() && varQ(xs).isInt() && !varQ(xs).isZero());
      const i = r.int(0, W.length - 1), t = W[i] + r.pick([-4, -3, -2, 2, 3, 4]);
      co = { W, i, wrong: W[i], right: t, T: W.map((x, j) => (j === i ? t : x)), scene: s8 };
    } while (co.right < co.scene.lo || co.right > co.scene.hi);
    // ⑨ 証明
    const pf = { v: r.pick(["formula", "linear"]) };
    return { s1, d1, s2, d2, s3, d3, s4, d4, s5, d5, tf, d6, cb, s8, co, pf };
  },
  intro: () => "次の問いに答えよ。",
  items: [
    {
      id: "center", name: "平均値・中央値・最頻値", b: 36,
      make({ s1, d1 }) {
        const n = d1.length, s = sorted(d1), m = meanQ(d1), md = medQ(s);
        const c = new Map(); for (const x of d1) c.set(x, (c.get(x) || 0) + 1);
        const mode = [...c].sort((a, b) => b[1] - a[1])[0][0];
        const raw = n % 2 ? new Q(d1[(n - 1) / 2]) : new Q(d1[n / 2 - 1] + d1[n / 2], 2);
        return {
          question: `次のデータは、${n} 人の${s1.what}（単位：${s1.unit}）である。このデータの平均値、中央値、最頻値を求めよ。$${list(d1)}$`,
          answer: `平均値 $${dec(m)}$ ${s1.unit}、中央値 $${dec(md)}$ ${s1.unit}、最頻値 $${mode}$ ${s1.unit}`,
          steps: [
            { text: `平均値は、値の合計をデータの個数 ${n} で割って`, math: `\\frac{${sum(d1)}}{${n}} = ⟦${dec(m)}⟧` },
            { text: "中央値は、値を ⟦小さい順⟧ に並べたときの中央の値。並べかえると", math: list(s) },
            { text: n % 2 ? `${n} 個なので、${(n + 1) / 2} 番目の値が中央値。` : `${n} 個なので、${n / 2} 番目と ${n / 2 + 1} 番目の値の平均が中央値。`, math: `${n % 2 ? "" : `\\frac{${s[n / 2 - 1]} + ${s[n / 2]}}{2} = `}⟦${dec(md)}⟧` },
            { text: `最頻値は、もっとも多く現れる値。$${mode}$ が ${c.get(mode)} 回でもっとも多いので、最頻値は ⟦${mode}⟧。` },
          ],
          mistake: {
            claim: "中央値を、データを並べかえずに、書かれた順の真ん中の値として求めたもの",
            wrong: `中央値 $${dec(raw)}$ ${s1.unit}`,
            point: `中央値は値を小さい順に並べたときの中央の値。並べかえると $${list(s)}$ となり、中央値は $${dec(md)}$。`,
          },
          check: { type: "center", data: d1, mean: dec(m), median: dec(md), mode },
        };
      },
    },
    {
      id: "quartile", name: "四分位数と四分位範囲", b: 41,
      make({ s2, d2 }) {
        const { s, q1, q2, q3 } = quart(d2), n = s.length, h = Math.floor(n / 2);
        const lowW = medQ(s.slice(0, (n + 1) / 2)), upW = medQ(s.slice((n - 1) / 2));
        return {
          question: `次のデータは、${n} 人の${s2.what}（単位：${s2.unit}）である。第1四分位数 $Q_1$、第2四分位数 $Q_2$、第3四分位数 $Q_3$ と、四分位範囲を求めよ。$${list(d2)}$`,
          answer: `$Q_1 = ${dec(q1)}$、$Q_2 = ${dec(q2)}$、$Q_3 = ${dec(q3)}$、四分位範囲は $${dec(q3.sub(q1))}$`,
          steps: [
            { text: "小さい順に並べると", math: list(s) },
            { text: `$Q_2$ は全体の中央値なので $Q_2 = ⟦${dec(q2)}⟧$。` },
            { text: n % 2 ? `${n} 個なので、中央の値 $${s[h]}$ を除いた下位 ${h} 個・上位 ${h} 個に分け、それぞれの中央値を求める。` : `下位 ${h} 個・上位 ${h} 個に分け、それぞれの中央値を求める。`, math: `Q_1 = ⟦${dec(q1)}⟧,\\quad Q_3 = ⟦${dec(q3)}⟧` },
            { text: "四分位範囲は $Q_3 - Q_1$ なので", math: `${dec(q3)} - ${dec(q1)} = ⟦${dec(q3.sub(q1))}⟧` },
          ],
          ...(n % 2 ? {
            mistake: {
              claim: "データを半分に分けるとき、中央の値を下位と上位の両方に含めたもの",
              wrong: `$Q_1 = ${dec(lowW)}$、$Q_3 = ${dec(upW)}$`,
              point: `データが奇数個のときは、中央値 $${s[h]}$ を除いて下位 ${h} 個・上位 ${h} 個に分ける。$Q_1 = ${dec(q1)}$、$Q_3 = ${dec(q3)}$ が正しい。`,
            },
          } : {}),
          check: { type: "quartile", data: d2, q: [dec(q1), dec(q2), dec(q3)], iqr: dec(q3.sub(q1)) },
        };
      },
    },
    {
      id: "variance", name: "偏差から分散と標準偏差", b: 45,
      make({ s3, d3 }) {
        const n = d3.length, m = meanQ(d3).n, dev = d3.map((x) => x - m), v = varQ(d3).n, sq = dev.map((d) => d * d);
        const sd = sqrtTex(v), wrong = new Q(sum(sq), n - 1);
        return {
          question: `次のデータは、${n} 人の${s3.what}（単位：${s3.unit}）である。このデータの平均値、分散、標準偏差を求めよ。$${list(d3)}$`,
          answer: `平均値 $${m}$、分散 $${v}$、標準偏差 $${sd}$`,
          steps: [
            { text: "平均値は", math: `\\frac{${sum(d3)}}{${n}} = ⟦${m}⟧` },
            { text: "各値から平均値を引いた偏差は", math: list(dev) },
            { text: "偏差の2乗の和は", math: `${sq.join(" + ")} = ⟦${sum(sq)}⟧` },
            { text: `分散は偏差の2乗の ⟦平均値⟧ なので、${n} で割って`, math: `\\frac{${sum(sq)}}{${n}} = ⟦${v}⟧` },
            { text: "標準偏差は分散の平方根なので", math: sd === `\\sqrt{${v}}` ? `s = ⟦${sd}⟧` : `\\sqrt{${v}} = ⟦${sd}⟧` },
          ],
          mistake: {
            claim: `偏差の2乗の和を、データの個数より1少ない ${n - 1} で割ったもの`,
            wrong: `分散 $${dec(wrong)}$`,
            point: `数学Ⅰでの分散は「偏差の2乗の平均値」なので、データの個数 ${n} で割る。分散は $${v}$。`,
          },
          check: { type: "variance", data: d3, mean: `${m}`, v: `${v}`, sd },
        };
      },
    },
    {
      id: "var-formula", name: "2乗の平均を使って分散を求める", b: 49,
      make({ s4, d4 }) {
        const n = d4.length, m = meanQ(d4), sq = d4.map((x) => x * x), m2 = meanQ(sq), v = varQ(d4);
        return {
          question: `次のデータは、${n} 人の${s4.what}（単位：${s4.unit}）である。このデータの値の2乗の平均値 $\\overline{x^2}$ を求め、それを用いて分散を求めよ。$${list(d4)}$`,
          answer: `$\\overline{x^2} = ${dec(m2)}$、分散 $${dec(v)}$`,
          steps: [
            { text: "平均値は", math: `\\overline{x} = \\frac{${sum(d4)}}{${n}} = ⟦${dec(m)}⟧` },
            { text: "値の2乗の平均値は", math: `\\overline{x^2} = \\frac{${sq.join(" + ")}}{${n}} = \\frac{${sum(sq)}}{${n}} = ⟦${dec(m2)}⟧` },
            { text: "分散は「2乗の平均値」から「平均値の2乗」を引いたものなので", math: `s^2 = \\overline{x^2} - (\\overline{x})^2 = ${dec(m2)} - ${dec(m)}^2 = ⟦${dec(v)}⟧` },
          ],
          mistake: {
            claim: "2乗の平均値から、平均値を2乗せずにそのまま引いたもの",
            wrong: `分散 $${dec(m2.sub(m))}$`,
            point: `引くのは平均値の2乗 $(\\overline{x})^2 = ${dec(m.mul(m))}$。$s^2 = ${dec(m2)} - ${dec(m.mul(m))} = ${dec(v)}$ が正しい。`,
          },
          check: { type: "varFormula", data: d4, m2: dec(m2), v: dec(v) },
        };
      },
    },
    {
      id: "transform", name: "変量の変換 y = ax + b", b: 52,
      make({ s5, d5, tf }) {
        const { a, b } = tf, m = meanQ(d5).n, v = varQ(d5).n;
        const my = a * m + b, vy = a * a * v, sdy = sqrtTex(v, Math.abs(a)), sdx = sqrtTex(v);
        const yx = `${a === 1 ? "" : a === -1 ? "-" : a}x ${b < 0 ? "-" : "+"} ${Math.abs(b)}`;
        return {
          question: `${s5.what}のデータを変量 $x$ とすると、$x$ の平均値は $${m}$、分散は $${v}$ である。新しい変量 $y$ を $y = ${yx}$ で定めるとき、$y$ の平均値、分散、標準偏差を求めよ。`,
          answer: `平均値 $${my}$、分散 $${vy}$、標準偏差 $${sdy}$`,
          steps: [
            { text: `$y = ax + b$ のとき、平均値は $\\overline{y} = a\\overline{x} + b$ なので`, math: `\\overline{y} = ${a < 0 ? `(${a})` : a} \\times ${m < 0 ? `(${m})` : m} ${b < 0 ? "-" : "+"} ${Math.abs(b)} = ⟦${my}⟧` },
            { text: `分散は $s_y^2 = a^2 s_x^2$（$b$ は分散に影響しない）なので`, math: `s_y^2 = ${a < 0 ? `(${a})` : a}^2 \\times ${v} = ⟦${vy}⟧` },
            { text: `標準偏差は $s_y = |a| s_x$ で、$s_x = \\sqrt{${v}}${sdx === `\\sqrt{${v}}` ? "" : ` = ${sdx}`}$ なので`, math: `s_y = ${Math.abs(a)} \\times ${sdx} = ⟦${sdy}⟧` },
          ],
          mistake: a * v + b === vy ? undefined : {
            claim: `分散も平均値と同じように $${a}s_x^2 ${b < 0 ? "-" : "+"} ${Math.abs(b)}$ としたもの`,
            wrong: `分散 $${a * v + b}$`,
            point: `分散は偏差の2乗の平均値。偏差は $a$ 倍になり、$b$ は打ち消されるので、分散は $a^2$ 倍になって $${vy}$。`,
          },
          why: {
            question: `$y = ${yx}$ のとき、$y$ の分散に $${b}$ が影響しない理由を説明せよ。`,
            answer: `分散は偏差（各値と平均値の差）の2乗の平均値である。どの値にも $${b}$ を加えると平均値も $${b}$ だけ変わるので、偏差 $y_k - \\overline{y} = ${a === 1 ? "" : a === -1 ? "-" : a}(x_k - \\overline{x})$ には $${b}$ が残らない。よって分散は $${b}$ に関係しない。`,
            rubric: [
              { pts: 4, text: "分散が偏差の2乗の平均値であることを述べている" },
              { pts: 4, text: "定数を加えると平均値も同じだけ変わり、偏差が変わらないことを述べている" },
              { pts: 2, text: "よって分散は定数に影響されないと結論している" },
            ],
          },
          check: { type: "transform", data: d5, a, b, mean: `${m}`, v: `${v}`, ans: [`${my}`, `${vy}`, sdy] },
        };
      },
    },
    {
      id: "outlier", name: "外れ値", b: 55,
      make({ d6 }) {
        const { s, q1, q3 } = quart(d6), iqr = q3.sub(q1), lo = q1.sub(iqr.mul(new Q(3, 2))), hi = q3.add(iqr.mul(new Q(3, 2)));
        const out = sorted(d6.filter((x) => !lo.lt(x) || !hi.gt(x)));
        const outText = [...new Set(out)].map(x => `${x} 人の日が ${out.filter(y => y === x).length} 日`).join("、");
        return {
          question: `次のデータは、ある店の ${d6.length} 日間の来客数（単位：人）である。$(Q_1 - 1.5 \\times \\text{四分位範囲})$ 以下、または $(Q_3 + 1.5 \\times \\text{四分位範囲})$ 以上の値を外れ値とするとき、外れ値に当たる来客数と、それぞれの日数を求めよ。$${list(d6)}$`,
          answer: outText,
          steps: [
            { text: "小さい順に並べると", math: list(s) },
            { text: "四分位数と四分位範囲は", math: `Q_1 = ⟦${dec(q1)}⟧,\\quad Q_3 = ⟦${dec(q3)}⟧,\\quad Q_3 - Q_1 = ${dec(iqr)}` },
            { text: "外れ値の境目は", math: `Q_1 - 1.5 \\times ${dec(iqr)} = ⟦${dec(lo)}⟧,\\quad Q_3 + 1.5 \\times ${dec(iqr)} = ⟦${dec(hi)}⟧` },
            { text: `$${dec(lo)}$ 以下、または $${dec(hi)}$ 以上の値を探すと、外れ値は ${outText}。` },
          ],
          check: { type: "outlier", data: d6, out },
        };
      },
    },
    {
      id: "combine", name: "2つのグループを合わせた平均値と分散", b: 59,
      make({ cb }) {
        const { A, B, scene } = cb, nA = A.length, nB = B.length, N = nA + nB;
        const mA = meanQ(A).n, vA = varQ(A).n, mB = meanQ(B).n, vB = varQ(B).n, all = [...A, ...B];
        const M = meanQ(all), V = varQ(all), sA = vA + mA * mA, sB = vB + mB * mB, S2 = new Q(nA * sA + nB * sB, N);
        const wrong = new Q(vA + vB, 2);
        return {
          question: `ある${scene === "部" ? "部の A 班" : "学年の A 組"} ${nA} 人と${scene === "部" ? " B 班" : " B 組"} ${nB} 人が同じテストを受けた。A の得点の平均値は $${mA}$ 点、分散は $${vA}$、B の得点の平均値は $${mB}$ 点、分散は $${vB}$ である。A と B を合わせた ${N} 人の得点の平均値と分散を求めよ。`,
          answer: `平均値 $${dec(M)}$ 点、分散 $${dec(V)}$`,
          steps: [
            { text: "得点の合計は、平均値 × 人数 で求められるので、合わせた平均値は", math: `\\frac{${mA} \\times ${nA} + ${mB} \\times ${nB}}{${N}} = ⟦${dec(M)}⟧` },
            { text: "分散 $=$ (2乗の平均値) $-$ (平均値の2乗) より、2乗の平均値 $=$ 分散 $+$ (平均値の2乗)。A、B それぞれの2乗の平均値は", math: `${vA} + ${mA}^2 = ⟦${sA}⟧,\\quad ${vB} + ${mB}^2 = ⟦${sB}⟧` },
            { text: `合わせた ${N} 人の2乗の平均値は`, math: `\\frac{${sA} \\times ${nA} + ${sB} \\times ${nB}}{${N}} = ${dec(S2)}` },
            { text: "よって合わせた分散は", math: `${dec(S2)} - (${dec(M)})^2 = ⟦${dec(V)}⟧` },
          ],
          mistake: {
            claim: "2つの分散の平均をそのまま合わせた分散としたもの",
            wrong: `分散 $${dec(wrong)}$`,
            point: "平均値の異なるグループを合わせると、全体の平均値からのずれが加わるので、分散の平均にはならない。2乗の平均値を合わせてから平均値の2乗を引く。",
          },
          check: { type: "combine", A, B, given: [`${mA}`, `${vA}`, `${mB}`, `${vB}`], mean: dec(M), v: dec(V) },
        };
      },
    },
    {
      id: "correct", name: "記録の誤りを訂正した平均値と分散", b: 62,
      make({ co }) {
        const { W, T, wrong, right, scene } = co, n = W.length;
        const mW = meanQ(W).n, vW = varQ(W).n, mT = meanQ(T), vT = varQ(T);
        const s2W = vW + mW * mW, s2T = new Q(n * s2W - wrong * wrong + right * right, n);
        return {
          question: `${n} 人の${scene.what}を記録したところ、平均値は $${mW}$、分散は $${vW}$ であった。ところが、1人の値を $${wrong}$ と記録していたが、正しくは $${right}$ であることがわかった。正しい平均値と分散を求めよ。`,
          answer: `平均値 $${dec(mT)}$、分散 $${dec(vT)}$`,
          steps: [
            { text: `値の合計は $${mW} \\times ${n} = ${mW * n}$。正しい合計は $${wrong}$ を $${right}$ に置きかえて`, math: `${mW * n} - ${wrong} + ${right} = ${mW * n - wrong + right}` },
            { text: "よって正しい平均値は", math: `\\frac{${mW * n - wrong + right}}{${n}} = ⟦${dec(mT)}⟧` },
            { text: `2乗の合計は、(分散 $+$ 平均値の2乗) $\\times$ 個数 $= (${vW} + ${mW}^2) \\times ${n} = ${s2W * n}$。$${wrong}^2$ を $${right}^2$ に置きかえて`, math: `${s2W * n} - ${wrong * wrong} + ${right * right} = ⟦${s2W * n - wrong * wrong + right * right}⟧` },
            { text: "正しい分散は、2乗の平均値から平均値の2乗を引いて", math: `\\frac{${s2W * n - wrong * wrong + right * right}}{${n}} - \\left(${dec(mT)}\\right)^2 = ⟦${dec(vT)}⟧` },
          ],
          mistake: {
            claim: "平均値だけを直し、分散はもとの値のままとしたもの",
            wrong: `平均値 $${dec(mT)}$、分散 $${vW}$`,
            point: `値が1つ変われば偏差も変わるので、分散も変わる。2乗の合計を直してから計算すると、正しい分散は $${dec(vT)}$。`,
          },
          check: { type: "correct", W, T, given: [`${mW}`, `${vW}`], mean: dec(mT), v: dec(vT), s2: `${dec(s2T)}` },
        };
      },
    },
    {
      id: "var-proof", name: "分散の公式の証明", b: 66,
      make({ pf }) {
        if (pf.v === "formula") return {
          kind: "proof",
          question: "変量 $x$ のデータ $x_1, x_2, \\cdots, x_n$ の平均値を $\\overline{x}$、分散を $s^2$ とする。$s^2 = \\overline{x^2} - (\\overline{x})^2$ が成り立つことを証明せよ。ただし $\\overline{x^2}$ は $x_1^2, x_2^2, \\cdots, x_n^2$ の平均値である。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "分散の定義（偏差の2乗の平均値）から始める。", math: "s^2 = \\frac{1}{n}\\{(x_1 - \\overline{x})^2 + \\cdots + (x_n - \\overline{x})^2\\}" },
            { text: "それぞれを展開して、同じ種類の項ごとにまとめると", math: "s^2 = \\frac{1}{n}(x_1^2 + \\cdots + x_n^2) - 2\\overline{x} \\cdot \\frac{1}{n}(x_1 + \\cdots + x_n) + \\frac{1}{n} \\cdot n(\\overline{x})^2" },
            { text: "$\\frac{1}{n}(x_1^2 + \\cdots + x_n^2) = \\overline{x^2}$、$\\frac{1}{n}(x_1 + \\cdots + x_n) = ⟦\\overline{x}⟧$ なので", math: "s^2 = \\overline{x^2} - 2(\\overline{x})^2 + (\\overline{x})^2 = ⟦\\overline{x^2} - (\\overline{x})^2⟧" },
            { text: "よって $s^2 = \\overline{x^2} - (\\overline{x})^2$ が成り立つ。（証明終）" },
          ],
          rubric: [
            { pts: 2, text: "分散の定義の式を書いている" },
            { pts: 4, text: "展開して、2乗の和・和・定数の項にまとめている" },
            { pts: 4, text: "和を平均値で表して整理し、結論を導いている" },
          ],
          check: { type: "statsProof", v: "formula" },
        };
        return {
          kind: "proof",
          question: "変量 $x$ のデータ $x_1, x_2, \\cdots, x_n$ の平均値を $\\overline{x}$、標準偏差を $s_x$ とする。定数 $a$、$b$ を用いて $y_k = ax_k + b$（$k = 1, 2, \\cdots, n$）とするとき、$y$ の標準偏差 $s_y$ について $s_y = |a| s_x$ が成り立つことを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "$y$ の平均値は", math: "\\overline{y} = \\frac{1}{n}\\{(ax_1 + b) + \\cdots + (ax_n + b)\\} = a\\overline{x} + b" },
            { text: "よって $y$ の偏差は、$b$ が打ち消されて", math: "y_k - \\overline{y} = (ax_k + b) - (a\\overline{x} + b) = ⟦a(x_k - \\overline{x})⟧" },
            { text: "$y$ の分散は偏差の2乗の平均値なので", math: "s_y^2 = \\frac{1}{n}\\{a^2(x_1 - \\overline{x})^2 + \\cdots + a^2(x_n - \\overline{x})^2\\} = ⟦a^2 s_x^2⟧" },
            { text: "$s_y \\geqq 0$、$s_x \\geqq 0$ なので、両辺の平方根をとって $s_y = \\sqrt{a^2} s_x = |a| s_x$。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "$\\overline{y} = a\\overline{x} + b$ を示している" },
            { pts: 3, text: "偏差が $a(x_k - \\overline{x})$ になることを示している" },
            { pts: 4, text: "分散が $a^2$ 倍になり、$\\sqrt{a^2} = |a|$ から結論を導いている" },
          ],
          check: { type: "statsProof", v: "linear" },
        };
      },
    },
  ],
};

for (const it of statsTheme.items) {
  const make = it.make;
  it.make = (ctx) => { const p = make(ctx); return { ...p, steps: safeBlanks(p.steps) }; };
}

export default [statsTheme];
