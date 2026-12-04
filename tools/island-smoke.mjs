// Run after npm run build; this checks the built visitor entry, not the dev server.
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { launchBrowser } from './lib/browser.mjs';

assert.ok(existsSync('dist/index.html'), 'Run npm run build first');
assert.ok(!existsSync('dist/gallery/index.html'), 'Workshop gallery must not be in the public build');
assert.ok(!existsSync('dist/move.html'), 'Workshop migration must not be in the public build');
assert.ok(!readdirSync('dist/assets').some(name => /^(discover-|grown-.*scenario)/.test(name)), 'Workshop scenarios must not be bundled');

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
const address = server.httpServer.address();
const base = `http://127.0.0.1:${address.port}`;
let browser;
try {
  browser = process.env.LC_CHROMIUM
    ? await chromium.launch({
        executablePath: process.env.LC_CHROMIUM,
        args: ['--no-sandbox', '--disable-dev-shm-usage', '--ignore-gpu-blocklist', '--enable-gpu',
          '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
      })
    : await launchBrowser();

  const cases = [
    { path: '/', name: 'desktop root', viewport: { width: 1152, height: 720 } },
    { path: '/?scenario=grown-harbour&seed=42&mischief=1#t=legacy', name: 'mobile with legacy overrides', viewport: { width: 390, height: 844 } },
  ];
  for (const { path, name, viewport } of cases.filter(c => !process.env.LC_ISLAND_CASE || c.name.startsWith(process.env.LC_ISLAND_CASE))) {
    const context = await browser.newContext({ viewport, locale: 'zh-CN', isMobile: viewport.width < 500, hasTouch: viewport.width < 500 });
    await context.addInitScript(() => {
      if (window.localStorage.getItem('little-city.town.v1') === null) {
        window.localStorage.setItem('little-city.town.v1', 'legacy-workshop-save');
      }
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base + path);
    await page.locator('.lc-loading').waitFor({ state: 'detached', timeout: 60_000 });
    await page.getByText('欢迎来到灯岛。', { exact: false }).waitFor({ state: 'visible' });
    if (process.env.LC_ISLAND_SHOTS) await page.screenshot({ path: `${process.env.LC_ISLAND_SHOTS}/${name.replaceAll(' ', '-')}.jpg`, timeout: 25_000 });
    await page.getByRole('button', { name: '去 Rustle' }).click();
    await page.getByText('Rustle 咖啡馆', { exact: true }).filter({ visible: true }).waitFor();
    await page.getByRole('button', { name: '关闭面板' }).click();
    await page.getByRole('button', { name: '打开小镇菜单' }).click();
    assert.equal(await page.getByRole('button', { name: '设置 / 编辑' }).count(), 0);
    assert.equal(await page.locator('.lc-corner:visible').count(), 0);
    assert.equal(await page.evaluate(() => window.__lc === undefined), true);
    await page.getByRole('button', { name: '保存小镇进度' }).click();
    await page.getByText('小镇进度已保存。', { exact: true }).waitFor();
    const checkpointExists = await page.evaluate(() =>
      window.localStorage.getItem('animal-town-v53:checkpoint:v1') !== null
      && window.localStorage.getItem('little-city.town.v1') === 'legacy-workshop-save');
    assert.equal(checkpointExists, true);
    const returning = await context.newPage();
    returning.on('pageerror', error => errors.push(error.message));
    await returning.goto(base + path, { waitUntil: 'domcontentloaded', timeout: 60_000 });
    await returning.locator('.lc-loading').waitFor({ state: 'detached', timeout: 60_000 });
    assert.equal(await returning.getByText('欢迎来到灯岛。', { exact: false }).count(), 0, 'The arrival prompt should not repeat for a saved visit');
    assert.deepEqual(errors, []);
    await context.close();
    console.log(`Lantern Island: ${name} passed`);
  }
} finally {
  await browser?.close();
  await new Promise((resolve, reject) => server.httpServer.close(error => error ? reject(error) : resolve()));
}
