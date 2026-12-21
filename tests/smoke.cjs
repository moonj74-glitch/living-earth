// Current-version smoke test for Living Earth (Vibe Code, 2026-12-20).
// Selectors verified against dist/index.html and tests/journey.cjs / journal.cjs at df95aa12+.
// The obsolete pre-rewrite smoke is preserved as tests/smoke-legacy.cjs (historical; do not run).
// Replaced/removed functionality: old #monarch3d specimen canvas, #mapButton, #modalBackdrop,
// #rotateRight/#zoomIn/#showPhoto/#showModel/#modelPanel/#photoPanel/#backWorld are gone from the
// current UI; current equivalents: #world canvas (WebGL), #mapToggle/#mapNav/#mapChoices,
// #journalButton/#panel/#panelBody, #settingsButton, #toolbelt/#joystick (mobile), save key
// localStorage 'living-earth-regions-v5' with #exportSave/#importSave in settings.
// Run: LE_DIST=dist node tests/smoke.cjs   (or LE_URL=http://127.0.0.1:8080/ to use an existing server)
const { chromium, devices } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const DIST = path.resolve(process.env.LE_DIST || path.join(__dirname, '..', 'dist'));

async function serve() {
  if (process.env.LE_URL) return { url: process.env.LE_URL.replace(/\/$/, '') + '/', close: () => {} };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'le-smoke-'));
  for (const f of fs.readdirSync(DIST)) fs.copyFileSync(path.join(DIST, f), path.join(dir, f));
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.txt': 'text/plain' };
  const server = http.createServer((req, res) => {
    let u = decodeURIComponent(req.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html';
    const f = path.join(dir, path.normalize(u));
    if (!f.startsWith(dir) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${server.address().port}/`, close: () => { server.close(); fs.rmSync(dir, { recursive: true, force: true }); } };
}

(async () => {
  const errors = [];
  const check = (c, m) => { console.log((c ? 'ok: ' : 'FAIL: ') + m); if (!c) errors.push(m); return c; };
  const srv = await serve();
  const browser = await chromium.launch();
  try {
    // --- desktop boot + WebGL ---
    const ctx = await browser.newContext({ viewport: { width: 1024, height: 640 } });
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push('PAGEERR ' + e.message));
    await page.goto(srv.url, { waitUntil: 'domcontentloaded' });
    await page.locator('#loading').waitFor({ state: 'hidden', timeout: 30000 });
    check(await page.locator('#webglError').isHidden(), 'boot: loading finished, no WebGL error');
    check((await page.title()) === 'Living Earth · Little Wonders', 'boot: current title is "Living Earth · Little Wonders"');
    check(await page.locator('#world').isVisible(), 'render: #world canvas visible');
    const gl = await page.locator('#world').evaluate(c => {
      const g = c.getContext('webgl2') || c.getContext('webgl');
      return g ? { w: c.width, h: c.height, renderer: g.getParameter(g.RENDERER) } : null;
    });
    check(!!gl && gl.w > 0 && gl.h > 0, `render: WebGL context live on #world (${gl && gl.w}x${gl && gl.h}, ${gl && String(gl.renderer).slice(0, 40)})`);
    check((await page.locator('#worldLabels .world-label:not([hidden])').count()) > 0, 'render: world labels present in DOM');
    await page.screenshot({ path: path.join(os.tmpdir(), 'le-smoke-desktop.png') }); // saved render artifact
    // --- current interactions ---
    await page.locator('#mapToggle').click();
    check(await page.locator('#mapNav').isVisible(), 'interaction: #mapToggle opens #mapNav map');
    await page.locator('#mapToggle').click();
    await page.locator('#journalButton').click();
    check(await page.locator('#panel').isVisible() && (await page.locator('#panelTitle').textContent()).length > 0, 'interaction: #journalButton opens #panel with #panelTitle');
    await page.locator('#panelClose').click();
    await page.locator('#settingsButton').click();
    check(await page.locator('#panel').isVisible() && (await page.locator('#exportSave').count()) === 1, 'interaction: #settingsButton opens settings with #exportSave');
    // --- small genuine save + reload via current save key ---
    const before = await page.evaluate(() => localStorage.getItem('living-earth-regions-v5'));
    await page.reload();
    await page.locator('#loading').waitFor({ state: 'hidden', timeout: 30000 });
    const after = await page.evaluate(() => localStorage.getItem('living-earth-regions-v5'));
    check(before === after && before !== null, 'save/reload: localStorage living-earth-regions-v5 persists across reload');
    await ctx.close();
    // --- mobile layout ---
    const mctx = await browser.newContext({ ...devices['iPhone 13'] });
    const mp = await mctx.newPage();
    mp.on('pageerror', e => errors.push('MOBILE PAGEERR ' + e.message));
    await mp.goto(srv.url, { waitUntil: 'domcontentloaded' });
    await mp.locator('#loading').waitFor({ state: 'hidden', timeout: 30000 });
    check(await mp.locator('#webglError').isHidden(), 'mobile: boots without WebGL error on iPhone 13 viewport');
    check(await mp.locator('#world').isVisible(), 'mobile: #world visible');
    check((await mp.locator('#joystick').count()) === 1 && (await mp.locator('#toolbelt').count()) === 1, 'mobile: #joystick and #toolbelt present');
    await mctx.close();
  } finally {
    await browser.close(); srv.close();
  }
  console.log('\n' + (errors.join('\n') || 'NO ERRORS'));
  if (errors.length) process.exitCode = 1;
})().catch(e => { console.log('CRASH', e.stack); process.exit(1); });
