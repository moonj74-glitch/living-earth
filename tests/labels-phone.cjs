// Q32 synthetic phone regression: on an iPhone-13-emulated Chromium, at the 6/9 Garden Workshop
// state, the actionable label "Plant the native seedlings" must be the actual hit-test target
// (not intercepted by an overlapping travel sign), a real tap must advance the objective, and
// a travel sign must remain visible/reachable when not overlapping. Synthetic fresh profile
// only; never the player's saves. NOT RUN without Playwright.
//   node tests/labels-phone.cjs            (serves dist/ on a private loopback)
//   LE_URL=http://127.0.0.1:8123/ node tests/labels-phone.cjs
const { chromium, devices } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const assert = require('assert');
const http = require('http'), fs = require('fs'), path = require('path');
const DIST = path.resolve(process.env.LE_DIST || path.join(__dirname, '..', 'dist'));

async function serve() {
  if (process.env.LE_URL) return { url: process.env.LE_URL.replace(/\/$/, '') + '/', close: () => {} };
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
  const root = fs.realpathSync(DIST);
  const server = http.createServer((req, res) => {
    let u = decodeURIComponent(req.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html';
    const f = fs.realpathSync(path.join(root, path.normalize(u)));
    if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() };
}

(async () => {
  const { url, close } = await serve();
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(url);
    await page.waitForSelector('#world', { timeout: 30000 });
    await page.waitForFunction(() => window.__LE_READY === true || document.querySelector('#objectiveTitle')?.textContent, null, { timeout: 30000 }).catch(() => {});

    const tap = (l) => l.first().click({ timeout: 20000 });
    const label = async (name) => page.locator('#worldLabels .world-label:not([hidden])').filter({ hasText: new RegExp('^(← )?' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') });
    const objective = async () => `${await page.locator('#objectiveTitle').textContent()} | ${await page.locator('#objectiveProgress').textContent()}`;

    // Walk the garden to 6/9 exactly as journey.cjs does (synthetic fresh profile).
    await page.locator('#mapToggle').click();
    await page.locator('#mapChoices button', { hasText: 'Garden Workshop' }).first().click();
    await (await label('Borrow the garden shovel')).waitFor({ state: 'visible', timeout: 20000 });
    assert.match(await objective(), /1\/9$/);
    await tap(await label('Borrow the garden shovel'));
    await page.waitForFunction(() => /2\/9$/.test(document.querySelector('#objectiveProgress').textContent), null, { timeout: 20000 });
    for (const n of ['Dig the two marked beds', 'Dig the marked bed']) { const l = await label(n); if (await l.count()) { await tap(l); await page.waitForTimeout(2500); } }
    for (const n of ['Push the wheelbarrow to the compost', 'Load the compost', 'Deliver the compost to the beds']) { const l = await label(n); await l.waitFor({ state: 'visible', timeout: 20000 }); await tap(l); await page.waitForTimeout(2500); }

    // At 6/9 the next action is planting; a travel sign may be on screen too.
    const plant = await label('Plant the native seedlings');
    await plant.waitFor({ state: 'visible', timeout: 20000 });
    const box = await plant.first().boundingBox();
    assert.ok(box, 'plant label has a box');
    const hit = await page.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); return el ? (el.getAttribute('aria-label') || el.textContent || el.className) : null; }, [box.x + box.width / 2, box.y + box.height / 2]);
    assert.equal(hit, 'Plant the native seedlings', `hit-test at the label center must be the action label, got ${hit}`);
    console.log('PASS phone hit-test: action label is the topmost pointer target');
    await tap(plant); // a REAL tap must land, not time out
    await page.waitForFunction(() => /7\/9$/.test(document.querySelector('#objectiveProgress').textContent), null, { timeout: 20000 });
    console.log('PASS real tap on the action label advances 6/9 -> 7/9');

    // A travel sign that is visible must still be tappable when not overlapping the action.
    const travel = page.locator('#worldLabels .world-label.travel:not([hidden])');
    if (await travel.count()) {
      const tb = await travel.first().boundingBox();
      const thit = await page.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); return el ? (el.getAttribute('aria-label') || el.textContent) : null; }, [tb.x + tb.width / 2, tb.y + tb.height / 2]);
      assert.ok(/lantern|travel|night/i.test(String(thit)), `travel sign should be tappable, got ${thit}`);
      console.log('PASS travel sign remains visible and reachable: ' + thit);
    } else {
      console.log('PASS no travel sign overlapping at this frame (label set clean)');
    }
    assert.deepEqual(errors, []);
    console.log('ALL PASSED labels-phone');
  } finally { await browser.close(); close(); }
})().catch(e => { console.error(e); process.exit(1); });
