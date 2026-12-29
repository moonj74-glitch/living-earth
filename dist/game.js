import {EarthWorld,places,dollNames,dollTypes} from './earth3d.js?v=0.14.9';
import {species,historySource} from './data.js?v=0.14.9';
import {SAVE_KEY,LEGACY_KEY,CORRUPT_KEY,IDS,ACTION_IDS,fresh,readProgress,readPrevious,writeProgress,importProgress,mergeProgress,withSaveLock} from './progress.js?v=0.14.9';
import {CATALOG,SHELVES,SLOTS_PER_WALL,unlockedShelves,locationOf,placeCollectible,pocketCollectible} from './collection.js?v=0.14.9';
import {expansionDetails} from './expansion.js?v=0.14.9';
import {fieldDetails} from './workshop.js?v=0.14.9';
import {biomeDetails} from './biomes.js?v=0.14.9';
import {nightskyDetails} from './nightsky.js?v=0.14.9';
import {tidepoolDetails} from './tidepool.js?v=0.14.9';
import {pollinatorDetails} from './pollinator.js?v=0.14.9';
import {freshwaterDetails} from './freshwater.js?v=0.14.9';
import {nightshiftDetails} from './nightshift.js?v=0.14.9';
import {sonoranDetails} from './sonoran.js?v=0.14.9';
import {REGIONS} from './regions.js?v=0.14.9';
import {RETURN_NOTES} from './returns.js?v=0.14.9';
import {TOOL_NAMES,borrowTool as borrow,equipTool as equip,parkBarrow} from './tools.js?v=0.14.9';
const $=id=>document.getElementById(id);
let storage;try{storage=window.localStorage;}catch{}
const EXPORT_KEY='living-earth-last-export';// Separate additive key: the save format itself is unchanged.
const lastExport=()=>{try{return Number(storage?.getItem(EXPORT_KEY))||0;}catch{return 0;}};
try{navigator.storage?.persist?.().catch(()=>{});}catch{}
// A navigation can terminate a pending lock request. Only this same tab's
// immediate reload may replay its checkpoint, never over a different revision.
const reloadKey=SAVE_KEY+'-reload';
function loadSession(){
 const result=readProgress(storage);
 try{
  const raw=sessionStorage.getItem(reloadKey);
  if(!raw)return result;
  sessionStorage.setItem(reloadKey,'');
  if(result.blocked||result.unavailable||result.recovered||
     performance.getEntriesByType('navigation')[0]?.type!=='reload')return result;
  const pending=JSON.parse(raw);
  if(pending.base!==result.revision)return result;
  const recovered=writeProgress(storage,pending.value,{expectedRaw:pending.base});
  result.state=recovered;result.revision=JSON.stringify(recovered);
 }catch{/* A refused checkpoint must not replace a readable collection. */}
 return result;
}
const loaded=storage?await withSaveLock(loadSession).catch(()=>({state:fresh(),unavailable:true,revision:null,blocked:false})):readProgress(null);
const noStorage=!storage||!!loaded.unavailable;let state=loaded.state,blocked=loaded.blocked,revision=loaded.revision,world,selected=null,place=places[0],toastTimer,rewardTimer,panelFocus=null,audio;
const done=id=>state.completed.includes(id),steps=id=>state.tasks[id]||[],collected=id=>state.dolls.includes(id);
const escape=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const toSpecies=Object.fromEntries(Object.entries(CATALOG).filter(([,c])=>c.species).map(([id,c])=>[id,c.species]));
const details={
 meadow:{title:'A place for monarchs',description:'Watch the monarch, then plant milkweed in both beds.',actions:{observe:'Find the two prepared planting beds.', 'plant-1':'Milkweed planted. Watch the flowers grow.','plant-2':'A second patch of milkweed is growing.'}},
 forest:{title:'Give the forest a new beginning',description:'Walk to each prepared spot and plant a native sapling.',actions:{'tree-1':'A native sapling is taking root.','tree-2':'One more place for a future tree.','tree-3':'A new woodland begins with small acts.'}},
 care:{title:'Follow a trail to a friend',description:'Follow three sets of pawprints, then tell the care team where the dog is.',actions:{'paw-1':'The trail continues farther along the path.','paw-2':'You are getting closer. Keep following the prints.','paw-3':'There’s our friend. Stay back, and let the care team know.','dog':'You told the care team, and they brought the dog safely back. With a dog you do not know, always stay back and tell a trusted grown-up.'}},
 pond:{title:'Help the frog’s pond',description:'Compare two water samples, then plant a shoreline buffer.',actions:{'sample-1':'Water by the lily pads looks clearer.','sample-2':'Runoff water looks cloudier. Further tests would be needed to identify pollution.','buffer':'Shoreline plants can help reduce future runoff.'}},
 fungi:{title:'Wake a world inside the log',description:'Examine dry wood, add water, and observe the fungi.',actions:{dry:'The wood is dry. Try the watering can.','water':'Moist wood supports growth in this simplified model.','observe':'Fungi help recycle nutrients. Different fungi need different conditions.'}},
 museum:{title:'Walk through a changing Gulf',description:'Visit the living Gulf, the 2010 spill, and restoration.',actions:{before:'The Gulf supports wildlife, coastal habitats, and communities.',spill:'On April 20, 2010, the Deepwater Horizon explosion began a massive oil spill.',restore:'Restoration and monitoring continue long after an emergency.'}}
};
Object.assign(details,expansionDetails,fieldDetails,biomeDetails,{nightsky:nightskyDetails,tidepool:tidepoolDetails,pollinator:pollinatorDetails,freshwater:freshwaterDetails,nightshift:nightshiftDetails,sonoran:sonoranDetails});
// Toasts queue instead of replacing each other, and stay up longer for longer lessons.
const toastQueue=[];let toastNow=null,toastAt=0;
function scheduleToast(){clearTimeout(toastTimer);const full=Math.min(12000,4000+55*toastNow.length),wait=toastQueue.length?Math.min(full,2500+30*toastNow.length):full;toastTimer=setTimeout(nextToast,Math.max(0,toastAt+wait-Date.now()));}
function nextToast(){toastNow=toastQueue.shift()??null;if(toastNow===null){$('toast').classList.remove('visible');return;}toastAt=Date.now();$('toast').textContent=toastNow;$('toast').classList.add('visible');scheduleToast();}
function toast(message){message=String(message);if(message===toastNow&&!toastQueue.length){toastAt=Date.now();scheduleToast();return;}if(toastQueue.includes(message))return;toastQueue.push(message);if(toastQueue.length>3)toastQueue.splice(0,toastQueue.length-3);if(toastNow===null)nextToast();else scheduleToast();}
function sound(reward=false){if(!state.settings.sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();const t=audio.currentTime;for(const [i,f] of (reward?[523.25,659.25,783.99]:[659.25]).entries()){const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=f;o.connect(g);g.connect(audio.destination);const at=t+i*.085;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.035,at+.015);g.gain.exponentialRampToValueAtTime(.0001,at+.48);o.start(at);o.stop(at+.5);}}catch{}}
// DRAFT WORDING — awaiting Jason's review (save-conflict recovery message).
let saveWarned=false;
// iPhone Safari only starts audio from a tap or key press, so wake the sound inside those gestures.
function unlockAudio(){if(!state.settings.sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state!=='running')audio.resume();}catch{}}
window.addEventListener('pointerup',unlockAudio,true);window.addEventListener('keydown',unlockAudio,true);
// Let the phone rest the sound hardware when the page goes away; the next tap or key wakes it again.
function quietAudio(){try{if(audio&&audio.state==='running')audio.suspend();}catch{}}
let conflict=false;
function saveConflict(){blocked=true;conflict=true;if($('chooseImport'))$('chooseImport').disabled=true;if($('restorePrevious'))$('restorePrevious').disabled=true;$('saveStatus').textContent='Another tab changed progress';$('backupNudge').hidden=true;$('conflictNotice').hidden=false;syncGuide();toast('Another tab changed this collection. Choose Keep both to combine them, or export this session.');}
// One-tap recovery (0.8.2): combine this tab with the saved collection so neither tab's progress is lost.
async function keepBoth(){
 try{return await withSaveLock(mergeLocked,true);}catch(e){saveFailure(e);return false;}
}
function mergeLocked(){if(!conflict||noStorage)return false;try{const raw=storage.getItem(SAVE_KEY),saved=writeProgress(storage,mergeProgress(state,raw),{expectedRaw:raw});state=saved;revision=JSON.stringify(saved);blocked=false;conflict=false;$('conflictNotice').hidden=true;$('saveStatus').textContent='Saved locally';saveWarned=false;if(world&&world.moisture===0&&steps('fungi').includes('water'))world.moisture=1;if(selected&&!collected(selected))selected=null;update();toast('Both tabs’ progress is kept together now.');return true;}catch{toast('This tab’s progress is still here. Export it in Settings to keep it safe.');return false;}}
$('conflictKeepBoth').onclick=()=>{keepBoth();$('world').focus();};
// v5 records earned steps, not current moisture. Keep local scene state separate
// and use it only with the exact matching snapshot, never with an unrelated import.
const moistureKey=SAVE_KEY+'-moisture';
function currentMoisture(){
 if(!steps('fungi').includes('water'))return 0;
 try{
  const entry=JSON.parse(storage?.getItem(moistureKey)||'[]').find(e=>e.raw===revision);
  if(entry&&[0,1,2].includes(entry.level))return entry.level;
 }catch{}
 return 1;
}
function rememberMoisture(){
 if(!world||!steps('fungi').includes('water')||done('fungi'))return;
 try{
  const prior=storage.getItem(SAVE_KEY+'-previous');
  const entries=JSON.parse(storage.getItem(moistureKey)||'[]');
  const kept=entries.filter(e=>e.raw===prior&&e.raw!==revision).slice(0,1);
  storage.setItem(moistureKey,JSON.stringify([{raw:revision,level:world.moisture},...kept]));
 }catch{/* Optional scene detail must never prevent saving earned progress. */}
}
function saveFailure(e){
 if(e.code==='save-conflict')saveConflict();
 else{$('saveStatus').textContent='Progress needs a backup';if(!saveWarned){saveWarned=true;toast(e.message||'Save unavailable. Export your collection in Settings.');}}
 return false;
}
let saving=0;
function save(){
 if(blocked||noStorage)return Promise.resolve(false);
 const ticket=++saving,status=$('saveStatus');
 status.setAttribute('aria-busy','true');
 if(status.textContent==='Saved locally')status.textContent='';
 return withSaveLock(saveLocked,true).catch(saveFailure).finally(()=>{
  if(ticket===saving)status.removeAttribute('aria-busy');
 });
}
function saveLocked(){
 if(blocked||noStorage)return false;
 try{const saved=writeProgress(storage,state,{expectedRaw:revision});revision=JSON.stringify(saved);rememberMoisture();saveWarned=false;$('saveStatus').textContent='Saved locally';return true;}
 catch(e){return saveFailure(e);}
}
function update(){
 syncGuide();$('dollCount').textContent=state.dolls.length+'/'+IDS.length;$('cardCount').textContent=state.dolls.length;$('mapChoices').innerHTML=mapSummary()+`<button type="button" id="journalChoice" class="journal-choice">Find my next discovery<small>Field journal · ${state.completed.length} of ${IDS.length} places helped</small></button>`+places.map(p=>`<button type="button" data-place="${p.id}">${escape(p.name)}<small>${REGIONS[p.region||'park'].name} · ${p.id==='commons'?'Your cottage & the park':collected(p.id)?'Collectible found':done(p.id)?'A collectible is waiting':'A little help makes a difference'}</small></button>`).join('');
 $('mapChoices').querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{closeMap();travel(b.dataset.place);});$('journalChoice').onclick=showJournal;
 world?.sync();updateToolbelt();updateObjective();if(world?.inside)drawTray();
}
// One line at the top of the map: how many places are helped and a suggested next stop (derived, nothing saved).
function mapSummary(){const open=places.find(p=>IDS.includes(p.id)&&!done(p.id)&&!(CATALOG[p.id].requires&&!done(CATALOG[p.id].requires))),waiting=places.find(p=>done(p.id)&&!collected(p.id));const next=open?'Next stop: '+open.name:waiting?'Your thank-you waits at '+waiting.name:IDS.every(done)?'Every place has your help.':'';return `<p class="map-summary">${state.completed.length} of ${IDS.length} places helped${next?' · '+escape(next):''}</p>`;}
function updateToolbelt(){const belt=$('toolbelt');belt.hidden=!world||world.inside||!state.tools.length;if(belt.hidden)return;$('toolStatus').textContent=state.barrow.attached?'Pushing · '+(state.barrow.load==='compost'?'soil loaded':'empty'):state.equipped?TOOL_NAMES[state.equipped]+' equipped':'Hands free';$('toolChoices').innerHTML=state.tools.map(id=>`<button type="button" data-tool="${id}" aria-pressed="${state.equipped===id}">${TOOL_NAMES[id]}</button>`).join('')+(state.barrow.attached?'<button type="button" id="parkBarrow">Park wheelbarrow</button>':'<button type="button" id="findBarrow" aria-label="Find the wheelbarrow in '+REGIONS[state.barrow.region].name+'">Wheelbarrow<span class="tool-where"> · '+REGIONS[state.barrow.region].name+'</span></button>');$('toolChoices').querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{if(world.workshop.busy)return;equip(state,state.equipped===b.dataset.tool?null:b.dataset.tool);save();updateToolbelt();updateObjective();$('world').focus();});if($('findBarrow'))$('findBarrow').onclick=()=>{if(world.workshop.busy)return;const b=state.barrow;world.switchRegion(b.region,{x:b.x+1.5,z:b.z+1.5});$('world').focus();};if($('parkBarrow'))$('parkBarrow').onclick=()=>{parkBarrow(state);save();updateToolbelt();updateObjective();$('world').focus();};}
const BORROW={shovel:['garden','borrow-shovel'],wateringcan:['garden','borrow-can'],binoculars:['desert','borrow-binoculars'],icedrill:['ice','borrow-drill']};
function borrowTool(id){const step=BORROW[id];if(!step)return;borrow(state,id);action(...step);save();updateToolbelt();}
function action(zone,step){if(done(zone)||steps(zone).includes(step))return;if(!state.settings.onboarded)state.settings.onboarded=true;state.tasks[zone]??=[];state.tasks[zone].push(step);sound();toast(details[zone].actions[step]||'A little help makes a difference.');
 if(ACTION_IDS[zone].every(s=>steps(zone).includes(s))){state.completed.push(zone);const sp=toSpecies[zone];if(sp&&!state.discovered.includes(sp))state.discovered.push(sp);$('rewardName').textContent=dollNames[zone];$('reward').hidden=false;clearTimeout(rewardTimer);rewardTimer=setTimeout(()=>$('reward').hidden=true,6000);sound(true);}
 save();update();}
