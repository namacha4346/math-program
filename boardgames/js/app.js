/* 育つボードゲーム図鑑：画面の動き */
(function () {
'use strict';
const Z = window.ZUKAN;
const { GROUPS, SKILLS, STEPS, SCENES, LIKES, PARTS, DIFF, SUPPORT, LEVEL, LEVEL_SHORT, GAMES, STUDIES, PENDING, CHECKED_ON } = Z;

/* ===== 小道具 ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byId = Object.fromEntries(GAMES.map((g) => [g.id, g]));
const gc = (k) => GROUPS[SKILLS[k].group].color;
const range = ([a, b], u) => (a === b ? `${a}${u}` : `${a}〜${b}${u}`);
const players = (g) => (g.players[0] === g.players[1] ? `${g.players[0]}人` : g.id === 'jenga' ? '1人〜' : range(g.players, '人'));
const topSkills = (g, n = 3) => Object.entries(g.skills).sort((a, b) => b[1] - a[1]).slice(0, n);
const meeple = (k) => `<span class="meeple" style="--gc:${typeof k === 'string' && GROUPS[k] ? GROUPS[k].color : gc(k)}" aria-hidden="true"></span>`;
const lv = (n, k) => `<span class="lv" style="--gc:${gc(k)}" role="img" aria-label="${LEVEL_SHORT[n]}">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const SRC_LABEL = { official: 'メーカー公式で確認', retail: '販売元・販売店の掲載で確認', traditional: '伝統的な遊び（公式表記なし）' };

const ICON = {
  people: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="5" r="2.6"/><path d="M3 14c0-3 2.2-4.6 5-4.6s5 1.6 5 4.6"/></svg>',
  age: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2.5" y="7" width="11" height="6.5" rx="1.2"/><path d="M8 7V4.5M8 2.2v.3M2.5 10h11"/></svg>',
  clock: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.8"/><path d="M8 4.8V8l2.2 1.5"/></svg>',
  heart: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13.6S2 10 2 5.9C2 4 3.4 2.6 5.2 2.6c1.2 0 2.2.6 2.8 1.6.6-1 1.6-1.6 2.8-1.6C12.6 2.6 14 4 14 5.9c0 4.1-6 7.7-6 7.7z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
};
function spec(g) {
  return `<div class="spec" role="group" aria-label="対象年齢${g.age}歳以上、${players(g)}、${range(g.time, '分')}">
    <div>${ICON.age}${g.age}歳〜</div><div>${ICON.people}${players(g)}</div><div>${ICON.clock}${range(g.time, '分')}</div></div>`;
}

/* 部品の種類のイラスト（写真の代わり） */
function art(g, big) {
  const c = gc(topSkills(g, 1)[0][0]);
  const S = {
    cards: `<rect x="14" y="20" width="44" height="62" rx="5" fill="var(--surface)" stroke="var(--ink)" stroke-width="3" transform="rotate(-10 36 51)"/><rect x="40" y="18" width="44" height="62" rx="5" fill="${c}" stroke="var(--ink)" stroke-width="3" transform="rotate(8 62 49)"/>`,
    stack: `<rect x="22" y="70" width="56" height="12" rx="2" fill="${c}" stroke="var(--ink)" stroke-width="3"/><rect x="28" y="52" width="44" height="12" rx="2" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/><rect x="34" y="34" width="32" height="12" rx="2" fill="${c}" stroke="var(--ink)" stroke-width="3"/><rect x="40" y="16" width="20" height="12" rx="2" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/>`,
    wood: `<use href="#meeple" x="14" y="26" width="46" height="46" fill="${c}"/><ellipse cx="70" cy="74" rx="14" ry="5" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/><path d="M56 74V54h28v20" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/><ellipse cx="70" cy="54" rx="14" ry="5" fill="${c}" stroke="var(--ink)" stroke-width="3"/>`,
    board: `<rect x="14" y="14" width="72" height="72" rx="4" fill="var(--surface)" stroke="var(--ink)" stroke-width="3"/><path d="M38 14v72M62 14v72M14 38h72M14 62h72" stroke="var(--ink)" stroke-width="2"/><circle cx="50" cy="50" r="8" fill="${c}"/><circle cx="26" cy="74" r="6" fill="${c}" opacity=".6"/>`,
    tiles: `<path d="M18 30h20v20h20v20H18z" fill="${c}" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/><path d="M50 22h30v20H60v20H50z" fill="var(--surface)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/><path d="M62 66h20v14H62z" fill="${c}" stroke="var(--ink)" stroke-width="3"/>`,
    paper: `<path d="M24 14h40l14 14v58H24z" fill="var(--surface)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/><path d="M34 40h10v10H34zM50 40h10v10H50zM50 56h10v10H50zM34 72h10" fill="none" stroke="${c}" stroke-width="3"/>`,
  };
  return `<div class="art${big ? ' big' : ''}" role="img" aria-label="部品の種類：${PARTS[g.parts]}（イラスト。実際の商品写真ではありません）"><svg viewBox="0 0 100 100" aria-hidden="true">${S[g.parts]}</svg><span class="k" aria-hidden="true">${PARTS[g.parts]}</span></div>`;
}

/* ===== 保存（このブラウザの中だけ） ===== */
const KEY = 'sodatsu-boardgame-v1';
const BACKUP_KEY = 'sodatsu-boardgame-v1-before-v2';
let storageOK = true;
const state = (() => {
  let s = {};
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) s = JSON.parse(raw) || {};
  } catch (e) { storageOK = false; }
  if (!Array.isArray(s.fav)) s.fav = [];
  if (!Array.isArray(s.logs)) s.logs = [];
  if (!Array.isArray(s.children)) s.children = [];
  if (!s.version || s.version < 2) {
    // 移行前の記録を別の場所に残してから、足りない項目だけを足す（消さない）
    try { if (s.logs.length && !localStorage.getItem(BACKUP_KEY)) localStorage.setItem(BACKUP_KEY, JSON.stringify(s.logs)); } catch (e) {}
    s.logs = s.logs.map((l) => Object.assign({ child: '', words: '', next: '', skills: [], memo: '' }, l));
    s.version = 2;
  }
  s.find = Object.assign({ mode: 'home' }, s.find || {});
  s.find.home = Object.assign({ age: '', players: '', time: '', scenes: [], skills: [], likes: [], exp: '', noRead: false, support: '' }, s.find.home || {});
  s.find.school = Object.assign({ grade: '', classSize: '30', group: '', minutes: '45', use: '', selfRun: false, shortRule: false, noSpeed: false, noRead: false, scenes: [], skills: [] }, s.find.school || {});
  s.zukan = Object.assign({ q: '', age: '', players: '', type: '', skills: [], fav: false, sort: 'age' }, s.zukan || {});
  s.logView = Object.assign({ child: '', by: 'date' }, s.logView || {});
  return s;
})();
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); storageOK = true; } catch (e) { storageOK = false; } }
save();

function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
}

/* ===== ゲームカード ===== */
function favBtn(g, inline) {
  const on = state.fav.includes(g.id);
  return `<button type="button" class="fav${inline ? ' fav-inline' : ''}" data-fav="${g.id}" aria-pressed="${on}" aria-label="${esc(g.name)}をお気に入り${on ? 'から外す' : 'に追加'}">${ICON.heart}</button>`;
}
function card(g, opt = {}) {
  const tops = topSkills(g, 2);
  return `<article class="gcard">
    ${art(g)}
    <div class="body">
      <h3><a href="#game-${g.id}">${esc(g.name)}</a></h3>
      <p class="one">${esc(g.oneLine)}</p>
      ${spec(g)}
      <div class="tags">${tops.map(([k]) => `<span class="tag" style="--gc:${gc(k)}">${SKILLS[k].name}</span>`).join('')}<span class="pill ${g.type === '協力' ? 'coop' : ''}">${g.type === '協力' ? 'みんなで協力' : '対戦'}</span></div>
      ${opt.reasons ? `<div class="reason"><b>選んだ理由</b><ul>${opt.reasons.map((r) => `<li${r.adult ? ' class="adult"' : ''}>${esc(r.t)}</li>`).join('')}</ul></div>` : `<p class="meta">大人のサポート：${SUPPORT[g.support]}</p>`}
      ${opt.extra || ''}
    </div>
    ${favBtn(g)}
  </article>`;
}

