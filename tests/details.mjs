// Regression tests for region-detail merging and the game.js save-guard wiring.
// Pure Node: the real merge snippet is evaluated with the real new detail exports;
// no browser, renderer, network, or player save is involved.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';

const require=createRequire(import.meta.url);
const T=require('../dist/vendor/three.min.js');
globalThis.window={THREE:T,addEventListener(){}};
const {nightskyDetails}=await import('../dist/nightsky.js?v=0.13');
const {tidepoolDetails}=await import('../dist/tidepool.js?v=0.13');
const {pollinatorDetails}=await import('../dist/pollinator.js?v=0.13');
const {freshwaterDetails}=await import('../dist/freshwater.js?v=0.13');
const {nightshiftDetails}=await import('../dist/nightshift.js?v=0.13');
const {sonoranDetails}=await import('../dist/sonoran.js?v=0.13');
const source=readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');

function mergedDetails(){
 const start=source.indexOf('const details={');
 const assign=source.indexOf('Object.assign(details,');
 const end=source.indexOf(';',assign);
 assert.ok(start>=0&&assign>start&&end>assign,'real details declaration and merge must be present');
 const snippet=source.slice(start,end+1);
 return vm.runInNewContext(snippet+'\n;details',{
  expansionDetails:{},fieldDetails:{},biomeDetails:{},nightskyDetails,tidepoolDetails,pollinatorDetails,freshwaterDetails,nightshiftDetails,sonoranDetails
 });
}

test('all six section-N habitats remain separately keyed without flat-field collisions',()=>{
 const details=mergedDetails();
 assert.equal(details.nightsky,nightskyDetails,'nightsky export must be registered under details.nightsky');
 assert.equal(details.tidepool,tidepoolDetails,'tidepool export must be registered under details.tidepool');
 assert.equal(details.pollinator,pollinatorDetails,'pollinator export must be registered under details.pollinator');
 assert.equal(details.freshwater,freshwaterDetails,'freshwater export must be registered under details.freshwater');
 assert.equal(details.nightshift,nightshiftDetails,'nightshift export must be registered under details.nightshift');
 assert.equal(details.sonoran,sonoranDetails,'sonoran export must be registered under details.sonoran');
 assert.equal(details.nightsky.title,'Read the night sky');
 assert.equal(details.tidepool.title,'Care for a tide pool');
 assert.equal(details.pollinator.title,'Connect the flower patches');
 assert.equal(details.freshwater.title,'Care for the stream edge');
 assert.equal(details.nightshift.title,'Follow the night shift');
 assert.equal(details.sonoran.title,'Help the desert harvest rain');
 assert.ok(details.nightsky.actions['dim-lights']);
 assert.ok(details.tidepool.actions['tide-table']);
 assert.ok(details.pollinator.actions['map-patches']);
 assert.ok(details.freshwater.actions['flow-check']);
 assert.ok(details.nightshift.actions['dusk-bell']);
 assert.ok(details.sonoran.actions['gauge-read']);
 assert.equal(details.nightsky.actions['tide-table'],undefined,'tidepool actions must not overwrite nightsky actions');
 assert.equal(details.pollinator.actions['flow-check'],undefined,'freshwater actions must not overwrite pollinator actions');
 assert.equal(details.nightshift.actions['gauge-read'],undefined,'sonoran actions must not overwrite nightshift actions');
 assert.equal(details.sonoran.actions['dusk-bell'],undefined,'nightshift actions must not overwrite sonoran actions');
 assert.equal(details.title,undefined,'neither export may flatten title onto the details root');
 assert.equal(details.meadow.title,'A place for monarchs','original region details must be preserved');
});

test('game.js callers carry the exact revision through save, import, and storage-conflict handling',()=>{
 assert.match(source,/revision=loaded\.revision/,'loaded revision must be retained');
 assert.match(source,/writeProgress\(storage,state,\{expectedRaw:revision\}\)/,'save must pass expectedRaw');
 assert.match(source,/revision=JSON\.stringify\(saved\)/,'successful save must advance the revision');
 assert.match(source,/importProgress\(noStorage\?null:storage,await file\.text\(\),expected\)/,'import must pass the current raw save');
 assert.match(source,/e\.newValue!==revision/,'storage events must compare against the revision, not a reserialized state');
 assert.match(source,/e\.code==='save-conflict'/, 'save conflicts must take the dedicated recovery path');
});
