import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,validateSave,readProgress,writeProgress,importProgress,SAVE_KEY,V4_KEY,LAST_KEY,PRIOR_KEY,LEGACY_KEY,OLD_IDS,V3_IDS,IDS,ACTION_IDS,SPECIES,CORRUPT_KEY} from '../dist/progress.js';
import {CATALOG,SHELVES,SLOTS_PER_WALL,canPlace} from '../dist/collection.js';
import {TOOL_NAMES} from '../dist/tools.js';

// Older-save compatibility (Claude Duet, 2026-12-23). Synthetic data only, never a real player's save.
// Each stored string below is exactly what an earlier build's own writeProgress() put in localStorage
// for a made-up player: that build's progress.js was run in Node with a synthetic state and the stored
// bytes were copied here unchanged.
//  - 0.5.1 (living-earth 27ea007): key living-earth-tools-v4, schema 4, 14 activities.
//  - 0.8 public playtest (play-living-earth c241dc4, ?v=0.8): key living-earth-regions-v5, 16 activities.
//  - 0.12 (living-earth 69d170f): key living-earth-regions-v5, 18 activities.
//  - 0.6 candidate (living-earth 28fc1af, local only; 14ce85e renamed its desert/ice steps the same day,
//    before 0.6 was pushed as 38fe8a7): still holds crust-sign and cover-white.
const V051="{\"version\":4,\"tools\":[\"shovel\",\"wateringcan\"],\"equipped\":\"wateringcan\",\"position\":{\"region\":\"wetland\",\"x\":-8.3,\"z\":4.6},\"barrow\":{\"region\":\"park\",\"x\":4.5,\"z\":6,\"load\":\"compost\",\"attached\":false},\"completed\":[\"meadow\",\"forest\",\"care\",\"pond\",\"fungi\",\"museum\",\"nectar\",\"nursery\",\"comfort\",\"leafloop\",\"dustbowl\",\"river\",\"garden\"],\"discovered\":[\"monarch\",\"oak\",\"dog\",\"frog\",\"mushroom\"],\"dolls\":[\"meadow\",\"forest\",\"pond\",\"fungi\",\"museum\",\"nectar\",\"nursery\",\"comfort\",\"leafloop\",\"dustbowl\",\"river\",\"garden\"],\"placements\":[null,\"meadow\",null,\"pond\",null,\"museum\",null,\"comfort\",null,\"dustbowl\",null,\"garden\",null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,\"nursery\",null,null,null,\"forest\",null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,\"leafloop\",null,null,null,\"fungi\",null,null,null,null,null,null,null,null,null,null,null,\"river\",null,null,null,null,null,null,null,null,null,null],\"rotations\":{\"meadow\":2.356194490192345,\"garden\":3.141592653589793},\"tasks\":{\"forest\":[\"tree-1\",\"tree-2\",\"tree-3\"],\"wetland\":[\"rain-model\",\"litter-1\",\"litter-2\"]},\"wall\":\"amphibians\",\"settings\":{\"sound\":false,\"reducedMotion\":true}}";
const V08_PUBLIC="{\"version\":5,\"tools\":[\"shovel\",\"wateringcan\",\"binoculars\",\"icedrill\"],\"equipped\":\"icedrill\",\"position\":{\"region\":\"ice\",\"x\":-12,\"z\":7},\"barrow\":{\"region\":\"park\",\"x\":4.5,\"z\":6,\"load\":\"compost\",\"attached\":false},\"completed\":[\"meadow\",\"forest\",\"care\",\"pond\",\"fungi\",\"museum\",\"nectar\",\"nursery\",\"comfort\",\"leafloop\",\"dustbowl\",\"river\",\"garden\",\"wetland\",\"desert\"],\"discovered\":[\"monarch\",\"oak\",\"dog\",\"frog\",\"mushroom\"],\"dolls\":[\"meadow\",\"forest\",\"pond\",\"fungi\",\"museum\",\"nectar\",\"nursery\",\"comfort\",\"leafloop\",\"dustbowl\",\"river\",\"garden\",\"wetland\",\"desert\"],\"placements\":[null,\"meadow\",null,\"pond\",null,\"museum\",null,\"comfort\",null,\"dustbowl\",null,\"garden\",null,\"desert\",null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,\"nursery\",null,null,null,\"forest\",null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,\"wetland\",null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,\"leafloop\",null,null,null,\"fungi\",null,null,null,null,null,null,null,null,null,null,null,\"river\",null,null,null,null,null,null,null,null,null,null],\"rotations\":{\"meadow\":2.356194490192345,\"desert\":3.141592653589793},\"tasks\":{\"forest\":[\"tree-1\",\"tree-2\",\"tree-3\"],\"ice\":[\"borrow-drill\",\"card-white\",\"card-dark\",\"compare-melt\"]},\"wall\":\"history\",\"settings\":{\"sound\":false,\"reducedMotion\":true}}";
const V012="{\"version\":5,\"tools\":[\"shovel\",\"wateringcan\",\"binoculars\",\"icedrill\"],\"equipped\":\"binoculars\",\"position\":{\"region\":\"tidepool\",\"x\":-12,\"z\":7},\"barrow\":{\"region\":\"park\",\"x\":4.5,\"z\":6,\"load\":\"compost\",\"attached\":false},\"completed\":[\"meadow\",\"forest\",\"care\",\"pond\",\"fungi\",\"museum\",\"nectar\",\"nursery\",\"comfort\",\"leafloop\",\"dustbowl\",\"river\",\"garden\",\"wetland\",\"desert\",\"ice\",\"nightsky\"],\"discovered\":[\"monarch\",\"oak\",\"dog\",\"frog\",\"mushroom\"],\"dolls\":[\"meadow\",\"forest\",\"pond\",\"fungi\",\"museum\",\"nectar\",\"nursery\",\"comfort\",\"leafloop\",\"dustbowl\",\"river\",\"garden\",\"wetland\",\"desert\",\"ice\",\"nightsky\"],\"placements\":[null,\"meadow\",null,\"pond\",null,\"museum\",null,\"comfort\",null,\"dustbowl\",null,\"garden\",null,\"desert\",null,\"nightsky\",null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,\"nursery\",null,null,null,\"forest\",null,null,null,null,null,\"ice\",null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,\"wetland\",null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,\"leafloop\",null,null,null,\"fungi\",null,null,null,null,null,null,null,null,null,null,null,\"river\",null,null,null,null,null,null,null,null,null,null],\"rotations\":{\"meadow\":2.356194490192345,\"nightsky\":3.141592653589793},\"tasks\":{\"forest\":[\"tree-1\",\"tree-2\",\"tree-3\"],\"tidepool\":[\"tide-table\",\"anemone-watch\"]},\"wall\":\"insects\",\"settings\":{\"sound\":false,\"reducedMotion\":true}}";
const V06_CANDIDATE="{\"version\":5,\"tools\":[\"shovel\",\"wateringcan\",\"binoculars\",\"icedrill\"],\"equipped\":\"binoculars\",\"position\":{\"region\":\"desert\",\"x\":-12,\"z\":7},\"barrow\":{\"region\":\"park\",\"x\":4.5,\"z\":6,\"load\":\"compost\",\"attached\":false},\"completed\":[\"meadow\",\"forest\",\"care\",\"pond\",\"fungi\",\"museum\",\"nectar\",\"nursery\",\"comfort\",\"leafloop\",\"dustbowl\",\"river\",\"garden\",\"wetland\"],\"discovered\":[\"monarch\",\"oak\",\"dog\",\"frog\",\"mushroom\"],\"dolls\":[\"meadow\",\"forest\",\"pond\",\"fungi\",\"museum\",\"nectar\",\"nursery\",\"comfort\",\"leafloop\",\"dustbowl\",\"river\",\"garden\",\"wetland\"],\"placements\":[null,\"meadow\",null,\"pond\",null,\"museum\",null,\"comfort\",null,\"dustbowl\",null,\"garden\",null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,\"nursery\",null,null,null,\"forest\",null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,\"wetland\",null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,\"leafloop\",null,null,null,\"fungi\",null,null,null,null,null,null,null,null,null,null,null,\"river\",null,null,null,null,null,null,null,null,null,null],\"rotations\":{\"meadow\":2.356194490192345,\"wetland\":3.141592653589793},\"tasks\":{\"forest\":[\"tree-1\",\"tree-2\",\"tree-3\"],\"desert\":[\"crust-sign\",\"borrow-binoculars\",\"watch-tortoise\"],\"ice\":[\"borrow-drill\",\"cover-white\"]},\"wall\":\"plants\",\"settings\":{\"sound\":false,\"reducedMotion\":true}}";

