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
    await page.locator('#loading').waitFor({ state: 'hidden', timeout: 30000 });

    const tap = (l) => l.first().tap({ timeout: 20000 });
    const label = async (name) => page.locator('#worldLabels .world-label:not([hidden])').filter({ hasText: new RegExp('^(← )?' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') });
    const progress = () => page.locator('#objectiveProgress').textContent();
    // One garden step, exactly as tests/journey.cjs does it: tap the visible label, wait for the objective to move.
    const act = async (name, expect) => {
      const l = await label(name);
      await l.first().waitFor({ state: 'visible', timeout: 20000 });
      await tap(l);
      await page.waitForFunction((e) => document.querySelector('#objectiveProgress').textContent.endsWith(e), expect, { timeout: 45000 });
      console.log(`PASS ${name} -> ${expect}`);
    };

    // Walk the garden to 6/9 with the same labels and counts as journey.cjs (synthetic fresh profile).
    await page.locator('#mapToggle').tap();
    await page.locator('[data-place="garden"]').tap();
    await page.waitForTimeout(1500);
    assert.match(await progress(), /0\/9$/);
    await act('Borrow the garden shovel', '1/9');
    await act('Dig marked planting bed 1', '2/9');
    await act('Dig marked planting bed 2', '3/9');
    await act('Push the wheelbarrow', '4/9');
    await act('Load soil into the wheelbarrow', '5/9');
    await act('Tip soil beside the planting beds', '6/9');

    // At 6/9 the next action is planting; a travel sign may be on screen too.
    const plant = await label('Plant the native seedlings');
    await plant.first().waitFor({ state: 'visible', timeout: 20000 });
    const box = await plant.first().boundingBox();
    assert.ok(box, 'plant label has a box');
    const hit = await page.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); return el ? (el.getAttribute('aria-label') || el.textContent || el.className) : null; }, [box.x + box.width / 2, box.y + box.height / 2]);
    assert.equal(hit, 'Plant the native seedlings', `hit-test at the label center must be the action label, got ${hit}`);
    console.log('PASS phone hit-test: action label is the topmost pointer target');
    await tap(plant); // a REAL tap must land, not time out
    await page.waitForFunction(() => /7\/9$/.test(document.querySelector('#objectiveProgress').textContent), null, { timeout: 45000 });
    console.log('PASS real tap on the action label advances 6/9 -> 7/9');

    // A travel sign that is visible must still be tappable when not overlapping the action.
    const travel = page.locator('#worldLabels .world-label.travel:not([hidden])');
    if (await travel.count()) {
      const tb = await travel.first().boundingBox();
      const own = await travel.first().getAttribute('aria-label');
      const thit = await page.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); return el ? (el.getAttribute('aria-label') || el.textContent) : null; }, [tb.x + tb.width / 2, tb.y + tb.height / 2]);
      // The sign itself must be the topmost target at its own centre (sign names change by place, so compare with its own name).
      assert.equal(thit, own, `travel sign should be tappable, got ${thit}`);
      console.log('PASS travel sign remains visible and reachable: ' + thit);
    } else {
      console.log('PASS no travel sign overlapping at this frame (label set clean)');
    }
    assert.deepEqual(errors, []);
    console.log('ALL PASSED labels-phone');
  } finally { await browser.close(); close(); }
})().catch(e => { console.error(e); process.exit(1); });
