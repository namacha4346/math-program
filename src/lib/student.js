// 生徒用シート（考え方・ポイントつきの解説）
// 小問のデータ（問題文・解説の手順・よくある間違い・理由の説明）から自動で組み立てる。
//   ポイント：類題でも使える解き方の1行（src/sets/tips.js）。ない小問は小問の名前
//   考え方　：解説のはじめの、式を書く前の説明（なければ最初の式の説明）
//   注意　　：間違える生徒が多い場面だけ（src/sets/tips.js の CAUTION_AT）。その間違いが起こる解答の行の右に補足する
//   解答　　：左に式、右にその式の説明を並べる2列の形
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
    point: sub.tip || sub.name || "",
    lead: lead.filter(Boolean).join(""),
    rows,
    // 注意は、CAUTION_AT で選んだ「間違える生徒が多い場面」だけに出す
    caution: sub.guide?.point && sub.guide.cautionAt != null ? sub.guide.point : null,
    // 注意を出す解答の行（src/sets/tips.js の CAUTION_AT）。解答の行がなければ -1（考え方の下に出す）
    cautionRow: !sub.guide?.point || sub.guide.cautionAt == null || !rows.length ? -1 : Math.min(Math.max(sub.guide.cautionAt, 0), rows.length - 1),
    why: sub.guide?.why || null,
    // 証明の「答え」は「解説を参照」なので出さない
    answer: sub.guide?.proof || sub.format === "proof" || sub.kind === "proof" ? null : sub.guide?.answer || sub.answer,
    rubric: sub.rubric || null,
  };
}

// 式の見た目の長さのおおよそ（\frac などの命令・かっこ { } を除いた文字数）
const visLen = (tex) => tex.replace(/\\[a-zA-Z]+/g, "").replace(/[{}^_\s]/g, "").length;
const isLong = (tex) => visLen(tex) > 30;

// 文章中の式の改行を整える。
//   式の途中（= や + の後ろ）では折り返さない（.st-im）。
//   blockAt を超える長さの式は、細い欄に入りきらず途中で切れて見えるので、1行を独り占めさせる（.st-bm）
// 日本語の文を、改行してよい切れ目ごとのまとまり（文節に近いもの）に分ける。
//   切れ目：「、」「。」「）」の後ろ、ひらがなから漢字・カタカナ・英数字に変わるところ、「（」の前。
//   「たすきがけ」のようなひらがなの言葉が途中で切れないように、まとまりの中では折り返さない（.st-ph）
export function phrases(text) {
  const out = []; let cur = "";
  const hira = (c) => /[ぁ-ゖー]/.test(c);
  const kanji = (c) => /[一-鿿々]/.test(c);
  for (let i = 0; i < text.length; i++) {
    const c = text[i], next = text[i + 1] || "", prev = text[i - 1] || "";
    if (c === "（" && cur) { out.push(cur); cur = ""; }
    cur += c;
    // 「真ん中」「書き方」のように漢字にはさまれた1文字のかな（助詞でないもの）は言葉の一部なので切らない
    const inWord = kanji(prev) && kanji(next) && !/[はがをにでとのもへや]/.test(c);
    if (/[、。）]/.test(c) || (hira(c) && next && !hira(next) && !/[、。）」]/.test(next) && !inWord)) { out.push(cur); cur = ""; }
  }
  if (cur) out.push(cur);
  return out;
}
// 10文字をこえる長いまとまりは、そのまま残すと行の終わりが大きく空くので、折り返しを許す
const phraseHtml = (h, text) => phrases(text).map((p) => /^\s*$/.test(p) || p.length > 10 ? h.esc(p) : `<span class="st-ph">${h.esc(p)}</span>`).join("");

// 長い等式（= が続く式）を、= の位置でそろえて2行以上に分ける。細い欄で式が横にはみ出さないようにするため
// かっこの外にある = で式を分ける（分けられないときは null）
function eqParts(tex) {
  if (/\\begin|&/.test(tex)) return null;
  const parts = []; let depth = 0, cur = "";
  for (let i = 0; i < tex.length; i++) {
    const c = tex[i];
    if (c === "\\" && /[a-zA-Z{}]/.test(tex[i + 1] || "")) { const m = tex.slice(i).match(/^\\([a-zA-Z]+|.)/)[0]; cur += m; i += m.length - 1; continue; }
    if ("{([".includes(c)) depth++;
    if ("})]".includes(c)) depth--;
    if (c === "=" && depth === 0) { parts.push(cur.trim()); cur = ""; continue; }
    cur += c;
  }
  parts.push(cur.trim());
  return parts.length < 2 || parts.some((p) => !p) ? null : parts;
}

