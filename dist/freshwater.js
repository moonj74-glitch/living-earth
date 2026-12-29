// Freshwater Edge habitat — new region (section N, part 4).
// Follows the desert/ice pattern in dist/biomes.js and the nightsky/tidepool/pollinator
// patterns: all new data + logic live in this one module; the parent wires it into
// dist/regions.js, dist/progress.js, dist/collection.js, dist/earth3d.js, dist/workshop.js
// and dist/game.js (exact edits are listed in the accompanying report and proven by
// tests/freshwater.mjs). Like dist/biomes.js and the other section-N modules, this module
// reads window.THREE at load time, so node tests must install Three.js on globalThis.window
// before importing it (tests/freshwater.mjs does this exactly like tests/pollinator.mjs).
// No photo assets are added or referenced: all art is code-drawn, and the collectible card
// carries no species photo (same no-photo pattern as the earlier cards).
// Chain order across section N: ice -> nightsky -> tidepool -> pollinator -> freshwater ->
// nightshift -> sonoran. This module gates on pollinator (see CHAIN below and `requires`
// in the catalog entry).
import {ball,box,cylinder,stick,ring,material,flower,tree} from './creatures.js?v=0.14.9';
const T=window.THREE;

// DRAFT WORDING — awaiting Jason's review (region name shown in Explore, headers and save validation).
// Shape mirrors the desert/ice/nightsky/tidepool/pollinator entries in dist/regions.js REGIONS.
// The parent pastes this same literal into dist/regions.js (node unit tests import regions.js,
// which must stay free of window.THREE dependencies, so regions.js cannot import this module).
// The stream is the region's water bound: like every region's water it blocks walking, so all
// stops sit on the north bank. The avoid points are fragile bank-moss beds.
export const FRESHWATER_REGION={id:'freshwater',name:'Freshwater Edge',color:'#8fb7a8',bounds:{x:18,z:13},spawn:{x:-12,z:7},buildings:[{x:-6,z:8.6,w:1.6,d:1.2}],water:[{x:1,z:-7,rx:12,rz:2.4}],avoid:[[-8,5],[-3,4],[4,3]]};

// Action ids, in chain order. The parent adds this same list as ACTION_IDS.freshwater in
// dist/progress.js. Ids are globally unique (no collision with any existing activity step).
export const FRESHWATER_ACTIONS=['flow-check','buffer-plant-1','buffer-plant-2','shade-plant','temp-compare','edge-log'];

// Interactive stop positions (region coordinates). Used by the builder and by tests
// (walkability, tap-to-walk routes, label range between consecutive stops).
export const FRESHWATER_STOPS=[
 {id:'flow-check',x:-10,z:3},
 {id:'buffer-plant-1',x:-6,z:1.5},
 {id:'buffer-plant-2',x:-2,z:1},
 {id:'shade-plant',x:2,z:.5},
 {id:'temp-compare',x:6,z:0},
 {id:'edge-log',x:10,z:-1.5}
];

// DRAFT WORDING — awaiting Jason's review (Explore menu entry; number continues 01-20).
export const freshwaterPlaces=[
 {id:'freshwater',name:'Freshwater Edge',number:'21',pos:[4,5],region:'freshwater',title:'Where water\nmeets land.',description:'Grasses, shade and a\ncooler stream edge.'}
];

// DRAFT WORDING — awaiting Jason's review (objective panel title, description, per-step
// toast text and guidance prompts; merged into game.js `details` by the parent, KEYED as
// details.freshwater like the earlier section-N habitats — never a flat merge).
export const freshwaterDetails={
 title:'Care for the stream edge',
 description:'Check the flow, plant bank grasses and a shade sapling, then compare the water above and below your buffer.',
 actions:{
  'flow-check':'The flow gauge is read. Streams rise after rain; the gauge marks show how high the water has been.',
  'buffer-plant-1':'The first bank grass clump is planted. Roots hold the bank so soil stays out of the water.',
  'buffer-plant-2':'Both grass clumps are in. A vegetated buffer slows runoff before it reaches the stream.',
  'shade-plant':'A shade sapling is planted on the bank. Shade keeps stream water cooler, which many stream animals need.',
  'temp-compare':'The water below the new shade reads cooler than the open water above it. Shade and buffer plants work together to protect stream habitat.',
  'edge-log':'Edge recorded: grasses, shade and a cooler reading below the buffer. Real stream restoration is planned with local watershed groups.'},
 prompts:{
  'flow-check':'Read the flow gauge at the gauge stone.',
  'buffer-plant-1':'Plant the first bank grass clump at the water’s edge.',
  'buffer-plant-2':'Plant the second grass clump beside the first.',
  'shade-plant':'Plant the shade sapling on the bank.',
  'temp-compare':'Compare the water temperature above and below the buffer.',
  'edge-log':'Record your findings at the edge log.'}
};

