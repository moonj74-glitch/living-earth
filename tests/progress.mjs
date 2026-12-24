import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,validateSave,readProgress,writeProgress,importProgress,SAVE_KEY,PRIOR_KEY,LEGACY_KEY,OLD_IDS,IDS,ACTION_IDS,CORRUPT_KEY,mergeProgress} from '../dist/progress.js';
class Storage{constructor(){this.data=new Map();this.fail=false;}getItem(k){return this.data.has(k)?this.data.get(k):null;}setItem(k,v){if(this.fail)throw Error('Quota exceeded');this.data.set(k,String(v));}}
test('all six legacy completions become collectibles and retain the original save',()=>{const s=new Storage(),old={version:1,completed:OLD_IDS,discovered:['monarch','oak','dog','frog','mushroom']};s.setItem(LEGACY_KEY,JSON.stringify(old));const loaded=readProgress(s);assert.equal(loaded.migrated,true);assert.deepEqual(loaded.state.dolls,OLD_IDS);writeProgress(s,loaded.state);assert.equal(s.getItem(LEGACY_KEY),JSON.stringify(old));assert.deepEqual(readProgress(s).state.dolls,OLD_IDS);});
test('restart and fresh-profile restore preserve partial lessons, shelf, rotations and settings',()=>{const s=new Storage(),v=fresh();v.completed=['meadow','pond'];v.discovered=['monarch','frog'];v.dolls=['meadow','pond'];v.placements[15]='meadow';v.placements[3]='pond';v.rotations.meadow=Math.PI/2;v.tasks={forest:['tree-1','tree-2'],meadow:[...ACTION_IDS.meadow]};v.settings.sound=false;writeProgress(s,v);assert.deepEqual(readProgress(s).state,v);const freshProfile=new Storage();importProgress(freshProfile,JSON.stringify(v));assert.deepEqual(readProgress(freshProfile).state,v);});
test('invalid imports never replace the existing collection',()=>{const s=new Storage();writeProgress(s,fresh());const original=s.getItem(SAVE_KEY);const invalid=[{...fresh(),version:6},{...fresh(),dolls:['pond']},{...fresh(),completed:['other']},{...fresh(),placements:[]},{...fresh(),tasks:{forest:['bad']}},{...fresh(),settings:{sound:'false'}},{...fresh(),rotations:{meadow:Infinity}},null,'invalid'];for(const input of invalid){assert.throws(()=>importProgress(s,JSON.stringify(input)));assert.equal(s.getItem(SAVE_KEY),original);}assert.throws(()=>importProgress(s,'{'));assert.equal(s.getItem(SAVE_KEY),original);});
test('duplicate dolls and double placements are rejected',()=>{const v=fresh();v.completed=['meadow'];v.dolls=['meadow','meadow'];assert.throws(()=>validateSave(v));v.dolls=['meadow'];v.placements[0]='meadow';v.placements[1]='meadow';assert.throws(()=>validateSave(v));});
test('failed writes and failed restores preserve the stored save',()=>{const s=new Storage();writeProgress(s,fresh());const original=s.getItem(SAVE_KEY);s.fail=true;const v=fresh();v.tasks={meadow:['observe']};assert.throws(()=>writeProgress(s,v));assert.throws(()=>importProgress(s,JSON.stringify(v)));assert.equal(s.getItem(SAVE_KEY),original);});
test('unreadable existing saves are protected from automatic overwrite',()=>{const s=new Storage();s.setItem(SAVE_KEY,'{broken');const loaded=readProgress(s);assert.equal(loaded.recovered,true);assert.equal(s.getItem(SAVE_KEY),'{broken');assert.equal(s.getItem(CORRUPT_KEY),'{broken');
 // a second, different unreadable save, or no room for the copy: nothing is written over
 s.setItem(SAVE_KEY,'{other');const second=readProgress(s);assert.equal(second.blocked,true);assert.throws(()=>writeProgress(s,second.state,{blocked:second.blocked}));assert.equal(s.getItem(SAVE_KEY),'{other');assert.equal(s.getItem(CORRUPT_KEY),'{broken');
 const full=new Storage();full.setItem(SAVE_KEY,'{broken');full.setItem=()=>{throw Error('full');};assert.equal(readProgress(full).blocked,true);assert.equal(full.getItem(SAVE_KEY),'{broken');});

test('a save from a newer version is kept in place and never set aside',()=>{const s=new Storage(),raw=JSON.stringify({version:99});s.setItem(SAVE_KEY,raw);const l=readProgress(s);assert.equal(l.newer,true);assert.equal(l.blocked,true);assert.equal(s.getItem(SAVE_KEY),raw);assert.equal(s.getItem(CORRUPT_KEY),null);});

test('Keep both: two tabs’ progress is combined and nothing earned in either is dropped',()=>{const a=fresh(),b=fresh();a.completed=['meadow'];a.dolls=['meadow'];a.discovered=['monarch'];b.completed=['care'];b.dolls=['care'];b.discovered=['dog'];b.placements[0]='care';const m=mergeProgress(a,JSON.stringify(b));assert.deepEqual([...m.completed].sort(),['care','meadow']);assert.deepEqual([...m.dolls].sort(),['care','meadow']);assert.equal(m.placements[0],'care');});
test('a successful restore keeps a prior snapshot and repeated restore is stable',()=>{const s=new Storage(),v=fresh();writeProgress(s,v);const old=s.getItem(SAVE_KEY);v.completed=['care'];v.dolls=['care'];v.discovered=['dog'];importProgress(s,JSON.stringify(v));assert.equal(s.getItem(SAVE_KEY+'-previous'),old);importProgress(s,JSON.stringify(v));assert.deepEqual(readProgress(s).state,v);});

