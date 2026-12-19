// Tests for the Sonoran Desert habitat module (dist/sonoran.js). Run: node --test tests/sonoran.mjs
// dist/sonoran.js imports dist/creatures.js, which reads window.THREE at load time (same as
// dist/biomes.js and the other section-N modules), so this file installs the real Three.js from
// dist/vendor/three.min.js on globalThis.window BEFORE importing the module — the same technique
// tests/nightshift.mjs and tests/scene.mjs use. No WebGL renderer, browser, screenshot or network
// is involved.
//
// Wiring-agnostic by design: every check passes BOTH before and after the parent applies the
// documented registration edits (and before/after the ?v cache-query bump):
//  - the region is registered into the exact regions.js module instance navigation.js uses
//    (its import specifier is read from dist/navigation.js, so a query-version bump cannot
//    split the instances), and pre-wired data is asserted equal instead of re-registered;
//  - action-id collision checks exclude this habitat's own key;
//  - completed/doll lists are deduped with Set before use;
//  - the old-save proof patches copies of the real sources in a temp dir, so it never
//    re-applies parent edits to already-wired sources.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {fresh,validateSave,writeProgress,readProgress,SAVE_KEY,OLD_IDS,IDS,ACTION_IDS,SPECIES} from '../dist/progress.js';
import {CATALOG} from '../dist/collection.js';

const require=createRequire(import.meta.url);
const T=require('../dist/vendor/three.min.js');
globalThis.window={THREE:T,addEventListener(){}};
const {SONORAN_REGION,SONORAN_ACTIONS,SONORAN_STOPS,sonoranPlaces,sonoranDetails,sonoranCatalogEntry,buildSonoran}=await import('../dist/sonoran.js');

// Register the region in the SAME regions.js module instance that navigation.js uses, so
// routeTo sees it before the parent wiring exists. The specifier (including its ?v= query)
// is read from dist/navigation.js, which keeps this correct across the cache-query bump.
const navSrc=readFileSync(new URL('../dist/navigation.js',import.meta.url),'utf8');
const regionsSpec=navSrc.match(/from '\.\/(regions\.js[^']*)'/)[1];
const {REGIONS,validPoint,walkableIn,constrainPosition}=await import(new URL('../dist/'+regionsSpec,import.meta.url).href);
const {routeTo}=await import('../dist/navigation.js');

class Storage{constructor(){this.data=new Map();}getItem(k){return this.data.has(k)?this.data.get(k):null;}setItem(k,v){this.data.set(k,String(v));}}

// Register the region the way the documented parent edit registers it. If the parent has
// already wired dist/regions.js, assert the wired data matches this module's export instead.
function registerRegion(){
 if(REGIONS.sonoran)assert.deepEqual(REGIONS.sonoran,SONORAN_REGION,'dist/regions.js REGIONS.sonoran must match dist/sonoran.js SONORAN_REGION');
 else REGIONS.sonoran=SONORAN_REGION;
}

