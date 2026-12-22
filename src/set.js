// 大問の作成
//   1. 共通の設定（ctx）を乱数で決め、すべての小問の候補を作る
//   2. 選んだ出題形式で出せる候補にしぼり、目標の正答率に合う小問の組み合わせを選ぶ
//   3. 選んだ小問に出題形式を割り当てる（目標に合い、形式がなるべくばらけるように）
//   4. 形式に合わせて問題文・答え・解説を変換する
//
// 流れのある大問（theme.flow が true）：
//   小問は theme.items の順に並べる（易しい順ではなく、問題の流れの順）。
//   小問の uses：その小問が結果を使う前の小問の id。前の小問を選ぶ組み合わせを優先する。
//   前の小問を出さないとき（または理由説明の形にしたとき）は、その小問の given(ctx)（結果を述べる文）を問題文の前に置く。
//   問題文・解説の @{id} は、前の小問を出すときは「(2) より」、出さないときは「与えられた条件より」になる。
import { rng, newSeed } from "./lib/rng.js";
import { selectItems, pCorrect, extremePenalty } from "./lib/irt.js";
import { formatsOf, variantsOf, formatOffset, applyFormat, FORMATS } from "./formats.js";

const ALL_FORMATS = FORMATS.map((f) => f.id);

// opts:
//   n: 小問数, T: 対象偏差値, target: 平均正答率(0〜1) か 小問ごとの配列
//   formats: 使ってよい出題形式, spread: 形式をなるべくばらけさせるか
//   avoid: { items: Set<小問id>, formats: Map<形式, 使った回数> }（前の大問で使ったもの）
//   fixed: [{ id, format, variant }]（類題で小問と形式をそのまま使うとき）
export function makeSet(theme, opts, seed = newSeed(), { context, difficulty } = {}) {
  const r = rng(seed);
  const ctx = context ?? theme.build(r);
  const allowed = opts.formats?.length ? opts.formats : ALL_FORMATS;
  const avoid = opts.avoid || { items: new Set(), formats: new Map() };

  // 候補：使える形式（と、その中の種類）ごとの目安偏差値
  const cands = [];
  for (const [idx, it] of theme.items.entries()) {
    const sub = it.make(ctx);
    const os = [];
    for (const f of formatsOf(sub).filter((f) => allowed.includes(f)))
      for (const v of variantsOf(sub, f)) os.push({ format: f, variant: v, b: it.b + formatOffset(f, v) });
    if (os.length) cands.push({ idx, uses: it.uses || [], id: it.id, name: it.name, tip: it.tip || null, cautionAt: it.cautionAt ?? null, sub, opts: os, b: avg(os.map((o) => o.b)) });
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
    if (difficulty) chosen = chooseDirectional(cands, n, opts, difficulty);
    else {
      const sel = theme.flow ? selectFlow(cands, n, opts.T, opts.target, r, avoid.items) : selectItems(cands, n, opts.T, opts.target, r, { avoid: avoid.items });
      chosen = assignFormats(sel.items, opts, avoid, r);
    }
  }
  chosen.sort(theme.flow ? (u, w) => u.idx - w.idx : (u, w) => u.pick.b - w.pick.b);
  if (theme.flow) linkFlow(theme, ctx, chosen);

  const subs = chosen.map((c) => ({
    id: c.id,
    name: c.name,
    tip: c.tip,
    similarKey: c.sub.similarKey ?? (c.sub.kind === "proof" ? c.sub.question : null),
    numericVariation: c.sub.numericVariation ?? (c.sub.kind === "proof" ? false : undefined),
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
    if (!set && theme.proofContexts && opts.formats?.length === 1 && opts.formats[0] === "proof") {
      const seed = nextSeed();
      for (const context of theme.proofContexts(theme.build(rng(seed)))) {
        const candidate = makeSet(theme, { ...opts, avoid }, seed, { context });
        if (candidate.subs.length && !seenPrompts.has(candidate.promptKey)) {
          set = candidate;
          break;
        }
      }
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
  if (same && original.subs.every(({ numericVariation }) => numericVariation === false)) return null;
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
        return sub.id === id && sub.format === format && sub.variant === variant
          && sub.similarKey === original.subs[i].similarKey;
      });
      if (keepsFormat && candidate.promptKey !== original.promptKey) return candidate;
    } else if (candidate.subs.length && direction * (Math.round(candidate.mean * 100) - originalRate) > 0) {
      return candidate;
    }
  }
  if (same) return null;
  const candidate = makeSet(theme, opts, seed, { difficulty: { direction, originalRate } });
  return candidate.subs.length ? candidate : null;
}

