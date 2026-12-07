// 生徒用シート（考え方・ポイントつきの解説）
// 小問のデータ（問題文・解説の手順・よくある間違い・理由の説明）から自動で組み立てる。
//   ポイント：小問の名前（例「たすきがけで因数分解」）
//   考え方　：解説のはじめの、式を書く前の説明（なければ最初の式の説明）
//   注意　　：よくある間違いの指摘（ある小問だけ）
//   解答　　：左に式、右に「◀ 説明」を並べる2列の形
//   なぜ？　：理由を説明する問いと答え（ある小問だけ）
// 画面の部品（KaTeX など）に頼らないよう、数式・文章の HTML 化は呼び出し側から関数で受け取る。

// 小問 → 生徒用シートの中身（HTML にする前の形）
export function studentGuide(sub) {
  // 会話文の「誤りを探す」形式で先頭に付く【誤りの指摘】は、注意の欄に出すので解答からは外す
  const steps = (sub.steps || []).filter((s) => !/^【誤りの指摘】/.test(s.text || ""));
  const lead = [];
  let i = 0;
  while (i < steps.length && !steps[i].math) lead.push(steps[i++].text);
  const rows = steps.slice(i).map((s) => ({ note: (s.text || "").trim(), math: s.math || null }));
  // 式を書く前の説明がないときは、最初の式の説明が「。」で終わる文なら考え方として使う（解答の横には同じ文を出さない）。
  // 「〜より」「〜は」のように式へつながる言いかけの文は、考え方にすると途中で切れて見えるので解答の横に残す
  if (!lead.length && /。$/.test(rows[0]?.note || "")) { lead.push(rows[0].note); rows[0] = { ...rows[0], note: "" }; }
  return {
    // 穴埋め・会話文・記述などの形式に変える前の、もとの問題をのせる（解き方を見て学ぶシートなので）
    question: sub.guide?.question || sub.question,
    blocks: sub.guide?.question ? [] : sub.blocks || [],
    point: sub.name || "",
    lead: lead.filter(Boolean).join(""),
    rows,
    caution: sub.guide?.point || null,
    why: sub.guide?.why || null,
    // 証明の「答え」は「解説を参照」なので出さない
    answer: sub.guide?.proof || sub.format === "proof" || sub.kind === "proof" ? null : sub.guide?.answer || sub.answer,
    rubric: sub.rubric || null,
  };
}

// 式の見た目の長さのおおよそ（\frac などの命令・かっこ { } を除いた文字数）
const isLong = (tex) => tex.replace(/\\[a-zA-Z]+/g, "").replace(/[{}^_\s]/g, "").length > 30;

// 生徒用シートの HTML。sets：[{ title, intro, subs:[小問] }]、h：{ math, rich, esc, blocks }
export function studentSheetHtml(sets, h) {
  const item = (sub, no) => {
    const g = studentGuide(sub);
    const rows = g.rows.map((r) => {
      if (!r.math) return `<tr><td class="st-text" colspan="2">${h.rich(r.note)}</td></tr>`;
      // 長い式は右の欄に食いこむので、説明を上の行に出して式は横いっぱいに使う
      if (isLong(r.math)) return `${r.note ? `<tr><td class="st-note st-note-wide" colspan="2">▼ ${h.rich(r.note)}</td></tr>` : ""}<tr><td class="st-m" colspan="2">${h.math(r.math, true)}</td></tr>`;
      return `<tr><td class="st-m">${h.math(r.math, true)}</td><td class="st-note">${r.note ? `◀ ${h.rich(r.note)}` : ""}</td></tr>`;
    }).join("");
    return `<section class="st-item">
      <div class="st-q"><span class="st-no">${h.esc(no)}</span><div>${h.rich(g.question)}${h.blocks ? h.blocks(g.blocks) : ""}</div></div>
      ${g.lead || g.caution ? `<div class="st-lead">${g.lead ? `<p><b class="st-lbl">考え方</b>${h.rich(g.lead)}</p>` : ""}${g.caution ? `<p class="st-caution"><b class="st-lbl">注意</b>${h.rich(g.caution)}</p>` : ""}</div>` : ""}
      ${g.point ? `<div class="st-point"><b>ポイント</b><span>${h.esc(g.point)}</span></div>` : ""}
      ${rows ? `<div class="st-sol"><b class="st-lbl">解答</b><table class="st-rows">${rows}</table></div>` : ""}
      ${g.answer ? `<p class="st-ans"><b class="st-lbl">答</b>${h.rich(g.answer)}</p>` : ""}
      ${g.why ? `<div class="st-why"><p><b class="st-lbl">なぜ？</b>${h.rich(g.why.question)}</p><p>${h.rich(g.why.answer)}</p></div>` : ""}
    </section>`;
  };
  return sets.map((s) => `<section class="st-set">
    <h2 class="st-title">${h.esc(s.title)}</h2>
    ${s.intro ? `<div class="st-intro">${h.rich(s.intro)}</div>` : ""}
    ${s.subs.map((sub, i) => item(sub, s.subs.length > 1 || s.numbered ? `(${i + 1})` : "")).join("")}
  </section>`).join("");
}