function collect(zone){if(!done(zone)||collected(zone))return;const before=unlockedShelves(state);state.dolls.push(zone);if(CATALOG[zone].requires&&state.rotations[zone]===undefined)state.rotations[zone]=Math.PI;const earned=unlockedShelves(state).filter(id=>!before.includes(id));save();sound(true);$('reward').hidden=true;toast(dollNames[zone]+' · In pocket · Card earned'+(earned.length?' · '+SHELVES.find(s=>s.id===earned[0]).name+' shelves unlocked!':''));update();backupNudge();}
// Safari can clear site storage after a week without visits, so offer a backup when none is recent.
function backupNudge(){if(noStorage||blocked)return;const last=lastExport();if(last&&Date.now()-last<7*864e5)return;$('guideTip').hidden=true;$('backupNudge').hidden=false;}
function exportBackup(){
 if(!exportText(JSON.stringify(state,null,2),'Living-Earth-Collection.json'))return;
 try{storage?.setItem(EXPORT_KEY,String(Date.now()));}catch{}
  if(document.activeElement===$('backupNudgeExport'))$('world').focus();
 $('backupNudge').hidden=true;toast('Your collection backup is ready.');
}
$('backupNudgeExport').onclick=exportBackup;$('backupNudgeClose').onclick=()=>{$('backupNudge').hidden=true;$('world').focus();};
// Screen readers hear the place and objective when they change, never the moment-to-moment percentage.
let spoken='';
function announce(text){if(!text||text===spoken)return;spoken=text;$('srStatus').textContent=text;}
function placeName(p){const r=REGIONS[p.region||'park'].name;return r===p.name?p.name:r+', '+p.name;}
function needsBarrow(){
 const g=steps('garden');
 return !done('garden')&&!state.barrow.attached&&g.includes('take-barrow')&&g.includes('dig-1')&&g.includes('dig-2')&&!g.includes('deliver-compost');
}
function barrowHint(){return 'Find the wheelbarrow in '+REGIONS[state.barrow.region].name;}
function hint(id,progress){const region=places.find(x=>x.id===id)?.region||'park';
 if(CATALOG[id]?.requires&&!done(CATALOG[id].requires))return {kicker:'ANOTHER DISCOVERY AWAITS',title:details[id].title,detail:'First complete '+details[CATALOG[id].requires].title.toLowerCase()+'.',progress:''};
 if(id==='commons')return {kicker:state.dolls.length?'MAKE IT YOURS':'YOUR FIRST LITTLE WONDER',title:state.dolls.length?'Your shelf is waiting':'Find a creature. Lend a hand.',detail:state.dolls.length?'Enter your cottage to arrange your collection.':'Follow the path past your cottage to the monarch in Pollinator Meadow.',progress:state.dolls.length+'/'+IDS.length};
 const kicker=collected(id)?'A LITTLE KINDNESS, KEPT FOREVER':done(id)?'YOUR THANK-YOU IS WAITING':'LEARN BY DOING';
 const title=collected(id)?dollNames[id]+' found':done(id)?'Pick up your little wonder':details[id].title;
 let message=details[id].description;
 if(id==='meadow'&&!done(id)){message=!steps(id).includes('observe')?(progress>0?'Watch quietly… '+Math.round(progress*100)+'%':'Approach the flying monarch and watch it.'):'Walk to the two soil beds and plant milkweed.';}
 if(id==='garden'&&!done(id)){const prompts={'borrow-shovel':'Fetch the shovel outside the garden shed.','dig-1':'Equip the shovel and dig the first marked bed.','dig-2':'Dig the other marked bed with your shovel.','take-barrow':'Take the wheelbarrow beside the shed.','load-compost':'Push the wheelbarrow to the soil & compost pile.','deliver-compost':'Push your loaded wheelbarrow to the ring beside the beds.','plant-seedlings':'Plant seedlings from the tray beside the beds.','borrow-can':'Fetch the watering can outside the garden shed.','water-bed':'Equip the watering can, then water the beds.'};message=prompts[ACTION_IDS.garden.find(x=>!steps(id).includes(x))];}
 if(id==='garden'&&needsBarrow())message=barrowHint();
 if(id==='wetland'&&!done(id)){const prompts={'rain-model':'Find the rain lever beside the boardwalk.','litter-1':'Clear the litter beside the boardwalk.','litter-2':'Clear the other piece of litter.','dig-reed-1':'Equip your shovel and prepare the first marked plot.','plant-reed-1':'Plant reeds in the prepared plot.','dig-reed-2':'Prepare the second marked plot with your shovel.','plant-reed-2':'Plant the second patch of reeds.','sample-water':'Compare the water beside the planted edge.'};message=prompts[ACTION_IDS.wetland.find(x=>!steps(id).includes(x))];}
 if(details[id].prompts&&!done(id))message=details[id].prompts[ACTION_IDS[id].find(x=>!steps(id).includes(x))];
 if(id==='care'&&!done(id))message=steps(id).includes('paw-3')?'The dog is nearby. Keep your distance and tell the care team where it is.':'Follow the next set of pawprints on the path.';
 if(id==='fungi'&&!done(id)){message=!steps(id).includes('dry')?'Examine the dry fallen log.':!steps(id).includes('water')?'Use the watering can beside the log.':world?.moisture===2?'Too much water. Use the can again to drain it.':world?.moisture===0?'The log is dry again. Add a little water with the can.':'Look closely at the mushrooms growing on the log.';}
 return {kicker,title,detail:collected(id)?(region==='park'?'Find another habitat, or display your collection at home.':'Follow the '+({wetland:'boardwalk',desert:'trail',ice:'flags'}[region]||'path')+' to the Home Park sign, or choose Explore the world.'):done(id)?'Walk to the floating figurine and collect it.':message||'A little help makes a difference.',progress:done(id)?'✓':steps(id).length+'/'+ACTION_IDS[id].length};
}
function updateObjective(progress){
 renderObjective(progress);
 if(world&&!world.inside&&progress===undefined)
  announce([placeName(place),$('objectiveTitle').textContent,$('objectiveDetail').textContent,$('objectiveProgress').textContent].filter(Boolean).join('. '));
}
function renderObjective(progress){if(!world||world.inside)return;const h=hint(place.id,progress);$('objectiveKicker').textContent=h.kicker;$('objectiveTitle').textContent=h.title;$('objectiveDetail').textContent=h.detail;$('objectiveProgress').textContent=h.progress;}
// Field journal (LE SETUPv21): derived from progress only, reuses the objective hints, Explore travel and return-visit signs. Saves nothing.
function travel(id){if(!world){showSettings();return;}if(world.workshop.busy){toast('Finish this action first.');return;}if(world.inside)leaveCottage();world.focus(id);$('world').focus();updateObjective();}
function journalEntry(id){const p=places.find(x=>x.id===id);return `<button type="button" class="journal-entry" data-journal="${id}">${escape(p.name)}<small>${REGIONS[p.region||'park'].name} · ${escape(hint(id).title)}</small></button>`;}
function showJournal(){const started=id=>!done(id)&&steps(id).length>0,groups=[['In progress',IDS.filter(started)],['Not started yet',IDS.filter(id=>!done(id)&&!started(id))],['Thank-yous waiting',IDS.filter(id=>done(id)&&!collected(id))],['Places you’ve helped',IDS.filter(collected)]].filter(g=>g[1].length);
 openPanel('FIELD JOURNAL','Find my next discovery',`<p>${state.completed.length} of ${IDS.length} places helped. Choose one to see where it is.</p>${groups.map(([t,ids])=>`<h3>${t}</h3><div class="journal-list">${ids.map(journalEntry).join('')}</div>`).join('')}<button type="button" id="journalExplore" class="secondary">Back to exploring</button>`);
 $('panelBody').querySelectorAll('[data-journal]').forEach(b=>b.onclick=()=>showDestination(b.dataset.journal));$('journalExplore').onclick=closePanel;}
