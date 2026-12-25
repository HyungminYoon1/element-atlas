// Run each check on a freshly loaded app in an isolated Playwright context.
import assert from "node:assert/strict";

export const checks = {
  async H04(page) {
    await page.click('[data-tab="practice"]');
    await page.selectOption("#level", "1");
    await page.selectOption("#category", "identity");
    await page.click("#start-quiz");
    await page.click("button.answer");
    const counter = () => page.innerText("#quiz .quiz-top");
    const first = await counter();
    page.removeAllListeners("dialog");
    page.on("dialog", dialog => dialog.accept());
    await page.selectOption("#category", "electrons");
    await page.click("#start-quiz");
    assert.match(await page.innerText("#status"), /문제가 없습니다/);
    assert.equal(await counter(), first);
    await page.click("#next-question");
    assert.notEqual(await counter(), first);
    await page.selectOption("#level", "4");
    await page.selectOption("#category", "identity");
    await page.click("#start-quiz");
    assert.match(await page.innerText("#status"), /문제가 없습니다/);
    await page.click("button.answer");
    assert(await page.isVisible("#next-question"));
  },
};
