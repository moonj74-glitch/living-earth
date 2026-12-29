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
// Each warning by itself (0.14.7): one that lost "blue sky" or "upstream" used to be covered by another one in the same file.
const washWarnings=s=>[...s.matchAll(/[^.:'’]*\bwash(?:es)?\b[^.]*\bflood[^.]*\.|[^.:'’]*\bflood[^.]*\bwash(?:es)?\b[^.]*\./g)].map(m=>m[0]);
const whole=w=>/even under a blue sky/.test(w)&&/storms are near or upstream/.test(w)&&/stay out/i.test(w)&&!/in storms/.test(w);
test('every single warning about desert washes says: a flood under a blue sky, storms near or upstream, stay out (0.14.7)',()=>{
 let n=0;for(const [f,many] of [['biomes',1],['collection',2],['sonoran',2]]){const w=washWarnings(fs.readFileSync(new URL('../dist/'+f+'.js',import.meta.url),'utf8'));assert.equal(w.length,many,f+': '+w.join(' | '));for(const x of w)assert.ok(whole(x),f+': '+x);n+=w.length;}
 assert.equal(n,5);
 const one=washWarnings(fs.readFileSync(new URL('../dist/sonoran.js',import.meta.url),'utf8'))[0];for(const gone of [', even under a blue sky',' or upstream',' near or'])assert.ok(!whole(one.replace(gone,'')),'the check notices when this is missing: '+gone);
});
test('tide pool: a real visitor is told to leave the rocks alone, and nobody claims a share of the Cuyahoga’s pollution (0.14.7)',()=>{
 const read=f=>fs.readFileSync(new URL('../dist/'+f+'.js',import.meta.url),'utf8'),t=read('tidepool'),lesson=x=>x.match(/lesson:'(Tide pools are small windows[^']*)'/)[1];
 for(const l of [lesson(read('collection')),lesson(t)]){assert.match(l,/On a real visit[^.]*leave the rocks where they are\./);assert.doesNotMatch(l,/return every rock|much of it/);assert.match(l,/including factory waste and sewage/);}
 assert.match(t,/'rocks-back':'[^']*At a real tide pool, do not move the rocks at all\.'/);
});

test('a child is never told to walk up to a dog they do not know (0.14.8)',()=>{
 const game=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8'),earth=fs.readFileSync(new URL('../dist/earth3d.js',import.meta.url),'utf8');
 assert.match(game,/Stay back, and let the care team know/);assert.match(game,/always stay back and tell a trusted grown-up/);
 for(const s of [game,earth])assert.doesNotMatch(s,/[Aa]pproach calmly|[Gg]uide it back|[Gg]uide the dog/);
});
