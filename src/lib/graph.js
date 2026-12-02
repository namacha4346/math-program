// 二次関数のグラフを SVG で描き、スライダーやドラッグで動かせるようにする
//
// set(config) に渡す設定：
//   f(x, t)       … 描く関数（x の二次関数。t はスライダーで動かす文字）
//   param         … { name, min, max, step, value } 文字 t のスライダー（省略可）
//   openDomain   … true のとき定義域の両端を含まない（省略可）
//   domain(t)     … 定義域 [lo, hi]（省略可）。定義域上の最大・最小を表示する
//   ghost(x)      … 比較用に点線で描く関数（省略可）、ghostLabel … その名前
//   vlines        … 縦の補助線の x 座標の配列（省略可）
//   xHighlight(x) … x 軸上で塗る範囲（不等式の解など）（省略可）
//   drag          … { onDrag(x, y) } 頂点をドラッグできるようにする（省略可）
//   view          … { xmin, xmax, ymin, ymax }（省略時は自動）
import { rich } from "./render.js";

const W = 400, H = 400;
export const fmt = (x) => {
  const v = Math.round(x * 100) / 100;
  return (Object.is(v, -0) ? 0 : v).toString().replace("-", "−");
};
const fmtTex = (x) => fmt(x).replace("−", "-");

// f(x) = Ax^2 + Bx + C の係数を3点から求める
function coeffs(f) {
  const f0 = f(0), f1 = f(1), fm = f(-1);
  return { A: (f1 + fm - 2 * f0) / 2, B: (f1 - fm) / 2, C: f0 };
}

function polyTex({ A, B, C }) {
  const parts = [];
  const add = (c, v) => {
    if (Math.abs(c) < 1e-9) return;
    const abs = Math.abs(c), sgn = c < 0 ? "-" : "+";
    const body = v && Math.abs(abs - 1) < 1e-9 ? v : fmtTex(abs) + v;
    parts.push(parts.length ? ` ${sgn} ${body}` : `${c < 0 ? "-" : ""}${body}`);
  };
  add(A, "x^2"); add(B, "x"); add(C, "");
  return parts.join("") || "0";
}

function autoView(cfg, t) {
  const ts = cfg.param ? Array.from({ length: 9 }, (_, i) => cfg.param.min + ((cfg.param.max - cfg.param.min) * i) / 8) : [t];
  const xs = [], ys = [];
  for (const u of ts) {
    const f = (x) => cfg.f(x, u);
    const { A, B } = coeffs(f);
    const p = A ? -B / (2 * A) : 0;
    const d = cfg.domain ? cfg.domain(u) : null;
    const cand = d ? [p, d[0], d[1]] : [p - 3, p, p + 3];
    xs.push(...cand);
    ys.push(...cand.map(f), f(p));
  }
  (cfg.vlines || []).forEach((x) => xs.push(x));
  xs.push(0); ys.push(0);
  let xmin = Math.min(...xs) - 2, xmax = Math.max(...xs) + 2;
  let ymin = Math.min(...ys) - 2, ymax = Math.max(...ys) + 2;
  if (xmax - xmin < 8) { const c = (xmin + xmax) / 2; xmin = c - 4; xmax = c + 4; }
  if (ymax - ymin < 8) { const c = (ymin + ymax) / 2; ymin = c - 4; ymax = c + 4; }
  return { xmin: Math.floor(xmin), xmax: Math.ceil(xmax), ymin: Math.floor(ymin), ymax: Math.ceil(ymax) };
}

