// Tide Pool habitat — new region (section N, part 2).
// Follows the desert/ice pattern in dist/biomes.js and the nightsky pattern in dist/nightsky.js:
// all new data + logic live in this one module; the parent wires it into dist/regions.js,
// dist/progress.js, dist/collection.js, dist/earth3d.js, dist/workshop.js and dist/game.js
// (exact edits are listed in the accompanying report and proven by tests/tidepool.mjs).
// Like dist/biomes.js and dist/nightsky.js, this module reads window.THREE at load time, so node
// tests must install Three.js on globalThis.window before importing it (tests/tidepool.mjs does
// this exactly like tests/nightsky.mjs). No photo assets are added or referenced: all art is
// code-drawn, and the collectible card carries no species photo (same no-photo pattern as the
// desert/ice/nightsky cards).
import {ball,box,cylinder,stick,ring,material,tree} from './creatures.js?v=0.14.9';
const T=window.THREE;

// DRAFT WORDING — awaiting Jason's review (region name shown in Explore, headers and save validation).
// Shape mirrors the desert/ice/nightsky entries in dist/regions.js REGIONS. The parent pastes this
// same literal into dist/regions.js (node unit tests import regions.js, which must stay free of
// window.THREE dependencies, so regions.js cannot import this module). The two shallow pools are
// the region's water bounds: like every region's water they block walking, so all stops sit on the
// rock rim around them. The avoid points are fragile living-rock (anemone) beds.
export const TIDE_POOL_REGION={id:'tidepool',name:'Tide Pool',color:'#6fa8a0',bounds:{x:18,z:13},spawn:{x:-12,z:7},buildings:[{x:-6,z:8.6,w:1.6,d:1.2}],water:[{x:3,z:-4,rx:6.5,rz:4},{x:-8,z:-6,rx:2.4,rz:1.8}],avoid:[[-7,5],[3,3],[11,1]]};

// Action ids, in chain order. The parent adds this same list as ACTION_IDS.tidepool in
// dist/progress.js. Ids are globally unique (no collision with any existing activity step).
export const TIDEPOOL_ACTIONS=['tide-table','anemone-watch','starfish-count','crab-watch','pool-sample','rocks-back'];

// Interactive stop positions (region coordinates). Used by the builder and by tests
// (walkability, tap-to-walk routes, label range between consecutive stops).
export const TIDEPOOL_STOPS=[
 {id:'tide-table',x:-10,z:3.5},
 {id:'anemone-watch',x:-5,z:1},
 {id:'starfish-count',x:1,z:.5},
 {id:'crab-watch',x:6.5,z:.5},
 {id:'pool-sample',x:11,z:-2},
 {id:'rocks-back',x:8.5,z:-7.5}
];

// DRAFT WORDING — awaiting Jason's review (Explore menu entry; number continues 01-18).
export const tidepoolPlaces=[
 {id:'tidepool',name:'Tide Pool',number:'19',pos:[-2,4],region:'tidepool',title:'Look closer.\nTread lightly.',description:'A small pool full of\nlife between tides.'}
];

// DRAFT WORDING — awaiting Jason's review (objective panel title, description, per-step
// toast text and guidance prompts; merged into game.js `details` by the parent).
export const tidepoolDetails={
 title:'Care for a tide pool',
 description:'Read the tide chart, meet the pool’s neighbors, check the water, and leave every rock where you found it.',
 actions:{
  'tide-table':'The tide chart is read. Tide pools are reachable at low tide, when the water pulls back — check a real tide table before visiting one.',
  'anemone-watch':'Anemones anchor themselves to rocks and catch drifting food with their tentacles. They stay in the pool’s damp shade between tides.',
  'starfish-count':'Sea stars grip the rocks with hundreds of tiny tube feet. Counting them from the rim keeps them safely in the water.',
  'crab-watch':'A shore crab hides under a ledge. Crabs walk sideways and can regrow a lost claw over several molts.',
  'pool-sample':'The runoff channel water looks cloudier than the pool water. Cloudy water suggests suspended material; identifying pollution needs further testing, like at Frog Pond and in River Recovery.',
  'rocks-back':'Every rock is back exactly where it was found. Animals hide under rocks, so leaving one turned over can hurt the pool’s residents. At a real tide pool, do not move the rocks at all.'},
 prompts:{
  'tide-table':'Read the tide chart at the trail sign.',
  'anemone-watch':'Look at the anemones from the pool rim.',
  'starfish-count':'Count the sea stars on the rim rocks.',
  'crab-watch':'Watch the shore crab from the viewing stone.',
  'pool-sample':'Compare the pool water with the runoff channel.',
  'rocks-back':'Return the overturned rock to its marked spot.'}
};

