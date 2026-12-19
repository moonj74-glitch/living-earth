// Tests for the Night Sky Hill habitat module (dist/nightsky.js). Run: node --test tests/nightsky.mjs
// dist/nightsky.js imports dist/creatures.js, which reads window.THREE at load time (same as
// dist/biomes.js), so this file installs the real Three.js from dist/vendor/three.min.js on
// globalThis.window BEFORE importing the module — the same technique tests/scene.mjs uses.
// No WebGL renderer, browser, screenshot or network is involved.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {fresh,validateSave,writeProgress,SAVE_KEY,V4_KEY,LEGACY_KEY,OLD_IDS,IDS,ACTION_IDS,SPECIES} from '../dist/progress.js';
import {CATALOG} from '../dist/collection.js?v=0.12';
// Import regions.js with the same ?v=0.12 query the app modules use: node keys module
// instances by full URL, so the bare specifier would be a separate instance and our
// registration would not reach navigation.js/progress.js.
import {REGIONS,validPoint,walkableIn,constrainPosition} from '../dist/regions.js?v=0.12';
import {routeTo} from '../dist/navigation.js';

const require=createRequire(import.meta.url);
const T=require('../dist/vendor/three.min.js');
globalThis.window={THREE:T,addEventListener(){}};
const {NIGHT_SKY_REGION,NIGHTSKY_ACTIONS,NIGHTSKY_STOPS,nightskyPlaces,nightskyDetails,nightskyCatalogEntry,buildNightSky}=await import('../dist/nightsky.js');

class Storage{constructor(){this.data=new Map();}getItem(k){return this.data.has(k)?this.data.get(k):null;}setItem(k,v){this.data.set(k,String(v));}}

// Register the region the way the documented parent edit registers it. If the parent has
// already wired dist/regions.js, assert the wired data matches this module's export instead.
function registerRegion(){
 if(REGIONS.nightsky)assert.deepEqual(REGIONS.nightsky,NIGHT_SKY_REGION,'dist/regions.js REGIONS.nightsky must match dist/nightsky.js NIGHT_SKY_REGION');
 else REGIONS.nightsky=NIGHT_SKY_REGION;
}

test('region data has the REGIONS shape and behaves sanely once registered',()=>{
 const r=NIGHT_SKY_REGION;
 assert.equal(r.id,'nightsky');
 for(const k of ['name','color','bounds','spawn','buildings','water','avoid'])assert.ok(r[k]!==undefined,'region field '+k);
 assert.ok(Number.isFinite(r.bounds.x)&&Number.isFinite(r.bounds.z));
 registerRegion();
 assert.equal(validPoint('nightsky',r.spawn.x,r.spawn.z),true,'spawn is a valid point');
 assert.equal(walkableIn('nightsky',r.spawn.x,r.spawn.z),true,'spawn is walkable');
 assert.equal(validPoint('nightsky',r.bounds.x,r.bounds.z),true,'corner inside bounds');
 assert.equal(validPoint('nightsky',r.bounds.x+1,0),false,'outside x bounds');
 assert.equal(validPoint('nightsky',0,r.bounds.z+1),false,'outside z bounds');
 assert.equal(validPoint('nightsky',NaN,0),false,'non-finite rejected');
 const b=r.buildings[0];
 assert.equal(walkableIn('nightsky',b.x,b.z),false,'building blocks walking');
 const w=r.water[0];
 assert.equal(walkableIn('nightsky',w.x,w.z),false,'moon pool blocks walking');
 assert.equal(walkableIn('nightsky',5,5),true,'open ground walkable');
 for(const [x,z] of r.avoid)assert.equal(walkableIn('nightsky',x,z),false,'night-blooming bed blocks tap-to-walk at '+x+','+z);
 const p={x:99,y:3,z:-99};constrainPosition('nightsky',p);
 assert.ok(Math.abs(p.x)<=r.bounds.x&&Math.abs(p.z)<=r.bounds.z,'constrainPosition clamps to bounds');
 assert.equal(p.y,0,'constrainPosition resets y');
 const inWater={x:w.x,y:0,z:w.z};constrainPosition('nightsky',inWater);
 assert.ok(Math.hypot((inWater.x-w.x)/w.rx,(inWater.z-w.z)/w.rz)>=.999,'constrainPosition pushes out of the moon pool');
 const inBuilding={x:b.x,y:0,z:b.z};constrainPosition('nightsky',inBuilding);
 assert.ok(Math.abs(inBuilding.x-b.x)>=b.w-1e-9||Math.abs(inBuilding.z-b.z)>=b.d-1e-9,'constrainPosition pushes out of the shelter');
});

