// 大問の作成：共通の設定をつくり、目標の正答率に合う小問を選んで並べる
import { rng, newSeed } from "./lib/rng.js";
import { selectItems, fixedItems } from "./lib/irt.js";

// opts: { n: 小問数, T: 対象偏差値, target: 平均正答率(0〜1) か 小問ごとの配列, itemIds?: 小問を固定するとき }
export function makeSet(theme, opts, seed = newSeed()) {
  const r = rng(seed);
  const ctx = theme.build(r);
  const pick = opts.itemIds
    ? fixedItems(theme.items, opts.itemIds, opts.T)
    : selectItems(theme.items, Math.min(opts.n, theme.items.length), opts.T, opts.target, r);
  const subs = pick.items.map((it, i) => ({ id: it.id, name: it.name, b: it.b, p: pick.ps[i], ...it.make(ctx) }));
  return {
    themeId: theme.id,
    unitId: theme.unitId,
    name: theme.name,
    intro: theme.intro(ctx),
    graph: theme.graph(ctx),
    subs,
    mean: pick.mean,
    gap: pick.gap,
    opts,
    seed,
  };
}
