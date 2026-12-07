// 数学Ⅰ 数と式（m1-1）大問テーマ：実数と根号
// 根号を含む式の計算・展開、分母の有理化、√(A²) = |A| と場合分け、整数部分と小数部分、二重根号、有理化した数の対称式、√p が無理数であることの証明
// 解説の ⟦ ⟧ は穴埋め・会話文で空欄にできる値（src/formats.js）
import { terms } from "../lib/tex.js";
import { Q } from "../lib/frac.js";
import { safeBlanks } from "./mA-2-perm.js";

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const isSq = (n) => n >= 0 && Number.isInteger(Math.sqrt(n));
const np = (n) => (n < 0 ? `(${n})` : `${n}`); // 負の数はかっこに入れる
const pm = (s) => (s > 0 ? "+" : "-");
const PRIMES = [2, 3, 5, 7, 11, 13];
const SQFREE = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17, 19, 21, 22, 23, 26, 29, 30];

// n = c^2 r（r は平方因数を含まない）と分ける
function sqrtSimp(n) {
  let c = 1, r = n;
  for (let k = 2; k * k <= r; k++) while (r % (k * k) === 0) { r /= k * k; c *= k; }
  return [c, r];
}
const rad = (r) => (r === 1 ? "" : `\\sqrt{${r}}`);
// 係数 c と根号の中 r の組の和：[[c, r], ...] → 「3 + 2\sqrt{5}」
const rsum = (list) => terms(list.map(([c, r]) => [c, rad(r)]));
// √n を簡単にした形
const sq = (n) => { const [c, r] = sqrtSimp(n); return rsum([[c, r]]); };
// （根号の和）/ d。d < 0 なら符号を分子に移す。d = 1 なら分数にしない
function rfrac(list, d) {
  if (d < 0) { list = list.map(([c, r]) => [-c, r]); d = -d; }
  const g = list.reduce((s, [c]) => gcd(s, c), d);
  list = list.map(([c, r]) => [c / g, r]); d /= g;
  if (d === 1) return rsum(list);
  const lead = list.find(([c]) => c !== 0);
  if (list.filter(([c]) => c !== 0).length === 1 && lead[0] < 0) return `-\\frac{${rsum([[-lead[0], lead[1]]])}}{${d}}`;
  return `\\frac{${rsum(list)}}{${d}}`;
}