/* ===== ホーム ===== */
const AGES = [
  { range: '3〜5歳ごろ', title: '遊びの楽しさを知る', items: ['順番を待つ', '簡単なルールを楽しむ', '一緒に喜ぶ', '色や形を使って遊ぶ'], age: 5 },
  { range: '6〜8歳ごろ', title: '自分で考えて試してみる', items: ['作戦を考える', '友達と相談する', '悔しさと付き合う', 'もう一度挑戦する'], age: 8 },
  { range: '9〜12歳ごろ', title: '考えを広げ、深める', items: ['相手の立場を考える', '複数の選択肢を比べる', 'チームで課題に取り組む', '計画を立てて行動する'], age: 12 },
];
const FLOW = [
  ['ルールを聞く', ['focus', 'talk']],
  ['自分の番を待つ', ['control']],
  ['作戦を考える', ['plan', 'imagine']],
  ['相手と相談する・相手を読む', ['coop', 'empathy']],
  ['勝ち負けを経験する', ['reset', 'confidence']],
  ['次の遊びにつなげる', ['grit', 'talk']],
];
function iceberg() {
  const rows = ['goal', 'people', 'heart', 'open'];
  return `<svg viewBox="0 0 360 340" role="img" aria-labelledby="ice-t ice-d">
    <title id="ice-t">氷山のイメージ図</title>
    <desc id="ice-d">水の上に見える部分が認知能力（テストの点や知識など）、水の下の部分が非認知能力（目標に向かう力、人と関わる力、気持ちと付き合う力、世界をひろげる力）。</desc>
    <rect x="0" y="96" width="360" height="244" rx="10" fill="var(--water)"/>
    <path d="M0 96 Q 22 90 45 96 T 90 96 T 135 96 T 180 96 T 225 96 T 270 96 T 315 96 T 360 96" fill="none" stroke="var(--g-goal)" stroke-width="2"/>
    <polygon points="236,96 268,30 282,18 298,36 330,96" fill="var(--ice)" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
    <polygon points="132,110 236,96 330,96 342,124 346,196 326,282 262,328 110,330 30,282 16,200 50,140" fill="var(--ice)" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" opacity=".94"/>
    <text x="12" y="38" class="svg-bold" font-size="19">見える力（認知能力）</text>
    <text x="12" y="66" class="svg-muted" font-size="16">テストの点・知識など</text>
    <text x="180" y="138" text-anchor="middle" class="svg-bold" font-size="19">見えにくい力（非認知能力）</text>
    ${rows.map((k, i) => `<use href="#meeple" x="70" y="${158 + i * 40}" width="24" height="24" fill="${GROUPS[k].color}"/><text x="102" y="${177 + i * 40}" class="svg-text" font-size="18">${GROUPS[k].name}</text>`).join('')}
  </svg>`;
}
function renderHome() {
  const picks = ['orchard', 'animalupon', 'nanja', 'rhino', 'shinkei', 'mind'].map((id) => byId[id]);
  $('#view-home').innerHTML = `
    <div class="paths" role="list">
      <a class="path" href="#find" data-mode="home" role="listitem">
        <h3>家庭で遊ぶ</h3>
        <p>子どもの年齢、遊ぶ人数、遊べる時間から探せます。「負けても挑戦できる経験を」など、日常の場面からも選べます。</p>
        <span class="go">家庭向けに探す</span>
      </a>
      <a class="path" href="#find" data-mode="school" role="listitem">
        <h3>学校で使う</h3>
        <p>学年、クラスの人数、活動時間から探せます。必要なセット数や、準備から片付けまでの時間の目安も出します。</p>
        <span class="go">学校向けに探す</span>
      </a>
    </div>

    <section class="sec split" id="about" aria-labelledby="h-about">
      <div class="sec-head">
        <h2 id="h-about">遊びの中で使う力</h2>
        <p>テストの点数のように測りやすい力を「認知能力」と呼ぶのに対して、やり抜く力や人と関わる力などを「非認知能力」と呼びます。定義や分け方は研究者によって異なります。</p>
      </div>
      <div class="stack-l">
        <figure class="figure-box" style="margin:0">
          ${iceberg()}
          <figcaption class="figcap">イメージ図です。氷山の大きさの比は、実際の能力の割合を表すものではありません。2つの力は別々のものではなく、互いに関係しながら働きます。</figcaption>
        </figure>
        <div class="groups">
          ${Object.entries(GROUPS).map(([k, gr]) => `<div class="group"><h3>${meeple(k)}${gr.name}</h3><p>${gr.desc}</p></div>`).join('')}
        </div>
        <p class="small muted">この4つのまとまりと10の力は、ボードゲームの場面で見つけやすいように、この図鑑が独自に整理したものです。<a href="#skills">10の力を見る</a></p>
      </div>
    </section>

    <hr class="rule">

    <section class="sec split" aria-labelledby="h-flow">
      <div class="sec-head">
        <h2 id="h-flow">1回のゲームの中で使う力</h2>
        <p>多くのボードゲームは、だいたいこの流れで進みます。それぞれの場面で、ちがう力を使う機会があります。</p>
      </div>
      <div class="stack">
        <ol class="flow">${FLOW.map(([t, ks]) => `<li><b>${t}</b><span class="tags">${ks.map((k) => `<span class="tag" style="--gc:${gc(k)}">${SKILLS[k].name}</span>`).join('')}</span></li>`).join('')}</ol>
        <p class="small muted">すべてのゲームが同じ流れになるわけではなく、使う力もゲームによって異なります。各ゲームのページで、そのゲームならではの場面を紹介しています。</p>
      </div>
    </section>

    <hr class="rule">

    <section class="sec split" aria-labelledby="h-ages">
      <div class="sec-head">
        <h2 id="h-ages">年齢から探す</h2>
        <p>年齢ごとの遊び方の例です。発達の到達基準ではありません。興味や経験、育ちのペースは一人ひとり異なるので、目安として見てください。</p>
      </div>
      <div class="ages">
        ${AGES.map((a) => `<div class="age"><span class="range">${a.range}</span><h3>${a.title}</h3><ul>${a.items.map((i) => `<li>${i}</li>`).join('')}</ul><a class="textlink" href="#find" data-age="${a.age}">${a.range.replace('ごろ', '')}向けのゲームを探す</a></div>`).join('')}
      </div>
    </section>

    <hr class="rule">

    <section class="sec" aria-labelledby="h-picks">
      <div class="sec-head">
        <h2 id="h-picks">はじめての1つに</h2>
        <p>ルールが短く、小さい子とも遊びやすいゲームです。</p>
      </div>
      <div class="cards">${picks.map((g) => card(g)).join('')}</div>
      <a class="textlink" href="#zukan">すべてのゲームを図鑑で見る（${GAMES.length}タイトル）</a>
    </section>

    <hr class="rule">

    <section class="sec split" aria-labelledby="h-adult">
      <div class="sec-head">
        <h2 id="h-adult">大人の関わり方</h2>
        <p>大人の関わり方しだいで、遊びの経験をさらに豊かにできます。毎回すべてをする必要はありません。いちばん大切なのは、一緒に楽しむことです。</p>
      </div>
      <div class="formula">
        <div><small>遊ぶ前</small><p>「負けても、また次がある」「みんなで勝とう」と、ひとこと伝える。</p></div>
        <div><small>遊んでいるとき</small><p>見守る。待てた、相談できた、などの場面に気づいたら、短く言葉にする。</p></div>
        <div><small>遊んだあと</small><p>「どんな場面が楽しかった？」と聞いてみる。答えがなくても大丈夫です。</p></div>
      </div>
    </section>

    <hr class="rule">

    <section class="sec split" aria-labelledby="h-more">
      <div class="sec-head">
        <h2 id="h-more">もっと知りたい方へ</h2>
      </div>
      <div class="paths">
        <a class="path" href="#skills"><h3>10の力</h3><p>それぞれの力の説明と、見られる姿の例。どのゲームで使う機会があるかの対応表。</p><span class="go">10の力を見る</span></a>
        <a class="path" href="#research"><h3>研究・参考資料</h3><p>長期追跡研究や、ボードゲームを対象にした研究の内容と限界。ゲーム情報の確認状況。</p><span class="go">研究・参考資料を見る</span></a>
      </div>
    </section>`;
}

/* ===== ゲーム探し ===== */
const GRADES = [['', '指定なし'], ['5', '年長'], ['6', '小1'], ['7', '小2'], ['8', '小3'], ['9', '小4'], ['10', '小5'], ['11', '小6']];
const USES = [['', '指定なし'], ['class', '授業'], ['hr', '学級活動'], ['break', '休み時間'], ['after', '放課後'], ['group', 'グループ活動']];
const PREP = 5, REFLECT = 10, CLEAN = 5;
function schoolPlan(g, groupSize) {
  const play = g.time[1];
  return { prep: PREP, rule: g.ruleTime, play, reflect: REFLECT, clean: CLEAN, total: PREP + g.ruleTime + play + REFLECT + CLEAN, group: groupSize };
}
function fitGroup(g, want) {
  if (want) return want;
  return Math.max(g.players[0], Math.min(g.players[1], g.school.group));
}

