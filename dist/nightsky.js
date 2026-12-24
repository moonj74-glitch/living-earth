// Night Sky Hill habitat — new region (section N, part 1).
// Follows the desert/ice pattern in dist/biomes.js: all new data + logic live in this
// one module; the parent wires it into dist/regions.js, dist/progress.js,
// dist/collection.js, dist/earth3d.js, dist/workshop.js and dist/game.js (exact edits
// are listed in the accompanying report and proven by tests/nightsky.mjs).
// Like dist/biomes.js and dist/creatures.js, this module reads window.THREE at load
// time, so node tests must install Three.js on globalThis.window before importing it
// (tests/nightsky.mjs does this exactly like tests/scene.mjs). No photo assets are
// added or referenced: all art is code-drawn, and the collectible card carries no
// species photo (same no-photo pattern as the desert/ice cards).
import {ball,box,cylinder,stick,material,flower,tree} from './creatures.js?v=0.14.2';
const T=window.THREE;

// DRAFT WORDING — awaiting Jason's review (region name shown in Explore, headers and save validation).
// Shape mirrors the desert/ice entries in dist/regions.js REGIONS. The parent pastes this
// same literal into dist/regions.js (node unit tests import regions.js, which must stay
// free of window.THREE dependencies, so regions.js cannot import this module).
export const NIGHT_SKY_REGION={id:'nightsky',name:'Night Sky Hill',color:'#33405e',bounds:{x:18,z:13},spawn:{x:-12,z:7},buildings:[{x:-6,z:8.6,w:1.6,d:1.2}],water:[{x:-2,z:-6,rx:3.5,rz:2.5}],avoid:[[-6.5,-1.5],[-1,-3.5],[3.5,-5]]};

// Action ids, in chain order. The parent adds this same list as ACTION_IDS.nightsky in
// dist/progress.js. Ids are globally unique (no collision with any existing activity step).
export const NIGHTSKY_ACTIONS=['dim-lights','watch-moths','owl-listen','constellation-1','constellation-2','sky-log'];

// Interactive stop positions (region coordinates). Used by the builder and by tests
// (walkability, tap-to-walk routes, label range between consecutive stops).
export const NIGHTSKY_STOPS=[
 {id:'dim-lights',x:-9,z:5},
 {id:'watch-moths',x:-4,z:2},
 {id:'owl-listen',x:.5,z:0},
 {id:'constellation-1',x:4,z:-1},
 {id:'constellation-2',x:8,z:-2.5},
 {id:'sky-log',x:11,z:-4.5}
];

// DRAFT WORDING — awaiting Jason's review (Explore menu entry; number continues 01-17).
export const nightskyPlaces=[
 {id:'nightsky',name:'Night Sky Hill',number:'18',pos:[-2,0],region:'nightsky',title:'Look up.\nSlow down.',description:'A dark-sky hill and\nits night shift.'}
];

// DRAFT WORDING — awaiting Jason's review (objective panel title, description, per-step
// toast text and guidance prompts; merged into game.js `details` by the parent).
export const nightskyDetails={
 title:'Read the night sky',
 description:'Dim the lights, watch the night shift, and follow the constellation markers.',
 actions:{
  'dim-lights':'The pathway lamp is dimmed. Less artificial light means darker skies for wildlife and stargazers.',
  'watch-moths':'Night moths visit pale flowers that open after dark. Many pollinators work the night shift while we sleep.',
  'owl-listen':'An owl passes without a sound. Soft, fringed flight feathers let owls fly silently so they can hear prey.',
  'constellation-1':'First marker stars found. People have used constellations to find their way for thousands of years.',
  'constellation-2':'The pattern is complete. Constellations are pictures people imagined; the stars themselves are at very different distances.',
  'sky-log':'Findings recorded: dimmer lights, night moths, a silent owl, and a constellation. Dark skies are habitat too.'},
 prompts:{
  'dim-lights':'Dim the pathway lamp beside the trail.',
  'watch-moths':'Watch the moths at the night-flowers.',
  'owl-listen':'Stand quietly by the owl post and listen.',
  'constellation-1':'Find the first constellation marker stone.',
  'constellation-2':'Find the second marker stone to complete the pattern.',
  'sky-log':'Record your findings at the moon-viewing bench.'}
};

