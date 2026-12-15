// 数学Ⅰ 数と式（m1-1）大問テーマ：1次不等式
// 1次不等式を解く（負の数で割ると向きが逆）、分数を含む不等式、連立不等式、整数解の個数、文章題、
// 絶対値を含む方程式・不等式、整数解がちょうど n 個になる文字の範囲、絶対値の不等式 |a ± b| ≦ |a| + |b| の証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { terms } from "../lib/tex.js";
import { Q } from "../lib/frac.js";
import { safeBlanks } from "./mA-2-perm.js";

// 不等号（内部の記号 → TeX）と、向きを逆にしたもの
const T = { ">": ">", "<": "<", ge: "\\geqq", le: "\\leqq" };
const FLIP = { ">": "<", "<": ">", ge: "le", le: "ge" };
const STRICT = (op) => op === ">" || op === "<";
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a, b) => (a / gcd(a, b)) * b;
const lin = (a, b, v = "x") => terms([[a, v], [b, ""]]);
const np = (n) => (n < 0 ? `(${n})` : `${n}`);

const linIneqTheme = {
  id: "m1-1-set-lineq",
  unitId: "m1-1",
  name: "1次不等式",
  description: "1次不等式を解く（負の数で割ると不等号の向きが逆）、分数を含む不等式、連立不等式とその整数解、買い物・料金プラン・団体券の文章題、絶対値を含む方程式・不等式の場合分け、整数解がちょうど n 個になる文字の範囲、|a ± b| ≦ |a| + |b| の証明まで",
  build(r) {
    // ① ax + b ? cx + d（x の係数をまとめると k = a − c、|k| ≧ 2。負になることが多い）
    let so;
    do so = { a: r.int(1, 7), c: r.int(1, 9), b: r.int(-9, 9), d: r.int(-9, 9), op: r.pick([">", "<", "ge", "le"]) };
    while (Math.abs(so.a - so.c) < 2 || (so.a - so.c > 0 && r.next() < 0.7) || so.d === so.b);
    // ② (ax + b)/p − (cx + d)/q ? e
    let fq;
    do {
      const [p, q] = r.pick([[2, 3], [3, 2], [2, 5], [3, 4], [4, 3], [4, 6], [6, 4], [3, 5], [5, 2], [6, 9]]);
      fq = { p, q, a: r.int(1, 3), c: r.int(1, 3), b: r.int(-7, 7), d: r.int(-7, 7), e: r.pick([-3, -2, -1, 1, 2, 3]), op: r.pick([">", "<", "ge", "le"]) };
      const L = lcm(fq.p, fq.q);
      fq.L = L; fq.K = (L / p) * fq.a - (L / q) * fq.c; fq.C = (L / p) * fq.b - (L / q) * fq.d;
    } while (fq.K === 0 || fq.b === 0 || fq.d === 0 || Math.abs(fq.K) > 9);
    // ③④ 連立不等式：解が lo < x ≦ hi（または lo ≦ x < hi）。lo, hi は分数のこともある
    const sys = (fracOk) => {
      let s;
      do {
        const k1 = r.pick([-4, -3, -2, 2, 3, 4, 5]), k2 = r.pick([-5, -3, -2, 2, 3, 4]);
        const n1 = r.int(-12, 10), n2 = r.int(-6, 16);
        s = { k1, k2, n1, n2, lo: new Q(n1, k1), hi: new Q(n2, k2), c1: r.int(-3, 3), b1: r.int(-6, 6), c2: r.int(-3, 3), b2: r.int(-6, 6), loStrict: r.next() < 0.6 };
      } while (!s.lo.lt(s.hi) || s.hi.sub(s.lo).gt(9) || s.k1 + s.c1 === 0 || s.k2 + s.c2 === 0
        || (!fracOk && (!s.lo.isInt() && !s.hi.isInt())) || (fracOk && s.lo.isInt() && s.hi.isInt())
        || Math.floor(s.hi.valueOf()) - Math.ceil(s.lo.valueOf()) < 1);
      return s;
    };
    const sy = sys(false), ic = sys(true);
    // ⑤ 文章題
    const scene = r.pick(["shop", "plan", "group"]);
    let wd;
    if (scene === "shop") {
      do {
        const items = r.pick([["ケーキ", "シュークリーム"], ["ノート", "鉛筆"], ["弁当", "おにぎり"], ["バラ", "カーネーション"]]);
        const q = r.pick([80, 100, 120, 150, 180]), p = q + r.pick([60, 80, 100, 120, 150]), n = r.int(10, 20);
        wd = { scene, items, p, q, n, M: q * n + (p - q) * r.int(2, n - 2) + r.int(0, p - q - 1) };
      } while (wd.M % 10 !== 0);
    } else if (scene === "plan") {
      do {
        const f1 = r.pick([300, 500, 800, 1000]), f2 = f1 + r.pick([700, 900, 1200, 1500, 2000]);
        const u1 = r.pick([30, 35, 40, 44, 50]), u2 = u1 - r.pick([12, 15, 18, 20, 22, 25]);
        wd = { scene, f1, f2, u1, u2 };
      } while (wd.u2 <= 5 || (wd.f2 - wd.f1) % (wd.u1 - wd.u2) === 0);
    } else {
      do {
        const N = r.pick([15, 20, 25, 30]), p = r.pick([600, 800, 1000, 1200, 1500]);
        wd = { scene, N, p, q: p - r.pick([100, 150, 200, 250, 300]) };
      } while ((wd.N * wd.q) % wd.p === 0 || Math.ceil((wd.N * wd.q) / wd.p) >= wd.N);
    }
    // ⑥ |kx − a| = x + b
    let ae;
    do {
      ae = { k: r.pick([2, 3]), a: r.int(-8, 9), b: r.int(-6, 6) };
      const x1 = new Q(ae.a + ae.b, ae.k - 1), x2 = new Q(ae.a - ae.b, ae.k + 1);
      ae.x1 = x1; ae.x2 = x2;
      ae.ok1 = x1.mul(ae.k).sub(ae.a).sign() >= 0; ae.ok2 = x2.mul(ae.k).sub(ae.a).sign() < 0;
    } while (!(ae.ok1 || ae.ok2) || ae.a === 0 || ae.b === 0 || (ae.ok1 && ae.ok2 && r.next() < 0.5) || ae.x1.eq(ae.x2));  // 2つの場合の値が同じだと誤り指摘が成り立たない
    // ⑦ |x + p| + |x − q| < c（c > p + q）
    const ai = { p: r.int(1, 7), q: r.int(1, 7), op: r.pick(["<", "le"]) };
    ai.c = ai.p + ai.q + r.pick([1, 2, 3, 4, 5, 6]);
    // ⑧ 整数解がちょうど n 個：{ 1次不等式（x > m）, x < a または x ≦ a }
    let pc;
    do pc = { k: r.pick([-3, -2, 2, 3, 4]), c: r.int(-3, 3), b: r.int(-6, 6), m: r.int(-5, 4), n: r.int(2, 5), op2: r.pick(["<", "le"]), strict1: r.next() < 0.5 };
    while (pc.k + pc.c === 0);
    // ⑨ 証明：|a + b| ≦ |a| + |b| または |a − b| ≦ |a| + |b|
    const pf = { s: r.pick([1, -1]) };
    return { so, fq, sy, ic, wd, ae, ai, pc, pf };
  },
  intro: () => "次の問いに答えよ。",
  items: [
    {
      id: "solve", name: "1次不等式を解く", b: 37,
      make({ so }) {
        const { a, b, c, d, op } = so, k = a - c, R = d - b, v = new Q(R, k), op2 = k < 0 ? FLIP[op] : op;
        const L = lin(a, b), Rt = lin(c, d), A = `x ${T[op2]} ${v.tex()}`;
        return {
          question: `不等式 $${L} ${T[op]} ${Rt}$ を解け。`,
          answer: `$${A}$`,
          steps: [
            { text: "$x$ を含む項を左辺に、数だけの項を右辺に移項して整理すると", math: `${terms([[k, "x"]])} ${T[op]} ⟦${R}⟧` },
            k < 0
              ? { text: `両辺を負の数 $${k}$ で割る。負の数で割ると、不等号の向きが ⟦逆⟧ になるので`, math: `x ${T[op2]} ⟦${v.tex()}⟧` }
              : { text: `両辺を正の数 $${k}$ で割る。正の数で割るときは、不等号の向きは ⟦そのまま⟧ なので`, math: `x ${T[op2]} ⟦${v.tex()}⟧` },
          ],
          ...(k < 0 ? {
            mistake: {
              claim: `$${terms([[k, "x"]])} ${T[op]} ${R}$ の両辺を $${k}$ で割るとき、不等号の向きをそのままにしたもの`,
              wrong: `$x ${T[op]} ${v.tex()}$`,
              point: `両辺を負の数で割る（かける）と、大小が入れかわるので不等号の向きを逆にする。$x ${T[op2]} ${v.tex()}$ が正しい。`,
            },
            why: {
              question: `不等式 $${terms([[k, "x"]])} ${T[op]} ${R}$ の両辺を $${k}$ で割るとき、不等号の向きを逆にしなければならない理由を、具体的な数の例を使って説明せよ。`,
              answer: `たとえば $2 < 3$ の両辺に $-1$ をかけると $-2$ と $-3$ になり、$-2 > -3$ のように大小が入れかわる。数直線で考えると、負の数をかける（割る）ことは 0 を中心に向きを反対にすることなので、大きいほうと小さいほうが入れかわる。$${k}$ で割ることは負の数 $-\\frac{1}{${-k}}$ をかけることと同じなので、不等号の向きを逆にして $x ${T[op2]} ${v.tex()}$ となる。`,
              rubric: [
                { pts: 4, text: "負の数をかける（割る）と大小が入れかわることを、具体的な数の例で示している" },
                { pts: 3, text: "その理由（数直線で向きが反対になる、など）を述べている" },
                { pts: 3, text: `この問題では不等号を逆にして $x ${T[op2]} ${v.tex()}$ となることを述べている` },
              ],
            },
          } : {}),
          check: { type: "linIneq", ineqs: [[L, op, Rt]], ans: A },
        };
      },
    },
    {
      id: "frac-ineq", name: "分数を含む1次不等式", b: 42,
      make({ fq }) {
        const { p, q, a, b, c, d, e, op, L, K, C } = fq;
        const P = `\\frac{${lin(a, b)}}{${p}}`, Qd = `\\frac{${lin(c, d)}}{${q}}`;
        const v = new Q(L * e - C, K), op2 = K < 0 ? FLIP[op] : op, A = `x ${T[op2]} ${v.tex()}`;
        const vw = new Q(e - C, K), Aw = `x ${T[op2]} ${vw.tex()}`;
        const ml = (k, t) => (k === 1 ? `(${t})` : `${k}(${t})`);
        return {
          question: `不等式 $${P} - ${Qd} ${T[op]} ${e}$ を解け。`,
          answer: `$${A}$`,
          steps: [
            { text: `分母 ${p} と ${q} の最小公倍数 ⟦${L}⟧ を両辺にかけて、分母をはらう。右辺の $${e}$ にもかけることを忘れない。`, math: `${ml(L / p, lin(a, b))} - ${ml(L / q, lin(c, d))} ${T[op]} ${L * e}` },
            { text: "かっこをはずして整理すると", math: `${terms([[K, "x"], [C, ""]])} ${T[op]} ${L * e}` },
            { text: "移項すると", math: `${terms([[K, "x"]])} ${T[op]} ⟦${L * e - C}⟧` },
            { text: K < 0 ? `両辺を負の数 $${K}$ で割るので、不等号の向きが逆になり` : K === 1 ? "よって" : `両辺を正の数 $${K}$ で割ると`, math: `x ${T[op2]} ⟦${v.tex()}⟧` },
          ],
          ...(!vw.eq(v) ? {
            mistake: {
              claim: `分母をはらうとき、左辺だけに ${L} をかけて、右辺の $${e}$ はそのままにしたもの`,
              wrong: `$${Aw}$`,
              point: `分母をはらうときは、両辺のすべての項に ${L} をかける。右辺も $${e} \\times ${L} = ${L * e}$ になる。`,
            },
          } : {}),
          check: { type: "linIneq", ineqs: [[`${P} - ${Qd}`, op, `${e}`]], ans: A },
        };
      },
    },
    {
      id: "system", name: "連立1次不等式", b: 46,
      make({ sy }) {
        const s = sy, lo = s.lo, hi = s.hi;
        // ①：解が x > lo（または x ≧ lo）、②：解が x ≦ hi（または x < hi）。それぞれ両辺に同じ項を足して形を変える
        const op1 = s.loStrict ? ">" : "ge", op2 = s.loStrict ? "le" : "<";
        const e1 = [lin(s.k1 + s.c1, s.b1), s.k1 > 0 ? op1 : FLIP[op1], lin(s.c1, s.n1 + s.b1)];
        const e2 = [lin(s.k2 + s.c2, s.b2), s.k2 > 0 ? op2 : FLIP[op2], lin(s.c2, s.n2 + s.b2)];
        const A = `${lo.tex()} ${T[FLIP[op1]]} x ${T[op2]} ${hi.tex()}`;
        const W = `${lo.tex()} \\leqq x \\leqq ${hi.tex()}`;
        return {
          question: `連立不等式 $\\begin{cases} ${e1[0]} ${T[e1[1]]} ${e1[2]} \\\\ ${e2[0]} ${T[e2[1]]} ${e2[2]} \\end{cases}$ を解け。`,
          answer: `$${A}$`,
          steps: [
            { text: "それぞれの不等式を解き、両方を同時に満たす範囲（共通部分）を求める。" },
            { text: `上の不等式を整理すると $${terms([[s.k1, "x"]])} ${T[e1[1]]} ${s.n1}$。${s.k1 < 0 ? "負の数で割るので向きが逆になり" : "両辺を割って"}`, math: `x ${T[op1]} ⟦${lo.tex()}⟧` },
            { text: `下の不等式を整理すると $${terms([[s.k2, "x"]])} ${T[e2[1]]} ${s.n2}$。${s.k2 < 0 ? "負の数で割るので向きが逆になり" : "両辺を割って"}`, math: `x ${T[op2]} ⟦${hi.tex()}⟧` },
            { text: `数直線で共通部分をとる。${s.loStrict ? `$${lo.tex()}$ は含まず、$${hi.tex()}$ は含む` : `$${lo.tex()}$ は含み、$${hi.tex()}$ は含まない`}ので`, math: `⟦${A}⟧` },
          ],
          mistake: {
            claim: "共通部分の両端に、どちらも等号を付けたもの",
            wrong: `$${W}$`,
            point: s.loStrict ? `上の不等式の解は $x > ${lo.tex()}$ で、$x = ${lo.tex()}$ は満たさない。端に等号を付けるかは、もとの不等号に「＝」があるかで決まる。` : `下の不等式の解は $x < ${hi.tex()}$ で、$x = ${hi.tex()}$ は満たさない。端に等号を付けるかは、もとの不等号に「＝」があるかで決まる。`,
          },
          check: { type: "linIneq", ineqs: [e1, e2], ans: A },
        };
      },
    },
    {
      id: "int-count", name: "連立不等式の整数解", b: 50,
      make({ ic }) {
        const s = ic, lo = s.lo, hi = s.hi;
        const op1 = s.loStrict ? ">" : "ge", op2 = s.loStrict ? "le" : "<";
        const e1 = [lin(s.k1 + s.c1, s.b1), s.k1 > 0 ? op1 : FLIP[op1], lin(s.c1, s.n1 + s.b1)];
        const e2 = [lin(s.k2 + s.c2, s.b2), s.k2 > 0 ? op2 : FLIP[op2], lin(s.c2, s.n2 + s.b2)];
        const range = `${lo.tex()} ${T[FLIP[op1]]} x ${T[op2]} ${hi.tex()}`;
        const ints = [];
        for (let x = Math.ceil(lo.valueOf()) - 1; x <= Math.floor(hi.valueOf()) + 1; x++) {
          const okLo = s.loStrict ? lo.lt(x) : !lo.gt(x), okHi = s.loStrict ? !hi.lt(x) : hi.gt(x);
          if (okLo && okHi) ints.push(x);
        }
        const sum = ints.reduce((t, x) => t + x, 0);
        return {
          question: `連立不等式 $\\begin{cases} ${e1[0]} ${T[e1[1]]} ${e1[2]} \\\\ ${e2[0]} ${T[e2[1]]} ${e2[2]} \\end{cases}$ を満たす整数 $x$ の個数と、それらの和を求めよ。`,
          answer: `${ints.length} 個、和は $${sum}$`,
          steps: [
            { text: `上の不等式を解くと $x ${T[op1]} ${lo.tex()}$、下の不等式を解くと $x ${T[op2]} ${hi.tex()}$ なので、共通部分は`, math: `⟦${range}⟧` },
            { text: `${[lo, hi].filter((v) => !v.isInt()).map((v) => `$${v.tex()} \\approx ${v.valueOf().toFixed(2)}$`).join("、")}のように分数は小数で見当をつけ、端の値が範囲に入るかに注意して整数を書き出すと`, math: `x = ${ints.join(",\\ ")}` },
            { text: `よって個数は ⟦${ints.length}⟧ 個、和は ⟦${sum}⟧。` },
          ],
          check: { type: "intSolutions", ineqs: [e1, e2], count: ints.length, sum },
        };
      },
    },
    {
      id: "word", name: "1次不等式の文章題", b: 53,
      make({ wd }) {
        if (wd.scene === "shop") {
          const { items: [A1, B1], p, q, n, M } = wd, mx = Math.floor((M - q * n) / (p - q));
          return {
            question: `1個 ${p} 円の${A1}と1個 ${q} 円の${B1}を合わせて ${n} 個買い、代金の合計を ${M} 円以下にしたい。${A1}をできるだけ多く買うとき、${A1}は何個買えるか。`,
            answer: `${mx} 個`,
            steps: [
              { text: `${A1}を $x$ 個買うとすると、${B1}は $${n} - x$ 個。代金の合計が ${M} 円以下なので`, math: `⟦${p}x + ${q}(${n} - x) \\leqq ${M}⟧` },
              { text: "かっこをはずして整理すると", math: `${p - q}x \\leqq ${M - q * n}` },
              { text: `両辺を ${p - q} で割ると $x \\leqq ${new Q(M - q * n, p - q).tex()}${new Q(M - q * n, p - q).isInt() ? "" : ` \\approx ${((M - q * n) / (p - q)).toFixed(2)}`}$ なので、これを満たす最大の整数は`, math: `x = ⟦${mx}⟧` },
            ],
            check: { type: "wordMax", scene: "shop", p, q, n, M, want: mx },
          };
        }
        if (wd.scene === "plan") {
          const { f1, f2, u1, u2 } = wd, t = Math.floor((f2 - f1) / (u1 - u2)) + 1;
          return {
            question: `携帯電話の料金プランが2つある。プラン A は基本料金 ${f1} 円で通話料が1分あたり ${u1} 円、プラン B は基本料金 ${f2} 円で通話料が1分あたり ${u2} 円である。1か月の通話時間が何分以上のとき、プラン B のほうがプラン A より安くなるか。通話時間は1分単位とする。`,
            answer: `${t} 分以上`,
            steps: [
              { text: "通話時間を $x$ 分とすると、B のほうが安くなる条件は", math: `⟦${f2} + ${u2}x < ${f1} + ${u1}x⟧` },
              { text: "移項して整理すると", math: `${f2 - f1} < ${u1 - u2}x` },
              { text: `よって $x > ${new Q(f2 - f1, u1 - u2).tex()} \\approx ${((f2 - f1) / (u1 - u2)).toFixed(2)}$。これを満たす最小の整数は ⟦${t}⟧ なので、⟦${t}⟧ 分以上。` },
            ],
            mistake: {
              claim: `$x > ${((f2 - f1) / (u1 - u2)).toFixed(2)}$… の小数を切り捨てて ${t - 1} 分以上としたもの`,
              wrong: `${t - 1} 分以上`,
              point: `${t - 1} 分では A が ${f1 + u1 * (t - 1)} 円、B が ${f2 + u2 * (t - 1)} 円で、B のほうが安くない。$x > ${((f2 - f1) / (u1 - u2)).toFixed(2)}$… を満たす最小の整数は切り上げた ${t}。`,
            },
            check: { type: "wordMax", scene: "plan", f1, f2, u1, u2, want: t },
          };
        }
        const { N, p, q } = wd, t = Math.floor((N * q) / p) + 1;
        return {
          question: `ある美術館の入館料は1人 ${p} 円だが、${N} 人以上の団体は1人 ${q} 円になる。${N} 人未満のグループでも、${N} 人分の団体料金を払って入館したほうが安くなるのは、何人以上のときか。`,
          answer: `${t} 人以上（${N - 1} 人以下）`,
          steps: [
            { text: `グループの人数を $x$ 人（$x < ${N}$）とすると、団体料金は $${q} \\times ${N} = ⟦${q * N}⟧$ 円。団体料金のほうが安くなる条件は`, math: `⟦${p}x > ${q * N}⟧` },
            { text: `両辺を ${p} で割ると $x > ${new Q(q * N, p).tex()} \\approx ${((q * N) / p).toFixed(2)}$。これを満たす最小の整数は ⟦${t}⟧。` },
            { text: `$x < ${N}$ とあわせて、${t} 人以上 ${N - 1} 人以下のとき。` },
          ],
          check: { type: "wordMax", scene: "group", N, p, q, want: t },
        };
      },
    },
    {
      id: "abs-eq", name: "絶対値を含む方程式", b: 56,
      make({ ae }) {
        const { k, a, b, x1, x2, ok1, ok2 } = ae;
        const inner = lin(k, -a), E = `|${inner}| = ${lin(1, b)}`;
        const sols = [...(ok1 ? [x1] : []), ...(ok2 ? [x2] : [])].sort((u, v) => u.cmp(v));
        const A = `x = ${sols.map((s) => s.tex()).join(",\\ ")}`;
        const all = [x1, x2].sort((u, v) => u.cmp(v));
        const bnd = new Q(a, k).tex();
        return {
          question: `方程式 $${E}$ を解け。`,
          answer: `$${A}$`,
          steps: [
            { text: `絶対値の中 $${inner}$ が 0 以上か負かで場合分けする。境目は $x = ${bnd}$。` },
            { text: `(i) $x \\geqq ${bnd}$ のとき。${ok1 ? `これは $x \\geqq ${bnd}$ を満たす` : `これは $x \\geqq ${bnd}$ を ⟦満たさない⟧ ので不適`}`, math: `${inner} = ${lin(1, b)},\\quad x = ⟦${x1.tex()}⟧` },
            { text: `(ii) $x < ${bnd}$ のとき。${ok2 ? `これは $x < ${bnd}$ を満たす` : `これは $x < ${bnd}$ を ⟦満たさない⟧ ので不適`}`, math: `-(${inner}) = ${lin(1, b)},\\quad x = ⟦${x2.tex()}⟧` },
            { text: "(i)(ii) より", math: `⟦${A}⟧` },
          ],
          ...(!(ok1 && ok2) ? {
            mistake: {
              claim: "場合分けで出てきた値を、範囲を確かめずに両方とも答えにしたもの",
              wrong: `$x = ${all.map((s) => s.tex()).join(",\\ ")}$`,
              point: `${ok1 ? `$x = ${x2.tex()}$ は (ii) の範囲 $x < ${bnd}$ に入らない` : `$x = ${x1.tex()}$ は (i) の範囲 $x \\geqq ${bnd}$ に入らない`}。代入すると左辺は 0 以上なのに右辺が負になり、等式が成り立たない。場合分けで求めた値は、その場合の範囲に入るかを必ず確かめる。`,
            },
          } : {}),
          check: { type: "absEq", lhs: `|${inner}|`, rhs: lin(1, b), sols: sols.map((s) => s.tex()), wrong: ok1 && ok2 ? null : all.map((s) => s.tex()) },
        };
      },
    },
    {
      id: "abs-ineq", name: "絶対値を2つ含む不等式", b: 60,
      make({ ai }) {
        const { p, q, c, op } = ai;
        const E = `|x + ${p}| + |x - ${q}|`, lo = new Q(q - p - c, 2), hi = new Q(c - p + q, 2);
        const A = `${lo.tex()} ${T[op]} x ${T[op]} ${hi.tex()}`;
        return {
          question: `不等式 $${E} ${T[op]} ${c}$ を解け。`,
          answer: `$${A}$`,
          steps: [
            { text: `絶対値の中が 0 になる $x = -${p}$、$x = ${q}$ を境目に、3つの場合に分ける。` },
            { text: `(i) $x < -${p}$ のとき。範囲とあわせて $${lo.tex()} ${T[op]} x < -${p}$`, math: `-(x + ${p}) - (x - ${q}) ${T[op]} ${c},\\quad x ${T[FLIP[op]]} ⟦${lo.tex()}⟧` },
            { text: `(ii) $-${p} \\leqq x < ${q}$ のとき。左辺は $${p + q}$ で一定なので ⟦つねに成り立つ⟧`, math: `(x + ${p}) - (x - ${q}) = ${p + q} ${T[op]} ${c}` },
            { text: `(iii) $x \\geqq ${q}$ のとき。範囲とあわせて $${q} \\leqq x ${T[op]} ${hi.tex()}$`, math: `(x + ${p}) + (x - ${q}) ${T[op]} ${c},\\quad x ${T[op]} ⟦${hi.tex()}⟧` },
            { text: "(i)〜(iii) の範囲をあわせると", math: `⟦${A}⟧` },
          ],
          check: { type: "linIneq", ineqs: [[E, op, `${c}`]], ans: A },
        };
      },
    },
    {
      id: "param-count", name: "整数解がちょうど n 個になる範囲", b: 65,
      make({ pc }) {
        const { k, c, b, m, n, op2, strict1 } = pc;
        // ①の解：x > m（strict1）または x ≧ m。整数解は m+1, …, m+n（strict1）または m, …, m+n−1
        const op1 = strict1 ? ">" : "ge";
        const e1 = [lin(k + c, b), k > 0 ? op1 : FLIP[op1], lin(c, k * m + b)];
        const first = strict1 ? m + 1 : m, last = first + n - 1;
        // ②：x < a なら last < a ≦ last+1、x ≦ a なら last ≦ a < last+1
        const A = op2 === "<" ? `${last} < a \\leqq ${last + 1}` : `${last} \\leqq a < ${last + 1}`;
        const W = `${last} \\leqq a \\leqq ${last + 1}`;
        const list = Array.from({ length: n }, (_, i) => first + i);
        return {
          question: `連立不等式 $\\begin{cases} ${e1[0]} ${T[e1[1]]} ${e1[2]} \\\\ x ${T[op2]} a \\end{cases}$ を満たす整数 $x$ がちょうど ${n} 個となるような、定数 $a$ の値の範囲を求めよ。`,
          answer: `$${A}$`,
          steps: [
            { text: `上の不等式を解くと $x ${T[op1]} ${m}$。これと $x ${T[op2]} a$ を同時に満たす整数が ${n} 個なので、その整数は小さいほうから`, math: `x = ${list.join(",\\ ")}` },
            { text: `つまり $x = ⟦${last}⟧$ は解に入り、$x = ${last + 1}$ は解に入らない。` },
            op2 === "<"
              ? { text: `$${last} < a$ が必要で、$a = ${last + 1}$ のときは $x < ${last + 1}$ なので $x = ${last + 1}$ は入らない（ちょうど ${n} 個）。$a > ${last + 1}$ だと $x = ${last + 1}$ も入ってしまう。よって`, math: `⟦${A}⟧` }
              : { text: `$${last} \\leqq a$ が必要で、$a = ${last}$ のときは $x \\leqq ${last}$ なので $x = ${last}$ も入る（ちょうど ${n} 個）。$a = ${last + 1}$ だと $x = ${last + 1}$ も入ってしまう。よって`, math: `⟦${A}⟧` },
          ],
          mistake: {
            claim: "端の値をどちらも含めて答えたもの",
            wrong: `$${W}$`,
            point: op2 === "<" ? `$a = ${last}$ のとき $x < ${last}$ となり、$x = ${last}$ が解に入らないので整数解は ${n - 1} 個になる。端の値は1つずつ代入して確かめる。` : `$a = ${last + 1}$ のとき $x \\leqq ${last + 1}$ となり、$x = ${last + 1}$ も解に入って整数解は ${n + 1} 個になる。端の値は1つずつ代入して確かめる。`,
          },
          check: { type: "paramIntCount", ineq: e1, op2, n, ans: A },
        };
      },
    },
    {
      id: "abs-proof", name: "絶対値の不等式の証明", b: 68,
      make({ pf }) {
        const s = pf.s, sg = s > 0 ? "+" : "-";
        return {
          kind: "proof",
          question: `実数 $a$、$b$ について、不等式 $|a ${sg} b| \\leqq |a| + |b|$ を証明せよ。また、等号が成り立つのはどのようなときか答えよ。`,
          answer: `（証明は解説を参照）等号は $${s > 0 ? "ab \\geqq 0" : "ab \\leqq 0"}$ のとき`,
          steps: [
            { text: `両辺とも 0 以上なので、両辺の2乗の差が 0 以上であることを示せばよい。` },
            { text: `$|a|^2 = a^2$、$|b|^2 = b^2$、$|a||b| = |ab|$ を使うと`, math: `(|a| + |b|)^2 - |a ${sg} b|^2 = a^2 + 2|ab| + b^2 - (a^2 ${sg} 2ab + b^2) = ⟦2(|ab| ${s > 0 ? "-" : "+"} ab)⟧` },
            { text: `どんな実数でも $|ab| \\geqq ${s > 0 ? "ab" : "-ab"}$ なので、これは 0 以上。よって $|a ${sg} b|^2 \\leqq (|a| + |b|)^2$ で、両辺とも 0 以上だから $|a ${sg} b| \\leqq |a| + |b|$。` },
            { text: `等号が成り立つのは $|ab| = ${s > 0 ? "ab" : "-ab"}$、すなわち ⟦${s > 0 ? "ab \\geqq 0" : "ab \\leqq 0"}⟧ のとき。（証明終）` },
          ],
          rubric: [
            { pts: 2, text: "両辺が 0 以上なので、2乗して比べればよいことを述べている" },
            { pts: 4, text: `$(|a| + |b|)^2 - |a ${sg} b|^2 = 2(|ab| ${s > 0 ? "-" : "+"} ab)$ を導いている` },
            { pts: 2, text: "これが 0 以上であることを示し、結論を書いている" },
            { pts: 2, text: `等号成立の条件 $${s > 0 ? "ab \\geqq 0" : "ab \\leqq 0"}$ を答えている` },
          ],
          check: { type: "absTriangle", s },
        };
      },
    },
  ],
};

for (const it of linIneqTheme.items) {
  const make = it.make;
  it.make = (ctx) => { const p = make(ctx); return { ...p, steps: safeBlanks(p.steps) }; };
}

export default [linIneqTheme];
