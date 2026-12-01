// $...$ を含む文章を HTML にする（数式は KaTeX で表示）
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export function math(tex, display = false) {
  if (!window.katex) return `<code>${esc(tex)}</code>`;
  return window.katex.renderToString(tex, { throwOnError: false, displayMode: display });
}

export function rich(text) {
  return text.split("$").map((seg, i) => (i % 2 ? math(seg) : esc(seg))).join("");
}