test('every stop is reachable on foot and within label range of the previous stop',()=>{
 registerRegion();
 const points=[{x:NIGHT_SKY_REGION.spawn.x,z:NIGHT_SKY_REGION.spawn.z},...NIGHTSKY_STOPS.map(s=>({x:s.x,z:s.z}))];
 for(const p of points){
  assert.equal(validPoint('nightsky',p.x,p.z),true,'stop inside bounds at '+p.x+','+p.z);
  assert.equal(walkableIn('nightsky',p.x,p.z),true,'stop walkable at '+p.x+','+p.z);
 }
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i];
  assert.ok(Math.hypot(b.x-a.x,b.z-a.z)<6.3,'stop '+i+' within label range of the previous one');
  const route=routeTo(a,b,'nightsky');
  assert.ok(route.length>0,'tap-to-walk route exists to stop '+i);
  let prev=a;
  for(const p of route){for(let k=1;k<=40;k++)assert.ok(walkableIn('nightsky',prev.x+(p.x-prev.x)*k/40,prev.z+(p.z-prev.z)*k/40),'route stays walkable to stop '+i);prev=p;}
 }
});

test('action ids are unique, disjoint from existing activities, and fully worded',()=>{
 assert.ok(NIGHTSKY_ACTIONS.length>=3,'at least three steps, like every existing activity');
 assert.equal(new Set(NIGHTSKY_ACTIONS).size,NIGHTSKY_ACTIONS.length,'ids unique within the habitat');
 const existing=Object.entries(ACTION_IDS).filter(([k])=>k!=='nightsky').map(([,v])=>v).flat(); // exclude own key now that the parent wiring is applied
 for(const id of NIGHTSKY_ACTIONS)assert.ok(!existing.includes(id),'id '+id+' collides with an existing activity step');
 if(ACTION_IDS.nightsky)assert.deepEqual(ACTION_IDS.nightsky,NIGHTSKY_ACTIONS,'dist/progress.js ACTION_IDS.nightsky must match dist/nightsky.js NIGHTSKY_ACTIONS');
 assert.deepEqual(NIGHTSKY_STOPS.map(s=>s.id),NIGHTSKY_ACTIONS,'one interactive stop per action id, in chain order');
 for(const id of NIGHTSKY_ACTIONS){
  assert.ok(typeof nightskyDetails.actions[id]==='string'&&nightskyDetails.actions[id].length>0,'toast text for '+id);
  assert.ok(typeof nightskyDetails.prompts[id]==='string'&&nightskyDetails.prompts[id].length>0,'guidance prompt for '+id);
 }
 assert.ok(nightskyDetails.title&&nightskyDetails.description,'objective panel title and description');
 assert.equal(nightskyPlaces.length,1);
 assert.equal(nightskyPlaces[0].region,'nightsky');
 assert.equal(nightskyPlaces[0].id,'nightsky');
 if(CATALOG.nightsky)assert.deepEqual(CATALOG.nightsky,nightskyCatalogEntry,'dist/collection.js CATALOG.nightsky must match dist/nightsky.js nightskyCatalogEntry');
});