export function createGraph(root) {
  root.innerHTML = `<svg class="graph" viewBox="0 0 ${W} ${H}" role="img" aria-label="グラフ"></svg>
    <div class="graph-param"></div><div class="graph-info"></div>`;
  const svg = root.querySelector("svg");
  const paramBox = root.querySelector(".graph-param");
  const info = root.querySelector(".graph-info");
  let cfg = null, t = 0, view = null, dragging = false;

  function set(c, { keepView = false } = {}) {
    cfg = c;
    t = c.param ? c.param.value : 0;
    if (!keepView || !view) view = c.view || autoView(c, t);
    buildParam();
    draw();
  }

  function buildParam() {
    paramBox.innerHTML = "";
    if (!cfg.param) return;
    const p = cfg.param;
    paramBox.innerHTML = `<label class="slider"><span class="name">${rich(`$${p.name}$`)} = <output>${fmt(t)}</output></span>
      <input type="range" min="${p.min}" max="${p.max}" step="${p.step}" value="${t}"></label>
      <p class="hint">スライダーで ${rich(`$${p.name}$`)} を動かして、グラフがどう変わるか確かめよう。</p>`;
    const inp = paramBox.querySelector("input"), out = paramBox.querySelector("output");
    inp.addEventListener("input", () => { t = +inp.value; out.textContent = fmt(t); draw(); });
  }

  const sx = (x) => ((x - view.xmin) / (view.xmax - view.xmin)) * W;
  const sy = (y) => H - ((y - view.ymin) / (view.ymax - view.ymin)) * H;
  const ix = (px) => view.xmin + (px / W) * (view.xmax - view.xmin);
  const iy = (py) => view.ymin + ((H - py) / H) * (view.ymax - view.ymin);

  function curvePath(f, lo = view.xmin, hi = view.xmax) {
    const N = 600, pad = (view.ymax - view.ymin) * 3;
    let d = "", pen = false;
    for (let i = 0; i <= N; i++) {
      const x = lo + ((hi - lo) * i) / N, y = f(x);
      if (y < view.ymin - pad || y > view.ymax + pad) { pen = false; continue; }
      d += `${pen ? "L" : "M"}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`;
      pen = true;
    }
    return d;
  }

  // 大事な点（頂点・定義域の両端）が表示範囲の外に出たら、範囲を広げる（上下に10%の余白）。
  // ドラッグ中（自由に動かすモード）は範囲を固定したままにする。
  function fitView(f, px) {
    if (dragging || cfg.drag) return false;
    const pts = [];
    if (px >= view.xmin && px <= view.xmax) pts.push(f(px));
    if (cfg.domain) for (const x of cfg.domain(t)) pts.push(f(x));
    const lo = Math.min(...pts), hi = Math.max(...pts);
    if (!pts.length || (lo >= view.ymin && hi <= view.ymax)) return false;
    const ymin = Math.min(view.ymin, lo), ymax = Math.max(view.ymax, hi), pad = (ymax - ymin) * 0.1;
    view = { ...view, ymin: Math.floor(ymin - pad), ymax: Math.ceil(ymax + pad) };
    return true;
  }

  function draw() {
    const f = (x) => cfg.f(x, t);
    const k = coeffs(f);
    const px = -k.B / (2 * k.A), py = f(px);
    if (fitView(f, px)) return draw();
    const out = [];
    const spanX = view.xmax - view.xmin, spanY = view.ymax - view.ymin;
    const step = (span) => (span <= 16 ? 1 : span <= 40 ? 2 : span <= 100 ? 5 : 10);
    const gx = step(spanX), gy = step(spanY);

    // 方眼と目盛り
    for (let x = Math.ceil(view.xmin / gx) * gx; x <= view.xmax; x += gx)
      out.push(`<line class="grid" x1="${sx(x)}" y1="0" x2="${sx(x)}" y2="${H}"/>`);
    for (let y = Math.ceil(view.ymin / gy) * gy; y <= view.ymax; y += gy)
      out.push(`<line class="grid" x1="0" y1="${sy(y)}" x2="${W}" y2="${sy(y)}"/>`);
    const ax = Math.min(Math.max(sy(0), 0), H), ay = Math.min(Math.max(sx(0), 0), W);
    out.push(`<line class="axis" x1="0" y1="${ax}" x2="${W}" y2="${ax}"/><line class="axis" x1="${ay}" y1="0" x2="${ay}" y2="${H}"/>`);
    out.push(`<text class="lbl" x="${W - 12}" y="${ax - 6}">x</text><text class="lbl" x="${ay + 6}" y="12">y</text>`);
    for (let x = Math.ceil(view.xmin / gx) * gx; x <= view.xmax; x += gx)
      if (x !== 0 && x % (gx * 2) === 0 && sx(x) > 14 && sx(x) < W - 14) out.push(`<text class="tick" x="${sx(x)}" y="${Math.min(ax + 14, H - 2)}" text-anchor="middle">${fmt(x)}</text>`);
    for (let y = Math.ceil(view.ymin / gy) * gy; y <= view.ymax; y += gy)
      if (y !== 0 && y % (gy * 2) === 0 && sy(y) > 12 && sy(y) < H - 8) out.push(`<text class="tick" x="${Math.max(ay - 4, 22)}" y="${sy(y) + 4}" text-anchor="end">${fmt(y)}</text>`);
    out.push(`<text class="tick" x="${ay - 4}" y="${ax + 14}" text-anchor="end">O</text>`);

    // x 軸上の範囲（不等式の解など）
    if (cfg.xHighlight) {
      const N = 800;
      let start = null;
      for (let i = 0; i <= N; i++) {
        const x = view.xmin + (spanX * i) / N, on = cfg.xHighlight(x);
        if (on && start === null) start = x;
        if ((!on || i === N) && start !== null) {
          out.push(`<line class="xhl" x1="${sx(start)}" y1="${ax}" x2="${sx(on ? x : x - spanX / N)}" y2="${ax}"/>`);
          start = null;
        }
      }
    }

    for (const x of cfg.vlines || []) out.push(`<line class="vline" x1="${sx(x)}" y1="0" x2="${sx(x)}" y2="${H}"/><text class="tick" x="${sx(x) + 4}" y="14">x=${fmt(x)}</text>`);

    // 軸（対称軸）
    out.push(`<line class="sym" x1="${sx(px)}" y1="0" x2="${sx(px)}" y2="${H}"/><text class="lineLbl" x="${sx(px) + 4}" y="${H - 6}">軸</text>`);

    if (cfg.ghost) out.push(`<path class="ghost" d="${curvePath(cfg.ghost)}"/>`);
    out.push(`<path class="curve" d="${curvePath(f)}"/>`);

    // 定義域と最大・最小
    let ext = null;
    if (cfg.domain) {
      const [lo, hi] = cfg.domain(t);
      out.push(`<path class="dom" d="${curvePath(f, lo, hi)}"/>`);
      for (const x of [lo, hi]) out.push(`<line class="vline" x1="${sx(x)}" y1="0" x2="${sx(x)}" y2="${H}"/>`);
      out.push(`<text class="lineLbl" x="${sx(lo) + 4}" y="${H - 20}">定義域</text>`);
      const cand = lo === hi ? [lo] : [lo, hi];
      if (px > lo && px < hi) cand.push(px);
      const vals = cand.map((x) => ({ x, y: f(x) }));
      const min = Math.min(...vals.map((point) => point.y));
      const max = Math.max(...vals.map((point) => point.y));
      const pointsAt = (value) => vals.filter((point) => Math.abs(point.y - value) <= 1e-9
        && (!cfg.openDomain || (lo < point.x && point.x < hi)))
        .sort((a, b) => a.x - b.x);
      const mn = pointsAt(min), mx = pointsAt(max);
      ext = { min, max, mn, mx, lo, hi };
      for (const [points, value, cls, name] of [[mx, max, "pmax", "最大"], [mn, min, "pmin", "最小"]]) {
        for (const point of points) {
          out.push(`<circle class="${cls}" cx="${sx(point.x)}" cy="${sy(point.y)}" r="6"/>`);
        }
        const [first] = points;
        if (!first) continue;
        out.push(`<text class="plbl ${cls}" x="${Math.min(sx(first.x) + 8, W - 90)}" y="${Math.max(sy(first.y) - 8, 14)}">${name} ${fmt(value)}</text>`);
      }
    }

    // x 軸との共有点
    const D = k.B * k.B - 4 * k.A * k.C;
    const roots = D > 1e-9 ? [(-k.B - Math.sqrt(D)) / (2 * k.A), (-k.B + Math.sqrt(D)) / (2 * k.A)] : Math.abs(D) <= 1e-9 ? [px] : [];
    for (const x of roots) out.push(`<circle class="root" cx="${sx(x)}" cy="${ax}" r="4"/>`);

    // 頂点
    out.push(`<circle class="vertex${cfg.drag ? " handle" : ""}" cx="${sx(px)}" cy="${sy(py)}" r="${cfg.drag ? 9 : 5}"/>`);

    svg.innerHTML = `<defs><clipPath id="clip"><rect width="${W}" height="${H}"/></clipPath></defs><g clip-path="url(#clip)">${out.join("")}</g>`;

    // 情報欄
    const rows = [
      `$y = ${polyTex(k)}$`,
      `頂点 $(${fmtTex(px)},\\ ${fmtTex(py)})$、軸 $x = ${fmtTex(px)}$`,
      `判別式 $D = ${fmtTex(D)}$ → ${cfg.openDomain ? "放物線と " : ""}$x$ 軸との共有点 ${roots.length} 個${roots.length ? `（$x = ${roots.map(fmtTex).join(",\\ ")}$）` : ""}`,
    ];
    const locations = (points) => points.map((point) => fmtTex(point.x)).join(",\\ ");
    if (ext) {
      const relation = cfg.openDomain ? "<" : "\\leqq";
      const describe = (name, value, points) => points.length
        ? `${name}値 $${fmtTex(value)}$（$x = ${locations(points)}$）`
        : `${name}値なし`;
      rows.push(`定義域 $${fmtTex(ext.lo)} ${relation} x ${relation} ${fmtTex(ext.hi)}$：${describe("最大", ext.max, ext.mx)}、${describe("最小", ext.min, ext.mn)}`);
    }
    if (cfg.ghost) rows.push(`点線：${cfg.ghostLabel || "比較用"}`);
    info.innerHTML = rows.map((r) => `<div>${rich(r)}</div>`).join("");
  }

  // 頂点のドラッグ
  const toGraph = (ev) => {
    const r = svg.getBoundingClientRect();
    return [ix(((ev.clientX - r.left) / r.width) * W), iy(((ev.clientY - r.top) / r.height) * H)];
  };
  svg.addEventListener("pointerdown", (ev) => {
    if (!cfg?.drag || !ev.target.classList.contains("handle")) return;
    dragging = true;
    svg.setPointerCapture(ev.pointerId);
    ev.preventDefault();
  });
  svg.addEventListener("pointermove", (ev) => {
    if (!dragging) return;
    const [x, y] = toGraph(ev);
    cfg.drag.onDrag(Math.round(x * 2) / 2, Math.round(y * 2) / 2);
  });
  const end = () => { dragging = false; };
  svg.addEventListener("pointerup", end);
  svg.addEventListener("pointercancel", end);

  return { set };
}