const rootTheme = {
  id: "m1-1-set-root",
  unitId: "m1-1",
  name: "実数と根号",
  description: "根号を含む式の計算と展開、分母の有理化、√(A²) = |A| による場合分け、整数部分と小数部分、二重根号のはずし方、有理化した数の対称式、√p が無理数であることの背理法による証明まで",
  build(r) {
    // 根号の計算：√(a1² p) + √(a2² p) − √(a3² p)
    let si;
    do si = { p: r.pick([2, 3, 5, 6, 7]), a: [r.int(2, 6), r.int(2, 6), r.int(2, 6)] };
    while (new Set(si.a).size < 3 || si.a[0] + si.a[1] - si.a[2] === 0);
    // 展開：(m√p ± n√q)^2
    let ex;
    do ex = { p: r.pick(PRIMES.slice(0, 4)), q: r.pick(PRIMES.slice(0, 4)), m: r.int(1, 3), n: r.int(1, 3), sg: r.pick([1, -1]) };
    while (ex.p === ex.q);
    // 有理化：(√a + √b)/(√a − √b)、a > b は平方因数を含まず、互いに素（ab も平方因数を含まない）
    let ra;
    do ra = { a: r.pick(SQFREE.slice(0, 11)), b: r.pick(SQFREE.slice(0, 9)) };
    while (ra.a <= ra.b || gcd(ra.a, ra.b) !== 1);
    // √((x−p)^2) + √((x+q)^2) と場合分け
    const ab = { p: r.int(1, 6), q: r.int(1, 6), side: r.pick(["mid", "left"]) };
    // 整数部分・小数部分：k/(√N − m) = c(√N + m)
    let fr;
    do {
      const N = r.pick(SQFREE), m = r.int(1, Math.floor(Math.sqrt(N))), c = r.int(2, 4);
      fr = { N, m, c, d: N - m * m };
    } while (Math.floor(fr.c * Math.sqrt(fr.N)) === fr.c * Math.floor(Math.sqrt(fr.N)) || fr.c * fr.d > 40);
    // 二重根号：√(p + q ± 2√(pq))
    let dr;
    do dr = { p: r.int(2, 12), q: r.int(1, 8), sg: r.pick([1, -1]) };
    while (dr.p <= dr.q || isSq(dr.p * dr.q));
    // 二重根号（2 がない形）：√(m ± √n)、p + q = 2m、pq = n（n は平方因数を含まない）
    let dh;
    do dh = { p: r.int(2, 13), q: r.int(1, 9), sg: r.pick([1, -1]) };
    while (dh.p <= dh.q || (dh.p + dh.q) % 2 || sqrtSimp(dh.p * dh.q)[0] !== 1 || dh.p * dh.q === 1);
    // 対称式：x = (√a + √b)/(√a − √b)、y = (√a − √b)/(√a + √b)
    let sy;
    do sy = { a: r.int(3, 10), b: r.int(1, 7) };
    while (sy.a - sy.b < 2 ||isSq(sy.a * sy.b) || sqrtSimp(sy.a)[0] !== 1 || sqrtSimp(sy.b)[0] !== 1);
    // 無理数の証明
    const pr = { p: r.pick([2, 3, 5, 7]) };
    return { si, ex, ra, ab, fr, dr, dh, sy, pr };
  },
  intro: () => "次の問いに答えよ。答えに根号を含むときは、根号の中をできるだけ小さい自然数にし、分母に根号を含まない形で答えよ。",
  items: [
    {
      id: "simplify", name: "根号を含む式の計算", b: 36,
      make({ si }) {
        const { p, a } = si, n = a.map((x) => x * x * p), c = a[0] + a[1] - a[2];
        const E = `\\sqrt{${n[0]}} + \\sqrt{${n[1]}} - \\sqrt{${n[2]}}`, A = rsum([[c, p]]);
        return {
          question: `$${E}$ を計算せよ。`,
          answer: `$${A}$`,
          steps: [
            { text: `根号の中を「平方数 × ${p}」に分け、平方数の部分を根号の外に出す。$\\sqrt{k^2 a} = k\\sqrt{a}$（$k > 0$）を使う。` },
            { text: "", math: `\\sqrt{${n[0]}} = \\sqrt{${a[0]}^2 \\times ${p}} = ⟦${a[0]}\\sqrt{${p}}⟧,\\quad \\sqrt{${n[1]}} = ⟦${a[1]}\\sqrt{${p}}⟧,\\quad \\sqrt{${n[2]}} = ⟦${a[2]}\\sqrt{${p}}⟧` },
            { text: `$\\sqrt{${p}}$ を文字のようにみて係数を計算すると $${a[0]} + ${a[1]} - ${a[2]} = ⟦${c}⟧$ なので`, math: `${E} = ${A}` },
          ],
          check: { type: "rootVal", expr: E, want: A },
        };
      },
    },
    {
      id: "expand", name: "根号を含む式の展開", b: 40,
      make({ ex }) {
        const { p, q, m, n, sg } = ex;
        const mp = rsum([[m, p]]), nq = rsum([[n, q]]);
        const E = `(${mp} ${pm(sg)} ${nq})^2`, R = m * m * p + n * n * q, M = 2 * m * n * sg;
        const A = rsum([[R, 1], [M, p * q]]);
        return {
          question: `$${E}$ を計算せよ。`,
          answer: `$${A}$`,
          steps: [
            { text: `公式 $(A ${pm(sg)} B)^2 = A^2 ${pm(sg)} 2AB + B^2$ で、$A = ${mp}$、$B = ${nq}$ とする。` },
            { text: `$A^2 = ${m === 1 ? "" : `${m}^2 \\times `}${p} = ⟦${m * m * p}⟧$、$B^2 = ${n === 1 ? "" : `${n}^2 \\times `}${q} = ⟦${n * n * q}⟧$、$2AB = 2 \\times ${mp} \\times ${nq} = ⟦${rsum([[2 * m * n, p * q]])}⟧$ なので`, math: `${E} = ${m * m * p} + ${n * n * q} ${pm(sg)} ${rsum([[2 * m * n, p * q]])} = ${A}` },
          ],
          mistake: {
            claim: `$(${mp} ${pm(sg)} ${nq})^2$ を、$${mp}$ と $${nq}$ をそれぞれ2乗して${sg > 0 ? "足した" : "引いた"}もの`,
            wrong: `$${m * m * p + sg * n * n * q}$`,
            point: `2乗の公式では、$A$ と $B$ をかけた項 $${pm(sg)} 2AB = ${terms([[M, `\\sqrt{${p * q}}`]])}$ が出てくる。${sg > 0 ? "" : "また、$B^2$ の項は引くのではなく足す（$(-B)^2 = B^2$）。"}`,
          },
          check: { type: "rootVal", expr: E, want: A },
        };
      },
    },
    {
      id: "rationalize", name: "分母の有理化", b: 45,
      make({ ra }) {
        const { a, b } = ra;
        const E = `\\frac{\\sqrt{${a}} + \\sqrt{${b}}}{\\sqrt{${a}} - \\sqrt{${b}}}`;
        const A = rfrac([[a + b, 1], [2, a * b]], a - b), W = rfrac([[a + b, 1], [2, a * b]], a + b);
        return {
          question: `$${E}$ の分母を有理化せよ。`,
          answer: `$${A}$`,
          steps: [
            { text: `分母と分子に、分母の $\\sqrt{${a}} - \\sqrt{${b}}$ と符号を変えた $⟦\\sqrt{${a}} + \\sqrt{${b}}⟧$ をかける。$(A - B)(A + B) = A^2 - B^2$ で分母の根号が消える。` },
            { text: "分母は", math: `(\\sqrt{${a}} - \\sqrt{${b}})(\\sqrt{${a}} + \\sqrt{${b}}) = ${a} - ${b} = ⟦${a - b}⟧` },
            { text: "分子は", math: `(\\sqrt{${a}} + \\sqrt{${b}})^2 = ${a} + 2\\sqrt{${a * b}} + ${b} = ⟦${a + b} + 2\\sqrt{${a * b}}⟧` },
            { text: "約分できるときは約分して", math: `${E} = \\frac{${a + b} + 2\\sqrt{${a * b}}}{${a - b}} = ${A}` },
          ],
          mistake: {
            claim: `分母を $(\\sqrt{${a}} - \\sqrt{${b}})(\\sqrt{${a}} + \\sqrt{${b}}) = ${a} + ${b}$ と計算したもの`,
            wrong: `$${W}$`,
            point: `$(A - B)(A + B) = A^2 - B^2$ なので、分母は $${a} - ${b} = ${a - b}$ になる。足すのではなく引く。`,
          },
          check: { type: "rootVal", expr: E, want: A },
        };
      },
    },
    {
      id: "abs-root", name: "√(A²) = |A| と場合分け", b: 49,
      make({ ab }) {
        const { p, q, side } = ab;
        const f1 = terms([[1, "x^2"], [-2 * p, "x"], [p * p, ""]]), f2 = terms([[1, "x^2"], [2 * q, "x"], [q * q, ""]]);
        const E = `\\sqrt{${f1}} + \\sqrt{${f2}}`;
        const mid = side === "mid";
        const cond = mid ? `-${q} < x < ${p}` : `x < -${q}`;
        const A = mid ? `${p + q}` : terms([[-2, "x"], [p - q, ""]]);
        const xs = mid ? [-q + 0.3, (p - q) / 2, p - 0.4, -q + 0.01] : [-q - 0.2, -q - 3, -q - 7.5];
        return {
          question: `$${cond}$ のとき、$${E}$ を根号を使わずに表せ。`,
          answer: `$${A}$`,
          steps: [
            { text: `根号の中はそれぞれ $(x - ${p})^2$、$(x + ${q})^2$ と表せる。$\\sqrt{A^2} = |A|$ なので` , math: `${E} = |x - ${p}| + |x + ${q}|` },
            { text: `$${cond}$ のとき、$x - ${p}$ は ⟦負⟧ なので $|x - ${p}| = ⟦-(x - ${p})⟧$。${mid ? `$x + ${q}$ は ⟦正⟧ なので $|x + ${q}| = x + ${q}$。` : `$x + ${q}$ も ⟦負⟧ なので $|x + ${q}| = -(x + ${q})$。`}` },
            { text: "よって", math: mid ? `-(x - ${p}) + (x + ${q}) = ⟦${A}⟧` : `-(x - ${p}) - (x + ${q}) = ⟦${A}⟧` },
          ],
          why: {
            question: `$${cond}$ のとき、$\\sqrt{${f1}}$ を $x - ${p}$ と書きかえてはいけない理由を説明せよ。`,
            answer: `$\\sqrt{${f1}} = \\sqrt{(x - ${p})^2}$ は2乗して $(x - ${p})^2$ になる数のうち 0 以上のほうを表すので、$|x - ${p}|$ に等しい。$${cond}$ のとき $x - ${p} < 0$ なので、$x - ${p}$ は負の数になり、0 以上の値である $\\sqrt{(x - ${p})^2}$ と等しくならない。正しくは $-(x - ${p}) = ${terms([[-1, "x"], [p, ""]])}$ である。`,
            rubric: [
              { pts: 4, text: "$\\sqrt{A^2} = |A|$（根号は 0 以上の値を表す）ことを述べている" },
              { pts: 4, text: `与えられた範囲で $x - ${p} < 0$ であることを示している` },
              { pts: 2, text: `正しくは $-(x - ${p})$ になることを述べている` },
            ],
          },
          check: { type: "rootFn", expr: E, want: A, xs, lo: mid ? -q : null, hi: mid ? p : -q },
        };
      },
    },
    {
      id: "int-frac", name: "整数部分と小数部分", b: 53,
      make({ fr }) {
        const { N, m, c, d } = fr, k = c * d, s = Math.floor(c * Math.sqrt(N)), a = s + c * m;
        const E = `\\frac{${k}}{\\sqrt{${N}} - ${m}}`, B = terms([[c, `\\sqrt{${N}}`], [-s, ""]]);
        const s0 = Math.floor(Math.sqrt(N)), aw = c * s0 + c * m;
        return {
          question: `$${E}$ の整数部分を $a$、小数部分を $b$ とする。$a$、$b$ の値を求めよ。`,
          answer: `$a = ${a}$、$b = ${B}$`,
          steps: [
            { text: `まず分母を有理化する。分母と分子に $\\sqrt{${N}} + ${m}$ をかけると、分母は $${N} - ${m * m} = ${d}$ なので`, math: `${E} = \\frac{${k}(\\sqrt{${N}} + ${m})}{${d}} = ⟦${c}\\sqrt{${N}} + ${c * m}⟧` },
            { text: `$${c}\\sqrt{${N}} = \\sqrt{${c * c * N}}$ で、$${s}^2 = ${s * s} < ${c * c * N} < ${(s + 1) ** 2} = ${s + 1}^2$ なので $⟦${s}⟧ < ${c}\\sqrt{${N}} < ${s + 1}$。` },
            { text: `よって $${a} < ${c}\\sqrt{${N}} + ${c * m} < ${a + 1}$ となり、整数部分は $a = ⟦${a}⟧$。小数部分は、もとの数から整数部分を引いて` , math: `b = (${c}\\sqrt{${N}} + ${c * m}) - ${a} = ⟦${B}⟧` },
          ],
          mistake: {
            claim: `$\\sqrt{${N}}$ の整数部分が $${s0}$ なので、$${c}\\sqrt{${N}}$ の整数部分は $${c} \\times ${s0} = ${c * s0}$ と考えたもの`,
            wrong: `$a = ${aw}$、$b = ${terms([[c, `\\sqrt{${N}}`], [-c * s0, ""]])}$`,
            point: `$${c}\\sqrt{${N}}$ の整数部分は、$\\sqrt{${N}}$ の整数部分を ${c} 倍しても求められない（小数部分も ${c} 倍されて 1 をこえることがある）。$${c}\\sqrt{${N}} = \\sqrt{${c * c * N}}$ として、はさむ平方数を探す。このとき $b = ${terms([[c, `\\sqrt{${N}}`], [-c * s0, ""]])}$ は 1 以上になってしまう。`,
          },
          check: { type: "intFrac", expr: E, wantA: a, wantB: B },
        };
      },
    },
    {
      id: "double-root", name: "二重根号をはずす", b: 56,
      make({ dr }) {
        const { p, q, sg } = dr, s = p + q, [c, rr] = sqrtSimp(p * q);
        const E = `\\sqrt{${s} ${pm(sg)} ${2 * c}\\sqrt{${rr}}}`;
        const [cp, rp] = sqrtSimp(p), [cq, rq] = sqrtSimp(q);
        const A = rsum([[cp, rp], [sg * cq, rq]]), W = rsum([[cq, rq], [-cp, rp]]);
        const inner = c === 1 ? "" : `$${2 * c}\\sqrt{${rr}} = 2\\sqrt{${p * q}}$ と直してから、`;
        return {
          question: `$${E}$ の二重根号をはずして簡単にせよ。`,
          answer: `$${A}$`,
          steps: [
            { text: `${inner}$\\sqrt{(\\sqrt{a} ${pm(sg)} \\sqrt{b})^2} = \\sqrt{a + b ${pm(sg)} 2\\sqrt{ab}}$ を使う。足して $${s}$、かけて $${p * q}$ になる2数は $⟦${p}⟧$ と $⟦${q}⟧$。` },
            { text: "", math: `${s} ${pm(sg)} 2\\sqrt{${p * q}} = (\\sqrt{${p}} ${pm(sg)} \\sqrt{${q}})^2` },
            { text: `${sg < 0 ? `$\\sqrt{${p}} > \\sqrt{${q}}$ なので、$\\sqrt{${p}} - \\sqrt{${q}}$ は正。根号は 0 以上の値を表すので、大きいほうから小さいほうを引く形で` : "どちらも正なので"}`, math: `${E} = \\sqrt{${p}} ${pm(sg)} \\sqrt{${q}} = ⟦${A}⟧` },
          ],
          ...(sg < 0 ? {
            mistake: {
              claim: `$(\\sqrt{${q}} - \\sqrt{${p}})^2$ も $${s} - 2\\sqrt{${p * q}}$ になるので、二重根号をはずすと $\\sqrt{${q}} - \\sqrt{${p}}$ になるという考え`,
              wrong: `$${W}$`,
              point: `$\\sqrt{${q}} - \\sqrt{${p}}$ は負の数で、根号で表された 0 以上の数と等しくならない。$\\sqrt{A^2} = |A|$ なので、大きいほうから小さいほうを引いた $\\sqrt{${p}} - \\sqrt{${q}}$ が答え。`,
            },
          } : {}),
          check: { type: "rootVal", expr: E, want: A },
        };
      },
    },
    {
      id: "sym-root", name: "有理化した数の対称式", b: 60,
      make({ sy }) {
        const { a, b } = sy;
        const ra = b === 1 ? "1" : `\\sqrt{${b}}`;
        const X = `\\frac{\\sqrt{${a}} + ${ra}}{\\sqrt{${a}} - ${ra}}`, Y = `\\frac{\\sqrt{${a}} - ${ra}}{\\sqrt{${a}} + ${ra}}`;
        const S = new Q(2 * (a + b), a - b), V = S.mul(S).sub(2), V3 = S.mul(S).mul(S).sub(S.mul(3));
        return {
          question: `$x = ${X}$、$y = ${Y}$ のとき、$x + y$、$x^2 + y^2$、$x^3 + y^3$ の値を求めよ。`,
          answer: `$x + y = ${S.tex()}$、$x^2 + y^2 = ${V.tex()}$、$x^3 + y^3 = ${V3.tex()}$`,
          steps: [
            { text: `$x$ と $y$ は分母と分子を入れかえた数なので、$xy = ⟦1⟧$。` },
            { text: `通分すると、分母は $(\\sqrt{${a}} - ${ra})(\\sqrt{${a}} + ${ra}) = ${a} - ${b} = ${a - b}$、分子は $(\\sqrt{${a}} + ${ra})^2 + (\\sqrt{${a}} - ${ra})^2 = 2(${a} + ${b})$ なので`, math: `x + y = \\frac{${2 * (a + b)}}{${a - b}} = ⟦${S.tex()}⟧` },
            { text: "対称式なので $x + y$ と $xy$ で表す。", math: `x^2 + y^2 = (x + y)^2 - 2xy = ⟦${V.tex()}⟧` },
            { text: "", math: `x^3 + y^3 = (x + y)^3 - 3xy(x + y) = ⟦${V3.tex()}⟧` },
          ],
          check: { type: "rootVals", pairs: [[`${X} + ${Y}`, S.tex()], [`(${X})^2 + (${Y})^2`, V.tex()], [`(${X})^3 + (${Y})^3`, V3.tex()]] },
        };
      },
    },
    {
      id: "double-root-half", name: "2 のない二重根号", b: 62,
      make({ dh }) {
        const { p, q, sg } = dh, m = (p + q) / 2, n = p * q;
        const E = `\\sqrt{${m} ${pm(sg)} \\sqrt{${n}}}`;
        const [cp, rp] = sqrtSimp(2 * p), [cq, rq] = sqrtSimp(2 * q);
        const A = rfrac([[cp, rp], [sg * cq, rq]], 2);
        return {
          question: `$${E}$ の二重根号をはずして簡単にせよ。`,
          answer: `$${A}$`,
          steps: [
            { text: `根号の中に「$2\\sqrt{\\quad}$」の形がないので、根号の中の分母と分子に 2 をかけて $2\\sqrt{${n}}$ をつくる。` },
            { text: "", math: `${E} = \\sqrt{\\frac{${2 * m} ${pm(sg)} 2\\sqrt{${n}}}{2}} = \\frac{\\sqrt{${2 * m} ${pm(sg)} 2\\sqrt{${n}}}}{\\sqrt{2}}` },
            { text: `足して $${2 * m}$、かけて $${n}$ になる2数は $⟦${p}⟧$ と $⟦${q}⟧$ なので、分子は $\\sqrt{${p}} ${pm(sg)} ${rsum([[1, q]])}$ になる。`, math: `${E} = \\frac{\\sqrt{${p}} ${pm(sg)} ${rsum([[1, q]])}}{\\sqrt{2}}` },
            { text: "分母と分子に $\\sqrt{2}$ をかけて有理化すると", math: `= \\frac{\\sqrt{${2 * p}} ${pm(sg)} \\sqrt{${2 * q}}}{2} = ⟦${A}⟧` },
          ],
          check: { type: "rootVal", expr: E, want: A },
        };
      },
    },
    {
      id: "irrational-proof", name: "√p が無理数であることの証明", b: 66,
      make({ pr }) {
        const { p } = pr;
        return {
          kind: "proof",
          question: `$\\sqrt{${p}}$ が無理数であることを証明せよ。ただし、自然数 $n$ について「$n^2$ が ${p} の倍数ならば $n$ は ${p} の倍数である」ことは用いてよい。`,
          answer: "（証明は解説を参照）",
          steps: [
            { text: `$\\sqrt{${p}}$ が無理数でない、つまり ⟦有理数⟧ であると仮定する（背理法）。$\\sqrt{${p}} > 0$ なので、互いに素な自然数 $m$、$n$ を使って $\\sqrt{${p}} = \\frac{m}{n}$ と表せる。` },
            { text: `両辺を2乗して分母をはらうと`, math: `m^2 = ⟦${p}n^2⟧` },
            { text: `よって $m^2$ は ${p} の倍数なので、$m$ も ${p} の倍数。$m = ${p}k$（$k$ は自然数）とおくと $${p * p}k^2 = ${p}n^2$、すなわち`, math: `n^2 = ⟦${p}k^2⟧` },
            { text: `よって $n^2$ も ${p} の倍数なので、$n$ も ${p} の倍数。すると $m$ と $n$ はどちらも ${p} の倍数になり、⟦互いに素⟧ であることに矛盾する。` },
            { text: `したがって、仮定は誤りで、$\\sqrt{${p}}$ は無理数である。（証明終）` },
          ],
          rubric: [
            { pts: 2, text: "有理数であると仮定し、互いに素な自然数 m, n で $\\frac{m}{n}$ と表している" },
            { pts: 3, text: `$m^2 = ${p}n^2$ から $m$ が ${p} の倍数であることを導いている` },
            { pts: 3, text: `$n$ も ${p} の倍数であることを導いている` },
            { pts: 2, text: "互いに素であることとの矛盾を述べ、結論を書いている" },
          ],
          check: { type: "irrational", p },
        };
      },
    },
  ],
};

for (const it of rootTheme.items) {
  const make = it.make;
  it.make = (ctx) => { const p = make(ctx); return { ...p, steps: safeBlanks(p.steps) }; };
}

export default [rootTheme];
