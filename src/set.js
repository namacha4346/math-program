// 大問の作成
//   1. 共通の設定（ctx）を乱数で決め、すべての小問の候補を作る
//   2. 選んだ出題形式で出せる候補にしぼり、目標の正答率に合う小問の組み合わせを選ぶ
//   3. 選んだ小問に出題形式を割り当てる（目標に合い、形式がなるべくばらけるように）
//   4. 形式に合わせて問題文・答え・解説を変換する
import { rng, newSeed } from "./lib/rng.js";
import { selectItems, pCorrect, extremePenalty } from "./lib/irt.js";
import { formatsOf, variantsOf, formatOffset, applyFormat, FORMATS } from "./formats.js";

const ALL_FORMATS = FORMATS.map((f) => f.id);

// opts:
//   n: 小問数, T: 対象偏差値, target: 平均正答率(0〜1) か 小問ごとの配列
//   formats: 使ってよい出題形式, spread: 形式をなるべくばらけさせるか
//   avoid: { items: Set<小問id>, formats: Map<形式, 使った回数> }（前の大問で使ったもの）
//   fixed: [{ id, format, variant }]（類題で小問と形式をそのまま使うとき）
export function makeSet(theme, opts, seed = newSeed()) {
  const r = rng(seed);
  const ctx = theme.build(r);
  const allowed = opts.formats?.length ? opts.formats : ALL_FORMATS;
  const avoid = opts.avoid || { items: new Set(), formats: new Map() };

  // 候補：使える形式（と、その中の種類）ごとの目安偏差値
  const cands = [];
  for (const it of theme.items) {
    const sub = it.make(ctx);
    const os = [];
    for (const f of formatsOf(sub).filter((f) => allowed.includes(f)))
      for (const v of variantsOf(sub, f)) os.push({ format: f, variant: v, b: it.b + formatOffset(f, v) });
    if (os.length) cands.push({ id: it.id, name: it.name, tip: it.tip || null, cautionAt: it.cautionAt ?? null, sub, opts: os, b: avg(os.map((o) => o.b)) });
  }

  let chosen;
  if (opts.fixed) {
    chosen = opts.fixed
      .map((fx) => {
        const c = cands.find((x) => x.id === fx.id);
        const o = c && (c.opts.find((o) => o.format === fx.format && o.variant === fx.variant) || c.opts[0]);
        return c && { ...c, pick: o };
      })
      .filter(Boolean);
  } else if (!cands.length) {
    chosen = [];
  } else {
    const n = Math.min(opts.n, cands.length);
    const sel = selectItems(cands, n, opts.T, opts.target, r, { avoid: avoid.items });
    chosen = assignFormats(sel.items, opts, avoid, r);
  }
  chosen.sort((u, w) => u.pick.b - w.pick.b);

  const subs = chosen.map((c) => ({
    id: c.id,
    name: c.name,
    tip: c.tip,
    b: c.pick.b,
    p: pCorrect(opts.T, c.pick.b),
    ...applyFormat(c.sub, c.pick.format, r, c.pick.variant),
    // 生徒用シート（src/lib/student.js）で使う：形式を変える前の問題と答え、よくある間違いの指摘、理由の説明
    guide: { question: c.sub.question, answer: c.sub.answer, proof: c.sub.kind === "proof", point: c.sub.mistake?.point || null, cautionAt: c.cautionAt, why: c.sub.why || null },
  }));
  const intro = theme.intro(ctx);
  const prompts = chosen.map(({ sub, pick }) => {
    if (pick.variant === "why") return sub.why.question;
    if (pick.variant === "mistake") return [sub.question, sub.mistake.claim, sub.mistake.wrong];
    return sub.question;
  });
  const promptKey = JSON.stringify([intro, ...prompts]);
  const mean = subs.length ? avg(subs.map((s) => s.p)) : 0;
  const each = Array.isArray(opts.target) ? [...opts.target].sort((u, w) => w - u) : null;
  const gap = !subs.length ? 1 : each ? avg(subs.map((s, i) => Math.abs(s.p - (each[i] ?? each.at(-1))))) : Math.abs(mean - opts.target);
  return {
    themeId: theme.id,
    unitId: theme.unitId,
    name: theme.name,
    intro,
    promptKey,
    graph: theme.graph ? theme.graph(ctx) : null,
    subs,
    mean,
    gap: opts.fixed ? 0 : gap,
    short: !opts.fixed && cands.length < opts.n ? cands.length : 0,
    ctxKey: JSON.stringify(ctx, (k, v) => (typeof v === "function" ? undefined : v)),
    opts,
    seed,
  };
}

