// 数学Ⅰ データの分析（m1-4）大問テーマ：散布図と相関係数
// 偏差の積の符号と相関、共分散（定義・xy の平均を使う公式）、相関係数、分散・共分散から相関係数、
// 変量の変換と相関係数、外れ値の影響、共分散からデータの値を決める、証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { Q } from "../lib/frac.js";
import { safeBlanks } from "./mA-2-perm.js";

const sum = (xs) => xs.reduce((s, x) => s + x, 0);
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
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
// 相関係数 r = Sxy / √(Sxx·Syy) を、分母を有理化した形で
function rForm(sxy, sxx, syy) {
  if (sxy === 0) return { tex: "0", m: 1, den: 1, val: 0 };
  let k = 1, m = sxx * syy;
  for (let f = 2; f * f <= m; f++) while (m % (f * f) === 0) { m /= f * f; k *= f; }
  // r = sxy / (k√m) = sxy√m / (k m)
  const den0 = k * m, g = gcd(sxy, den0), num = sxy / g, den = den0 / g;
  const a = Math.abs(num), body = m === 1 ? `${a}` : `${a === 1 ? "" : a}\\sqrt{${m}}`;
  const tex = (num < 0 ? "-" : "") + (den === 1 ? body : `\\frac{${body}}{${den}}`);
  const plain = m === 1 ? dec(new Q(num, den)) : tex;  // 有理数なら小数で
  return { tex: plain, m, den, val: sxy / Math.sqrt(sxx * syy) };
}
// 和を「a + b - c」の形で
const plus = (xs) => xs.map((x, i) => (i === 0 ? `${x}` : x < 0 ? `- ${-x}` : `+ ${x}`)).join(" ");
const paren = (x) => (x < 0 ? `(${x})` : `${x}`);
function stats(P) {
  const n = P.length, mx = new Q(sum(P.map((p) => p[0])), n), my = new Q(sum(P.map((p) => p[1])), n);
  const dx = P.map((p) => Q.of(p[0]).sub(mx)), dy = P.map((p) => Q.of(p[1]).sub(my));
  const S = (a, b) => a.reduce((s, x, i) => s.add(x.mul(b[i])), new Q(0));
  return { n, mx, my, dx, dy, sxx: S(dx, dx), syy: S(dy, dy), sxy: S(dx, dy) };
}
const pairList = (P) => P.map(([x, y]) => `(${x}, ${y})`).join(",\\ ");
const SCENES = [
  { who: "人の生徒", x: "数学の小テストの得点", y: "英語の小テストの得点", ux: "点", lo: [0, 0], hi: [10, 10] },
  { who: "日", x: "最高気温（℃）", y: "ある店のアイスクリームの販売数（個）", lo: [18, 10], hi: [34, 40] },
  { who: "人の生徒", x: "1日の睡眠時間（時間）", y: "1日のスマートフォンの使用時間（時間）", lo: [4, 0], hi: [9, 6] },
  { who: "店", x: "1か月の広告費（万円）", y: "1か月の売上高（十万円）", lo: [1, 10], hi: [9, 40] },
];
// 平均値が整数で、条件 ok を満たす n 組のデータ
function genPairs(r, n, sc, ok, tries = 50000) {
  for (let t = 0; t < tries; t++) {
    const P = Array.from({ length: n }, () => [r.int(sc.lo[0], sc.hi[0]), r.int(sc.lo[1], sc.hi[1])]);
    const s = stats(P);
    if (!s.mx.isInt() || !s.my.isInt() || s.sxx.isZero() || s.syy.isZero() || s.sxy.isZero()) continue;
    if (ok(s, P)) return P;
  }
  throw new Error("genPairs: 条件に合うデータが作れない");
}
// 相関係数が見やすい形（分母が小さい）で、|r| が範囲に入る
const niceR = (s, lo = 0.3, hi = 0.97) => {
  const f = rForm(s.sxy.n, s.sxx.n, s.syy.n);
  return f.den <= 40 && Math.abs(f.val) >= lo && Math.abs(f.val) <= hi;
};
const intro = (n, sc) => `${n} ${sc.who}の${sc.x}を $x$、${sc.y}を $y$ とする。`;
const label = (v) => (v > 0 ? "正の相関" : "負の相関");