class Storage{constructor(){this.data=new Map();}getItem(k){return this.data.has(k)?this.data.get(k):null;}setItem(k,v){this.data.set(k,String(v));}}
const FIELDS=['completed','discovered','dolls','placements','rotations','tasks','wall','settings','tools','equipped','position','barrow'];
const asV5=raw=>({...JSON.parse(raw),version:5});
const OLD_BUILDS=[{name:'0.5.1 (schema 4)',key:V4_KEY,raw:V051,migrated:true},{name:'0.8 public playtest',key:SAVE_KEY,raw:V08_PUBLIC,migrated:false},{name:'0.12',key:SAVE_KEY,raw:V012,migrated:false}];

test('saves written by earlier builds load with every field intact and keep saving without a false conflict',()=>{
 for(const b of OLD_BUILDS){
  const storage=new Storage();storage.setItem(b.key,b.raw);
  const loaded=readProgress(storage);
  assert.equal(loaded.blocked,false,b.name);assert.equal(loaded.migrated,b.migrated,b.name);
  const want=asV5(b.raw);for(const k of FIELDS)assert.deepEqual(loaded.state[k],want[k],b.name+' '+k);
  assert.equal(loaded.revision,b.migrated?null:b.raw,b.name);
  // The game's next save passes the loaded revision; an older build's bytes must not look like another tab's change.
  const saved=writeProgress(storage,loaded.state,{expectedRaw:loaded.revision});
  const again=readProgress(storage);assert.equal(again.blocked,false,b.name);assert.deepEqual(again.state,saved,b.name);assert.deepEqual(again.state,loaded.state,b.name);
  if(b.key!==SAVE_KEY)assert.equal(storage.getItem(b.key),b.raw,b.name+' original key untouched');
 }
});

