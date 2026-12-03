// 出題形式：小問の中身（問題文・答え・解説）を、形式に合わせた見せ方に変換する
//
// 小問の解説（steps）の中で ⟦ ⟧ で囲んだ部分は「空欄にできる値」。
//   通常の表示ではかっこを外して表示し、穴埋めでは □ア □イ … に置き換える。
// 形式ごとの難しさの補正（offset）は、目安偏差値に足す値（暫定）。

export const FORMATS = [
  { id: "normal", name: "通常", offset: 0 },
  { id: "fill", name: "穴埋め", offset: -4 },
  { id: "dialogue", name: "会話文", offset: -1 },
  { id: "written", name: "記述", offset: 3 },
  { id: "proof", name: "証明", offset: 0 },
];
export const FORMAT = Object.fromEntries(FORMATS.map((f) => [f.id, f]));

const LABELS = ["ア", "イ", "ウ", "エ", "オ", "カ", "キ", "ク", "ケ", "コ"];
// 会話文の登場人物は教材らしく「Aさん」「Bさん」に固定する
const NAMES = [["A", "B"]];
const MARK = /⟦(.+?)⟧/g;

export const strip = (s) => (s ? s.replace(MARK, "$1") : s);
const hasMark = (s) => !!s && /⟦/.test(s);
const stripSteps = (steps) => steps.map((s) => ({ ...s, text: strip(s.text), math: strip(s.math) }));

// 小問が使える形式
export function formatsOf(sub) {
  if (sub.kind === "proof") return ["proof", ...(sub.steps.some((s) => hasMark(s.text) || hasMark(s.math)) ? ["fill"] : [])];
  const f = ["normal", "written"];
  if (sub.steps.some((s) => hasMark(s.text) || hasMark(s.math))) f.push("fill", "dialogue");
  else if (sub.mistake) f.push("dialogue");
  return f;
}

// 形式による難しさの補正（会話文は、空欄補充はやさしめ・誤り指摘は難しめ）
export function formatOffset(fmt, variant) {
  if (fmt === "dialogue") return variant === "mistake" ? 2 : -3;
  return FORMAT[fmt].offset;
}

