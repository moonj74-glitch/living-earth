// Focused browser check for the 0.9 field journal (LE SETUPv21): Explore -> Find my next discovery ->
// grouped activities with their existing hints -> a destination -> Show me there / Back to exploring.
// Synthetic save only (fresh browser profile, never the player's own saves); not a full campaign.
//   py -3 -m http.server 8123 --bind 127.0.0.1 --directory dist
//   node tests/journal.cjs desktop      (or: iphone)
const {chromium,devices}=require('playwright');
const assert=require('assert'),path=require('path');
const mode=process.argv[2]||'desktop',url=process.env.JOURNEY_URL||'http://localhost:8123/index.html',KEY='living-earth-regions-v5';
const step=msg=>console.log('PASS: '+msg);

(async()=>{
 const {fresh,ACTION_IDS,IDS,validateSave}=await import(require('url').pathToFileURL(path.join(__dirname,'../dist/progress.js')).href);
 // Garden done and collected, wetland done (thank-you waiting), desert and meadow part-way, everything else untouched.
 const seed=fresh();seed.tools=['shovel','wateringcan'];
 seed.tasks.garden=[...ACTION_IDS.garden];seed.tasks.wetland=[...ACTION_IDS.wetland];seed.completed=['garden','wetland'];seed.dolls=['garden'];
 seed.tasks.desert=ACTION_IDS.desert.slice(0,1);seed.tasks.meadow=['observe'];
 validateSave(structuredClone(seed));
 const browser=await chromium.launch();
 const context=await browser.newContext(mode==='iphone'?{...devices['iPhone 13'],deviceScaleFactor:1}:{viewport:{width:1024,height:640}});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 const tap=l=>mode==='iphone'?l.tap():l.click(),text=id=>page.locator('#'+id).textContent();
 const keep=async()=>{const v=JSON.parse(await page.evaluate(k=>localStorage.getItem(k),KEY));return JSON.stringify([v.completed,v.tasks,v.dolls,v.placements,v.rotations,v.tools,v.barrow]);};
 await page.goto(new URL('vendor/THREE-LICENSE.txt',url).href);await page.evaluate(([k,v])=>{localStorage.clear();localStorage.setItem(k,v);},[KEY,JSON.stringify(seed)]);
 await page.goto(url);await page.locator('#loading').waitFor({state:'hidden',timeout:30000});
 const before=await keep();
 const openJournal=async()=>{await tap(page.locator('#mapToggle'));const j=page.locator('#journalChoice');await j.waitFor({state:'visible'});assert.match(await j.textContent(),new RegExp('2 of '+IDS.length+' places helped'));await tap(j);await page.locator('#panelTitle').filter({hasText:'Find my next discovery'}).waitFor({timeout:20000});};
 const entry=id=>page.locator(`#panelBody [data-journal="${id}"]`);

 // 1. The journal groups every activity by state, each with its existing hint title.
 await openJournal();
 const groups=await page.evaluate(()=>[...document.querySelectorAll('#panelBody h3')].map(h=>[h.textContent,[...h.nextElementSibling.querySelectorAll('[data-journal]')].map(b=>b.dataset.journal)]));
 const byName=Object.fromEntries(groups);
 assert.deepEqual(groups.map(g=>g[0]),['In progress','Not started yet','Thank-yous waiting','Places you’ve helped']);
 assert.deepEqual(byName['In progress'].sort(),['desert','meadow']);assert.deepEqual(byName['Thank-yous waiting'],['wetland']);assert.deepEqual(byName['Places you’ve helped'],['garden']);
 assert.deepEqual(groups.flatMap(g=>g[1]).sort(),[...IDS].sort(),'every activity listed exactly once');
 assert.match(await entry('wetland').textContent(),/Pick up your little wonder/);
 step('journal lists all '+IDS.length+' activities once, grouped as in progress / not started / thank-you waiting / helped');

 // 2. A destination shows its region and hint; Back to journal returns; a helped habitat mentions its return visit.
 await tap(entry('garden'));await page.locator('#journalBack').waitFor({state:'visible'});
 assert.match(await text('panelBody'),/Come back here to see what your help changed\./);
 await tap(page.locator('#journalBack'));await entry('desert').waitFor({state:'visible'});
 step('destination view opens and Back to journal returns; helped habitats point to their return visit');

 // 3. Escape returns to exploration with focus on the world.
 await page.keyboard.press('Escape');await page.locator('#panelBackdrop').waitFor({state:'hidden'});
 assert.equal(await page.evaluate(()=>document.activeElement.id),'world','focus back on the world');
 step('Escape closes the journal and returns focus to exploration');

 // 4. Keyboard: choose the desert and Show me there; the objective shows the same hint the journal did.
 await openJournal();await entry('desert').focus();await page.keyboard.press('Enter');await page.locator('#journalGo').waitFor({state:'visible'});
 assert.match(await page.locator('#panelBody .journal-where').textContent(),/^Map area: Desert Wash/);
 const hintTitle=await page.locator('#panelBody p strong').first().textContent();
 await page.locator('#journalGo').focus();await page.keyboard.press('Enter');await page.locator('#panelBackdrop').waitFor({state:'hidden'});
 await page.waitForFunction(t=>document.getElementById('objectiveTitle').textContent===t,hintTitle,{timeout:20000});
 assert.equal(await page.evaluate(()=>document.activeElement.id),'world');
 await openJournal();await tap(entry('desert'));assert.match(await page.locator('#panelBody .journal-where').textContent(),/You are here/);
 await tap(page.locator('#panelBody #journalExplore'));await page.locator('#panelBackdrop').waitFor({state:'hidden'});
 step('Show me there travels to the Desert Wash; the objective matches the journal hint; You are here shows; Back to exploring closes');

 // 5. From inside the cottage (where phones hide Explore), the field guide opens the journal; a destination leaves the cottage and arrives.
 await tap(page.locator('#collectionButton'));await page.locator('#leaveCottage').waitFor({state:'visible'});
 await tap(page.locator('#journalButton'));await tap(page.locator('#guideJournal'));await entry('wetland').waitFor({state:'visible'});await tap(entry('wetland'));await tap(page.locator('#journalGo'));await page.locator('#panelBackdrop').waitFor({state:'hidden'});
 await page.waitForFunction(()=>!document.body.classList.contains('in-cottage')&&document.getElementById('objectiveTitle').textContent==='Pick up your little wonder',null,{timeout:20000});
 step('from the cottage via the field guide, Show me there leaves the cottage and arrives at the wetland thank-you');

 // 6. Nothing was saved or changed by the journal.
 assert.equal(await keep(),before,'journal changes no progress');
 assert.deepEqual(errors,[],'no page errors');
 await browser.close();console.log(`PASS: ${mode} journal check complete.`);
})().catch(e=>{console.error('FAIL: '+(e.stack||e));process.exit(1);});
