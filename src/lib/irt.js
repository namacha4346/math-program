// 想定正答率の計算と、目標の正答率に合う小問の組み合わせ選び
//
// 項目反応理論（IRT）の考え方を使う。
//   各小問は「目安偏差値 b」をもつ：偏差値 b の生徒がちょうど 50% 正解する、という意味。
//   偏差値 T の生徒の想定正答率は  P = 1 / (1 + exp(-1.7 × (T − b) / 10))
//   （偏差値 10 = 標準偏差 1 にあたる。1.7 は正規分布に近づけるための定数）
// b の値は今のところ作成者の見積もり（暫定）。実際の解答データが集まったら合わせ直す。

export const D = 1.7;

export function pCorrect(T, b) {
  return 1 / (1 + Math.exp((-D * (T - b)) / 10));
}

function* combos(arr, k, start = 0, acc = []) {
  if (acc.length === k) { yield acc.slice(); return; }
  for (let i = start; i < arr.length; i++) {
    acc.push(arr[i]);
    yield* combos(arr, k, i + 1, acc);
    acc.pop();
  }
}

// pool から n 個選ぶ。target は平均正答率（0〜1）か、小問ごとの正答率の配列
// 小問はやさしい順（b の小さい順）に並べ、配列の目標は大きい順にそろえて比べる
// 平均だけを合わせるために、ほとんど誰も解けない（または全員解ける）小問を混ぜないようにする。
// 想定正答率が 12% 未満・97% より上の小問1つにつき 0.06 の減点（目標そのものが極端なときは除く）
export const P_MIN = 0.12, P_MAX = 0.97;
export function extremePenalty(ps, target) {
  if (target < 0.25 || target > 0.9) return 0;
  return ps.reduce((s, p) => s + (p < P_MIN || p > P_MAX ? 0.06 : 0), 0);
}

// avoid：前の大問で使った小問の id。なるべく選ばないようにする（同じような問題の羅列を防ぐ）
export function selectItems(pool, n, T, target, r, { avoid = new Set() } = {}) {
  const each = Array.isArray(target) ? [...target].sort((u, v) => v - u) : null;
  const scored = [];
  for (const c of combos(pool, n)) {
    const items = [...c].sort((u, v) => u.b - v.b);
    const ps = items.map((it) => pCorrect(T, it.b));
    const mean = ps.reduce((s, p) => s + p, 0) / n;
    const gap = each ? ps.reduce((s, p, i) => s + Math.abs(p - each[i]), 0) / n : Math.abs(mean - target);
    // 目安偏差値が近すぎる小問ばかりにならないようにする
    let penalty = 0;
    for (let i = 1; i < items.length; i++) if (items[i].b - items[i - 1].b < 3) penalty += 0.02;
    for (const it of items) if (avoid.has(it.id)) penalty += 0.03;
    if (!each) penalty += extremePenalty(ps, target);
    scored.push({ items, ps, mean, gap, score: gap + penalty });
  }
  const best = Math.min(...scored.map((s) => s.score));
  const near = scored.filter((s) => s.score <= best + 0.015); // ほぼ同じ良さなら毎回変化をつける
  return near[Math.floor(r.next() * near.length)];
}

// 決まった小問（id の配列）をそのまま使う
export function fixedItems(pool, ids, T) {
  const items = ids.map((id) => pool.find((it) => it.id === id)).sort((u, v) => u.b - v.b);
  const ps = items.map((it) => pCorrect(T, it.b));
  return { items, ps, mean: ps.reduce((s, p) => s + p, 0) / ps.length, gap: 0 };
}
