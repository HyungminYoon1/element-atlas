// Run each check on a freshly loaded app in an isolated Playwright context.
import assert from "node:assert/strict";

export const checks = {
  async J12(page) {
    await page.getByRole("button",{name:"주기율표",exact:true}).click();
    const open = async name => {
      await page.fill("#search",name);
      await page.click("#open-match");
      await page.getByRole("button",{name:"비교에 추가"}).click();
    };
    for (const name of ["helium","oxygen","carbon"]) {
      await open(name);
      await page.click("#close-detail");
    }
    await open("iron");
    assert.equal(await page.locator(".compare-card").count(),3);
    assert.match(await page.innerText("#element-dialog"), /3개|3\s*\/\s*3/);
    assert.ok(await page.locator('#element-dialog [role="status"]').isVisible());
    await page.click("#close-detail");
    await page.locator(".compare-card button").first().click();
    await open("iron");
    assert.ok(await page.getByRole("button",{name:"비교에서 빼기"}).isVisible());
    assert.equal(await page.locator(".compare-card").count(),3);
  },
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