test('readProgress exposes the exact revision used for stale-write protection',()=>{
 const s=new Storage(),v=fresh();writeProgress(s,v);const raw=s.getItem(SAVE_KEY);const loaded=readProgress(s);assert.equal(loaded.revision,raw);
 const legacy=new Storage();legacy.setItem(LEGACY_KEY,JSON.stringify({version:1,completed:OLD_IDS}));assert.equal(readProgress(legacy).revision,null);
});

test('stale expectedRaw writes and imports fail closed without replacing current bytes or backup',()=>{
 const s=new Storage(),v=fresh();writeProgress(s,v);const current=s.getItem(SAVE_KEY);
 const other=fresh();other.completed=['care'];other.dolls=['care'];other.discovered=['dog'];const otherRaw=JSON.stringify(other);
 assert.throws(()=>writeProgress(s,other,{expectedRaw:otherRaw}),e=>e.code==='save-conflict');assert.equal(s.getItem(SAVE_KEY),current);
 writeProgress(s,v,{backup:true});const backup=s.getItem(SAVE_KEY+'-previous');
 assert.throws(()=>importProgress(s,JSON.stringify(other),otherRaw),e=>e.code==='save-conflict');assert.equal(s.getItem(SAVE_KEY),current);assert.equal(s.getItem(SAVE_KEY+'-previous'),backup);
 const next=importProgress(s,JSON.stringify(other),current);assert.deepEqual(next,other);assert.equal(s.getItem(SAVE_KEY+'-previous'),current);
});

// Existing shelf positions must survive the 0.3.1 -> 0.4 expansion exactly.
test('v2 migration keeps every original shelf, pocket doll, partial task and rotation',()=>{const storage=new Storage(),old={version:2,completed:['meadow','forest','care'],discovered:['monarch','oak','dog'],dolls:['meadow','forest','care'],placements:Array(18).fill(null),rotations:{meadow:1.2},tasks:{pond:['sample-1']},settings:{sound:false,reducedMotion:true}};old.placements[17]='meadow';old.placements[2]='forest';storage.setItem(PRIOR_KEY,JSON.stringify(old));const loaded=readProgress(storage);assert.equal(loaded.migrated,true);assert.equal(loaded.state.version,5);assert.equal(loaded.state.placements.length,126);assert.deepEqual(loaded.state.placements.slice(0,18),old.placements);assert.equal(loaded.state.placements.indexOf('care'),-1);assert.deepEqual(loaded.state.tasks,old.tasks);assert.deepEqual(loaded.state.rotations,old.rotations);writeProgress(storage,loaded.state);assert.equal(storage.getItem(PRIOR_KEY),JSON.stringify(old));assert.deepEqual(readProgress(storage).state,loaded.state);});

// A browser that refuses localStorage (for example Safari with all cookies blocked) leaves game.js
// with storage undefined. That is not a damaged save: nothing is blocked, saves report the existing
// "Save unavailable" message, and a backup can still be restored for this visit.
test('no browser storage: fresh start is not treated as damaged, and a backup restores in memory',()=>{
 const loaded=readProgress(undefined);assert.equal(loaded.blocked,false);assert.deepEqual(loaded.state,fresh());
 assert.throws(()=>writeProgress(undefined,loaded.state,{expectedRaw:loaded.revision}),/Save unavailable/);
 const v=fresh();v.completed=['care'];v.dolls=['care'];v.discovered=['dog'];
 assert.deepEqual(importProgress(undefined,JSON.stringify(v),null),v);
 assert.throws(()=>importProgress(undefined,'{"version":9}',null),/not supported/);
});
test('a restore whose save is refused leaves the older undo copy as it was',()=>{
 // Codex, Round 6 rerun: the undo copy was replaced first and never put back.
 const make=()=>{const s=new Storage(),v=fresh();s.removeItem=k=>{s.data.delete(k);};writeProgress(s,v);return {s,v};};
 const incoming=()=>{const v=fresh();v.tasks={meadow:['observe']};return JSON.stringify(v);};
 const refuse=s=>{const set=s.setItem.bind(s);s.setItem=(k,x)=>{if(k===SAVE_KEY)throw Error('Quota exceeded');set(k,x);};};
 {const {s,v}=make();v.settings.sound=false;importProgress(s,JSON.stringify(v));const undo=s.getItem(SAVE_KEY+'-previous'),now=s.getItem(SAVE_KEY);assert.notEqual(undo,now);
  refuse(s);assert.throws(()=>importProgress(s,incoming()),/Quota/);assert.equal(s.getItem(SAVE_KEY),now,'the collection stays');assert.equal(s.getItem(SAVE_KEY+'-previous'),undo,'and so does the undo copy');}
 {const {s}=make();refuse(s);assert.throws(()=>importProgress(s,incoming()),/Quota/);assert.equal(s.getItem(SAVE_KEY+'-previous'),null,'no undo copy before, none after');}
});
