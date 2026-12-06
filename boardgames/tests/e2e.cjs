// 育つボードゲーム図鑑の動作確認（Playwright）
// 使い方: node boardgames/tests/e2e.cjs
const { chromium } = require('playwright');
const path = require('path');
// 例：BOARDGAMES_URL=http://127.0.0.1:8123/index.html（指定がなければファイルを直接開く）
const URL = process.env.BOARDGAMES_URL || 'file://' + path.resolve(__dirname, '..', 'index.html');
const KEY = 'sodatsu-boardgame-v1';

let failed = 0, passed = 0;
function check(name, ok, detail = '') {
  if (ok) { passed++; console.log('  ok  ' + name); } else { failed++; console.log('  NG  ' + name + (detail ? '  … ' + detail : '')); }
}

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const newPage = async (width, seed) => {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    if (seed !== undefined) await ctx.addInitScript(([k, v]) => { if (!localStorage.getItem('__test_seeded')) { localStorage.setItem(k, v); localStorage.setItem('__test_seeded', '1'); } }, [KEY, JSON.stringify(seed)]);
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(`${width}px: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errors.push(`${width}px console: ${m.text()}`); });
    return p;
  };
  const go = async (p, hash) => { await p.evaluate((h) => { location.hash = h; }, hash); await p.waitForTimeout(120); };

  console.log('1. 既存データの移行（記録を消さない）');
  const old = { fav: ['mind'], logs: [
    { id: 'old1', game: 'rhino', date: '2026-11-22', skills: ['reset'], memo: '崩れたあと「もう1回」' },
    { id: 'old2', game: 'ito', date: '2026-11-29', skills: ['talk'], memo: 'カレーくらい好き' }] };
  let p = await newPage(1280, old);
  await p.goto(URL + '#log'); await p.waitForTimeout(200);
  const st = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  check('移行後も記録が2件ある', st.logs.length === 2);
  check('version 2 になっている', st.version === 2);
  check('新しい項目が足されている', st.logs.every((l) => 'child' in l && 'words' in l && 'next' in l));
  check('移行前の記録の控えが残っている', !!(await p.evaluate(() => localStorage.getItem('sodatsu-boardgame-v1-before-v2'))));
  check('足あと画面に2件表示', (await p.$$('.day')).length === 2);
  check('お気に入りが残っている', st.fav.includes('mind'));

  console.log('2. シナリオA：5歳・自宅・15分');
  await go(p, 'find');
  await p.click('[data-setmode="home"]');
  await p.selectOption('#h-age', '5'); await p.selectOption('#h-time', '15');
  await p.locator('#h-scene-first').evaluate((e) => e.click());
  await p.waitForTimeout(100);
  const resA = await p.$$eval('.result h3 a', (as) => as.map((a) => a.getAttribute('href').slice(6)));
  const okA = await p.evaluate((ids) => ids.every((id) => { const g = window.ZUKAN.GAMES.find((x) => x.id === id); return g.age <= 5 && g.time[1] <= 15; }), resA);
  check(`結果がある（${resA.length}件）`, resA.length >= 3);
  check('すべて5歳以下・15分以内', okA);
  check('選んだ理由が表示される', (await p.$$('.result .why li')).length > 0);
  check('おすすめ度の％表示がない', !(await p.textContent('#results')).match(/\d+\s*%/));

  console.log('3. シナリオB：小3・30人・45分');
  await p.click('[data-setmode="school"]');
  await p.selectOption('#s-grade', '8'); await p.fill('#s-class', '30'); await p.selectOption('#s-minutes', '45');
  await p.waitForTimeout(150);
  const resB = await p.$$eval('.result h3 a', (as) => as.map((a) => a.getAttribute('href').slice(6)));
  const okB = await p.evaluate((ids) => ids.every((id) => { const g = window.ZUKAN.GAMES.find((x) => x.id === id); return g.age <= 8 && (5 + g.ruleTime + g.time[1] + 10 + 5) <= 45; }), resB);
  check(`結果がある（${resB.length}件）`, resB.length >= 3);
  check('すべて小3対象・45分に収まる', okB);
  check('セット数が表示される', /セット/.test(await p.textContent('#results')));

  console.log('4. 該当なしのとき');
  await p.click('[data-setmode="home"]');
  await p.click('#find-reset');
  await p.selectOption('#h-age', '3'); await p.selectOption('#h-players', '8'); await p.selectOption('#h-time', '10');
  await p.waitForTimeout(100);
  check('案内が表示される', !!(await p.$('#results .note')));

  console.log('5. お気に入り・詳細・足あとの追加/編集/削除・再読み込み');
  await go(p, 'game-nanja');
  await p.waitForSelector('#lf-memo');
  check('詳細ページの目次', (await p.$$('.toc a')).length >= 8);
  check('学校での活用の時間表', !!(await p.$('.timetable')));
  await p.click('.article-head [data-fav="nanja"]');
  await p.fill('#lf-memo', 'へんな名前を考えて大笑いしていた');
  await p.fill('#lf-newchild', 'はるくん');
  await p.click('form[data-logform=""] button[type="submit"]');
  await p.waitForSelector('form[data-logform=""] .saved-msg a');
  const st1 = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  // ブラウザが保存を書き込み終える前に再読み込みしないよう、少し待つ（保存直後の数ミリ秒で再読み込みすると、テストでまれに古い内容が読まれた）
  await p.waitForTimeout(600);
  await p.reload(); await p.waitForTimeout(200);
  let st2 = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  if (st2.logs.length !== 3) console.log('  [調査] 再読み込み前', st1.logs.length, st1.fav, '／後', st2.logs.length, st2.fav, await p.evaluate(() => location.href));
  check('再読み込み後もお気に入りが残る', st2.fav.includes('nanja'));
  check('再読み込み後も足あとが3件', st2.logs.length === 3);
  check('ニックネームが保存される', st2.children.includes('はるくん'));
  await go(p, 'log');
  const newId = st2.logs.find((l) => l.game === 'nanja').id;
  await p.click(`[data-edit="${newId}"]`);
  await p.fill(`#e-${newId}-words`, '「モジャモジャ！」');
  await p.click(`[data-editslot="${newId}"] button[type="submit"]`);
  st2 = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  check('編集が保存される', st2.logs.find((l) => l.id === newId).words === '「モジャモジャ！」');
  await p.click(`[data-del="${newId}"]`); await p.click(`[data-del="${newId}"]`);
  st2 = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  check('2回押すと削除される', st2.logs.length === 2);
  await p.click('[data-export="csv"]');
  check('CSVが表示される', (await p.inputValue('#export-text')).startsWith('"日付"'));
  await p.click('[data-export="json"]');
  const backup = await p.inputValue('#export-text');
  await p.evaluate((k) => { const s = JSON.parse(localStorage.getItem(k)); s.logs = []; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
  await p.reload(); await p.waitForTimeout(200); await go(p, 'log');
  await p.click('details.more summary'); await p.fill('#restore-text', backup); await p.click('#restore-btn');
  st2 = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  check('バックアップから復元できる', st2.logs.length === 2);

  console.log('6. 画面幅ごとの表示');
  const widths = [320, 375, 390, 430, 768, 1024, 1440];
  const routes = ['home', 'find', 'zukan', 'skills', 'pillar-goal', 'pillar-care', 'pillar-base', 'research', 'log', 'game-pandemic', 'game-firstorchard'];
  for (const w of widths) {
    const q = await newPage(w, old);
    await q.goto(URL); await q.waitForTimeout(150);
    const bad = [];
    for (const r of routes) {
      await go(q, r);
      const ov = await q.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (ov > 0) bad.push(`${r}(+${ov}px)`);
    }
    // 条件を選んで結果が出た状態（長い条件文・理由つきの結果）
    await go(q, 'find');
    await q.click('[data-setmode="home"]');
    await q.selectOption('#h-age', '5'); await q.selectOption('#h-time', '15');
    await q.locator('#h-scene-wait').evaluate((e) => e.click());
    await q.locator('#h-scene-retry').evaluate((e) => e.click());
    await q.waitForTimeout(100);
    const ovF = await q.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (ovF > 0) bad.push(`検索結果(+${ovF}px)`);
    await q.click('[data-setmode="school"]'); await q.selectOption('#s-grade', '8'); await q.waitForTimeout(100);
    const ovS = await q.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (ovS > 0) bad.push(`学校向け検索結果(+${ovS}px)`);
    check(`${w}px：横スクロールなし`, !bad.length, bad.join(', '));
    if (w <= 430) {
      await go(q, 'home');
      check(`${w}px：下部ナビが表示`, await q.isVisible('.bottomnav'));
      const btnBottom = await q.evaluate(() => document.querySelector('.hero .btn-row').getBoundingClientRect().bottom);
      const navTop = await q.evaluate(() => document.querySelector('.bottomnav').getBoundingClientRect().top);
      check(`${w}px：検索ボタンが最初の画面内`, btnBottom <= navTop, `ボタン下端${Math.round(btnBottom)} / ナビ上端${Math.round(navTop)}`);
      const small = await q.evaluate(() => [...document.querySelectorAll('.bottomnav a, .hero .btn')].filter((a) => a.getBoundingClientRect().height < 44).length);
      check(`${w}px：タップ領域44px以上（ナビ・主要ボタン）`, small === 0);
    }
    await q.context().close();
  }

  console.log('6b. 5つの柱');
  {
    const q = await newPage(1280, old);
    await q.goto(URL); await q.waitForTimeout(150);
    await go(q, 'zukan');
    check('図鑑のカードに小さい五角形がある', await q.$$eval('.entry-g svg.radar.mini', (a) => a.length) === 27);
    await go(q, 'skills');
    check('全体図に5つの柱と土台がある', await q.$$eval('.pcols .pcard', (a) => a.length) === 5 && !!(await q.$('.pbase')));
    await q.click('.pcard[href="#pillar-care"]'); await q.waitForTimeout(200);
    check('柱のページが開く', (await q.textContent('#view-pillar h1')).includes('協力し、思いやる力'));
    check('柱の中に3つの力がある', await q.$$eval('#view-pillar article.skill', (a) => a.length) === 3);
    await go(q, 'skill-reset');
    check('#skill-○○ で、その力の柱のページが開く', !(await q.$eval('#view-pillar', (e) => e.hidden)) && !!(await q.$('#view-pillar #skill-reset')));
    await go(q, 'game-ito');
    check('ゲーム詳細に5つの柱の五角形がある', await q.$$eval('#d-scenes svg.radar .dot', (a) => a.length) === 5);
    check('ゲーム詳細から柱へリンクできる', await q.$$eval('#d-scenes .pill-link', (a) => a.length) > 0);
    await q.close();
  }

  console.log('7. キーボード操作');
  const k = await newPage(1280);
  await k.goto(URL); await k.keyboard.press('Tab'); await k.keyboard.press('Tab');
  const focusOutline = await k.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  check('フォーカスが見える', focusOutline !== 'none');

  console.log('8. コンソールエラー');
  check('エラーなし', errors.length === 0, errors.slice(0, 5).join(' | '));

  console.log(`\n結果：${passed}件OK、${failed}件NG`);
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