function showDestination(id){const p=places.find(x=>x.id===id),h=hint(id),here=place.id===id&&!world.inside;
 openPanel('FIELD JOURNAL',p.name,`<p class="journal-where">Map area: ${REGIONS[p.region||'park'].name}${here?' · You are here':''}</p><p><strong>${escape(h.title)}</strong><br>${escape(collected(id)?details[id].description:h.detail)}</p>${done(id)&&RETURN_NOTES[id]?'<p>Come back here to see what your help changed.</p>':''}<div class="journal-actions"><button type="button" id="journalGo" class="primary">Show me there</button><button type="button" id="journalBack" class="secondary">Back to journal</button><button type="button" id="journalExplore" class="secondary">Back to exploring</button></div>`);
 $('journalGo').onclick=()=>{closePanel();travel(id);};$('journalBack').onclick=showJournal;$('journalExplore').onclick=closePanel;}
function nearest(o){const b=$('interact');b.hidden=!o;if(o)b.querySelector('span').textContent=o.name;}
function closeMap(){const returnFocus=$('mapChoices').contains(document.activeElement);$('mapChoices').hidden=true;$('mapToggle').setAttribute('aria-expanded','false');if(returnFocus)$('mapToggle').focus();}
$('mapToggle').onclick=()=>{if(!$('mapChoices').hidden){closeMap();return;}const hidden=false;if(world){world.keys.clear();world.velocity.set(0,0,0);}$('mapChoices').hidden=hidden;$('mapToggle').setAttribute('aria-expanded',String(!hidden));};
function enterCottage(){if(world.workshop.busy){toast('Finish this action first.');return;}closeMap();world.enter();document.body.classList.add('in-cottage');$('collectionButton').setAttribute('aria-labelledby','leaveCottage');announce('Your collection cottage.');$('placeNumber').textContent='YOUR COLLECTION COTTAGE';$('placeTitle').textContent='Little wonders.\nAll yours.';$('placeDescription').textContent='A shelf full of places you’ve helped.';$('shelfTools').hidden=false;$('celebrate').hidden=!IDS.every(done);if(!$('celebrate').hidden&&!state.settings.celebrateSeen){state.settings.celebrateSeen=true;save();toast('Every place on the map has your care in it. Celebrate your journey whenever you like.');}$('shelfCategories').hidden=false;$('reward').hidden=true;const eligible=state.wall==='first-finds'?state.dolls:state.dolls.filter(id=>CATALOG[id].category===state.wall);selected=eligible.includes(selected)?selected:eligible[0]||null;drawTray();updateToolbelt();syncGuide();}
function leaveCottage(){world.leave();$('collectionButton').removeAttribute('aria-labelledby');document.body.classList.remove('in-cottage');$('shelfTools').hidden=true;$('shelfCategories').hidden=true;world.lastPlace='';world.updatePlace();$('world').focus();updateToolbelt();syncGuide();}
function drawTray(){$('celebrate').hidden=!IDS.every(done);
 const {wall:focusedWall,doll:focusedDoll}=document.activeElement?.dataset||{};
 const unlocked=unlockedShelves(state),wall=SHELVES.find(s=>s.id===state.wall)||SHELVES[0],pocket=state.dolls.filter(id=>locationOf(state,id).pocket).length;
 $('shelfCategories').innerHTML=SHELVES.map(s=>`<button type="button" data-wall="${s.id}" class="${state.wall===s.id?'active':''}" ${unlocked.includes(s.id)?'':'disabled'} title="${escape(unlocked.includes(s.id)?s.name:s.hint)}">${escape(s.name)}${unlocked.includes(s.id)?'':' · locked'}</button>`).join('');
 $('shelfCategories').querySelectorAll('[data-wall]').forEach(b=>b.onclick=()=>{state.wall=b.dataset.wall;if(selected&&state.wall!=='first-finds'&&CATALOG[selected].category!==state.wall)selected=state.dolls.find(id=>CATALOG[id].category===state.wall)||null;save();world.sync();drawTray();});
 $('placeDescription').textContent=wall.name+' · '+unlocked.length+' of '+SHELVES.length+' shelf walls earned';
 $('pocketSummary').textContent=pocket+' in pocket · '+(state.dolls.length-pocket)+' on display · '+state.dolls.length+' cards';
 const trayScroll=$('dollTray').scrollTop,visibleDolls=state.wall==='first-finds'?state.dolls:state.dolls.filter(id=>CATALOG[id].category===state.wall);$('dollTray').innerHTML=visibleDolls.map(id=>{const loc=locationOf(state,id);return `<button type="button" data-doll="${id}" class="${selected===id?'selected':''}" aria-pressed="${selected===id}"><strong>${escape(dollNames[id])}</strong><small class="doll-status ${loc.pocket?'pocket':'displayed'}">${escape(loc.label)}</small></button>`;}).join('');
 $('dollTray').scrollTop=trayScroll;
 $('shelfHint').textContent=state.dolls.length?(selected?'Choose a shelf space for your '+dollNames[selected].toLowerCase()+'.':'Choose a doll, then a shelf space.'):'Help a creature to earn a doll, a card, and shelves for its type.';
 $('dollTray').querySelectorAll('button').forEach(b=>b.onclick=()=>{selected=b.dataset.doll;if(state.wall!=='first-finds'&&CATALOG[selected].category!==state.wall)state.wall=CATALOG[selected].category;save();world.sync();drawTray();});
 $('rotateDoll').disabled=!selected||!state.placements.includes(selected);$('pocketDoll').disabled=!selected||locationOf(state,selected).pocket;$('inspectDoll').disabled=!selected;
 if(focusedDoll||focusedWall){
  const selector=focusedDoll?'[data-doll="'+CSS.escape(focusedDoll)+'"]':'[data-wall="'+CSS.escape(focusedWall)+'"]';
  (document.querySelector(selector)||$('leaveCottage')).focus({preventScroll:true});
 }
}
function placeDoll(index){if(!selected||!collected(selected))return;try{placeCollectible(state,selected,index);save();world.sync();sound();drawTray();toast(dollNames[selected]+' · '+locationOf(state,selected).label);}catch(e){toast(e.message);}}
$('pocketDoll').onclick=()=>{if(!selected)return;pocketCollectible(state,selected);save();world.sync();drawTray();document.querySelector('[data-doll="'+CSS.escape(selected)+'"]')?.focus();toast(dollNames[selected]+' is in your pocket.');};
$('rotateDoll').onclick=()=>{if(!selected||!state.placements.includes(selected))return;state.rotations[selected]=((state.rotations[selected]||0)+Math.PI/4)%(Math.PI*2);save();world.sync();};
$('inspectDoll').onclick=()=>selected&&showCard(selected);$('leaveCottage').onclick=leaveCottage;$('collectionButton').onclick=()=>!world?showSettings():world.inside?leaveCottage():enterCottage();$('interact').onclick=()=>{world.interact();$('world').focus();};
let importTicket=0;
function openPanel(kicker,title,html){importTicket++;closeMap();if($('panelBackdrop').hidden)panelFocus=document.activeElement;if(world){world.paused=true;world.keys.clear();world.velocity.set(0,0,0);world.stickInput=null;}$('panelKicker').textContent=kicker;$('panelTitle').textContent=title;$('panelBody').innerHTML=html;$('panelBackdrop').hidden=false;setInert(true);$('panelClose').focus();}
// While a panel is open the rest of the page is inert, so Tab and screen readers stay in the dialog.
function setInert(on){
 const recovering=!$('webglError').hidden;
 for(const el of document.body.children){
  if(['panelBackdrop','toast'].includes(el.id)||el.tagName==='SCRIPT')continue;
  el.inert=on||(recovering&&el.id!=='webglError');
 }
}
function showRecovery(){
 if(world){
  world.paused=true;world.keys.clear();world.stickInput=null;world.velocity.set(0,0,0);
  world.destination=null;world.pending=null;world.route=[];
 }
 closeMap();$('webglError').hidden=false;
 if(!$('panelBackdrop').hidden){closePanel();return;}
 setInert(false);$('webglRetry').focus();
}
function closePanel(){
 importTicket++;$('panelBackdrop').hidden=true;setInert(false);
 if(!$('webglError').hidden){
  (panelFocus&&$('webglError').contains(panelFocus)?panelFocus:$('recoveryBackups')).focus();
  return;
 }
 if(world){
  world.paused=false;
  const opener=panelFocus?.isConnected&&panelFocus.getClientRects().length&&!panelFocus.disabled;
  const direct=panelFocus?.matches?.('#settingsButton,#cardsButton,#journalButton');
  (opener&&(world.inside||direct)?panelFocus:world.canvas).focus();
 }
}
// 0.8 finale (LE SETUPv19): once all 16 activities are complete, an optional, replayable thank-you. Reads progress only.
function celebrate(){const left=IDS.filter(id=>!collected(id)).length,motion=!state.settings.reducedMotion&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 openPanel('YOUR JOURNEY','Thank you, explorer',`<div class="celebration${motion?' moving':''}" aria-hidden="true">${['#e0795a','#f2c94c','#8fb7a0','#c98bd6','#7fb3d5'].map((c,i)=>`<span style="--c:${c};--i:${i}"></span>`).join('').repeat(3)}</div><p>You watched quietly, planted, cleaned up, measured and made room for wild things in every place on the map. Each little wonder on your shelves marks a choice you made with care.</p><p>Real habitats need care like this again and again, and real research needs patient measuring. Thank you for practicing both here.</p>${left?`<p>${left===1?'One thank-you is':left+' thank-yous are'} still waiting where you left ${left===1?'it':'them'}.</p>`:''}<button id="celebrateDone" class="primary">Back to my shelves</button>`);
 $('celebrateDone').onclick=closePanel;sound(true);}
