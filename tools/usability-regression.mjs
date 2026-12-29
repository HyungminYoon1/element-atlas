// Run each check on a freshly loaded app in an isolated Playwright context.
import assert from "node:assert/strict";

export const checks = {
  async R08(page) {
    await page.click("[data-tab=practice]");
    await page.click("#start-quiz");
    const question = await page.textContent("#quiz");
    await page.click("[data-tab=explore]");
    await page.fill("#search","oxygen");
    await page.click('[data-z="8"]');
    const review = page.getByRole("button", {name:"이 원소 복습"});
    const prompts = [];
    page.removeAllListeners("dialog");
    page.on("dialog", d => { prompts.push(d.message()); return prompts.length === 1 ? d.dismiss() : d.accept(); });
    await review.click();
    assert.equal(prompts.length,1);
    assert.equal(await page.isVisible("#element-dialog"),true);
    assert.equal(await page.inputValue("#search"),"oxygen");
    assert.equal(await page.textContent("#quiz"),question);
    assert.equal(await review.evaluate(el => document.activeElement === el),true);
    await review.click();
    assert.equal(await page.isVisible("#element-dialog"),false);
    assert.equal(await page.isVisible("#practice"),true);
    assert.equal(await page.evaluate(() => document.querySelector("#quiz").contains(document.activeElement)),true);
  },
  async M04(page) {
    await page.click("[data-tab=explore]");
    await page.fill("#search", "oxygen");
    for (const id of ["featured","open-match"]) {
      const trigger = page.locator("#" + id);
      await trigger.waitFor({state:"visible"});
      // WebKit touch activation does not necessarily focus the tapped button.
      await trigger.evaluate(button => { document.activeElement.blur(); button.click(); });
      await page.locator("dialog[open]").waitFor({state:"visible"});
      await page.keyboard.press("Escape");
      await page.locator("dialog[open]").waitFor({state:"detached"});
      await page.evaluate(() => new Promise(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));
      assert.equal(await page.evaluate(() => document.activeElement.id), id);
    }
  },
  async L03(page) {
    const key = "element-atlas-practice-v1";
    const read = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
    await page.click("[data-tab=practice]");
    await page.click("#start-quiz");
    await page.locator(".answer").first().click();
    await page.waitForFunction(k => JSON.parse(localStorage.getItem(k))?.answered === 1, key);
    const backup = await read();
    await page.click("#next-question");
    await page.locator(".answer").first().click();
    await page.waitForFunction(k => JSON.parse(localStorage.getItem(k))?.answered === 2, key);
    const latest = await read();
    await page.click("[data-tab=notebook]");
    const restore = () => page.locator("#import-record").setInputFiles({
      name:"record.json", mimeType:"application/json", buffer:Buffer.from(JSON.stringify(backup))
    });
    await page.evaluate(([key, first, next]) => {
      localStorage.setItem(key, JSON.stringify(first));
      window.confirm = () => { localStorage.setItem(key, JSON.stringify(next)); return true; };
    }, [key, backup, latest]);
    await restore();
    await page.waitForFunction(() => document.querySelector("#record-stats strong").textContent === "1" ||
      document.body.innerText.includes("기록이 바뀌어"));
    assert.deepEqual(await read(), latest);
    assert.equal(await page.innerText("#record-stats strong"), "2");
    await page.evaluate(() => { window.confirm = () => true; });
    await restore();
    await page.waitForFunction(k => JSON.parse(localStorage.getItem(k))?.answered === 1, key);
    assert.deepEqual(await read(), backup);
  },
  async K04(page) {
    const key = "element-atlas-practice-v1";
    const clear = page.locator("#reset-record");
    const read = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
    const answer = async () => {
      await page.click("[data-tab=practice]");
      await page.click("#start-quiz");
      await page.locator(".answer").first().click();
    };
    await answer();
    await page.waitForFunction(k => JSON.parse(localStorage.getItem(k))?.answered===1,key);
    const initial = await read();
    await page.reload();
    await answer();
    await page.waitForFunction(k => JSON.parse(localStorage.getItem(k))?.answered===2,key);
    const latest = await read();
    await page.evaluate(([k,v]) => localStorage.setItem(k,JSON.stringify(v)),[key,initial]);
    await page.reload();
    await page.click("[data-tab=notebook]");
    await page.evaluate(([k,v]) => {
      window.confirm = () => { localStorage.setItem(k,JSON.stringify(v)); return true; };
    },[key,latest]);
    await clear.click();
    await page.waitForFunction(k => JSON.parse(localStorage.getItem(k))?.answered===0 ||
      document.body.innerText.includes("기록이 바뀌어"),key);
    assert.deepEqual(await read(),latest);
    await page.evaluate(() => { window.confirm=()=>true; });
    await clear.click();
    await page.waitForFunction(k => JSON.parse(localStorage.getItem(k))?.answered===0,key);
  },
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
