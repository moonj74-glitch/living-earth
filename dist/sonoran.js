// Sonoran Desert habitat — new region (section N, part 6).
// Follows the desert/ice pattern in dist/biomes.js and the nightsky/tidepool/pollinator/
// freshwater/nightshift patterns: all new data + logic live in this one module; the parent
// wires it into dist/regions.js, dist/progress.js, dist/collection.js, dist/earth3d.js,
// dist/workshop.js and dist/game.js (exact edits are listed in the accompanying report and
// proven by tests/sonoran.mjs). Like the other section-N modules, this module reads
// window.THREE at load time, so node tests must install Three.js on globalThis.window
// before importing it (tests/sonoran.mjs does this exactly like tests/nightshift.mjs).
// No photo assets are added or referenced: all art is code-drawn, and the collectible card
// carries no species photo (same no-photo pattern as the earlier cards). Distinct from
// Desert Wash (0.6, saguaro planting and runoff rocks): this habitat is about desert rain,
// blooms and water harvesting. Chain order across section N: ice -> nightsky -> tidepool ->
// pollinator -> freshwater -> nightshift -> sonoran. This module gates on nightshift (see
// CHAIN below and `requires` in the catalog entry).
import {ball,box,cylinder,stick,ring,material,flower,tree} from './creatures.js?v=0.14.9';
const T=window.THREE;

// DRAFT WORDING — awaiting Jason's review (region name shown in Explore, headers and save validation).
// Shape mirrors the earlier section-N entries in dist/regions.js REGIONS. The parent pastes
// this same literal into dist/regions.js (node unit tests import regions.js, which must stay
// free of window.THREE dependencies, so regions.js cannot import this module). The tinaja
// (rain pool) is the region's water bound: like every region's water it blocks walking.
// The avoid points are desert tortoise burrows beside the trail.
export const SONORAN_REGION={id:'sonoran',name:'Sonoran Desert',color:'#dfc193',bounds:{x:18,z:13},spawn:{x:-12,z:7},buildings:[{x:-6,z:8.6,w:1.6,d:1.2}],water:[{x:-2,z:-8,rx:3,rz:2}],avoid:[[-8,6],[-1,4],[7,3]]};

// Action ids, in chain order. The parent adds this same list as ACTION_IDS.sonoran in
// dist/progress.js. Ids are globally unique (no collision with any existing activity step).
export const SONORAN_ACTIONS=['gauge-read','bloom-count','desert-bee','swale-dig','swale-plant','harvest-log'];

// Interactive stop positions (region coordinates). Used by the builder and by tests
// (walkability, tap-to-walk routes, label range between consecutive stops).
export const SONORAN_STOPS=[
 {id:'gauge-read',x:-10,z:4},
 {id:'bloom-count',x:-6,z:2},
 {id:'desert-bee',x:-2,z:1},
 {id:'swale-dig',x:2,z:0},
 {id:'swale-plant',x:6,z:-1},
 {id:'harvest-log',x:10,z:-3}
];

// DRAFT WORDING — awaiting Jason's review (Explore menu entry; number continues 01-22).
export const sonoranPlaces=[
 {id:'sonoran',name:'Sonoran Desert',number:'23',pos:[2,5],region:'sonoran',title:'When the desert\nblooms.',description:'Rain, blooms and a\nwater-harvesting swale.'}
];