$('celebrate').onclick=celebrate;
$('panelClose').onclick=closePanel;$('panelBackdrop').onclick=e=>{if(e.target===$('panelBackdrop'))closePanel();};window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('panelBackdrop').hidden)closePanel();else closeMap();}if(e.key==='Tab'&&!$('panelBackdrop').hidden){const f=[...$('panel').querySelectorAll('button,a,input,summary')].filter(x=>!x.disabled&&!x.hidden&&x.offsetParent!==null);if(!f.length)return;if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===f.at(-1)){e.preventDefault();f[0].focus();}}});
const OUTSIDE_NOTE='<p class="outside-note">Links marked ↗ open a website outside the game. Ask a grown-up first.</p>';
function showGuide(){openPanel('LOOK A LITTLE CLOSER','The field guide',`<p>A real-world companion to your little wonders. Explore whenever you’re curious.</p><button type="button" id="guideJournal" class="secondary">Find my next discovery</button><div class="guide-grid">${Object.entries(species).map(([id,s])=>`<button type="button" class="guide-card" data-species="${id}"><img src="${s.image}" alt="Real photograph of ${escape(s.name)}"><strong>${escape(s.name)}</strong><small>${escape(s.group)}</small></button>`).join('')}<button type="button" class="guide-card" data-species="museum"><strong>The changing Gulf</strong><small>History & restoration</small><p>A closer look at the museum’s story.</p></button></div>${fieldNotes()}`);$('panelBody').querySelectorAll('[data-species]').forEach(b=>b.onclick=()=>showSpecies(b.dataset.species));$('guideJournal').onclick=showJournal;}
// Field notes: every step message already earned, derived from saved progress (nothing new is saved).
function fieldNotes(){const parts=IDS.map(id=>{const earned=ACTION_IDS[id].filter(s=>done(id)||steps(id).includes(s)).map(s=>details[id]?.actions?.[s]).filter(Boolean);return earned.length?`<details class="field-notes"><summary>${escape(details[id].title)} · ${earned.length}</summary><ul>${earned.map(m=>`<li>${escape(m)}</li>`).join('')}</ul></details>`:'';}).join('');return `<h3>Field notes</h3>${parts||'<p>Help a habitat and what you learn there will be kept here to read again.</p>'}`;}
function showSpecies(id){if(id==='museum'){openPanel('NATURE MUSEUM','The Gulf’s long recovery',`<p>The Gulf of Mexico supports marine life, coastal habitats, fisheries, and communities.</p><p>An explosion on April 20, 2010 began the Deepwater Horizon oil spill. Oil injured natural resources, and cleanup required coordinated action.</p><p>Restoration and monitoring continue after the emergency response. Rebuilding ecosystems is a long process.</p><p>The museum is a simplified historical exhibit. Your Gulf guardian turtle is a symbolic collectible.</p>${OUTSIDE_NOTE}<p><a target="_blank" rel="noopener noreferrer" href="${historySource.url}">Explore the NOAA timeline ↗</a></p><button id="backGuide" class="secondary">← All discoveries</button>`);}else{const s=species[id];if(!s)return;openPanel('THE REAL WORLD BEHIND YOUR WONDER',s.name,`<img class="species-photo" src="${s.image}" alt="Real photograph of ${escape(s.name)}"><p class="scientific">${escape(s.scientific)}</p><p>${escape(s.wow)}</p><h3>A part of a living world</h3><p>${escape(s.role)}</p><h3>Where to look</h3><p>${escape(s.habitat)}</p><p>Your 3D figurine is a stylized collectible. This photograph shows the real organism.</p>${OUTSIDE_NOTE}<p class="photo-credit">Photo: ${escape(s.credit)} · ${escape(s.license)} · <a href="${s.source}" target="_blank" rel="noopener noreferrer">Original source ↗</a></p><button id="backGuide" class="secondary">← All discoveries</button>`);}$('backGuide').onclick=showGuide;}
// The six newer collector cards have scenes of their own (0.14.5); before, each showed the Gulf rig and turtle.
const CARD_SCENES={
 nightsky:'<g fill="#f7f0d2"><circle cx="24" cy="30" r="1.8"/><circle cx="58" cy="62" r="1.4"/><circle cx="92" cy="24" r="2.2"/><circle cx="120" cy="52" r="1.6"/><circle cx="148" cy="30" r="2.4"/><circle cx="176" cy="58" r="1.6"/><circle cx="38" cy="92" r="1.4"/><circle cx="200" cy="22" r="1.6"/><circle cx="212" cy="80" r="1.8"/><circle cx="276" cy="88" r="1.6"/></g><path d="M92 24 120 52 148 30 176 58" stroke="#f7f0d2" stroke-width="1.4" opacity=".6" fill="none"/><path d="M0 158Q90 118 180 150T300 142V200H0Z" fill="#28473f"/><g fill="#efe9d6"><path d="M146 128q-38-30-44 2 4 22 40 10zM154 128q38-30 44 2-4 22-40 10z"/><path d="M144 138q-26 6-22 24 14 6 26-14zM156 138q26 6 22 24-14 6-26-14z" opacity=".85"/></g><ellipse cx="150" cy="138" rx="4.5" ry="16" fill="#8a7a63"/><path d="M147 122q-4-12-12-14m18 14q4-12 12-14" stroke="#8a7a63" stroke-width="2" fill="none"/><g stroke="#5f8a6c" stroke-width="4"><path d="M44 196v-28m212 26v-30"/></g><g fill="#f4efe0"><circle cx="44" cy="164" r="8"/><circle cx="256" cy="160" r="8"/></g>',
 tidepool:'<path d="M0 104h300v34H0z" fill="#6fa7ad"/><path d="M0 116q20-8 40 0t40 0 40 0 40 0 40 0 40 0 40 0 20 0" stroke="#d8ece8" stroke-width="3" fill="none"/><path d="M0 136q60-22 120-8t180-6v78H0Z" fill="#8d8577"/><ellipse cx="150" cy="164" rx="106" ry="26" fill="#6d665b"/><ellipse cx="150" cy="162" rx="98" ry="21" fill="#4f8f98"/><path d="m104 146 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#df8a55"/><g stroke="#b78bb0" stroke-width="5" stroke-linecap="round"><path d="M160 172v-14m-8 15-6-12m22 11 6-12m-14 12-14-6m28 5 14-6"/></g><ellipse cx="160" cy="174" rx="13" ry="6" fill="#8d6388"/><g fill="#c65f45"><ellipse cx="212" cy="160" rx="13" ry="8"/><path d="M198 154q-10-10-3-14 6 4 8 12zm28 0q10-10 3-14-6 4-8 12z"/></g><path d="m202 166-8 7m13-4-5 8m20-11 8 7m-13-4 5 8" stroke="#c65f45" stroke-width="2.5"/><path d="M20 176q14-18 26 0zm230 6q14-20 30 0z" fill="#6d665b"/>',
 pollinator:'<path d="M0 150Q80 128 160 150T300 142V200H0Z" fill="#83a86c"/><path d="M58 200q34-26 78-28t66-24" stroke="#cdd9a0" stroke-width="22" fill="none" opacity=".75"/><g stroke="#4f7a4c" stroke-width="4"><path d="M40 196v-46m34 46v-34m112 34v-40m36 40v-54m36 54v-34"/></g><g fill="#d9789f"><circle cx="40" cy="140" r="7"/><circle cx="48" cy="146" r="7"/><circle cx="45" cy="155" r="7"/><circle cx="35" cy="155" r="7"/><circle cx="32" cy="146" r="7"/></g><circle cx="40" cy="148" r="5" fill="#5e4a34"/><g fill="#e8b64c"><circle cx="74" cy="154" r="7"/><circle cx="82" cy="160" r="7"/><circle cx="79" cy="169" r="7"/><circle cx="69" cy="169" r="7"/><circle cx="66" cy="160" r="7"/></g><circle cx="74" cy="162" r="5" fill="#5e4a34"/><g fill="#9a7bbf"><circle cx="186" cy="148" r="7"/><circle cx="194" cy="154" r="7"/><circle cx="191" cy="163" r="7"/><circle cx="181" cy="163" r="7"/><circle cx="178" cy="154" r="7"/></g><circle cx="186" cy="156" r="5" fill="#5e4a34"/><g fill="#e8b64c"><circle cx="222" cy="134" r="7"/><circle cx="230" cy="140" r="7"/><circle cx="227" cy="149" r="7"/><circle cx="217" cy="149" r="7"/><circle cx="214" cy="140" r="7"/></g><circle cx="222" cy="142" r="5" fill="#5e4a34"/><g fill="#d9789f"><circle cx="258" cy="156" r="7"/><circle cx="266" cy="162" r="7"/><circle cx="263" cy="171" r="7"/><circle cx="253" cy="171" r="7"/><circle cx="250" cy="162" r="7"/></g><circle cx="258" cy="164" r="5" fill="#5e4a34"/><path d="M112 116q10-26 34-22" stroke="#6d7f63" stroke-width="2" stroke-dasharray="4 5" fill="none"/><g><ellipse cx="156" cy="82" rx="11" ry="7" fill="#eef3ee" opacity=".9" transform="rotate(-24 156 82)"/><ellipse cx="170" cy="82" rx="11" ry="7" fill="#eef3ee" opacity=".9" transform="rotate(20 170 82)"/><ellipse cx="164" cy="96" rx="17" ry="11" fill="#e3b13f"/><path d="M158 86v20m8-21v22m7-19v16" stroke="#4a3a2a" stroke-width="4"/><circle cx="182" cy="95" r="6" fill="#4a3a2a"/></g>',
 freshwater:'<path d="M0 132Q70 112 140 126T300 118V200H0Z" fill="#7fa66e"/><path d="M196 118q-60 14-76 38t-60 44h240v-40q-60-8-52-22t36-20z" fill="#6ea6b3"/><path d="M120 168q28-8 56 0t56 0m-76 18q28-8 56 0t56 0" stroke="#d6ebe8" stroke-width="3" fill="none"/><path d="M58 142h10l-2-54h-6z" fill="#7a5f45"/><g fill="#4f8557"><circle cx="46" cy="80" r="22"/><circle cx="76" cy="74" r="24"/><circle cx="62" cy="54" r="22"/></g><g stroke="#4f7a4c" stroke-width="3.5"><path d="M20 196q2-24-4-40m14 40q0-26 6-44m8 44q2-18 12-30M262 150q0-20 6-32m8 34q0-22-6-38m18 36q0-14 6-24"/></g><g fill="#7e6044"><rect x="266" y="104" width="6" height="16" rx="3"/><rect x="267" y="94" width="6" height="16" rx="3" transform="translate(4 6)"/></g><path d="M170 176q16-14 34 0-18 14-34 0zm34 0 13-8v16z" fill="#d99a63"/><circle cx="179" cy="174" r="2" fill="#2f2d2a"/>',
 nightshift:'<g fill="#f7f0d2"><circle cx="30" cy="36" r="1.6"/><circle cx="80" cy="24" r="1.6"/><circle cx="128" cy="44" r="1.6"/><circle cx="170" cy="20" r="1.6"/><circle cx="206" cy="56" r="1.6"/><circle cx="284" cy="86" r="1.6"/></g><path d="M0 146Q90 122 170 146T300 136V200H0Z" fill="#2f4c42"/><path d="M96 74q-14-16-34-12 4 8-2 14 10-2 14 8 8-8 16 0 6-6 12 0 6-8 14-2 0-10 14-10-6-6-2-14-18-2-28 14l-2-6-2 6z" fill="#1f2a33"/><path d="M0 180q70-16 150-6t150-6v32H0Z" fill="#3f6f78"/><path d="M36 178q22-10 44 0" stroke="#8fb6b3" stroke-width="2.5" fill="none"/><ellipse cx="206" cy="174" rx="34" ry="8" fill="#5b8a58"/><g fill="#8db95f"><ellipse cx="206" cy="160" rx="20" ry="13"/><circle cx="196" cy="147" r="6"/><circle cx="214" cy="147" r="6"/><ellipse cx="186" cy="168" rx="9" ry="5"/><ellipse cx="226" cy="168" rx="9" ry="5"/></g><g fill="#22301f"><circle cx="196" cy="146" r="2.6"/><circle cx="214" cy="146" r="2.6"/></g><path d="M195 160q10 6 21 0" stroke="#22301f" stroke-width="2" fill="none"/><g stroke="#5f8a6c" stroke-width="4"><path d="M130 178v-30M262 170v-34"/></g><g fill="#f4efe0"><circle cx="130" cy="144" r="8"/><circle cx="262" cy="132" r="8"/></g>',
 sonoran:'<path d="M0 112 60 78l40 30 54-40 60 42 40-22 46 26v30H0Z" fill="#b88a72"/><path d="M0 140Q80 122 160 142T300 134V200H0Z" fill="#d6ad72"/><g fill="#5f8f5c"><rect x="196" y="52" width="22" height="112" rx="11"/><rect x="168" y="84" width="13" height="38" rx="6.5"/><rect x="233" y="72" width="13" height="40" rx="6.5"/></g><path d="M174 118h30m8-12h28" stroke="#5f8f5c" stroke-width="12"/><path d="M203 58v100m8-100v100" stroke="#4d7a4d" stroke-width="2"/><g fill="#fbf6e6"><circle cx="200" cy="52" r="5"/><circle cx="214" cy="52" r="5"/><circle cx="174" cy="82" r="4.5"/><circle cx="240" cy="70" r="4.5"/></g><path d="M0 188q80-20 150-6t150-4" stroke="#8fae9f" stroke-width="7" fill="none" opacity=".8"/><g stroke="#6f8f52" stroke-width="3"><path d="M28 174v-16m22 20v-18m24 14v-16m34 16v-18m30 16v-16m122 16v-16m20 18v-16"/></g><circle cx="28" cy="154" r="6.5" fill="#e59a2f"/><circle cx="50" cy="156" r="6.5" fill="#e59a2f"/><circle cx="74" cy="154" r="6.5" fill="#8d6bb3"/><circle cx="108" cy="152" r="6.5" fill="#e59a2f"/><circle cx="138" cy="154" r="6.5" fill="#8d6bb3"/><circle cx="260" cy="154" r="6.5" fill="#e59a2f"/><circle cx="280" cy="156" r="6.5" fill="#8d6bb3"/>'
};
function historyIllustration(id){
 const sky={dustbowl:'#e6c68b',desert:'#f1d6a6',ice:'#cfe2ea',nightsky:'#22344f',nightshift:'#2b3b52',tidepool:'#cfe3e4',pollinator:'#cfe4dc',freshwater:'#c8dfdd',sonoran:'#f3d3ae'}[id]||'#a9c9c0',land={dustbowl:'#b4915c',desert:'#d9b27a',ice:'#eef5f6',nightsky:'#35564c',nightshift:'#38574d',tidepool:'#6fa7ad',sonoran:'#c99f79'}[id]||'#66978d';
 const scene=CARD_SCENES[id]||(id==='desert'?`<path d="M0 150Q90 132 180 152T300 146V200H0Z" fill="#c99a66"/><path d="M210 70h40v40h-40z" fill="#c98e62" opacity=".55"/><g fill="#6f9a62"><rect x="70" y="70" width="18" height="90" rx="9"/><rect x="52" y="96" width="12" height="34" rx="6"/><rect x="94" y="84" width="12" height="34" rx="6"/><path d="M58 128h14M88 116h12" stroke="#6f9a62" stroke-width="10"/></g><path d="m168 162 4-46m0 10-22-14m22 6 20-16" stroke="#9bb26a" stroke-width="5" fill="none"/><ellipse cx="172" cy="104" rx="36" ry="14" fill="#b9c97c"/><rect x="166" y="154" width="6" height="12" rx="3" fill="#6f9a62"/><ellipse cx="240" cy="178" rx="16" ry="9" fill="#a7896a"/><ellipse cx="266" cy="180" rx="12" ry="8" fill="#a7896a"/>`:id==='ice'?`<path d="M0 140h300v60H0Z" fill="#4f7f8f"/><path d="M0 132q70-10 130 4l20 18H0Z" fill="#f6fafb"/><path d="M190 150q50-12 110-2v20H186Z" fill="#f6fafb"/><ellipse cx="72" cy="116" rx="38" ry="20" fill="#f3eedf"/><circle cx="108" cy="104" r="14" fill="#f6f2e6"/><circle cx="117" cy="104" r="3" fill="#2f2d2a"/><path d="M52 132v10m14-10v10m18-10v10m14-10v10" stroke="#ece5d2" stroke-width="8" stroke-linecap="round"/><ellipse cx="150" cy="140" rx="8" ry="4" fill="#2f5866"/><path d="m236 120 14-48 16 48Z" fill="#e3eef1"/>`:id==='dustbowl'?`<path d="M0 125Q60 105 120 130T300 128V200H0Z" fill="#c3a068"/><path d="M0 162Q80 125 180 161T300 151V200H0Z" fill="#9f8355"/><path d="M24 89h66v39H24z" fill="#b99163"/><path d="m16 91 41-31 40 31" fill="#d2ad75"/><path d="M0 54Q65 36 142 56M58 78Q136 55 262 75M140 103Q225 89 300 103" fill="none" stroke="#f5e0b2" stroke-width="5" stroke-linecap="round"/><g stroke="#7a8e57" stroke-width="4"><path d="m120 189 6-38m-6 19-9-10m13 0 9-13m19 43 4-46m-3 24-10-12m13 2 8-14m17 48 5-41m-5 20-9-8m11-7 9-9m19 47 6-39m-5 20-10-11m13-3 10-12"/></g>`:id==='river'?`<path d="M0 98h48V60h27v38h20V46h20v52h35v34H0Z" fill="#758c81"/><path d="M13 53h13v45H13zm105-24h14v69h-14z" fill="#657d75"/><path d="M0 142Q80 105 163 144T300 139V200H0Z" fill="#537e78"/><path d="M0 164Q100 130 200 166T300 160V200H0Z" fill="#a5c7b3"/><path d="M0 130q72-20 118 5l-18 12-91 9Z" fill="#7e7452"/><path d="M27 128q-8-22 8-37-3 18 11 22-3-14 5-24 21 20 4 37Z" fill="#d49b63"/><path d="M180 107h120v8H180zm8 7h9v41h-9zm83 0h9v41h-9z" fill="#d6c4a0"/><g stroke="#759e67" stroke-width="4"><path d="m229 196 4-48m-4 23-8-12m13 4 11-17m14 51 4-39m-3 20-8-11m11-2 9-12"/></g>`:`<path d="M0 116Q80 98 160 120T300 116V200H0Z" fill="#64998f"/><path d="M0 158q75-30 150 0t150 0" stroke="#b9d5b7" fill="none" stroke-width="5"/><path d="M117 103h78v10h-78zm9 10h8v45h-8zm51 0h8v45h-8z" fill="#526e66"/><path d="m143 103 9-61 13 61M152 51l11 40m-17-25h14m-16 18h19" fill="none" stroke="#526e66" stroke-width="5"/><ellipse cx="64" cy="173" rx="25" ry="12" fill="#8eaa74"/><ellipse cx="92" cy="169" rx="9" ry="7" fill="#a5bd83"/><path d="m53 163-10-7m14 28-12 6m30-25 9-8m-10 26 9 6" stroke="#8eaa74" stroke-width="7" stroke-linecap="round"/>`);
 return `<svg viewBox="0 0 300 200" aria-hidden="true"><rect width="300" height="200" fill="${sky}"/><circle cx="247" cy="43" r="22" fill="#f2deb0"/><path d="M0 130Q75 95 150 125T300 120V200H0Z" fill="${land}"/>${scene}</svg>`;
}
function cardArt(id){const c=CATALOG[id],sp=species[c.species];if(sp)return `<img src="${sp.image}" alt="Real photograph of ${escape(sp.name)}">`;return `<div class="history-card-art ${id}">${historyIllustration(id)}<small>ILLUSTRATED CARD</small></div>`;}