// 解説の ⟦ ⟧ を空欄にする。空欄は最大 maxBlanks 個（多いときはランダムに選ぶ）
function blankSteps(steps, r, maxBlanks = 4) {
  const all = [];
  steps.forEach((s, i) => {
    for (const key of ["text", "math"]) for (const m of (s[key] || "").matchAll(MARK)) all.push({ i, key, v: m[1] });
  });
  // 同じ値が何度も出るときは1回目だけ空欄にする
  const uniq = all.filter((x, k) => all.findIndex((y) => y.v === x.v) === k);
  let pick = uniq;
  while (pick.length > maxBlanks) {
    const drop = Math.floor(r.next() * pick.length); // 1回に1つだけ減らす
    pick = pick.filter((_, k) => k !== drop);
  }
  const chosen = new Map(pick.map((x, k) => [x.v, LABELS[k]]));
  const answers = pick.map((x, k) => ({ label: LABELS[k], v: x.v }));
  const box = (v) => `\\boxed{\\text{${chosen.get(v)}}}`;
  // 空欄にした値が、⟦ ⟧ の外（後の行や途中式）にそのまま出ると答えが見えてしまう。
  // 3文字以上の値は、⟦ ⟧ の外に出てきたものも空欄にする（短い数字は別の数の一部と区別できないので対象外）
  const longVals = [...chosen.keys()].filter((v) => v.length >= 3).sort((a, b) => b.length - a.length);
  const longRe = longVals.length ? new RegExp(longVals.map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g") : null;
  const conv = (str) => {
    if (!str) return str;
    const parts = [];
    let s = str.replace(MARK, (_, v) => { parts.push(chosen.has(v) ? box(v) : v); return `\u0000${parts.length - 1}\u0000`; });
    if (longRe) s = s.replace(longRe, (v) => box(v)); // 1回の置きかえで長い値から先に合わせる（値が重なっても入れ子にならない）
    return s.replace(/\u0000(\d+)\u0000/g, (_, k) => parts[+k]);
  };
  let out = steps.map((s) => ({ ...s, text: conv(s.text), math: conv(s.math) }));
  // 最後の「よって〜」のまとめは答えを言い直すだけなので、空欄が無ければ出さない
  const lastStep = out.at(-1);
  if (out.length > 1 && lastStep && !lastStep.math && /^(よって|したがって|ゆえに)/.test(lastStep.text) && !/\\boxed/.test(lastStep.text)) out = out.slice(0, -1);
  return { steps: out, answers };
}
const blankAnswer = (answers) => answers.map((a) => `${a.label}：$${a.v}$`).join("　");

// 記述の採点の目安（解説の手順から作る）
function rubricOf(steps, total = 10) {
  // 結論だけの手順（「よって〜」）は最後の「正しい結論」にまとめる
  const s = stripSteps(steps).filter((x, i, all) => !(i === all.length - 1 && /^(よって|したがって)/.test(x.text) && !x.math));
  const w = s.map((x) => (x.math ? 2 : 1));
  const sum = w.reduce((a, b) => a + b, 0) + 2;
  let left = total;
  const items = s.map((x, i) => {
    const pts = Math.max(1, Math.round((w[i] / sum) * total));
    left -= pts;
    const short = x.math && x.math.length <= 60 && !/aligned|cases/.test(x.math);
    return { pts, text: x.text.replace(/。$/, "") + (short ? `（$${x.math}$）` : "") };
  });
  items.push({ pts: Math.max(1, left), text: "正しい結論（答え）が書けている" });
  return items;
}

// 小問を形式に合わせて変換する。返り値は画面に出すための形
//   { format, variant, lead, blocks, question, answer, steps, rubric }
//   blocks: [{ type: "say", who, text } | { type: "step", text, math } | { type: "box", text }]
export function applyFormat(sub, fmt, r, variant) {
  const base = { format: fmt, variant, question: strip(sub.question), answer: strip(sub.answer), steps: stripSteps(sub.steps), blocks: [], rubric: null };

  if (fmt === "normal") return base;

  if (fmt === "fill") {
    const { steps, answers } = blankSteps(sub.steps, r);
    return {
      ...base,
      question: sub.kind === "proof"
        ? `${strip(sub.question)} 次の証明の空欄 ${answers.map((a) => a.label).join("・")} に当てはまる数や式を答えよ。`
        : `${strip(sub.question)} 次の解答の空欄 ${answers.map((a) => a.label).join("・")} に当てはまる数や式を答えよ。`,
      blocks: steps.map((s) => ({ type: "step", text: s.text, math: s.math })),
      answer: blankAnswer(answers),
    };
  }

  if (fmt === "dialogue") {
    const [A, B] = NAMES[Math.floor(r.next() * NAMES.length)];
    if (variant === "mistake" && sub.mistake) {
      const m = sub.mistake;
      return {
        ...base,
        question: `${A}さんと${B}さんが、次の問題について話している。`,
        blocks: [
          { type: "box", text: strip(sub.question) },
          { type: "say", who: `${A}さん`, text: `${m.claim}だから、答えは ${m.wrong} だね。` },
          { type: "say", who: `${B}さん`, text: r.chance(0.5) ? "うーん、どこかおかしい気がするよ。" : "ちょっと待って。その考え方には見落としがあるんじゃないかな。" },
          { type: "box", text: `${A}さんの考えには誤りがある。誤りを指摘し、正しい答えを求めよ。` },
        ],
        answer: `誤り：${m.point}　正しい答え：${strip(sub.answer)}`,
        steps: [{ text: `【誤りの指摘】${m.point}` }, ...stripSteps(sub.steps)],
      };
    }
    // 空欄補充の会話：解説の手順を2人の会話にする
    const { steps, answers } = blankSteps(sub.steps, r);
    const opener = r.pick(["この問題、どう考えればいいかな。", "一緒に考えてみよう。", "この問題、手順を整理してみようか。", "これ、どこから手をつければいいんだろう。"]);
    const lines = steps.map((s, i) => {
      const t = s.text;
      // 話し言葉らしくするためのつなぎの言葉（すでに「よって」などで始まる文はそのまま）
      const lead = /^(よって|したがって|これ|この|まず|また|別解|\(|①|②|③|【)/.test(t) ? ""
        : i === 0 ? "まず、" : r.pick(["次に、", "そうすると、", "それなら、", "なるほど。じゃあ、", ""]);
      const tail = i === steps.length - 1 && !s.math ? r.pick(["", " これで答えが出たね。", " 確かめてみよう。"]) : "";
      return { type: "say", who: `${i % 2 === 0 ? B : A}さん`, text: lead + t + tail, math: s.math };
    });
    return {
      ...base,
      question: `${A}さんと${B}さんが、次の問題について話している。会話中の空欄 ${answers.map((a) => a.label).join("・")} に当てはまる数や式を答えよ。`,
      blocks: [
        { type: "box", text: strip(sub.question) },
        { type: "say", who: `${A}さん`, text: opener },
        ...lines,
      ],
      answer: blankAnswer(answers),
    };
  }

  if (fmt === "written") {
    if (variant === "why" && sub.why) {
      return {
        ...base,
        question: strip(sub.why.question),
        answer: strip(sub.why.answer),
        rubric: sub.why.rubric,
        steps: sub.why.useAnswerAsSteps ? [{ text: strip(sub.why.answer) }] : base.steps,
      };
    }
    return {
      ...base,
      question: `${strip(sub.question)} 答えだけでなく、答えを導く過程も記述せよ。`,
      rubric: rubricOf(sub.steps),
    };
  }

  if (fmt === "proof") {
    return { ...base, rubric: sub.rubric || rubricOf(sub.steps) };
  }
  return base;
}

// 形式の中の種類（会話文：空欄補充 or 誤り指摘、記述：過程 or 理由説明）を選ぶ
export function variantsOf(sub, fmt) {
  if (fmt === "dialogue") return [...(sub.steps.some((s) => hasMark(s.text) || hasMark(s.math)) ? ["fill"] : []), ...(sub.mistake ? ["mistake"] : [])];
  if (fmt === "written") return ["process", ...(sub.why ? ["why"] : [])];
  return [null];
}
