/* 育つボードゲーム図鑑：画面の動き */
(function () {
'use strict';
const Z = window.ZUKAN;
const { GROUPS, PILLARS, SKILLS, STEPS, SCENES, LIKES, PARTS, DIFF, SUPPORT, LEVEL, LEVEL_SHORT, GAMES, STUDIES, PENDING, CHECKED_ON } = Z;

/* ===== 小道具 ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byId = Object.fromEntries(GAMES.map((g) => [g.id, g]));
const gc = (k) => GROUPS[SKILLS[k].group].color;
const range = ([a, b], u) => (a === b ? `${a}${u}` : `${a}〜${b}${u}`);
const players = (g) => (g.players[0] === g.players[1] ? `${g.players[0]}人` : g.id === 'jenga' ? '1人〜' : range(g.players, '人'));
const topSkills = (g, n = 3) => Object.entries(g.skills).sort((a, b) => b[1] - a[1]).slice(0, n);
const meeple = (gk) => `<span class="meeple" style="--gc:${GROUPS[gk].color}" aria-hidden="true"></span>`;
const lv = (n, k, size = '') => `<span class="lv ${size}" style="--gc:${gc(k)}" role="img" aria-label="5段階中${n}：${LEVEL_SHORT[n]}">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const SRC_LABEL = { official: 'メーカー公式で確認', retail: '販売元・販売店の掲載で確認', traditional: '伝統的な遊び（公式表記なし）' };
const typeLabel = (g) => (g.type === '協力' ? '協力ゲーム' : '対戦ゲーム');
const metaLine = (g) => `${g.age}歳〜 ／ ${players(g)} ／ ${range(g.time, '分')}`;
const skillText = (g, n = 2) => topSkills(g, n).map(([k]) => SKILLS[k].name).join('・');
const HEART = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13.6S2 10 2 5.9C2 4 3.4 2.6 5.2 2.6c1.2 0 2.2.6 2.8 1.6.6-1 1.6-1.6 2.8-1.6C12.6 2.6 14 4 14 5.9c0 4.1-6 7.7-6 7.7z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';

/* ゲームのイラスト（写真が用意できるまでの図版。js/illust.js で描いている） */
/* ドット絵（64×48）。boardgames/pixel/make_pixel_games.py で作る */
const PIXEL = new Set(['firstorchard', 'orchard', 'animalupon', 'hootowl', 'dobblekids', 'doubutsu', 'shinkei', 'nanja', 'rhino', 'shichi', 'sugoroku',
  'dobble', 'jenga', 'dixitkids', 'blokus', 'ghost', 'vulture', 'cockroach', 'mind', 'ito', 'dixit', 'hanabi', 'pandemic', 'nimmt', 'dancing', 'catan', 'splendor']);
function art(g, cls = '') {
  const I = window.ILLUST;
  const inner = I.game(g.id) || I.parts(g.parts, gc(topSkills(g, 1)[0][0]));
  const fit = cls.includes('sq') ? 'slice' : 'meet';
  const label = `${esc(g.name)}で遊んでいる場面を描いたドット絵（実際の商品ではありません）`;
  const pic = PIXEL.has(g.id)
    ? `<img class="pixel" src="img/pixel/${g.id}.png" width="64" height="48" alt="" decoding="async" loading="lazy">`
    : `<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid ${fit}" aria-hidden="true">${inner}</svg>`;
  return `<div class="art ${cls}" role="img" aria-label="${label}">${pic}${cls.includes('wide') ? '<span class="credit" aria-hidden="true">イラスト（実際の商品ではありません）</span>' : ''}</div>`;
}

/* ===== 保存（このブラウザの中だけ） ===== */
const KEY = 'sodatsu-boardgame-v1';
const BACKUP_KEY = 'sodatsu-boardgame-v1-before-v2';
let storageOK = true;
const state = (() => {
  let s = {};
  try { const raw = localStorage.getItem(KEY); if (raw) s = JSON.parse(raw) || {}; } catch (e) { storageOK = false; }
  if (!Array.isArray(s.fav)) s.fav = [];
  if (!Array.isArray(s.logs)) s.logs = [];
  if (!Array.isArray(s.children)) s.children = [];
  if (!s.version || s.version < 2) {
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


/* ===== 5つの柱の五角形（レーダーチャート） =====
 * 柱の段階 = その柱の中で、ゲームごとに評価している力のうち、いちばん高い段階（0〜5）。 */
function pillarScores(g) {
  return PILLARS.map((pk) => {
    const ks = Object.keys(SKILLS).filter((k) => SKILLS[k].group === pk && g.skills[k]);
    const top = ks.sort((a, b) => g.skills[b] - g.skills[a])[0];
    return { pk, n: top ? g.skills[top] : 0, by: ks };
  });
}
function radar(g, mini = false) {
  const sc = pillarScores(g);
  const R = 100, ang = (i) => (-90 + i * 72) * Math.PI / 180;
  const pt = (i, r) => [Math.cos(ang(i)) * r, Math.sin(ang(i)) * r];
  const poly = (r) => PILLARS.map((_, i) => pt(i, r).map((v) => v.toFixed(1)).join(',')).join(' ');
  const grid = [1, 2, 3, 4, 5].map((n) => `<polygon points="${poly(n * 20)}" class="rg${n === 5 ? ' outer' : ''}"/>`).join('');
  const axes = PILLARS.map((_, i) => { const [x, y] = pt(i, R); return `<path d="M0 0L${x.toFixed(1)} ${y.toFixed(1)}" class="ra"/>`; }).join('');
  const data = sc.map((s, i) => pt(i, Math.max(s.n, 0) * 20).map((v) => v.toFixed(1)).join(',')).join(' ');
  const tip = (s) => `${GROUPS[s.pk].name}：${s.n ? `${s.n}（${LEVEL_SHORT[s.n]}）` : '評価している場面なし'}${s.by.length ? ' ／ ' + s.by.map((k) => `${SKILLS[k].name} ${g.skills[k]}`).join('、') : ''}`;
  const dots = sc.map((s, i) => { const [x, y] = pt(i, s.n * 20); return `<g class="rv"><title>${tip(s)}</title><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14" class="hit"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${mini ? 6 : 5}" style="fill:${GROUPS[s.pk].color}" class="dot"/></g>`; }).join('');
  const fs = mini ? 32 : 15;
  const labels = sc.map((s, i) => {
    const [x, y] = pt(i, R + (mini ? 16 : 20));
    const anchor = Math.abs(x) < 5 ? 'middle' : x > 0 ? 'start' : 'end';
    const dy = i === 0 ? -6 : y > 0 ? fs * .9 : fs * .35;
    const name = mini ? GROUPS[s.pk].tag : GROUPS[s.pk].name;
    return `<text x="${x.toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}" class="rl" font-size="${fs}">${name}${mini ? '' : `<tspan class="rn" dx="6">${s.n || '−'}</tspan>`}</text>`;
  }).join('');
  const vb = mini ? '-256 -160 512 310' : '-250 -140 500 268';
  const summary = sc.map((s) => `${GROUPS[s.pk].name}${s.n ? `${s.n}（${LEVEL_SHORT[s.n]}）` : 'なし'}`).join('、');
  return `<svg class="radar${mini ? ' mini' : ''}" viewBox="${vb}" role="img" aria-label="${esc(g.name)}で5つの柱を使う機会（5段階）：${summary}">
    ${grid}${axes}<polygon points="${data}" class="rd"/>${dots}${labels}</svg>`;
}
function radarBlock(g) {
  const sc = pillarScores(g);
  const base = Object.keys(SKILLS).filter((k) => SKILLS[k].group === 'base' && g.skills[k]);
  return `<div class="radar-block">
    <figure class="radar-fig">${radar(g)}<figcaption>中心が0、外側の線が5です。点に触れると、もとになった力が表示されます。</figcaption></figure>
    <div class="radar-side">
      <ul class="plist">${sc.map((s) => `<li style="--gc:${GROUPS[s.pk].color}"><a href="#pillar-${s.pk}">${meeple(s.pk)}${GROUPS[s.pk].name}</a>
        <span class="pl-lv">${s.n ? `${lv(s.n, s.by[0], 'mid')}<span>${LEVEL_SHORT[s.n]}</span>` : '<span class="muted">評価している場面なし</span>'}</span></li>`).join('')}
        <li class="pbase-row" style="--gc:${GROUPS.base.color}"><a href="#pillar-base">${meeple('base')}${GROUPS.base.short}</a>
        <span class="pl-lv">${base.length ? base.map((k) => `<span class="bk">${SKILLS[k].short}</span>${lv(g.skills[k], k, 'mid')}`).join('') : '<span class="muted">評価している場面なし</span>'}</span></li></ul>
      <p class="note-text">柱の段階は、その柱の中で「力を使う機会」を評価している力のうち、いちばん高い段階です。柱ごとに評価している力は1〜2つで、柱全体を測ったものではありません。土台は五角形とは別に示しています。</p>
      <details class="datatable"><summary>数値を表で見る</summary><table><thead><tr><th>柱</th><th>段階</th><th>もとになった力</th></tr></thead>
        <tbody>${sc.map((s) => `<tr><td>${GROUPS[s.pk].name}</td><td>${s.n || '−'}</td><td>${s.by.map((k) => `${SKILLS[k].name}（${g.skills[k]}）`).join('、') || '−'}</td></tr>`).join('')}
        <tr><td>${GROUPS.base.short}</td><td>−</td><td>${base.map((k) => `${SKILLS[k].name}（${g.skills[k]}）`).join('、') || '−'}</td></tr></tbody></table></details>
    </div>
  </div>`;
}

/* ===== ゲームの表示（図鑑の1項目／理由つきの1行） ===== */
function favBtn(g, inline) {
  const on = state.fav.includes(g.id);
  return `<button type="button" class="fav${inline ? ' fav-inline' : ''}" data-fav="${g.id}" aria-pressed="${on}" aria-label="${esc(g.name)}をお気に入り${on ? 'から外す' : 'に追加'}">${HEART}</button>`;
}
function entry(g) {
  return `<article class="entry-g">
    ${art(g)}
    <div class="eg-top"><span class="type">${typeLabel(g)}</span>${favBtn(g, true)}</div>
    <h3><a href="#game-${g.id}">${esc(g.name)}</a></h3>
    <p class="meta">${metaLine(g)}</p>
    <p class="one">${esc(g.oneLine)}</p>
    <div class="eg-radar">${radar(g, true)}</div>
  </article>`;
}
function resultItem(g, reasons, extra) {
  const main = reasons.filter((r) => !r.adult);
  const adult = reasons.find((r) => r.adult);
  return `<li class="result">
    ${art(g, 'sq')}
    <div class="body">
      <span class="type meta">${typeLabel(g)}</span>
      <h3><a href="#game-${g.id}">${esc(g.name)}</a></h3>
      <p class="meta">${metaLine(g)}${extra ? `　${extra}` : ''}</p>
      <p>${esc(g.oneLine)}</p>
      <dl class="skillbars">${topSkills(g, 3).map(([k, n]) => `<dt>${SKILLS[k].name}</dt><dd>${lv(n, k, 'mid')}</dd>`).join('')}</dl>
      <div class="why"><b>選んだ理由</b><ul>${main.map((r) => `<li>${esc(r.t)}</li>`).join('')}</ul>${adult ? `<p class="meta">${esc(adult.t)}</p>` : ''}</div>
    </div>
    ${favBtn(g)}
  </li>`;
}

/* ===== イラスト ===== */
function tabletop() {
  const m = (x, y, s, k, r = 0) => `<use href="#meeple" x="${x}" y="${y}" width="${s}" height="${s}" fill="${GROUPS[k].color}" transform="rotate(${r} ${x + s / 2} ${y + s / 2})"/>`;
  const die = (x, y, r, pips) => `<g transform="rotate(${r} ${x + 19} ${y + 19})"><rect x="${x}" y="${y}" width="38" height="38" rx="6" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2.5"/>${pips.map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="3.4" fill="var(--ink)"/>`).join('')}</g>`;
  const cells = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    const fill = (i + j) % 4 === 0 ? 'var(--paper-3)' : 'var(--paper-2)';
    cells.push(`<rect x="${i * 42}" y="${j * 42}" width="42" height="42" fill="${fill}" stroke="var(--ink)" stroke-width="1.2"/>`);
  }
  return `<svg viewBox="0 0 600 460" role="img" aria-labelledby="tt-t">
    <title id="tt-t">テーブルの上に、ボード、カード、木のコマ、サイコロが置かれているイラスト</title>
    <rect width="600" height="460" fill="var(--wood)"/>
    <path d="M0 118H600M0 262H600M0 398H600" stroke="var(--wood-2)" stroke-width="2"/>
    <g transform="translate(88 96) rotate(-7 105 105)">
      <rect x="-10" y="-10" width="230" height="230" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2.5"/>
      ${cells.join('')}
      <rect x="42" y="84" width="42" height="42" fill="${GROUPS.goal.color}" opacity=".25"/><rect x="126" y="42" width="42" height="42" fill="${GROUPS.heart.color}" opacity=".25"/>
    </g>
    ${m(120, 164, 46, 'goal', -6)}${m(212, 104, 46, 'heart', 4)}${m(250, 230, 46, 'people', -3)}
    <g transform="translate(372 70) rotate(9)"><rect width="88" height="124" rx="7" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2.5"/><rect x="12" y="12" width="64" height="100" rx="3" fill="none" stroke="var(--line-2)" stroke-width="1.5"/><circle cx="44" cy="62" r="16" fill="${GROUPS.open.color}"/></g>
    <g transform="translate(430 160) rotate(-6)"><rect width="88" height="124" rx="7" fill="${GROUPS.people.color}" stroke="var(--ink)" stroke-width="2.5"/><rect x="12" y="12" width="64" height="100" rx="3" fill="none" stroke="var(--paper-2)" stroke-width="1.5" opacity=".7"/></g>
    <g transform="translate(360 214) rotate(-18)"><rect width="88" height="124" rx="7" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2.5"/><path d="M28 48h32M28 62h32M28 76h20" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round"/></g>
    ${die(408, 360, 14, [[10, 10], [28, 28], [19, 19]])}${die(468, 336, -10, [[10, 10], [28, 10], [10, 28], [28, 28]])}
    ${m(520, 64, 40, 'open', 12)}
    <g transform="translate(64 360)"><rect width="150" height="46" rx="3" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2.5"/><path d="M14 23h20M44 23h20M74 23h20M104 23h20" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round"/></g>
  </svg>`;
}
function iceberg() {
  const rows = PILLARS;
  return `<svg viewBox="0 0 360 340" role="img" aria-labelledby="ice-t ice-d">
    <title id="ice-t">氷山のイメージ図</title>
    <desc id="ice-d">水の上に見える部分が認知能力（テストの点や知識など）、水の下の部分が非認知能力（5つの柱：目標に向かう力、気持ちと付き合う力、協力し思いやる力、人と関わる力、世界をひろげる力）。</desc>
    <rect x="0" y="96" width="360" height="244" fill="var(--water)"/>
    <path d="M0 96H360" stroke="var(--g-goal)" stroke-width="1.5"/>
    <polygon points="236,96 268,30 282,18 298,36 330,96" fill="var(--ice)" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
    <polygon points="132,110 236,96 330,96 342,124 346,196 326,282 262,328 110,330 30,282 16,200 50,140" fill="var(--ice)" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
    <text x="0" y="36" class="svg-bold" font-size="18">見える力（認知能力）</text>
    <text x="0" y="62" class="svg-muted" font-size="15">テストの点・知識など</text>
    <text x="180" y="140" text-anchor="middle" class="svg-bold" font-size="18">見えにくい力（非認知能力）</text>
    ${rows.map((k, i) => `<use href="#meeple" x="70" y="${156 + i * 32}" width="20" height="20" fill="${GROUPS[k].color}"/><text x="98" y="${172 + i * 32}" class="svg-text" font-size="16">${GROUPS[k].name}</text>`).join('')}
  </svg>`;
}


/* 4つのまとまりの図解（テーブルの上で、その力を使う場面を描いたもの） */
function groupArt(gk) {
  const c = GROUPS[gk].color;
  const mp = (x, y, s, fill, r = 0) => `<use href="#meeple" x="${x}" y="${y}" width="${s}" height="${s}" fill="${fill}" transform="rotate(${r} ${x + s / 2} ${y + s / 2})"/>`;
  const blk = (x, y, w, fill) => `<rect x="${x}" y="${y}" width="${w}" height="16" rx="1.5" fill="${fill}" stroke="var(--ink)" stroke-width="2.5"/>`;
  const card = (x, y, r, fill, inner = '') => `<g transform="translate(${x} ${y}) rotate(${r})"><rect width="44" height="62" rx="4" fill="${fill}" stroke="var(--ink)" stroke-width="2.5"/>${inner}</g>`;
  const P = {
    // 自分の番を待ちながら、少しずつ高く積み上げていく
    goal: { t: '2人がテーブルでタワーを積んでいる。1人は高く積んだタワーの上にコマを置き、もう1人は自分の番を待っている', d:
      `${blk(70, 132, 90, 'var(--paper-2)')}${blk(78, 116, 74, c)}${blk(86, 100, 58, 'var(--paper-2)')}${blk(94, 84, 42, c)}${blk(102, 68, 26, 'var(--paper-2)')}
       ${mp(100, 30, 34, c)}${mp(186, 104, 44, 'var(--line-2)')}` },
    // 1枚のカードを囲んで、相談している
    care: { t: '3人が1枚のカードを囲んで相談している', d:
      `${card(108, 74, 0, 'var(--paper-2)', `<circle cx="22" cy="31" r="9" fill="${c}"/>`)}${mp(40, 70, 48, c, 8)}${mp(194, 70, 48, c, -8)}${mp(116, 12, 40, c)}
       <g fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2.5"><ellipse cx="222" cy="36" rx="26" ry="16"/></g><path d="M210 36h2M221 36h2M232 36h2" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>` },
    // 崩れたタワーのそばで、もう一度積み始める
    heart: { t: '崩れたタワーのブロックが散らばっていて、そのそばでコマがもう一度ブロックを積み始めている', d:
      `<g transform="rotate(-24 70 130)">${blk(30, 128, 60, 'var(--paper-2)')}</g><g transform="rotate(18 110 140)">${blk(84, 138, 50, c)}</g><g transform="rotate(-8 40 150)">${blk(22, 150, 40, c)}</g>
       ${blk(150, 140, 70, 'var(--paper-2)')}${blk(158, 124, 54, c)}<g transform="rotate(-6 185 100)">${blk(162, 96, 46, 'var(--paper-2)')}</g>${mp(212, 84, 50, c)}` },
    // カードを見ながら、名前やお話を思い浮かべる
    open: { t: 'コマがカードを見ながら、頭の中で形や名前を思い浮かべている', d:
      `${card(40, 92, -10, 'var(--paper-2)', `<path d="M12 40q10-22 20 0t-10 10z" fill="${c}"/>`)}${card(92, 96, 8, c)}${mp(168, 92, 52, c)}
       <g fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2.5"><ellipse cx="200" cy="40" rx="44" ry="28"/><circle cx="182" cy="80" r="6"/><circle cx="174" cy="92" r="3.5"/></g>
       <circle cx="182" cy="40" r="8" fill="${c}"/><path d="M198 50l10-20 10 20z" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round"/>` },
  };
  // 2人が向かい合って、考えを伝え合う
  P.people = { t: '2つのコマが向かい合い、吹き出しで考えを伝え合っている', d:
    `${mp(36, 92, 56, c, 6)}${mp(178, 92, 56, 'var(--line-2)', -6)}${card(113, 104, 0, 'var(--paper-2)', `<circle cx="22" cy="31" r="8" fill="${c}"/>`)}
     <g fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2.5"><ellipse cx="86" cy="48" rx="46" ry="26"/><ellipse cx="200" cy="40" rx="30" ry="22"/></g>
     <path d="M62 42h48M62 54h34" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/><path d="M90 72l-10 16 22-14z" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round"/>
     <path d="M200 28v14M200 50v1" stroke="${c}" stroke-width="4" stroke-linecap="round"/>` };
  // 土台の上に、5本の柱が立っている
  P.base = { t: '色の違う5本の柱が、1枚の土台の上に立ち、屋根を支えている', d:
    `<path d="M28 66L135 24L242 66Z" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round"/>
     ${PILLARS.map((k, i) => `<rect x="${40 + i * 40}" y="70" width="28" height="60" fill="${GROUPS[k].color}" stroke="var(--ink)" stroke-width="2.5"/>`).join('')}
     <rect x="24" y="132" width="222" height="22" fill="${c}" stroke="var(--ink)" stroke-width="2.5"/>
     <path d="M44 143h182" stroke="var(--paper-2)" stroke-width="2" stroke-dasharray="6 6"/>` };
  const a = P[gk];
  return `<svg viewBox="0 0 270 170" role="img" aria-label="図解：${a.t}"><rect width="270" height="170" fill="var(--wood)"/><path d="M0 160H270" stroke="var(--wood-2)" stroke-width="2"/>${a.d}</svg>`;
}

/* ===== ホーム ===== */
const AGES = [
  { num: '3–5', title: '遊びの楽しさを知る', items: ['順番を待つ', '簡単なルールを楽しむ', '一緒に喜ぶ', '色や形を使って遊ぶ'], age: 5 },
  { num: '6–8', title: '自分で考えて試してみる', items: ['作戦を考える', '友達と相談する', '悔しさと付き合う', 'もう一度挑戦する'], age: 8 },
  { num: '9–12', title: '考えを広げ、深める', items: ['相手の立場を考える', '複数の選択肢を比べる', 'チームで課題に取り組む', '計画を立てて行動する'], age: 12 },
];
const FLOW = [
  ['ルールを聞く', ['focus', 'talk']],
  ['自分の番を待つ', ['control']],
  ['作戦を考える', ['plan', 'imagine']],
  ['相手と相談する', ['coop', 'empathy']],
  ['勝ち負けを経験する', ['reset', 'confidence']],
  ['次の遊びにつなげる', ['grit', 'talk']],
];
function renderHome() {
  if (!$('#hero-figure').firstChild) $('#hero-figure').innerHTML = tabletop();
  const lead = byId.orchard;
  const list = ['animalupon', 'nanja', 'rhino', 'shinkei', 'mind'].map((id) => byId[id]);
  $('#view-home').innerHTML = `
    <section class="sec" aria-labelledby="h-ways">
      <h2 id="h-ways" class="sr-only">探しかた</h2>
      <div class="ways">
        <div class="way"><h3>家庭で遊ぶ</h3><p>年齢、人数、遊べる時間から探せます。「負けても、また挑戦できる経験を」のような、日常の場面からも選べます。</p><a class="btn" href="#find" data-mode="home">家庭向けに探す</a></div>
        <div class="way"><h3>学校で使う</h3><p>学年、クラスの人数、活動時間から探せます。必要なセット数や、準備から片付けまでの時間の目安も出します。</p><a class="btn" href="#find" data-mode="school">学校向けに探す</a></div>
      </div>
    </section>

    <section class="sec" aria-labelledby="h-ages">
      <div class="sec-head"><h2 id="h-ages" class="feature-title">年齢から選ぶ</h2>
        <p>年齢ごとの遊び方の例です。発達の到達基準ではありません。興味や経験、育ちのペースは一人ひとり異なります。</p></div>
      <div class="ages">
        ${AGES.map((a, i) => `<div class="age"><div class="age-art" role="img" aria-label="${a.num.replace('–', '〜')}歳ごろの遊びの様子を描いたイラスト"><svg viewBox="0 0 160 120" aria-hidden="true">${window.ILLUST.age(i)}</svg></div><p class="num" aria-label="${a.num.replace('–', '〜')}歳ごろ">${a.num}<small>歳ごろ</small></p><h3>${a.title}</h3><ul>${a.items.map((i) => `<li>${i}</li>`).join('')}</ul><a href="#find" data-age="${a.age}">${a.num.replace('–', '〜')}歳向けのゲームを探す</a></div>`).join('')}
      </div>
    </section>

    <section class="feature" id="about" aria-labelledby="h-about">
      <div class="text">
        <h2 id="h-about" class="feature-title">ボードゲームと、点数では測れない力</h2>
        <p>テストの点数のように測りやすい力を「認知能力」と呼ぶのに対して、やり抜く力、人と関わる力、気持ちを立て直す力などを「非認知能力」と呼びます。何を含めるか、どう分けるかは、研究者によって異なります。</p>
        <p>ボードゲームには、順番を待つ、作戦を考える、負けを受け止めるといった、こうした力を使う場面がたくさんあります。遊べば必ず身につくというものではありませんが、楽しく遊ぶなかで、いろいろな力を使う経験ができます。</p>
        <div class="groups4">${PILLARS.map((k) => `<div><b>${meeple(k)}<a href="#pillar-${k}">${GROUPS[k].name}</a></b><span>${GROUPS[k].desc}</span></div>`).join('')}<div><b>${meeple('base')}<a href="#pillar-base">${GROUPS.base.short}</a></b><span>${GROUPS.base.desc}</span></div></div>
        <p class="note-text">5つの柱は、OECD（経済協力開発機構）の「社会情動的スキル」の5つの領域をもとに、この図鑑が家庭・学校向けの言葉に言い換えたものです。<a href="#skills">5つの柱を見る</a></p>
      </div>
      <figure>${iceberg()}<figcaption>イメージ図です。氷山の大きさの比は、実際の能力の割合を表すものではありません。2つの力は別々のものではなく、互いに関係しながら働きます。</figcaption></figure>
    </section>

    <section class="sec" aria-labelledby="h-flow">
      <div class="sec-head"><h2 id="h-flow" class="feature-title">1回のゲームの中で使う力</h2>
        <p>多くのボードゲームは、だいたいこの流れで進みます。すべてのゲームが同じではなく、使う力もゲームによって異なります。</p></div>
      <ol class="flow">${FLOW.map(([t, ks], i) => `<li><span class="flow-art" aria-hidden="true"><svg viewBox="0 0 160 120">${window.ILLUST.flow(i)}</svg></span><b>${t}</b><span>${ks.map((k) => SKILLS[k].name).join('・')}</span></li>`).join('')}</ol>
    </section>

    <section class="sec" aria-labelledby="h-picks">
      <div class="sec-head"><h2 id="h-picks" class="feature-title">はじめての1つに</h2><p>ルールが短く、小さい子とも遊びやすいゲームです。</p></div>
      <div class="picks">
        <article class="lead-game entry-g">
          ${art(lead)}
          <div class="eg-top"><span class="type">${typeLabel(lead)}</span>${favBtn(lead, true)}</div>
          <h3><a href="#game-${lead.id}">${esc(lead.name)}</a></h3>
          <p class="meta">${metaLine(lead)}</p>
          <p>${esc(lead.summary)}</p>
          <p class="note-text">関連する力：${skillText(lead, 3)}</p>
        </article>
        <div>
          <ul class="index">${list.map((g) => `<li>${art(g)}<div><h4><a href="#game-${g.id}">${esc(g.name)}</a></h4><p class="meta">${typeLabel(g)} ／ ${metaLine(g)}</p><p>${esc(g.oneLine)}</p></div></li>`).join('')}</ul>
          <p style="margin-top:var(--s4)"><a href="#zukan">図鑑ですべてのゲームを見る（${GAMES.length}タイトル）</a></p>
        </div>
      </div>
    </section>

    <section class="sec" aria-labelledby="h-adult">
      <div class="adult-head">
        <div class="sec-head"><h2 id="h-adult" class="feature-title">大人の関わり方</h2>
          <p>大人の関わり方しだいで、遊びの経験をさらに豊かにできます。毎回すべてをする必要はありません。いちばん大切なのは、一緒に楽しむことです。</p></div>
        <figure class="adult-art"><svg viewBox="0 0 320 160" role="img" aria-label="大人と子どもが同じテーブルでボードゲームを囲み、大人が「いま待てたね」と声をかけているイラスト">${window.ILLUST.adult()}</svg></figure>
      </div>
      <div class="quotes">
        <div><small>遊ぶ前</small><blockquote class="say">負けても、また次があるよ。</blockquote><p>始める前に、ひとことだけ伝えます。</p></div>
        <div><small>遊んでいるとき</small><blockquote class="say">いま、待てたね。</blockquote><p>基本は見守るだけ。気づいた場面を短く言葉にします。</p></div>
        <div><small>遊んだあと</small><blockquote class="say">どんな場面が楽しかった？</blockquote><p>答えがなくても大丈夫です。</p></div>
      </div>
    </section>

    <section class="sec" aria-labelledby="h-more">
      <div class="sec-head"><h2 id="h-more" class="feature-title">もっと知りたい方へ</h2></div>
      <ul class="more-index">
        <li><a href="#skills"><b>5つの柱</b><span>非認知能力を5つの柱と土台に分けて、それぞれの中身、ゲームの中での場面、研究でわかっていることを紹介。どのゲームで使う機会があるかの対応表。</span></a></li>
        <li><a href="#research"><b>研究・参考資料</b><span>長期追跡研究や、ボードゲームを対象にした研究の内容と限界。ゲーム情報の確認状況。</span></a></li>
      </ul>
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
    skillKeys.forEach((k) => {
      const l = g.skills[k] || 0;
      if (!l) return;
      score += l * 2;
      if (l >= 3 && g.uses[k]) reasons.push({ t: `${SKILLS[k].name}：${g.uses[k]}` });
    });
    scenes.forEach((s) => {
      if (s.prefer?.type && g.type === s.prefer.type) { score += 3; reasons.push({ t: '全員で勝ち負けを分かち合う協力ゲーム' }); }
      if (s.prefer?.noSpeed) { if (g.feat.includes('speed')) score -= 3; else score += 1; if (g.diff === 1) score += 1; }
      if (s.prefer?.easy) { if (g.diff === 1) score += 3; if (g.ruleTime <= 3) { score += 1; reasons.push({ t: `ルール説明の目安が${g.ruleTime}分と短い` }); } }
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
    reasons.push({ t: `大人のサポート：${SUPPORT[g.support]}`, adult: true });
    results.push({ g, score, reasons });
  });
  results.sort((a, b) => b.score - a.score || a.g.age - b.g.age || a.g.time[1] - b.g.time[1]);
  const filtered = skillKeys.length ? results.filter((r) => skillKeys.some((k) => r.g.skills[k])) : results;
  return { list: filtered, fails, skillKeys, unrelated: results.length - filtered.length };
}
const FAIL_TEXT = { age: '対象年齢', players: '人数', time: '時間', noRead: '「文字を読まなくても遊べる」', selfRun: '「子どもだけで進行できる」', shortRule: '「ルール説明が短い」', noSpeed: '「早さを競わない」' };

function selectHTML(id, opts, val, label) {
  return `<label class="field"><span class="hint">${label}</span><select id="${id}">${opts.map(([v, t]) => `<option value="${v}"${String(val) === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
}
function chipsHTML(name, items, selected, cls = '') {
  return items.map(([v, t, color]) => `<label class="chip ${cls}"${color ? ` style="--gc:${color}"` : ''}><input type="checkbox" name="${name}" value="${v}" id="${name}-${v}"${selected.includes(v) ? ' checked' : ''}><span>${t}</span></label>`).join('');
}
const skillItems = Object.entries(SKILLS).map(([k, s]) => [k, s.name, gc(k)]);
const sceneItems = SCENES.map((s) => [s.id, s.label]);
const qrow = (q, sub, controls) => `<div class="qrow"><p class="q">${q}${sub ? `<small>${sub}</small>` : ''}</p><div class="controls">${controls}</div></div>`;

function renderFind() {
  const mode = state.find.mode;
  const f = state.find[mode];
  const ageOpts = [['', '指定なし'], ...Array.from({ length: 10 }, (_, i) => [String(i + 3), `${i + 3}歳`])];
  const homeForm = () => `
    ${qrow('どんな条件で遊びますか？', '省略してもかまいません', `<div class="three">
      ${selectHTML('h-age', ageOpts, f.age, '子どもの年齢')}
      ${selectHTML('h-players', [['', '指定なし'], ['1', '1人'], ['2', '2人'], ['3', '3人'], ['4', '4人'], ['5', '5人'], ['6', '6人'], ['8', '8人']], f.players, '遊ぶ人数')}
      ${selectHTML('h-time', [['', '指定なし'], ['10', '10分'], ['15', '15分'], ['20', '20分'], ['30', '30分'], ['60', '1時間']], f.time, '遊べる時間')}</div>`)}
    ${qrow('どんな遊びの場面を経験したいですか？', 'いくつでも選べます', `<div class="scene-list">${chipsHTML('h-scene', sceneItems, f.scenes)}</div>`)}
    <details class="more"${f.skills.length || f.likes.length || f.exp || f.noRead || f.support ? ' open' : ''}><summary>くわしい条件</summary>
      ${qrow('子どもの興味', '', `<div class="chips">${chipsHTML('h-like', Object.entries(LIKES), f.likes)}</div>`)}
      ${qrow('経験とサポート', '', `<div class="three">
        ${selectHTML('h-exp', [['', '指定なし'], ['first', 'ほとんど遊んだことがない'], ['some', '少し遊んだことがある'], ['used', 'よく遊んでいる']], f.exp, 'ボードゲームの経験')}
        ${selectHTML('h-support', [['', '指定なし'], ['adult', '大人も一緒に遊ぶ'], ['kids', '子どもだけで遊ぶことが多い']], f.support, '大人のサポート')}
        <label class="check" style="align-self:end"><input type="checkbox" id="h-noRead"${f.noRead ? ' checked' : ''}> 文字を読まなくても遊べる</label></div>`)}
      ${qrow('力から選ぶ', '', `<div class="chips">${chipsHTML('h-skill', skillItems, f.skills, 'k')}</div>`)}
    </details>`;
  const schoolForm = () => `
    ${qrow('クラスと時間', '省略してもかまいません', `<div class="four">
      ${selectHTML('s-grade', GRADES, f.grade, '学年')}
      <label class="field"><span class="hint">クラスの人数</span><input type="number" inputmode="numeric" min="2" max="60" id="s-class" value="${esc(f.classSize)}"></label>
      ${selectHTML('s-group', [['', 'ゲームに合わせる'], ['2', '2人'], ['3', '3人'], ['4', '4人'], ['5', '5人'], ['6', '6人']], f.group, '1グループの人数')}
      ${selectHTML('s-minutes', [['', '指定なし'], ['20', '20分'], ['30', '30分'], ['45', '45分（1コマ）'], ['90', '90分（2コマ）']], f.minutes, '活動時間')}</div>`)}
    <details class="more"${f.use || f.selfRun || f.shortRule || f.noSpeed || f.noRead || f.scenes.length || f.skills.length ? ' open' : ''}><summary>くわしい条件</summary>
      ${qrow('活用場面', '', `<div class="three">${selectHTML('s-use', USES, f.use, '場面')}</div>`)}
      ${qrow('進め方と配慮', '', `<div class="chips">
          <label class="chip"><input type="checkbox" id="s-selfRun"${f.selfRun ? ' checked' : ''}><span>子どもだけで進行できる</span></label>
          <label class="chip"><input type="checkbox" id="s-shortRule"${f.shortRule ? ' checked' : ''}><span>ルール説明が短い（5分以内）</span></label>
          <label class="chip"><input type="checkbox" id="s-noSpeed"${f.noSpeed ? ' checked' : ''}><span>早さを競わない</span></label>
          <label class="chip"><input type="checkbox" id="s-noRead"${f.noRead ? ' checked' : ''}><span>文字を読まなくても遊べる</span></label></div>`)}
      ${qrow('経験したい遊びの場面', '', `<div class="scene-list">${chipsHTML('s-scene', sceneItems, f.scenes)}</div>`)}
      ${qrow('力から選ぶ', '', `<div class="chips">${chipsHTML('s-skill', skillItems, f.skills, 'k')}</div>`)}
    </details>`;
  $('#view-find').innerHTML = `
    <div class="sec">
      <div class="page-head"><h1>ゲーム探し</h1><p>いくつかの質問に答えると、条件に合うゲームを、選んだ理由と一緒に紹介します。</p></div>
      <div class="mode-switch" role="tablist" aria-label="探し方">
        <button type="button" role="tab" id="tab-home" aria-selected="${mode === 'home'}" aria-controls="find-form" data-setmode="home">家庭で遊ぶ</button>
        <button type="button" role="tab" id="tab-school" aria-selected="${mode === 'school'}" aria-controls="find-form" data-setmode="school">学校で使う</button>
      </div>
      <form class="concierge" id="find-form" role="tabpanel" aria-labelledby="tab-${mode}">${mode === 'home' ? homeForm() : schoolForm()}
        <div class="form-foot"><button type="button" class="textbtn" id="find-reset">条件をクリア</button></div>
        <div class="summary-bar" aria-live="polite"><span class="cond" id="cond-line"></span><a class="btn primary small" href="#results" id="to-results">結果を見る</a></div>
      </form>
    </div>
    <section class="sec" aria-labelledby="res-title" id="results" tabindex="-1"></section>`;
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
  $('#to-results').addEventListener('click', (e) => { e.preventDefault(); const r = $('#results'); r.scrollIntoView({ block: 'start' }); r.focus({ preventScroll: true }); });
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
    if (f.age) out.push(`${f.age}歳`); if (f.players) out.push(`${f.players}人`); if (f.time) out.push(`${f.time}分以内`); if (f.noRead) out.push('文字なし');
  } else {
    if (f.grade) out.push(GRADES.find((x) => x[0] === f.grade)[1]); if (f.classSize) out.push(`${f.classSize}人`);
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
  $('#cond-line').innerHTML = `<b>${list.length}件</b>　${conds.length ? esc(conds.join('／')) : '条件なし'}`;
  const extra = (g) => {
    if (mode !== 'school') return '';
    const gs = fitGroup(g, f.group ? +f.group : 0); const p = schoolPlan(g, gs);
    const sets = f.classSize ? Math.ceil(+f.classSize / gs) : null;
    return `1卓${gs}人${sets ? `・${sets}セット` : ''}・準備〜片付け約${p.total}分`;
  };
  let advice = '';
  if (list.length < 3) {
    const top = Object.entries(fails).sort((a, b) => b[1] - a[1]).slice(0, 2);
    advice = `<div class="note warn" role="status"><p><b>条件に合うゲームが${list.length ? '少なめです' : 'ありません'}。</b></p>
      ${top.length ? `<p>${top.map(([k, n]) => `${FAIL_TEXT[k]}の条件で${n}タイトルが外れています`).join('、')}。条件を1つゆるめると、候補が増えます。</p>` : ''}
      ${unrelated ? `<p>選んだ場面・力に関係する場面がないゲームが${unrelated}タイトルあり、表示していません。</p>` : ''}</div>`;
  }
  $('#results').innerHTML = `
    <div class="sec-head"><h2 id="res-title">${list.length}件のゲーム</h2><p class="meta">${conds.length ? `条件：${esc(conds.join('／'))}。` : ''}選んだ場面・力・興味との関連が多い順に並べています。</p></div>
    ${advice}
    ${list.length ? `<ul class="results-list">${list.map((r) => resultItem(r.g, r.reasons, extra(r.g))).join('')}</ul>` : ''}`;
}

/* ===== 図鑑（一覧） ===== */
function renderZukan() {
  const z = state.zukan;
  $('#view-zukan').innerHTML = `
    <div class="sec">
      <div class="page-head"><h1>図鑑</h1><p>収録している${GAMES.length}タイトル。どれも、子どもと大人が一緒に遊べるゲームです。</p></div>
      <form class="sec" id="zk-form" role="search" style="gap:var(--s4)">
        <label class="field"><span class="hint">名前・キーワード</span><input type="search" id="zk-q" value="${esc(z.q)}" placeholder="例：協力、トランプ"></label>
        <details class="more zk-filters" id="zk-filters"><summary>条件で絞り込む（年齢・種類・力）</summary>
        <div class="zk-inner">
        <div class="filterbar">
          ${selectHTML('zk-age', [['', '指定なし'], ...Array.from({ length: 10 }, (_, i) => [String(i + 3), `${i + 3}歳`])], z.age, '子どもの年齢')}
          ${selectHTML('zk-type', [['', 'すべて'], ['協力', '協力ゲーム'], ['対戦', '対戦ゲーム']], z.type, '種類')}
          ${selectHTML('zk-sort', [['age', '対象年齢の低い順'], ['time', '短い順'], ['name', '名前順']], z.sort, '並べ方')}
        </div>
        <fieldset class="field"><legend class="hint">使う機会がある力</legend><div class="chips">${chipsHTML('zk-skill', skillItems, z.skills, 'k')}</div></fieldset>
        <div class="btn-row" style="justify-content:space-between"><label class="check"><input type="checkbox" id="zk-fav"${z.fav ? ' checked' : ''}> お気に入りだけ表示</label><button type="button" class="textbtn" id="zk-reset">条件をクリア</button></div>
        </div></details>
      </form>
    </div>
    <div id="zk-list" aria-live="polite"></div>`;
  const read = () => { Object.assign(z, { q: $('#zk-q').value.trim(), age: $('#zk-age').value, type: $('#zk-type').value, sort: $('#zk-sort').value, fav: $('#zk-fav').checked, skills: $$('input[name="zk-skill"]:checked').map((b) => b.value) }); save(); renderZukanList(); };
  const form = $('#zk-form');
  // PCでは最初から開く。スマホでは、条件を選んでいるときだけ開く
  const fd = $('#zk-filters');
  if (window.innerWidth > 560 || z.age || z.type || z.skills.length || z.fav || z.sort !== 'age') fd.open = true;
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
  $('#zk-list').innerHTML = `<h2 class="sr-only">ゲームの一覧</h2><p class="meta" style="margin-bottom:var(--s5)">${list.length}タイトル</p>` + (list.length ? `<div class="gallery">${list.map(entry).join('')}</div>`
    : `<div class="empty"><p>条件に合うゲームがありません。</p><p class="note-text">${z.fav ? 'お気に入りは、各ゲームの右上のハートで追加できます。' : '条件を少しゆるめてみてください。'}</p><button type="button" class="btn" data-zk-reset>条件をクリア</button></div>`);
}

/* ===== 5つの柱 ===== */
const subSkills = (gk) => Object.keys(SKILLS).filter((k) => SKILLS[k].group === gk);
function pillarCard(gk) {
  const gr = GROUPS[gk];
  return `<a class="pcard" href="#pillar-${gk}" style="--gc:${gr.color}">
    <span class="pnum">${gk === 'base' ? '土台' : '柱' + gr.num}</span>
    <b>${meeple(gk)}${gk === 'base' ? gr.short : gr.name}</b>
    <span class="pkid">${gr.kid}</span>
    <ul>${gr.subs.map((x) => `<li>${x.skill ? SKILLS[x.skill].name : x.name}</li>`).join('')}</ul>
    <span class="pmore">くわしく見る</span></a>`;
}
function renderSkills() {
  const groups = Object.keys(GROUPS);
  const cols = groups.flatMap((gk) => subSkills(gk));
  const first = new Set(groups.map((gk) => cols.find((k) => SKILLS[k].group === gk)));
  const games = [...GAMES].sort((a, b) => a.age - b.age || a.name.localeCompare(b.name, 'ja'));
  const pick = state.skillPick || 'control';
  $('#view-skills').innerHTML = `
    <div class="sec">
      <div class="page-head"><h1>5つの柱</h1></div>
      <div class="pillars-intro">
        <p class="lead">非認知能力は、目標に向かう力、気持ちと付き合う力、人と協力する力などをまとめて指す言葉です。この図鑑では、国際的な調査で使われている分け方をもとに、<b>5つの柱</b>と、それを支える<b>土台</b>に整理しました。</p>
        <p class="note"><b>この分け方の根拠：</b>5つの柱は、OECD（経済協力開発機構）が10歳・15歳を対象に行っている「社会情動的スキル調査」の5つの領域と、その中の15のスキルに対応しています。この領域は、性格心理学で最も検証されている「性格の5因子（ビッグファイブ）」が元になっています。名前と説明は、この図鑑が家庭・学校向けに言い換えたもので、公式の訳ではありません。</p>
      </div>
    </div>

    <section class="sec" aria-labelledby="h-temple">
      <h2 id="h-temple" class="sr-only">5つの柱と土台の全体図</h2>
      <div class="temple">
        <div class="roof"><b>非認知能力</b><span>（社会情動的スキル）</span></div>
        <div class="pcols">${PILLARS.map(pillarCard).join('')}</div>
        <a class="pbase" href="#pillar-base" style="--gc:${GROUPS.base.color}"><span class="pnum">土台</span><b>${meeple('base')}${GROUPS.base.name.replace('土台：', '')}（実行機能）</b><span class="pkid">${GROUPS.base.subs.map((x) => x.skill ? SKILLS[x.skill].name : x.name).join('・')}</span><span class="pmore">くわしく見る</span></a>
      </div>
      <div class="cross note">
        <p><b>柱をまたぐ力：</b>「自信（自分にもできると感じる力）」や「自分の考え方をふり返る力」は、1本の柱には収まらず、いくつもの柱にまたがって働く力とされています。この図鑑では、自信を「気持ちと付き合う力」の中で紹介しています。</p>
      </div>
    </section>

    <section class="sec" aria-labelledby="h-howto">
      <div class="sec-head"><h2 id="h-howto" class="feature-title">柱のページで紹介していること</h2>
        <p>それぞれの柱を3つほどの力に分け、次のことを紹介しています。</p></div>
      <ul class="howto">
        <li><b>どんな力？</b><span>研究での位置づけと、子どもに伝えるときの言い方。</span></li>
        <li><b>ゲームで見える場面</b><span>ボードゲームの中で、その力を使っている様子の例。</span></li>
        <li><b>大人の声かけ</b><span>遊びの中で、大人ができること。</span></li>
        <li><b>研究でわかっていること</b><span>根拠になる研究と、その限界。</span></li>
      </ul>
      <p class="note-text">ゲームごとに「力を使う機会」を評価しているのは、各柱の中の一部の力です（下の対応表の10の力）。ほかの力は、紹介のみで、まだゲームとの対応を評価していません。</p>
    </section>

    <section class="sec" aria-labelledby="h-matrix">
      <div class="sec-head"><h2 id="h-matrix" class="feature-title">どのゲームで、どの力を使う機会がある？</h2>
        <p>各柱の中で、ゲームごとに評価している10の力です。「力を使う機会」の目安で、教育効果や、子どもの力の伸びを測ったものではありません。</p></div>
      <dl class="criteria" id="skills-criteria">
        ${[5, 4, 3, 2, 1].map((n) => `<dt>${lv(n, 'control', 'mid')}</dt><dd><b>${LEVEL_SHORT[n]}</b>　${LEVEL[n]}</dd>`).join('')}
        <dt class="muted">空欄</dt><dd>はっきりした場面を特定できない</dd>
      </dl>
      <div class="only-wide">
        <p class="mlegend" style="margin-bottom:var(--s3)">塗ったマスが多いほど、その力を使う機会が多いゲームです。表は横にスクロールできます。</p>
        <div class="matrix-wrap" tabindex="0" role="region" aria-label="ゲームと力の対応表">
          <table class="matrix">
            <caption class="sr-only">行がゲーム、列が力。5段階で、塗ったマスが多いほど力を使う機会が多いことを表します。</caption>
            <thead>
              <tr class="gband"><th></th>${cols.map((k) => `<th class="${first.has(k) ? 'gstart' : ''}" style="--gc:${gc(k)}"${first.has(k) ? ` title="${GROUPS[SKILLS[k].group].name}"` : ''}></th>`).join('')}</tr>
              <tr class="sk"><th style="writing-mode:horizontal-tb;text-align:left;vertical-align:bottom;font-size:12.5px;color:var(--ink-2);font-weight:400">ゲーム（対象年齢）</th>${cols.map((k) => `<th class="${first.has(k) ? 'gstart' : ''}" scope="col"><a href="#skill-${k}" title="${SKILLS[k].name}">${SKILLS[k].short}</a></th>`).join('')}</tr>
            </thead>
            <tbody>${games.map((g) => `<tr><th scope="row"><a href="#game-${g.id}">${esc(g.name)}</a><small>${g.age}歳〜</small></th>
              ${cols.map((k) => { const w = g.skills[k] || 0; return `<td class="${first.has(k) ? 'gstart' : ''}" ${w ? `title="${esc(g.name)} × ${SKILLS[k].name}：${LEVEL_SHORT[w]}。${esc(g.uses[k] || '')}"` : ''}>${w ? lv(w, k, 'tiny') : ''}</td>`; }).join('')}</tr>`).join('')}</tbody>
          </table>
        </div>
      </div>
      <div class="only-narrow" style="gap:var(--s3)">
        <label class="field"><span>力を1つ選ぶと、使う機会があるゲームが表示されます</span><select id="skill-pick">${Object.entries(SKILLS).map(([k, s]) => `<option value="${k}"${k === pick ? ' selected' : ''}>${s.name}</option>`).join('')}</select></label>
        <ul class="picker-list" id="pick-list"></ul>
      </div>
    </section>`;
  const sel = $('#skill-pick');
  const fill = () => {
    const k = sel.value; state.skillPick = k;
    const gs = GAMES.filter((g) => g.skills[k]).sort((a, b) => b.skills[k] - a.skills[k] || a.age - b.age);
    $('#pick-list').innerHTML = gs.map((g) => `<li><a href="#game-${g.id}"><b>${lv(g.skills[k], k)}${esc(g.name)}</b><span>${g.age}歳〜 ／ ${esc(g.uses[k] || '')}</span></a></li>`).join('');
  };
  sel.addEventListener('change', fill); fill();
}


/* ===== 柱のページ ===== */
function renderPillar(gk) {
  const gr = GROUPS[gk] || GROUPS.goal; if (!GROUPS[gk]) gk = 'goal';
  const order = [...PILLARS, 'base'];
  const i = order.indexOf(gk);
  const prev = order[i - 1], next = order[i + 1];
  const label = gk === 'base' ? '土台' : `柱${gr.num}`;
  const ks = subSkills(gk);
  const top = GAMES.map((g) => [g, ks.reduce((t, k) => t + (g.skills[k] || 0), 0)]).filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1] || a[0].age - b[0].age).slice(0, 6).map(([g]) => g);
  const sub = (x, j) => {
    if (x.skill) {
      const k = x.skill, sk = SKILLS[k];
      const gs = GAMES.filter((g) => (g.skills[k] || 0) >= 3).sort((a, b) => b.skills[k] - a.skills[k] || a.age - b.age);
      return `<article class="skill" id="skill-${k}">
        <div class="name"><p class="en">${x.en}</p><h3>${sk.name}</h3><p>${sk.desc}</p><p class="tag rated">ゲームごとに評価している力</p></div>
        <dl>
          <dt>日常では</dt><dd>${sk.daily}</dd>
          <dt>ゲームで見える場面</dt><dd>${sk.scene}</dd>
          <dt>見られる姿の例</dt><dd><span class="steps">${STEPS[k].map((t) => `<span>${t}</span>`).join('')}</span></dd>
          <dt>大人の声かけ</dt><dd>${sk.adult}</dd>
          <dt>使う機会があるゲーム</dt><dd>${gs.map((g) => `<a href="#game-${g.id}">${esc(g.name)}</a>`).join('、')}</dd>
        </dl>
        ${x.cross ? '<p class="note-text cross-note">OECDでは、1つの柱に収まらず、いくつもの柱にまたがって働く「柱をまたぐ力」として扱われています。</p>' : ''}</article>`;
    }
    return `<article class="skill" id="sub-${gk}-${j}">
      <div class="name"><p class="en">${x.en}</p><h3>${x.name}</h3><p>${x.desc}</p><p class="tag">紹介のみ（ゲームとの対応は未評価）</p></div>
      <dl>
        <dt>子どもに伝えるなら</dt><dd>「${x.kid}」</dd>
        <dt>ゲームで見える場面</dt><dd>${x.look}</dd>
        <dt>大人の声かけ</dt><dd>${x.say}</dd>
      </dl></article>`;
  };
  $('#view-pillar').innerHTML = `
    <div class="sec">
      <p class="crumb"><a href="#skills">5つの柱</a><span aria-hidden="true">／</span>${label}</p>
      <div class="chapter-head pillar-head" style="--gc:${gr.color}">
        <div class="ch-text">
          <p class="pnum">${label}</p>
          <h1>${meeple(gk)}${gk === 'base' ? gr.short : gr.name}</h1>
          <p class="pkid">「${gr.kid}」</p>
          <p class="ch-intro">${gr.intro}</p>
          <dl class="pos"><dt>研究での位置づけ</dt><dd>${gr.oecd}${gr.big5 ? `<br><small>性格の5因子では「${gr.big5}」にあたる領域</small>` : '<br><small>OECDの5つの領域には含まれない、発達研究の考え方</small>'}</dd></dl>
        </div>
        <figure class="ch-art">${groupArt(gk)}</figure>
      </div>
    </div>

    <section class="chapter sec" style="--gc:${gr.color}" aria-labelledby="h-subs">
      <div class="sec-head"><h2 id="h-subs" class="feature-title">この${gk === 'base' ? '土台' : '柱'}の中身</h2>
        <p>${gr.subs.length}つの力に分けて紹介します。名前の上の英語は、研究で使われている呼び名です。</p></div>
      <div>${gr.subs.map(sub).join('')}</div>
      <p class="note-text">「見られる姿の例」は、順番に進むものでも、年齢ごとの到達基準でもありません。場面や日によって行ったり来たりします。</p>
    </section>

    <section class="sec" aria-labelledby="h-evidence">
      <div class="sec-head"><h2 id="h-evidence" class="feature-title">研究でわかっていること</h2></div>
      <div class="evidence">
        <p>${gr.research}</p>
        <p class="note"><b>限界：</b>${gr.caution}</p>
        <p class="note-text">研究の詳しい内容は<a href="#research">研究・参考資料</a>にまとめています。</p>
      </div>
    </section>

    ${top.length ? `<section class="sec" aria-labelledby="h-pgames">
      <div class="sec-head"><h2 id="h-pgames" class="feature-title">この${gk === 'base' ? '土台' : '柱'}の力を使う機会が多いゲーム</h2>
        <p>ゲームごとに評価している力（${ks.map((k) => SKILLS[k].name).join('・')}）の合計が大きい順です。</p></div>
      <ul class="index pgames">${top.map((g) => `<li>${art(g)}<div><h3 class="h4"><a href="#game-${g.id}">${esc(g.name)}</a></h3><p class="meta">${typeLabel(g)} ／ ${metaLine(g)}</p>
        <dl class="skillbars">${ks.filter((k) => g.skills[k]).map((k) => `<dt>${SKILLS[k].name}</dt><dd>${lv(g.skills[k], k)}</dd>`).join('')}</dl></div></li>`).join('')}</ul>
    </section>` : ''}

    <nav class="sec pnav" aria-label="ほかの柱">
      ${prev ? `<a href="#pillar-${prev}" class="prev"><small>前へ</small>${prev === 'base' ? GROUPS[prev].short : GROUPS[prev].name}</a>` : '<span></span>'}
      <a href="#skills" class="up">5つの柱の全体図へ</a>
      ${next ? `<a href="#pillar-${next}" class="next"><small>次へ</small>${next === 'base' ? GROUPS[next].short : GROUPS[next].name}</a>` : '<span></span>'}
    </nav>`;
}

/* ===== 研究・参考資料 ===== */
const PERRY = [
  { label: '高校を卒業した', p: 77, n: 60 },
  { label: '40歳で年収2万ドル以上', p: 60, n: 40 },
  { label: '40歳までに5回以上逮捕された', p: 36, n: 55 },
];
function perryChart() {
  const C1 = 'var(--brand)', C2 = 'var(--bar-other)';
  return `<figure class="chart">
    <h4>40歳時点の比較（各グループの中で当てはまった人の割合）</h4>
    <div class="hbars">${PERRY.map((r) => `<div class="hb-row"><div class="hb-label">${r.label}</div>
      <div class="hb"><span class="who">受けた</span><span class="bar"><i style="--c:${C1};width:${r.p}%"></i><b>${r.p}%</b></span></div>
      <div class="hb"><span class="who">受けなかった</span><span class="bar"><i class="hatch" style="--c:${C2};width:${r.n}%"></i><b>${r.n}%</b></span></div></div>`).join('')}</div>
    <p class="base">棒の長さは0%を起点にしています。「受けた」は幼児教育を受けたグループ（58人）、「受けなかった」は受けなかったグループ（65人）。</p>
    <details class="datatable"><summary>数値を表で見る</summary><table><thead><tr><th>項目</th><th>受けた</th><th>受けなかった</th></tr></thead>
      <tbody>${PERRY.map((r) => `<tr><td>${r.label}</td><td>${r.p}%</td><td>${r.n}%</td></tr>`).join('')}</tbody></table></details>
    <figcaption>出典：HighScope Perry Preschool Study（40歳時点の追跡、Schweinhart ほか 2005）。幼児教育プログラム全体の結果で、ボードゲームの効果ではありません。</figcaption>
  </figure>`;
}
function studyHTML(s, figure) {
  return `<article class="study" id="study-${s.id}">
    <p class="kind">${s.board ? 'ボードゲームを対象にした研究' : '幼児教育・発達の研究'} ／ ${esc(s.kind)}</p>
    <h3>${esc(s.title)}</h3>
    <dl>
      <dt>書誌情報</dt><dd>${esc(s.cite)}</dd>
      <dt>対象</dt><dd>${esc(s.who)}</dd>
      <dt>方法</dt><dd>${esc(s.what)}</dd>
      <dt>確認された結果</dt><dd>${esc(s.result)}</dd>
    </dl>
    <p class="note warn"><b>研究の限界・読むときの注意：</b>${esc(s.limit)}</p>
    ${figure || ''}
  </article>`;
}
function renderResearch() {
  const status = { official: 0, retail: 0, traditional: 0 };
  GAMES.forEach((g) => { status[g.src.status]++; });
  $('#view-research').innerHTML = `
    <div class="sec">
      <div class="page-head"><h1>研究・参考資料</h1><p>この図鑑の説明の背景にある研究と、その読み方の注意点です。研究の結果は、特定のボードゲームの効果を保証するものではありません。</p></div>
      <dl class="glossary">
        <dt>相関</dt><dd>2つのことが一緒に見られる関係。どちらが原因かはわかりません。</dd>
        <dt>因果</dt><dd>一方を変えるともう一方が変わる関係。比較実験などで確かめます。</dd>
        <dt>実行機能</dt><dd>注意を切り替える、衝動をおさえる、情報を覚えておくといった働き。非認知能力全般とは同じではありません。</dd>
        <dt>力を使う機会</dt><dd>この図鑑の5段階のメーターは、ゲームの中の行動から整理したもので、研究で測定した値ではありません。</dd>
      </dl>
    </div>
    <section class="sec" aria-labelledby="h-long">
      <div class="sec-head rule-top"><h2 id="h-long" class="feature-title">幼児期の経験と、その後の暮らし</h2><p>非認知能力が注目されるきっかけになった研究です。どちらもボードゲームを対象にした研究ではありません。</p></div>
      ${studyHTML(STUDIES[0], perryChart())}
      ${studyHTML(STUDIES[1])}
      <div class="study"><h3>「ヘックマン曲線」について</h3>
        <p>経済学者ヘックマンは、教育への投資が社会にもたらす見返りを年齢ごとに比べ、幼い時期の投資ほど見返りが大きいとするモデルを示しました。これは社会全体での投資の効率についての考え方で、「幼いころを過ぎると力が伸びない」という意味ではありません。小学生になってからの経験も、大人になってからの経験も、それぞれに大切です。誤解を避けるため、曲線のグラフは掲載していません。</p></div>
    </section>
    <section class="sec" aria-labelledby="h-board">
      <div class="sec-head rule-top"><h2 id="h-board" class="feature-title">ボードゲームを対象にした研究</h2><p>ボードゲームを遊ぶ活動と、実行機能などとの関係を調べた研究です。</p></div>
      ${STUDIES.filter((s) => s.board).map((s) => studyHTML(s)).join('')}
    </section>
    <section class="sec" aria-labelledby="h-pending">
      <div class="sec-head rule-top"><h2 id="h-pending" class="feature-title">確認できていないこと</h2></div>
      <ul class="pending">${PENDING.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
    </section>
    <section class="sec" aria-labelledby="h-verify">
      <div class="sec-head rule-top"><h2 id="h-verify" class="feature-title">ゲーム情報の確認状況</h2>
        <p>確認日：${CHECKED_ON}。メーカー公式で確認 ${status.official}件、販売元・販売店の掲載で確認 ${status.retail}件、伝統的な遊び ${status.traditional}件。</p></div>
      <div class="verify-wrap" tabindex="0" role="region" aria-label="ゲーム情報の確認状況">
        <table class="verify"><thead><tr><th>ゲーム</th><th>年齢・人数・時間</th><th>確認状況</th><th>メモ</th></tr></thead>
        <tbody>${GAMES.map((g) => `<tr><td><a href="#game-${g.id}">${esc(g.name)}</a></td><td class="meta" style="white-space:nowrap">${metaLine(g)}</td><td>${SRC_LABEL[g.src.status]}</td><td>${esc(g.src.note)}</td></tr>`).join('')}</tbody></table>
      </div>
    </section>`;
}

/* ===== ゲーム詳細（特集記事） ===== */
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
  const related = GAMES.filter((o) => o.id !== g.id && (o.skills[topKey] || 0) >= 3).sort((a, b) => b.skills[topKey] - a.skills[topKey] || a.age - b.age).slice(0, 4);
  const toc = [['d-what', 'どんな遊び'], ['d-scenes', '遊びの中で使う力'], ['d-adult', '大人の関わり方'], ['d-arrange', '合わせる工夫'], ['d-care', '苦手への配慮'], ['d-school', '学校での活用'], ['d-reflect', '振り返りの質問'], ['d-src', '出典'], ['d-log', '足あとを残す']];
  const tocList = toc.map(([a, t]) => `<li><a href="#${a}" data-jump>${t}</a></li>`).join('');
  v.innerHTML = `<article class="sec" style="gap:var(--s7)">
    <div class="article-head">
      <div class="titles">
        <a href="#zukan" class="meta">図鑑に戻る</a>
        <p class="kicker">${typeLabel(g)} ／ ${esc(g.sub)}</p>
        <div style="display:flex;gap:var(--s3);align-items:flex-start;justify-content:space-between"><h1>${esc(g.name)}</h1>${favBtn(g, true)}</div>
        <p class="lead">${esc(g.oneLine)}</p>
        <dl class="facts">
          <div><dt>対象年齢</dt><dd>${g.age}<small>歳〜</small></dd></div>
          <div><dt>人数</dt><dd>${players(g).replace('人', '<small>人</small>')}</dd></div>
          <div><dt>時間</dt><dd>${range(g.time, '')}<small>分</small></dd></div>
        </dl>
      </div>
      <figure class="figure">${art(g, 'wide')}</figure>
    </div>

    <div class="article">
      <nav class="toc" aria-label="このページの目次"><ol>${tocList}</ol></nav>
      <div class="prose">
        <details class="toc-mobile"><summary>このページの目次</summary><ol>${tocList}</ol></details>

        <section class="a-sec" id="d-what"><h2>どんな遊び？</h2>
          <p>${esc(g.summary)}</p>
          <dl class="basic">
            <dt>ゲームの種類</dt><dd>${typeLabel(g)}</dd>
            <dt>難しさ</dt><dd>${DIFF[g.diff]}</dd>
            <dt>ルール説明</dt><dd>約${g.ruleTime}分（目安）</dd>
            <dt>読む必要</dt><dd>${g.read === 'なし' ? '文字・数字を読まなくても遊べる' : g.read === '数字' ? '数字を読む' : '文字を読む'}</dd>
            <dt>大人のサポート</dt><dd>${SUPPORT[g.support]}</dd>
            <dt>部品</dt><dd>${PARTS[g.parts]}</dd>
          </dl>
          ${g.safety ? `<p class="note warn"><b>安全上の注意：</b>${esc(g.safety)}</p>` : ''}
        </section>

        <section class="a-sec" id="d-scenes"><h2>遊びの中で使う力</h2>
          <h3 class="radar-title">5つの柱で見ると</h3>
          ${radarBlock(g)}
          <h3 class="radar-title">場面ごとに見ると</h3>
          <ul class="uses">${uses.map(([k, n]) => `<li style="--gc:${gc(k)}"><b>${SKILLS[k].name}<a class="pill-link" href="#pillar-${SKILLS[k].group}">${SKILLS[k].group === 'base' ? '土台' : GROUPS[SKILLS[k].group].name}</a></b><span>${esc(g.uses[k] || '')}</span><span class="lvl">${lv(n, k, 'big')}<span class="lvword">${LEVEL_SHORT[n]}</span></span></li>`).join('')}</ul>
          <p class="note-text">メーターは「力を使う機会」の5段階の目安です（<a href="#skills-criteria">基準</a>）。教育効果や、子どもの力を測ったものではありません。</p>
        </section>

        <section class="a-sec" id="d-adult"><h2>大人の関わり方</h2>
          <div class="say-list">${['遊ぶ前', '遊んでいるとき', '遊んだあと'].map((l, i) => `<div><small>${l}</small><blockquote class="say">${esc(g.talk[i])}</blockquote></div>`).join('')}</div>
          <p><b>見守るだけでよい場面</b>　${esc(g.watchOnly)}</p>
          <p class="note"><b>気をつけたいこと：</b>${esc(g.watch)}</p>
        </section>

        <section class="a-sec" id="d-arrange"><h2>年齢や興味に合わせる工夫</h2>
          <div class="labelled"><b>公式ルール</b><p>まずは説明書どおりに遊ぶのが基本です。ルールの詳細は、製品に付属の説明書を確認してください。</p></div>
          <div class="labelled"><b>この図鑑が提案するアレンジ（公式ルールではありません）</b><p>${esc(g.arrange)}</p></div>
          <p class="note-text">ほかにも、練習ラウンドを入れる、大人と子どものペアで参加する、時間を区切るなどの工夫ができます。</p>
        </section>

        <section class="a-sec" id="d-care"><h2>苦手なことへの配慮</h2>
          <ul class="care">${careFor(g).map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ul>
          <p class="note-text">得意・不得意は一人ひとり異なります。ここでの工夫は一例で、診断や特性を決めつけるものではありません。</p>
        </section>

        <section class="a-sec" id="d-school"><h2>学校での活用</h2>
          <p>1卓${g.school.group}人の場合、30人のクラスなら${sets30}セットが必要です。</p>
          <table class="timetable"><caption class="sr-only">活動時間の目安</caption><tbody>
            <tr><th scope="row">準備（配布・卓分け）</th><td>${p.prep}分</td></tr>
            <tr><th scope="row">ルール説明</th><td>${p.rule}分</td></tr>
            <tr><th scope="row">プレイ</th><td>${p.play}分</td></tr>
            <tr><th scope="row">振り返り</th><td>${p.reflect}分</td></tr>
            <tr><th scope="row">片付け</th><td>${p.clean}分</td></tr>
            <tr class="total"><th scope="row">合計</th><td>${p.total}分</td></tr>
          </tbody></table>
          <p class="fit ${p.total <= 45 ? 'ok' : 'ng'}">${p.total <= 45 ? '45分の活動枠に収まる目安です。' : `45分には収まりにくい目安です（${p.total}分）。2コマ使う、ルール説明を前の時間にすませるなどの工夫が必要です。`}</p>
          <p><b>先生の役割</b>　${g.school.selfRun ? 'ルール説明のあとは各卓を回って見守り、困っている卓を手伝います。慣れれば子どもだけで進められます。' : '最初は先生や大人が卓に入り、進め方を一緒に確認しながら遊ぶのがおすすめです。'}</p>
          <p class="note-text">時間はこの図鑑の目安です。初めて遊ぶときは、説明とプレイに時間がかかりやすくなります。</p>
        </section>

        <section class="a-sec" id="d-reflect"><h2>振り返りの質問</h2>
          <p class="note-text">毎回すべてを聞く必要はありません。自然な会話のきっかけとして使ってください。</p>
          <ul class="qs">${['どんな場面が楽しかった？', 'どんなことを考えていた？', 'うまくいったと感じたことは？', '次はどうしてみたい？', ...g.reflect].map((q) => `<li>${esc(q)}</li>`).join('')}</ul>
        </section>

        <section class="a-sec" id="d-src"><h2>出典・参考情報</h2>
          <dl class="basic">
            <dt>人数・年齢・時間</dt><dd>${SRC_LABEL[g.src.status]}。${esc(g.src.note)}</dd>
            <dt>確認日</dt><dd>${CHECKED_ON}</dd>
            <dt>独自の目安</dt><dd>ルール説明時間、難しさ、大人のサポート、学校での卓の人数、「力を使う機会」の5段階</dd>
          </dl>
          <p class="note-text">購入前に、メーカー公式サイトや製品のパッケージで最新の表記を確認してください。<a href="#research">確認状況の一覧</a></p>
        </section>

        <section class="a-sec" id="d-log"><h2>遊びの足あとを残す</h2>${logFormHTML(g)}</section>
      </div>
    </div>

    ${related.length ? `<section class="related" aria-labelledby="h-related"><div class="sec-head rule-top"><h2 id="h-related" class="feature-title">${SKILLS[topKey].name}を使う機会があるほかのゲーム</h2></div><div class="gallery">${related.map(entry).join('')}</div></section>` : ''}
  </article>`;
  bindLogForm(g);
}

/* ===== 遊びの足あと ===== */
function childOptions(val) {
  return [['', '指定しない'], ...state.children.map((c) => [c, c])].map(([v, t]) => `<option value="${esc(v)}"${val === v ? ' selected' : ''}>${esc(t)}</option>`).join('');
}
function logFormHTML(g, e0) {
  const e = e0 || { date: today(), skills: [], memo: '', words: '', next: '', child: state.logView.child || '' };
  const pre = e0 ? `e-${e0.id}` : 'lf';
  return `<form class="logform" data-logform="${e0 ? e0.id : ''}" data-game="${g.id}">
    ${e0 ? '' : '<p class="note-text">遊んでいて気づいた、その子らしい姿を残せます。力を測るためのものではありません。</p>'}
    <div class="row3">
      <label class="field"><span>日付</span><input type="date" id="${pre}-date" value="${esc(e.date)}" required></label>
      <label class="field"><span>だれと遊んだ？ <span class="hint">任意</span></span><select id="${pre}-child">${childOptions(e.child)}</select></label>
      <label class="field"><span>ニックネームを追加 <span class="hint">任意</span></span><input type="text" id="${pre}-newchild" maxlength="20" placeholder="例：はるくん" autocomplete="off"></label>
    </div>
    <label class="field"><span>気づいた場面・子どもの様子</span><textarea id="${pre}-memo" placeholder="例：タワーが崩れたあと、自分から「もう1回」と言っていた">${esc(e.memo)}</textarea></label>
    <label class="field"><span>印象に残った言葉 <span class="hint">任意</span></span><input type="text" id="${pre}-words" value="${esc(e.words)}" placeholder="例：「カレーくらい好き」"></label>
    <fieldset class="field"><legend>関連しそうな力 <span class="hint">任意・いくつでも</span></legend>
      <div class="chips">${Object.keys(g.skills).map((k) => `<label class="chip k" style="--gc:${gc(k)}"><input type="checkbox" name="${pre}-skill" value="${k}"${e.skills.includes(k) ? ' checked' : ''}><span>${SKILLS[k].name}</span></label>`).join('')}</div></fieldset>
    <label class="field"><span>次に試したい遊び <span class="hint">任意</span></span><input type="text" id="${pre}-next" value="${esc(e.next)}" placeholder="例：協力ゲームもやってみたい"></label>
    <div class="btn-row"><button type="submit" class="btn primary">${e0 ? '変更を保存' : '足あとを残す'}</button>${e0 ? '<button type="button" class="textbtn" data-cancel-edit>やめる</button>' : ''}</div>
    <p class="saved-msg" aria-live="polite"></p>
    ${storageOK ? '' : '<p class="note warn">このブラウザでは保存できない設定になっています。プライベートモードなどでは記録が残りません。</p>'}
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
    const msg = $('.saved-msg', form);
    if (!d.memo && !d.words && !d.skills.length) { msg.style.color = 'var(--warn)'; msg.textContent = '気づいた場面か、印象に残った言葉を入れてください。'; return; }
    state.logs.push(Object.assign({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), game: g.id }, d));
    save();
    form.outerHTML = logFormHTML(g);
    bindLogForm(g);
    $('form[data-logform=""] .saved-msg').innerHTML = '足あとを残しました。<a href="#log">遊びの足あとを見る</a>';
  });
}
function csvOf(logs) {
  const q = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`;
  const head = ['日付', 'ニックネーム', 'ゲーム', '気づいた場面', '印象に残った言葉', '関連しそうな力', '次に試したい遊び'];
  return [head.map(q).join(','), ...logs.map((l) => [l.date, l.child, byId[l.game]?.name || l.game, l.memo, l.words, (l.skills || []).map((k) => SKILLS[k]?.name || k).join(' / '), l.next].map(q).join(','))].join('\n');
}
const WD = ['日', '月', '火', '水', '木', '金', '土'];
function renderLog() {
  const lvw = state.logView;
  const all = [...state.logs].sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id));
  const logs = all.filter((l) => !lvw.child || l.child === lvw.child);
  const gamesPlayed = new Set(logs.map((l) => l.game));
  const counts = {}; logs.forEach((l) => (l.skills || []).forEach((k) => { counts[k] = (counts[k] || 0) + 1; }));
  const dayHTML = (l) => {
    const g = byId[l.game]; const d = new Date(l.date + 'T00:00:00'); const ok = !isNaN(d);
    return `<article class="day" id="entry-${l.id}">
      <p class="d">${ok ? `<b>${d.getDate()}</b><span>${d.getMonth() + 1}月・${WD[d.getDay()]}</span>` : esc(l.date)}</p>
      <div class="bd">
        <h3><a href="#game-${l.game}">${esc(g ? g.name : l.game)}</a>${l.child ? `<small>${esc(l.child)}と</small>` : ''}</h3>
        ${l.memo ? `<p class="memo">${esc(l.memo)}</p>` : ''}
        ${l.words ? `<p class="words">${esc(l.words)}</p>` : ''}
        ${l.skills?.length ? `<p class="sub">関連しそうな力：${l.skills.filter((k) => SKILLS[k]).map((k) => SKILLS[k].name).join('・')}</p>` : ''}
        ${l.next ? `<p class="sub">次に試したい：${esc(l.next)}</p>` : ''}
        <div class="ops"><button type="button" class="textbtn" data-edit="${l.id}">編集</button><button type="button" class="textbtn danger" data-del="${l.id}">削除</button></div>
        <div data-editslot="${l.id}"></div>
      </div></article>`;
  };
  let body = '';
  if (!logs.length) {
    body = `<div class="empty">${all.length ? '' : `<svg class="empty-art" viewBox="0 0 200 140" role="img" aria-label="ノートとペンを持ったコマのイラスト">${window.ILLUST.notebook()}</svg>`}<p>${all.length ? 'この条件の足あとはありません。' : 'まだ足あとはありません。'}</p>
      <p class="note-text">ゲームのページの「遊びの足あとを残す」から、気づいた場面や印象に残った言葉を残せます。</p><a class="btn" href="#zukan">図鑑からゲームを選ぶ</a></div>`;
  } else if (lvw.by === 'game') {
    const by = {}; logs.forEach((l) => { (by[l.game] = by[l.game] || []).push(l); });
    body = `<div class="diary">${Object.entries(by).sort((a, b) => b[1].length - a[1].length).map(([gid, ls]) => `<section class="month"><h2>${esc(byId[gid]?.name || gid)}<span class="meta">　${ls.length}回</span></h2>${ls.map(dayHTML).join('')}</section>`).join('')}</div>`;
  } else {
    const by = {}; logs.forEach((l) => { const m = l.date.slice(0, 7); (by[m] = by[m] || []).push(l); });
    body = `<div class="diary">${Object.entries(by).map(([m, ls]) => `<section class="month"><h2>${m.slice(0, 4)}年${+m.slice(5, 7)}月</h2>${ls.map(dayHTML).join('')}</section>`).join('')}</div>`;
  }
  $('#view-log').innerHTML = `
    <div class="sec">
      <div class="diary-head"><h1>遊びの足あと</h1><p class="muted">遊びの中で見つけた、その子らしい姿の記録です。力を測ったり、比べたりするためのものではありません。</p>
        <p class="count">これまでに${logs.length}回、${gamesPlayed.size}種類のゲームで遊んだ足あとがあります。</p></div>
      <div class="diary-tools">
        <label class="field"><span class="hint">表示する子ども</span><select id="lv-child"><option value="">すべて</option>${state.children.map((c) => `<option value="${esc(c)}"${lvw.child === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
        <label class="field"><span class="hint">並べ方</span><select id="lv-by"><option value="date"${lvw.by === 'date' ? ' selected' : ''}>日付ごと</option><option value="game"${lvw.by === 'game' ? ' selected' : ''}>ゲームごと</option></select></label>
      </div>
    </div>
    ${body}
    ${Object.keys(counts).length ? `<p class="count-note">関連しそうな力として記録した回数（力の測定値ではありません）：${Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${SKILLS[k].name} ${n}回`).join('、')}</p>` : ''}
    <section class="backup" aria-labelledby="h-data">
      <div class="sec-head rule-top"><h2 id="h-data">記録の保存先とバックアップ</h2>
        <p>足あとは、このブラウザの中だけに保存されています。外部には送信されません。ブラウザのデータを消したり、別の端末やブラウザを使ったりすると見られなくなるため、ときどきバックアップしてください。印刷するときは、ブラウザの印刷機能を使ってください。</p></div>
      <div class="btn-row"><button type="button" class="btn" data-export="csv">表計算用（CSV）のテキストを表示</button><button type="button" class="btn" data-export="json">バックアップ用のテキストを表示</button></div>
      <div id="export-box" hidden style="display:grid;gap:var(--s3)">
        <label class="field"><span id="export-label">テキスト</span><textarea id="export-text" readonly></textarea></label>
        <div class="btn-row"><button type="button" class="btn primary" id="copy-export">コピーする</button></div>
        <p class="note-text">コピーしたテキストを、メモ帳などに貼り付けて保存してください。CSVは表計算ソフトに貼り付けられます。</p>
      </div>
      <details class="more"><summary>バックアップから復元する</summary>
        <div style="display:grid;gap:var(--s3);padding-top:var(--s4)">
          <label class="field"><span>バックアップ用のテキストを貼り付け</span><textarea id="restore-text" placeholder='{"version":2, ...}'></textarea></label>
          <label class="field"><span>またはファイルを選ぶ</span><input type="file" id="restore-file" accept=".json,.txt,application/json,text/plain"></label>
          <div class="btn-row"><button type="button" class="btn" id="restore-btn">足あとを復元する（今の記録に追加）</button></div>
          <p class="note-text">同じ記録は重複して追加されません。今の記録は消えません。</p>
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
      const logs2 = Array.isArray(data) ? data : data.logs;
      if (!Array.isArray(logs2)) throw new Error('logs');
      const ids = new Set(state.logs.map((l) => l.id));
      let added = 0;
      logs2.forEach((l) => { if (l && l.id && l.game && !ids.has(l.id)) { state.logs.push(Object.assign({ child: '', words: '', next: '', skills: [], memo: '', date: today() }, l)); ids.add(l.id); added++; } });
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
  if (jump) { e.preventDefault(); const t = document.getElementById(jump.getAttribute('href').slice(1)); if (t) { t.scrollIntoView({ block: 'start' }); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); const d = jump.closest('details'); if (d) d.open = false; } return; }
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
    $('#export-box').hidden = false;
    const json = exp.dataset.export === 'json';
    $('#export-label').textContent = json ? 'バックアップ用のテキスト' : '表計算用（CSV）のテキスト';
    $('#export-text').value = json ? JSON.stringify({ version: 2, exported: today(), logs: state.logs, children: state.children, fav: state.fav }, null, 1) : csvOf([...state.logs].sort((a, b) => a.date.localeCompare(b.date)));
  }
});

/* ===== 画面の切り替え ===== */
const VIEWS = ['home', 'find', 'zukan', 'skills', 'research', 'log'];
let pillarKey = 'goal';
let last = '';
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  let view = VIEWS.includes(h) ? h : 'home';
  if (h.startsWith('game-')) view = 'game';
  if (h === 'skills-criteria') view = 'skills';
  if (h.startsWith('pillar-')) { view = 'pillar'; pillarKey = h.slice(7); }
  if (h.startsWith('skill-') && SKILLS[h.slice(6)]) { view = 'pillar'; pillarKey = SKILLS[h.slice(6)].group; }
  if (h.startsWith('sub-')) { view = 'pillar'; pillarKey = h.split('-')[1]; }
  if (h.startsWith('study-')) view = 'research';
  if (h === 'about') view = 'home';
  if ((h.startsWith('d-') && last === 'game') || (h === 'results' && last === 'find')) return;
  $$('.view[id^="view-"]').forEach((s) => { s.hidden = s.id !== `view-${view}`; });
  $('#hero').hidden = view !== 'home';
  const navKey = view === 'game' ? 'zukan' : (view === 'research' || view === 'pillar') ? 'skills' : view;
  $$('[data-nav]').forEach((a) => { if (a.dataset.nav === navKey) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (view === 'home') renderHome();
  if (view === 'find') renderFind();
  if (view === 'zukan') renderZukan();
  if (view === 'skills') renderSkills();
  if (view === 'pillar') renderPillar(pillarKey);
  if (view === 'research') renderResearch();
  if (view === 'log') renderLog();
  if (view === 'game') renderGame(h.slice(5));
  const titles = { home: '', find: 'ゲーム探し', zukan: '図鑑', skills: '5つの柱', pillar: GROUPS[pillarKey] ? (pillarKey === 'base' ? GROUPS.base.short : GROUPS[pillarKey].name) : '', research: '研究・参考資料', log: '遊びの足あと', game: byId[h.slice(5)]?.name || '' };
  document.title = (titles[view] ? titles[view] + '｜' : '') + '育つボードゲーム図鑑';
  last = view;
  const target = (h.startsWith('skill-') || h.startsWith('sub-') || h === 'skills-criteria' || h.startsWith('study-') || h === 'about') && document.getElementById(h);
  if (target) target.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();
})();