function showCards(){openPanel('YOUR COLLECTOR CARDS',state.dolls.length+' / '+IDS.length+' little stories',`<p>Every doll comes with a card. Turn one over whenever you want to discover its story.</p><div class="collector-grid">${IDS.map((id,i)=>{const c=CATALOG[id],found=collected(id);return `<button type="button" class="collector-card ${found?'':'undiscovered'}" data-card="${id}" ${found?'':'disabled'}><span class="card-number">${String(i+1).padStart(2,'0')} / ${IDS.length}</span>${found?cardArt(id):'<div class="card-mystery">?</div>'}<small>${escape(c.era)}</small><strong>${found?escape(c.cardTitle):'A story to discover'}</strong><em>${found?'Turn over →':escape(places.find(p=>p.id===id)?.name||'Explore the park')}</em></button>`;}).join('')}</div>`);$('panelBody').querySelectorAll('[data-card]').forEach(b=>b.onclick=()=>showCard(b.dataset.card));}
function showCard(id){const c=CATALOG[id];if(!c||!collected(id))return;const loc=locationOf(state,id);openPanel('COLLECTOR CARD · '+String(IDS.indexOf(id)+1).padStart(2,'0')+' / '+IDS.length,c.cardTitle,`<div class="card-detail">${cardArt(id)}<div class="card-era">${escape(c.era)}</div><p>${escape(c.lesson)}</p><div class="card-ownership">${escape(dollNames[id])} · ${escape(loc.label)}</div>${c.source?OUTSIDE_NOTE:''}<p class="photo-credit">${escape(c.sourceName)}${c.source?` · <a href="${c.source}" target="_blank" rel="noopener noreferrer">Explore the source ↗</a>`:''}</p></div><div class="backup-actions"><button id="allCards" class="secondary">← My cards</button>${c.species?'<button id="cardPhoto" class="secondary">Real photo & species facts</button>':''}</div>`);$('allCards').onclick=showCards;if(c.species)$('cardPhoto').onclick=()=>showSpecies(c.species);}
$('cardsButton').onclick=showCards;
$('journalButton').onclick=showGuide;
const osReduced=()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
// Shared by Restore backup and Restore previous save: show the restored collection everywhere.
function restored(next){state=next;revision=JSON.stringify(next);blocked=false;conflict=false;saveWarned=false;$('conflictNotice').hidden=true;selected=null;$('reward').hidden=true;$('backupNudge').hidden=true;if(world){world.moisture=currentMoisture();world.hintTarget=null;world.watch=false;world.observing=0;world.careWatching=0;world.restorePosition();world.sync();}update();$('saveStatus').textContent=noStorage?'Progress needs a backup':'Saved locally';}
const keptCorrupt=()=>{try{return storage?.getItem(CORRUPT_KEY)??null;}catch{return null;}};
function exportText(text,name){
 const url=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=document.createElement('a');
 a.href=url;a.download=name;
 // A browser cannot confirm the OS save. Only count an uncancelled download request.
 let request;
 a.addEventListener('click',e=>{request=e;},{once:true});
 document.body.append(a);
 try{a.click();return !!request&&!request.defaultPrevented;}
 finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
}
function refreshSettings(focusId){
 const top=$('panel').scrollTop;
 showSettings();
 $('panel').scrollTop=top;
 $(focusId)?.focus({preventScroll:true});
}
function restoreGuard(ticket){
 const reviewed=revision;
 return ()=>{
  if(ticket!==importTicket||$('panelBackdrop').hidden)throw new DOMException('','AbortError');
  if(conflict||revision!==reviewed)throw Error('Another tab changed this collection. Reload or export this session before trying again.');
  if(loaded.newer)throw Error('This collection was saved by a newer version of Living Earth. It has been kept in place. Reload this page to keep playing.');
  if(blocked)throw Error('Existing progress needs recovery. Export this session or import a valid backup in Settings.');
  // An undo copy must include changes from a previously refused save.
  if(saveWarned&&!saveLocked())throw Error('Save unavailable. Export your collection in Settings.');
  return revision;
 };
}
function restoreError(err,ticket){
 if(ticket!==importTicket||$('panelBackdrop').hidden)return;
 if(err.code==='save-conflict')saveConflict();
 $('importMessage').textContent=err.message||'This backup could not be read. Your collection is unchanged.';
}
function showSettings(){const previous=noStorage?null:readPrevious(storage),corrupt=noStorage?null:keptCorrupt();openPanel('MAKE YOURSELF AT HOME','Settings & backups',`${noStorage?'<div class="notice">This browser isn’t saving progress here. Use Export backup to keep your collection.</div>':conflict?'<div class="notice">Another tab changed this collection. Choose Keep both to combine both tabs here, or export this session.</div><div class="backup-actions"><button id="settingsKeepBoth" class="primary">Keep both</button></div>':blocked?(loaded.newer?'<div class="notice">This collection was saved by a newer version of Living Earth. It has been kept in place. Reload this page to keep playing.</div>':'<div class="notice">Existing progress could not be safely loaded, or another tab changed it. It has been kept in place. You can export this session or restore a valid backup.</div>'):''}${corrupt!==null?'<div class="notice">An old save couldn’t be read, so a fresh collection started. Your old save is kept safe in this browser. Export it to keep a copy.</div><div class="backup-actions"><button id="exportCorrupt" class="secondary">Export old save</button></div>':''}<label class="settings-row">Soft interaction sounds<input type="checkbox" id="soundSetting" ${state.settings.sound?'checked':''}></label><label class="settings-row">Reduce motion${osReduced()?'<small> · on in your device settings</small>':''}<input type="checkbox" id="motionSetting" ${state.settings.reducedMotion||osReduced()?'checked':''} ${osReduced()?'disabled':''}></label><h3>Keep your collection</h3><p>Progress saves in this browser. Export a backup to carry your collection, shelf arrangement, tools, wheelbarrow, and habitat progress with you.</p><div class="backup-actions"><button id="exportSave" class="primary">Export backup</button><button id="chooseImport" class="secondary">Restore backup</button><input id="importSave" type="file" accept="application/json,.json" hidden></div>${previous!==null?'<p>Your collection from before your last restore is kept too. Restoring it swaps the two, so you can switch back.</p><div class="backup-actions"><button id="restorePrevious" class="secondary">Restore previous save</button></div>':''}<p id="importMessage" role="status"></p><h3>Playing</h3><p>Use WASD or arrow keys to walk. Tap the ground to walk there. Approach a creature or object and press E, or tap its label. On touch screens, use the thumbstick. Not sure where to go? Choose Hint. Keyboard shortcuts: G field guide, C collector cards, M map, H hint.</p><p>Borrow tools at the garden shed. Choose a tool from your toolbelt; select it again to put it away. Walk to push a wheelbarrow, then use Park to let go. Follow the Wetlands arch near the museum, the Desert Wash arch west of the meadow, or the Sea Ice Edge arch east of the pond to enter another map section. Borrow binoculars at the desert ranger station to watch wildlife from a distance.</p><p>There is no time limit. Photos and reading are optional. Collect your little thank-you after helping each habitat, then arrange your dolls in the cottage. Come back later to the Garden Workshop, Wetlands, Desert Wash and Sea Ice Edge to see what your help changed.</p><p class="photo-credit">Living Earth · Little Wonders · 3D playtest 0.14.9<br>Original 3D illustrations. Real photograph credits appear in the field guide. Three.js is used under its MIT license.</p>`);
 if(conflict)$('settingsKeepBoth').onclick=async()=>{const token=importTicket;if(await keepBoth()&&token===importTicket)showSettings();};
 $('soundSetting').onchange=e=>{state.settings.sound=e.target.checked;save();unlockAudio();};
 $('motionSetting').onchange=e=>{state.settings.reducedMotion=e.target.checked;save();};
 $('exportSave').onclick=exportBackup;
 $('chooseImport').disabled=blocked;
 $('chooseImport').onclick=()=>$('importSave').click();
 $('importSave').onchange=async e=>{
  const input=e.target,file=input.files[0];if(!file)return;
  const ticket=++importTicket,expected=restoreGuard(ticket);
  $('importMessage').textContent='';
  try{
   if(file.size>100000)throw Error('Choose a Living Earth backup smaller than 100 KB.');
   restored(await importProgress(noStorage?null:storage,await file.text(),expected));
   if(ticket!==importTicket)return;
   refreshSettings('chooseImport');
   $('importMessage').textContent='Your collection and shelf arrangement have been restored.';
   toast('Welcome back, little wonders.');
  }catch(err){restoreError(err,ticket);}
  finally{if(ticket===importTicket)input.value='';}
 };
 if($('exportCorrupt'))$('exportCorrupt').onclick=()=>{const raw=keptCorrupt();if(raw!==null&&exportText(raw,'Living-Earth-Old-Save.json')){toast('Your old save has been exported.');}};
 if($('restorePrevious')){
  $('restorePrevious').disabled=blocked;
  $('restorePrevious').onclick=async()=>{
   const ticket=++importTicket;
   try{
    const raw=readPrevious(storage);
    if(raw===null)throw Error('The previous save is no longer available. Your collection is unchanged.');
    restored(await importProgress(storage,raw,restoreGuard(ticket)));
    if(ticket!==importTicket)return;
    toast('Your previous save is back. Restore previous save again to switch back.');
    refreshSettings('restorePrevious');
   }catch(err){restoreError(err,ticket);}
  };
 }
}
$('settingsButton').onclick=showSettings;$('recoveryBackups').onclick=showSettings;$('webglRetry').onclick=()=>location.reload();
document.querySelector('.wordmark').onclick=e=>{e.preventDefault();if(!world){showSettings();return;}if(world.workshop.busy){toast('Finish this action first.');return;}if(world.inside)leaveCottage();world.focus('commons');};
// First visit (0.8.2): glowing dots lead a brand-new explorer to the monarch until their first helping action.
let tipClosed=false;
const firstVisit=()=>!blocked&&!state.settings.onboarded&&!state.completed.length&&!state.dolls.length&&!Object.keys(state.tasks).length;
function syncGuide(){const on=!!world&&firstVisit();if(world)world.onboardId=on?'watch':null;$('guideTip').hidden=!on||tipClosed||conflict||world.inside;}
// Georgia is wider than the letters a computer without it uses, so the name can take three lines. Where it ends is measured, not guessed.
function belowName(){const r=$('placeTitle').getBoundingClientRect();if(r.height)document.documentElement.style.setProperty('--below-name',Math.ceil(r.bottom+10)+'px');}
belowName();addEventListener('resize',belowName);if(window.ResizeObserver)new ResizeObserver(belowName).observe($('placeTitle'));
$('guideTipClose').onclick=()=>{tipClosed=true;syncGuide();$('world').focus();};
// Hint: light up the nearest thing to help with for a few seconds.
function showHint(){if(!world){showSettings();return;}if(world.inside){toast($('shelfHint').textContent);return;}if(world.workshop.busy){toast('Finish this action first.');return;}if(place.id==='garden'&&needsBarrow()&&state.barrow.region!==world.region){
 world.hintTarget=null;toast(barrowHint());$('findBarrow')?.focus();return;
 }const o=world.hint(place.id==='commons'?(state.dolls.length?'commons':'meadow'):place.id);toast(o?'Hint: '+o.name+(Math.hypot(o.position.x-world.playerPos.x,o.position.z-world.playerPos.z)<o.range?'. It’s right here.':'. Follow the glowing dots.'):'Nothing here needs help right now. Choose Explore the world to visit another place.');$('world').focus();}
