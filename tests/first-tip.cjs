// The first tip and the other-window notice never lie over the name of the place. Fresh made-up visit; Chromium, not a real phone.
//   node tests/first-tip.cjs
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const http = require('http'), fs = require('fs'), path = require('path');
const DIST = path.resolve(process.env.LE_DIST || path.join(__dirname, '..', 'dist')), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg' };
(async () => {
  const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(DIST, u);
    if (!f.startsWith(DIST) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
  await new Promise((k) => srv.listen(0, '127.0.0.1', k)); const b = await chromium.launch(); let fails = 0, n = 0; const errs = [];
  const check = (name, bad) => { n++; if (bad.length) fails++; console.log(`${bad.length ? 'FAIL' : 'PASS'}  ${name}${bad.length ? ': ' + bad.join(', ') : ''}`); };
  const covered = (id) => { const t = document.getElementById(id).getBoundingClientRect(), out = [];
    if (!t.width || t.left < 0 || t.right > innerWidth) out.push('the message leaves the screen');
    for (const k of ['placeNumber', 'placeTitle', 'placeDescription']) { const e = document.getElementById(k), g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(), s = getComputedStyle(e);
      if (s.visibility !== 'hidden' && s.display !== 'none' && r.width && r.right > t.left && r.left < t.right && r.bottom > t.top + 1 && r.top < t.bottom) out.push(k); } return out; };
  for (const [w, h, touch] of [[320, 568, 1], [390, 844, 1], [844, 390, 1], [768, 1024, 1], [1000, 620, 0], [1280, 800, 0]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: !!touch, hasTouch: !!touch, serviceWorkers: 'block' }), p = await c.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction(() => !document.getElementById('guideTip').hidden, null, { timeout: 60000 }); await p.waitForTimeout(400);
    check(`${w} x ${h}, the first tip`, await p.evaluate(covered, 'guideTip'));
    await p.click('#guideTipClose'); await p.waitForTimeout(200);
    check(`${w} x ${h}, closed: the lines under the name are there again`, await p.evaluate(() => getComputedStyle(document.getElementById('placeDescription')).visibility === 'hidden' ? ['still hidden'] : []));
    await p.evaluate(() => { document.getElementById('conflictNotice').hidden = false; });
    check(`${w} x ${h}, the other-window notice`, await p.evaluate(covered, 'conflictNotice')); await c.close();
  }
  check('no page errors', errs); await b.close(); srv.close(); console.log(fails ? `${fails} of ${n} FAILED` : `ALL ${n} PASS`); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
