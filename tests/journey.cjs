// Browser playthrough of the 0.6 player journey using only visible controls:
// Explore menu, tappable world labels and the toolbelt. Garden Workshop -> Wetlands
// arch -> wetland restoration -> Desert Wash -> Sea Ice Edge -> four rewards -> reload. Uses a fresh browser profile,
// never the player's own saves.
//
// Requires Playwright with Chromium, and dist/ served over HTTP:
//   npx http-server dist -p 8123 -c-1
//   node tests/journey.cjs desktop      (or: iphone)
// Optional: JOURNEY_URL, JOURNEY_SHOTS=<dir for screenshots>.
// Headless Chromium renders WebGL in software, often at 3-6 fps, so each step waits
// for the game's own feedback instead of a fixed delay. This is browser/emulation
// evidence only; it is not a physical iPhone, Safari or fun test.
const {chromium,devices}=require('playwright');
const assert=require('assert');
const fs=require('fs'),path=require('path');
const mode=process.argv[2]||'desktop',url=process.env.JOURNEY_URL||'http://localhost:8123/index.html',shots=process.env.JOURNEY_SHOTS;

(async()=>{
 const browser=await chromium.launch();
 const context=await browser.newContext(mode==='iphone'?{...devices['iPhone 13'],deviceScaleFactor:1}:{viewport:{width:1024,height:640}});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 let n=0;const snap=async name=>{if(!shots)return;fs.mkdirSync(shots,{recursive:true});await page.screenshot({path:path.join(shots,`${mode}-${String(++n).padStart(2,'0')}-${name}.png`)});};
 const text=id=>page.locator('#'+id).textContent();
 const objective=async()=>`${await text('objectiveTitle')} | ${await text('objectiveDetail')} | ${await text('objectiveProgress')}`;
 // The backup reminder (0.14) opens after a collectible and can sit on a label: close it first, as a player would.
 const tap=async l=>{const no=page.locator('#backupNudgeClose');if(await no.isVisible())await(mode==='iphone'?no.tap():no.click());return mode==='iphone'?l.tap():l.click();};
 const step=(msg)=>console.log('PASS: '+msg);

 async function label(name,expectProgress){
  // Exact match: Playwright's hasText is a case-insensitive substring match.
  const l=page.locator('#worldLabels .world-label:not([hidden])').filter({hasText:new RegExp('^(← )?'+name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')});
  await l.first().waitFor({state:'visible',timeout:20000}).catch(async()=>{await snap('missing');throw Error(`No visible label "${name}". Visible: ${JSON.stringify(await page.locator('#worldLabels .world-label:not([hidden])').allTextContents())}; objective: ${await objective()}`);});
  const was=await objective(),before=was+await text('toast');
  await tap(l.first());
  // Messages queue (0.14), so a change of message is not yet the step; when progress should move, wait for the progress itself.
  const moves=expectProgress&&!was.endsWith(expectProgress),dolls=await text('dollCount'),collects=name.startsWith('Collect ');
  for(let i=0;i<90&&(collects?await text('dollCount')===dolls:moves?!(await objective()).endsWith(expectProgress):(await objective()+await text('toast'))===before);i++)await page.waitForTimeout(500);
  const now=await objective();
  if(expectProgress)assert.ok(now.endsWith(expectProgress),`"${name}" should reach ${expectProgress}; saw ${now} / ${await text('toast')}`);
  step(`${name} -> ${now}`);
 }
 // A route sign walks first, and the objective can change on the way; wait for the new map section itself.
 async function arrive(re){await page.waitForFunction(r=>new RegExp(r).test(document.getElementById('placeNumber').textContent),re.source,{timeout:90000});}
 async function explore(id){await tap(page.locator('#mapToggle'));await tap(page.locator(`[data-place="${id}"]`));await page.waitForTimeout(1500);}
 async function equip(name){const b=page.locator('#toolChoices button[aria-pressed="false"]',{hasText:name});if(await b.count()){await tap(b.first());await page.waitForTimeout(500);}assert.match(await text('toolStatus'),new RegExp(name+' equipped'));}

 await page.goto(url);await page.locator('#loading').waitFor({state:'hidden',timeout:30000});
 assert.equal(await page.locator('#webglError').isHidden(),true,'WebGL park opened');
 await snap('start');
 await explore('garden');assert.match(await objective(),/0\/9$/);
 await label('Borrow the garden shovel','1/9');
 await label('Dig marked planting bed 1','2/9');
 await label('Dig marked planting bed 2','3/9');
 await label('Push the wheelbarrow','4/9');
 await label('Load soil into the wheelbarrow','5/9');
 assert.match(await objective(),/Push your loaded wheelbarrow/,'garden guidance stays on screen at the soil pile');
 await snap('loaded');
 await label('Tip soil beside the planting beds','6/9');
 await label('Plant the native seedlings','7/9');
 await label('Borrow the watering can','8/9');
 await label('Water the planting beds','✓');
 await label('Collect Garden crew doll');
 assert.equal(await text('dollCount'),'1/22');
 await explore('museum');await snap('museum');
 await label('Follow the boardwalk to Wetlands');
 await arrive(/WETLAND/);
 await label('Release rain into the wetland model','1/8');
 await label('Clear boardwalk litter 1','2/8');
 await label('Clear boardwalk litter 2','3/8');
 await equip('Shovel');
 await label('Dig marked restoration plot 1','4/8');
 await label('Plant reeds in plot 1','5/8');
 await label('Dig marked restoration plot 2','6/8');
 await label('Plant reeds in plot 2','7/8');
 await label('Compare water leaving the planted edge','✓');
 await label('Collect Wetland guardian frog');
 assert.equal(await text('dollCount'),'2/22');
 assert.match(await text('objectiveDetail'),/Home Park sign|Explore the world/,'wetland finish names the way home');
 await snap('wetland-done');
 if(mode==='iphone'){const o=await page.locator('#objective').boundingBox(),t=await page.locator('#toolbelt').boundingBox();assert.ok(t.y>=o.y+o.height,'toolbelt does not cover the objective on a phone');step('phone toolbelt sits below the objective');}
 // 0.6: Desert Wash and Sea Ice Edge, each through its Home Park arch.
 await explore('nectar');
 await label('Follow the trail to the Desert Wash');
 await arrive(/DESERT/);
 await label('Read the soil crust sign','0/9');
 await label('Borrow the binoculars','1/9');
 await label('Watch the tortoise through binoculars','2/9');
 await label('Try the open, sunny spot','2/9');
 await label('Choose the prepared plot in the shade','3/9');
 await label('Plant the saguaro seedling','4/9');
 await equip('Watering can');
 await label('Water the saguaro seedling','5/9');
 // Restart mid-task: the desert, its partial steps and tools come back after a reload.
 await page.reload();await page.locator('#loading').waitFor({state:'hidden',timeout:30000});
 assert.match(await text('placeNumber'),/DESERT/);assert.match(await objective(),/5\/9$/);step('reload mid-desert keeps the region and 5/9 steps');
 await label('Pour water on the demonstration tray','6/9');
 await label('Place model rock 1 in the tray','7/9');
 await label('Place model rock 2 in the tray','8/9');
 await label('Pour again and compare the runoff','✓');
 await label('Collect Saguaro sprout doll');
 assert.equal(await text('dollCount'),'3/22');await snap('desert-done');
 await label('Return to Home Park');await arrive(/HOME PARK/);
 await explore('river');
 await label('Follow the flags to the Sea Ice Edge');
 await arrive(/SEA ICE/);
 await label('Borrow the ice drill','1/8');
 await label('Lay the thin white card on ice block 1','2/8');
 await label('Lay the thin dark card on ice block 2','3/8');
 await label('Watch the matched ice blocks melt','4/8');
 await label('Drill at research station 1','5/8');
 await label('Drill at research station 2','6/8');
 await equip('Binoculars');
 await label('Watch the polar bear from the viewing hut','7/8');
 await label('Record findings in the field notebook','✓');
 await label('Collect Polar bear doll');
 assert.equal(await text('dollCount'),'4/22');await snap('ice-done');
 if(mode==='iphone'){const o=await page.locator('#objective').boundingBox(),t=await page.locator('#toolbelt').boundingBox();assert.ok(t.y>=o.y+o.height,'four-tool toolbelt still sits below the objective');step('phone toolbelt with four tools sits below the objective');}
 await explore('commons');assert.match(await text('placeNumber'),/HOME PARK/);step('returned to Home Park with all four rewards');
 const saved=await page.evaluate(()=>localStorage.getItem('living-earth-regions-v5'));
 await page.reload();await page.locator('#loading').waitFor({state:'hidden',timeout:30000});
 const s=JSON.parse(await page.evaluate(()=>localStorage.getItem('living-earth-regions-v5')));
 assert.deepEqual([...s.dolls].sort(),['desert','garden','ice','wetland']);assert.equal(await text('dollCount'),'4/22');assert.equal(s.position.region,'park');
 assert.deepEqual(s.completed.sort(),['desert','garden','ice','wetland']);assert.deepEqual([...s.tools].sort(),['binoculars','icedrill','shovel','wateringcan']);assert.ok(saved);
 await snap('reloaded');step('reload keeps all four rewards, four tools and Home Park position');
 // Real export, then restore into a fresh browser profile and restart it.
 await tap(page.locator('#settingsButton'));const [download]=await Promise.all([page.waitForEvent('download'),tap(page.locator('#exportSave'))]);const file=await download.path();const exported=JSON.parse(fs.readFileSync(file,'utf8'));assert.deepEqual([...exported.dolls].sort(),['desert','garden','ice','wetland']);
 const fresh=await browser.newContext(mode==='iphone'?{...devices['iPhone 13'],deviceScaleFactor:1}:{viewport:{width:1024,height:640}});const p2=await fresh.newPage();p2.on('pageerror',e=>errors.push(e.message));await p2.goto(url);await p2.locator('#loading').waitFor({state:'hidden',timeout:30000});assert.equal(await p2.locator('#dollCount').textContent(),'0/22');
 await p2.locator('#settingsButton').click();await p2.locator('#importSave').setInputFiles(file);await p2.locator('#importMessage').filter({hasText:'restored'}).waitFor({timeout:20000});assert.equal(await p2.locator('#dollCount').textContent(),'4/22');
 await p2.reload();await p2.locator('#loading').waitFor({state:'hidden',timeout:30000});const r=JSON.parse(await p2.evaluate(()=>localStorage.getItem('living-earth-regions-v5')));assert.deepEqual(r,exported);assert.equal(await p2.locator('#dollCount').textContent(),'4/22');
 step('export -> fresh-profile restore -> restart keeps the identical save');
 // 0.8 finale (LE SETUPv19): synthetic save with 21 activities complete and one ice step left; finish it through the UI.
 {const {fresh,ACTION_IDS,validateSave}=await import(require('url').pathToFileURL(path.join(__dirname,'../dist/progress.js')).href);
  const seed=fresh();seed.tools=['shovel','wateringcan','binoculars','icedrill'];seed.position={region:'ice',x:-1,z:1};
  for(const [z,ids] of Object.entries(ACTION_IDS)){seed.tasks[z]=z==='ice'?ids.filter(x=>x!=='log-findings'):[...ids];if(z!=='ice')seed.completed.push(z);}
  validateSave(structuredClone(seed));
  await page.goto(new URL('vendor/THREE-LICENSE.txt',url).href);await page.evaluate(v=>{localStorage.clear();localStorage.setItem('living-earth-regions-v5',v);},JSON.stringify(seed));
  await page.goto(url);await page.locator('#loading').waitFor({state:'hidden',timeout:30000});
  await tap(page.locator('#collectionButton'));await page.locator('#leaveCottage').waitFor({state:'visible'});assert.equal(await page.locator('#celebrate').isHidden(),true,'21 complete: no celebration');
  await tap(page.locator('#leaveCottage'));step('21 of 22 complete: no celebration in the cottage');
  await label('Record findings in the field notebook','✓');
  await tap(page.locator('#collectionButton'));await page.locator('#celebrate').waitFor({state:'visible',timeout:20000});await snap('finale-cottage');
  const keep=s=>{const v=JSON.parse(s);return JSON.stringify([v.completed,v.tasks,v.dolls,v.placements,v.rotations,v.tools,v.barrow]);};
  const before=keep(await page.evaluate(()=>localStorage.getItem('living-earth-regions-v5')));
  await page.locator('#celebrate').focus();await page.keyboard.press('Enter');await page.locator('#panelTitle').filter({hasText:'Thank you, explorer'}).waitFor({timeout:20000});
  assert.match(await text('panelBody'),/22 thank-yous are still waiting/);await snap('finale-panel');
  await page.keyboard.press('Escape');await page.locator('#panelBackdrop').waitFor({state:'hidden'});assert.equal(await page.evaluate(()=>document.activeElement.id),'celebrate','focus returns to the celebrate button');
  await tap(page.locator('#celebrate'));await tap(page.locator('#celebrateDone'));await page.locator('#panelBackdrop').waitFor({state:'hidden'});
  assert.equal(keep(await page.evaluate(()=>localStorage.getItem('living-earth-regions-v5'))),before,'celebrating changes no progress');
  await tap(page.locator('#leaveCottage'));assert.equal(await page.evaluate(()=>document.body.classList.contains('in-cottage')),false);
  step('22nd activity completed in play; celebration opens by keyboard and touch, skips with Escape, replays, returns focus and changes nothing');}
 assert.deepEqual(errors,[],'no page errors');
 await browser.close();console.log(`PASS: ${mode} journey complete.`);
})().catch(e=>{console.error('FAIL:',e.message);process.exit(1);});