$('hintButton').onclick=showHint;
// Touch screens get tap wording instead of the E key.
const coarse=window.matchMedia?.('(pointer: coarse)'),KEY_HINT=$('controlsHint').innerHTML;
function inputWording(){const touch=!!coarse?.matches,kbd=$('interact').querySelector('kbd');if(kbd){kbd.textContent=touch?'☝':'E';kbd.setAttribute('aria-hidden',String(touch));}$('controlsHint').innerHTML=touch?'Tap the ground to walk <i>·</i> tap a glowing label to help':KEY_HINT;$('guideTipText').textContent=touch?'Follow the glowing dots to the monarch. Tap the ground to walk there.':'Follow the glowing dots to the monarch. Walk with W A S D or the arrows, or click the ground.';}
inputWording();coarse?.addEventListener?.('change',inputWording);
// Shortcuts: G field guide, C collector cards, M map, H hint. S stays a walking key.
window.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||!$('panelBackdrop').hidden||e.target?.matches?.('input,textarea,select'))return;const k=(e.key||'').toLowerCase();if(!$('webglError').hidden&&k!=='g'&&k!=='c')return;if(k==='g')showGuide();else if(k==='c')showCards();else if(k==='m')$('mapToggle').onclick();else if(k==='h')showHint();});
window.addEventListener('storage',e=>{
 if((e.key===SAVE_KEY||e.key===null)&&e.newValue!==revision&&!blocked){
  try{if(storage.getItem(SAVE_KEY)===revision)return;}catch{}
  saveConflict();
 }
});
window.addEventListener('pagehide',()=>{
 if(conflict&&!noStorage)keepBoth();
 if(world&&!blocked&&!noStorage){
  save();
  try{
   if(revision!==JSON.stringify(state))sessionStorage.setItem(reloadKey,JSON.stringify({base:revision,value:state}));
  }catch{/* best effort if private storage is unavailable */}
 }
 quietAudio();
});
// Phones may close a background tab without pagehide, so also save when the page is hidden.
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&world&&!blocked)save();});
if(!getComputedStyle(document.documentElement).getPropertyValue('--cream'))window.failedStart();
else try{
 world=new EarthWorld($('world'),{state:()=>state,done,steps,collected,selected:()=>selected,action,collect,borrowTool,checkpoint:()=>{save();updateToolbelt();},message:toast,enterCottage,placeDoll,water:n=>{if(n===1){action('fungi','water');toast('Moist wood: little mushrooms begin to grow.');}else if(n===2)toast('Waterlogged wood changes the conditions. Use the can again to drain it.');else toast('The excess water has drained. Add a little water again.');save();updateObjective();},observe:p=>updateObjective(p),nearest,place:p=>{place=p;$('placeNumber').textContent=(REGIONS[p.region||'park'].name===p.name?p.name:REGIONS[p.region||'park'].name+' · '+p.name).toUpperCase();$('placeTitle').textContent=p.title;$('placeDescription').textContent=p.description;updateObjective();}});
 world.moisture=currentMoisture();
 if(!blocked&&!noStorage)await withSaveLock(()=>{},true).catch(saveFailure);
 $('placeTitle').style.whiteSpace='pre-line';$('placeDescription').style.whiteSpace='pre-line';update();$('loading').hidden=true;$('world').focus();if(loaded.migrated){save();toast('Your collection is here.');}if(noStorage){$('saveStatus').textContent='Not saving in this browser';toast('This browser isn’t saving progress. Use Export in Settings to keep your collection.');}else if(blocked&&loaded.newer){$('saveStatus').textContent='Saved by a newer version';toast('This collection was saved by a newer version of Living Earth. Reload this page to keep playing.');}else if(blocked){$('saveStatus').textContent='Progress needs recovery';toast('Saved progress has been kept in place. Open Settings to recover it.');}else if(loaded.recovered){$('saveStatus').textContent='New collection started';toast('Your old save couldn’t be read, so a fresh collection has started. The old save is kept safe in Settings.');}
 // If the phone takes the 3D canvas back, save and offer a reload instead of a blank screen.
 $('world').addEventListener('webglcontextlost',()=>{
  const alert=$('webglError');alert.querySelector('h1').textContent='Your 3D park paused.';
  const report=kept=>{alert.querySelector('p').textContent=kept?'This device needed its memory back. Your progress is saved in this browser. Tap Try again to reload.':'This device needed its memory back. What you did since the last save is NOT saved in this browser. Open the backups below and export your collection before you tap Try again.';};
  let durable=false;
  try{durable=!blocked&&revision!==null&&revision===storage.getItem(SAVE_KEY)&&revision===JSON.stringify(state);}catch{}
  report(durable);showRecovery();Promise.resolve(save()).then(report);
 });
}catch(error){console.error(error);$('loading').hidden=true;showRecovery();update();if(noStorage){$('saveStatus').textContent='Not saving in this browser';toast('This browser isn’t saving progress. Use Export in Settings to keep your collection.');}}
/* Offline play: after one visit the game opens without a connection (sw.js; saves are not touched). Only on a website; on this
   computer's own address only when a test asks, so files being worked on are never answered from a kept copy. */
try{if('serviceWorker' in navigator&&(location.protocol==='https:'||(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&/[?&]offline-test/.test(location.search))))navigator.serviceWorker.register('./sw.js').catch(()=>{});}catch(e){/* offline play is an extra */}