test('backup files exported by earlier builds restore in a fresh profile and over an existing collection',()=>{
 for(const b of OLD_BUILDS){
  const file=JSON.stringify(JSON.parse(b.raw),null,2); // what Settings > Export backup wrote in that build
  const freshProfile=new Storage();const restored=importProgress(freshProfile,file,null);
  assert.deepEqual(restored,asV5(b.raw),b.name);assert.deepEqual(readProgress(freshProfile).state,restored,b.name);
  assert.equal(freshProfile.getItem(SAVE_KEY+'-previous'),null,b.name);
  const existing=new Storage(),mine=fresh();mine.completed=['care'];mine.dolls=['care'];mine.discovered=['dog'];mine.placements[4]='care';writeProgress(existing,mine);
  const before=existing.getItem(SAVE_KEY);existing.setItem(V4_KEY,V051);
  importProgress(existing,file,before);
  assert.deepEqual(readProgress(existing).state,asV5(b.raw),b.name);
  assert.equal(existing.getItem(SAVE_KEY+'-previous'),before,b.name+' replaced collection kept as the prior snapshot');
  assert.equal(existing.getItem(V4_KEY),V051,b.name+' old key untouched by a restore');
 }
});

test('a migrated older save exports and restores again with nothing lost',()=>{
 for(const b of OLD_BUILDS){
  const storage=new Storage();storage.setItem(b.key,b.raw);const {state}=readProgress(storage);
  const file=JSON.stringify(state,null,2),other=new Storage();
  assert.deepEqual(importProgress(other,file,null),state,b.name);assert.deepEqual(readProgress(other).state,state,b.name);
 }
});

