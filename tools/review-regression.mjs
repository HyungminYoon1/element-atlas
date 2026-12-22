// Run each check with a fresh Playwright page at the app root.
import assert from "node:assert/strict";

export const checks = {
  async R07(page) {
    await page.locator("[data-tab=explore]").click();
    await page.locator('#periodic-table [data-z="2"]').first().focus();
    await page.evaluate(() => {
      window.consumed = [];
      window.addEventListener("keydown", event => {
        if (event.key === "ArrowLeft" || event.code === "KeyR") window.consumed.push(event.defaultPrevented);
      });
    });
    await page.keyboard.press("Alt+ArrowLeft");
    await page.keyboard.press("Control+ArrowLeft");
    await page.keyboard.press("Meta+ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    assert.deepEqual(await page.evaluate(() => window.consumed), [false, false, false, true]);
  },
  async R14(page) {
    await page.locator("[data-tab=explore]").click();
    const items = page.locator("#periodic-table [data-z]");
    assert.equal(await items.count(), 118);
    assert.equal(await items.evaluateAll(nodes => nodes.filter(el => el.tabIndex === 0).length), 1);
    await items.first().focus();
    await page.keyboard.press("ArrowRight");
    assert.ok(await items.nth(1).evaluate(el => el === document.activeElement));
    await page.keyboard.press("Tab");
    assert.ok(await items.evaluateAll(nodes => !nodes.includes(document.activeElement)));
    await page.keyboard.press("Shift+Tab");
    assert.ok(await items.nth(1).evaluate(el => el === document.activeElement));
  },
  async R16(page) {
    const links = page.locator('a[href="https://hyungminyoon1.github.io/web-lab/"]');
    assert.ok(await links.count() > 0);
    for (const link of await links.all()) {
      assert.equal(await link.getAttribute("target"), "_blank");
      assert.match(await link.getAttribute("rel"), /noopener/);
      assert.match(await link.getAttribute("aria-label"), /새 탭/);
    }
    const popup = page.waitForEvent("popup");
    await links.first().click();
    const gallery = await popup;
    await gallery.waitForURL("https://hyungminyoon1.github.io/web-lab/");
    assert.ok(await gallery.locator("#catalog-search").isVisible());
    assert.equal(await gallery.evaluate(() => window.opener), null);
    await gallery.close();
  },
};