export function splitEq(tex, width = 30) {
  if (/\\begin|&/.test(tex)) return null;
  const parts = []; let depth = 0, cur = "";
  for (let i = 0; i < tex.length; i++) {
    const c = tex[i];
    if (c === "\\" && /[a-zA-Z{}]/.test(tex[i + 1] || "")) { const m = tex.slice(i).match(/^\\([a-zA-Z]+|.)/)[0]; cur += m; i += m.length - 1; continue; }
    if ("{([".includes(c)) depth++;
    if ("})]".includes(c)) depth--;
    if (c === "=" && depth === 0) { parts.push(cur.trim()); cur = ""; continue; }
    cur += c;
  }
  parts.push(cur.trim());
  if (parts.length < 3 || parts.some((p) => !p)) return null;
  // 1行目は「左辺 = 1つ目」、そのあとは幅に収まるだけ「= …」を詰める
  const lines = [`${parts[0]} &= ${parts[1]}`]; let line = "";
  for (const p of parts.slice(2)) {
    if (line && visLen(line + p) > width) { lines.push(`&= ${line}`); line = ""; }
    line = line ? `${line} = ${p}` : p;
  }
  lines.push(`&= ${line}`);
  return `\\begin{aligned}${lines.join(" \\\\[0.62em] ")}\\end{aligned}`;
}

function richFit(h, text, blockAt) {
  return String(text).split("$").map((seg, i) => {
    if (i % 2 === 0) return phraseHtml(h, seg);
    const m = h.math(seg);
    if (!(blockAt && visLen(seg) > blockAt)) return `<span class="st-im">${m}</span>`;
    // 1行にも入りきらない等式は、= の前でだけ折り返せるようにする
    const parts = eqParts(seg);
    if (!parts) return `<span class="st-bm">${m}</span>`;
    return `<span class="st-bm">${parts.map((p, j) => `<span class="st-im">${h.math(j ? `= ${p}` : p)}</span>`).join(" ")}</span>`;
  }).join("");
}
// 考え方・注意で、1行を独り占めさせる式の長さ。欄は横いっぱいなので、ふつうの公式は文の中で1行に収める
const SIDE_BLOCK = 40;

// 番号つきの補足に切りかえる目安：右の説明が式の行より長くはみ出す分（説明の行数）の合計
const NUMBERED_AT = 2;
// 右の欄（A4 で全角およそ19字。式は字数の9割で数える）に説明が何行になるかのおおよそ
const noteLines = (text) => { if (!text || !text.trim()) return 0; const len = String(text).split("$").reduce((t, seg, i) => t + (i % 2 ? visLen(seg) * .9 : seg.length), 0); return Math.ceil(len / 19); };
// 式の「= の右側」（= がなければ式全体）に下線を引く
export function underlineRhs(tex) {
  const parts = eqParts(tex.replace(/^\\phantom\{[^]*?\}/, ""));
  const m = tex.match(/^(\\phantom\{[^]*?\})?\s*=\s*([^]*)$/);
  if (m) return `${m[1] || ""}= \\underline{${m[2]}}`;
  if (!parts) return `\\underline{${tex}}`;
  const i = indexOfTopEq(tex);
  return `${tex.slice(0, i)}= \\underline{${tex.slice(i + 1).trim()}}`;
}
// かっこの外にある最初の = の位置
function indexOfTopEq(tex) {
  let depth = 0;
  for (let i = 0; i < tex.length; i++) {
    const c = tex[i];
    if (c === "\\") { const m = tex.slice(i).match(/^\\([a-zA-Z]+|.)/)[0]; i += m.length - 1; continue; }
    if ("{([".includes(c)) depth++;
    if ("})]".includes(c)) depth--;
    if (c === "=" && depth === 0) return i;
  }
  return -1;
}

