// Requires Playwright and a running test copy with a known test password.
// MATH_TEST_URL=http://127.0.0.1:3000 MATH_TEST_PASSWORD=... node --test tests/target-display.browser.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

test("小問ごとに適用された目標正答率を結果に表示する", async () => {
  const { MATH_TEST_URL, MATH_TEST_PASSWORD, PLAYWRIGHT_MODULE, CHROMIUM_PATH } = process.env;
  assert.ok(MATH_TEST_URL && MATH_TEST_PASSWORD, "テスト用の URL とパスワードを指定してください");
  const { chromium } = await import(PLAYWRIGHT_MODULE || "playwright");
  const browser = await chromium.launch({ executablePath: CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    await page.goto(MATH_TEST_URL);
    await page.locator("#gate-pw").fill(MATH_TEST_PASSWORD);
    await page.locator("#gate-form button[type=submit]").click();
    await page.locator("#theme").selectOption("m1-3-set-param");
    await page.locator("#sub-count").selectOption("2");
    await page.locator('[name="rate-mode"][value="each"]').check();
    await page.locator("#rate-each input").evaluateAll((inputs) => {
      for (const [index, value] of [30, 90].entries()) {
        inputs[index].value = value;
        inputs[index].dispatchEvent(new Event("input"));
      }
    });
    await page.locator("#setup button[type=submit]").click();
    const rates = await page.locator("#problems .sub-rate").allTextContents();
    assert.equal(rates.length, 2);
    assert.match(rates[0], /目標 90%/);
    assert.match(rates[1], /目標 30%/);
  } finally {
    await browser.close();
  }
});