// DRAFT WORDING — awaiting Jason's review. The parent pastes this entry into the CATALOG
// literal in dist/collection.js (after the pollinator entry). No `species` field on purpose:
// progress.js validates `discovered` against a fixed SPECIES list, and no new photo asset
// is added (PHOTO-CREDITS.md procedure unchanged). type:'otter' reuses the existing
// code-drawn otter mesh from River Recovery and Tide Pool so no creatures.js edit is
// required. `source` is null until Jason verifies a citable source (no network was
// available while drafting; do not ship an unverified URL).
export const freshwaterCatalogEntry={name:'Streamside otter doll',type:'otter',category:'mammals',cardTitle:'The edge where water meets land',era:'Freshwater Edge',requires:'pollinator',lesson:'The land along a stream — the riparian edge — filters runoff, holds the bank with roots, and shades the water. Buffer plants and shade trees keep streams cooler and cleaner for the animals that live there, including otters that forage along healthy waterways. This is a simplified model; real stream care is planned with local watershed groups.',sourceName:'U.S. Environmental Protection Agency · Riparian vegetative cover (DRAFT lesson review)',source:'https://www.epa.gov/national-aquatic-resource-surveys/indicators-lakeshore-habitatriparian-vegetative-cover'};

// DRAFT WORDING — awaiting Jason's review. Optional 0.7-style return-visit note; the parent
// may wire it into dist/returns.js (RETURN_NOTES + a buildReturns note) like the other habitats.
export const FRESHWATER_RETURN_NOTE='Your bank grasses and shade sapling are still here, and the edge log shows your cooler reading below the buffer. Roots help hold the bank when it rains, though a strong flood can still wear it away. Clean streams need care upstream too: every bit of litter and runoff kept out of the water helps.';

// Chain gate, same convention as biomes.js CHAIN and the nightsky/tidepool/pollinator CHAIN
// maps: this habitat opens once Pollinator Corridor (section N part 3) is complete.
const CHAIN={freshwater:'pollinator'};

