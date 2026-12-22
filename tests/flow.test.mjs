// 流れのある大問（theme.flow）を確かめる
//   ・小問は theme.items の順（問題の流れの順）に並ぶ
//   ・前の小問を出すときは解説が「(k) より」でつながり、問題文に前の小問の答え（結果）を書かない
//   ・前の小問を出さないとき（理由説明の形を含む）は、その結果（given）を問題文に置く
//   ・@{id} の置きかえ忘れがない。uses は自分より前の小問だけを指す
// 実行: node tests/flow.test.mjs
import assert from "node:assert/strict";
import { THEMES } from "../src/sets/index.js";
import { rng } from "../src/lib/rng.js";
import { makeSet } from "../src/set.js";

const REF = /@\{([\w-]+)\}/g;
const strings = (v, out = []) => {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object" && Object.getPrototypeOf(v) === Object.prototype)
    for (const [k, x] of Object.entries(v)) if (k !== "check") strings(x, out);
  return out;
};
const FORMATS = [["normal"], ["fill"], ["dialogue"], ["written"], ["proof"], ["normal", "fill", "dialogue", "written", "proof"]];

let sets = 0, linked = 0, multi = 0, flowThemes = 0;
for (const th of THEMES) {
  const ids = th.items.map((it) => it.id);
  if (!th.flow) {
    // 流れのないテーマには uses も @{id} も書かない
    assert.ok(th.items.every((it) => !it.uses), `${th.id}: flow でないのに uses がある`);
    const ctx = th.build(rng(1));
    for (const it of th.items) assert.ok(!strings(it.make(ctx)).some((s) => REF.test(s)), `${th.id}/${it.id}: flow でないのに @{id} がある`);
    continue;
  }
  flowThemes++;
  // 作りの確認：uses は前の小問、使われる小問には given がある
  th.items.forEach((it, i) => {
    for (const u of it.uses || []) {
      const j = ids.indexOf(u);
      assert.ok(j >= 0 && j < i, `${th.id}/${it.id}: uses の ${u} が前の小問でない`);
      assert.equal(typeof th.items[j].given, "function", `${th.id}/${u}: 使われるのに given がない`);
    }
  });
  for (let seed = 1; seed <= 60; seed++) {
    const ctx = th.build(rng(seed));
    for (const it of th.items) {
      const refs = strings(it.make(ctx)).flatMap((s) => [...s.matchAll(REF)].map((m) => m[1]));
      for (const id of refs) assert.ok((it.uses || []).includes(id), `${th.id}/${it.id}: @{${id}} が uses にない`);
      if (it.given) {
        const g = it.given(ctx);
        assert.ok(typeof g === "string" && /。$/.test(g) && (g.match(/\$/g) || []).length % 2 === 0, `${th.id}/${it.id}: given の文の形: ${g}`);
      }
    }
    for (const n of [2, 3, 4, 5]) for (const formats of FORMATS) {
      const setSeed = seed * 31 + n;
      const set = makeSet(th, { n, T: 50 + (seed % 3) * 5, target: [0.3, 0.5, 0.7][seed % 3], formats }, setSeed);
      const sctx = th.build(rng(setSeed)); // makeSet と同じ乱数で作った共通の設定
      if (!set.subs.length) continue;
      sets++;
      const where = `${th.id}/seed ${seed}/n ${n}/${formats.join(",")}`;
      const idx = set.subs.map((s) => ids.indexOf(s.id));
      assert.deepEqual(idx, [...idx].sort((a, b) => a - b), `${where}: 流れの順に並んでいない`);
      assert.ok(!strings(set.subs).some((s) => /@\{/.test(s)), `${where}: @{id} が残っている`);
      const pos = new Map();
      set.subs.forEach((s, i) => { if (s.variant !== "why") pos.set(s.id, i); });
      let any = false;
      set.subs.forEach((s, i) => {
        const item = th.items.find((it) => it.id === s.id);
        const raw = item.make(sctx);
        const rawText = strings(raw).join("\n");
        const k = pos.has(s.id) ? i : Infinity;
        const q = s.guide.question;
        for (const u of item.uses || []) {
          const given = th.items.find((it) => it.id === u).given(sctx);
          const j = pos.get(u);
          if (j !== undefined && j < k) {
            any = true;
            assert.ok(!q.includes(given), `${where}: (${j + 1}) を出しているのに結果を問題文に書いている`);
            // 前の小問の答え（ある程度長いもの）を、後の問題文に書かない
            const ans = set.subs[j].guide.answer.replace(/\$/g, "").trim();
            if (ans.length >= 6) assert.ok(!q.replace(/\$/g, "").includes(ans), `${where}: (${i + 1}) の問題文に (${j + 1}) の答えが出ている`);
            if (rawText.includes(`@{${u}}`)) assert.ok(strings(s).some((t) => t.includes(`(${j + 1}) より`)), `${where}: 解説が (${j + 1}) につながっていない`);
          } else {
            assert.ok(q.includes(given), `${where}: (${i + 1}) で、出していない ${u} の結果が問題文にない`);
            if (rawText.includes(`@{${u}}`)) assert.ok(strings(s).some((t) => t.includes("与えられた条件より")), `${where}: 与えられた条件を参照していない`);
          }
        }
      });
      if (n > 1) { multi++; if (any) linked++; }
    }
  }
}
assert.ok(flowThemes >= 1, "流れのある大問のテーマがない");
// 小問が2問以上の大問の多くが、前の小問の結果を使う組み合わせになっている
assert.ok(linked / multi >= 0.6, `前の小問を使う大問の割合が低い：${linked}/${multi}`);
console.log(`OK: 流れのある大問 ${flowThemes} テーマ・${sets} 組を確かめました（小問2問以上のうち前の小問を使うもの ${linked}/${multi}）`);