test('region data has the REGIONS shape and behaves sanely once registered',()=>{
 const r=SONORAN_REGION;
 assert.equal(r.id,'sonoran');
 for(const k of ['name','color','bounds','spawn','buildings','water','avoid'])assert.ok(r[k]!==undefined,'region field '+k);
 assert.ok(Number.isFinite(r.bounds.x)&&Number.isFinite(r.bounds.z));
 assert.ok(r.water.length>=1,'the Sonoran Desert has a tinaja rain pool');
 registerRegion();
 assert.equal(validPoint('sonoran',r.spawn.x,r.spawn.z),true,'spawn is a valid point');
 assert.equal(walkableIn('sonoran',r.spawn.x,r.spawn.z),true,'spawn is walkable');
 assert.equal(validPoint('sonoran',r.bounds.x,r.bounds.z),true,'corner inside bounds');
 assert.equal(validPoint('sonoran',r.bounds.x+1,0),false,'outside x bounds');
 assert.equal(validPoint('sonoran',0,r.bounds.z+1),false,'outside z bounds');
 assert.equal(validPoint('sonoran',NaN,0),false,'non-finite rejected');
 const b=r.buildings[0];
 assert.equal(walkableIn('sonoran',b.x,b.z),false,'building blocks walking');
 for(const w of r.water)assert.equal(walkableIn('sonoran',w.x,w.z),false,'tinaja water blocks walking at '+w.x+','+w.z);
 assert.equal(walkableIn('sonoran',-2,6),true,'open ground walkable');
 for(const [x,z] of r.avoid)assert.equal(walkableIn('sonoran',x,z),false,'tortoise burrow blocks tap-to-walk at '+x+','+z);
 const p={x:99,y:3,z:-99};constrainPosition('sonoran',p);
 assert.ok(Math.abs(p.x)<=r.bounds.x&&Math.abs(p.z)<=r.bounds.z,'constrainPosition clamps to bounds');
 assert.equal(p.y,0,'constrainPosition resets y');
 const w0=r.water[0];
 const inWater={x:w0.x,y:0,z:w0.z};constrainPosition('sonoran',inWater);
 assert.ok(Math.hypot((inWater.x-w0.x)/w0.rx,(inWater.z-w0.z)/w0.rz)>=.999,'constrainPosition pushes out of the tinaja');
 const inBuilding={x:b.x,y:0,z:b.z};constrainPosition('sonoran',inBuilding);
 assert.ok(Math.abs(inBuilding.x-b.x)>=b.w-1e-9||Math.abs(inBuilding.z-b.z)>=b.d-1e-9,'constrainPosition pushes out of the shelter');
 // The Explore-menu travel point for this place (places pos + 3 on z, like world.focus) must be walkable.
 const fp=sonoranPlaces[0].pos;
 assert.equal(walkableIn('sonoran',fp[0],fp[1]+3),true,'Explore travel point is walkable');
});

test('every stop is reachable on foot and within label range of the previous stop',()=>{
 registerRegion();
 const points=[{x:SONORAN_REGION.spawn.x,z:SONORAN_REGION.spawn.z},...SONORAN_STOPS.map(s=>({x:s.x,z:s.z}))];
 for(const p of points){
  assert.equal(validPoint('sonoran',p.x,p.z),true,'stop inside bounds at '+p.x+','+p.z);
  assert.equal(walkableIn('sonoran',p.x,p.z),true,'stop walkable at '+p.x+','+p.z);
 }
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i];
  assert.ok(Math.hypot(b.x-a.x,b.z-a.z)<6.3,'stop '+i+' within label range of the previous one');
  const route=routeTo(a,b,'sonoran');
  assert.ok(route.length>0,'tap-to-walk route exists to stop '+i);
  let prev=a;
  for(const p of route){const n=Math.max(40,Math.ceil(Math.hypot(p.x-prev.x,p.z-prev.z)/.25));for(let k=1;k<=n;k++)assert.ok(walkableIn('sonoran',prev.x+(p.x-prev.x)*k/n,prev.z+(p.z-prev.z)*k/n),'route stays walkable to stop '+i);prev=p;}
 }
});

test('action ids are unique, disjoint from existing activities, and fully worded',()=>{
 assert.ok(SONORAN_ACTIONS.length>=3,'at least three steps, like every existing activity');
 assert.equal(new Set(SONORAN_ACTIONS).size,SONORAN_ACTIONS.length,'ids unique within the habitat');
 const existing=Object.entries(ACTION_IDS).filter(([k])=>k!=='sonoran').map(([,v])=>v).flat(); // exclude own key so this passes pre- and post-wiring
 for(const id of SONORAN_ACTIONS)assert.ok(!existing.includes(id),'id '+id+' collides with an existing activity step');
 if(ACTION_IDS.sonoran)assert.deepEqual(ACTION_IDS.sonoran,SONORAN_ACTIONS,'dist/progress.js ACTION_IDS.sonoran must match dist/sonoran.js SONORAN_ACTIONS');
 assert.deepEqual(SONORAN_STOPS.map(s=>s.id),SONORAN_ACTIONS,'one interactive stop per action id, in chain order');
 for(const id of SONORAN_ACTIONS){
  assert.ok(typeof sonoranDetails.actions[id]==='string'&&sonoranDetails.actions[id].length>0,'toast text for '+id);
  assert.ok(typeof sonoranDetails.prompts[id]==='string'&&sonoranDetails.prompts[id].length>0,'guidance prompt for '+id);
 }
 assert.ok(sonoranDetails.title&&sonoranDetails.description,'objective panel title and description');
 assert.equal(sonoranPlaces.length,1);
 assert.equal(sonoranPlaces[0].region,'sonoran');
 assert.equal(sonoranPlaces[0].id,'sonoran');
 if(CATALOG.sonoran)assert.deepEqual(CATALOG.sonoran,sonoranCatalogEntry,'dist/collection.js CATALOG.sonoran must match dist/sonoran.js sonoranCatalogEntry');
});

