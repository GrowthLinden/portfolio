const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const base = process.env.PORTFOLIO_URL || 'http://127.0.0.1:8000/';
const afterPreview = '**/reading/disguise-after-*.avif';

async function visiblePhoto(page, filename, label) {
  await page.waitForFunction(({filename, label}) => {
    const image = document.querySelector('#full-image');
    return image && !image.hidden && image.currentSrc.includes(filename)
      && image.alt.endsWith(label) && document.querySelector('#slide-details strong').textContent.includes(label);
  }, {filename, label});
}

async function rapidNavigation(browser, width) {
  const page = await browser.newPage({viewport: {width, height: 844}, deviceScaleFactor: 2});
  let release;
  const held = new Promise(resolve => { release = resolve; });
  await page.route(afterPreview, async route => { await held; await route.continue(); });
  const open = project => page.locator(`[data-project="${project}"] .text-action`).click();
  try {
    await page.goto(base);
    const preparingNext = page.waitForRequest(afterPreview);
    await open('disguise');
    await visiblePhoto(page, 'disguise-before-', '使用前');
    await preparingNext;
    await page.locator('#next').click();
    assert.match(await page.locator('#slide-details strong').innerText(), /2 \/ 3.*使用后/);
    assert.ok(await page.locator('#full-image').isHidden());
    const instant = page.locator('#zoom .gallery-quick');
    await instant.evaluate(img => img.decode());
    assert.match(await instant.getAttribute('alt'), /使用后$/);
    assert.match(await instant.getAttribute('src'), /^data:image\/webp;/);
    assert.ok(await instant.isVisible());
    assert.ok(await page.locator('#zoom').isEnabled());
    await page.keyboard.press('ArrowRight');
    await visiblePhoto(page, 'disguise-session-', '软件运行界面');
    await page.keyboard.press('ArrowLeft');
    await page.locator('#gallery .close').click();
    await open('almanac');
    await visiblePhoto(page, 'almanac-workbench-', '黄历与对话台');
    release();
    await page.waitForLoadState('networkidle');
    await visiblePhoto(page, 'almanac-workbench-', '黄历与对话台');
    await page.keyboard.press('Escape');
    await open('disguise');
    await page.locator('#next').click();
    await visiblePhoto(page, 'disguise-after-', '使用后');
    await page.locator('#zoom').click();
    await visiblePhoto(page, '/media/disguise-after.webp', '使用后');
    console.log(`${width}px: delayed response, rapid turns, project change and original zoom passed`);
  } finally {
    release();
    await page.close();
  }
}

async function failureAndRetry(browser) {
  const page = await browser.newPage();
  try {
    await page.addInitScript(() => Object.defineProperty(navigator, 'connection', {value: {saveData: true}}));
    const requested = [];
    page.on('request', request => requested.push(request.url()));
    await page.goto(base);
    await page.locator('[data-project="disguise"] .text-action').click();
    await visiblePhoto(page, 'disguise-before-', '使用前');
    await page.waitForLoadState('networkidle');
    assert.ok(!requested.some(url => url.includes('disguise-after-')));
    const allAfter = '**/disguise-after*.*';
    await page.route(allAfter, route => route.abort());
    await page.locator('#next').click();
    await page.locator('#retry-photo').waitFor();
    assert.match(await page.locator('#photo-status').innerText(), /使用后.*加载失败/);
    assert.ok(await page.locator('.gallery-quick').isVisible());
    assert.ok(await page.locator('#full-image').isHidden());
    await page.unroute(allAfter);
    await page.locator('#retry-photo').click();
    await visiblePhoto(page, 'disguise-after-', '使用后');
    console.log('Save-Data, preview/original failure and successful retry passed');
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({channel: 'chrome'});
  try {
    for (const width of [390, 1440]) await rapidNavigation(browser, width);
    await failureAndRetry(browser);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