// 各小問の形式を含めた上限（または下限）から、希望の方向に動けるかを確かめる。
// 可能なら、候補を一つずつ交換して目標との差を縮める。
function chooseDirectional(cands, n, { T, target }, { direction, originalRate }) {
  const each = Array.isArray(target) ? [...target].sort((a, b) => b - a) : null;
  const choices = cands.map((item) => item.opts.map((pick) => ({ ...item, pick, p: pCorrect(T, pick.b) })));
  let best = choices.map((items) => items.reduce((a, b) => direction * (b.p - a.p) > 0 ? b : a))
    .sort((a, b) => direction * (b.p - a.p)).slice(0, n);
  const valid = (items) => direction * (Math.round(avg(items.map(({ p }) => p)) * 100) - originalRate) > 0;
  if (!valid(best)) return [];
  const score = (items) => {
    const ps = items.map(({ p }) => p).sort((a, b) => b - a);
    return each ? avg(ps.map((p, i) => Math.abs(p - (each[i] ?? each.at(-1))))) : Math.abs(avg(ps) - target);
  };
  let bestScore = score(best);
  for (let pass = 0; pass < n; pass++) {
    let next = best;
    for (const [i, item] of best.entries()) {
      for (const options of choices) {
        if (options[0].id !== item.id && best.some(({ id }) => id === options[0].id)) continue;
        for (const replacement of options) {
          const trial = best.with(i, replacement);
          if (!valid(trial)) continue;
          const gap = score(trial);
          if (gap < bestScore - 1e-12) {
            bestScore = gap;
            next = trial;
          }
        }
      }
    }
    if (next === best) break;
    best = next;
  }
  return best;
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

// 流れのある大問の小問選び。selectItems（src/lib/irt.js）と同じ採点に、
// 「結果を使う前の小問が組み合わせに入っていない」「どの小問ともつながらない」ことへの減点を加える
const MISSING_PENALTY = 0.05, LONE_PENALTY = 0.02;
function selectFlow(pool, n, T, target, r, avoid = new Set()) {
  const each = Array.isArray(target) ? [...target].sort((u, v) => v - u) : null;
  const scored = [];
  for (const c of combosOf(pool, n)) {
    const items = [...c].sort((u, v) => u.b - v.b);
    const ps = items.map((it) => pCorrect(T, it.b));
    const mean = ps.reduce((t, p) => t + p, 0) / n;
    const gap = each ? ps.reduce((t, p, i) => t + Math.abs(p - each[i]), 0) / n : Math.abs(mean - target);
    let penalty = 0;
    for (let i = 1; i < items.length; i++) if (items[i].b - items[i - 1].b < 3) penalty += 0.02;
    for (const it of items) if (avoid.has(it.id)) penalty += 0.03;
    if (!each) penalty += extremePenalty(ps, target);
    const ids = new Set(items.map((it) => it.id));
    for (const it of items) for (const u of it.uses) if (!ids.has(u) && pool.some((x) => x.id === u)) penalty += MISSING_PENALTY;
    // どの小問ともつながらない（結果を使いも使われもしない）小問は、単発の問題になるので減点
    if (n > 1) for (const it of items) if (!it.uses.some((u) => ids.has(u)) && !items.some((x) => x.uses.includes(it.id))) penalty += LONE_PENALTY;
    scored.push({ items, ps, mean, gap, score: gap + penalty });
  }
  const best = Math.min(...scored.map((x) => x.score));
  const near = scored.filter((x) => x.score <= best + 0.04); // 流れのある大問は組み合わせが限られるので、少し広めの幅から選んで変化をつける
  return near[Math.floor(r.next() * near.length)];
}
function* combosOf(arr, k, start = 0, acc = []) {
  if (acc.length === k) { yield acc; return; }
  for (let i = start; i < arr.length; i++) yield* combosOf(arr, k, i + 1, [...acc, arr[i]]);
}

// 前の小問への参照をつなぐ（@{id} を番号に、出さない小問の結果は問題文の前に置く）
const REF = /@\{([\w-]+)\}/g;
function resolveRefs(v, word) {
  if (typeof v === "string") return v.replace(REF, (_, id) => word(id));
  if (Array.isArray(v)) return v.map((x) => resolveRefs(x, word));
  if (v && typeof v === "object" && Object.getPrototypeOf(v) === Object.prototype)
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === "check" ? x : resolveRefs(x, word)]));
  return v;
}
function linkFlow(theme, ctx, chosen) {
  // 結果を求める形で出す小問だけを「前の小問」として参照できる（理由説明の形では結果を求めない）
  const pos = new Map();
  chosen.forEach((c, i) => { if (c.pick.variant !== "why") pos.set(c.id, i + 1); });
  for (const c of chosen) {
    const k = pos.get(c.id) ?? Infinity;
    const word = (id) => (pos.get(id) < k ? `(${pos.get(id)}) より` : "与えられた条件より");
    const sub = resolveRefs(c.sub, word);
    const givens = c.uses.filter((u) => !(pos.get(u) < k)).map((u) => theme.items.find((it) => it.id === u)?.given?.(ctx)).filter(Boolean);
    if (givens.length) {
      const g = givens.join("");
      sub.question = g + sub.question;
      // 問題文の前に置いた結果に出てくる値（3文字以上）は、解説で空欄にしない（答えが見えてしまうので）
      const unq = (t) => t && t.replace(/⟦([^⟦⟧]*)⟧/g, (whole, x) => (x.length >= 3 && g.includes(x) ? x : whole));
      sub.steps = (sub.steps || []).map((st) => ({ ...st, text: unq(st.text), ...(st.math ? { math: unq(st.math) } : {}) }));
    }
    c.sub = sub;
  }
}

function avg(xs) {
  return xs.reduce((s, x) => s + x, 0) / xs.length;
}