// A mock FieldWorkshop + EarthWorld surface, matching the interface buildBiomes/buildNightSky/
// buildTidePool/buildPollinator/buildFreshwater/buildNightShift/buildSonoran use: ws.w, ws.h
// {path,board,sign}, ws.add, ws.step, w.has, w.events, w.visuals, w.regions, w.rewardObject,
// w.switchRegion. Real Three.js groups/meshes; no renderer.
function mockWorkshop(){
 const state={completed:[],tasks:{},tools:[],dolls:[]};
 const objects=[],messages=[],switches=[],rewards=[];
 const w={
  time:0,paused:false,inside:false,reduced:false,region:'park',playerPos:new T.Vector3(0,0,9),
  park:new T.Group(),regions:{park:new T.Group(),sonoran:new T.Group()},
  visuals:[],animals:[],objects,
  has:(zone,step)=>state.completed.includes(zone)||(state.tasks[zone]||[]).includes(step),
  events:{
   state:()=>state,
   done:zone=>state.completed.includes(zone),
   steps:zone=>state.tasks[zone]||[],
   action:(zone,step)=>{state.tasks[zone]??=[];if(!state.tasks[zone].includes(step))state.tasks[zone].push(step);
    if(zone==='sonoran'&&SONORAN_ACTIONS.every(s=>(state.tasks[zone]||[]).includes(s))&&!state.completed.includes(zone))state.completed.push(zone);},
   message:m=>messages.push(m),
   borrowTool:()=>{}},
  addObject(o){const obj={...o,position:new T.Vector3(o.x,o.y||0,o.z)};objects.push(obj);
   if(o.mesh){o.mesh.position.set(o.x,o.y||0,o.z);w.regions[o.region||'park'].add(o.mesh);}return obj;},
  rewardObject(zone,x,z,region='park'){rewards.push({zone,x,z,region});w.addObject({id:'reward-'+zone,zone,region,name:'Collect',x,z,y:.4,active:()=>true,act:()=>{}});},
  switchRegion(region,point){switches.push({region,point});w.region=region;}
 };
 const ws={w,busy:null,
  h:{path(){},sign(){},board(parent,text,x,y,z){const m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial());m.position.set(x,y,z);parent.add(m);return m;}},
  add(zone,id,name,x,z,mesh,active,act,region='park',range=2.1){return w.addObject({id:zone+'-'+id,zone,name,x,z,mesh,active,act,region,range});},
  step(zone,id,tool,time=1.1){ws.busy={zone,id,tool,time,total:time};ws.busy=null;w.events.action(zone,id);}};
 return {ws,w,state,objects,messages,switches,rewards};
}

