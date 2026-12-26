// The code check of December 26, 2026 (0.14.5): what can be tested without a page. Made-up saves only. Claude, Opus 5.6 (claude-opus-5-6).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
import {fresh,validateSave,mergeProgress} from '../dist/progress.js';
const steps=['borrow-shovel','dig-1','dig-2','take-barrow','load-compost'];
test('Keep both: soil delivered in the other window does not stay in the barrow for good',()=>{
 const a=fresh(),b=fresh();for(const s of [a,b]){s.tools=['shovel'];s.tasks={garden:[...steps]};s.barrow.load='compost';}b.tasks.garden.push('deliver-compost');b.barrow.load='empty';
 assert.equal(mergeProgress(a,JSON.stringify(b)).barrow.load,'empty');assert.equal(validateSave(a).barrow.load,'compost','soil still on its way stays');
});
test('offline: a kept file is used as it is and never overwritten on its own',async()=>{
 const code=fs.readFileSync(new URL('../dist/sw.js',import.meta.url),'utf8'),kept=new Map([['https://x/p/game.js?v=1','old'],['https://x/p/','old page']]),on={},waits=[];let asked=0;
 const cache={match:async u=>kept.has(u)?{text:async()=>kept.get(u)}:undefined,put:async(u,r)=>{kept.set(u,await r.text());},keys:async()=>[],delete:async()=>{}},answer=t=>({ok:true,redirected:false,status:200,text:async()=>t,clone:()=>answer(t)});
 vm.runInNewContext(code,{self:{location:new URL('https://x/p/sw.js'),addEventListener:(t,f)=>{on[t]=f;}},URL,caches:{open:async()=>cache},fetch:async()=>{asked++;return answer('new');},Response,setTimeout,clearTimeout});
 const ask=url=>new Promise((ok,no)=>on.fetch({request:{url,method:'GET',mode:'cors'},respondWith:p=>Promise.resolve(p).then(ok,no),waitUntil:p=>waits.push(p)}));
 assert.equal(await(await ask('https://x/p/game.js?v=1')).text(),'old');await Promise.all(waits);await new Promise(r=>setTimeout(r,10));assert.equal(kept.get('https://x/p/game.js?v=1'),'old');assert.equal(asked,0);
 assert.equal(await(await ask('https://x/p/game.js?v=2')).text(),'new');
});
test('no line about desert washes says to stay out only when it storms (0.14.6)',async()=>{
 const fs=await import('node:fs');for(const f of ['biomes','collection','sonoran']){const s=fs.readFileSync(new URL('../dist/'+f+'.js',import.meta.url),'utf8');assert.ok(!/in storms/.test(s),f);assert.match(s,/near or upstream/,f);}
});
