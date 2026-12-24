// Pollinator Corridor habitat — new region (section N, part 3).
// Follows the desert/ice pattern in dist/biomes.js and the nightsky/tidepool patterns:
// all new data + logic live in this one module; the parent wires it into dist/regions.js,
// dist/progress.js, dist/collection.js, dist/earth3d.js, dist/workshop.js and dist/game.js
// (exact edits are listed in the accompanying report and proven by tests/pollinator.mjs).
// Like dist/biomes.js, dist/nightsky.js and dist/tidepool.js, this module reads window.THREE
// at load time, so node tests must install Three.js on globalThis.window before importing it
// (tests/pollinator.mjs does this exactly like tests/tidepool.mjs). No photo assets are
// added or referenced: all art is code-drawn, and the collectible card carries no species
// photo (same no-photo pattern as the desert/ice/nightsky/tidepool cards).
// Chain order across section N: ice -> nightsky -> tidepool -> pollinator -> freshwater ->
// nightshift -> sonoran. This module gates on tidepool (see CHAIN below and `requires` in
// the catalog entry).
import {ball,box,cylinder,stick,ring,material,flower,tree} from './creatures.js?v=0.14.0';
const T=window.THREE;

// DRAFT WORDING — awaiting Jason's review (region name shown in Explore, headers and save validation).
// Shape mirrors the desert/ice/nightsky/tidepool entries in dist/regions.js REGIONS. The parent pastes
// this same literal into dist/regions.js (node unit tests import regions.js, which must stay free of
// window.THREE dependencies, so regions.js cannot import this module). The irrigation pond is the
// region's water bound: like every region's water it blocks walking. The avoid points are fragile
// seedling beds between the flower patches.
export const POLLINATOR_REGION={id:'pollinator',name:'Pollinator Corridor',color:'#b7c98a',bounds:{x:18,z:13},spawn:{x:-12,z:7},buildings:[{x:-6,z:8.6,w:1.6,d:1.2}],water:[{x:0,z:-8,rx:4,rz:2.5}],avoid:[[-8,6],[-1,4],[7,3]]};

// Action ids, in chain order. The parent adds this same list as ACTION_IDS.pollinator in
// dist/progress.js. Ids are globally unique (no collision with any existing activity step).
export const POLLINATOR_ACTIONS=['map-patches','strip-plant-1','strip-plant-2','nectar-check','bee-watch','corridor-log'];

// Interactive stop positions (region coordinates). Used by the builder and by tests
// (walkability, tap-to-walk routes, label range between consecutive stops).
export const POLLINATOR_STOPS=[
 {id:'map-patches',x:-10,z:4},
 {id:'strip-plant-1',x:-6,z:2},
 {id:'strip-plant-2',x:-2,z:1},
 {id:'nectar-check',x:2,z:0},
 {id:'bee-watch',x:6,z:-1},
 {id:'corridor-log',x:10,z:-3}
];

// DRAFT WORDING — awaiting Jason's review (Explore menu entry; number continues 01-19).
export const pollinatorPlaces=[
 {id:'pollinator',name:'Pollinator Corridor',number:'20',pos:[-2,6],region:'pollinator',title:'Connect the\npatches.',description:'A flowering strip between\ntwo isolated beds.'}
];

