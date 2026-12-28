import {IDS,SHELVES,SLOTS_PER_WALL,CATALOG,unlockedShelves,canPlace} from './collection.js?v=0.14.7';
import {validPoint,REGIONS} from './regions.js?v=0.14.7';
import {TOOL_NAMES} from './tools.js?v=0.14.7';
export {IDS};
export const SAVE_KEY='living-earth-regions-v5';
export const V4_KEY='living-earth-tools-v4';
export const LAST_KEY='living-earth-collection-v3';
export const V3_IDS=['meadow','forest','care','pond','fungi','museum','nectar','nursery','comfort','leafloop','dustbowl','river'];
export const V4_IDS=[...V3_IDS,'garden','wetland'];
export const PRIOR_KEY='living-earth-diorama-v2';
export const LEGACY_KEY='living-earth-field-notes-v1';
export const OLD_IDS=['meadow','forest','care','pond','fungi','museum'];
export const SPECIES=['monarch','oak','dog','frog','mushroom'];
export const ACTION_IDS={meadow:['observe','plant-1','plant-2'],forest:['tree-1','tree-2','tree-3'],care:['paw-1','paw-2','paw-3','dog'],pond:['sample-1','sample-2','buffer'],fungi:['dry','water','observe'],museum:['before','spill','restore'],nectar:['seed-pouch','nectar-1','nectar-2','nectar-3'],nursery:['acorn-1','acorn-2','acorn-3','plant-acorns'],comfort:['fill-bowl','shade-pad','quiet-watch'],leafloop:['leaf-1','deliver-1','leaf-2','deliver-2','leaf-3','deliver-3'],dustbowl:['bare-soil','cover-1','cover-2','observe-soil'],river:['stop-discharge','waste-1','waste-2','riverbank','monitor'],garden:['borrow-shovel','dig-1','dig-2','take-barrow','load-compost','deliver-compost','plant-seedlings','borrow-can','water-bed'],wetland:['rain-model','litter-1','litter-2','dig-reed-1','plant-reed-1','dig-reed-2','plant-reed-2','sample-water'],desert:['borrow-binoculars','watch-tortoise','choose-plot','plant-saguaro','water-saguaro','runoff-before','rock-1','rock-2','runoff-after'],ice:['borrow-drill','card-white','card-dark','compare-melt','drill-1','drill-2','watch-bear','log-findings'],nightsky:['dim-lights','watch-moths','owl-listen','constellation-1','constellation-2','sky-log'],tidepool:['tide-table','anemone-watch','starfish-count','crab-watch','pool-sample','rocks-back'],pollinator:['map-patches','strip-plant-1','strip-plant-2','nectar-check','bee-watch','corridor-log'],freshwater:['flow-check','buffer-plant-1','buffer-plant-2','shade-plant','temp-compare','edge-log'],nightshift:['dusk-bell','bat-watch','chorus-listen','lights-out','moon-path','shift-log'],sonoran:['gauge-read','bloom-count','desert-bee','swale-dig','swale-plant','harvest-log']};
export const fresh=()=>({version:5,tools:[],equipped:null,position:{region:'park',x:0,z:9},barrow:{region:'park',x:-.8,z:13.8,load:'empty',attached:false},completed:[],discovered:[],dolls:[],placements:Array(SHELVES.length*SLOTS_PER_WALL).fill(null),rotations:{},tasks:{},wall:'first-finds',settings:{sound:true,reducedMotion:false}});
function uniqueList(v,allowed,label){if(!Array.isArray(v)||v.length>allowed.length||v.some(x=>typeof x!=='string'||!allowed.includes(x))||new Set(v).size!==v.length)throw Error('This backup has invalid '+label+'. Your current collection is unchanged.');return [...v];}
export function validateSave(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||![1,2,3,4,5].includes(raw.version))throw Error('This backup version is not supported. Your current collection is unchanged.');
 const s=fresh(),allowed=raw.version<3?OLD_IDS:raw.version===3?V3_IDS:raw.version===4?V4_IDS:IDS;s.completed=uniqueList(raw.completed,allowed,'activity progress');s.discovered=uniqueList(raw.discovered,SPECIES,'field guide entries');
 if(raw.version===1){s.dolls=[...s.completed];s.dolls.forEach((id,i)=>s.placements[i]=id);return s;}
 if(raw.tasks!==undefined){if(raw.tasks===null||typeof raw.tasks!=='object'||Array.isArray(raw.tasks))throw Error('Invalid activity progress.');for(const [id,steps] of Object.entries(raw.tasks)){if(!allowed.includes(id))throw Error('Unknown activity progress.');s.tasks[id]=uniqueList(steps,ACTION_IDS[id],'activity progress');}}
 // An activity with every step done counts as complete, so an inconsistent backup cannot leave it unfinishable.
 for(const [id,steps] of Object.entries(s.tasks))if(!s.completed.includes(id)&&ACTION_IDS[id].every(x=>steps.includes(x)))s.completed.push(id);
 s.dolls=uniqueList(raw.dolls,allowed,'collectibles');if(s.dolls.some(id=>!s.completed.includes(id)))throw Error('A collectible is missing its completed activity. Your current collection is unchanged.');
 const expected=raw.version===2?18:s.placements.length;if(!Array.isArray(raw.placements)||raw.placements.length!==expected)throw Error('This backup has an invalid shelf layout. Your current collection is unchanged.');
 const occupied=raw.placements.filter(x=>x!==null);if(occupied.some(x=>!s.dolls.includes(x))||new Set(occupied).size!==occupied.length)throw Error('This backup has an invalid shelf layout. Your current collection is unchanged.');raw.placements.forEach((id,i)=>s.placements[i]=id);
 if(raw.version>=3&&s.placements.some((id,i)=>id!==null&&!canPlace(s,id,i)))throw Error('A collectible is on an incompatible or unearned shelf. Your current collection is unchanged.');
 if(raw.rotations!==undefined&&(raw.rotations===null||typeof raw.rotations!=='object'||Array.isArray(raw.rotations)))throw Error('This backup has invalid doll rotations.');
 for(const [id,n] of Object.entries(raw.rotations||{})){if(!s.dolls.includes(id)||!Number.isFinite(n)||Math.abs(n)>Math.PI*200)throw Error('This backup has invalid doll rotations.');s.rotations[id]=n;}
 if(raw.settings!==undefined&&(raw.settings===null||typeof raw.settings!=='object'||Array.isArray(raw.settings)))throw Error('This backup has invalid settings.');
 // onboarded and celebrateSeen are optional additive flags (0.8.2); older saves simply lack them.
 for(const key of ['sound','reducedMotion','onboarded','celebrateSeen']){if(raw.settings&&key in raw.settings&&typeof raw.settings[key]!=='boolean')throw Error('This backup has invalid settings.');if(raw.settings&&key in raw.settings)s.settings[key]=raw.settings[key];}
 if(raw.version>=3&&raw.wall!==undefined){if(typeof raw.wall!=='string'||!unlockedShelves(s).includes(raw.wall))throw Error('This backup has an invalid display wall.');s.wall=raw.wall;}
 if(raw.version>=4){s.tools=uniqueList(raw.tools,raw.version===4?['shovel','wateringcan']:Object.keys(TOOL_NAMES),'tools');if(raw.equipped!==null&&!s.tools.includes(raw.equipped))throw Error('The equipped tool is not owned.');s.equipped=raw.equipped;const p=raw.position,regions=raw.version===4?['park','wetland']:Object.keys(REGIONS);if(!p||!regions.includes(p.region)||!validPoint(p.region,p.x,p.z))throw Error('Invalid saved region or position.');s.position={region:p.region,x:p.x,z:p.z};const b=raw.barrow;if(!b||!regions.includes(b.region)||!validPoint(b.region,b.x,b.z,3)||!['empty','compost'].includes(b.load)||typeof b.attached!=='boolean'||b.attached&&(b.region!==p.region||s.equipped!==null))throw Error('Invalid wheelbarrow state.');s.barrow={region:b.region,x:b.x,z:b.z,load:b.load,attached:b.attached};}
 // The soil load follows the garden steps (0.8.3), so a merged or edited save can't strand the garden:
 // soil loaded but not yet delivered means a full barrow; soil not yet loaded, or already delivered (0.14.5), means an empty one.
 const g=s.tasks.garden||[];
 if(!s.completed.includes('garden')&&g.length){
  // A tool already acquired cannot require a second, unavailable pickup.
  if(s.tools.includes('shovel')&&!g.includes('borrow-shovel'))g.unshift('borrow-shovel');
  if(s.tools.includes('wateringcan')&&g.includes('plant-seedlings')&&!g.includes('borrow-can'))g.push('borrow-can');
  if(ACTION_IDS.garden.every(id=>g.includes(id)))s.completed.push('garden');
 }
 if(g.includes('deliver-compost'))s.barrow.load='empty';else if(!s.completed.includes('garden'))s.barrow.load=g.includes('load-compost')?'compost':'empty';
 return s;
}
export const CORRUPT_KEY=SAVE_KEY+'-corrupt',PREVIOUS_KEY=SAVE_KEY+'-previous';
// 0.8.3: an unreadable save is copied to CORRUPT_KEY and checked before a fresh collection starts.
// The original stays where it is until the first new save; if the copy can't be made, progress stays blocked.
function setAside(storage,raw,current){try{const kept=storage.getItem(CORRUPT_KEY);if(kept!==null&&kept!==raw)throw Error('An older unreadable save is already kept.');if(kept===null)storage.setItem(CORRUPT_KEY,raw);if(storage.getItem(CORRUPT_KEY)!==raw)throw Error('The copy was not kept.');return {state:fresh(),blocked:false,recovered:true,migrated:false,revision:current};}catch{return {state:fresh(),blocked:true,migrated:false,revision:null};}}
function readKey(storage,key,raw,migrated){let parsed;try{parsed=JSON.parse(raw);}catch{return setAside(storage,raw,migrated?storage.getItem(SAVE_KEY):raw);}
 // A save from a newer version of the game is never replaced: this tab waits until it is reloaded.
 if(parsed&&typeof parsed==='object'&&typeof parsed.version==='number'&&parsed.version>5)return {state:fresh(),blocked:true,newer:true,migrated:false,revision:null};
 try{return {state:validateSave(parsed),blocked:false,migrated,revision:migrated?null:raw};}catch{return setAside(storage,raw,migrated?storage.getItem(SAVE_KEY):raw);}}