// 解答の欄の行（左に式、右に説明）。説明が長い小問は ❶❷… の番号つきの補足にする
//   g：{ rows, caution, cautionRow }、cau：注意の HTML（なければ ""）
function solRowsHtml(g, h, cau) {
  // 解答の各行：左の式（長い等式は = でそろえて罫線1行に1行ずつ）と、右の説明
  const mathHtml = (r, mk) => {
    const al = isLong(r.math) ? splitEq(r.math) : null;
    const ls = al ? al.replace(/^\\begin\{aligned\}|\\end\{aligned\}$/g, "").split(/ \\\\\[0\.62em\] /) : [r.math];
    const lhs = al ? ls[0].split("&=")[0] : "";
    return { long: !!al, html: ls.map((l, j) => {
      let t = al ? (j ? `\\phantom{${lhs}}${l.replace("&=", "=")}` : l.replace("&=", "=")) : l;
      // 番号つきの補足がある行は、説明している式（1行目の = の右側）に下線を引き、番号を付ける
      if (mk && j === 0) t = underlineRhs(t);
      return `<div class="st-ml${mk && j === 0 ? " st-ml-mk" : ""}">${h.math(t, true)}${mk && j === 0 ? mk : ""}</div>`;
    }).join("") };
  };
  const notes = g.rows.map((r, i) => (r.note && r.math ? r.note : "") || (i === g.cautionRow ? " " : ""));
  // 右の説明が長く、式の行と行の間が大きく空いてしまう小問は、説明を ❶❷… の番号で式と結び、右の欄にまとめて並べる
  const numbered = g.rows.length > 1 && g.rows.reduce((t, r, i) => {
    if (!r.math && i !== g.cautionRow) return t;
    const nl = noteLines(r.math ? r.note : "") + (i === g.cautionRow ? noteLines(g.caution) + .3 : 0);
    const ml = r.math ? (isLong(r.math) && splitEq(r.math) ? splitEq(r.math).split("\\\\").length : 1) * 1.4 : 1;
    return t + Math.max(0, nl - ml);
  }, 0) >= NUMBERED_AT;
  let rows;
  if (!numbered) {
    rows = g.rows.map((r, i) => {
      const c = i === g.cautionRow ? cau : "";
      // 文だけの行も左の列に収め、右の補足の列にははみ出させない
      if (!r.math) return `<tr${c ? ` class="st-has-cau"` : ""}><td class="st-m st-text">${richFit(h, r.note)}</td><td class="st-note">${c}</td></tr>`;
      const m = mathHtml(r, "");
      return `<tr${m.long || c ? ` class="${[m.long ? "st-long" : "", c ? "st-has-cau" : ""].join(" ").trim()}"` : ""}><td class="st-m">${m.html}</td><td class="st-note">${r.note ? richFit(h, r.note, 14) : ""}${c}</td></tr>`;
    }).join("");
  } else {
    let n = 0; const side = [];
    const left = g.rows.map((r, i) => {
      const has = notes[i].trim() || i === g.cautionRow;
      const k = has ? ++n : 0;
      const mk = k ? `<span class="st-mk st-mk-in"><i>${k}</i></span>` : "";
      if (k) side.push(`<li><span class="st-mk"><i>${k}</i></span><div>${r.math && r.note ? richFit(h, r.note, 14) : ""}${i === g.cautionRow ? cau : ""}</div></li>`);
      if (!r.math) return `<div class="st-text">${richFit(h, r.note)}${mk}</div>`;
      return mathHtml(r, mk).html;
    }).join("");
    rows = `<tr class="st-numbered"><td class="st-m">${left}</td><td class="st-note"><ol class="st-notes">${side.join("")}</ol></td></tr>`;
  }
  return rows;
}

// 生徒用シートの HTML。sets：[{ title, intro, subs:[小問] }]、h：{ math, rich, esc, blocks }
export function studentSheetHtml(sets, h) {
  const item = (sub, no) => {
    const g = studentGuide(sub);
    const cau = g.caution ? `<span class="st-cau"><b class="st-lbl">注意</b>${richFit(h, g.caution, 14)}</span>` : "";
    const rows = solRowsHtml(g, h, cau);
    return `<section class="st-item">
      <div class="st-q">${no ? `<span class="st-no">${h.esc(no.replace(/[()]/g, ""))}</span>` : ""}<div><div class="st-qt">${h.rich(g.question)}${h.blocks ? h.blocks(g.blocks) : ""}</div></div></div>
      ${g.lead || (g.caution && g.cautionRow < 0) ? `<div class="st-lead">${g.lead ? `<p><b class="st-lbl">考え方</b>${richFit(h, g.lead, SIDE_BLOCK)}</p>` : ""}${g.caution && g.cautionRow < 0 ? `<p class="st-caution"><b class="st-lbl">注意</b>${richFit(h, g.caution, SIDE_BLOCK)}</p>` : ""}</div>` : ""}
      ${g.point ? `<div class="st-point"><b>POINT</b><span>${richFit(h, g.point)}</span></div>` : ""}
      ${rows ? `<div class="st-sol"><b class="st-lbl">解答</b><table class="st-rows">${rows}</table></div>` : ""}
      ${g.answer ? `<p class="st-ans"><b class="st-lbl">答え</b>${richFit(h, g.answer)}</p>` : ""}
      ${g.why ? `<div class="st-why"><p><b class="st-lbl">なぜ？</b>${richFit(h, g.why.question)}</p><p>${richFit(h, g.why.answer)}</p></div>` : ""}
    </section>`;
  };
  return sets.map((s) => `<section class="st-set">
    <h2 class="st-title">${h.esc(s.title)}</h2>
    ${s.intro ? `<div class="st-intro">${h.rich(s.intro)}</div>` : ""}
    ${s.subs.map((sub, i) => item(sub, s.subs.length > 1 || s.numbered ? `(${i + 1})` : "")).join("")}
  </section>`).join("");
}

