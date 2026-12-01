// 数式（KaTeX 用の TeX 文字列）を組み立てる関数
import { Q } from "./frac.js";

// 文字の前に付く係数：1 → ""、-1 → "-"
export function coef(c) {
  c = Q.of(c);
  if (c.eq(1)) return "";
  if (c.eq(-1)) return "-";
  return c.tex();
}

// [[係数, 文字の部分], ...] を符号付きでつなげる。係数0の項は省く
export function terms(list) {
  let out = "";
  for (const [c0, v] of list) {
    const c = Q.of(c0);
    if (c.isZero()) continue;
    const abs = c.abs();
    const body = v ? (abs.eq(1) ? "" : abs.tex()) + v : abs.tex();
    if (out === "") out = (c.sign() < 0 ? "-" : "") + body;
    else out += (c.sign() < 0 ? " - " : " + ") + body;
  }
  return out || "0";
}

export const poly2 = (a, b, c, v = "x") => terms([[a, `${v}^2`], [b, v], [c, ""]]);
export const poly1 = (b, c, v = "x") => terms([[b, v], [c, ""]]);

// x - p（p=0 なら x）
export function shift(p, v = "x") {
  p = Q.of(p);
  if (p.isZero()) return v;
  return `${v} ${p.sign() > 0 ? "-" : "+"} ${p.abs().tex()}`;
}

// a(x - p)^2 + q
export function vertexForm(a, p, q, v = "x") {
  p = Q.of(p);
  const sq = p.isZero() ? `${v}^2` : `(${shift(p, v)})^2`;
  return terms([[a, sq], [q, ""]]);
}

// 「+ 3」「- 3」（0 なら空）
export function signed(x) {
  x = Q.of(x);
  if (x.isZero()) return "";
  return x.sign() > 0 ? `+ ${x.tex()}` : `- ${x.abs().tex()}`;
}

// (x - r)（r=0 なら x）
export const factor = (r, v = "x") => (Q.of(r).isZero() ? v : `(${shift(r, v)})`);

export const pt = (x, y) => `\\left(${Q.of(x).tex()},\\ ${Q.of(y).tex()}\\right)`;

export const cases = (rows) =>
  `\\begin{cases} ${rows.map(([e, c]) => `${e} & (${c})`).join(" \\\\ ")} \\end{cases}`;

export const aligned = (lines) => `\\begin{aligned} ${lines.join(" \\\\ ")} \\end{aligned}`;

export const list = (xs) => xs.map((x) => Q.of(x).tex()).join(",\\ ");