function recommend(mode, f) {
  const conds = [];
  const reasonsOf = {};
  const pass = (g) => {
    if (mode === 'home') {
      if (f.age && g.age > +f.age) return 'age';
      if (f.players && !(g.players[0] <= +f.players && +f.players <= g.players[1])) return 'players';
      if (f.time && g.time[1] > +f.time) return 'time';
      if (f.noRead && g.read === '文字') return 'noRead';
    } else {
      if (f.grade && g.age > +f.grade) return 'age';
      const gs = f.group ? +f.group : 0;
      if (gs && !(g.players[0] <= gs && gs <= g.players[1])) return 'players';
      if (f.minutes && schoolPlan(g, fitGroup(g, gs)).total > +f.minutes) return 'time';
      if (f.selfRun && !g.school.selfRun) return 'selfRun';
      if (f.shortRule && g.ruleTime > 5) return 'shortRule';
      if (f.noSpeed && g.feat.includes('speed')) return 'noSpeed';
      if (f.noRead && g.read === '文字') return 'noRead';
    }
    return null;
  };
  const scenes = SCENES.filter((s) => f.scenes.includes(s.id));
  const skillKeys = [...new Set([...scenes.flatMap((s) => s.skills), ...f.skills])];
  const results = [];
  const fails = {};
  GAMES.forEach((g) => {
    const why = pass(g);
    if (why) { fails[why] = (fails[why] || 0) + 1; return; }
    let score = 0; const reasons = [];
    // 必須条件に合っていること
    if (mode === 'home') {
      if (f.age) reasons.push({ t: `${f.age}歳：対象年齢（${g.age}歳以上）の範囲内` });
      if (f.players) reasons.push({ t: `${f.players}人で遊べる（${players(g)}）` });
      if (f.time) reasons.push({ t: `${f.time}分以内で遊べる（目安${range(g.time, '分')}）` });
    } else {
      const gs = fitGroup(g, f.group ? +f.group : 0);
      const p = schoolPlan(g, gs);
      if (f.grade) reasons.push({ t: `${GRADES.find((x) => x[0] === f.grade)[1]}：対象年齢（${g.age}歳以上）の範囲内` });
      if (f.minutes) reasons.push({ t: `準備から片付けまで約${p.total}分（${f.minutes}分の枠に収まる）` });
      if (f.classSize) reasons.push({ t: `${f.classSize}人なら1卓${gs}人で${Math.ceil(+f.classSize / gs)}セット` });
      if (f.selfRun) reasons.push({ t: '慣れれば子どもだけで進めやすい' });
    }
    // 場面・力との関連
    skillKeys.forEach((k) => {
      const lvl = g.skills[k] || 0;
      if (!lvl) return;
      score += lvl * 2;
      if (lvl >= 2 && g.uses[k]) reasons.push({ t: `${SKILLS[k].name}：${g.uses[k]}` });
    });
    scenes.forEach((s) => {
      if (s.prefer?.type && g.type === s.prefer.type) { score += 3; reasons.push({ t: '全員で勝ち負けを分かち合う協力ゲーム' }); }
      if (s.prefer?.noSpeed) { if (g.feat.includes('speed')) score -= 3; else { score += 1; } if (g.diff === 1) score += 1; }
      if (s.prefer?.easy) { if (g.diff === 1) { score += 3; } if (g.ruleTime <= 3) { score += 1; reasons.push({ t: `ルール説明の目安が${g.ruleTime}分と短い` }); } }
    });
    if (mode === 'home') {
      (f.likes || []).forEach((l) => { if (g.likes.includes(l)) { score += 2; reasons.push({ t: `興味：${LIKES[l]}` }); } });
      if (f.exp === 'first') { if (g.diff === 1) score += 2; if (g.diff === 3) score -= 3; }
      if (f.exp === 'used' && g.diff >= 2) score += 1;
      if (f.support === 'kids') { if (g.support === 1) score += 2; if (g.support === 3) score -= 3; }
      if (f.support === 'adult' && g.support >= 2) score += 1;
    } else {
      if (f.noSpeed) reasons.push({ t: '早さを競わない' });
      if (f.use === 'break' || f.use === 'after') { if (g.time[1] <= 20) score += 1; }
      if (f.use === 'class' || f.use === 'hr') { if (g.diff <= 2) score += 1; }
    }
    if (!score && !reasons.length) score = 0;
    reasons.push({ t: `大人のサポート：${SUPPORT[g.support]}`, adult: true });
    results.push({ g, score, reasons });
  });
  results.sort((a, b) => b.score - a.score || a.g.age - b.g.age || a.g.time[1] - b.g.time[1]);
  // 関連する力を選んだのに、関連がまったくないゲームは結果に含めない
  const filtered = skillKeys.length ? results.filter((r) => skillKeys.some((k) => r.g.skills[k])) || [] : results;
  return { list: filtered, fails, skillKeys, unrelated: results.length - filtered.length };
}

const FAIL_TEXT = {
  age: '対象年齢', players: '人数', time: '時間', noRead: '「文字を読まなくても遊べる」', selfRun: '「子どもだけで進行できる」', shortRule: '「ルール説明が短い」', noSpeed: '「早さを競わない」',
};