// 問題用紙（先生用の「問題用紙」）の HTML。生徒用シートと同じ組み方（縦線でくくる・番号の四角・見出しのくり返し）で、
// 問題文と、形式に合わせた本文（会話・枠・空欄つきの解答）だけをのせる。答え・解説・考え方は出さない
export function problemSheetHtml(sets, h) {
  const item = (sub, no) => `<section class="st-item st-item-q">
      <div class="st-q">${no ? `<span class="st-no">${h.esc(no.replace(/[()]/g, ""))}</span>` : ""}<div><div class="st-qt">${h.rich(sub.question)}${h.blocks ? h.blocks(sub.blocks) : ""}</div></div></div>
    </section>`;
  return sets.map((s) => `<section class="st-set">
    <h2 class="st-title">${h.esc(s.title)}</h2>
    ${s.intro ? `<div class="st-intro">${h.rich(s.intro)}</div>` : ""}
    ${s.subs.map((sub, i) => item(sub, s.subs.length > 1 || s.numbered ? `(${i + 1})` : "")).join("")}
  </section>`).join("");
}

// 解答・解説（先生用）の HTML。生徒用シートと同じ組み方（見出しのくり返し・縦線でくくる・番号の四角・左に式、右に説明）で、
// 中身は「答えと解説」だけ：大問ごとの答えの一覧 → 小問ごとの問題文（問題用紙と同じ形式）と解説・採点の目安。
// 考え方・注意・POINT・なぜ？は出さない
export function answerSheetHtml(sets, h) {
  const rubric = (rb) => rb?.length ? `<div class="st-rubric"><b class="st-lbl">採点</b>${rb.reduce((t, x) => t + x.pts, 0)}点満点<ul>${rb.map((x) => `<li><b>${x.pts}点</b>${h.rich(x.text)}</li>`).join("")}</ul></div>` : "";
  const item = (sub, no) => {
    const rows = solRowsHtml({ rows: (sub.steps || []).map((s) => ({ note: (s.text || "").trim(), math: s.math || null })), caution: null, cautionRow: -1 }, h, "");
    return `<section class="st-item st-item-a">
      <div class="st-q">${no ? `<span class="st-no">${h.esc(no.replace(/[()]/g, ""))}</span>` : ""}<div><div class="st-qt">${h.rich(sub.question)}${h.blocks ? h.blocks(sub.blocks) : ""}</div></div></div>
      ${rows ? `<div class="st-sol"><b class="st-lbl">解説</b><table class="st-rows">${rows}</table></div>` : ""}
      ${rubric(sub.rubric)}
    </section>`;
  };
  return sets.map((s) => {
    const nos = s.subs.map((_, i) => (s.subs.length > 1 || s.numbered ? `(${i + 1})` : ""));
    return `<section class="st-set">
    <h2 class="st-title">${h.esc(s.title)}</h2>
    ${s.intro ? `<div class="st-intro">${h.rich(s.intro)}</div>` : ""}
    <div class="st-key"><b class="st-lbl">答え</b><ol class="ans-list">${s.subs.map((sub, i) => `<li>${nos[i] ? `<span class="sub-no">${nos[i]}</span>` : ""}<div>${sub.format === "proof" ? `<span class="st-fmt">証明</span>` : ""}${h.rich(sub.answer)}</div></li>`).join("")}</ol></div>
    ${s.subs.map((sub, i) => item(sub, nos[i])).join("")}
  </section>`;
  }).join("");
}