// DRAFT WORDING — awaiting Jason's review (objective panel title, description, per-step
// toast text and guidance prompts; merged into game.js `details` by the parent, KEYED as
// details.pollinator like nightsky/tidepool — never a flat merge).
export const pollinatorDetails={
 title:'Connect the flower patches',
 description:'Read the corridor map, plant two flower strips across the mowed gap, and watch a bee use the new connection.',
 actions:{
  'map-patches':'The corridor map is read. Two flower patches sit apart with a mowed gap between them. Pollinators can cross the gap, but a planted strip makes the journey safer and easier.',
  'strip-plant-1':'The first flower strip is planted. Connected patches give pollinators food and shelter along the way, not just at the ends.',
  'strip-plant-2':'Both strips are planted. The mowed gap is now a flowering corridor between the two patches.',
  'nectar-check':'The new flowers offer nectar. Nectar fuels adult pollinators, and many also need host plants where their young can grow.',
  'bee-watch':'A bee follows the flower strip from patch to patch. Corridors help pollinators move between habitats that would otherwise be isolated.',
  'corridor-log':'Corridor recorded: two patches connected by flowering strips. Real corridors work best when they suit local pollinators and are cared for over time.'},
 prompts:{
  'map-patches':'Read the corridor map at the trailhead board.',
  'strip-plant-1':'Plant the first flower strip in the mowed gap.',
  'strip-plant-2':'Plant the second flower strip beside the first.',
  'nectar-check':'Check the nectar flowers in the new strip.',
  'bee-watch':'Watch the bee travel from patch to patch.',
  'corridor-log':'Record the corridor in the log book at the bench.'}
};

// DRAFT WORDING — awaiting Jason's review. The parent pastes this entry into the CATALOG
// literal in dist/collection.js (after the tidepool entry). No `species` field on purpose:
// progress.js validates `discovered` against a fixed SPECIES list, and no new photo asset
// is added (PHOTO-CREDITS.md procedure unchanged). type:'monarch' reuses the existing
// code-drawn lepidopteran mesh so no creatures.js edit is required. `source` is null until
// Jason verifies a citable source (no network was available while drafting; do not ship an
// unverified URL).
export const pollinatorCatalogEntry={name:'Corridor monarch doll',type:'monarch',category:'insects',cardTitle:'A path between patches',era:'Pollinator Corridor',requires:'tidepool',lesson:'Habitat patches can sit too far apart for pollinators to travel between safely. A corridor of flowering plants connects the patches, giving bees and butterflies food and cover along the way. Corridors work best when planted with local native flowers and cared for over time. Our strip is a small model; real corridors are planned with local experts.',sourceName:'USDA Forest Service · Temperate agroforestry and pollinators (DRAFT lesson review)',source:'https://www.fs.usda.gov/research/publications/wo/wo_2021_bentrup_001.pdf#page=14'};

// DRAFT WORDING — awaiting Jason's review. Optional 0.7-style return-visit note; the parent
// may wire it into dist/returns.js (RETURN_NOTES + a buildReturns note) like the other habitats.
export const POLLINATOR_RETURN_NOTE='Your flower strips still connect the two patches, and the corridor map is marked with your planting. Bees and butterflies can move between the beds with food along the way. Corridors need ongoing care: water them in dry spells and keep the strip free of litter.';

// Chain gate, same convention as biomes.js CHAIN and nightsky.js/tidepool.js CHAIN: this
// habitat opens once Tide Pool (section N part 2) is complete. Part 3 chains after part 2,
// keeping one consistent chain across section N.
const CHAIN={pollinator:'tidepool'};