function selectHTML(id, opts, val, label, hint) {
  return `<label class="field"><span>${label}${hint ? ` <span class="hint">${hint}</span>` : ''}</span><select id="${id}">${opts.map(([v, t]) => `<option value="${v}"${String(val) === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
}
function chipsHTML(name, items, selected, cls = '') {
  return items.map(([v, t, color]) => `<label class="chip ${cls}"${color ? ` style="--gc:${color}"` : ''}><input type="checkbox" name="${name}" value="${v}" id="${name}-${v}"${selected.includes(v) ? ' checked' : ''}><span>${t}</span></label>`).join('');
}
const skillItems = Object.entries(SKILLS).map(([k, s]) => [k, s.name, gc(k)]);
const sceneItems = SCENES.map((s) => [s.id, s.label]);

function renderFind() {
  const mode = state.find.mode;
  const f = state.find[mode];
  const ageOpts = [['', '指定なし'], ...Array.from({ length: 10 }, (_, i) => [String(i + 3), `${i + 3}歳`])];
  const homeForm = () => `
    <div class="row">
      ${selectHTML('h-age', ageOpts, f.age, '子どもの年齢')}
      ${selectHTML('h-players', [['', '指定なし'], ['1', '1人'], ['2', '2人'], ['3', '3人'], ['4', '4人'], ['5', '5人'], ['6', '6人'], ['8', '8人']], f.players, '遊ぶ人数')}
      ${selectHTML('h-time', [['', '指定なし'], ['10', '10分'], ['15', '15分'], ['20', '20分'], ['30', '30分'], ['60', '1時間']], f.time, '遊べる時間')}
    </div>
    <fieldset class="field"><legend>経験したい遊びの場面 <span class="hint">いくつでも</span></legend><div class="scene-list">${chipsHTML('h-scene', sceneItems, f.scenes)}</div></fieldset>
    <details class="more"${f.skills.length || f.likes.length || f.exp || f.noRead || f.support ? ' open' : ''}><summary>くわしい条件</summary>
      <div class="stack-l">
        <fieldset class="field"><legend>子どもの興味</legend><div class="chips">${chipsHTML('h-like', Object.entries(LIKES), f.likes)}</div></fieldset>
        <div class="row">
          ${selectHTML('h-exp', [['', '指定なし'], ['first', 'ほとんど遊んだことがない'], ['some', '少し遊んだことがある'], ['used', 'よく遊んでいる']], f.exp, 'ボードゲームの経験')}
          ${selectHTML('h-support', [['', '指定なし'], ['adult', '大人も一緒に遊ぶ'], ['kids', '子どもだけで遊ぶことが多い']], f.support, '大人のサポート')}
          <label class="check" style="align-self:end"><input type="checkbox" id="h-noRead"${f.noRead ? ' checked' : ''}> 文字を読まなくても遊べる</label>
        </div>
        <fieldset class="field"><legend>10の力から選ぶ</legend><div class="chips">${chipsHTML('h-skill', skillItems, f.skills, 'k')}</div></fieldset>
      </div>
    </details>`;
  const schoolForm = () => `
    <div class="row four">
      ${selectHTML('s-grade', GRADES, f.grade, '学年')}
      <label class="field"><span>クラスの人数</span><input type="number" inputmode="numeric" min="2" max="60" id="s-class" value="${esc(f.classSize)}"></label>
      ${selectHTML('s-group', [['', 'ゲームに合わせる'], ['2', '2人'], ['3', '3人'], ['4', '4人'], ['5', '5人'], ['6', '6人']], f.group, '1グループの人数')}
      ${selectHTML('s-minutes', [['', '指定なし'], ['20', '20分'], ['30', '30分'], ['45', '45分（1コマ）'], ['90', '90分（2コマ）']], f.minutes, '活動時間')}
    </div>
    <details class="more"${f.use || f.selfRun || f.shortRule || f.noSpeed || f.noRead || f.scenes.length || f.skills.length ? ' open' : ''}><summary>くわしい条件</summary>
      <div class="stack-l">
        ${selectHTML('s-use', USES, f.use, '活用場面')}
        <fieldset class="field"><legend>進め方と配慮</legend><div class="chips">
          <label class="chip"><input type="checkbox" id="s-selfRun"${f.selfRun ? ' checked' : ''}><span>子どもだけで進行できる</span></label>
          <label class="chip"><input type="checkbox" id="s-shortRule"${f.shortRule ? ' checked' : ''}><span>ルール説明が短い（5分以内）</span></label>
          <label class="chip"><input type="checkbox" id="s-noSpeed"${f.noSpeed ? ' checked' : ''}><span>早さを競わない</span></label>
          <label class="chip"><input type="checkbox" id="s-noRead"${f.noRead ? ' checked' : ''}><span>文字を読まなくても遊べる</span></label>
        </div></fieldset>
        <fieldset class="field"><legend>経験したい遊びの場面</legend><div class="scene-list">${chipsHTML('s-scene', sceneItems, f.scenes)}</div></fieldset>
        <fieldset class="field"><legend>10の力から選ぶ</legend><div class="chips">${chipsHTML('s-skill', skillItems, f.skills, 'k')}</div></fieldset>
      </div>
    </details>`;
  $('#view-find').innerHTML = `
    <div class="sec">
      <div class="sec-head"><h1>ゲーム探し</h1><p>入力はどれも省略できます。条件に合うゲームだけを、選んだ理由と一緒に表示します。</p></div>
      <div class="mode-tabs" role="tablist" aria-label="探し方">
        <button type="button" role="tab" id="tab-home" aria-selected="${mode === 'home'}" aria-controls="find-form" data-setmode="home">家庭で遊ぶ</button>
        <button type="button" role="tab" id="tab-school" aria-selected="${mode === 'school'}" aria-controls="find-form" data-setmode="school">学校で使う</button>
      </div>
      <form class="search-panel" id="find-form" role="tabpanel" aria-labelledby="tab-${mode}">${mode === 'home' ? homeForm() : schoolForm()}
        <div class="btn-row"><button type="button" class="btn quiet" id="find-reset">条件をクリア</button></div>
      </form>
    </div>
    <section class="sec" aria-labelledby="res-title" id="results"></section>`;
  bindFindForm(mode);
  renderResults();
}
function readFind(mode) {
  const f = state.find[mode];
  const checked = (n) => $$(`input[name="${n}"]:checked`).map((b) => b.value);
  if (mode === 'home') {
    Object.assign(f, { age: $('#h-age').value, players: $('#h-players').value, time: $('#h-time').value, scenes: checked('h-scene'), likes: checked('h-like'), skills: checked('h-skill'), exp: $('#h-exp').value, support: $('#h-support').value, noRead: $('#h-noRead').checked });
  } else {
    Object.assign(f, { grade: $('#s-grade').value, classSize: $('#s-class').value, group: $('#s-group').value, minutes: $('#s-minutes').value, use: $('#s-use').value, selfRun: $('#s-selfRun').checked, shortRule: $('#s-shortRule').checked, noSpeed: $('#s-noSpeed').checked, noRead: $('#s-noRead').checked, scenes: checked('s-scene'), skills: checked('s-skill') });
  }
  save();
}
function bindFindForm(mode) {
  const form = $('#find-form');
  form.addEventListener('change', () => { readFind(mode); renderResults(); });
  form.addEventListener('input', (e) => { if (e.target.id === 's-class') { readFind(mode); renderResults(); } });
  form.addEventListener('submit', (e) => e.preventDefault());
  $('#find-reset').addEventListener('click', () => {
    state.find[mode] = mode === 'home'
      ? { age: '', players: '', time: '', scenes: [], skills: [], likes: [], exp: '', noRead: false, support: '' }
      : { grade: '', classSize: '30', group: '', minutes: '45', use: '', selfRun: false, shortRule: false, noSpeed: false, noRead: false, scenes: [], skills: [] };
    save(); renderFind();
  });
  $$('[data-setmode]').forEach((b) => b.addEventListener('click', () => { state.find.mode = b.dataset.setmode; save(); renderFind(); $(`#tab-${b.dataset.setmode}`).focus(); }));
}
function condSummary(mode, f) {
  const out = [];
  if (mode === 'home') {
    if (f.age) out.push(`${f.age}歳`); if (f.players) out.push(`${f.players}人`); if (f.time) out.push(`${f.time}分以内`);
    if (f.noRead) out.push('文字なし');
  } else {
    if (f.grade) out.push(GRADES.find((x) => x[0] === f.grade)[1]); if (f.classSize) out.push(`${f.classSize}人のクラス`);
    if (f.group) out.push(`1グループ${f.group}人`); if (f.minutes) out.push(`${f.minutes}分`);
  }
  SCENES.filter((s) => f.scenes.includes(s.id)).forEach((s) => out.push(s.label));
  f.skills.forEach((k) => out.push(SKILLS[k].name));
  return out;
}
function renderResults() {
  const mode = state.find.mode; const f = state.find[mode];
  const { list, fails, unrelated } = recommend(mode, f);
  const conds = condSummary(mode, f);
  const box = $('#results');
  const extra = (g) => {
    if (mode !== 'school') return '';
    const gs = fitGroup(g, f.group ? +f.group : 0); const p = schoolPlan(g, gs);
    const sets = f.classSize ? Math.ceil(+f.classSize / gs) : null;
    return `<p class="meta num">1卓${gs}人${sets ? `・${sets}セット` : ''}・準備〜片付け 約${p.total}分</p>`;
  };
  let advice = '';
  if (list.length < 3) {
    const top = Object.entries(fails).sort((a, b) => b[1] - a[1]).slice(0, 2);
    advice = `<div class="notice" role="status"><p><b>条件に合うゲームが${list.length ? '少なめです' : 'ありません'}。</b></p>
      ${top.length ? `<p>${top.map(([k, n]) => `${FAIL_TEXT[k]}の条件で${n}タイトルが外れています`).join('、')}。条件を1つゆるめると、候補が増えます。</p>` : ''}
      ${unrelated ? `<p>選んだ場面・力に関係する場面がないゲームが${unrelated}タイトルあり、表示していません。</p>` : ''}</div>`;
  }
  box.innerHTML = `
    <div class="result-head"><h2 id="res-title">${list.length}件のゲーム</h2><span class="cond">${conds.length ? `条件：${esc(conds.join('／'))}` : '条件を選ぶと、合うゲームにしぼりこみます'}</span></div>
    ${advice}
    ${list.length ? `<div class="cards">${list.map((r) => card(r.g, { reasons: r.reasons, extra: extra(r.g) })).join('')}</div>` : ''}
    <p class="small muted">並び順は、選んだ場面・力・興味との関連が多い順です。数字による「おすすめ度」は表示していません。</p>`;
}

/* ===== 図鑑（一覧） ===== */
function renderZukan() {
  const z = state.zukan;
  $('#view-zukan').innerHTML = `
    <div class="sec">
      <div class="sec-head"><h1>図鑑</h1><p>収録している${GAMES.length}タイトルを一覧できます。名前や条件でしぼりこめます。</p></div>
      <form class="search-panel filters" id="zk-form" role="search">
        <div class="row four">
          <label class="field"><span>名前・キーワード</span><input type="search" id="zk-q" value="${esc(z.q)}" placeholder="例：協力、トランプ"></label>
          ${selectHTML('zk-age', [['', '指定なし'], ...Array.from({ length: 10 }, (_, i) => [String(i + 3), `${i + 3}歳`])], z.age, '子どもの年齢')}
          ${selectHTML('zk-type', [['', 'すべて'], ['協力', 'みんなで協力'], ['対戦', '対戦']], z.type, '勝ち負け')}
          ${selectHTML('zk-sort', [['age', '対象年齢の低い順'], ['time', '短い順'], ['name', '名前順']], z.sort, '並べ方')}
        </div>
        <fieldset class="field"><legend>使う機会がある力</legend><div class="chips">${chipsHTML('zk-skill', skillItems, z.skills, 'k')}</div></fieldset>
        <div class="filter-foot"><label class="check"><input type="checkbox" id="zk-fav"${z.fav ? ' checked' : ''}> お気に入りだけ表示</label><button type="button" class="btn quiet" id="zk-reset">条件をクリア</button></div>
      </form>
    </div>
    <div id="zk-list" aria-live="polite"></div>`;
  const form = $('#zk-form');
  const read = () => { Object.assign(z, { q: $('#zk-q').value.trim(), age: $('#zk-age').value, type: $('#zk-type').value, sort: $('#zk-sort').value, fav: $('#zk-fav').checked, skills: $$('input[name="zk-skill"]:checked').map((b) => b.value) }); save(); renderZukanList(); };
  form.addEventListener('input', read); form.addEventListener('change', read); form.addEventListener('submit', (e) => e.preventDefault());
  $('#zk-reset').addEventListener('click', () => { Object.assign(z, { q: '', age: '', type: '', skills: [], fav: false, sort: 'age' }); save(); renderZukan(); });
  renderZukanList();
}
function renderZukanList() {
  const z = state.zukan; const q = z.q.toLowerCase();
  const list = GAMES.filter((g) => (!z.age || g.age <= +z.age) && (!z.type || g.type === z.type) && (!z.fav || state.fav.includes(g.id))
    && (!z.skills.length || z.skills.some((k) => g.skills[k])) && (!q || [g.name, g.sub, g.oneLine, g.summary, g.type, PARTS[g.parts]].join(' ').toLowerCase().includes(q)));
  const sorters = { age: (a, b) => a.age - b.age || a.time[1] - b.time[1], time: (a, b) => a.time[1] - b.time[1] || a.age - b.age, name: (a, b) => a.name.localeCompare(b.name, 'ja') };
  list.sort(sorters[z.sort] || sorters.age);
  $('#zk-list').innerHTML = `<p class="small muted" style="margin-bottom:12px">${list.length}件</p>` + (list.length ? `<div class="cards">${list.map((g) => card(g)).join('')}</div>`
    : `<div class="empty"><p>条件に合うゲームがありません。</p><p class="small">${z.fav ? 'お気に入りは、各ゲームの右上のハートで追加できます。' : '条件を少しゆるめてみてください。'}</p><button type="button" class="btn" data-zk-reset>条件をクリア</button></div>`);
}

/* ===== 10の力 ===== */
function renderSkills() {
  const groups = Object.keys(GROUPS);
  const cols = groups.flatMap((gk) => Object.keys(SKILLS).filter((k) => SKILLS[k].group === gk));
  const first = new Set(groups.map((gk) => cols.find((k) => SKILLS[k].group === gk)));
  const games = [...GAMES].sort((a, b) => a.age - b.age || a.name.localeCompare(b.name, 'ja'));
  const pick = state.skillPick || 'control';
  $('#view-skills').innerHTML = `
    <div class="sec">
      <div class="sec-head"><h1>10の力</h1>
        <p>非認知能力は、目標に向かって取り組む力、人と関わる力、気持ちと付き合う力などをまとめて指す言葉です。何を含めるか、どう分けるかは、研究者や研究機関によって異なります。</p></div>
      <div class="skillmap" id="skillmap">
        <div class="hub">非認知<br>能力</div>
        ${Object.entries(GROUPS).map(([gk, gr]) => `<div class="zone" style="--gc:${gr.color}"><h3>${meeple(gk)}${gr.name}</h3><p>${gr.desc}</p>
          <div class="links">${Object.entries(SKILLS).filter(([, s]) => s.group === gk).map(([k, s]) => `<a href="#skill-${k}">${s.name}</a>`).join('')}</div></div>`).join('')}
      </div>
      <p class="classify-note"><b>この分類について：</b>4つのまとまりと10の力は、ボードゲームの場面で見つけやすいように、この図鑑が独自に整理したものです。OECD（経済協力開発機構）の「社会情動的スキル」などの考え方を参考にしていますが、公式の分類そのものではありません。</p>
    </div>

    <section class="sec" aria-labelledby="h-matrix">
      <div class="sec-head"><h2 id="h-matrix">どのゲームで、どの力を使う機会がある？</h2>
        <p>「力を使う機会」の目安です。教育効果や、子どもの力の伸びを測ったものではありません。</p></div>
      <div class="criteria" aria-label="目安の基準">
        <div><span>${lv(3, 'control')}</span><span>ゲームの中心的な行動として、くり返し使う機会がある</span></div>
        <div><span>${lv(2, 'control')}</span><span>通常のプレイ中に使う機会がある</span></div>
        <div><span>${lv(1, 'control')}</span><span>遊び方や周りの関わり方によって使う機会がある</span></div>
        <div><span class="muted">空欄</span><span>はっきりした場面を特定できない</span></div>
      </div>
      <div class="only-wide">
        <div class="mlegend" style="margin-bottom:8px"><span><i class="mdot w3"></i>中心的に使う</span><span><i class="mdot w2"></i>使う機会がある</span><span><i class="mdot w1"></i>関わり方しだい</span><span class="muted">表は横にスクロールできます</span></div>
        <div class="matrix-wrap" tabindex="0" role="region" aria-label="ゲームと力の対応表">
          <table class="matrix">
            <caption>行がゲーム、列が力です。ゲーム名を押すと詳しいページに移動します。</caption>
            <thead>
              <tr class="gband"><th style="background:var(--surface)"></th>${cols.map((k) => `<th class="${first.has(k) ? 'gstart' : ''}" style="--gc:${gc(k)}"></th>`).join('')}</tr>
              <tr class="sk"><th style="writing-mode:horizontal-tb;text-align:left;padding:8px 12px;vertical-align:bottom;font-size:12.5px;color:var(--muted)">ゲーム（対象年齢）</th>${cols.map((k) => `<th class="${first.has(k) ? 'gstart' : ''}" scope="col"><a href="#skill-${k}" title="${SKILLS[k].name}">${SKILLS[k].short}</a></th>`).join('')}</tr>
            </thead>
            <tbody>${games.map((g) => `<tr><th scope="row"><a href="#game-${g.id}">${esc(g.name)}</a><small>${g.age}歳〜</small></th>
              ${cols.map((k) => { const w = g.skills[k] || 0; return `<td class="${first.has(k) ? 'gstart' : ''}" ${w ? `title="${esc(g.name)} × ${SKILLS[k].name}：${LEVEL_SHORT[w]}。${esc(g.uses[k] || '')}"` : ''}>${w ? `<i class="mdot w${w}" style="--gc:${gc(k)}" role="img" aria-label="${LEVEL_SHORT[w]}"></i>` : ''}</td>`; }).join('')}</tr>`).join('')}</tbody>
          </table>
        </div>
      </div>
      <div class="only-narrow stack">
        <label class="field"><span>力を1つ選ぶ</span><select id="skill-pick">${Object.entries(SKILLS).map(([k, s]) => `<option value="${k}"${k === pick ? ' selected' : ''}>${s.name}</option>`).join('')}</select></label>
        <ul class="picker-list" id="pick-list"></ul>
      </div>
    </section>

    <section class="sec" aria-labelledby="h-each">
      <div class="sec-head"><h2 id="h-each">ひとつずつ見る</h2>
        <p>「見られる姿の例」は、順番に進むものでも、年齢ごとの到達基準でもありません。場面や日によって行ったり来たりします。</p></div>
      <div class="skill-list">${Object.entries(GROUPS).map(([gk, gr]) => `
        <div class="skill-group" style="--gc:${gr.color}"><h3>${meeple(gk)}${gr.name}</h3>
          ${Object.entries(SKILLS).filter(([, s]) => s.group === gk).map(([k, s]) => {
            const gs = GAMES.filter((g) => (g.skills[k] || 0) >= 2).sort((a, b) => b.skills[k] - a.skills[k] || a.age - b.age);
            return `<article class="skill" id="skill-${k}"><div class="stack"><h4>${s.name}</h4><p>${s.desc}</p>
              <div><span class="xs muted">見られる姿の例</span><div class="steps">${STEPS[k].map((t) => `<div>${t}</div>`).join('')}</div></div></div>
              <dl><div><dt>ゲームの中の場面</dt><dd>${s.scene}</dd></div><div><dt>大人ができること</dt><dd>${s.adult}</dd></div>
              <div><dt>使う機会があるゲーム</dt><dd class="links">${gs.map((g) => `<a href="#game-${g.id}">${esc(g.name)}</a>`).join('')}</dd></div></dl></article>`;
          }).join('')}</div>`).join('')}</div>
    </section>`;
  const sel = $('#skill-pick');
  const fill = () => {
    const k = sel.value; state.skillPick = k;
    const gs = GAMES.filter((g) => g.skills[k]).sort((a, b) => b.skills[k] - a.skills[k] || a.age - b.age);
    $('#pick-list').innerHTML = gs.map((g) => `<li><a href="#game-${g.id}"><b>${lv(g.skills[k], k)} ${esc(g.name)} <span class="muted xs">${g.age}歳〜</span></b><span>${esc(g.uses[k] || '')}</span></a></li>`).join('');
  };
  sel.addEventListener('change', fill); fill();
}

/* ===== 研究・参考資料 ===== */
const PERRY = [
  { label: '高校を卒業した', p: 77, n: 60 },
  { label: '40歳で年収2万ドル以上', p: 60, n: 40 },
  { label: '40歳までに5回以上逮捕された', p: 36, n: 55 },
];
function perryChart() {
  const C1 = 'var(--accent)', C2 = 'var(--bar-other)';
  return `<figure class="figure-box" style="margin:0">
    <h4>40歳時点の比較（各グループの中の割合、%）</h4>
    <p class="small muted">幼児教育を受けたグループと受けなかったグループで、40歳時点の状況を比べたグラフです。</p>
    <div class="legend"><span style="--c:${C1}"><i></i>幼児教育を受けたグループ（58人）</span><span style="--c:${C2}"><i class="hatch"></i>受けなかったグループ（65人）</span></div>
    <div class="hbars">${PERRY.map((r) => `<div class="hb-row"><div class="hb-label">${r.label}</div>
      <div class="hb-track"><div class="hb"><i style="--c:${C1};width:${r.p}%"></i><b>${r.p}%</b></div><div class="hb"><i class="hatch" style="--c:${C2};width:${r.n}%"></i><b>${r.n}%</b></div></div></div>`).join('')}
      <div class="hb-axis" aria-hidden="true"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span></div></div>
    <details class="datatable"><summary>数値を表で見る</summary><table><thead><tr><th>項目</th><th>受けた</th><th>受けなかった</th></tr></thead>
      <tbody>${PERRY.map((r) => `<tr><td>${r.label}</td><td>${r.p}%</td><td>${r.n}%</td></tr>`).join('')}</tbody></table></details>
    <figcaption class="figcap">出典：HighScope Perry Preschool Study（40歳時点の追跡、Schweinhart ほか 2005）。幼児教育プログラム全体の結果で、ボードゲームの効果ではありません。</figcaption>
  </figure>`;
}
function renderResearch() {
  const status = { official: 0, retail: 0, traditional: 0 };
  GAMES.forEach((g) => { status[g.src.status]++; });
  $('#view-research').innerHTML = `
    <div class="sec">
      <div class="sec-head"><h1>研究・参考資料</h1>
        <p>この図鑑の説明の背景にある研究と、その読み方の注意点をまとめています。研究の結果は、特定のボードゲームの効果を保証するものではありません。</p></div>
      <div class="notice info"><p><b>読み方のポイント</b></p>
        <ul style="padding-left:1.2em">
          <li><b>相関</b>：2つのことが一緒に見られる関係。どちらが原因かはわかりません。</li>
          <li><b>因果</b>：一方を変えるともう一方が変わる関係。比較実験などで確かめます。</li>
          <li><b>実行機能</b>：注意を切り替える、衝動をおさえる、情報を覚えておくといった働き。非認知能力全般とは同じではありません。</li>
          <li>この図鑑の「力を使う機会」は、ゲームの中の行動から整理した目安で、研究で測定した値ではありません。</li>
        </ul></div>
    </div>

    <section class="sec" aria-labelledby="h-long">
      <div class="sec-head"><h2 id="h-long">幼児期の経験と、その後の暮らし</h2>
        <p>非認知能力が注目されるきっかけになった研究です。どちらもボードゲームを対象にした研究ではありません。</p></div>
      ${studyHTML(STUDIES[0], perryChart())}
      ${studyHTML(STUDIES[1])}
      <div class="stack prose">
        <h3>「ヘックマン曲線」について</h3>
        <p>経済学者ヘックマンは、教育への投資が社会にもたらす見返りを年齢ごとに比べ、幼い時期の投資ほど見返りが大きいとするモデルを示しました。これは社会全体での投資の効率についての考え方で、「幼いころを過ぎると力が伸びない」という意味ではありません。小学生になってからの経験も、大人になってからの経験も、それぞれに大切です。この図鑑では誤解を避けるため、曲線のグラフは掲載していません。</p>
      </div>
    </section>

    <section class="sec" aria-labelledby="h-board">
      <div class="sec-head"><h2 id="h-board">ボードゲームを対象にした研究</h2>
        <p>ボードゲームを遊ぶ活動と、実行機能などとの関係を調べた研究です。いずれも、対象・方法・限界をふまえて読む必要があります。</p></div>
      ${STUDIES.filter((s) => s.board).map((s) => studyHTML(s)).join('')}
    </section>

    <section class="sec" aria-labelledby="h-pending">
      <div class="sec-head"><h2 id="h-pending">確認できていないこと</h2></div>
      <ul class="pending">${PENDING.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
    </section>

    <section class="sec" aria-labelledby="h-verify">
      <div class="sec-head"><h2 id="h-verify">ゲーム情報の確認状況</h2>
        <p>確認日：${CHECKED_ON}。メーカー公式で確認 ${status.official}件、販売元・販売店の掲載で確認 ${status.retail}件、伝統的な遊び ${status.traditional}件。</p></div>
      <div class="verify-table-wrap" tabindex="0" role="region" aria-label="ゲーム情報の確認状況">
        <table class="verify-table"><thead><tr><th>ゲーム</th><th>年齢・人数・時間</th><th>確認状況</th><th>メモ</th></tr></thead>
        <tbody>${GAMES.map((g) => `<tr><td><a href="#game-${g.id}">${esc(g.name)}</a></td><td class="num">${g.age}歳〜・${players(g)}・${range(g.time, '分')}</td><td>${SRC_LABEL[g.src.status]}</td><td>${esc(g.src.note)}</td></tr>`).join('')}</tbody></table>
      </div>
    </section>`;
}
function studyHTML(s, figure) {
  return `<article class="study" id="study-${s.id}">
    <h3><span class="badge ${s.board ? 'board' : ''}">${s.board ? 'ボードゲームの研究' : '幼児教育・発達の研究'}</span>${esc(s.title)}</h3>
    <dl>
      <div><dt>書誌情報</dt><dd>${esc(s.cite)}</dd></div>
      <div><dt>研究の種類</dt><dd>${esc(s.kind)}</dd></div>
      <div><dt>対象</dt><dd>${esc(s.who)}</dd></div>
      <div><dt>方法</dt><dd>${esc(s.what)}</dd></div>
    </dl>
    <dl>
      <div><dt>確認された結果</dt><dd>${esc(s.result)}</dd></div>
      <div><dt>研究の限界・読むときの注意</dt><dd class="limit">${esc(s.limit)}</dd></div>
    </dl>
    ${figure ? `<div style="grid-column:1/-1">${figure}</div>` : ''}
  </article>`;
}

/* ===== ゲーム詳細 ===== */
const CARE = {
  speed: ['早さを競うことが苦手な場合', '順番に1人ずつ答える、大人だけ待ち時間をつけるなど、早さを競わない遊び方にできます。'],
  emotion: ['勝敗への気持ちが強く動く場合', '始める前に「負けても次がある」と伝え、勝ち負けをつけない練習ラウンドから始めましょう。気持ちが落ち着くまで休んでも大丈夫です。'],
  read: ['文字や数字を読むことが難しい場合', '大人が読み上げる、数字カードを大きく並べて見せるなど、読む部分をサポートしましょう。'],
  fine: ['細かな手の動きが難しい場合', '置く場所を大人が押さえる、安定した台の上で遊ぶ、時間制限をなくすなどの工夫ができます。'],
  long: ['長い時間の集中が難しい場合', '途中で区切る、勝利点を少なくする、大人とペアで参加するなどで、時間を短くできます。'],
};
function careFor(g) {
  const out = [];
  if (g.feat.includes('speed')) out.push(CARE.speed);
  out.push(CARE.emotion);
  if (g.read !== 'なし') out.push(CARE.read);
  if (g.feat.includes('fine')) out.push(CARE.fine);
  if (g.feat.includes('long') || g.time[1] >= 30) out.push(CARE.long);
  return out;
}
function renderGame(id) {
  const g = byId[id];
  const v = $('#view-game');
  if (!g) { v.innerHTML = `<div class="empty"><p>ゲームが見つかりませんでした。</p><a class="btn" href="#zukan">図鑑を見る</a></div>`; return; }
  const p = schoolPlan(g, g.school.group);
  const sets30 = Math.ceil(30 / g.school.group);
  const uses = Object.entries(g.skills).sort((a, b) => b[1] - a[1]);
  const topKey = uses[0][0];
  const related = GAMES.filter((o) => o.id !== g.id && (o.skills[topKey] || 0) >= 2).sort((a, b) => b.skills[topKey] - a.skills[topKey] || a.age - b.age).slice(0, 3);
  const toc = [['d-what', 'どんな遊び'], ['d-scenes', '注目したい場面'], ['d-adult', '大人の関わり方'], ['d-arrange', '合わせる工夫'], ['d-care', '苦手への配慮'], ['d-school', '学校での活用'], ['d-reflect', '振り返り'], ['d-src', '出典'], ['d-log', '足あとを残す']];
  v.innerHTML = `<div class="detail">
    <a class="back" href="#zukan">図鑑に戻る</a>
    <div class="d-head">
      ${art(g, true)}
      <div class="info">
        <div style="display:flex;gap:10px;align-items:flex-start;justify-content:space-between"><div><p class="small muted">${esc(g.sub)}</p><h1>${esc(g.name)}</h1></div>${favBtn(g, true)}</div>
        <p>${esc(g.oneLine)}</p>
        ${spec(g)}
        <dl class="facts">
          <div><dt>ゲームの種類</dt><dd>${g.type === '協力' ? 'みんなで協力' : '対戦'}</dd></div>
          <div><dt>難しさ</dt><dd>${DIFF[g.diff]}</dd></div>
          <div><dt>ルール説明</dt><dd>約${g.ruleTime}分（目安）</dd></div>
          <div><dt>読む必要</dt><dd>${g.read === 'なし' ? '文字・数字を読まなくても遊べる' : g.read === '数字' ? '数字を読む' : '文字を読む'}</dd></div>
          <div><dt>大人のサポート</dt><dd>${SUPPORT[g.support]}</dd></div>
          <div><dt>部品</dt><dd>${PARTS[g.parts]}</dd></div>
        </dl>
        ${g.safety ? `<p class="notice"><b>安全上の注意：</b>${esc(g.safety)}</p>` : ''}
      </div>
    </div>
    <nav class="toc" aria-label="このページの目次">${toc.map(([a, t]) => `<a href="#${a}" data-jump>${t}</a>`).join('')}</nav>

    <section class="d-sec" id="d-what"><h2>どんな遊び？</h2><p class="prose">${esc(g.summary)}</p></section>

    <section class="d-sec" id="d-scenes"><h2>遊びの中で注目したい場面</h2>
      <p class="small muted">点は「力を使う機会」の目安です（<a href="#skills">基準</a>）。教育効果を示すものではありません。</p>
      <ul class="uses">${uses.map(([k, n]) => `<li><div class="k"><b>${meeple(k)}${SKILLS[k].name}</b><span>${lv(n, k)} ${LEVEL[n]}</span></div><p>${esc(g.uses[k] || '')}</p></li>`).join('')}</ul>
    </section>

    <section class="d-sec" id="d-adult"><h2>大人の関わり方</h2>
      <div class="talk">${['遊ぶ前', '遊んでいるとき', '遊んだあと'].map((l, i) => `<div><small>${l}</small><p>${esc(g.talk[i])}</p></div>`).join('')}</div>
      <p><b>見守るだけでよい場面：</b>${esc(g.watchOnly)}</p>
      <p class="small"><b>気をつけたいこと：</b>${esc(g.watch)}</p>
    </section>

    <section class="d-sec" id="d-arrange"><h2>年齢や興味に合わせる工夫</h2>
      <div class="arrange">
        <div class="box"><b>公式ルール</b>まずは説明書どおりに遊ぶのが基本です。ルールの詳細は、製品に付属の説明書を確認してください。</div>
        <div class="box"><b>この図鑑が提案するアレンジ（公式ルールではありません）</b>${esc(g.arrange)}</div>
        <p class="small muted">ほかにも、練習ラウンドを入れる、大人と子どものペアで参加する、時間を区切るなどの工夫ができます。</p>
      </div>
    </section>

    <section class="d-sec" id="d-care"><h2>苦手なことへの配慮</h2>
      <ul class="care">${careFor(g).map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ul>
      <p class="small muted">得意・不得意は一人ひとり異なります。ここでの工夫は一例で、診断や特性を決めつけるものではありません。</p>
    </section>

    <section class="d-sec" id="d-school"><h2>学校での活用</h2>
      <div class="stack prose">
        <p>1卓${g.school.group}人の場合、30人のクラスなら${sets30}セットが必要です。</p>
        <table class="school-table"><caption class="sr-only">活動時間の目安</caption><tbody>
          <tr><th scope="row">準備（配布・卓分け）</th><td>${p.prep}分</td></tr>
          <tr><th scope="row">ルール説明</th><td>${p.rule}分</td></tr>
          <tr><th scope="row">プレイ</th><td>${p.play}分</td></tr>
          <tr><th scope="row">振り返り</th><td>${p.reflect}分</td></tr>
          <tr><th scope="row">片付け</th><td>${p.clean}分</td></tr>
          <tr class="total"><th scope="row">合計</th><td>${p.total}分</td></tr>
        </tbody></table>
        <p class="fit ${p.total <= 45 ? 'ok' : 'ng'}">${p.total <= 45 ? '45分の活動枠に収まる目安です。' : `45分には収まりにくい目安です（${p.total}分）。2コマ使う、ルール説明を前の時間にすませるなどの工夫が必要です。`}</p>
        <p><b>先生の役割：</b>${g.school.selfRun ? 'ルール説明のあとは各卓を回って見守り、困っている卓を手伝います。慣れれば子どもだけで進められます。' : '最初は先生や大人が卓に入り、進め方を一緒に確認しながら遊ぶのがおすすめです。'}</p>
        <p class="small muted">時間はこの図鑑の目安です。初めて遊ぶときは、説明とプレイに時間がかかりやすくなります。</p>
      </div>
    </section>

    <section class="d-sec" id="d-reflect"><h2>振り返りの質問</h2>
      <p class="small muted">毎回すべてを聞く必要はありません。自然な会話のきっかけとして使ってください。</p>
      <ul style="padding-left:1.2em">${['どんな場面が楽しかった？', 'どんなことを考えていた？', 'うまくいったと感じたことは？', '次はどうしてみたい？', ...g.reflect].map((q) => `<li>${esc(q)}</li>`).join('')}</ul>
    </section>

    <section class="d-sec" id="d-src"><h2>出典・参考情報</h2>
      <div class="sources">
        <p><b>人数・年齢・時間：</b>${SRC_LABEL[g.src.status]}。${esc(g.src.note)}</p>
        <p><b>確認日：</b>${CHECKED_ON}</p>
        <p><b>この図鑑独自の目安：</b>ルール説明時間、難しさ、大人のサポート、学校での卓の人数、「力を使う機会」の点。</p>
        <p>購入前に、メーカー公式サイトや製品のパッケージで最新の表記を確認してください。<a href="#research">確認状況の一覧</a></p>
      </div>
    </section>

    <section class="d-sec" id="d-log"><h2>遊びの足あとを残す</h2>${logFormHTML(g)}</section>

    ${related.length ? `<section class="sec"><div class="sec-head"><h2>${SKILLS[topKey].name}を使う機会があるほかのゲーム</h2></div><div class="cards">${related.map((o) => card(o)).join('')}</div></section>` : ''}
  </div>`;
  bindLogForm(g);
}

/* ===== 遊びの足あと ===== */
function childOptions(val) {
  return [['', '指定しない'], ...state.children.map((c) => [c, c])].map(([v, t]) => `<option value="${esc(v)}"${val === v ? ' selected' : ''}>${esc(t)}</option>`).join('');
}
function logFormHTML(g, entry) {
  const e = entry || { date: today(), skills: [], memo: '', words: '', next: '', child: state.logView.child || '' };
  const pre = entry ? `e-${entry.id}` : 'lf';
  return `<form class="logform" data-logform="${entry ? entry.id : ''}" data-game="${g.id}">
    ${entry ? '' : '<p class="small muted">遊んでいて気づいた、その子らしい姿を残せます。力を測るためのものではありません。</p>'}
    <div class="row">
      <label class="field"><span>日付</span><input type="date" id="${pre}-date" value="${esc(e.date)}" required></label>
      <label class="field"><span>だれと遊んだ？ <span class="hint">ニックネーム・任意</span></span><select id="${pre}-child">${childOptions(e.child)}</select></label>
      <label class="field"><span>ニックネームを追加</span><input type="text" id="${pre}-newchild" maxlength="20" placeholder="例：はるくん" autocomplete="off"></label>
    </div>
    <label class="field"><span>気づいた場面・子どもの様子</span><textarea id="${pre}-memo" placeholder="例：タワーが崩れたあと、自分から「もう1回」と言っていた">${esc(e.memo)}</textarea></label>
    <label class="field"><span>印象に残った言葉 <span class="hint">任意</span></span><input type="text" id="${pre}-words" value="${esc(e.words)}" placeholder="例：「カレーくらい好き」"></label>
    <fieldset class="field"><legend>関連しそうな力 <span class="hint">任意・いくつでも</span></legend>
      <div class="chips">${Object.keys(g.skills).map((k) => `<label class="chip k" style="--gc:${gc(k)}"><input type="checkbox" name="${pre}-skill" value="${k}"${e.skills.includes(k) ? ' checked' : ''}><span>${SKILLS[k].name}</span></label>`).join('')}</div></fieldset>
    <label class="field"><span>次に試したい遊び <span class="hint">任意</span></span><input type="text" id="${pre}-next" value="${esc(e.next)}" placeholder="例：協力ゲームもやってみたい"></label>
    <div class="btn-row"><button type="submit" class="btn primary">${entry ? '変更を保存' : '足あとを残す'}</button>${entry ? '<button type="button" class="btn quiet" data-cancel-edit>やめる</button>' : ''}</div>
    <p class="saved-msg" aria-live="polite"></p>
    ${storageOK ? '' : '<p class="notice">このブラウザでは保存できない設定になっています。プライベートモードなどでは記録が残りません。</p>'}
  </form>`;
}
function readLogForm(form) {
  const pre = form.dataset.logform ? `e-${form.dataset.logform}` : 'lf';
  const nc = $(`#${pre}-newchild`, form).value.trim();
  if (nc && !state.children.includes(nc)) state.children.push(nc);
  return {
    date: $(`#${pre}-date`, form).value || today(),
    child: nc || $(`#${pre}-child`, form).value,
    memo: $(`#${pre}-memo`, form).value.trim(),
    words: $(`#${pre}-words`, form).value.trim(),
    next: $(`#${pre}-next`, form).value.trim(),
    skills: $$(`input[name="${pre}-skill"]:checked`, form).map((b) => b.value),
  };
}
function bindLogForm(g) {
  const form = $('form[data-logform=""]');
  if (!form) return;
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const d = readLogForm(form);
    if (!d.memo && !d.words && !d.skills.length) { $('.saved-msg', form).textContent = '気づいた場面か、印象に残った言葉を入れてください。'; $('.saved-msg', form).style.color = 'var(--warn)'; return; }
    state.logs.push(Object.assign({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), game: g.id }, d));
    save();
    form.outerHTML = logFormHTML(g);
    bindLogForm(g);
    const msg = $('form[data-logform=""] .saved-msg'); msg.innerHTML = '足あとを残しました。<a href="#log">遊びの足あとを見る</a>';
  });
}
function csvOf(logs) {
  const q = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`;
  const head = ['日付', 'ニックネーム', 'ゲーム', '気づいた場面', '印象に残った言葉', '関連しそうな力', '次に試したい遊び'];
  return [head.map(q).join(','), ...logs.map((l) => [l.date, l.child, byId[l.game]?.name || l.game, l.memo, l.words, (l.skills || []).map((k) => SKILLS[k]?.name || k).join(' / '), l.next].map(q).join(','))].join('\n');
}
function renderLog() {
  const lvw = state.logView;
  const all = [...state.logs].sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id));
  const logs = all.filter((l) => !lvw.child || l.child === lvw.child);
  const gamesPlayed = new Set(logs.map((l) => l.game));
  const counts = {}; logs.forEach((l) => (l.skills || []).forEach((k) => { counts[k] = (counts[k] || 0) + 1; }));
  const entryHTML = (l) => {
    const g = byId[l.game]; const d = new Date(l.date + 'T00:00:00');
    return `<article class="entry" id="entry-${l.id}">
      <div class="date">${isNaN(d) ? esc(l.date) : `${d.getMonth() + 1}月${d.getDate()}日`}<small>${esc(l.child || '')}</small></div>
      <div class="bd">
        <h4><a href="#game-${l.game}">${esc(g ? g.name : l.game)}</a></h4>
        ${l.skills?.length ? `<div class="tags">${l.skills.filter((k) => SKILLS[k]).map((k) => `<span class="tag" style="--gc:${gc(k)}">${SKILLS[k].name}</span>`).join('')}</div>` : ''}
        ${l.memo ? `<p class="memo">${esc(l.memo)}</p>` : ''}
        ${l.words ? `<p class="quote">${esc(l.words)}</p>` : ''}
        ${l.next ? `<p class="nextp">次に試したい：${esc(l.next)}</p>` : ''}
        <div class="ops"><button type="button" class="btn small quiet" data-edit="${l.id}">編集</button><button type="button" class="btn small danger" data-del="${l.id}">削除</button></div>
        <div data-editslot="${l.id}"></div>
      </div></article>`;
  };
  let body = '';
  if (!logs.length) {
    body = `<div class="empty"><p>${all.length ? 'この条件の足あとはありません。' : 'まだ足あとはありません。'}</p>
      <p class="small">ゲームのページの「遊びの足あとを残す」から、気づいた場面や印象に残った言葉を残せます。</p><a class="btn" href="#zukan">図鑑からゲームを選ぶ</a></div>`;
  } else if (lvw.by === 'game') {
    const by = {}; logs.forEach((l) => { (by[l.game] = by[l.game] || []).push(l); });
    body = `<div class="timeline">${Object.entries(by).sort((a, b) => b[1].length - a[1].length).map(([gid, ls]) => `<div class="month"><h3>${esc(byId[gid]?.name || gid)}（${ls.length}回）</h3>${ls.map(entryHTML).join('')}</div>`).join('')}</div>`;
  } else {
    const by = {}; logs.forEach((l) => { const m = l.date.slice(0, 7); (by[m] = by[m] || []).push(l); });
    body = `<div class="timeline">${Object.entries(by).map(([m, ls]) => `<div class="month"><h3>${m.replace('-', '年')}月</h3>${ls.map(entryHTML).join('')}</div>`).join('')}</div>`;
  }
  $('#view-log').innerHTML = `
    <div class="sec">
      <div class="sec-head"><h1>遊びの足あと</h1><p>遊びの中で見つけた、その子らしい姿の記録です。力を測ったり、比べたりするためのものではありません。</p></div>
      <div class="log-summary"><span><b>${logs.length}</b>回の足あと</span><span><b>${gamesPlayed.size}</b>種類のゲーム</span></div>
      <div class="log-tools">
        <label class="field"><span>表示する子ども</span><select id="lv-child"><option value="">すべて</option>${state.children.map((c) => `<option value="${esc(c)}"${lvw.child === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
        <label class="field"><span>並べ方</span><select id="lv-by"><option value="date"${lvw.by === 'date' ? ' selected' : ''}>日付ごと</option><option value="game"${lvw.by === 'game' ? ' selected' : ''}>ゲームごと</option></select></label>
      </div>
    </div>
    <div>${body}</div>
    ${Object.keys(counts).length ? `<div class="count-note"><p class="small muted">関連しそうな力として記録した回数です（力の測定値ではありません）。</p><ul>${Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<li><span class="tag" style="--gc:${gc(k)}">${SKILLS[k].name}</span> ${n}回</li>`).join('')}</ul></div>` : ''}
    <section class="sec datatools" aria-labelledby="h-data">
      <div class="sec-head"><h2 id="h-data">記録の保存先とバックアップ</h2>
        <p>足あとは、このブラウザの中だけに保存されています。外部には送信されません。ブラウザのデータを消したり、別の端末やブラウザを使ったりすると見られなくなるため、ときどきバックアップしてください。印刷するときは、ブラウザの印刷機能を使ってください。</p></div>
      <div class="btn-row">
        <button type="button" class="btn" data-export="csv">表計算用（CSV）のテキストを表示</button>
        <button type="button" class="btn" data-export="json">バックアップ用のテキストを表示</button>
      </div>
      <div id="export-box" hidden class="stack">
        <label class="field"><span id="export-label">テキスト</span><textarea id="export-text" readonly></textarea></label>
        <div class="btn-row"><button type="button" class="btn primary" id="copy-export">コピーする</button></div>
        <p class="small muted">コピーしたテキストを、メモ帳などに貼り付けて保存してください。CSVは表計算ソフトに貼り付けられます。</p>
      </div>
      <details class="more"><summary>バックアップから復元する</summary>
        <div class="stack">
          <label class="field"><span>バックアップ用のテキストを貼り付け</span><textarea id="restore-text" placeholder='{"version":2, ...}'></textarea></label>
          <label class="field"><span>またはファイルを選ぶ</span><input type="file" id="restore-file" accept=".json,.txt,application/json,text/plain"></label>
          <div class="btn-row"><button type="button" class="btn" id="restore-btn">足あとを復元する（今の記録に追加）</button></div>
          <p class="small muted">同じ記録は重複して追加されません。今の記録は消えません。</p>
          <p class="saved-msg" id="restore-msg" aria-live="polite"></p>
        </div>
      </details>
    </section>`;
  $('#lv-child').addEventListener('change', (e) => { lvw.child = e.target.value; save(); renderLog(); });
  $('#lv-by').addEventListener('change', (e) => { lvw.by = e.target.value; save(); renderLog(); });
  $('#copy-export').addEventListener('click', async () => {
    const ta = $('#export-text');
    try { await navigator.clipboard.writeText(ta.value); toast('コピーしました'); } catch (e) { ta.focus(); ta.select(); toast('テキストを選択しました。コピーしてください'); }
  });
  $('#restore-file').addEventListener('change', (e) => {
    const file = e.target.files[0]; if (!file) return;
    const r = new FileReader(); r.onload = () => { $('#restore-text').value = r.result; }; r.readAsText(file);
  });
  $('#restore-btn').addEventListener('click', () => {
    const msg = $('#restore-msg');
    try {
      const data = JSON.parse($('#restore-text').value);
      const logs = Array.isArray(data) ? data : data.logs;
      if (!Array.isArray(logs)) throw new Error('logs');
      const ids = new Set(state.logs.map((l) => l.id));
      let added = 0;
      logs.forEach((l) => { if (l && l.id && l.game && !ids.has(l.id)) { state.logs.push(Object.assign({ child: '', words: '', next: '', skills: [], memo: '', date: today() }, l)); ids.add(l.id); added++; } });
      (data.children || []).forEach((c) => { if (!state.children.includes(c)) state.children.push(c); });
      (data.fav || []).forEach((f) => { if (byId[f] && !state.fav.includes(f)) state.fav.push(f); });
      save(); renderLog(); toast(`${added}件の足あとを復元しました`);
    } catch (e) { msg.style.color = 'var(--warn)'; msg.textContent = 'テキストを読み取れませんでした。「バックアップ用のテキスト」をそのまま貼り付けてください。'; }
  });
}

/* ===== クリック操作（共通） ===== */
document.addEventListener('click', (e) => {
  const fav = e.target.closest('[data-fav]');
  if (fav) {
    e.preventDefault();
    const id = fav.dataset.fav;
    state.fav = state.fav.includes(id) ? state.fav.filter((x) => x !== id) : [...state.fav, id];
    save();
    const on = state.fav.includes(id);
    $$(`[data-fav="${id}"]`).forEach((b) => { b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', `${byId[id].name}をお気に入り${on ? 'から外す' : 'に追加'}`); });
    toast(on ? 'お気に入りに追加しました' : 'お気に入りから外しました');
    if (state.zukan.fav && !$('#view-zukan').hidden) renderZukanList();
    return;
  }
  const mode = e.target.closest('[data-mode]');
  if (mode) { state.find.mode = mode.dataset.mode; save(); }
  const age = e.target.closest('[data-age]');
  if (age) { state.find.mode = 'home'; state.find.home.age = age.dataset.age; save(); }
  if (e.target.closest('[data-zk-reset]')) { Object.assign(state.zukan, { q: '', age: '', type: '', skills: [], fav: false }); save(); renderZukan(); return; }
  const jump = e.target.closest('[data-jump]');
  if (jump) { e.preventDefault(); const t = document.getElementById(jump.getAttribute('href').slice(1)); if (t) { t.scrollIntoView({ block: 'start' }); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); } return; }
  const del = e.target.closest('[data-del]');
  if (del) {
    if (!del.classList.contains('armed')) {
      del.classList.add('armed'); del.textContent = 'もう一度押すと削除';
      setTimeout(() => { if (del.isConnected) { del.classList.remove('armed'); del.textContent = '削除'; } }, 3500);
      return;
    }
    state.logs = state.logs.filter((l) => l.id !== del.dataset.del); save(); renderLog(); toast('足あとを削除しました');
    return;
  }
  const edit = e.target.closest('[data-edit]');
  if (edit) {
    const l = state.logs.find((x) => x.id === edit.dataset.edit); const g = byId[l?.game];
    if (!l || !g) return;
    const slot = $(`[data-editslot="${l.id}"]`); slot.innerHTML = logFormHTML(g, l);
    const form = $('form', slot);
    $(`#e-${l.id}-memo`).focus();
    form.addEventListener('submit', (ev) => { ev.preventDefault(); Object.assign(l, readLogForm(form)); save(); renderLog(); toast('変更を保存しました'); });
    $('[data-cancel-edit]', form).addEventListener('click', () => { slot.innerHTML = ''; });
    return;
  }
  const exp = e.target.closest('[data-export]');
  if (exp) {
    const box = $('#export-box'); box.hidden = false;
    const json = exp.dataset.export === 'json';
    $('#export-label').textContent = json ? 'バックアップ用のテキスト' : '表計算用（CSV）のテキスト';
    $('#export-text').value = json ? JSON.stringify({ version: 2, exported: today(), logs: state.logs, children: state.children, fav: state.fav }, null, 1) : csvOf([...state.logs].sort((a, b) => a.date.localeCompare(b.date)));
  }
});