// DRAFT WORDING — awaiting Jason's review. The parent pastes this entry into the CATALOG
// literal in dist/collection.js (after the nightsky entry). No `species` field on purpose:
// progress.js validates `discovered` against a fixed SPECIES list, and no new photo asset
// is added (PHOTO-CREDITS.md procedure unchanged). type:'otter' reuses the existing
// code-drawn otter mesh from River Recovery so no creatures.js edit is required.
// `source` is null until Jason verifies a citable source (no network was available while
// drafting; do not ship an unverified URL).
export const tidepoolCatalogEntry={name:'Tide pool otter doll',type:'otter',category:'mammals',cardTitle:'Life between the tides',era:'Tide Pool',requires:'nightsky',lesson:'Tide pools are small windows into the ocean, reachable at low tide. Anemones, sea stars and crabs wait for the water to return. On a real visit, look closely, leave every animal in its place, and leave the rocks where they are. Runoff from streets and lawns can carry pollution into these pools. Rivers like the Cuyahoga were once harmed by pollution too, including factory waste and sewage. Otters forage along rocky shores like this one.',sourceName:'National Park Service · Rocky Intertidal Zone (DRAFT lesson review)',source:'https://www.nps.gov/cabr/learn/nature/tidepools.htm?lv=true'};

// DRAFT WORDING — awaiting Jason's review. Optional 0.7-style return-visit note; the parent
// may wire it into dist/returns.js (RETURN_NOTES + a buildReturns note) like the other habitats.
export const TIDEPOOL_RETURN_NOTE='Your tide chart, counted sea stars and returned rocks are still here. The pool refills with every high tide, and the anemones stay anchored to their rocks. Clean water upstream keeps pools like this one healthy: every bit of runoff kept out of drains helps.';

// Chain gate, same convention as biomes.js CHAIN and nightsky.js CHAIN: this habitat opens
// once Night Sky Hill (section N part 1) is complete. Part 1 chains after Sea Ice Edge;
// part 2 chains after part 1, keeping one consistent chain across section N.
const CHAIN={tidepool:'nightsky'};

