const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const base = process.env.PORTFOLIO_URL || 'http://127.0.0.1:8000/';
const afterPreview = '**/disguise-after*.webp';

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
    await visiblePhoto(page, 'disguise-before', '使用前');
    await preparingNext;
    await page.locator('#next').click();
    assert.match(await page.locator('#slide-details strong').innerText(), /2 \/ 3.*使用后/);
    assert.ok(await page.locator('#full-image').isHidden());
    const status = page.locator('#photo-status');
    assert.ok(await status.isVisible());
    assert.match(await status.innerText(), /正在加载.*使用后/);
    assert.equal(await status.evaluate(el => getComputedStyle(el, '::before').animationName), 'image-loading');
    assert.ok(await page.locator('#zoom').isDisabled());
    await page.keyboard.press('ArrowRight');
    await visiblePhoto(page, 'disguise-session', '软件运行界面');
    await page.keyboard.press('ArrowLeft');
    await page.locator('#gallery .close').click();
    await open('almanac');
    await visiblePhoto(page, 'almanac-demo-daily', '每日建议与依据');
    release();
    await page.waitForLoadState('networkidle');
    await visiblePhoto(page, 'almanac-demo-daily', '每日建议与依据');
    await page.locator('#zoom').click();
    await visiblePhoto(page, '/media/originals/almanac-demo-daily.png', '每日建议与依据');
    await page.locator('#next').click();
    await visiblePhoto(page, 'almanac-month', '月历选日');
    assert.match(await page.locator('#slide-details strong').innerText(), /2 \/ 2/);
    await page.keyboard.press('Escape');
    await open('disguise');
    await page.locator('#next').click();
    await visiblePhoto(page, 'disguise-after', '使用后');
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
    await visiblePhoto(page, 'disguise-before', '使用前');
    await page.waitForLoadState('networkidle');
    assert.ok(!requested.some(url => url.includes('disguise-after')));
    const allAfter = '**/disguise-after*.*';
    await page.route(allAfter, route => route.abort());
    await page.locator('#next').click();
    await page.locator('#retry-photo').waitFor();
    assert.match(await page.locator('#photo-status').innerText(), /使用后.*加载失败/);
    assert.equal(await page.locator('#photo-status').getAttribute('data-state'), 'error');
    assert.ok(await page.locator('#full-image').isHidden());
    await page.unroute(allAfter);
    await page.locator('#retry-photo').click();
    await visiblePhoto(page, 'disguise-after', '使用后');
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