test('with several old keys present the newest loads, and the first save leaves every old key byte-identical',()=>{
 const v1={version:1,completed:['meadow','pond'],discovered:['monarch','frog']};
 const v2={version:2,completed:['meadow','forest'],discovered:['monarch','oak'],dolls:['meadow','forest'],placements:Array(18).fill(null),rotations:{forest:.5},tasks:{care:['paw-1']},settings:{sound:true,reducedMotion:true}};v2.placements[9]='forest';v2.placements[0]='meadow';
 const v3={version:3,completed:['meadow','forest','nectar'],discovered:['monarch','oak'],dolls:['meadow','forest','nectar'],placements:Array(SHELVES.length*SLOTS_PER_WALL).fill(null),rotations:{nectar:Math.PI},tasks:{river:['stop-discharge']},wall:'insects',settings:{sound:false,reducedMotion:false}};v3.placements[2]='meadow';v3.placements[SLOTS_PER_WALL+5]='nectar';
 const keys=[[V4_KEY,V051],[LAST_KEY,JSON.stringify(v3)],[PRIOR_KEY,JSON.stringify(v2)],[LEGACY_KEY,JSON.stringify(v1)]];
 for(let n=0;n<keys.length;n++){
  const storage=new Storage();for(const [k,raw] of keys.slice(n))storage.setItem(k,raw);
  const loaded=readProgress(storage);assert.equal(loaded.blocked,false,keys[n][0]);assert.equal(loaded.migrated,true);
  assert.deepEqual(loaded.state,validateSave(JSON.parse(keys[n][1])),keys[n][0]+' is the one loaded');
  writeProgress(storage,loaded.state,{expectedRaw:loaded.revision});
  for(const [k,raw] of keys.slice(n))assert.equal(storage.getItem(k),raw,k+' untouched');
  assert.deepEqual(readProgress(storage).state,loaded.state);
 }
 // Spot-check the hand-built older layouts landed where those builds kept them.
 const s3=validateSave(v3);assert.equal(s3.placements[SLOTS_PER_WALL+5],'nectar');assert.equal(s3.wall,'insects');assert.equal(s3.placements[2],'meadow');
 const s2=validateSave(v2);assert.equal(s2.placements[9],'forest');assert.equal(s2.placements[0],'meadow');assert.deepEqual(s2.tasks,{care:['paw-1']});
 const s1=validateSave(v1);assert.deepEqual(s1.dolls,['meadow','pond']);assert.deepEqual(s1.placements.slice(0,2),['meadow','pond']);
});

test('v1 and v2 backup files restore through Settings into a fresh profile',()=>{
 const v1={version:1,completed:[...OLD_IDS],discovered:[...SPECIES]};
 const a=new Storage();const r1=importProgress(a,JSON.stringify(v1,null,2),null);assert.deepEqual(r1.dolls,OLD_IDS);assert.deepEqual(r1.placements.slice(0,6),OLD_IDS);assert.deepEqual(readProgress(a).state,r1);
 const v2={version:2,completed:['fungi','museum'],discovered:['mushroom'],dolls:['fungi','museum'],placements:Array(18).fill(null),rotations:{museum:2},tasks:{pond:['sample-1','sample-2']},settings:{sound:false,reducedMotion:false}};v2.placements[17]='museum';v2.placements[8]='fungi';
 const b=new Storage();const r2=importProgress(b,JSON.stringify(v2,null,2),null);assert.equal(r2.placements.length,SHELVES.length*SLOTS_PER_WALL);assert.equal(r2.placements[17],'museum');assert.equal(r2.placements[8],'fungi');assert.deepEqual(r2.tasks,v2.tasks);assert.deepEqual(r2.rotations,v2.rotations);assert.equal(r2.settings.sound,false);assert.deepEqual(readProgress(b).state,r2);
});

test('step names the released 0.8 playtest and the 0.12 line could save are still accepted',()=>{
 // Pinned from play-living-earth c241dc4 (0.8) and living-earth 69d170f (nightsky, tidepool). If a step is renamed later,
 // every save holding the old name would stop loading (see the 0.6-candidate test below); this test catches that first.
 const PINNED={"meadow":["observe","plant-1","plant-2"],"forest":["tree-1","tree-2","tree-3"],"care":["paw-1","paw-2","paw-3","dog"],"pond":["sample-1","sample-2","buffer"],"fungi":["dry","water","observe"],"museum":["before","spill","restore"],"nectar":["seed-pouch","nectar-1","nectar-2","nectar-3"],"nursery":["acorn-1","acorn-2","acorn-3","plant-acorns"],"comfort":["fill-bowl","shade-pad","quiet-watch"],"leafloop":["leaf-1","deliver-1","leaf-2","deliver-2","leaf-3","deliver-3"],"dustbowl":["bare-soil","cover-1","cover-2","observe-soil"],"river":["stop-discharge","waste-1","waste-2","riverbank","monitor"],"garden":["borrow-shovel","dig-1","dig-2","take-barrow","load-compost","deliver-compost","plant-seedlings","borrow-can","water-bed"],"wetland":["rain-model","litter-1","litter-2","dig-reed-1","plant-reed-1","dig-reed-2","plant-reed-2","sample-water"],"desert":["borrow-binoculars","watch-tortoise","choose-plot","plant-saguaro","water-saguaro","runoff-before","rock-1","rock-2","runoff-after"],"ice":["borrow-drill","card-white","card-dark","compare-melt","drill-1","drill-2","watch-bear","log-findings"],"nightsky":["dim-lights","watch-moths","owl-listen","constellation-1","constellation-2","sky-log"],"tidepool":["tide-table","anemone-watch","starfish-count","crab-watch","pool-sample","rocks-back"]};
 for(const [id,steps] of Object.entries(PINNED)){
  assert.ok(IDS.includes(id),id);for(const step of steps)assert.ok(ACTION_IDS[id].includes(step),id+' '+step);
  const v=fresh();v.tasks={[id]:steps.slice(0,-1)};assert.deepEqual(validateSave(JSON.parse(JSON.stringify(v))).tasks[id],steps.slice(0,-1),id);
 }
});

