import {IDS,SHELVES,SLOTS_PER_WALL,CATALOG,unlockedShelves,canPlace} from './collection.js?v=0.13.1';
import {validPoint,REGIONS} from './regions.js?v=0.13.1';
import {TOOL_NAMES} from './tools.js?v=0.13.1';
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
 for(const key of ['sound','reducedMotion']){if(raw.settings&&key in raw.settings&&typeof raw.settings[key]!=='boolean')throw Error('This backup has invalid settings.');if(raw.settings&&key in raw.settings)s.settings[key]=raw.settings[key];}
 if(raw.version>=3&&raw.wall!==undefined){if(typeof raw.wall!=='string'||!unlockedShelves(s).includes(raw.wall))throw Error('This backup has an invalid display wall.');s.wall=raw.wall;}
 if(raw.version>=4){s.tools=uniqueList(raw.tools,raw.version===4?['shovel','wateringcan']:Object.keys(TOOL_NAMES),'tools');if(raw.equipped!==null&&!s.tools.includes(raw.equipped))throw Error('The equipped tool is not owned.');s.equipped=raw.equipped;const p=raw.position,regions=raw.version===4?['park','wetland']:Object.keys(REGIONS);if(!p||!regions.includes(p.region)||!validPoint(p.region,p.x,p.z))throw Error('Invalid saved region or position.');s.position={region:p.region,x:p.x,z:p.z};const b=raw.barrow;if(!b||!regions.includes(b.region)||!validPoint(b.region,b.x,b.z,3)||!['empty','compost'].includes(b.load)||typeof b.attached!=='boolean'||b.attached&&(b.region!==p.region||s.equipped!==null))throw Error('Invalid wheelbarrow state.');s.barrow={region:b.region,x:b.x,z:b.z,load:b.load,attached:b.attached};}
 return s;
}
export function readProgress(storage){try{const raw=storage.getItem(SAVE_KEY);if(raw!==null)return {state:validateSave(JSON.parse(raw)),blocked:false,migrated:false,revision:raw};for(const key of [V4_KEY,LAST_KEY,PRIOR_KEY,LEGACY_KEY]){const old=storage.getItem(key);if(old!==null)return {state:validateSave(JSON.parse(old)),blocked:false,migrated:true,revision:null};}return {state:fresh(),blocked:false,migrated:false,revision:null};}catch{return {state:fresh(),blocked:true,migrated:false,revision:null};}}
export function writeProgress(storage,state,{blocked=false,backup=false,expectedRaw}={}){if(blocked)throw Error('Existing progress needs recovery. Export this session or import a valid backup in Settings.');const next=validateSave(state),text=JSON.stringify(next);
 const old=backup||expectedRaw!==undefined?storage.getItem(SAVE_KEY):null;
 if(expectedRaw!==undefined&&old!==expectedRaw){const error=Error('Another tab changed this collection. Reload or export this session before trying again.');error.code='save-conflict';throw error;}
 if(backup&&old!==null)storage.setItem(SAVE_KEY+'-previous',old);
 storage.setItem(SAVE_KEY,text);return next;}
export function importProgress(storage,text,expectedRaw){if(typeof text!=='string'||text.length>100000)throw Error('Choose a Living Earth JSON backup smaller than 100 KB.');const candidate=validateSave(JSON.parse(text));writeProgress(storage,candidate,{backup:true,expectedRaw});return candidate;}