// テーマを順に使い、同じ問題文が一つのセットに入らないようにする。
export function makeSetBatch(themes, opts, count, nextSeed = newSeed) {
  const sets = [];
  const avoid = { items: new Set(), formats: new Map() };
  const seenPrompts = new Set();
  const seenContexts = new Set();
  for (let i = 0; i < count && themes.length; i++) {
    const theme = themes[i % themes.length];
    let set;
    for (let attempt = 0; attempt < 8; attempt++) {
      const candidate = makeSet(theme, { ...opts, avoid }, nextSeed());
      if (!candidate.subs.length || seenPrompts.has(candidate.promptKey)) continue;
      set = candidate;
      if (!seenContexts.has(candidate.ctxKey)) break;
    }
    if (!set) continue;

    sets.push(set);
    seenPrompts.add(set.promptKey);
    seenContexts.add(set.ctxKey);
    for (const sub of set.subs) {
      avoid.items.add(sub.id);
      avoid.formats.set(sub.format, (avoid.formats.get(sub.format) || 0) + 1);
    }
  }
  return sets;
}

// 類題の表示と一致するよう、整数パーセントで難しさを比較する。
export function makeSimilarSet(theme, original, action, seed = newSeed()) {
  const same = action === "same";
  const direction = action === "easier" ? 1 : -1;
  const shift = (value) => Math.min(0.95, Math.max(0.05, value + direction * 0.15));
  const { target } = original.opts;
  const fixed = same ? original.subs.map(({ id, format, variant }) => ({ id, format, variant })) : undefined;
  const opts = {
    ...original.opts,
    fixed,
    avoid: undefined,
    target: same ? target : Array.isArray(target) ? target.map(shift) : shift(target),
  };
  const originalRate = Math.round(original.mean * 100);

  for (let attempt = 0; attempt < 12; attempt++) {
    const candidate = makeSet(theme, opts, seed + attempt);
    if (same) {
      const keepsFormat = fixed.length === candidate.subs.length && fixed.every(({ id, format, variant }, i) => {
        const sub = candidate.subs[i];
        return sub.id === id && sub.format === format && sub.variant === variant;
      });
      if (keepsFormat && candidate.promptKey !== original.promptKey) return candidate;
    } else if (candidate.subs.length && direction * (Math.round(candidate.mean * 100) - originalRate) > 0) {
      return candidate;
    }
  }
  return null;
}

// 選んだ小問に出題形式を割り当てる。割り当て方を調べ、
//   目標とのずれ − 形式の種類の多さ ＋ 前の大問で多く使った形式 が小さいものを選ぶ
function assignFormats(items, opts, avoid, r) {
  const each = Array.isArray(opts.target) ? [...opts.target].sort((u, w) => w - u) : null;
  const spreadW = opts.spread === false ? 0 : 0.04;
  const total = items.reduce((m, it) => m * it.opts.length, 1);
  const LIMIT = 20000;
  const pick = (k) => {
    if (total <= LIMIT) {
      let rest = k;
      return items.map((it) => { const o = it.opts[rest % it.opts.length]; rest = Math.floor(rest / it.opts.length); return o; });
    }
    return items.map((it) => it.opts[Math.floor(r.next() * it.opts.length)]); // 多すぎるときはランダムに調べる
  };
  let best = null, bestScore = Infinity;
  for (let k = 0; k < Math.min(total, LIMIT); k++) {
    const os = pick(k);
    const ps = os.map((o) => pCorrect(opts.T, o.b)).sort((u, w) => w - u);
    const gap = each ? avg(ps.map((p, i) => Math.abs(p - each[i]))) : Math.abs(avg(ps) - opts.target);
    const kinds = new Set(os.map((o) => o.format)).size;
    const repeats = os.length - kinds; // 同じ形式が重なった数
    const used = os.reduce((s, o) => s + (avoid.formats.get(o.format) || 0), 0);
    const extreme = each ? 0 : extremePenalty(ps, opts.target);
    const score = gap + extreme - spreadW * kinds + spreadW * 0.75 * repeats + 0.005 * used + r.next() * 0.01;
    if (score < bestScore) { bestScore = score; best = os; }
  }
  return items.map((it, i) => ({ ...it, pick: best[i] }));
}

function avg(xs) {
  return xs.reduce((s, x) => s + x, 0) / xs.length;
}
