// 生徒用シート（考え方・ポイントつきの解説）が、どの大問・どの出題形式でも組み立てられるかを確かめる
// 実行: node tests/student.test.mjs
import assert from "node:assert/strict";
import { THEMES } from "../src/sets/index.js";
import { makeSet } from "../src/set.js";
import { studentGuide, studentSheetHtml, problemSheetHtml, answerSheetHtml } from "../src/lib/student.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const h = { math: (t) => `<m>${esc(t)}</m>`, rich: (t) => esc(t), esc, blocks: (b) => (b?.length ? `<blocks>${b.length}</blocks>` : "") };
const LEFT = /⟦|⟧|undefined|NaN|\[object/;

// ポイント（類題の解き方の1行）がどの小問にもあり、長すぎない（式を除いて 48 字まで）
for (const th of THEMES) for (const it of th.items) {
  assert.ok(it.tip, `${th.id}/${it.id}: ポイント（tips.js）がない`);
  const plain = it.tip.replace(/\$[^$]*\$/g, "式");
  assert.ok(plain.length <= 48, `${th.id}/${it.id}: ポイントが長い（${plain.length} 字）: ${it.tip}`);
  assert.equal((it.tip.match(/\$/g) || []).length % 2, 0, `${th.id}/${it.id}: $ の対応`);
}

// 注意を出す小問（tips.js の CAUTION_AT）は、どれも誤り指摘のある小問
{
  const { rng } = await import("../src/lib/rng.js");
  const { CAUTION_AT } = await import("../src/sets/tips.js");
  for (const [tid, items] of Object.entries(CAUTION_AT)) for (const iid of Object.keys(items)) {
    const th = THEMES.find((t) => t.id === tid), it = th?.items.find((x) => x.id === iid);
    assert.ok(it, `CAUTION_AT: ${tid}/${iid} という小問がない`);
    let has = false;
    for (let s = 1; s < 30 && !has; s++) has = !!it.make(th.build(rng(s))).mistake;
    assert.ok(has, `CAUTION_AT: ${tid}/${iid} には誤り指摘がない`);
  }
}

let n = 0, numbered = 0;
for (const th of THEMES) {
  for (const formats of [undefined, ["normal"], ["fill"], ["dialogue"], ["written"], ["proof"]]) {
    for (let seed = 1; seed <= 20; seed++) {
      const set = makeSet(th, { n: 4, T: 55, target: 0.6, ...(formats ? { formats } : {}) }, seed);
      for (const sub of set.subs) {
        const where = `${th.id}/${sub.id}/${sub.format}/${sub.variant}/seed ${seed}`;
        const g = studentGuide(sub);
        assert.ok(g.point, `${where}: ポイントがない`);
        assert.equal(g.point, sub.tip, `${where}: ポイントが類題の解き方（tips.js）になっていない`);
        assert.ok(g.lead || g.rows.length, `${where}: 考え方も解答もない`);
        assert.ok(!g.lead || /[。）)]$/.test(g.lead.trim()), `${where}: 考え方が言いかけで終わっている: ${g.lead}`);
        assert.ok(g.rows.every((r) => r.math || r.note), `${where}: 空の行`);
        // 会話文の【誤りの指摘】は注意の欄に出すので、解答には残さない
        assert.ok(!g.rows.some((r) => /【誤りの指摘】/.test(r.note)) && !/【誤りの指摘】/.test(g.lead), `${where}: 誤りの指摘が解答に残っている`);
        // 注意は選んだ小問（CAUTION_AT）だけに出す
        assert.equal(g.caution, sub.guide.point && sub.guide.cautionAt != null ? sub.guide.point : null, `${where}: 注意の欄`);
        // 注意は、決めた解答の行（CAUTION_AT）の右に1回だけ出す
        if (sub.guide.point && g.rows.length && sub.guide.cautionAt != null && sub.guide.cautionAt >= 0)
          assert.ok(sub.guide.cautionAt < g.rows.length, `${where}: 注意を出す行 ${sub.guide.cautionAt} が解答の行数 ${g.rows.length} をこえている`);
        if (sub.format === "proof") assert.equal(g.answer, null, `${where}: 証明に「答」を出さない`);
        const html = studentSheetHtml([{ title: "大問1", intro: set.intro, subs: [sub] }], h);
        assert.ok(!LEFT.test(html), `${where}: 変換し残し`);
        assert.equal((html.match(/>注意</g) || []).length, g.caution ? 1 : 0, `${where}: 注意の数`);
        // 番号つきの補足（説明が長い小問）：式に付けた番号と右の欄の番号が同じ数だけあり、どの行にもはみ出す文がない
        if (html.includes("st-numbered")) {
          const all = (html.match(/class="st-mk[ "]/g) || []).length, side = (html.match(/<li><span class="st-mk">/g) || []).length;
          assert.ok(side >= 1 && all === side * 2, `${where}: 補足の番号の数が合わない（式 ${all - side}、右 ${side}）`);
          numbered++;
        }
        assert.ok(!/colspan/.test(html), `${where}: 右の補足の列にはみ出す行がある`);
        assert.equal((html.match(/<section/g) || []).length, (html.match(/<\/section>/g) || []).length, `${where}: タグの対応`);
        // 問題用紙（同じ組み方）：問題文だけで、答え・解説・考え方・POINT を出さない
        const q = problemSheetHtml([{ title: "大問1", intro: set.intro, subs: [sub] }], h);
        assert.ok(!LEFT.test(q), `${where}: 問題用紙の変換し残し`);
        assert.ok(!/st-lbl|st-point|st-rows|st-ans/.test(q), `${where}: 問題用紙に解答・解説が入っている`);
        assert.equal((q.match(/<section/g) || []).length, (q.match(/<\/section>/g) || []).length, `${where}: 問題用紙のタグの対応`);
        // 解答・解説（同じ組み方）：答えの一覧と解説だけ。考え方・POINT・注意・なぜ？を出さず、解説の手順を落とさない
        const a = answerSheetHtml([{ title: "大問1", intro: set.intro, subs: [sub], numbered: true }], h);
        assert.ok(!LEFT.test(a), `${where}: 解答・解説の変換し残し`);
        assert.ok(!/st-point|st-lead|st-why|st-cau|>考え方<|>注意<|>なぜ？</.test(a), `${where}: 解答・解説に考え方・POINT などが入っている`);
        assert.equal((a.match(/<span class="sub-no">\(1\)<\/span>/g) || []).length, 1, `${where}: 答えの一覧の番号`);
        assert.equal((a.match(/class="st-no"/g) || []).length, 1, `${where}: 解説の番号`);
        const mathSteps = sub.steps.filter((s) => s.math).length, textSteps = sub.steps.filter((s) => !s.math).length;
        assert.ok((a.match(/class="st-ml/g) || []).length >= mathSteps, `${where}: 解説の式が足りない`);
        assert.equal((a.match(/class="(st-m )?st-text/g) || []).length, textSteps, `${where}: 解説の文の行の数`);
        assert.equal(/class="st-rubric"/.test(a), !!sub.rubric?.length, `${where}: 採点の目安`);
        assert.equal((a.match(/<section/g) || []).length, (a.match(/<\/section>/g) || []).length, `${where}: 解答・解説のタグの対応`);
        n++;
      }
    }
  }
}
console.log(`OK: 生徒用シートを ${n} 小問分組み立てて確かめました（うち番号つきの補足 ${numbered} 小問）`);
