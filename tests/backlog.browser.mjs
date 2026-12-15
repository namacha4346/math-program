// ポータブルな点検用コピーを HTTP で起動し、テスト用パスワードを指定して実行する。
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { THEMES } from "../src/sets/index.js";
const { MATH_TEST_URL, MATH_TEST_PASSWORD, PLAYWRIGHT_MODULE, CHROMIUM_PATH, QA_PDF_DIR } = process.env;
assert.ok(MATH_TEST_URL && MATH_TEST_PASSWORD && QA_PDF_DIR);
const { chromium } = await import(PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({ executablePath: CHROMIUM_PATH, args: ["--no-sandbox"] });
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 800 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.addInitScript(() => {
    window.print = () => {};
    let seed = 1729;
    Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  });
  await page.goto(MATH_TEST_URL);
  await page.locator("#gate-pw").fill(MATH_TEST_PASSWORD);
  await page.locator("#gate-form button[type=submit]").click();
  await page.locator("#setup").waitFor();
  await page.waitForFunction(() => !!window.katex);
  await mkdir(QA_PDF_DIR, { recursive: true });
  for (const theme of THEMES) {
    await page.locator("#grade").selectOption(theme.unitId.split("-")[0]);
    await page.locator("#unit").selectOption(theme.unitId);
    await page.locator("#theme").selectOption(theme.id);
    const proofOnly = theme.id === "mA-1-set-triangle";
    await page.locator("#sub-count").selectOption(proofOnly ? "2" : "3");
    for (const input of await page.locator('input[name="fmt"]').all()) {
      await input.setChecked(!proofOnly || await input.getAttribute("value") === "proof");
    }
    await page.locator("#setup button[type=submit]").click();
    const answerNos = (await page.locator("#problems article .subs .sub-no").allTextContents()).map(n => n.replace(/\D/g, ""));
    assert.equal(answerNos.length, proofOnly ? 1 : 3, theme.id);
    assert.equal(await page.locator("#problems .katex-error").count(), 0, theme.id);
    await page.evaluate(() => document.fonts.ready.then(() => null));
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    assert.ok(width <= 377, theme.id + " mobile width=" + width);
    for (const mode of ["q", "a", "qa", "s"]) {
      await page.locator("#print-mode").selectOption(mode);
      await page.locator("#print-btn").click();
      const area = page.locator("#print-area");
      assert.equal(await area.locator(".katex-error, .rate, .sub-rate").count(), 0, theme.id + "/" + mode);
      if (mode === "q" || mode === "qa") {
        const q = area.locator(".sheet-sq");
        const qNos = await q.locator(".st-no").allTextContents();
        assert.deepEqual(qNos, answerNos, theme.id + " question numbering");
        assert.equal(await q.locator(".ans, .st-ans, .st-tip").count(), 0);
      }
      if (mode === "a" || mode === "qa") {
        const nums = (await area.locator(".sheet-a .ans-list .sub-no").allTextContents()).map(n => n.replace(/\D/g, ""));
        assert.deepEqual(nums, answerNos, theme.id + " answer numbering");
      }
      if (mode === "s") assert.deepEqual(await area.locator(".st-no").allTextContents(), answerNos, theme.id + " worked sheet numbering");
      await page.emulateMedia({ media: "print" });
      const pdf = await page.pdf({ format: "A4", printBackground: true, path: path.join(QA_PDF_DIR, theme.id + "-" + mode + ".pdf") });
      assert.ok(pdf.length > 5000);
      await page.emulateMedia({ media: "screen" });
      await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
    }
    console.log(theme.id + " : 375px / A4×4");
  }
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
