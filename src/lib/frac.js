// 有理数（分数）を正確に扱うための小さなクラス
const gcd = (a, b) => {
  a = Math.abs(a); b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
};

export class Q {
  constructor(n, d = 1) {
    if (!Number.isInteger(n) || !Number.isInteger(d)) throw new Error(`Q: 整数ではない値 ${n}/${d}`);
    if (d === 0) throw new Error("Q: 分母が0");
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d);
    this.n = n / g || 0; // -0 を 0 に
    this.d = d / g;
  }
  static of(x) { return x instanceof Q ? x : new Q(x, 1); }
  add(o) { o = Q.of(o); return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return this.add(Q.of(o).neg()); }
  mul(o) { o = Q.of(o); return new Q(this.n * o.n, this.d * o.d); }
  div(o) { o = Q.of(o); return new Q(this.n * o.d, this.d * o.n); }
  neg() { return new Q(-this.n, this.d); }
  abs() { return new Q(Math.abs(this.n), this.d); }
  sign() { return Math.sign(this.n); }
  isZero() { return this.n === 0; }
  isInt() { return this.d === 1; }
  cmp(o) { o = Q.of(o); return Math.sign(this.n * o.d - o.n * this.d); }
  eq(o) { return this.cmp(o) === 0; }
  lt(o) { return this.cmp(o) < 0; }
  gt(o) { return this.cmp(o) > 0; }
  valueOf() { return this.n / this.d; }
  tex() {
    if (this.d === 1) return String(this.n);
    return `${this.n < 0 ? "-" : ""}\\frac{${Math.abs(this.n)}}{${this.d}}`;
  }
  toString() { return this.tex(); }
}

export const min = (...xs) => xs.map(Q.of).reduce((m, x) => (x.lt(m) ? x : m));
export const max = (...xs) => xs.map(Q.of).reduce((m, x) => (x.gt(m) ? x : m));