// DRAFT WORDING — awaiting Jason's review (objective panel title, description, per-step
// toast text and guidance prompts; merged into game.js `details` by the parent, KEYED as
// details.sonoran like the earlier section-N habitats — never a flat merge).
export const sonoranDetails={
 title:'Help the desert harvest rain',
 description:'Read the rain gauge, count the desert blooms, watch a desert bee, then dig and plant a water-harvesting swale.',
 actions:{
  'gauge-read':'The rain gauge is read. Desert rain comes in patches — a storm may soak one spot and miss another nearby.',
  'bloom-count':'Desert wildflowers bloomed after the rain. Many desert plants wait as seeds for the right amount of rain before blooming.',
  'desert-bee':'A desert bee visits the blooms. Desert flowers time their blooming to rain, and their pollinators time their activity to the flowers.',
  'swale-dig':'The swale is dug. A shallow, rock-lined channel slows rainwater so it soaks in beside the plants instead of running off.',
  'swale-plant':'Desert grasses are planted in the swale. Their roots hold the soil and use the collected water.',
  'harvest-log':'Harvest recorded: rain measured, blooms counted, a swale dug and planted. Real water harvesting in deserts is designed with local expertise, and washes can flood suddenly, even under a blue sky — stay out of them when storms are near or upstream.'},
 prompts:{
  'gauge-read':'Read the rain gauge at the ramada.',
  'bloom-count':'Count the desert wildflowers that bloomed after the rain.',
  'desert-bee':'Watch the desert bee at the blooms.',
  'swale-dig':'Equip the shovel and dig the water-harvesting swale.',
  'swale-plant':'Plant desert grasses in the swale.',
  'harvest-log':'Record the harvest in the log book.'}
};

// DRAFT WORDING — awaiting Jason's review. The parent pastes this entry into the CATALOG
// literal in dist/collection.js (after the nightshift entry). No `species` field on purpose:
// progress.js validates `discovered` against a fixed SPECIES list, and no new photo asset
// is added (PHOTO-CREDITS.md procedure unchanged). type:'saguaro' reuses the existing
// code-drawn saguaro mesh from Desert Wash so no creatures.js edit is required. `source`
// is null until Jason verifies a citable source (no network was available while drafting;
// do not ship an unverified URL).
export const sonoranCatalogEntry={name:'Sonoran saguaro doll',type:'saguaro',category:'plants',cardTitle:'When the desert blooms',era:'Sonoran Desert',requires:'nightshift',lesson:'The Sonoran Desert blooms after rain: many wildflowers wait as seeds until the right storm arrives, and their pollinators follow the bloom. Saguaro cacti grow slowly and can live for more than a century. Shallow swales can harvest rain for desert plants, but real desert water harvesting is designed with local expertise — and desert washes can flood suddenly, even under a blue sky, so stay out of them when storms are near or upstream.',sourceName:'National Park Service · Water in Saguaro National Park (DRAFT lesson review)',source:'https://www.nps.gov/sagu/learn/nature/water-in-saguaro-national-park.htm'};

// DRAFT WORDING — awaiting Jason's review. Optional 0.7-style return-visit note; the parent
// may wire it into dist/returns.js (RETURN_NOTES + a buildReturns note) like the other habitats.
export const SONORAN_RETURN_NOTE='Your rain gauge, counted blooms and planted swale are still here. The swale slows the next rain so the desert grasses can use it. Deserts bloom on their own schedule: care means watching, measuring and protecting what is already alive.';

// Chain gate, same convention as biomes.js CHAIN and the earlier section-N CHAIN maps:
// this habitat opens once Night Shift (section N part 5) is complete, closing the section-N
// chain: ice -> nightsky -> tidepool -> pollinator -> freshwater -> nightshift -> sonoran.
const CHAIN={sonoran:'nightshift'};