// One shared transaction gate even when only some windows support Web Locks.
// A localStorage replica can still lag when the next tab gets the lock.
// Record a single transition in IDB to detect a tab still seeing its predecessor.
let gate,tail=Promise.resolve(),owner=null,channel;
// Keep a short reservation after an interactive write. Renew only by
// entering another transaction. Yield on request, exit or expiry.
function yieldWriter(){
 const held=owner;if(!held)return;
 owner=null;clearTimeout(held.timer);
 try{
  const store=held.db.transaction('gate','readwrite').objectStore('gate');
  store.get(1).onsuccess=e=>{
   if(e.target.result?.id!==held.id)return;
   store.put(null,1);
   if(held.change)store.put(held.change,0);
  };
 }catch{/* the reservation expires if this window cannot finish yielding */}
}
function transactionGate(operation,warm,attempt=0){
 if(!globalThis.indexedDB){
  if(globalThis.navigator?.locks?.request)return operation();
  throw Error('Save unavailable. Export your collection in Settings.');
 }
 if(!gate)gate=new Promise((resolve,reject)=>{
  const request=indexedDB.open(SAVE_KEY+'-coordination',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('gate');
  request.onerror=()=>reject(request.error);
  request.onblocked=()=>reject(Error('Save unavailable. Export your collection in Settings.'));
  request.onsuccess=()=>{
   const db=request.result;
   db.onversionchange=()=>{db.close();gate=null;};
   db.onclose=()=>{gate=null;};
   resolve(db);
  };
 }).catch(e=>{gate=null;throw e;});
 return gate.then(db=>new Promise((resolve,reject)=>{
  const tx=db.transaction('gate','readwrite');
  let result,failure,ran=false,retry=false,grant;
  const store=tx.objectStore('gate');
  const reservation=store.get(1);
  store.get(0).onsuccess=e=>{
   if(reservation.result?.until>Date.now()){
    retry=true;channel?.postMessage('yield');return;
   }
   const last=e.target.result;
   let before;
   try{before=localStorage.getItem(SAVE_KEY);}catch{/* let the caller handle unavailable storage */}
   if(last&&before===last.before&&before!==last.after&&Date.now()-last.at<10000){
    retry=true;return;
   }
   ran=true;
   try{result=operation();}catch(e){failure=e;}
   if(warm&&channel&&!failure&&globalThis.crypto?.randomUUID&&document.visibilityState!=='hidden'){
    grant={id:crypto.randomUUID(),until:Date.now()+4000};
    store.put(grant,1);
   }
   if(before!==undefined)try{
    const after=localStorage.getItem(SAVE_KEY);
    if(before!==after)store.put({before,after,at:Date.now()},0);
   }catch{/* localStorage failure is handled at the write boundary */}
  };
  tx.oncomplete=tx.onabort=()=>{
   if(retry){
    if(attempt<55)setTimeout(()=>resolve(transactionGate(operation,warm,attempt+1)),Math.min(100,8*(attempt+1)));
    else{const err=Error('Another tab changed this collection. Reload or export this session before trying again.');err.code='save-conflict';reject(err);}
   }else if(failure)reject(failure);
   else if(ran){
    if(grant&&tx.error===null){
     owner={...grant,db,timer:setTimeout(yieldWriter,2900)};
    }
    resolve(result);
   }
   else reject(tx.error||Error('Save unavailable. Export your collection in Settings.'));
  };
 }));
}
export function withSaveLock(operation,warm=false){
 if(!channel&&typeof BroadcastChannel!=='undefined'&&typeof window!=='undefined'){
  try{
   channel=new BroadcastChannel(SAVE_KEY+'-writer');
   channel.onmessage=yieldWriter;
   window.addEventListener('pagehide',()=>queueMicrotask(yieldWriter));
  }catch{/* use the normal per-operation transaction */}
 }
 if(owner&&Date.now()<owner.until-1000){
  try{
   const before=localStorage.getItem(SAVE_KEY),result=operation();
   const after=localStorage.getItem(SAVE_KEY);
   if(before!==after)owner.change={before,after,at:Date.now()};
   return Promise.resolve(result);
  }catch(e){return Promise.reject(e);}
 }
 yieldWriter();
 const run=()=>{
  // An earlier queued callback in this tab may have obtained the reservation.
  if(owner&&Date.now()<owner.until-1000)return withSaveLock(operation,warm);
  yieldWriter();
  return globalThis.navigator?.locks?.request
   ?navigator.locks.request(SAVE_KEY,()=>transactionGate(operation,warm))
   :transactionGate(operation,warm);
 };
 const pending=tail.then(run);
 tail=pending.catch(()=>{});
 return pending;
}
// The active slot is the commit point. If interrupted before it changes,
// restore the old undo slot; after it changes, keep the new pair.
const PENDING=SAVE_KEY+'-pending-restore';
function clearTemporary(storage,key){
 if(storage.removeItem)storage.removeItem(key);
 else storage.setItem(key,'');
}
function recoverPair(storage){
 const text=storage.getItem(PENDING);if(!text)return;
 const {before,undo,after}=JSON.parse(text);
 if(typeof before!=='string'||typeof after!=='string'||!(undo===null||typeof undo==='string'))
  throw Error('Existing progress needs recovery. Export this session or import a valid backup in Settings.');
 const active=storage.getItem(SAVE_KEY),previous=storage.getItem(PREVIOUS_KEY);
 if(active===before&&previous===before&&undo!==previous){
  if(undo===null)clearTemporary(storage,PREVIOUS_KEY);else storage.setItem(PREVIOUS_KEY,undo);
 }
 clearTemporary(storage,PENDING);
}
export function readProgress(storage){let raw;try{if(!storage)throw Error('No storage.');raw=storage.getItem(SAVE_KEY);}catch{return {state:fresh(),blocked:false,unavailable:true,migrated:false,revision:null};}
 try{recoverPair(storage);}catch{return {state:fresh(),blocked:true,migrated:false,revision:null};}
 try{if(raw!==null)return readKey(storage,SAVE_KEY,raw,false);for(const key of [V4_KEY,LAST_KEY,PRIOR_KEY,LEGACY_KEY]){const old=storage.getItem(key);if(old!==null)return readKey(storage,key,old,true);}return {state:fresh(),blocked:false,migrated:false,revision:null};}catch{return {state:fresh(),blocked:true,migrated:false,revision:null};}}
// The save kept before the last restore (written by writeProgress with backup), if it is still valid.
export function readPrevious(storage){try{const raw=storage.getItem(PREVIOUS_KEY);if(raw===null||raw.length>100000)return null;validateSave(JSON.parse(raw));return raw;}catch{return null;}}
export function writeProgress(storage,state,{blocked=false,backup=false,expectedRaw}={}){if(blocked)throw Error('Existing progress needs recovery. Export this session or import a valid backup in Settings.');if(!storage)throw Error('Save unavailable. Export your collection in Settings.');const next=validateSave(state),text=JSON.stringify(next);
 recoverPair(storage);
 const old=backup||expectedRaw!==undefined?storage.getItem(SAVE_KEY):null;
 if(expectedRaw!==undefined&&old!==expectedRaw){const error=Error('Another tab changed this collection. Reload or export this session before trying again.');error.code='save-conflict';throw error;}
 if(backup){
  // Never turn an unreadable future collection into an inaccessible undo record.
  const parse=value=>{try{return JSON.parse(value);}catch{return null;}};
  const current=parse(old),previous=parse(storage.getItem(PREVIOUS_KEY));
  if([current,previous].some(s=>typeof s?.version==='number'&&s.version>5))
   throw Error('This collection was saved by a newer version of Living Earth. It has been kept in place. Reload this page to keep playing.');
 }
 if(backup){
  let current;try{current=JSON.parse(old);}catch{}
  // A second selection of the same file must not rotate away the real undo copy.
  let normalized;
  try{normalized=JSON.stringify(validateSave(current));}catch{/* retain the exact unreadable bytes below */}
  if(normalized===text){
   if(old!==text)storage.setItem(SAVE_KEY,text);
   return next;
  }
 }
 if(!backup||old===null){storage.setItem(SAVE_KEY,text);return next;}
 const undo=storage.getItem(PREVIOUS_KEY);
 storage.setItem(PENDING,JSON.stringify({before:old,undo,after:text}));
 try{
  storage.setItem(PREVIOUS_KEY,old);
  storage.setItem(SAVE_KEY,text);
 }catch(error){
  try{recoverPair(storage);}catch{/* recover under the same gate on next open */}
  throw error;
 }
 try{clearTemporary(storage,PENDING);}catch{/* committed; next open can finish cleanup */}
 return next;}
// One-tap recovery after another tab saved: combine both tabs' progress. Nothing earned in either tab is dropped.
// The saved copy keeps its shelf arrangement; dolls collected only in this tab wait in the pocket.
export function mergeProgress(mine,otherRaw){const me=validateSave(mine);if(otherRaw===null||otherRaw===undefined)return me;const out=validateSave(JSON.parse(otherRaw)),union=(a,b)=>[...a,...b.filter(x=>!a.includes(x))];
 out.completed=union(out.completed,me.completed);out.discovered=union(out.discovered,me.discovered);for(const [id,list] of Object.entries(me.tasks))out.tasks[id]=union(out.tasks[id]||[],list);
 for(const [id,list] of Object.entries(out.tasks))if(!out.completed.includes(id)&&ACTION_IDS[id].every(x=>list.includes(x)))out.completed.push(id);
 out.dolls=union(out.dolls,me.dolls);for(const id of me.dolls)if(!(id in out.rotations)&&id in me.rotations)out.rotations[id]=me.rotations[id];
 out.tools=union(out.tools,me.tools);out.equipped=me.equipped;out.position={...me.position};out.barrow={...me.barrow};
 const theirs=out.settings;out.settings={...me.settings};for(const key of ['onboarded','celebrateSeen'])if(me.settings[key]||theirs[key])out.settings[key]=true;
 return validateSave(out);}
export function importProgress(storage,text,expectedRaw){
 if(typeof text!=='string'||text.length>100000)throw Error('Choose a Living Earth JSON backup smaller than 100 KB.');
 const candidate=validateSave(JSON.parse(text));
 // The UI can defer its ownership check until after the file read and validation.
 // Older callers still pass the exact string (or null) directly.
 if(typeof expectedRaw==='function'){
  const guard=expectedRaw;
  if(!storage){guard();return candidate;}
  return withSaveLock(()=>writeProgress(storage,candidate,{backup:true,expectedRaw:guard()}),true);
 }
 if(!storage)return candidate;
 return writeProgress(storage,candidate,{backup:true,expectedRaw});
}