/* ===== 画面の切り替え ===== */
const VIEWS = ['home', 'find', 'zukan', 'skills', 'research', 'log'];
let last = '';
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  let view = VIEWS.includes(h) ? h : 'home';
  if (h.startsWith('game-')) view = 'game';
  if (h.startsWith('skill-')) view = 'skills';
  if (h.startsWith('study-')) view = 'research';
  if (h === 'about') view = 'home';
  if (h.startsWith('d-') && last === 'game') return; // 詳細ページ内の移動
  $$('.view[id^="view-"]').forEach((s) => { s.hidden = s.id !== `view-${view}`; });
  $('#hero').hidden = view !== 'home';
  const navKey = view === 'game' ? 'zukan' : view === 'research' ? 'skills' : view;
  $$('[data-nav]').forEach((a) => { if (a.dataset.nav === navKey) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (view === 'home') renderHome();
  if (view === 'find') renderFind();
  if (view === 'zukan') renderZukan();
  if (view === 'skills') renderSkills();
  if (view === 'research') renderResearch();
  if (view === 'log') renderLog();
  if (view === 'game') renderGame(h.slice(5));
  const titles = { home: '', find: 'ゲーム探し', zukan: '図鑑', skills: '10の力', research: '研究・参考資料', log: '遊びの足あと', game: byId[h.slice(5)]?.name || '' };
  document.title = (titles[view] ? titles[view] + '｜' : '') + '育つボードゲーム図鑑';
  last = view;
  const target = (h.startsWith('skill-') || h.startsWith('study-') || h === 'about') && document.getElementById(h);
  if (target) target.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();
})();