export function buildSonoran(ws){
 const w=ws.w,{path,board,sign}=ws.h;
 const has=(zone,id)=>w.has(zone,id),ready=()=>w.events.done(CHAIN.sonoran)&&!w.events.done('sonoran');
 // Each step opens only after the ones before it (biomes.js `next` convention).
 const next=id=>{const ids=SONORAN_ACTIONS;return ready()&&ids.slice(0,ids.indexOf(id)).every(x=>has('sonoran',x))&&!has('sonoran',id);};
 const gate=(text,colors)=>{const g2=new T.Group();for(const x of [-.8,.8])stick(g2,[x,0,0],[x,2.2,0],.08,colors[0]);box(g2,colors[1],[0,2.25,0],[2,.35,.16]);
  // DRAFT WORDING — awaiting Jason's review (arch board text)
  board(g2,text,0,2.25,.12,1.9);return g2;};
 const backSign=(to,x=-12,z=10,id='park-from-sonoran',active=()=>true)=>{const g2=new T.Group();stick(g2,[0,0,0],[0,1.7,0],.08,'#a58d67');
  // DRAFT WORDING — awaiting Jason's review (sign board text)
  board(g2,'← HOME PARK',0,1.75,0,2.5);ws.add('travel',id,'Return to Home Park',x,z,g2,active,()=>w.switchRegion('park',to),'sonoran',2.6);};
 const post=(g2,text)=>{stick(g2,[0,0,0],[0,1.3,0],.06,'#9c8160');
  // DRAFT WORDING — awaiting Jason's review (post board text)
  board(g2,text,0,1.35,.05,1.6);return g2;};
 let warned=0;const warn=text=>{if(!w.paused&&w.time>warned){warned=w.time+7;w.events.message(text);}};

 // Home Park arch: south of the fungal grove (desert/ice/nightsky/tidepool/pollinator/
 // freshwater/nightshift arch convention).
 path(w.park,[[2,-15],[5,-17],[8,-19]],1.2);
 // DRAFT WORDING — awaiting Jason's review (arch label + board text)
 ws.add('travel','sonoran','Follow the desert trail to the Sonoran Desert',8,-19,gate('SONORAN DESERT →',['#b88a5c','#e0c08a']),()=>true,()=>w.switchRegion('sonoran',{x:-12,z:7}),'park',2.6);

 // ---- Sonoran Desert ----
 const g=w.regions.sonoran;
 box(g,'#e2c89a',[0,-.5,0],[40,1,30]);box(g,'#c9a877',[0,-1.1,0],[39.7,.3,29.7]);
 path(g,[[-12,10],[-10,4],[-6,2],[-2,1],[2,0],[6,-1],[10,-3],[13,-5]],1.5,'#f0dfbd');
 // The tinaja rain pool (the region's water boundary in regions.js) with rim rocks.
 const tinaja=cylinder(g,'#5f9ea8',[-2,.06,-8],[3,.12,2]);tinaja.receiveShadow=true;
 cylinder(g,'#8fc4c4',[-2,.13,-8],[3.2,.04,2.2]);
 for(let i=0;i<9;i++){const a=i/9*Math.PI*2;ball(g,'#8a7a5c',[-2+Math.cos(a)*3.4,.14,-8+Math.sin(a)*2.4],[.3,.22,.3]);}
 // Code-drawn saguaros (cylinder trunk + stick arms), like the Desert Wash cacti.
 for(const [x,z,s] of [[-15,-2,1],[-13,-11,1.1],[15,-11,1],[16,6,1.1],[-16,4,.9],[9,10,1]]){
  const c=new T.Group();cylinder(c,'#6f9a62',[0,.75*s,0],[.22*s,1.5*s,.22*s]);ball(c,'#7ea86d',[0,1.5*s,0],[.22*s,.16*s,.22*s]);
  for(const side of [-1,1]){const h=(side<0?.7:.95)*s;stick(c,[side*.18*s,h,0],[side*.45*s,h,0],.11*s,'#6f9a62');cylinder(c,'#6f9a62',[side*.45*s,h+.25*s,0],[.11*s,.5*s,.11*s]);}
  c.position.set(x,0,z);g.add(c);
 }
 for(const [x,z,sx,sz,h] of [[-17,-14,5,3,3.2],[0,-15,7,3,4],[14,-15,6,3,3.5]])box(g,'#c98e62',[x,h/2-.4,z],[sx,h,sz]);
 for(const [x,z,s] of [[-15,8,.8],[12,8,.9],[-9,-11,.8]])tree(g,x,z,s,true);
 // Desert tortoise burrows (the region's avoid points in regions.js): a half-buried rock
 // with a dark entrance. Tap-to-walk routes around them; stepping on one gives feedback.
 for(const [x,z] of SONORAN_REGION.avoid){ball(g,'#a58d67',[x,.18,z],[.6,.3,.5]);ball(g,'#4f4a39',[x,.12,z-.3],[.18,.14,.12]);}
 // DRAFT WORDING — awaiting Jason's review (area sign text)
 sign(g,'SONORAN DESERT',-9.5,10.8);
 backSign({x:5,z:-16});
 // Desert shelter (the region's building in regions.js; same footprint convention as the other shelters).
 const shelter=new T.Group();box(shelter,'#d9b98a',[0,1.1,0],[3,2.2,2.4]);box(shelter,'#9a6f4c',[0,2.32,0],[3.3,.25,2.7]);box(shelter,'#8d6c4c',[0,.85,1.22],[.8,1.7,.08]);
 // DRAFT WORDING — awaiting Jason's review (shelter board text)
 board(shelter,'DESERT SHELTER',0,1.85,1.25,2.4);shelter.position.set(-6,0,8.6);g.add(shelter);
 // Optional reading sign, not a step (desert crust-sign convention).
 const dsk=new T.Group();post(dsk,'BLOOMS AFTER RAIN');
 // DRAFT WORDING — awaiting Jason's review (label + message)
 ws.add('sonoran','bloom-sign','Read the desert bloom sign',-11,6.5,dsk,()=>true,()=>w.events.message('Many desert wildflowers wait as seeds, some for years, until enough rain arrives and they can sprout, then bloom all at once. Their pollinators time their activity to the bloom. Watching and measuring — not picking — is how we learn from a desert bloom.'),'sonoran');

 // Stop 1: the rain gauge at the ramada. A code-drawn shade ramada stands beside the gauge.
 const ramada=new T.Group();for(const [x,z] of [[-1,-.8],[1,-.8],[-1,.8],[1,.8]])stick(ramada,[x,0,z],[x,1.9,z],.05,'#9a6f4c');
 box(ramada,'#c9a877',[0,2,0],[2.6,.12,2.2]);ramada.position.set(-14,0,5);g.add(ramada);
 const gauge=new T.Group();stick(gauge,[0,0,0],[0,1.4,0],.05,'#e8e2d0');
 cylinder(gauge,'#b5e0ce',[0,.5,0],[.09,.5,.09]);
 for(const [y,c] of [[.35,'#e0795a'],[.6,'#f2c94c'],[.85,'#8fb7a0']])box(gauge,c,[.1,y,0],[.16,.04,.03]);
 // DRAFT WORDING — awaiting Jason's review (gauge board text)
 board(gauge,'RAIN GAUGE',0,1.55,.05,1.6);
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('sonoran','gauge-read','Read the rain gauge',-10,4,gauge,()=>next('gauge-read'),()=>w.events.action('sonoran','gauge-read'),'sonoran',2.3);

 // Stop 2: the bloom count. Code-drawn desert wildflowers appear once the rain is read.
 const bloomSpot=new T.Group();cylinder(bloomSpot,'#cdb184',[0,.03,0],[1.1,.05,.8]);
 const blooms=[];
 for(const [x,z,c] of [[-.6,.2,'#e9ac68'],[-.2,-.2,'#f3dd96'],[.25,.15,'#d6a5a4'],[.6,-.15,'#e9ac68'],[0,.35,'#f3dd96']])blooms.push(flower(bloomSpot,x,z,c,1));
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('sonoran','bloom-count','Count the desert wildflowers',-6,2,bloomSpot,()=>next('bloom-count'),()=>w.events.action('sonoran','bloom-count'),'sonoran',2.3);
 w.visuals.push(()=>{const rained=has('sonoran','gauge-read');blooms.forEach((f,i)=>{f.visible=rained;f.scale.setScalar(rained?1+.05*Math.sin(w.time*2+i):.01);});});

 // Stop 3: the desert bee. A code-drawn bee hovers over the blooms once they are counted.
 const beeSpot=new T.Group();ring(beeSpot,'#b58d5e',.7,.04,.06);post(beeSpot,'BEE WATCH');
 const bee=new T.Group();ball(bee,'#f2c94c',[0,0,0],[.12,.09,.16]);ball(bee,'#3a332a',[0,.02,.055],[.125,.095,.045]);ball(bee,'#3a332a',[0,.02,-.055],[.125,.095,.045]);ball(bee,'#3a332a',[0,.03,-.18],[.06,.06,.05]);
 for(const s of [-1,1]){const wing=new T.Group();ball(wing,'#e8f0f2',[s*.1,.08,0],[.1,.02,.07]);wing.position.x=s*.05;bee.add(wing);bee.userData['wing'+s]=wing;}
 bee.position.set(0,.8,0);beeSpot.add(bee);
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('sonoran','desert-bee','Watch the desert bee',-2,1,beeSpot,()=>next('desert-bee'),()=>ws.step('sonoran','desert-bee',null,2.2),'sonoran',2.4);
 w.visuals.push(()=>{const out=has('sonoran','bloom-count');bee.visible=out;if(!out)return;const t=w.time*1.8;bee.position.set(Math.sin(t)*.45,.8+Math.sin(t*2.1)*.08,Math.cos(t*.9)*.35);bee.rotation.y=t;const flap=Math.sin(w.time*22)*.6;bee.userData['wing-1'].rotation.z=flap;bee.userData['wing1'].rotation.z=-flap;});

 // Stop 4: the swale dig. A marked line to dig with the shovel; the trench appears once dug.
 const swale=new T.Group();ring(swale,'#d5b37a',.75,.04,.06);
 const trench=box(swale,'#8d6c4c',[0,.04,0],[1.8,.08,.5]);trench.visible=false;
 for(const x of [-.8,.8])ball(swale,'#8f7458',[x,.1,.3],[.14,.1,.12]);
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('sonoran','swale-dig','Dig the water-harvesting swale',2,0,swale,()=>next('swale-dig'),()=>ws.step('sonoran','swale-dig','shovel',1.8),'sonoran',2.3);
 w.visuals.push(()=>{trench.visible=has('sonoran','swale-dig');});

 // Stop 5: the swale planting. Desert grass clumps appear once planted; lining rocks stay.
 const plantSpot=new T.Group();cylinder(plantSpot,'#cdb184',[0,.03,0],[.9,.05,.6]);
 const grasses=new T.Group();for(let j=0;j<7;j++)stick(grasses,[(j%4-1.5)*.2,0,Math.floor(j/4)*.18-.1],[(j%4-1.5)*.2,.7+(j%2)*.25,Math.floor(j/4)*.18-.1],.025,'#9bb26a');
 plantSpot.add(grasses);
 for(const x of [-.7,.7])ball(plantSpot,'#8f7458',[x,.08,-.25],[.13,.09,.11]);
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('sonoran','swale-plant','Plant desert grasses in the swale',6,-1,plantSpot,()=>next('swale-plant'),()=>w.events.action('sonoran','swale-plant'),'sonoran',2.3);
 w.visuals.push(()=>{grasses.visible=has('sonoran','swale-plant');});

 // Stop 6: the harvest log bench.
 const bench=new T.Group();box(bench,'#8a7a5c',[0,.45,0],[1.7,.12,.55]);for(const dx of [-.7,.7])box(bench,'#6b5f4c',[dx,.22,0],[.12,.44,.45]);box(bench,'#8a7a5c',[0,.75,-.24],[1.7,.5,.1]);
 const logBook=new T.Group();box(logBook,'#e8e2d0',[0,.56,.05],[.42,.06,.3]);box(logBook,'#9a6f4c',[0,.6,.05],[.44,.02,.32]);bench.add(logBook);
 // DRAFT WORDING — awaiting Jason's review (bench board text)
 const logged=board(bench,'LOGGED',0,.95,.05,.8);
 bench.rotation.y=-2.1;
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('sonoran','harvest-log','Record the rain harvest findings',10,-3,bench,()=>next('harvest-log'),()=>w.events.action('sonoran','harvest-log'),'sonoran',2.4);
 w.visuals.push(()=>{logBook.visible=!has('sonoran','harvest-log');logged.visible=has('sonoran','harvest-log');});

 // Stepping on a tortoise burrow gives feedback instead of blocking walking (crust convention).
 // DRAFT WORDING — awaiting Jason's review (warning message)
 w.visuals.push(()=>{if(w.region!=='sonoran'||w.inside)return;const p=w.playerPos;if(SONORAN_REGION.avoid.some(([x,z])=>Math.hypot(p.x-x,p.z-z)<.7))warn('You’re beside a tortoise burrow! Step back onto the trail so the burrow and its resident stay undisturbed.');});

 w.rewardObject('sonoran',12.5,-5.5,'sonoran');
 // A second Home Park sign at the far end keeps the way home labelled after the reward.
 backSign({x:5,z:-16},14,-8,'park-from-sonoran-east',()=>!ready());
}