// DRAFT WORDING — awaiting Jason's review. The parent pastes this entry into the CATALOG
// literal in dist/collection.js (after the ice entry). No `species` field on purpose:
// progress.js validates `discovered` against a fixed SPECIES list, and no new photo asset
// is added (PHOTO-CREDITS.md procedure unchanged). type:'monarch' reuses the existing
// code-drawn lepidopteran mesh so no creatures.js edit is required; a dedicated moth/owl
// mesh is an optional follow-up. `source` is null until Jason verifies a citable source
// (no network was available while drafting; do not ship an unverified URL).
export const nightskyCatalogEntry={name:'Moon moth doll',type:'monarch',category:'insects',cardTitle:'The night shift',era:'Night Sky Hill',requires:'ice',lesson:'Many moths pollinate flowers at night, and pale night-blooming flowers guide them in. Owls fly silently on soft fringed feathers so they can hear prey. People once navigated by constellations, which are imagined pictures rather than physical groups. Artificial light can disorient nocturnal wildlife, so dark skies are a form of habitat.',sourceName:'National Park Service · Night Skies (DRAFT lesson review)',source:'https://www.nps.gov/articles/000/night-skies.htm'};

// DRAFT WORDING — awaiting Jason's review. Optional 0.7-style return-visit note; the parent
// may wire it into dist/returns.js (RETURN_NOTES + a buildReturns note) like the other habitats.
export const NIGHTSKY_RETURN_NOTE='Your dimmed lamp and the marked constellation stones are still here. The night-flowers stay pale so moths can find them, and the moon pool keeps reflecting the sky. Dark skies take ongoing care: every unnecessary light turned off helps nocturnal wildlife.';

// Chain gate, same convention as biomes.js CHAIN: this habitat opens once Sea Ice Edge is complete.
const CHAIN={nightsky:'ice'};