const corrTheme = {
  id: "m1-4-set-corr",
  unitId: "m1-4",
  name: "散布図と相関係数",
  description: "偏差の積の符号と相関、共分散（定義・xy の平均を使う公式）、相関係数、分散・共分散から相関係数、変量の変換と相関係数、外れ値の影響、共分散からデータの値を決める、証明まで",
  build(r) {
    const sc = () => r.pick(SCENES);
    // ① 偏差の積の符号（偏差が 0 の値はなく、正の組・負の組の多い方と相関の向きが一致）
    const s1 = sc();
    const d1 = genPairs(r, 6, s1, (s) => {
      if (s.dx.some((d) => d.isZero()) || s.dy.some((d) => d.isZero())) return false;
      const pos = s.dx.filter((d, i) => d.mul(s.dy[i]).gt(0)).length, neg = 6 - pos;
      const v = s.sxy.n / Math.sqrt(s.sxx.n * s.syy.n);
      return pos !== neg && (pos > neg) === (v > 0) && Math.abs(v) >= 0.6;
    });
    // ② 偏差の積から共分散
    const s2 = sc();
    const d2 = genPairs(r, 5, s2, () => true);
    // ③ 相関係数
    const s3 = sc();
    const d3 = genPairs(r, 5, s3, (s) => niceR(s));
    // ④ 分散・共分散から相関係数（標準偏差は整数、相関係数は有限小数）
    let g4;
    for (;;) {
      const sx = r.int(2, 8), sy = r.int(2, 8), c = r.int(1, sx * sy - 1) * (r.next() < 0.5 ? -1 : 1);
      const rv = new Q(c, sx * sy), a = Math.abs(rv.valueOf());
      if (a >= 0.3 && a <= 0.95 && !dec(rv).includes("frac") && dec(rv).length <= 6 && sx !== sy) { g4 = { sx, sy, c }; break; }
    }
    // ⑤ xy の平均を使って共分散
    const s5 = sc();
    const d5 = genPairs(r, 5, s5, (s) => !s.mx.isZero() && !s.my.isZero());
    // ⑥ 変量の変換
    const s6 = sc();
    const d6 = genPairs(r, 5, s6, (s) => niceR(s, 0.3, 0.6));
    let t6;
    do t6 = { a: r.pick([2, 3, -1, -2, -3]), c: r.pick([2, 3, 5, -1, -2]), b: r.pick([-10, -5, 5, 10, 20]), d: r.pick([-20, -5, 5, 10, 30]) };
    while (t6.a * t6.c > 0 && Math.abs(t6.a * t6.c) < 2);
    // ⑦ 外れ値：平均値から離れた点を1つ加える（加えたあとも平均値は整数）
    const s7 = sc();
    let o7;
    for (;;) {
      const P = genPairs(r, 5, s7, (s) => niceR(s, 0.2, 0.9));
      const s = stats(P), k = r.pick([-2, -1, 1, 2]), l = r.pick([-2, -1, 1, 2]);
      const ex = [s.mx.n + 6 * k, s.my.n + 6 * l];
      if (ex[0] < 0 || ex[1] < 0) continue;
      const t = stats([...P, ex]), f0 = rForm(s.sxy.n, s.sxx.n, s.syy.n), f1 = rForm(t.sxy.n, t.sxx.n, t.syy.n);
      if (!t.sxy.isZero() && f1.den <= 60 && Math.abs(f1.val) <= 0.98 && Math.abs(f1.val - f0.val) >= 0.25) { o7 = { P, ex }; break; }
    }
    // ⑧ 共分散から値を決める（最後の組の y が未知数）
    const s8 = sc();
    const d8 = genPairs(r, 5, s8, (s) => !s.dx[4].isZero());
    // ⑨ 証明
    const pf = { v: r.pick(["linear", "cov"]) };
    return { s1, d1, s2, d2, s3, d3, g4, s5, d5, s6, d6, t6, s7, o7, s8, d8, pf };
  },
  intro: () => "次の問いに答えよ。",
  items: [
    {
      id: "dev-sign", name: "偏差の積の符号と相関", b: 37,
      make({ s1, d1 }) {
        const s = stats(d1), pr = s.dx.map((d, i) => d.mul(s.dy[i]).n), pos = pr.filter((p) => p > 0).length, neg = 6 - pos;
        const lb = label(s.sxy.n);
        return {
          question: `${intro(6, s1)}次の 6 組のデータについて、$x$、$y$ の平均値 $\\overline{x}$、$\\overline{y}$ を求め、偏差の積 $(x - \\overline{x})(y - \\overline{y})$ が正になる組と負になる組の個数を答えよ。また、$x$ と $y$ の間にはどのような相関があると考えられるか。$${pairList(d1)}$`,
          answer: `$\\overline{x} = ${s.mx.n}$、$\\overline{y} = ${s.my.n}$、正の組 ${pos} 組、負の組 ${neg} 組、${lb}がある`,
          steps: [
            { text: "平均値は", math: `\\overline{x} = \\frac{${sum(d1.map((p) => p[0]))}}{6} = ⟦${s.mx.n}⟧,\\quad \\overline{y} = \\frac{${sum(d1.map((p) => p[1]))}}{6} = ⟦${s.my.n}⟧` },
            { text: "各組の偏差 $(x - \\overline{x},\\ y - \\overline{y})$ は", math: s.dx.map((d, i) => `(${d.n}, ${s.dy[i].n})`).join(",\\ ") },
            { text: "偏差の積は", math: pr.join(",\\ ") },
            { text: `正の組が ⟦${pos}⟧ 組、負の組が ⟦${neg}⟧ 組。`, math: `\\text{正：}${pos}\\text{ 組},\\quad \\text{負：}${neg}\\text{ 組}` },
            { text: `偏差の積が${s.sxy.n > 0 ? "正" : "負"}の組が多い（点が${s.sxy.n > 0 ? "右上と左下" : "左上と右下"}に多く集まる）ので、⟦${lb}⟧ があると考えられる。` },
          ],
          check: { type: "devSign", pairs: d1, mx: `${s.mx.n}`, my: `${s.my.n}`, pos, neg, label: s.sxy.n > 0 ? "正" : "負" },
        };
      },
    },
    {
      id: "cov", name: "偏差の積から共分散", b: 41,
      make({ s2, d2 }) {
        const s = stats(d2), pr = s.dx.map((d, i) => d.mul(s.dy[i]).n), cv = s.sxy.div(5);
        return {
          question: `${intro(5, s2)}次の 5 組のデータについて、$x$ と $y$ の共分散 $s_{xy}$ を求めよ。$${pairList(d2)}$`,
          answer: `$s_{xy} = ${dec(cv)}$`,
          steps: [
            { text: "平均値は", math: `\\overline{x} = \\frac{${sum(d2.map((p) => p[0]))}}{5} = ⟦${s.mx.n}⟧,\\quad \\overline{y} = \\frac{${sum(d2.map((p) => p[1]))}}{5} = ⟦${s.my.n}⟧` },
            { text: "$x$ の偏差と $y$ の偏差は", math: `x - \\overline{x}:\\ ${s.dx.map((d) => d.n).join(",\\ ")}\\qquad y - \\overline{y}:\\ ${s.dy.map((d) => d.n).join(",\\ ")}` },
            { text: "偏差の積の和は", math: `${plus(pr)} = ⟦${s.sxy.n}⟧` },
            { text: "共分散は偏差の積の ⟦平均値⟧ なので、5 で割って", math: `s_{xy} = \\frac{${s.sxy.n}}{5} = ⟦${dec(cv)}⟧` },
          ],
          mistake: {
            claim: "偏差の積の和を、データの個数より 1 小さい 4 で割ったもの",
            wrong: `$s_{xy} = ${dec(s.sxy.div(4))}$`,
            point: `共分散は偏差の積の平均値なので、データの個数 5 で割る。$s_{xy} = \\frac{${s.sxy.n}}{5} = ${dec(cv)}$ が正しい。`,
          },
          check: { type: "cov", pairs: d2, cov: dec(cv) },
        };
      },
    },
    {
      id: "corr", name: "相関係数を求める", b: 45,
      make({ s3, d3 }) {
        const s = stats(d3), f = rForm(s.sxy.n, s.sxx.n, s.syy.n), P = s.sxx.n * s.syy.n;
        const sq = (a) => plus(a.map((d) => d.n * d.n));
        const rt = Math.sqrt(P), den = Number.isInteger(rt) ? `${rt}` : `\\sqrt{${P}}`;
        return {
          question: `${intro(5, s3)}次の 5 組のデータについて、$x$ と $y$ の相関係数 $r$ を求めよ。また、$x$ と $y$ の間にはどのような相関があるか。$${pairList(d3)}$`,
          answer: `$r = ${f.tex}$、${label(f.val)}がある`,
          steps: [
            { text: "平均値は", math: `\\overline{x} = ⟦${s.mx.n}⟧,\\quad \\overline{y} = ⟦${s.my.n}⟧` },
            { text: "偏差の2乗の和は", math: `\\sum (x - \\overline{x})^2 = ${sq(s.dx)} = ⟦${s.sxx.n}⟧,\\quad \\sum (y - \\overline{y})^2 = ${sq(s.dy)} = ⟦${s.syy.n}⟧` },
            { text: "偏差の積の和は", math: `\\sum (x - \\overline{x})(y - \\overline{y}) = ${plus(s.dx.map((d, i) => d.mul(s.dy[i]).n))} = ⟦${s.sxy.n}⟧` },
            { text: "相関係数は $r = \\frac{s_{xy}}{s_x s_y}$。分母・分子の個数 5 は約分されるので", math: `r = \\frac{${s.sxy.n}}{\\sqrt{${s.sxx.n}} \\sqrt{${s.syy.n}}} = \\frac{${s.sxy.n}}{${den}} = ⟦${f.tex}⟧` },
            { text: `$r ${f.val > 0 ? ">" : "<"} 0$ なので ${label(f.val)}がある。` },
          ],
          check: { type: "corr", pairs: d3, r: f.tex, label: f.val > 0 ? "正" : "負" },
        };
      },
    },
    {
      id: "corr-given", name: "分散・共分散から相関係数", b: 48,
      make({ g4 }) {
        const { sx, sy, c } = g4, vx = sx * sx, vy = sy * sy, rv = new Q(c, sx * sy), wr = new Q(c, vx * vy);
        return {
          question: `2つの変量 $x$、$y$ のデータについて、$x$ の分散が $${vx}$、$y$ の分散が $${vy}$、$x$ と $y$ の共分散が $${c}$ である。$x$、$y$ の標準偏差 $s_x$、$s_y$ と、相関係数 $r$ を求めよ。`,
          answer: `$s_x = ${sx}$、$s_y = ${sy}$、$r = ${dec(rv)}$`,
          steps: [
            { text: "標準偏差は分散の正の平方根なので", math: `s_x = \\sqrt{${vx}} = ⟦${sx}⟧,\\quad s_y = \\sqrt{${vy}} = ⟦${sy}⟧` },
            { text: "相関係数は、共分散を標準偏差の積で割って", math: `r = \\frac{s_{xy}}{s_x s_y} = \\frac{${c}}{${sx} \\times ${sy}} = ⟦${dec(rv)}⟧` },
          ],
          mistake: {
            claim: "共分散を、標準偏差ではなく分散の積で割ったもの",
            wrong: `$r = ${dec(wr)}$`,
            point: `相関係数は $r = \\frac{s_{xy}}{s_x s_y}$ で、割るのは標準偏差の積 $${sx} \\times ${sy} = ${sx * sy}$。$r = ${dec(rv)}$ が正しい。`,
          },
          check: { type: "corrGiven", v: [vx, vy], c, sd: [`${sx}`, `${sy}`], r: dec(rv) },
        };
      },
    },
    {
      id: "cov-formula", name: "xy の平均を使って共分散", b: 51,
      make({ s5, d5 }) {
        const s = stats(d5), xy = d5.map(([x, y]) => x * y), mxy = new Q(sum(xy), 5), cv = mxy.sub(s.mx.mul(s.my));
        return {
          question: `${intro(5, s5)}次の 5 組のデータについて、$xy$ の平均値 $\\overline{xy}$ を求め、それを用いて $x$ と $y$ の共分散 $s_{xy}$ を求めよ。$${pairList(d5)}$`,
          answer: `$\\overline{xy} = ${dec(mxy)}$、$s_{xy} = ${dec(cv)}$`,
          steps: [
            { text: "平均値は", math: `\\overline{x} = ⟦${s.mx.n}⟧,\\quad \\overline{y} = ⟦${s.my.n}⟧` },
            { text: "$xy$ の平均値は", math: `\\overline{xy} = \\frac{${xy.join(" + ")}}{5} = \\frac{${sum(xy)}}{5} = ⟦${dec(mxy)}⟧` },
            { text: "共分散は「$xy$ の平均値」から「$x$ の平均値と $y$ の平均値の積」を引いたものなので", math: `s_{xy} = \\overline{xy} - \\overline{x}\\,\\overline{y} = ${dec(mxy)} - ${s.mx.n} \\times ${s.my.n} = ⟦${dec(cv)}⟧` },
          ],
          mistake: {
            claim: "$xy$ の平均値をそのまま共分散としたもの",
            wrong: `$s_{xy} = ${dec(mxy)}$`,
            point: `共分散は $s_{xy} = \\overline{xy} - \\overline{x}\\,\\overline{y}$。$\\overline{x}\\,\\overline{y} = ${s.mx.n * s.my.n}$ を引いて $${dec(cv)}$ が正しい。`,
          },
          check: { type: "covFormula", pairs: d5, mxy: dec(mxy), cov: dec(cv) },
        };
      },
    },
    {
      id: "transform-corr", name: "変量の変換と相関係数", b: 54,
      make({ s6, d6, t6 }) {
        const s = stats(d6), { a, b, c, d } = t6, ac = a * c, sxy = s.sxy.div(5);
        const f = rForm(s.sxy.n, s.sxx.n, s.syy.n), g = rForm(Math.sign(ac) * s.sxy.n, s.sxx.n, s.syy.n), w = rForm(ac * s.sxy.n, s.sxx.n, s.syy.n);
        const lin = (k, v, m) => `${k === 1 ? "" : k === -1 ? "-" : k}${v} ${m < 0 ? "-" : "+"} ${Math.abs(m)}`;
        const suv = sxy.mul(ac);
        return {
          question: `2つの変量 $x$、$y$ の共分散は $${dec(sxy)}$、相関係数は $${f.tex}$ である。新しい変量 $u$、$v$ を $u = ${lin(a, "x", b)}$、$v = ${lin(c, "y", d)}$ で定めるとき、$u$ と $v$ の共分散 $s_{uv}$ と相関係数 $r_{uv}$ を求めよ。`,
          answer: `$s_{uv} = ${dec(suv)}$、$r_{uv} = ${g.tex}$`,
          steps: [
            { text: `$u$ の偏差は $x$ の偏差の $${a}$ 倍、$v$ の偏差は $y$ の偏差の $${c}$ 倍（$${b}$、$${d}$ は打ち消される）なので、偏差の積は $${ac}$ 倍になる。`, math: `(u - \\overline{u})(v - \\overline{v}) = ${ac}(x - \\overline{x})(y - \\overline{y})` },
            { text: "よって共分散も同じ倍率になり", math: `s_{uv} = ${ac} \\times ${sxy.lt(0) ? `(${dec(sxy)})` : dec(sxy)} = ⟦${dec(suv)}⟧` },
            { text: `標準偏差は $s_u = ${Math.abs(a)}s_x$、$s_v = ${Math.abs(c)}s_y$（倍率は絶対値）なので`, math: `r_{uv} = \\frac{s_{uv}}{s_u s_v} = \\frac{${ac}\\,s_{xy}}{${Math.abs(ac)}\\,s_x s_y} = ${ac > 0 ? "" : "-"}r_{xy} = ${ac < 0 && g.val < 0 ? `⟦${g.tex}⟧` : g.tex}` },
          ],
          mistake: {
            claim: `相関係数も共分散と同じように $${ac}$ 倍したもの`,
            wrong: `$r_{uv} = ${w.tex}$`,
            point: `標準偏差の積も $${Math.abs(ac)}$ 倍になるので、相関係数は符号だけが変わりうる（絶対値は変わらない）。$r_{uv} = ${g.tex}$ が正しい。相関係数はいつも $-1$ 以上 $1$ 以下である。`,
          },
          why: {
            question: `$u = ${lin(a, "x", b)}$、$v = ${lin(c, "y", d)}$ のとき、$u$ と $v$ の相関係数の絶対値が、$x$ と $y$ の相関係数の絶対値と等しくなる理由を説明せよ。`,
            answer: `共分散は偏差の積の平均値なので $${ac}$ 倍になる。一方、標準偏差は $s_u = ${Math.abs(a)}s_x$、$s_v = ${Math.abs(c)}s_y$ で、その積は $${Math.abs(ac)}$ 倍になる。相関係数は共分散を標準偏差の積で割ったものなので、倍率の絶対値 $${Math.abs(ac)}$ が約分されて、符号だけが残る。`,
            rubric: [
              { pts: 4, text: "共分散が $ac$ 倍になることを述べている" },
              { pts: 4, text: "標準偏差の積が $|ac|$ 倍になることを述べている" },
              { pts: 2, text: "割ると倍率の絶対値が約分されると結論している" },
            ],
          },
          check: { type: "transformCorr", pairs: d6, a, b, c, d, given: [dec(sxy), f.tex], suv: dec(suv), ruv: g.tex },
        };
      },
    },
    {
      id: "outlier-corr", name: "外れ値と相関係数", b: 57,
      make({ s7, o7 }) {
        const { P, ex } = o7, P6 = [...P, ex], s = stats(P), t = stats(P6);
        const f0 = rForm(s.sxy.n, s.sxx.n, s.syy.n), f1 = rForm(t.sxy.n, t.sxx.n, t.syy.n);
        return {
          question: `${intro(5, s7)}次の 5 組のデータがある。$${pairList(P)}$ このデータの相関係数 $r_1$ を求めよ。また、このデータに外れ値 $(${ex[0]}, ${ex[1]})$ を加えた 6 組のデータの相関係数 $r_2$ を求めよ。`,
          answer: `$r_1 = ${f0.tex}$、$r_2 = ${f1.tex}$`,
          steps: [
            { text: "5 組の平均値は", math: `\\overline{x} = ⟦${s.mx.n}⟧,\\quad \\overline{y} = ⟦${s.my.n}⟧` },
            { text: "偏差の2乗の和と、偏差の積の和は", math: `\\sum (x - \\overline{x})^2 = ${s.sxx.n},\\quad \\sum (y - \\overline{y})^2 = ${s.syy.n},\\quad \\sum (x - \\overline{x})(y - \\overline{y}) = ${s.sxy.n}` },
            { text: "よって", math: `r_1 = \\frac{${s.sxy.n}}{\\sqrt{${s.sxx.n} \\times ${s.syy.n}}} = ⟦${f0.tex}⟧` },
            { text: "6 組の平均値は", math: `\\overline{x} = \\frac{${sum(P6.map((p) => p[0]))}}{6} = ⟦${t.mx.n}⟧,\\quad \\overline{y} = \\frac{${sum(P6.map((p) => p[1]))}}{6} = ⟦${t.my.n}⟧` },
            { text: "6 組の偏差 $(x - \\overline{x},\\ y - \\overline{y})$ は", math: t.dx.map((d, i) => `(${d.n}, ${t.dy[i].n})`).join(",\\ ") },
            { text: "偏差の2乗の和と、偏差の積の和は", math: `\\sum (x - \\overline{x})^2 = ${t.sxx.n},\\quad \\sum (y - \\overline{y})^2 = ${t.syy.n},\\quad \\sum (x - \\overline{x})(y - \\overline{y}) = ${t.sxy.n}` },
            { text: "よって", math: `r_2 = \\frac{${t.sxy.n}}{\\sqrt{${t.sxx.n} \\times ${t.syy.n}}} = ⟦${f1.tex}⟧` },
          ],
          mistake: {
            claim: "外れ値が 1 つ加わっても、相関係数はほとんど変わらないと考えたもの",
            wrong: `$r_2 = ${f0.tex}$`,
            point: `相関係数は外れ値の影響を受けやすい。1 点加えるだけで $${f0.tex}$ から $${f1.tex}$ に変わる。`,
          },
          check: { type: "outlierCorr", pairs: P, extra: ex, r: [f0.tex, f1.tex] },
        };
      },
    },
    {
      id: "cov-unknown", name: "共分散からデータの値を決める", b: 60,
      make({ s8, d8 }) {
        const s = stats(d8), a = d8[4][1], dx = s.dx.map((d) => d.n), cv = s.sxy.div(5);
        const K = sum(d8.slice(0, 4).map(([, y], i) => dx[i] * y)), dx5 = dx[4];
        const shown = pairList(d8.slice(0, 4)) + `,\\ (${d8[4][0]}, a)`;
        return {
          question: `${intro(5, s8)}次の 5 組のデータがある。$${shown}$ $x$ と $y$ の共分散が $${dec(cv)}$ であるとき、$a$ の値を求めよ。`,
          answer: `$a = ${a}$`,
          steps: [
            { text: "$x$ の平均値と偏差は", math: `\\overline{x} = ⟦${s.mx.n}⟧,\\qquad x - \\overline{x}:\\ ${dx.join(",\\ ")}` },
            { text: "偏差の和 $\\sum (x - \\overline{x})$ は 0 なので、$\\overline{y}$ の項は消えて", math: `\\sum (x - \\overline{x})(y - \\overline{y}) = \\sum (x - \\overline{x})y - \\overline{y}\\sum (x - \\overline{x}) = \\sum (x - \\overline{x})y` },
            { text: "よって、偏差の積の和は", math: `${d8.slice(0, 4).map(([, y], i) => `${paren(dx[i])} \\times ${y}`).join(" + ")} + ${paren(dx5)}a = ${K} ${dx5 < 0 ? "-" : "+"} ${Math.abs(dx5) === 1 ? "" : Math.abs(dx5)}a` },
            { text: `共分散はこれを 5 で割ったものなので`, math: `\\frac{${K} ${dx5 < 0 ? "-" : "+"} ${Math.abs(dx5) === 1 ? "" : Math.abs(dx5)}a}{5} = ${dec(cv)}` },
            { text: "これを解いて", math: `${dx5 === 1 ? "" : dx5 === -1 ? "-" : dx5}a = ${s.sxy.n - K} \\quad\\text{より}\\quad a = ⟦${a}⟧` },
          ],
          check: { type: "covUnknown", pairs: d8, a, cov: dec(cv) },
        };
      },
    },
    {
      id: "corr-proof", name: "共分散・相関係数の性質の証明", b: 65,
      make({ pf }) {
        if (pf.v === "cov") return {
          kind: "proof",
          question: "2つの変量 $x$、$y$ のデータ $(x_1, y_1), (x_2, y_2), \\cdots, (x_n, y_n)$ について、$x$、$y$ の平均値を $\\overline{x}$、$\\overline{y}$、共分散を $s_{xy}$ とする。$s_{xy} = \\overline{xy} - \\overline{x}\\,\\overline{y}$ が成り立つことを証明せよ。ただし $\\overline{xy}$ は $x_1y_1, x_2y_2, \\cdots, x_ny_n$ の平均値である。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "共分散の定義（偏差の積の平均値）から始める。", math: "s_{xy} = \\frac{1}{n}\\{(x_1 - \\overline{x})(y_1 - \\overline{y}) + \\cdots + (x_n - \\overline{x})(y_n - \\overline{y})\\}" },
            { text: "それぞれを展開して、同じ種類の項ごとにまとめると", math: "s_{xy} = \\frac{1}{n}\\sum x_ky_k - \\overline{y} \\cdot \\frac{1}{n}\\sum x_k - \\overline{x} \\cdot \\frac{1}{n}\\sum y_k + \\overline{x}\\,\\overline{y}" },
            { text: "$\\frac{1}{n}\\sum x_ky_k = \\overline{xy}$、$\\frac{1}{n}\\sum x_k = \\overline{x}$、$\\frac{1}{n}\\sum y_k = \\overline{y}$ なので", math: "s_{xy} = \\overline{xy} - \\overline{x}\\,\\overline{y} - \\overline{x}\\,\\overline{y} + \\overline{x}\\,\\overline{y} = ⟦\\overline{xy} - \\overline{x}\\,\\overline{y}⟧" },
            { text: "よって $s_{xy} = \\overline{xy} - \\overline{x}\\,\\overline{y}$ が成り立つ。（証明終）" },
          ],
          rubric: [
            { pts: 2, text: "共分散の定義の式を書いている" },
            { pts: 4, text: "展開して、積の和・和・定数の項にまとめている" },
            { pts: 4, text: "和を平均値で表して整理し、結論を導いている" },
          ],
          check: { type: "corrProof", v: "cov" },
        };
        return {
          kind: "proof",
          question: "2つの変量 $x$、$y$ のデータ $(x_1, y_1), \\cdots, (x_n, y_n)$ の相関係数を $r_{xy}$ とする。正の定数 $a$、$c$ と定数 $b$、$d$ を用いて $u_k = ax_k + b$、$v_k = cy_k + d$（$k = 1, 2, \\cdots, n$）とするとき、$u$ と $v$ の相関係数 $r_{uv}$ は $r_{xy}$ に等しいことを証明せよ。",
          answer: "（証明は解説を参照）",
          steps: [
            { text: "平均値は $\\overline{u} = a\\overline{x} + b$、$\\overline{v} = c\\overline{y} + d$ なので、偏差は", math: "u_k - \\overline{u} = a(x_k - \\overline{x}),\\quad v_k - \\overline{v} = c(y_k - \\overline{y})" },
            { text: "共分散は偏差の積の平均値なので", math: "s_{uv} = \\frac{1}{n}\\sum a(x_k - \\overline{x}) \\cdot c(y_k - \\overline{y}) = ⟦ac\\,s_{xy}⟧" },
            { text: "標準偏差は、$a > 0$、$c > 0$ より", math: "s_u = \\sqrt{\\frac{1}{n}\\sum a^2(x_k - \\overline{x})^2} = a s_x,\\quad s_v = c s_y" },
            { text: "よって", math: "r_{uv} = \\frac{s_{uv}}{s_u s_v} = \\frac{ac\\,s_{xy}}{ac\\,s_x s_y} = \\frac{s_{xy}}{s_x s_y} = r_{xy}" },
            { text: "したがって $r_{uv} = r_{xy}$ が成り立つ。（証明終）" },
          ],
          rubric: [
            { pts: 3, text: "偏差が $a$ 倍、$c$ 倍になることを示している" },
            { pts: 3, text: "共分散が $ac$ 倍、標準偏差が $a$ 倍、$c$ 倍になることを示している" },
            { pts: 4, text: "$a > 0$、$c > 0$ を使って約分し、結論を導いている" },
          ],
          check: { type: "corrProof", v: "linear" },
        };
      },
    },
  ],
};

for (const it of corrTheme.items) {
  const make = it.make;
  it.make = (ctx) => { const p = make(ctx); return { ...p, steps: safeBlanks(p.steps) }; };
}

export default [corrTheme];
