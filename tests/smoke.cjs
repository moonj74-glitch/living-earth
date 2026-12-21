// Current-version smoke test for Living Earth (Vibe Code, 2026-12-20, rev 2).
// Selectors verified against dist/index.html + dist/game.js and tests/journey.cjs/journal.cjs at df95aa12+.
// Legacy pre-rewrite smoke: tests/smoke-legacy.cjs (historical; do not run).
// Replaced/removed functionality: #monarch3d, #mapButton, #modalBackdrop, #rotateRight/#zoomIn/
// #showPhoto/#showModel/#modelPanel/#photoPanel/#backWorld are obsolete; current: #world (WebGL),
// #mapToggle/#mapNav/#mapChoices, #journalButton/#panel, #settingsButton/#motionSetting/#exportSave,
// save key localStorage 'living-earth-regions-v5' (read-only assertions; no direct writes).
// Run: node tests/smoke.cjs  (serves dist/ directly on a private loopback; or LE_URL=http://127.0.0.1:8080/)
const { chromium, devices } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const DIST = path.resolve(process.env.LE_DIST || path.join(__dirname, '..', 'dist'));
const SAVE_KEY = 'living-earth-regions-v5';

async function serve() {
  if (process.env.LE_URL) return { url: process.env.LE_URL.replace(/\/$/, '') + '/', close: () => {} };
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.txt': 'text/plain', '.md': 'text/plain' };
  const root = fs.realpathSync(DIST);
  const server = http.createServer((req, res) => {
    let u = decodeURIComponent(req.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html';
    const f = fs.realpathSync(path.join(root, path.normalize(u))); // safe boundary: resolved path must stay under dist
    if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() };
}

(async () => {
  const errors = [];
  const check = (c, m) => { console.log((c ? 'ok: ' : 'FAIL: ') + m); if (!c) errors.push(m); return c; };
  const srv = await serve();
  const shot = path.join(os.tmpdir(), `le-smoke-desktop-${process.pid}-${Date.now()}.png`);
  const browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: 1024, height: 640 } });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push('PAGEERR ' + e.message));
    await page.goto(srv.url, { waitUntil: 'domcontentloaded' });
    await page.locator('#loading').waitFor({ state: 'hidden', timeout: 30000 });
    check(await page.locator('#webglError').isHidden(), 'boot: loading finished, no WebGL error');
    check((await page.title()) === 'Living Earth · Little Wonders', 'boot: current title');
    check(await page.locator('#world').isVisible(), 'render: #world canvas visible');
    const gl = await page.locator('#world').evaluate(c => {
      const g = c.getContext('webgl2') || c.getContext('webgl');
      return g ? { w: c.width, h: c.height, renderer: String(g.getParameter(g.RENDERER)) } : null;
    });
    check(!!gl && gl.w > 0 && gl.h > 0, `render: live WebGL context on #world (${gl && gl.w}x${gl && gl.h}, ${gl && gl.renderer.slice(0, 40)})`);
    check((await page.locator('#worldLabels .world-label:not([hidden])').count()) > 0, 'render: world labels in DOM');
    await page.screenshot({ path: shot });
    // map: #mapNav is always visible; #mapChoices toggles
    await page.locator('#mapToggle').click();
    check(await page.locator('#mapChoices').isVisible(), 'map: #mapChoices visible after open');
    await page.locator('#mapToggle').click();
    check(await page.locator('#mapChoices').isHidden(), 'map: #mapChoices hidden after close');
    // journal + settings panels
    await page.locator('#journalButton').click();
    check(await page.locator('#panel').isVisible() && (await page.locator('#panelTitle').textContent()).length > 0, 'interaction: journal panel opens with title');
    await page.locator('#panelClose').click();
    // genuine settings change via UI: toggle Reduce motion, wait for local save
    await page.locator('#settingsButton').click();
    await page.locator('#motionSetting').click();
    await page.waitForFunction(() => document.getElementById('saveStatus').textContent === 'Saved locally', null, { timeout: 5000 });
    const stored1 = JSON.parse(await page.evaluate(k => localStorage.getItem(k), SAVE_KEY));
    check(stored1 && stored1.settings && stored1.settings.reducedMotion === true, 'save: toggling #motionSetting persisted settings.reducedMotion=true');
    check(await page.locator('#motionSetting').isChecked(), 'save: checkbox reflects change in UI');
    // reload and confirm stored value AND checkbox after reopening settings (no direct localStorage writes)
    await page.reload();
    await page.locator('#loading').waitFor({ state: 'hidden', timeout: 30000 });
    const stored2 = JSON.parse(await page.evaluate(k => localStorage.getItem(k), SAVE_KEY));
    check(stored2 && stored2.settings && stored2.settings.reducedMotion === true, 'save/reload: stored reducedMotion survives reload');
    await page.locator('#settingsButton').click();
    check(await page.locator('#motionSetting').isChecked(), 'save/reload: reopened settings show Reduce motion checked');
    await page.locator('#panelClose').click();
    await ctx.close();
    // mobile: boot + no horizontal overflow
    const mctx = await browser.newContext({ ...devices['iPhone 13'] });
    const mp = await mctx.newPage();
    mp.on('pageerror', e => errors.push('MOBILE PAGEERR ' + e.message));
    await mp.goto(srv.url, { waitUntil: 'domcontentloaded' });
    await mp.locator('#loading').waitFor({ state: 'hidden', timeout: 30000 });
    check(await mp.locator('#webglError').isHidden(), 'mobile: boots without WebGL error (iPhone 13)');
    check(await mp.locator('#world').isVisible(), 'mobile: #world visible');
    check((await mp.locator('#joystick').count()) === 1 && (await mp.locator('#toolbelt').count()) === 1, 'mobile: #joystick and #toolbelt present');
    const overflow = await mp.evaluate(() => document.scrollingElement.scrollWidth - window.innerWidth);
    check(overflow <= 0, `mobile: no horizontal overflow (scrollWidth-innerWidth=${overflow})`);
    await mctx.close();
  } finally {
    await browser.close(); srv.close();
  }
  console.log('\n' + (errors.join('\n') || 'NO ERRORS'));
  if (errors.length) process.exitCode = 1;
})().catch(e => { console.log('CRASH', e.stack); process.exit(1); });
