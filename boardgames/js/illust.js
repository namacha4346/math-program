/* 育つボードゲーム図鑑：イラスト
 *
 * タッチの決まり
 *  - 地は木のテーブル（--wood）。線はインク色、太さ2.2〜2.5。塗りは平らに、影やグラデーションは使わない。
 *  - 色は紙（--paper-2）と、4つの力の色のうち1〜2色まで。
 *  - 実際の商品の絵柄・キャラクターは写さない。「そのゲームで何をするか」を、図鑑独自の形で描く。
 *  - ゲームのイラストは 160×120（4:3）。
 */
(function () {
'use strict';
const C = { goal: 'var(--g-goal)', people: 'var(--g-people)', heart: 'var(--g-heart)', open: 'var(--g-open)' };
const W = 'var(--paper-2)', P3 = 'var(--paper-3)', L2 = 'var(--line-2)', K = 'var(--ink)';
const ST = `stroke="${K}" stroke-width="2.2" stroke-linejoin="round"`;

/* ===== 部品 ===== */
const mp = (x, y, s, fill, r = 0) => `<use href="#meeple" x="${x}" y="${y}" width="${s}" height="${s}" fill="${fill}" transform="rotate(${r} ${x + s / 2} ${y + s / 2})"/>`;
const card = (x, y, w, h, r, fill, inner = '') => `<g transform="translate(${x} ${y}) rotate(${r} ${w / 2} ${h / 2})"><rect width="${w}" height="${h}" rx="3" fill="${fill}" ${ST}/>${inner}</g>`;
const blk = (x, y, w, h, fill, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${fill}" ${ST} transform="rotate(${r} ${x + w / 2} ${y + h / 2})"/>`;
const PIPS = { 1: [[.5, .5]], 2: [[.28, .28], [.72, .72]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.28, .28], [.72, .28], [.28, .72], [.72, .72]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.28, .22], [.72, .22], [.28, .5], [.72, .5], [.28, .78], [.72, .78]] };
const die = (x, y, s, r, n, fill = W, pip = K) => `<g transform="rotate(${r} ${x + s / 2} ${y + s / 2})"><rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * .18}" fill="${fill}" ${ST}/>${PIPS[n].map(([a, b]) => `<circle cx="${x + a * s}" cy="${y + b * s}" r="${s * .09}" fill="${pip}"/>`).join('')}</g>`;
const txt = (x, y, t, size = 14, fill = K, w = 700) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="middle" font-family="var(--f-sans)">${t}</text>`;
const bubble = (x, y, w, h, inner = '', tailX = 0) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${W}" ${ST}/>${tailX ? `<path d="M${tailX - 4} ${y + h - 1}l4 8 4-8" fill="${W}" ${ST}/>` : ''}${inner}</g>`;
const tree = (x, y, s, fill) => `<rect x="${x - s * .08}" y="${y}" width="${s * .16}" height="${s * .55}" fill="${W}" ${ST}/><circle cx="${x}" cy="${y - s * .05}" r="${s * .42}" fill="${fill}" ${ST}/>`;
const grid = (x, y, cols, rows, cell, fill = W) => { let o = `<rect x="${x}" y="${y}" width="${cols * cell}" height="${rows * cell}" fill="${fill}" ${ST}/>`; for (let i = 1; i < cols; i++) o += `<path d="M${x + i * cell} ${y}v${rows * cell}" stroke="${K}" stroke-width="1.3"/>`; for (let j = 1; j < rows; j++) o += `<path d="M${x} ${y + j * cell}h${cols * cell}" stroke="${K}" stroke-width="1.3"/>`; return o; };
const frame = (inner) => `<rect width="160" height="120" fill="var(--wood)"/><path d="M0 112H160" stroke="var(--wood-2)" stroke-width="1.5"/>${inner}`;

/* ===== ゲームごとの場面 ===== */
const GAME = {
  // 大きな果物を木から取って、かごへ
  firstorchard: () => frame(`${tree(48, 42, 62, C.people)}<circle cx="38" cy="34" r="7" fill="${C.heart}" ${ST}/><circle cx="58" cy="44" r="7" fill="${C.open}" ${ST}/><circle cx="46" cy="22" r="7" fill="${C.goal}" ${ST}/>
    <path d="M98 78h44l-6 26h-32z" fill="${W}" ${ST}/><circle cx="112" cy="76" r="7" fill="${C.heart}" ${ST}/>${die(118, 20, 26, 10, 1, W, C.heart)}`),
  // 色の果物の木が並び、カラスのパズルが少しずつそろう
  orchard: () => frame(`${tree(30, 40, 44, C.people)}${tree(70, 44, 40, C.people)}<g fill="${C.heart}">${[[22, 32], [36, 38], [64, 38], [76, 46]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4" ${ST}/>`).join('')}</g>
    ${blk(104, 30, 20, 20, P3)}${blk(124, 30, 20, 20, L2)}${blk(104, 50, 20, 20, L2)}${blk(124, 50, 20, 20, P3)}${die(110, 80, 24, -8, 5)}`),
  // 木の動物を、細長い台の上に積み上げる
  animalupon: () => frame(`<path d="M22 96h96q14 0 14-8H22z" fill="${C.people}" ${ST}/><circle cx="118" cy="88" r="2" fill="${K}"/>
    <ellipse cx="64" cy="80" rx="22" ry="9" fill="${W}" ${ST}/><path d="M50 70q10-18 26-8l-2 8z" fill="${C.goal}" ${ST}/><rect x="60" y="44" width="22" height="16" rx="7" fill="${C.open}" ${ST} transform="rotate(-12 71 52)"/><circle cx="76" cy="34" r="8" fill="${C.heart}" ${ST}/>${die(124, 22, 24, 12, 2)}`),
  // 色のマスの道を、フクロウが巣へ
  hootowl: () => frame(`${[C.goal, C.heart, C.people, C.open, C.goal, C.heart].map((c, i) => `<rect x="${14 + i * 18}" y="${86 - i * 8}" width="16" height="16" fill="${c}" ${ST}/>`).join('')}
    <g transform="translate(26 44)"><ellipse cx="12" cy="20" rx="12" ry="15" fill="${W}" ${ST}/><circle cx="7" cy="15" r="3.5" fill="${K}"/><circle cx="17" cy="15" r="3.5" fill="${K}"/><path d="M10 21l2 4 2-4z" fill="${C.open}"/></g>
    <g stroke="${C.open}" stroke-width="2.5" stroke-linecap="round">${[0, 60, 120, 180, 240, 300].map((a) => { const r = a * Math.PI / 180; return `<path d="M${138 + Math.cos(r) * 14} ${22 + Math.sin(r) * 14}L${138 + Math.cos(r) * 20} ${22 + Math.sin(r) * 20}"/>`; }).join('')}</g><circle cx="138" cy="22" r="9" fill="${C.open}" ${ST}/>
    <path d="M118 46q14 14 28 0z" fill="${W}" ${ST}/>${card(120, 72, 24, 34, 8, C.people)}`),
  // 2枚の丸いカードで、同じ動物を探す
  dobblekids: () => frame(`<circle cx="54" cy="60" r="38" fill="${W}" ${ST}/><circle cx="110" cy="62" r="36" fill="${W}" ${ST}/>
    <circle cx="70" cy="50" r="9" fill="${C.goal}" ${ST}/><circle cx="40" cy="70" r="7" fill="${C.open}" ${ST}/><rect x="40" y="38" width="12" height="12" fill="${C.people}" ${ST}/>
    <circle cx="100" cy="48" r="9" fill="${C.goal}" ${ST}/><path d="M112 70l8-14 8 14z" fill="${C.heart}" ${ST}/><circle cx="98" cy="78" r="6" fill="${L2}" ${ST}/><path d="M78 50h14" stroke="${C.goal}" stroke-width="2.5" stroke-dasharray="3 3"/>`),
  // 3×4の盤で、動物のコマを動かす
  doubutsu: () => frame(`${grid(46, 10, 3, 4, 24, W)}
    ${[[46, 10, 'heart', 'しし'], [70, 34, 'goal', ''], [94, 82, 'people', '']].map(([x, y, g]) => `<rect x="${x + 3}" y="${y + 3}" width="18" height="18" rx="2" fill="${C[g]}" ${ST}/>`).join('')}
    <circle cx="82" cy="94" r="6" fill="${C.open}" ${ST}/><path d="M82 76v8" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/><path d="M79 79l3-4 3 4" fill="none" stroke="${K}" stroke-width="2.2"/>`),
  // 裏返したカードの中から、同じ数字のペアを
  shinkei: () => frame(`${[0, 1, 2, 3].flatMap((i) => [0, 1].map((j) => [i, j])).map(([i, j]) => { const open = (i === 0 && j === 0) || (i === 2 && j === 1); return card(16 + i * 34, 12 + j * 50, 28, 42, 0, open ? W : C.goal, open ? txt(14, 27, '7', 15) : `<rect x="5" y="5" width="18" height="32" rx="2" fill="none" stroke="${W}" stroke-width="1.5" opacity=".6"/>`); }).join('')}`),
  // ふしぎな生き物に名前をつけて、呼ぶ
  nanja: () => frame(`${card(22, 20, 58, 84, -6, W, `<path d="M14 58q0-34 15-34t15 34z" fill="${C.open}" stroke="${K}" stroke-width="2.2"/><circle cx="24" cy="40" r="3" fill="${K}"/><circle cx="34" cy="40" r="3" fill="${K}"/><path d="M28 24q-4-10 4-12M30 24q6-8 10-4" fill="none" stroke="${K}" stroke-width="2.2" stroke-linecap="round"/>`)}
    ${bubble(92, 22, 56, 26, txt(120, 40, 'もじゃ！', 12), 104)}${mp(100, 64, 38, C.open)}`),
  // 壁と屋根のカードで、ビルを高く
  rhino: () => frame(`${[0, 1, 2].map((f) => `<path d="M${46 + f * 6} ${100 - f * 28}v-26M${94 - f * 6} ${100 - f * 28}v-26" stroke="${K}" stroke-width="2.6"/><rect x="${40 + f * 6}" y="${70 - f * 28}" width="${60 - f * 12}" height="6" fill="${f === 1 ? C.goal : W}" ${ST}/>`).join('')}
    ${mp(60, 0, 22, C.goal)}${card(116, 64, 26, 38, 14, C.goal)}`),
  // 7を起点に、同じマークの続きを並べる
  shichi: () => frame(`${[C.heart, C.goal, C.people].map((c, row) => [-1, 0, 1].map((k) => card(56 + k * 22, 10 + row * 34, 20, 30, 0, W, `<circle cx="10" cy="11" r="4" fill="${c}"/>${txt(10, 26, String(7 + k), 10)}`)).join('')).join('')}
    ${card(124, 54, 22, 32, 12, P3)}${card(132, 60, 22, 32, 20, W, txt(11, 22, '9', 11))}`),
  // 紙に描いたすごろくを、自分たちでつくる
  sugoroku: () => frame(`<path d="M14 14h104l14 14v80H14z" fill="${W}" ${ST}/><path d="M28 92q10-50 40-30t40-30" fill="none" stroke="${C.open}" stroke-width="10" stroke-dasharray="9 4"/>
    <circle cx="28" cy="92" r="6" fill="${C.heart}" ${ST}/><path d="M104 28l4 8 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1z" fill="${C.open}" ${ST}/>
    <path d="M138 44l12 54-6 2-12-54z" fill="${C.goal}" ${ST}/>${die(118, 84, 20, -6, 3)}`),
  // 2枚のカードに共通する絵を、先に見つける
  dobble: () => frame(`<circle cx="52" cy="60" r="40" fill="${W}" ${ST}/><circle cx="112" cy="60" r="36" fill="${W}" ${ST}/>
    <path d="M58 40l4 8 9 1-6 6 2 9-9-4-8 4 2-9-6-6 9-1z" fill="${C.goal}" ${ST}/><circle cx="36" cy="70" r="8" fill="${C.heart}" ${ST}/><path d="M48 84l8-12 8 12z" fill="${C.people}" ${ST}/>
    <path d="M116 46l4 8 9 1-6 6 2 9-9-4-8 4 2-9-6-6 9-1z" fill="${C.goal}" ${ST}/><rect x="96" y="70" width="14" height="14" fill="${C.open}" ${ST}/><circle cx="124" cy="82" r="6" fill="${L2}" ${ST}/>`),
  // タワーからブロックを1本抜いて、上へ
  jenga: () => frame(`${[0, 1, 2, 3, 4, 5].map((i) => i % 2 ? blk(50, 96 - i * 13, 54, 12, i === 3 ? P3 : W) : [0, 1, 2].map((k) => blk(50 + k * 18, 96 - i * 13, 18, 12, W)).join('')).join('')}
    ${blk(96, 52, 50, 11, C.goal, -6)}${blk(52, 8, 50, 10, C.goal)}`),
  // 絵のカードを見て、ことばを探す
  dixitkids: () => frame(`${card(20, 14, 64, 92, -4, W, `<rect x="7" y="7" width="50" height="60" fill="${P3}"/><circle cx="42" cy="22" r="8" fill="${C.open}"/><path d="M12 62l14-22 14 22z" fill="${C.people}"/><path d="M30 62l12-14 12 14z" fill="${C.goal}"/>`)}
    ${bubble(96, 30, 52, 26, txt(122, 48, 'ふしぎ', 12), 110)}${mp(102, 70, 34, C.open)}`),
  // 角どうしでつなげて、陣地を広げる
  blokus: () => frame(`${grid(30, 6, 6, 6, 18, W)}<path d="M30 6h36v18h18v18H48v-18H30z" fill="${C.goal}" ${ST}/><path d="M84 42h18v36H84z" fill="${C.goal}" ${ST}/>
    <path d="M102 78h36v18h-18v18h-18z" fill="${C.heart}" ${ST}/><path d="M30 96h36v18H30z" fill="${C.people}" ${ST}/><circle cx="84" cy="42" r="3" fill="${K}"/>`),
  // カードと同じ色・形のものを、すばやく取る
  ghost: () => frame(`${card(62, 16, 36, 50, 0, W, `<path d="M8 40q0-26 10-26t10 26l-5-4-5 4-5-4z" fill="${C.goal}" stroke="${K}" stroke-width="2"/>`)}
    <path d="M18 106q0-30 12-30t12 30l-6-5-6 5-6-5z" fill="${W}" ${ST}/><path d="M120 106v-26h10v26z" fill="${C.goal}" ${ST}/><rect x="122" y="72" width="6" height="8" fill="${C.goal}" ${ST}/>
    <rect x="58" y="88" width="30" height="18" fill="${C.heart}" ${ST}/>${mp(92, 72, 30, C.goal, -12)}`),
  // 全員が同時に数字のカードを出す
  vulture: () => frame(`${card(64, 10, 32, 46, 0, P3, txt(16, 30, '+5', 13))}
    ${[[18, 70, -10, '12'], [52, 72, -3, '9'], [86, 72, 3, '12'], [120, 70, 10, '3']].map(([x, y, r, n]) => card(x, y, 24, 36, r, W, txt(12, 24, n, 12))).join('')}
    <path d="M32 66l-4-6M100 66l4-6" stroke="${C.heart}" stroke-width="2.5" stroke-linecap="round"/>`),
  // 裏向きのカードを渡しながら、本当かうそかを当てる
  cockroach: () => frame(`${mp(10, 54, 46, C.people)}${mp(108, 54, 46, C.heart)}${card(64, 64, 30, 42, -12, C.people)}
    ${bubble(14, 14, 62, 28, txt(45, 33, 'これは…', 12), 34)}${bubble(100, 18, 40, 24, txt(120, 35, '？', 14), 128)}`),
  // 話さずに、数字のカードを小さい順に重ねる
  mind: () => frame(`${[['12', -6], ['35', 0], ['68', 6]].map(([n, r], i) => card(24 + i * 22, 22 + i * 6, 38, 54, r, i === 2 ? C.people : W, txt(19, 32, n, 14, i === 2 ? W : K))).join('')}
    ${mp(10, 82, 30, C.people)}${mp(120, 82, 30, C.people)}`),
  // 数字の大きさを、ことばで伝え合う
  ito: () => frame(`${bubble(8, 12, 70, 28, txt(43, 31, 'カレー', 12), 28)}${bubble(86, 22, 66, 28, txt(119, 41, 'ゼリー', 12), 128)}
    ${mp(12, 60, 42, C.people)}${mp(110, 64, 40, C.people)}${card(64, 64, 26, 38, -6, W, txt(13, 25, '？', 13))}`),
  // 絵のカードにヒントを出して、当て合う
  dixit: () => frame(`${card(14, 12, 64, 94, -3, W, `<rect x="7" y="7" width="50" height="64" fill="${P3}"/><circle cx="20" cy="22" r="7" fill="${C.open}"/><rect x="30" y="34" width="18" height="30" rx="9" fill="${C.goal}"/><path d="M7 71q20-16 50 0z" fill="${C.people}"/>`)}
    ${card(84, 22, 34, 50, 6, W, `<rect x="5" y="5" width="24" height="34" fill="${C.goal}" opacity=".35"/>`)}<g>${[C.heart, C.open, C.people].map((c, i) => `<circle cx="${96 + i * 18}" cy="98" r="7" fill="${c}" ${ST}/>`).join('')}</g>`),
  // 自分の手札は見えず、仲間のヒントで出す
  hanabi: () => frame(`<g stroke="${C.heart}" stroke-width="3" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const r = a * Math.PI / 180; return `<path d="M${120 + Math.cos(r) * 8} ${28 + Math.sin(r) * 8}L${120 + Math.cos(r) * 20} ${28 + Math.sin(r) * 20}"/>`; }).join('')}</g>
    ${[C.goal, C.people, C.heart].map((c, i) => card(14 + i * 22, 52, 22, 32, -8 + i * 8, c, txt(11, 21, String(i + 2), 11, W))).join('')}${mp(30, 80, 30, C.people)}${bubble(80, 70, 62, 26, txt(111, 88, '青だよ', 12), 92)}`),
  // 役割のちがう仲間と、広がりを止める
  pandemic: () => frame(`<path d="M24 32L64 22L104 40L136 26M64 22L76 70L40 86M104 40L118 84L76 70" fill="none" stroke="${K}" stroke-width="2"/>
    ${[[24, 32], [64, 22], [104, 40], [136, 26], [76, 70], [40, 86], [118, 84]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="7" fill="${i % 3 === 0 ? C.heart : W}" ${ST}/>`).join('')}
    ${mp(56, 46, 24, C.people)}${mp(96, 52, 24, C.goal)}<rect x="132" y="94" width="8" height="8" fill="${C.heart}" ${ST}/><rect x="142" y="94" width="8" height="8" fill="${C.heart}" ${ST}/>`),
  // 4つの列に並べ、6枚目を置いたら引き取る
  nimmt: () => frame(`${[0, 1, 2].map((row) => [0, 1, 2, 3, 4].slice(0, 5 - row).map((k) => card(10 + k * 26, 8 + row * 36, 22, 30, 0, W, txt(11, 20, String(10 + row * 17 + k * 4), 9, K, 500))).join('')).join('')}
    ${card(132, 10, 22, 30, 8, C.heart, txt(11, 20, '6', 11, W))}<path d="M120 86l14 14" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/>${mp(124, 80, 30, C.heart)}`),
  // カードを回しながら、犯人がだれかを推理する
  dancing: () => frame(`<circle cx="80" cy="62" r="34" fill="none" stroke="${K}" stroke-width="2" stroke-dasharray="4 5"/>
    ${mp(66, 8, 28, C.people)}${mp(16, 50, 28, C.people)}${mp(116, 50, 28, C.people)}${mp(66, 90, 26, C.heart)}${card(70, 46, 22, 32, 12, W, txt(11, 22, '？', 13))}`),
  // 島のタイルに道や家を建て、資源を交換する
  catan: () => frame(`${[[50, 34], [80, 34], [35, 60], [65, 60], [95, 60], [50, 86], [80, 86]].map(([x, y], i) => `<path d="M${x} ${y - 16}l14 8v16l-14 8-14-8v-16z" fill="${[C.people, C.open, C.goal, W, C.people, C.open, C.heart][i]}" ${ST}/>`).join('')}
    <path d="M64 46l14 6" stroke="${C.heart}" stroke-width="5" stroke-linecap="round"/><path d="M58 42l6-6 6 6v6H58z" fill="${C.heart}" ${ST}/>${die(118, 40, 22, 8, 4)}${die(128, 72, 22, -6, 2)}`),
  // 宝石のチップを集めて、カードを手に入れる
  splendor: () => frame(`${[C.goal, C.heart, C.people, C.open].map((c, i) => `<circle cx="${28 + i * 30}" cy="98" r="11" fill="${c}" ${ST}/><path d="M${22 + i * 30} 98l6-6 6 6-6 6z" fill="${W}" opacity=".7"/>`).join('')}
    ${[C.goal, C.heart, C.people].map((c, i) => card(22 + i * 40, 12, 34, 50, 0, W, `<path d="M17 14l8 8-8 8-8-8z" fill="${c}" stroke="${K}" stroke-width="2"/>${txt(17, 44, String(i + 1), 11)}`)).join('')}`),
};