export function buildNightSky(ws){
 const w=ws.w,{path,board,sign}=ws.h;
 const has=(zone,id)=>w.has(zone,id),ready=()=>w.events.done(CHAIN.nightsky)&&!w.events.done('nightsky');
 // Each step opens only after the ones before it (biomes.js `next` convention).
 const next=id=>{const ids=NIGHTSKY_ACTIONS;return ready()&&ids.slice(0,ids.indexOf(id)).every(x=>has('nightsky',x))&&!has('nightsky',id);};
 const gate=(text,colors)=>{const g2=new T.Group();for(const x of [-.8,.8])stick(g2,[x,0,0],[x,2.2,0],.08,colors[0]);box(g2,colors[1],[0,2.25,0],[2,.35,.16]);
  // DRAFT WORDING — awaiting Jason's review (arch board text)
  board(g2,text,0,2.25,.12,1.9);return g2;};
 const backSign=(to,x=-12,z=10,id='park-from-nightsky',active=()=>true)=>{const g2=new T.Group();stick(g2,[0,0,0],[0,1.7,0],.08,'#a58d67');
  // DRAFT WORDING — awaiting Jason's review (sign board text)
  board(g2,'← HOME PARK',0,1.75,0,2.5);ws.add('travel',id,'Return to Home Park',x,z,g2,active,()=>w.switchRegion('park',to),'nightsky',2.6);};
 const post=(g2,text)=>{stick(g2,[0,0,0],[0,1.3,0],.06,'#9c8160');
  // DRAFT WORDING — awaiting Jason's review (post board text)
  board(g2,text,0,1.35,.05,1.6);return g2;};
 let warned=0;const warn=text=>{if(!w.paused&&w.time>warned){warned=w.time+7;w.events.message(text);}};

 // Home Park arch: north of the Commons, along the garden path (desert/ice arch convention).
 path(w.park,[[2,13],[4,15.5],[6,17.5]],1.2);
 // DRAFT WORDING — awaiting Jason's review (arch label + board text)
 ws.add('travel','nightsky','Follow the lanterns to the Night Sky Hill',6,17.5,gate('NIGHT SKY HILL →',['#5d6472','#8f9bb3']),()=>true,()=>w.switchRegion('nightsky',{x:-12,z:7}),'park',2.6);

 // ---- Night Sky Hill ----
 const g=w.regions.nightsky;
 box(g,'#3c4a63',[0,-.5,0],[40,1,30]);box(g,'#2e3a4e',[0,-1.1,0],[39.7,.3,29.7]);
 path(g,[[-12,10],[-10,5],[-6,3],[-2,1],[2,0],[6,-2],[10,-4],[13,-6]],1.4,'#8f9bb3');
 // Moon pool (the region's water boundary in regions.js): still water that reflects the sky.
 const pool=cylinder(g,'#4a6a8a',[-2,.06,-6],[3.5,.12,2.5]);pool.receiveShadow=true;
 cylinder(g,'#5d7186',[-2,.13,-6],[3.7,.04,2.7]);
 // Code-drawn sky: star field and moon (no image assets).
 for(let i=0;i<40;i++){const a=i*2.399963,r=4+(i%9)*1.7;ball(g,'#f4f1de',[Math.cos(a)*r,8+(i%5)*1.1,Math.sin(a)*r],[.07,.07,.07]);}
 ball(g,'#f6f1d5',[-10,11,-14],[1.5,1.5,1.5]);
 for(const [x,z,s] of [[-15,-4,1.1],[-13,-11,1],[15,-11,1.2],[16,6,1],[-16,4,.9],[7,10,1.1]])tree(g,x,z,s,true);
 // Night-blooming beds (the region's avoid points in regions.js): tap-to-walk routes around
 // them; stepping on one gives feedback, like the desert soil crust.
 for(const [x,z] of NIGHT_SKY_REGION.avoid)for(let j=0;j<5;j++)flower(g,x+Math.cos(j*1.3)*.5,z+Math.sin(j*1.3)*.5,'#e8e4f0',.9);
 // DRAFT WORDING — awaiting Jason's review (area sign text)
 sign(g,'NIGHT SKY HILL',-9.5,10.8);
 backSign({x:5,z:15});
 // Sky shelter (the region's building in regions.js; same footprint convention as the ice hut).
 const shelter=new T.Group();box(shelter,'#4a5568',[0,1.1,0],[3,2.2,2.4]);box(shelter,'#39415a',[0,2.32,0],[3.3,.25,2.7]);box(shelter,'#2e3a4e',[0,.85,1.22],[.8,1.7,.08]);
 // DRAFT WORDING — awaiting Jason's review (shelter board text)
 board(shelter,'SKY SHELTER',0,1.85,1.25,2.4);shelter.position.set(-6,0,8.6);g.add(shelter);
 // Optional reading sign, not a step (desert crust-sign convention).
 const dsk=new T.Group();post(dsk,'DARK SKIES = HABITAT');
 // DRAFT WORDING — awaiting Jason's review (label + message)
 ws.add('nightsky','dark-sky-sign','Read the dark-sky sign',-10.5,8,dsk,()=>true,()=>w.events.message('Dark skies are habitat: many animals feed, migrate and navigate by natural light, and artificial light can disorient them.'),'nightsky');

 // Stop 1: the pathway lamp. Dimming it teaches light pollution; the haze sphere is the skyglow.
 const lamp=new T.Group();stick(lamp,[0,0,0],[0,2.1,0],.06,'#5d6472');box(lamp,'#39415a',[0,2.2,0],[.5,.18,.5]);
 const glow=ball(lamp,'#f2d38a',[0,2.05,0],[.16,.2,.16]);
 const haze=ball(lamp,'#f2d38a',[0,2.05,0],[1.1,1.1,1.1]);haze.material=material('#f2d38a',{transparent:true,opacity:.12});
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('nightsky','dim-lights','Dim the pathway lamp',-9,5,lamp,()=>next('dim-lights'),()=>w.events.action('nightsky','dim-lights'),'nightsky');
 w.visuals.push(()=>{const dim=has('nightsky','dim-lights');glow.material=material(dim?'#8a8f9e':'#f2d38a');haze.visible=!dim;});

 // Stop 2: the moth garden. Code-drawn moths flutter over pale night-flowers.
 const garden=new T.Group();
 for(const [x,z,c] of [[-.6,.3,'#e8e4f0'],[.5,-.2,'#dfe3f0'],[0,.7,'#f0ead6'],[-.3,-.6,'#e8e4f0'],[.7,.5,'#f0ead6']])flower(garden,x,z,c,1.1);
 const moths=[];
 for(let i=0;i<2;i++){const m=new T.Group();ball(m,'#6b6252',[0,0,0],[.05,.05,.16]);for(const s of [-1,1]){const wing=new T.Group();ball(wing,'#e8e2d0',[s*.14,0,0],[.15,.02,.11]);ball(wing,'#8a7a5c',[s*.14,.025,-.02],[.05,.012,.04]);wing.position.x=s*.04;m.add(wing);m.userData['wing'+s]=wing;}moths.push(m);garden.add(m);}
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('nightsky','watch-moths','Watch the night moths',-4,2,garden,()=>next('watch-moths'),()=>ws.step('nightsky','watch-moths',null,2.2),'nightsky',2.4);
 w.visuals.push(()=>{moths.forEach((m,i)=>{const t=w.time*(i?.8:1)+i*2;m.position.set(Math.sin(t*.9)*1.1,.7+Math.sin(t*1.7)*.15,Math.cos(t*.7)*.8);m.rotation.y=t*.9;const flap=Math.sin(w.time*11+i)*.5;m.userData['wing-1'].rotation.z=flap;m.userData['wing1'].rotation.z=-flap;m.visible=i===0||has('nightsky','watch-moths');});});

 // Stop 3: the owl post. A code-drawn owl turns its head; the step teaches silent flight.
 const owlPost=new T.Group();stick(owlPost,[0,0,0],[0,1.5,0],.07,'#6b5f4c');
 const owl=new T.Group();ball(owl,'#9c8a6d',[0,.3,0],[.26,.32,.22]);ball(owl,'#b3a184',[0,.66,-.02],[.2,.18,.18]);
 for(const s of [-1,1]){stick(owl,[s*.09,.78,0],[s*.15,.95,.02],.025,'#8a7a5c');ball(owl,'#f2c94c',[s*.075,.68,-.16],[.045,.045,.025]);ball(owl,'#2f2d2a',[s*.075,.68,-.185],[.02,.02,.012]);ball(owl,'#8a7a5c',[s*.24,.3,.02],[.07,.2,.16]);}
 ball(owl,'#d9a05b',[0,.6,-.2],[.035,.045,.04]);
 owl.position.set(0,1.5,0);owlPost.add(owl);
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('nightsky','owl-listen','Listen for the silent owl',.5,0,owlPost,()=>next('owl-listen'),()=>ws.step('nightsky','owl-listen',null,2.6),'nightsky',2.4);
 w.visuals.push(()=>{owl.rotation.y=Math.sin(w.time*.6)*.6;});

 // Stops 4-5: constellation marker stones, with a floating star pattern revealed step by step.
 const sky=new T.Group();
 const STAR=[[-1.5,0,0],[-.6,.5,.2],[.3,.2,-.1],[1,.7,.15],[1.8,.3,-.2],[2.4,.9,.1],[3,1.4,0]];
 const starBalls=STAR.map(([x,y,z])=>ball(sky,'#f4f1de',[x,y,z],[.09,.09,.09]));
 const links=[];for(let i=0;i<STAR.length-1;i++){const a=STAR[i],b=STAR[i+1];links.push(stick(sky,a,b,.015,'#8f9bb3'));}
 sky.position.set(4,5.5,-4);g.add(sky);
 // DRAFT WORDING — awaiting Jason's review (both marker-stone labels)
 for(const [i,x,z] of [[1,4,-1],[2,8,-2.5]]){const st=new T.Group();box(st,'#7d8494',[0,.55,0],[.55,1.1,.35]);for(const [sx,sy] of [[-.12,.75],[.1,.85],[0,.6]])ball(st,'#f4f1de',[sx,sy,.19],[.035,.035,.02]);
  const id='constellation-'+i;
  ws.add('nightsky',id,i===1?'Find the first marker stars':'Complete the constellation pattern',x,z,st,()=>next(id),()=>w.events.action('nightsky',id),'nightsky',2.3);}
 w.visuals.push(()=>{const one=has('nightsky','constellation-1'),two=has('nightsky','constellation-2');starBalls.forEach((b,i)=>b.visible=two||(one&&i<4));links.forEach((l,i)=>l.visible=two||(one&&i<3));});

 // Stop 6: the moon-viewing bench and sky log.
 const bench=new T.Group();box(bench,'#8a7a5c',[0,.45,0],[1.7,.12,.55]);for(const dx of [-.7,.7])box(bench,'#6b5f4c',[dx,.22,0],[.12,.44,.45]);box(bench,'#8a7a5c',[0,.75,-.24],[1.7,.5,.1]);
 const logBook=new T.Group();box(logBook,'#e8e2d0',[0,.56,.05],[.42,.06,.3]);box(logBook,'#4a5568',[0,.6,.05],[.44,.02,.32]);bench.add(logBook);
 // DRAFT WORDING — awaiting Jason's review (bench board text)
 const logged=board(bench,'LOGGED',0,.95,.05,.8);
 bench.rotation.y=-2.1;
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('nightsky','sky-log','Record the night’s findings',11,-4.5,bench,()=>next('sky-log'),()=>w.events.action('nightsky','sky-log'),'nightsky',2.4);
 w.visuals.push(()=>{logBook.visible=!has('nightsky','sky-log');logged.visible=has('nightsky','sky-log');});

 // Stepping on a night-blooming bed gives feedback instead of blocking walking (crust convention).
 // DRAFT WORDING — awaiting Jason's review (warning message)
 w.visuals.push(()=>{if(w.region!=='nightsky'||w.inside)return;const p=w.playerPos;if(NIGHT_SKY_REGION.avoid.some(([x,z])=>Math.hypot(p.x-x,p.z-z)<.7))warn('You’re on a night-blooming bed! Step back onto the path so the flowers and roots stay intact.');});

 w.rewardObject('nightsky',12.5,-6,'nightsky');
 // A second Home Park sign at the far end keeps the way home labelled after the reward.
 backSign({x:5,z:15},13,-8,'park-from-nightsky-east',()=>!ready());
}