// OPEN QUESTION for Jason/GPT (not decided here): a save from the local-only 0.6 candidate holds step names that were
// renamed before 0.6 shipped (desert crust-sign/dig-nurse/storm-model, ice cover-white/cover-dark). The current line
// treats the whole save as unreadable. Whether to translate or drop those names is a design choice; until then this
// test pins the protection that keeps the player's bytes safe and recoverable.
// From 0.14 (the December 14 repairs) an unreadable save no longer locks the game: its exact text is set aside and checked first, and
// the original stays where it is until the first new save.
test('a 0.6-candidate save with since-renamed steps is kept, exactly, and never lost by playing on or restoring',()=>{
 const storage=new Storage();storage.setItem(SAVE_KEY,V06_CANDIDATE);
 const loaded=readProgress(storage);assert.equal(loaded.blocked,false);assert.equal(loaded.recovered,true);assert.deepEqual(loaded.state,fresh());
 assert.equal(storage.getItem(SAVE_KEY),V06_CANDIDATE,'looking changes nothing');assert.equal(storage.getItem(CORRUPT_KEY),V06_CANDIDATE,'set aside exactly');
 const plays=new Storage();plays.setItem(SAVE_KEY,V06_CANDIDATE);const l=readProgress(plays);writeProgress(plays,l.state,{blocked:l.blocked,expectedRaw:l.revision});assert.equal(plays.getItem(CORRUPT_KEY),V06_CANDIDATE,'still there after a new save');
 assert.throws(()=>importProgress(new Storage(),JSON.stringify(JSON.parse(V06_CANDIDATE),null,2),null),/activity progress/);
 const good=fresh();good.completed=['meadow'];good.dolls=['meadow'];good.discovered=['monarch'];
 importProgress(storage,JSON.stringify(good),storage.getItem(SAVE_KEY));
 assert.deepEqual(readProgress(storage).state,good);assert.equal(storage.getItem(SAVE_KEY+'-previous'),V06_CANDIDATE);
});

test('the largest collection this line can hold exports under the 100 KB restore limit and round-trips',()=>{
 const s=fresh();s.completed=[...IDS];s.dolls=[...IDS];s.discovered=[...SPECIES];
 for(const id of IDS){s.tasks[id]=[...ACTION_IDS[id]];s.rotations[id]=-Math.PI*1.75;}
 for(const id of IDS){const i=s.placements.findIndex((x,j)=>x===null&&canPlace(s,id,j));assert.ok(i>=0,id);s.placements[i]=id;}
 s.tools=Object.keys(TOOL_NAMES);s.equipped=s.tools[0];s.wall=SHELVES[SHELVES.length-1].id;s.position={region:'sonoran',x:-12,z:7};s.barrow={region:'park',x:4.5,z:6,load:'compost',attached:false};
 const file=JSON.stringify(validateSave(s),null,2);assert.ok(file.length<100000,'backup is '+file.length+' bytes');
 const storage=new Storage();assert.deepEqual(importProgress(storage,file,null),validateSave(s));assert.deepEqual(readProgress(storage).state,validateSave(s));
 assert.ok(Object.keys(CATALOG).length===IDS.length&&V3_IDS.every(id=>IDS.includes(id)));
});
