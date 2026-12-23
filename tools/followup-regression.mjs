// Run each check from the app root in a fresh Playwright browser context.
import assert from "node:assert/strict";

import {ELEMENTS} from "../dist/src/elements.js";

async function practice(page) {
  await page.locator("[data-tab=practice]").click();
  await page.locator("#level").selectOption("1");
  await page.locator("#category").selectOption("identity");
  await page.locator("#start-quiz").click();
}
async function solve(page,correct) {
  const question=await page.locator(".question").innerText();
  const el=ELEMENTS.find(e => question===e.name+"의 원소 기호는?" ||
    question.startsWith(e.symbol+"("+e.name+")") || question.includes("전자배치가 "+e.configuration+"일 때"));
  assert.ok(el,question);
  const expected=question.includes("기호는")?el.symbol:question.includes("전자배치가")?
    el.symbol+" · "+el.name:el.period+"주기 · "+el.group+"족";
  const options=await page.locator(".answer span").allTextContents();
  assert.ok(options.includes(expected));
  await page.locator(".answer").nth(options.findIndex(o=>(o===expected)===correct)).click();
  assert.equal((await page.locator(".explanation strong").innerText())==="정답입니다.",correct);
}

export const checks = {
  async F04(page) {
    await page.locator("[data-tab=notebook]").click();
    page.removeAllListeners("dialog");
    page.on("dialog", d => d.accept());
    const record = {version:1,answered:3,correct:2,entries:[{z:14,errors:1,reviews:2}]};
    await page.locator("#import-record").setInputFiles({
      name:"practice.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(record))
    });
    await page.locator("#review-elements button").waitFor();
    await page.locator("#review-elements button").click();
    await page.getByRole("button",{name:"이 원소 복습"}).click();
    await solve(page, false);
    await page.locator("[data-tab=notebook]").click();
    await page.locator("#review-elements").getByText(/오답 2/).waitFor();
    const due = () => page.locator("#record-stats strong").last().innerText();
    assert.equal(await due(), "1", "previous correct answers cannot offset a new mistake");
    await page.reload();
    await page.locator("[data-tab=notebook]").click();
    assert.equal(await due(), "1");
    await page.locator("[data-tab=practice]").click();
    await page.locator("#review-quiz").click();
    await solve(page,true);
    await page.locator("[data-tab=notebook]").click();
    await page.locator("#review-elements").getByText(/정답 3/).waitFor();
    assert.equal(await due(), "0");
  },
  async F05(page) {
    await practice(page);
    for(let n=1;n<=12;n++){
      await solve(page,true);
      assert.match(await page.locator(".quiz-top").innerText(),new RegExp("맞힌 문제 "+n+"$"));
      const width = await page.locator(".quiz-track span").evaluate(el => parseFloat(el.style.width));
      assert.ok(Math.abs(width - n*100/12)<0.01);
      await page.locator("#next-question").click();
    }
    assert.equal(await page.locator(".result-score").innerText(), "12 / 12");
  },
  async F06(page) {
    await page.setViewportSize({width:390,height:844});
    await practice(page);
    await page.locator(".answer").first().focus();
    await page.keyboard.press("1");
    const visible = sel => page.locator(sel).evaluate(el => {
      const r=el.getBoundingClientRect();
      return r.top>=0 && r.bottom<=innerHeight;
    });
    assert.ok(await visible(".explanation strong"), "reveal feedback on a narrow screen");
    assert.ok(await visible("#next-question"));
    await page.keyboard.press("Enter");
    assert.ok(await page.locator(".question:focus,.answer:focus").count());
    assert.ok(await visible(".question"));
  },
};
