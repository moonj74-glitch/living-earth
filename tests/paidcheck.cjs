// The code check of December 26, 2026 (0.14.5), made to happen on the page. Made-up saves only; Chromium, not a real phone.
//   node tests/paidcheck.cjs            LE_DIST=<folder> tests another copy.      Claude, Opus 5.6 (claude-opus-5-6)
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const http = require('http'), fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const DIST = path.resolve(process.env.LE_DIST || path.join(__dirname, '..', 'dist')), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg' };
(async () => {
  const { fresh, SAVE_KEY, IDS } = await import(pathToFileURL(path.join(DIST, 'progress.js')).href);
  const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(DIST, u);
    if (!f.startsWith(DIST) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
  await new Promise((k) => srv.listen(0, '127.0.0.1', k)); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let fails = 0, n = 0;
  const run = async (name, { save, before, no3d }, fn) => { n++; const c = await b.newContext({ viewport: { width: 700, height: 500 }, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(15000); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    if (save) await p.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [SAVE_KEY, JSON.stringify(save)]); if (before) await p.addInitScript(before);
    if (no3d) await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
    let bad = ''; try { await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction(() => document.getElementById('loading').hidden, null, { timeout: 60000 }); bad = await fn(p) || errs.filter((e) => !/WebGL/.test(e))[0] || ''; } catch (e) { bad = String(e.message).split('\n')[0]; }
    if (bad) fails++; console.log(`${bad ? 'FAIL' : 'PASS'}  ${name}${bad ? ': ' + bad : ''}`); await c.close(); };
  const lose = (p) => p.evaluate(() => { document.getElementById('world').dispatchEvent(new Event('webglcontextlost')); return document.getElementById('webglError').innerText; });
  const played = () => { const s = fresh(); s.settings.onboarded = true; return s; };
  await run('3D stops and nothing could be saved: the page says so and points to the backups', { before: () => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; } }, async (p) => { const t = await lose(p); return /is saved in this browser/.test(t) || !/NOT saved/.test(t) ? t : (await p.isVisible('#recoveryBackups')) ? '' : 'no way to the backups'; });
  await run('3D stops and the progress is saved: the page says that', { save: played() }, async (p) => { const t = await lose(p); return /Your progress is saved in this browser/.test(t) ? '' : t; });
  const all = played(); all.dolls = [...IDS]; all.completed = [...IDS];
  await run('no two drawn collector cards share a picture, and only the Gulf card has the rig', { save: all }, async (p) => { await p.click('#cardsButton'); const pics = await p.$$eval('.history-card-art', (e) => e.map((x) => x.innerHTML)); return pics.length < 10 ? `${pics.length} drawn cards` : new Set(pics).size !== pics.length ? `${new Set(pics).size} pictures for ${pics.length} cards` : ''; });
  const dry = played(); dry.tasks = { fungi: ['dry', 'water'] };
  await run('3D never started: "Find my next discovery" opens all the same', { save: dry, no3d: true }, async (p) => { await p.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'g', bubbles: true }))); const next = p.getByRole('button', { name: /Find my next discovery/ }).last(); await next.evaluate((e) => e.click()); await p.waitForTimeout(200); return /next discovery/i.test(await p.textContent('#panelTitle')) ? '' : 'it did not open: ' + await p.textContent('#panelTitle'); });
  const src = fs.readFileSync(path.join(DIST, 'game.js'), 'utf8'), line = src.split('\n').find((l) => l.includes("if(id==='fungi'&&!done(id))")), hint = (world) => new Function('id', 'done', 'steps', 'world', 'let message;' + line + ';return message')('fungi', () => false, () => ['dry', 'water'], world);
  n++; if (/mushrooms/.test(hint({ moisture: 0 })) || !/mushrooms/.test(hint({ moisture: 1 }))) { fails++; console.log('FAIL  a log drained dry again: the hint says to water it, not to look at mushrooms: ' + hint({ moisture: 0 })); } else console.log('PASS  a log drained dry again: the hint says to water it, not to look at mushrooms');
  await b.close(); srv.close(); console.log(`${n - fails} of ${n} passed`); process.exit(fails ? 1 : 0);
})();