test('buildSonoran runs against a mock workshop and wires every step, sign and reward',()=>{
 const {ws,w,state,objects,messages,switches,rewards}=mockWorkshop();
 assert.doesNotThrow(()=>buildSonoran(ws),'builder throws against the mock workshop');
 for(const id of SONORAN_ACTIONS){
  const o=objects.find(o=>o.id==='sonoran-'+id);
  assert.ok(o,'object wired for step '+id);
  assert.equal(o.region,'sonoran','step '+id+' lives in the sonoran region');
  assert.equal(typeof o.act,'function','step '+id+' has an interaction');
 }
 for(const id of ['travel-sonoran','travel-park-from-sonoran','travel-park-from-sonoran-east','sonoran-bloom-sign','reward-sonoran'])
  assert.ok(objects.some(o=>o.id===id),'object wired: '+id);
 assert.deepEqual(rewards.map(r=>r.zone),['sonoran'],'reward object placed for the habitat');
 // Chain gate: nothing opens before Night Shift is complete.
 for(const id of SONORAN_ACTIONS)assert.equal(objects.find(o=>o.id==='sonoran-'+id).active(),false,id+' inactive before the chain unlocks');
 state.completed.push('nightshift');
 // Walk the chain in order: each step activates only after the previous ones are done.
 for(let i=0;i<SONORAN_ACTIONS.length;i++){
  const id=SONORAN_ACTIONS[i],o=objects.find(o=>o.id==='sonoran-'+id);
  assert.equal(o.active(),true,'step '+id+' active after the previous steps');
  for(let j=i+1;j<SONORAN_ACTIONS.length;j++)assert.equal(objects.find(o=>o.id==='sonoran-'+SONORAN_ACTIONS[j]).active(),false,'later step stays gated');
  o.act();
  w.time+=1;for(const fn of w.visuals)assert.doesNotThrow(fn,'visual update after '+id);
 }
 assert.ok(state.completed.includes('sonoran'),'completing every step completes the habitat');
 assert.ok((state.tasks.sonoran||[]).length===SONORAN_ACTIONS.length,'all steps recorded');
 // Travel wiring: the park arch enters the region at its spawn; the signs return to Home Park.
 objects.find(o=>o.id==='travel-sonoran').act();
 assert.deepEqual(switches.at(-1),{region:'sonoran',point:{x:-12,z:7}},'park arch switches to the sonoran spawn');
 objects.find(o=>o.id==='travel-park-from-sonoran').act();
 assert.deepEqual(switches.at(-1),{region:'park',point:{x:5,z:-16}},'return sign switches back to Home Park');
 // Label-range conventions mirrored from tests/scene.mjs: the reward is labelled from the last
 // step, and a Home Park sign is labelled from the reward on the far side from the camera.
 const pos=id=>objects.find(o=>o.id===id).position;
 assert.ok(pos('reward-sonoran').distanceTo(pos('sonoran-'+SONORAN_ACTIONS.at(-1)))<6.3,'reward within label range of the last step');
 const r=pos('reward-sonoran');
 assert.ok(objects.some(o=>o.zone==='travel'&&o.region==='sonoran'&&o.position.distanceTo(r)<12&&(o.position.x-r.x)*.65+(o.position.z-r.z)*.78<0),'a Home Park sign is labelled from the reward, on the far side from the camera');
 // Stepping beside a tortoise burrow warns, like the desert soil crust.
 w.region='sonoran';w.playerPos.set(SONORAN_REGION.avoid[0][0],0,SONORAN_REGION.avoid[0][1]);w.time+=8;
 for(const fn of w.visuals)fn();
 assert.ok(messages.some(m=>/tortoise burrow/.test(m)),'stepping on a burrow gives feedback');
 // Every mesh the builder added has finite transforms.
 let meshes=0;
 for(const group of [w.park,w.regions.sonoran])group.traverse(o=>{if(o.isMesh){meshes++;for(const n of [...o.position.toArray(),...o.scale.toArray()])assert.ok(Number.isFinite(n),'finite mesh transform');}});
 assert.ok(meshes>50,'the habitat places real code-drawn meshes ('+meshes+')');
});