/* 部品の種類だけを描く（ゲームごとのイラストがないときの予備） */
function partsArt(parts, c) {
  const S = {
    cards: `${card(40, 26, 40, 58, -10, W)}${card(70, 24, 40, 58, 8, c)}`,
    stack: `${blk(52, 92, 56, 11, c)}${blk(58, 78, 44, 11, W)}${blk(64, 64, 32, 11, c)}`,
    wood: `${mp(46, 40, 44, c)}`,
    board: `${grid(46, 24, 3, 3, 22, W)}`,
    tiles: `<path d="M50 40h20v20h20v20H50z" fill="${c}" ${ST}/>`,
    paper: `<path d="M54 24h40l14 14v64H54z" fill="${W}" ${ST}/>`,
  };
  return frame(S[parts] || S.cards);
}

/* ===== トップページの図解 ===== */
const AGE = [
  // 3〜5歳：大きなサイコロと、色をそろえる
  () => frame(`${die(26, 40, 44, -8, 5, W, C.heart)}${mp(92, 46, 52, C.open)}<circle cx="80" cy="96" r="9" fill="${C.heart}" ${ST}/><circle cx="104" cy="100" r="9" fill="${C.goal}" ${ST}/>`),
  // 6〜8歳：盤をはさんで作戦を考える
  () => frame(`${grid(54, 56, 3, 2, 18, W)}${mp(14, 50, 40, C.goal)}${mp(110, 50, 40, C.people)}${bubble(16, 12, 52, 26, txt(42, 30, 'ここ？', 11), 34)}`),
  // 9〜12歳：チームで地図を囲む
  () => frame(`<path d="M34 52L66 40L104 52L126 42" fill="none" stroke="${K}" stroke-width="2"/>${[[34, 52], [66, 40], [104, 52], [126, 42]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${W}" ${ST}/>`).join('')}
    ${mp(18, 70, 32, C.people)}${mp(56, 74, 32, C.people)}${mp(94, 74, 32, C.goal)}${mp(126, 70, 30, C.heart)}`),
];
const FLOW = [
  // ルールを聞く
  () => frame(`<path d="M44 26h72v72H44z" fill="${W}" ${ST}/><path d="M56 44h48M56 58h48M56 72h30" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/>`),
  // 自分の番を待つ
  () => frame(`${mp(20, 46, 40, C.goal)}${mp(64, 50, 36, L2)}${mp(102, 54, 32, L2)}`),
  // 作戦を考える
  () => frame(`${mp(30, 50, 46, C.goal)}<g fill="${W}" ${ST}><ellipse cx="108" cy="40" rx="34" ry="22"/><circle cx="84" cy="70" r="5"/></g>${grid(92, 28, 2, 2, 12, P3)}`),
  // 相手と相談する
  () => frame(`${mp(16, 56, 42, C.people)}${mp(100, 56, 42, C.people)}${bubble(46, 16, 68, 26, `<path d="M64 29h2M79 29h2M94 29h2" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`, 62)}`),
  // 勝ち負けを経験する
  () => frame(`${blk(18, 96, 44, 10, W, -18)}${blk(30, 84, 36, 10, C.heart, 22)}${mp(92, 44, 50, C.heart)}`),
  // 次の遊びにつなげる
  () => frame(`${card(24, 30, 40, 58, -8, W)}${card(54, 26, 40, 58, 4, C.goal)}<path d="M108 58h24M124 48l10 10-10 10" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`),
];
// 大人と子どもが同じテーブルを囲む
const ADULT = () => `<rect width="320" height="160" fill="var(--wood)"/><path d="M0 150H320" stroke="var(--wood-2)" stroke-width="1.5"/>
  ${grid(120, 92, 4, 2, 20, W)}${mp(36, 34, 90, C.people)}${mp(214, 62, 62, C.open)}${bubble(150, 20, 94, 28, txt(197, 39, 'いま待てたね', 12), 210)}`;
// 足あとがまだないとき
const NOTEBOOK = () => `<rect width="200" height="140" fill="var(--wood)"/><rect x="36" y="20" width="100" height="104" rx="3" fill="${W}" ${ST}/><path d="M48 20v104" stroke="${K}" stroke-width="2"/>
  <path d="M58 46h64M58 62h64M58 78h40" stroke="${L2}" stroke-width="2.5" stroke-linecap="round"/>${mp(132, 64, 48, C.open)}<path d="M150 56l10-30 6 2-10 30z" fill="${C.goal}" ${ST}/>`;

window.ILLUST = {
  game: (id) => (GAME[id] ? GAME[id]() : null),
  parts: partsArt,
  age: (i) => AGE[i](),
  flow: (i) => FLOW[i](),
  adult: ADULT,
  notebook: NOTEBOOK,
};
})();