// A mock FieldWorkshop + EarthWorld surface, matching the interface buildBiomes/buildNightSky
// use: ws.w, ws.h {path,board,sign}, ws.add, ws.step, w.has, w.events, w.visuals, w.regions,
// w.rewardObject, w.switchRegion. Real Three.js groups/meshes; no renderer.
function mockWorkshop(){
 const state={completed:[],tasks:{},tools:[],dolls:[]};
 const objects=[],messages=[],switches=[],rewards=[];
 const w={
  time:0,paused:false,inside:false,reduced:false,region:'park',playerPos:new T.Vector3(0,0,9),
  park:new T.Group(),regions:{park:new T.Group(),nightsky:new T.Group()},
  visuals:[],animals:[],objects,
  has:(zone,step)=>state.completed.includes(zone)||(state.tasks[zone]||[]).includes(step),
  events:{
   state:()=>state,
   done:zone=>state.completed.includes(zone),
   steps:zone=>state.tasks[zone]||[],
   action:(zone,step)=>{state.tasks[zone]??=[];if(!state.tasks[zone].includes(step))state.tasks[zone].push(step);
    if(NIGHTSKY_ACTIONS.every(s=>(state.tasks[zone]||[]).includes(s))&&!state.completed.includes(zone))state.completed.push(zone);},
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

test('buildNightSky runs against a mock workshop and wires every step, sign and reward',()=>{
 const {ws,w,state,objects,messages,switches,rewards}=mockWorkshop();
 assert.doesNotThrow(()=>buildNightSky(ws),'builder throws against the mock workshop');
 for(const id of NIGHTSKY_ACTIONS){
  const o=objects.find(o=>o.id==='nightsky-'+id);
  assert.ok(o,'object wired for step '+id);
  assert.equal(o.region,'nightsky','step '+id+' lives in the nightsky region');
  assert.equal(typeof o.act,'function','step '+id+' has an interaction');
 }
 for(const id of ['travel-nightsky','travel-park-from-nightsky','travel-park-from-nightsky-east','nightsky-dark-sky-sign','reward-nightsky'])
  assert.ok(objects.some(o=>o.id===id),'object wired: '+id);
 assert.deepEqual(rewards.map(r=>r.zone),['nightsky'],'reward object placed for the habitat');
 // Chain gate: nothing opens before Sea Ice Edge is complete.
 for(const id of NIGHTSKY_ACTIONS)assert.equal(objects.find(o=>o.id==='nightsky-'+id).active(),false,id+' inactive before the chain unlocks');
 state.completed.push('ice');
 // Walk the chain in order: each step activates only after the previous ones are done.
 for(let i=0;i<NIGHTSKY_ACTIONS.length;i++){
  const id=NIGHTSKY_ACTIONS[i],o=objects.find(o=>o.id==='nightsky-'+id);
  assert.equal(o.active(),true,'step '+id+' active after the previous steps');
  for(let j=i+1;j<NIGHTSKY_ACTIONS.length;j++)assert.equal(objects.find(o=>o.id==='nightsky-'+NIGHTSKY_ACTIONS[j]).active(),false,'later step stays gated');
  o.act();
  w.time+=1;for(const fn of w.visuals)assert.doesNotThrow(fn,'visual update after '+id);
 }
 assert.ok(state.completed.includes('nightsky'),'completing every step completes the habitat');
 assert.ok((state.tasks.nightsky||[]).length===NIGHTSKY_ACTIONS.length,'all steps recorded');
 // Travel wiring: the park arch enters the region at its spawn; the signs return to Home Park.
 objects.find(o=>o.id==='travel-nightsky').act();
 assert.deepEqual(switches.at(-1),{region:'nightsky',point:{x:-12,z:7}},'park arch switches to the nightsky spawn');
 objects.find(o=>o.id==='travel-park-from-nightsky').act();
 assert.deepEqual(switches.at(-1),{region:'park',point:{x:5,z:15}},'return sign switches back to Home Park');
 // Stepping on a night-blooming bed warns, like the desert soil crust.
 w.region='nightsky';w.playerPos.set(NIGHT_SKY_REGION.avoid[0][0],0,NIGHT_SKY_REGION.avoid[0][1]);w.time+=8;
 for(const fn of w.visuals)fn();
 assert.ok(messages.some(m=>/night-blooming bed/.test(m)),'stepping on a bed gives feedback');
 // Every mesh the builder added has finite transforms.
 let meshes=0;
 for(const group of [w.park,w.regions.nightsky])group.traverse(o=>{if(o.isMesh){meshes++;for(const n of [...o.position.toArray(),...o.scale.toArray()])assert.ok(Number.isFinite(n),'finite mesh transform');}});
 assert.ok(meshes>50,'the habitat places real code-drawn meshes ('+meshes+')');
});

test('old saves still validate after the documented parent edits (additive, subset-checked)',()=>{
 // Fixture 1: a v5 save written by the CURRENT, pre-change code through its own writeProgress.
 const storage=new Storage(),pre=fresh();
 pre.completed=[...IDS];pre.dolls=[...IDS];pre.discovered=[...SPECIES];
 pre.tasks={ice:['borrow-drill','card-white'],desert:['borrow-binoculars','watch-tortoise'],garden:['borrow-shovel','dig-1']};
 pre.tools=['shovel','wateringcan','binoculars','icedrill'];pre.equipped='binoculars';
 pre.position={region:'ice',x:3,z:2};pre.barrow={region:'ice',x:2,z:2.5,load:'empty',attached:false};
 pre.placements[0]='meadow';pre.rotations={meadow:Math.PI/2};pre.settings={sound:false,reducedMotion:true};
 writeProgress(storage,pre);
 const v5text=storage.getItem(SAVE_KEY);
 // Fixture 2: a legacy v1 save under the oldest key. Fixture 3: a v4 save under the v4 key.
 const v1={version:1,completed:OLD_IDS,discovered:[...SPECIES]};
 const v4=fresh();v4.version=4;v4.tools=['shovel','wateringcan'];v4.equipped='shovel';v4.completed=['garden'];v4.dolls=['garden'];
 v4.tasks={wetland:['rain-model']};v4.position={region:'wetland',x:-8,z:4};v4.barrow={region:'wetland',x:-7,z:4.5,load:'compost',attached:false};
 const fixtures=[['v5 current save',JSON.parse(v5text)],['v1 legacy save',v1],['v4 save',JSON.parse(JSON.stringify(v4))]];
 for(const [label,raw] of fixtures)assert.doesNotThrow(()=>validateSave(structuredClone(raw)),'pre-change fixture validates on current code: '+label);

 // Apply the exact documented parent edits to copies of the real sources in a temp dir:
 // additive keys only — no migration, no SAVE_KEY change, no validation rewrite.
 const dir=mkdtempSync(join(tmpdir(),'nightsky-parent-edits-'));
 const edit=(file,anchor,insert)=>{
  const src=readFileSync(join('dist',file),'utf8');
  assert.ok(src.includes(anchor),'anchor found in '+file);
  const patched=src.replace(anchor,insert+anchor);
  assert.notEqual(patched,src,'edit applied to '+file);
  writeFileSync(join(dir,file),patched);
 };
 edit('collection.js','export const IDS=Object.keys(CATALOG);','CATALOG.nightsky='+JSON.stringify(nightskyCatalogEntry)+';\n');
 edit('progress.js','export const fresh=','ACTION_IDS.nightsky='+JSON.stringify(NIGHTSKY_ACTIONS)+';\n');
 edit('regions.js','export function validPoint','REGIONS.nightsky='+JSON.stringify(NIGHT_SKY_REGION)+';\n');
 writeFileSync(join(dir,'tools.js'),readFileSync(join('dist','tools.js'),'utf8'));

 return import(pathToFileURL(join(dir,'progress.js')).href).then(async patched=>{
  const patchedRegions=await import(pathToFileURL(join(dir,'regions.js')).href);
  assert.equal(patched.SAVE_KEY,SAVE_KEY,'no save-key change or migration is required');
  assert.equal(patched.fresh().version,5,'schema version stays 5');
  assert.ok(patched.IDS.includes('nightsky'),'patched IDS includes the new activity');
  assert.deepEqual(patched.ACTION_IDS.nightsky,NIGHTSKY_ACTIONS);
  assert.deepEqual(patchedRegions.REGIONS.nightsky,NIGHT_SKY_REGION);
  // Proof 1: every pre-change fixture validates identically under the patched code.
  for(const [label,raw] of fixtures){
   const before=validateSave(structuredClone(raw));
   let after;
   assert.doesNotThrow(()=>{after=patched.validateSave(structuredClone(raw));},'pre-change save still validates after the parent edits: '+label);
   assert.deepEqual(after,before,'patched validation returns the identical state: '+label);
  }
  // Proof 2: the documented edits are also sufficient for NEW nightsky progress (forward direction).
  const next=fresh();
  next.completed=[...new Set([...IDS,'nightsky'])];next.dolls=['meadow','nightsky']; // IDS already includes nightsky after wiring; dedupenext.discovered=['monarch'];
  next.tasks={nightsky:NIGHTSKY_ACTIONS.slice(0,3),ice:['borrow-drill']};
  next.tools=['shovel','wateringcan','binoculars','icedrill'];
  next.position={region:'nightsky',x:-12,z:7};next.barrow={region:'nightsky',x:-11,z:7,load:'empty',attached:false};
  next.placements[18]='nightsky'; // insects wall, unlocked by the meadow doll
  assert.doesNotThrow(()=>patched.validateSave(structuredClone(next)),'a save with nightsky progress validates with only the documented edits');
  const round=new Storage();round.setItem(SAVE_KEY,JSON.stringify(next));
  assert.doesNotThrow(()=>patched.readProgress(round),'patched readProgress loads a nightsky save');
 });
});

test('file conventions: CRLF line endings, DRAFT markers on player-facing strings, no photo assets',()=>{
 const src=readFileSync(join('dist','nightsky.js'),'utf8');
 assert.ok(!/(?<!\r)\n/.test(src),'dist/nightsky.js uses CRLF line endings like the other dist files');
 const markers=src.split('// DRAFT WORDING — awaiting Jason\'s review').length-1;
 assert.ok(markers>=10,'every player-facing string block carries the DRAFT marker (found '+markers+')');
 assert.ok(!/\.(jpg|jpeg|png|webp|gif)|assets\//i.test(src),'no photo or image asset is referenced');
 assert.ok(!('species' in nightskyCatalogEntry),'the collectible adds no species/photo field (progress.js SPECIES list unchanged)');
 assert.ok(!('image' in nightskyCatalogEntry),'no image field on the catalog entry');
});