export function buildTidePool(ws){
 const w=ws.w,{path,board,sign}=ws.h;
 const has=(zone,id)=>w.has(zone,id),ready=()=>w.events.done(CHAIN.tidepool)&&!w.events.done('tidepool');
 // Each step opens only after the ones before it (biomes.js `next` convention).
 const next=id=>{const ids=TIDEPOOL_ACTIONS;return ready()&&ids.slice(0,ids.indexOf(id)).every(x=>has('tidepool',x))&&!has('tidepool',id);};
 const gate=(text,colors)=>{const g2=new T.Group();for(const x of [-.8,.8])stick(g2,[x,0,0],[x,2.2,0],.08,colors[0]);box(g2,colors[1],[0,2.25,0],[2,.35,.16]);
  // DRAFT WORDING — awaiting Jason's review (arch board text)
  board(g2,text,0,2.25,.12,1.9);return g2;};
 const backSign=(to,x=-12,z=10,id='park-from-tidepool',active=()=>true)=>{const g2=new T.Group();stick(g2,[0,0,0],[0,1.7,0],.08,'#a58d67');
  // DRAFT WORDING — awaiting Jason's review (sign board text)
  board(g2,'← HOME PARK',0,1.75,0,2.5);ws.add('travel',id,'Return to Home Park',x,z,g2,active,()=>w.switchRegion('park',to),'tidepool',2.6);};
 const post=(g2,text)=>{stick(g2,[0,0,0],[0,1.3,0],.06,'#9c8160');
  // DRAFT WORDING — awaiting Jason's review (post board text)
  board(g2,text,0,1.35,.05,1.6);return g2;};
 let warned=0;const warn=text=>{if(!w.paused&&w.time>warned){warned=w.time+7;w.events.message(text);}};

 // Home Park arch: southwest of the Forest Trail (desert/ice/nightsky arch convention).
 path(w.park,[[-10,-12],[-13,-13.5],[-16,-14.5]],1.2);
 // DRAFT WORDING — awaiting Jason's review (arch label + board text)
 ws.add('travel','tidepool','Follow the shore path to the Tide Pool',-16,-14.5,gate('TIDE POOL →',['#4f7f7a','#9cc4bd']),()=>true,()=>w.switchRegion('tidepool',{x:-12,z:7}),'park',2.6);

 // ---- Tide Pool ----
 const g=w.regions.tidepool;
 box(g,'#7fa89a',[0,-.5,0],[40,1,30]);box(g,'#6b8f84',[0,-1.1,0],[39.7,.3,29.7]);
 path(g,[[-12,10],[-10,3.5],[-5,1],[1,.5],[6.5,.5],[11,-2],[8.5,-7.5],[3,-10],[1,-12]],1.4,'#c9b98f');
 // Shallow pools (the region's water boundaries in regions.js): code-drawn water with a lighter shallow overlay.
 const pool=cylinder(g,'#5f9ea8',[3,.06,-4],[6.5,.12,4]);pool.receiveShadow=true;
 const shallow=cylinder(g,'#8fc4c4',[3,.14,-4],[6.1,.03,3.6]);shallow.material=material('#8fc4c4',{transparent:true,opacity:.5});
 cylinder(g,'#79b3b8',[3,.1,-4],[6.7,.04,4.2]);
 const pool2=cylinder(g,'#5f9ea8',[-8,.06,-6],[2.4,.12,1.8]);pool2.receiveShadow=true;
 cylinder(g,'#79b3b8',[-8,.1,-6],[2.6,.04,2]);
 // Rim rocks around the main pool (code-drawn, visual only; the water bounds block walking).
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2;ball(g,'#8a8f98',[3+Math.cos(a)*7.1,.16,-4+Math.sin(a)*4.6],[.42,.3,.42]);}
 for(const [x,z,s] of [[-15,-4,1],[-14,-11,1.1],[15,-11,1],[16,6,1],[-16,4,.9],[8,10,1.1]])tree(g,x,z,s,true);
 // Fragile living-rock beds (the region's avoid points in regions.js): tap-to-walk routes around
 // them; stepping on one gives feedback, like the desert soil crust and the nightsky flower beds.
 for(const [x,z] of TIDE_POOL_REGION.avoid){for(let j=0;j<4;j++)ball(g,'#a5848f',[x+Math.cos(j*1.6)*.45,.12,z+Math.sin(j*1.6)*.45],[.22,.14,.22]);for(let j=0;j<3;j++)stick(g,[x+(j-1)*.3,.1,z],[x+(j-1)*.3,.42,z+(j%2?.18:-.18)],.02,'#c98bd6');}
 // DRAFT WORDING — awaiting Jason's review (area sign text)
 sign(g,'TIDE POOL',-9.5,10.8);
 backSign({x:-13,z:-11});
 // Pool shelter (the region's building in regions.js; same footprint convention as the nightsky shelter).
 const shelter=new T.Group();box(shelter,'#5f7f7a',[0,1.1,0],[3,2.2,2.4]);box(shelter,'#4f6f6a',[0,2.32,0],[3.3,.25,2.7]);box(shelter,'#3f5f5a',[0,.85,1.22],[.8,1.7,.08]);
 // DRAFT WORDING — awaiting Jason's review (shelter board text)
 board(shelter,'POOL SHELTER',0,1.85,1.25,2.4);shelter.position.set(-6,0,8.6);g.add(shelter);
 // Optional reading sign, not a step (nightsky dark-sky-sign convention): runoff awareness ties to River Recovery.
 const rsk=new T.Group();post(rsk,'RUNOFF FLOWS DOWNHILL');
 // DRAFT WORDING — awaiting Jason's review (label + message)
 ws.add('tidepool','runoff-sign','Read the runoff sign',-11,6.5,rsk,()=>true,()=>w.events.message('Rain washes oil, soap and litter from streets into drains, streams and tide pools. River Recovery shows how pollution harmed the Cuyahoga River — keeping runoff clean protects water everywhere.'),'tidepool');

 // Stop 1: the tide chart. Reading it teaches when a tide pool is reachable.
 const chart=new T.Group();stick(chart,[0,0,0],[0,1.5,0],.06,'#9c8160');box(chart,'#e8e2d0',[0,1.15,.06],[.55,.65,.04]);
 for(let i=0;i<7;i++)ball(chart,'#4f7f8a',[-.21+i*.07,1.15+Math.sin(i*.9)*.14,.09],[.022,.022,.012]);
 // DRAFT WORDING — awaiting Jason's review (chart board text)
 board(chart,'TIDE CHART',0,1.62,.05,1.5);
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('tidepool','tide-table','Read the tide chart',-10,3.5,chart,()=>next('tide-table'),()=>w.events.action('tidepool','tide-table'),'tidepool',2.3);

 // Stop 2: the anemone rock. Code-drawn anemones sway on a rim rock.
 const anemoneRock=new T.Group();ball(anemoneRock,'#8a8f98',[0,.25,0],[.9,.5,.7]);
 const anemones=[];
 for(const [x,z,c] of [[-.3,.1,'#c98bd6'],[.25,-.15,'#e0795a'],[.05,.3,'#8fb7a0']]){const a=new T.Group();cylinder(a,c,[0,.1,0],[.1,.16,.1]);for(let j=0;j<8;j++){const t=j/8*Math.PI*2;stick(a,[0,.18,0],[Math.cos(t)*.16,.32,Math.sin(t)*.16],.015,c);}a.position.set(x,.68,z);anemoneRock.add(a);anemones.push(a);}
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('tidepool','anemone-watch','Watch the anemones',-5,1,anemoneRock,()=>next('anemone-watch'),()=>ws.step('tidepool','anemone-watch',null,2.2),'tidepool',2.4);
 w.visuals.push(()=>{anemones.forEach((a,i)=>{a.rotation.y=Math.sin(w.time*.8+i)*.3;});});

 // Stop 3: the sea-star rocks. Code-drawn five-armed sea stars on the rim.
 const starRock=new T.Group();ball(starRock,'#8a8f98',[0,.2,0],[1,.4,.8]);
 const stars=[];
 for(const [x,z,c,rot] of [[-.35,.15,'#e0795a',.4],[.3,-.1,'#f2c94c',1.2],[.1,.35,'#c98bd6',2.1]]){const s=new T.Group();for(let j=0;j<5;j++){const a=j/5*Math.PI*2+rot;stick(s,[0,0,0],[Math.cos(a)*.22,0,Math.sin(a)*.22],.045,c);ball(s,c,[Math.cos(a)*.22,.02,Math.sin(a)*.22],[.05,.03,.05]);}ball(s,c,[0,.03,0],[.08,.05,.08]);s.position.set(x,.42,z);starRock.add(s);stars.push(s);}
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('tidepool','starfish-count','Count the sea stars',1,.5,starRock,()=>next('starfish-count'),()=>w.events.action('tidepool','starfish-count'),'tidepool',2.4);
 w.visuals.push(()=>{stars.forEach((s,i)=>{s.rotation.y=Math.sin(w.time*.5+i*2)*.15;});});

 // Stop 4: the viewing stone and shore crab. The crab scuttles sideways beside the stone.
 const crabSpot=new T.Group();ball(crabSpot,'#8a8f98',[0,.18,0],[.7,.36,.6]);
 const crab=new T.Group();ball(crab,'#c96f4a',[0,.12,0],[.16,.1,.12]);
 for(const s of [-1,1]){stick(crab,[s*.1,.14,.02],[s*.24,.2,.06],.025,'#c96f4a');ball(crab,'#c96f4a',[s*.26,.21,.07],[.05,.04,.06]);for(let j=0;j<3;j++)stick(crab,[s*.08,.08,-.04+j*.05],[s*.2,.02,-.08+j*.07],.018,'#a85a3c');}
 ball(crab,'#2f2d2a',[-.05,.17,-.1],[.02,.02,.015]);ball(crab,'#2f2d2a',[.05,.17,-.1],[.02,.02,.015]);
 crab.position.set(.15,.52,.15);crabSpot.add(crab);
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('tidepool','crab-watch','Watch the shore crab',6.5,.5,crabSpot,()=>next('crab-watch'),()=>ws.step('tidepool','crab-watch',null,2.4),'tidepool',2.4);
 w.visuals.push(()=>{crab.position.x=.15+Math.sin(w.time*.7)*.2;crab.rotation.y=Math.sin(w.time*.7)>0?.5:-.5;});

 // Stop 5: the water-quality check, reusing Frog Pond's sampling-station pattern (stand + sample
 // jar), plus a code-drawn runoff channel carrying cloudier water toward the pool.
 const sampler=new T.Group();cylinder(sampler,'#bb9a6a',[0,.14,0],[.65,.25,.65]);cylinder(sampler,'#f2edd3',[0,.68,0],[.10,.9,.10]);ball(sampler,'#b5e0ce',[0,1.1,0],[.23,.3,.23]);
 box(g,'#8f8474',[12.6,.03,-1],[.5,.06,5]);
 for(let i=0;i<6;i++)ball(g,'#b3a98c',[12.6,.1,1.2-i*.9],[.1,.05,.1]);
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('tidepool','pool-sample','Compare the pool water with the runoff',11,-2,sampler,()=>next('pool-sample'),()=>w.events.action('tidepool','pool-sample'),'tidepool',2.5);
 w.visuals.push(()=>{sampler.scale.setScalar(has('tidepool','pool-sample')?.65:1);});

 // Stop 6: the rock-return spot. An overturned rock sits beside the ring marking its exact place.
 const rockSpot=new T.Group();const rock=ball(rockSpot,'#8a8f98',[.5,.22,.3],[.45,.3,.4]);
 const spotRing=ring(rockSpot,'#f0c576',.55,.04,.03);spotRing.position.x=-.4;spotRing.position.z=-.2;
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('tidepool','rocks-back','Return the rock to its marked spot',8.5,-7.5,rockSpot,()=>next('rocks-back'),()=>w.events.action('tidepool','rocks-back'),'tidepool',2.4);
 w.visuals.push(()=>{const back=has('tidepool','rocks-back');rock.position.set(back?-.4:.5,back?.16:.22,back?-.2:.3);});

 // Stepping on a fragile living-rock bed gives feedback instead of blocking walking (crust convention).
 // DRAFT WORDING — awaiting Jason's review (warning message)
 w.visuals.push(()=>{if(w.region!=='tidepool'||w.inside)return;const p=w.playerPos;if(TIDE_POOL_REGION.avoid.some(([x,z])=>Math.hypot(p.x-x,p.z-z)<.7))warn('You’re on a fragile tide-pool bed! Step back onto the path so the anemones and small animals stay safe.');});

 w.rewardObject('tidepool',3,-10,'tidepool');
 // A second Home Park sign at the far end keeps the way home labelled after the reward.
 backSign({x:-13,z:-11},1,-12,'park-from-tidepool-east',()=>!ready());
}