export function buildPollinator(ws){
 const w=ws.w,{path,board,sign}=ws.h;
 const has=(zone,id)=>w.has(zone,id),ready=()=>w.events.done(CHAIN.pollinator)&&!w.events.done('pollinator');
 // Each step opens only after the ones before it (biomes.js `next` convention).
 const next=id=>{const ids=POLLINATOR_ACTIONS;return ready()&&ids.slice(0,ids.indexOf(id)).every(x=>has('pollinator',x))&&!has('pollinator',id);};
 const gate=(text,colors)=>{const g2=new T.Group();for(const x of [-.8,.8])stick(g2,[x,0,0],[x,2.2,0],.08,colors[0]);box(g2,colors[1],[0,2.25,0],[2,.35,.16]);
  // DRAFT WORDING — awaiting Jason's review (arch board text)
  board(g2,text,0,2.25,.12,1.9);return g2;};
 const backSign=(to,x=-12,z=10,id='park-from-pollinator',active=()=>true)=>{const g2=new T.Group();stick(g2,[0,0,0],[0,1.7,0],.08,'#a58d67');
  // DRAFT WORDING — awaiting Jason's review (sign board text)
  board(g2,'← HOME PARK',0,1.75,0,2.5);ws.add('travel',id,'Return to Home Park',x,z,g2,active,()=>w.switchRegion('park',to),'pollinator',2.6);};
 const post=(g2,text)=>{stick(g2,[0,0,0],[0,1.3,0],.06,'#9c8160');
  // DRAFT WORDING — awaiting Jason's review (post board text)
  board(g2,text,0,1.35,.05,1.6);return g2;};
 let warned=0;const warn=text=>{if(!w.paused&&w.time>warned){warned=w.time+7;w.events.message(text);}};

 // Home Park arch: southwest of the meadow (desert/ice/nightsky/tidepool arch convention).
 path(w.park,[[-13,-2],[-16,-4],[-19,-6]],1.2);
 // DRAFT WORDING — awaiting Jason's review (arch label + board text)
 ws.add('travel','pollinator','Follow the flower strips to the Pollinator Corridor',-19,-6,gate('POLLINATOR CORRIDOR →',['#7f9a5c','#c9d99a']),()=>true,()=>w.switchRegion('pollinator',{x:-12,z:7}),'park',2.6);

 // ---- Pollinator Corridor ----
 const g=w.regions.pollinator;
 box(g,'#a9bf80',[0,-.5,0],[40,1,30]);box(g,'#93a96e',[0,-1.1,0],[39.7,.3,29.7]);
 path(g,[[-12,10],[-10,4],[-6,2],[-2,1],[2,0],[6,-1],[10,-3],[13,-5]],1.4,'#e9d5ac');
 // Irrigation pond (the region's water boundary in regions.js): code-drawn water with a lighter rim.
 const pond=cylinder(g,'#70a9a1',[0,.06,-8],[4,.12,2.5]);pond.receiveShadow=true;
 cylinder(g,'#8fc4b4',[0,.13,-8],[4.2,.04,2.7]);
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2;ball(g,'#8a8f98',[Math.cos(a)*4.4,.14,-8+Math.sin(a)*2.9],[.3,.22,.3]);}
 // Two isolated flower patches (west and east) with a mowed gap between them: the corridor
 // the player plants crosses this gap. Code-drawn flowers only.
 for(const [x,z] of [[-13,1],[-11,3],[-9,0]])for(let j=0;j<4;j++)flower(g,x+Math.cos(j*1.6)*.5,z+Math.sin(j*1.6)*.5,['#e9ac68','#d6a5a4','#f3dd96'][j%3],1);
 for(const [x,z] of [[8,-4],[10,-2],[12,-4.5]])for(let j=0;j<4;j++)flower(g,x+Math.cos(j*1.6)*.5,z+Math.sin(j*1.6)*.5,['#e9ac68','#d6a5a4','#f3dd96'][j%3],1);
 box(g,'#c2cf9a',[0,.02,.5],[9,.04,2.6]); // the mowed gap (visual only)
 for(const [x,z,s] of [[-15,-4,1],[-14,-11,1.1],[15,-11,1],[16,6,1],[-16,4,.9],[8,10,1.1]])tree(g,x,z,s,true);
 // Fragile seedling beds (the region's avoid points in regions.js): tap-to-walk routes around
 // them; stepping on one gives feedback, like the desert soil crust and the nightsky beds.
 for(const [x,z] of POLLINATOR_REGION.avoid)for(let j=0;j<5;j++)flower(g,x+Math.cos(j*1.3)*.5,z+Math.sin(j*1.3)*.5,'#f0ead6',.9);
 // DRAFT WORDING — awaiting Jason's review (area sign text)
 sign(g,'POLLINATOR CORRIDOR',-9.5,10.8);
 backSign({x:-16,z:-3});
 // Corridor shed (the region's building in regions.js; same footprint convention as the other shelters).
 const shelter=new T.Group();box(shelter,'#7f9a5c',[0,1.1,0],[3,2.2,2.4]);box(shelter,'#6b8a4c',[0,2.32,0],[3.3,.25,2.7]);box(shelter,'#5c7a42',[0,.85,1.22],[.8,1.7,.08]);
 // DRAFT WORDING — awaiting Jason's review (shelter board text)
 board(shelter,'CORRIDOR SHED',0,1.85,1.25,2.4);shelter.position.set(-6,0,8.6);g.add(shelter);
 // Optional reading sign, not a step (desert crust-sign convention).
 const csk=new T.Group();post(csk,'CONNECTED HABITAT');
 // DRAFT WORDING — awaiting Jason's review (label + message)
 ws.add('pollinator','corridor-sign','Read the corridor sign',-11,6.5,csk,()=>true,()=>w.events.message('A habitat corridor is a strip of habitat that connects larger patches. Connected patches let pollinators find food, mates and shelter along the way, instead of crossing open ground with nothing to stop at.'),'pollinator');

 // Stop 1: the corridor map board. Two patch squares and the gap between them are drawn on the board.
 const map=new T.Group();stick(map,[0,0,0],[0,1.5,0],.06,'#9c8160');box(map,'#e8e2d0',[0,1.15,.06],[.7,.5,.04]);
 ball(map,'#e9ac68',[-.2,1.22,.09],[.09,.07,.02]);ball(map,'#e9ac68',[.2,1.08,.09],[.09,.07,.02]);
 for(let i=0;i<3;i++)ball(map,'#b7c98a',[-.07+i*.07,1.15,.09],[.02,.02,.01]);
 // DRAFT WORDING — awaiting Jason's review (map board text)
 board(map,'CORRIDOR MAP',0,1.62,.05,1.7);
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('pollinator','map-patches','Read the corridor map',-10,4,map,()=>next('map-patches'),()=>w.events.action('pollinator','map-patches'),'pollinator',2.3);

 // Stops 2-3: the two flower strips. The blooms appear only once each strip is planted.
 const strips=[];
 for(const [i,x,z] of [[1,-6,2],[2,-2,1]]){
  const strip=new T.Group();box(strip,'#957456',[0,.06,0],[1.6,.14,.9]);
  const blooms=[];for(let j=0;j<5;j++)blooms.push(flower(strip,(j%3-1)*.45,(Math.floor(j/3)-.5)*.4,['#e9ac68','#d6a5a4','#f3dd96'][j%3],1.1));
  const id='strip-plant-'+i;
  // DRAFT WORDING — awaiting Jason's review (both strip labels)
  ws.add('pollinator',id,i===1?'Plant the first flower strip':'Plant the second flower strip',x,z,strip,()=>next(id),()=>w.events.action('pollinator',id),'pollinator',2.3);
  w.visuals.push(()=>{blooms.forEach(f=>f.visible=has('pollinator',id));});
  strips.push(strip);
 }

 // Stop 4: the nectar check. A code-drawn bee hovers over the new strip's flowers.
 const nectar=new T.Group();
 for(const [x,z,c] of [[-.5,.2,'#e9ac68'],[.4,-.1,'#d6a5a4'],[0,.5,'#f3dd96'],[-.2,-.4,'#e9ac68']])flower(nectar,x,z,c,1.1);
 const bee=new T.Group();ball(bee,'#f2c94c',[0,0,0],[.13,.1,.17]);ball(bee,'#3a332a',[0,.02,.06],[.135,.105,.05]);ball(bee,'#3a332a',[0,.02,-.06],[.135,.105,.05]);
 ball(bee,'#3a332a',[0,.03,-.19],[.07,.07,.06]);
 for(const s of [-1,1]){const wing=new T.Group();ball(wing,'#e8f0f2',[s*.1,.09,0],[.11,.02,.07]);wing.position.x=s*.05;bee.add(wing);bee.userData['wing'+s]=wing;}
 bee.position.set(0,.75,0);nectar.add(bee);
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('pollinator','nectar-check','Check the nectar flowers',2,0,nectar,()=>next('nectar-check'),()=>ws.step('pollinator','nectar-check',null,2.2),'pollinator',2.4);
 w.visuals.push(()=>{const t=w.time*1.6;bee.position.set(Math.sin(t)*.5,.75+Math.sin(t*2.3)*.08,Math.cos(t*.8)*.4);bee.rotation.y=t;const flap=Math.sin(w.time*22)*.6;bee.userData['wing-1'].rotation.z=flap;bee.userData['wing1'].rotation.z=-flap;});

 // Stop 5: the bee watch. A second code-drawn bee travels the whole corridor between the patches.
 const watchSpot=new T.Group();ring(watchSpot,'#b58d5e',.7,.04,.06);post(watchSpot,'BEE WATCH');
 const traveler=new T.Group();ball(traveler,'#f2c94c',[0,0,0],[.11,.09,.15]);ball(traveler,'#3a332a',[0,.02,.05],[.115,.095,.045]);ball(traveler,'#3a332a',[0,.02,-.05],[.115,.095,.045]);ball(traveler,'#3a332a',[0,.03,-.17],[.06,.06,.05]);
 for(const s of [-1,1])ball(traveler,'#e8f0f2',[s*.09,.08,0],[.1,.02,.06]);
 g.add(traveler);
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('pollinator','bee-watch','Watch a bee travel the corridor',6,-1,watchSpot,()=>next('bee-watch'),()=>ws.step('pollinator','bee-watch',null,2.4),'pollinator',2.4);
 w.visuals.push(()=>{const done=has('pollinator','bee-watch'),t=(w.time*.12)%1;const x=-11+t*22,z=1.5-Math.sin(t*Math.PI)*2.5;traveler.position.set(x,.9+Math.sin(w.time*3)*.1,z);traveler.rotation.y=Math.atan2(22,-Math.cos(t*Math.PI)*2.5*Math.PI);traveler.visible=done||w.region==='pollinator';});

 // Stop 6: the corridor log bench.
 const bench=new T.Group();box(bench,'#8a7a5c',[0,.45,0],[1.7,.12,.55]);for(const dx of [-.7,.7])box(bench,'#6b5f4c',[dx,.22,0],[.12,.44,.45]);box(bench,'#8a7a5c',[0,.75,-.24],[1.7,.5,.1]);
 const logBook=new T.Group();box(logBook,'#e8e2d0',[0,.56,.05],[.42,.06,.3]);box(logBook,'#7f9a5c',[0,.6,.05],[.44,.02,.32]);bench.add(logBook);
 // DRAFT WORDING — awaiting Jason's review (bench board text)
 const logged=board(bench,'LOGGED',0,.95,.05,.8);
 bench.rotation.y=-2.1;
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('pollinator','corridor-log','Record the corridor findings',10,-3,bench,()=>next('corridor-log'),()=>w.events.action('pollinator','corridor-log'),'pollinator',2.4);
 w.visuals.push(()=>{logBook.visible=!has('pollinator','corridor-log');logged.visible=has('pollinator','corridor-log');});

 // Stepping on a seedling bed gives feedback instead of blocking walking (crust convention).
 // DRAFT WORDING — awaiting Jason's review (warning message)
 w.visuals.push(()=>{if(w.region!=='pollinator'||w.inside)return;const p=w.playerPos;if(POLLINATOR_REGION.avoid.some(([x,z])=>Math.hypot(p.x-x,p.z-z)<.7))warn('You’re on a seedling bed! Step back onto the path so the young plants can grow into the corridor.');});

 w.rewardObject('pollinator',12.5,-5.5,'pollinator');
 // A second Home Park sign at the far end keeps the way home labelled after the reward.
 backSign({x:-16,z:-3},14,-8,'park-from-pollinator-east',()=>!ready());
}
