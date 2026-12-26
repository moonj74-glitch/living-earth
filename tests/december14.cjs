// The December 14 repairs of the public copy, checked in a real browser. Made-up player, own server, nothing leaves this computer.
//   node tests/december14.cjs
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..','dist'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
const server=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!p.startsWith(root)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(q.url.startsWith('/favicon')?204:404);return r.end();}r.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r);});
const K='living-earth-regions-v5';let bad=0;const ok=(m,v)=>{if(!v)bad++;console.log((v?'PASS: ':'FAIL: ')+m);};
server.listen(0,'127.0.0.1',async()=>{const url=`http://127.0.0.1:${server.address().port}/index.html`,b=await chromium.launch();try{
 const c=await b.newContext({viewport:{width:1024,height:640}}),errs=[];
 const open=async()=>{const p=await c.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>errs.push(e.message));await p.goto(url);await p.locator('#loading').waitFor({state:'hidden'});return p;};
 const change=(p,id)=>p.evaluate(id=>{document.querySelector('#settingsButton').click();document.querySelector(id).click();document.querySelector('#panelClose').click();},id);
 const saved=p=>p.evaluate(k=>localStorage.getItem(k),K);
 const a=await open();await change(a,'#motionSetting');const mine=JSON.parse(await saved(a));
 const w=await open();const later=structuredClone(mine);later.completed=['care'];later.dolls=['care'];later.discovered=['dog'];later.tasks={care:['paw-1','paw-2','paw-3','dog']};
 await w.evaluate(([k,v])=>localStorage.setItem(k,v),[K,JSON.stringify(later)]);
 await change(a,'#soundSetting');await a.waitForTimeout(300);
 ok('the older window writes nothing over the newer one',await saved(a)===JSON.stringify(later));
 const keep=a.locator('#conflictKeepBoth');const offered=await keep.count()>0&&await keep.isVisible();ok('it says so and offers Keep both',offered);
 if(offered)await keep.click();await a.waitForTimeout(300);const both=JSON.parse(await saved(a));
 ok('Keep both keeps the other window’s work and this window’s setting',offered&&both.completed.includes('care')&&both.dolls.includes('care')&&both.settings.sound!==mine.settings.sound);
 await change(a,'#motionSetting');ok('saving works again afterwards',JSON.parse(await saved(a)).settings.motion!==both.settings.motion||JSON.stringify(JSON.parse(await saved(a)).settings)!==JSON.stringify(both.settings));
 await w.close();
 ok('the map says how many places are helped',/1 of \d+ places helped/.test(await a.evaluate(()=>document.querySelector('#mapChoices .map-summary')?.textContent||'')));
 // The backup reminder: only its buttons catch taps.
 // The game never shows it together with the other-window notice, which closing window w has just brought back.
 const over=await a.evaluate(()=>{const n=document.querySelector('#backupNudge');if(!n)return'missing';document.querySelector('#conflictNotice').hidden=true;n.hidden=false;const s=n.querySelector('span').getBoundingClientRect(),x=document.querySelector('#backupNudgeClose').getBoundingClientRect();const at=(r)=>document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);const words=n.contains(at(s)),close=at(x)?.id;n.hidden=true;return JSON.stringify({words,close});});
 ok('the backup reminder’s words never block what is behind them, and its close button works ('+over+')',over==='{"words":false,"close":"backupNudgeClose"}');
 await a.close();
 // A phone with tools in hand: the task card, the tools and the notices keep clear of each other.
 const {devices}=require('playwright');
 for(const phone of ['iPhone 13','iPhone SE']){const pc=await b.newContext({...devices[phone],deviceScaleFactor:1}),q=await pc.newPage();await q.goto(url);await q.locator('#loading').waitFor({state:'hidden'});
  const v=await q.evaluate(()=>{document.querySelector('#settingsButton').click();document.querySelector('#motionSetting').click();document.querySelector('#panelClose').click();return localStorage.getItem('living-earth-regions-v5');});const s=JSON.parse(v);s.tools=['shovel','wateringcan','binoculars'];s.equipped='shovel';s.settings.onboarded=true;
  await q.evaluate(([k,x])=>localStorage.setItem(k,x),[K,JSON.stringify(s)]);await q.reload();await q.locator('#loading').waitFor({state:'hidden'});await q.locator('#toolbelt').waitFor({state:'visible'});
  const r=await q.evaluate(()=>{document.querySelector('#objectiveDetail').textContent='Follow the boardwalk to the Home Park sign, or choose Explore the world.';const n=document.querySelector('#backupNudge');if(n)n.hidden=false;const at=x=>document.querySelector(x)?.getBoundingClientRect();const o=at('#objective'),t=at('#toolbelt'),u=n?at('#backupNudge'):{bottom:1e9};return{gapBelow:Math.round(t.top-o.bottom),gapAbove:Math.round(o.top-u.bottom)};});
  ok(phone+': the task card clears the tools below and the notice above '+JSON.stringify(r),r.gapBelow>=0&&r.gapAbove>=0);await pc.close();}
 const p=await c.newPage();await p.goto(url);await p.evaluate(k=>localStorage.setItem(k,'{cut'),K);await p.close();
 const d=await open();await change(d,'#soundSetting');await d.waitForTimeout(300);
 ok('a damaged save’s exact text is still on the device after playing on',(await d.evaluate(()=>Object.values(localStorage))).includes('{cut'));
 ok('no page errors '+errs.join(' | '),!errs.length);
}catch(e){bad++;console.log('FAIL: '+e.message.split('\n')[0]);}finally{await b.close();server.close();}console.log(bad?`${bad} FAILED`:'All passed.');process.exit(bad?1:0);});