export function buildFreshwater(ws){
 const w=ws.w,{path,board,sign}=ws.h;
 const has=(zone,id)=>w.has(zone,id),ready=()=>w.events.done(CHAIN.freshwater)&&!w.events.done('freshwater');
 // Each step opens only after the ones before it (biomes.js `next` convention).
 const next=id=>{const ids=FRESHWATER_ACTIONS;return ready()&&ids.slice(0,ids.indexOf(id)).every(x=>has('freshwater',x))&&!has('freshwater',id);};
 const gate=(text,colors)=>{const g2=new T.Group();for(const x of [-.8,.8])stick(g2,[x,0,0],[x,2.2,0],.08,colors[0]);box(g2,colors[1],[0,2.25,0],[2,.35,.16]);
  // DRAFT WORDING — awaiting Jason's review (arch board text)
  board(g2,text,0,2.25,.12,1.9);return g2;};
 const backSign=(to,x=-12,z=10,id='park-from-freshwater',active=()=>true)=>{const g2=new T.Group();stick(g2,[0,0,0],[0,1.7,0],.08,'#a58d67');
  // DRAFT WORDING — awaiting Jason's review (sign board text)
  board(g2,'← HOME PARK',0,1.75,0,2.5);ws.add('travel',id,'Return to Home Park',x,z,g2,active,()=>w.switchRegion('park',to),'freshwater',2.6);};
 const post=(g2,text)=>{stick(g2,[0,0,0],[0,1.3,0],.06,'#9c8160');
  // DRAFT WORDING — awaiting Jason's review (post board text)
  board(g2,text,0,1.35,.05,1.6);return g2;};
 let warned=0;const warn=text=>{if(!w.paused&&w.time>warned){warned=w.time+7;w.events.message(text);}};

 // Home Park arch: southeast of the museum (desert/ice/nightsky/tidepool/pollinator arch convention).
 path(w.park,[[13,-6],[16,-7],[19,-8]],1.2);
 // DRAFT WORDING — awaiting Jason's review (arch label + board text)
 ws.add('travel','freshwater','Follow the stream path to the Freshwater Edge',19,-8,gate('FRESHWATER EDGE →',['#4f7f8a','#a8ccc4']),()=>true,()=>w.switchRegion('freshwater',{x:-12,z:7}),'park',2.6);

 // ---- Freshwater Edge ----
 const g=w.regions.freshwater;
 box(g,'#9db98a',[0,-.5,0],[40,1,30]);box(g,'#87a374',[0,-1.1,0],[39.7,.3,29.7]);
 path(g,[[-12,10],[-10,3],[-6,1.5],[-2,1],[2,.5],[6,0],[10,-1.5],[13,-3]],1.4,'#c9b98f');
 // The stream (the region's water boundary in regions.js): a long code-drawn channel with a
 // lighter surface overlay and bank stones along both edges.
 const stream=cylinder(g,'#5f9ea8',[1,.06,-7],[12,.12,2.4]);stream.receiveShadow=true;
 const surface=cylinder(g,'#8fc4c4',[1,.14,-7],[11.6,.03,2.1]);surface.material=material('#8fc4c4',{transparent:true,opacity:.5});
 for(let i=0;i<22;i++){const a=i/22*Math.PI*2;ball(g,'#8a8f98',[1+Math.cos(a)*12.4,.14,-7+Math.sin(a)*2.8],[.34,.24,.34]);}
 for(const [x,z,s] of [[-15,-4,1],[-14,-11,1.1],[15,-11,1],[16,6,1],[-16,4,.9],[8,10,1.1]])tree(g,x,z,s,true);
 // Fragile bank-moss beds (the region's avoid points in regions.js): tap-to-walk routes around
 // them; stepping on one gives feedback, like the desert soil crust and the corridor beds.
 for(const [x,z] of FRESHWATER_REGION.avoid){for(let j=0;j<4;j++)ball(g,'#6f8f5f',[x+Math.cos(j*1.6)*.45,.1,z+Math.sin(j*1.6)*.45],[.24,.1,.24]);for(let j=0;j<3;j++)stick(g,[x+(j-1)*.3,.08,z],[x+(j-1)*.3,.3,z+(j%2?.15:-.15)],.02,'#8fb7a0');}
 // DRAFT WORDING — awaiting Jason's review (area sign text)
 sign(g,'FRESHWATER EDGE',-9.5,10.8);
 backSign({x:16,z:-5});
 // Edge shelter (the region's building in regions.js; same footprint convention as the other shelters).
 const shelter=new T.Group();box(shelter,'#5f7f7a',[0,1.1,0],[3,2.2,2.4]);box(shelter,'#4f6f6a',[0,2.32,0],[3.3,.25,2.7]);box(shelter,'#3f5f5a',[0,.85,1.22],[.8,1.7,.08]);
 // DRAFT WORDING — awaiting Jason's review (shelter board text)
 board(shelter,'EDGE SHELTER',0,1.85,1.25,2.4);shelter.position.set(-6,0,8.6);g.add(shelter);
 // Optional reading sign, not a step (desert crust-sign convention).
 const rsk=new T.Group();post(rsk,'ROOTS HOLD THE BANK');
 // DRAFT WORDING — awaiting Jason's review (label + message)
 ws.add('freshwater','roots-sign','Read the bank roots sign',-11,6.5,rsk,()=>true,()=>w.events.message('Plants along a stream bank hold the soil with their roots and slow runoff with their stems, so less mud reaches the water. Shade from bank trees keeps the water cooler for stream animals.'),'freshwater');

 // Stop 1: the flow gauge stone. Marker sticks show past high-water marks.
 const gauge=new T.Group();ball(gauge,'#8a8f98',[0,.3,0],[.8,.55,.6]);
 stick(gauge,[0,.5,0],[0,1.7,0],.05,'#e8e2d0');
 for(const [y,c] of [[.9,'#e0795a'],[1.2,'#f2c94c'],[1.5,'#8fb7a0']])box(gauge,c,[.08,y,0],[.18,.05,.03]);
 // DRAFT WORDING — awaiting Jason's review (gauge board text)
 board(gauge,'FLOW GAUGE',0,1.85,.05,1.6);
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('freshwater','flow-check','Read the flow gauge',-10,3,gauge,()=>next('flow-check'),()=>w.events.action('freshwater','flow-check'),'freshwater',2.3);

 // Stops 2-3: the bank grass clumps. The grasses appear only once each clump is planted.
 for(const [i,x,z] of [[1,-6,1.5],[2,-2,1]]){
  const clump=new T.Group();cylinder(clump,'#aa8b63',[0,.05,0],[.6,.1,.55]);
  const grasses=new T.Group();for(let j=0;j<6;j++)stick(grasses,[(j%3-.8)*.18,0,Math.floor(j/3)*.14],[(j%3-.8)*.18,.75+(j%2)*.2,Math.floor(j/3)*.14],.025,'#7d9f6b');
  clump.add(grasses);
  const id='buffer-plant-'+i;
  // DRAFT WORDING — awaiting Jason's review (both clump labels)
  ws.add('freshwater',id,i===1?'Plant the first bank grass clump':'Plant the second bank grass clump',x,z,clump,()=>next(id),()=>w.events.action('freshwater',id),'freshwater',2.3);
  w.visuals.push(()=>{grasses.visible=has('freshwater',id);});
 }

 // Stop 4: the shade sapling. A code-drawn young tree grows once planted.
 const saplingSpot=new T.Group();cylinder(saplingSpot,'#9a7b55',[0,.05,0],[.55,.1,.55]);
 const sapling=new T.Group();stick(sapling,[0,0,0],[0,1.1,0],.07,'#9c7350');
 for(const [x,y,z,s] of [[0,1.3,0,.5],[-.3,1.15,.1,.35],[.3,1.2,-.1,.35]])ball(sapling,'#73965c',[x,y,z],[s,s*.85,s]);
 saplingSpot.add(sapling);
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('freshwater','shade-plant','Plant the shade sapling',2,.5,saplingSpot,()=>next('shade-plant'),()=>w.events.action('freshwater','shade-plant'),'freshwater',2.3);
 w.visuals.push(()=>{const planted=has('freshwater','shade-plant');sapling.visible=planted;sapling.scale.setScalar(planted?1:.01);});

 // Stop 5: the temperature comparison, reusing Frog Pond's sampling-station pattern (stand +
 // sample jar) twice: one station in the open water above the buffer, one in the new shade.
 const compare=new T.Group();
 for(const [dx,label,c] of [[-.55,'ABOVE','#c5b98c'],[.55,'BELOW','#b5e0ce']]){
  cylinder(compare,'#bb9a6a',[dx,.14,0],[.5,.22,.5]);cylinder(compare,'#f2edd3',[dx,.6,0],[.09,.8,.09]);ball(compare,c,[dx,.95,0],[.2,.26,.2]);
  // DRAFT WORDING — awaiting Jason's review (both station board texts)
  board(compare,label,dx,1.25,.05,1.1);
 }
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('freshwater','temp-compare','Compare the water above and below the buffer',6,0,compare,()=>next('temp-compare'),()=>ws.step('freshwater','temp-compare',null,2.4),'freshwater',2.5);
 w.visuals.push(()=>{compare.scale.setScalar(has('freshwater','temp-compare')?.8:1);});

 // Stop 6: the edge log bench.
 const bench=new T.Group();box(bench,'#8a7a5c',[0,.45,0],[1.7,.12,.55]);for(const dx of [-.7,.7])box(bench,'#6b5f4c',[dx,.22,0],[.12,.44,.45]);box(bench,'#8a7a5c',[0,.75,-.24],[1.7,.5,.1]);
 const logBook=new T.Group();box(logBook,'#e8e2d0',[0,.56,.05],[.42,.06,.3]);box(logBook,'#5f7f7a',[0,.6,.05],[.44,.02,.32]);bench.add(logBook);
 // DRAFT WORDING — awaiting Jason's review (bench board text)
 const logged=board(bench,'LOGGED',0,.95,.05,.8);
 bench.rotation.y=-2.1;
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('freshwater','edge-log','Record the stream edge findings',10,-1.5,bench,()=>next('edge-log'),()=>w.events.action('freshwater','edge-log'),'freshwater',2.4);
 w.visuals.push(()=>{logBook.visible=!has('freshwater','edge-log');logged.visible=has('freshwater','edge-log');});

 // Stepping on a bank-moss bed gives feedback instead of blocking walking (crust convention).
 // DRAFT WORDING — awaiting Jason's review (warning message)
 w.visuals.push(()=>{if(w.region!=='freshwater'||w.inside)return;const p=w.playerPos;if(FRESHWATER_REGION.avoid.some(([x,z])=>Math.hypot(p.x-x,p.z-z)<.7))warn('You’re on a bank-moss bed! Step back onto the path so the moss and the bank stay intact.');});

 w.rewardObject('freshwater',12,-4,'freshwater');
 // A second Home Park sign at the far end keeps the way home labelled after the reward.
 backSign({x:16,z:-5},14,-6,'park-from-freshwater-east',()=>!ready());
}