test('old saves still validate after the documented parent edits (additive, subset-checked)',()=>{
 // Fixture 1: a v5 save written by the CURRENT code through its own writeProgress.
 const storage=new Storage(),pre=fresh();
 pre.completed=[...new Set([...IDS])];pre.dolls=[...new Set([...IDS])];pre.discovered=[...SPECIES];
 pre.tasks={ice:['borrow-drill','card-white'],desert:['borrow-binoculars','watch-tortoise'],garden:['borrow-shovel','dig-1']};
 pre.tools=['shovel','wateringcan','binoculars','icedrill'];pre.equipped='binoculars';
 pre.position={region:'ice',x:3,z:2};pre.barrow={region:'ice',x:2,z:2.5,load:'empty',attached:false};
 pre.placements[0]='meadow';pre.rotations={meadow:Math.PI/2};pre.settings={sound:false,reducedMotion:true};
 writeProgress(storage,pre);
 const v5text=storage.getItem(SAVE_KEY);
 // Fixture 2: a legacy v1 save. Fixture 3: a v4 save.
 const v1={version:1,completed:OLD_IDS,discovered:[...SPECIES]};
 const v4=fresh();v4.version=4;v4.tools=['shovel','wateringcan'];v4.equipped='shovel';v4.completed=['garden'];v4.dolls=['garden'];
 v4.tasks={wetland:['rain-model']};v4.position={region:'wetland',x:-8,z:4};v4.barrow={region:'wetland',x:-7,z:4.5,load:'compost',attached:false};
 const fixtures=[['v5 current save',JSON.parse(v5text)],['v1 legacy save',v1],['v4 save',JSON.parse(JSON.stringify(v4))]];
 for(const [label,raw] of fixtures)assert.doesNotThrow(()=>validateSave(structuredClone(raw)),'pre-change fixture validates on current code: '+label);

 // Apply the exact documented parent edits to copies of the real sources in a temp dir:
 // additive keys only — no migration, no SAVE_KEY change, no validation rewrite. The inserts
 // are plain assignments, so they are harmless no-ops on already-wired sources.
 const dir=mkdtempSync(join(tmpdir(),'sonoran-parent-edits-'));
 const edit=(file,anchor,insert)=>{
  const src=readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');
  assert.ok(src.includes(anchor),'anchor found in '+file);
  const patched=src.replace(anchor,insert+anchor);
  assert.notEqual(patched,src,'edit applied to '+file);
  writeFileSync(join(dir,file),patched);
 };
 edit('collection.js','export const IDS=Object.keys(CATALOG);','CATALOG.sonoran='+JSON.stringify(sonoranCatalogEntry)+';\n');
 edit('progress.js','export const fresh=','ACTION_IDS.sonoran='+JSON.stringify(SONORAN_ACTIONS)+';\n');
 edit('regions.js','export function validPoint','REGIONS.sonoran='+JSON.stringify(SONORAN_REGION)+';\n');
 writeFileSync(join(dir,'tools.js'),readFileSync(new URL('../dist/tools.js',import.meta.url),'utf8'));

 return import(pathToFileURL(join(dir,'progress.js')).href).then(async patched=>{
  const patchedRegions=await import(pathToFileURL(join(dir,'regions.js')).href);
  assert.equal(patched.SAVE_KEY,SAVE_KEY,'no save-key change or migration is required');
  assert.equal(patched.fresh().version,5,'schema version stays 5');
  assert.ok(patched.IDS.includes('sonoran'),'patched IDS includes the new activity');
  assert.deepEqual(patched.ACTION_IDS.sonoran,SONORAN_ACTIONS);
  assert.deepEqual(patchedRegions.REGIONS.sonoran,SONORAN_REGION);
  // Proof 1: every pre-change fixture validates identically under the patched code.
  for(const [label,raw] of fixtures){
   const before=validateSave(structuredClone(raw));
   let after;
   assert.doesNotThrow(()=>{after=patched.validateSave(structuredClone(raw));},'pre-change save still validates after the parent edits: '+label);
   assert.deepEqual(after,before,'patched validation returns the identical state: '+label);
  }
  // Proof 2: the documented edits are also sufficient for NEW sonoran progress (forward direction).
  const next=fresh();
  next.completed=[...new Set([...IDS,'sonoran'])]; // dedupe: IDS already includes sonoran after wiring
  next.dolls=['forest','sonoran']; // forest unlocks the plants wall; both activities are in completed
  next.discovered=['monarch'];
  next.tasks={sonoran:SONORAN_ACTIONS.slice(0,3),ice:['borrow-drill']};
  next.tools=['shovel','wateringcan','binoculars','icedrill'];
  next.position={region:'sonoran',x:-12,z:7};next.barrow={region:'sonoran',x:-11,z:7,load:'empty',attached:false};
  next.placements[36]='forest';next.placements[37]='sonoran'; // plants wall (shelf index 2 x 18 slots), unlocked by the forest doll
  assert.doesNotThrow(()=>patched.validateSave(structuredClone(next)),'a save with sonoran progress validates with only the documented edits');
  const round=new Storage();round.setItem(SAVE_KEY,JSON.stringify(next));
  assert.doesNotThrow(()=>patched.readProgress(round),'patched readProgress loads a sonoran save');
 });
});

test('file conventions: CRLF line endings, DRAFT markers on player-facing strings, no photo assets',()=>{
 const src=readFileSync(new URL('../dist/sonoran.js',import.meta.url),'utf8');
 assert.ok(!/(?<!\r)\n/.test(src),'dist/sonoran.js uses CRLF line endings like the other dist files');
 const markers=src.split('// DRAFT WORDING — awaiting Jason\'s review').length-1;
 assert.ok(markers>=10,'every player-facing string block carries the DRAFT marker (found '+markers+')');
 assert.ok(!/\.(jpg|jpeg|png|webp|gif)|assets\//i.test(src),'no photo or image asset is referenced');
 assert.ok(!('species' in sonoranCatalogEntry),'the collectible adds no species/photo field (progress.js SPECIES list unchanged)');
 assert.ok(!('image' in sonoranCatalogEntry),'no image field on the catalog entry');
});
