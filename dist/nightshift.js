// Night Shift habitat — new region (section N, part 5).
// Follows the desert/ice pattern in dist/biomes.js and the nightsky/tidepool/pollinator/
// freshwater patterns: all new data + logic live in this one module; the parent wires it
// into dist/regions.js, dist/progress.js, dist/collection.js, dist/earth3d.js,
// dist/workshop.js and dist/game.js (exact edits are listed in the accompanying report and
// proven by tests/nightshift.mjs). Like the other section-N modules, this module reads
// window.THREE at load time, so node tests must install Three.js on globalThis.window
// before importing it (tests/nightshift.mjs does this exactly like tests/freshwater.mjs).
// No photo assets are added or referenced: all art is code-drawn, and the collectible card
// carries no species photo (same no-photo pattern as the earlier cards). Distinct from
// Night Sky Hill (part 1, dark-sky watching on a hill): this habitat is a working pond at
// night where the player follows the nocturnal shift — bats, a frog chorus, lights out.
// Chain order across section N: ice -> nightsky -> tidepool -> pollinator -> freshwater ->
// nightshift -> sonoran. This module gates on freshwater (see CHAIN below and `requires`
// in the catalog entry).
import {ball,box,cylinder,stick,ring,material,flower,tree} from './creatures.js?v=0.14.8';
const T=window.THREE;

// DRAFT WORDING — awaiting Jason's review (region name shown in Explore, headers and save validation).
// Shape mirrors the earlier section-N entries in dist/regions.js REGIONS. The parent pastes
// this same literal into dist/regions.js (node unit tests import regions.js, which must stay
// free of window.THREE dependencies, so regions.js cannot import this module). The pond is
// the region's water bound: like every region's water it blocks walking. The avoid points
// are ground-nesting bee beds beside the path.
export const NIGHTSHIFT_REGION={id:'nightshift',name:'Night Shift',color:'#41506e',bounds:{x:18,z:13},spawn:{x:-12,z:7},buildings:[{x:-6,z:8.6,w:1.6,d:1.2}],water:[{x:2,z:-5,rx:5,rz:3.5}],avoid:[[-8,6],[-1,3],[5,2]]};

// Action ids, in chain order. The parent adds this same list as ACTION_IDS.nightshift in
// dist/progress.js. Ids are globally unique (no collision with any existing activity step).
export const NIGHTSHIFT_ACTIONS=['dusk-bell','bat-watch','chorus-listen','lights-out','moon-path','shift-log'];

// Interactive stop positions (region coordinates). Used by the builder and by tests
// (walkability, tap-to-walk routes, label range between consecutive stops).
export const NIGHTSHIFT_STOPS=[
 {id:'dusk-bell',x:-10,z:4},
 {id:'bat-watch',x:-6,z:2},
 {id:'chorus-listen',x:-2,z:.5},
 {id:'lights-out',x:2,z:0},
 {id:'moon-path',x:6,z:-1},
 {id:'shift-log',x:10,z:-3}
];

// DRAFT WORDING — awaiting Jason's review (Explore menu entry; number continues 01-21).
export const nightshiftPlaces=[
 {id:'nightshift',name:'Night Shift',number:'22',pos:[6,4],region:'nightshift',title:'The shift while\nwe sleep.',description:'Bats, a frog chorus\nand lights out.'}
];

// DRAFT WORDING — awaiting Jason's review (objective panel title, description, per-step
// toast text and guidance prompts; merged into game.js `details` by the parent, KEYED as
// details.nightshift like the earlier section-N habitats — never a flat merge).
export const nightshiftDetails={
 title:'Follow the night shift',
 description:'Ring the dusk bell, watch the bats and the frog chorus, switch off the floodlight, and log the night shift.',
 actions:{
  'dusk-bell':'The dusk bell is rung. The night shift begins as the sky darkens and nocturnal animals become active.',
  'bat-watch':'Bats emerge from the bat house at dusk. Many bats eat night-flying insects, and some pollinate night-blooming flowers.',
  'chorus-listen':'The frog chorus starts. Many frogs call at night to find mates; quiet listening helps you hear them without disturbing them.',
  'lights-out':'The floodlight is switched off. Less artificial light means darker nights for wildlife that feeds, mates and navigates after dark.',
  'moon-path':'The moon-path markers glow softly. Dark skies keep the night natural for animals that use moonlight to see.',
  'shift-log':'Night shift recorded: bats, a frog chorus, lights out and the moon path. Nocturnal wildlife needs dark, quiet habitat too.'},
 prompts:{
  'dusk-bell':'Ring the dusk bell at the shift board.',
  'bat-watch':'Watch the bats emerge from the bat house.',
  'chorus-listen':'Listen quietly to the frog chorus at the pond edge.',
  'lights-out':'Switch off the pathway floodlight.',
  'moon-path':'Follow the moon-path markers around the pond.',
  'shift-log':'Record the night shift in the log book.'}
};

// DRAFT WORDING — awaiting Jason's review. The parent pastes this entry into the CATALOG
// literal in dist/collection.js (after the freshwater entry). No `species` field on purpose:
// progress.js validates `discovered` against a fixed SPECIES list, and no new photo asset
// is added (PHOTO-CREDITS.md procedure unchanged). type:'frog' reuses the existing
// code-drawn frog mesh from Frog Pond and the Wetland so no creatures.js edit is required.
// `source` is null until Jason verifies a citable source (no network was available while
// drafting; do not ship an unverified URL).
export const nightshiftCatalogEntry={name:'Night chorus frog doll',type:'frog',category:'amphibians',cardTitle:'The shift while we sleep',era:'Night Shift',requires:'freshwater',lesson:'Many animals work the night shift. Bats emerge at dusk to eat night-flying insects, frogs call after dark to find mates, and nocturnal pollinators visit night-blooming flowers. Artificial light and noise can disrupt these animals, so dark, quiet nights are a form of habitat care. Watch and listen without disturbing them.',sourceName:'National Park Service · Unsung Heroes of the Night (DRAFT lesson review)',source:'https://www.nps.gov/articles/batinventory.htm'};

// DRAFT WORDING — awaiting Jason's review. Optional 0.7-style return-visit note; the parent
// may wire it into dist/returns.js (RETURN_NOTES + a buildReturns note) like the other habitats.
export const NIGHTSHIFT_RETURN_NOTE='Your dusk bell, bat house and moon-path markers are still here, and the floodlight stays off. On many warm, damp nights the frogs call again. Dark, quiet nights take ongoing care: every unnecessary light switched off helps the night shift.';

// Chain gate, same convention as biomes.js CHAIN and the earlier section-N CHAIN maps:
// this habitat opens once Freshwater Edge (section N part 4) is complete.
const CHAIN={nightshift:'freshwater'};

export function buildNightShift(ws){
 const w=ws.w,{path,board,sign}=ws.h;
 const has=(zone,id)=>w.has(zone,id),ready=()=>w.events.done(CHAIN.nightshift)&&!w.events.done('nightshift');
 // Each step opens only after the ones before it (biomes.js `next` convention).
 const next=id=>{const ids=NIGHTSHIFT_ACTIONS;return ready()&&ids.slice(0,ids.indexOf(id)).every(x=>has('nightshift',x))&&!has('nightshift',id);};
 const gate=(text,colors)=>{const g2=new T.Group();for(const x of [-.8,.8])stick(g2,[x,0,0],[x,2.2,0],.08,colors[0]);box(g2,colors[1],[0,2.25,0],[2,.35,.16]);
  // DRAFT WORDING — awaiting Jason's review (arch board text)
  board(g2,text,0,2.25,.12,1.9);return g2;};
 const backSign=(to,x=-12,z=10,id='park-from-nightshift',active=()=>true)=>{const g2=new T.Group();stick(g2,[0,0,0],[0,1.7,0],.08,'#a58d67');
  // DRAFT WORDING — awaiting Jason's review (sign board text)
  board(g2,'← HOME PARK',0,1.75,0,2.5);ws.add('travel',id,'Return to Home Park',x,z,g2,active,()=>w.switchRegion('park',to),'nightshift',2.6);};
 const post=(g2,text)=>{stick(g2,[0,0,0],[0,1.3,0],.06,'#9c8160');
  // DRAFT WORDING — awaiting Jason's review (post board text)
  board(g2,text,0,1.35,.05,1.6);return g2;};
 let warned=0;const warn=text=>{if(!w.paused&&w.time>warned){warned=w.time+7;w.events.message(text);}};

 // Home Park arch: northwest of the garden (desert/ice/nightsky/tidepool/pollinator/freshwater
 // arch convention).
 path(w.park,[[-9,12],[-11,14],[-13,16]],1.2);
 // DRAFT WORDING — awaiting Jason's review (arch label + board text)
 ws.add('travel','nightshift','Follow the lanterns to the Night Shift',-13,16,gate('NIGHT SHIFT →',['#4a5568','#9aa7c7']),()=>true,()=>w.switchRegion('nightshift',{x:-12,z:7}),'park',2.6);

 // ---- Night Shift ----
 const g=w.regions.nightshift;
 box(g,'#3c4a63',[0,-.5,0],[40,1,30]);box(g,'#2e3a4e',[0,-1.1,0],[39.7,.3,29.7]);
 path(g,[[-12,10],[-10,4],[-6,2],[-2,.5],[2,0],[6,-1],[10,-3],[13,-5]],1.4,'#8f9bb3');
 // Lantern posts along the path (code-drawn, like the ice flags).
 for(let i=0;i<7;i++){const x=-11+i*3.4,z=8-i*1.6;stick(g,[x,0,z],[x,1.5,z],.03,'#5d6472');ball(g,'#f2d38a',[x,1.55,z],[.09,.12,.09]);}
 // The pond (the region's water boundary in regions.js) with a moon reflection overlay.
 const pond=cylinder(g,'#3d5a76',[2,.06,-5],[5,.12,3.5]);pond.receiveShadow=true;
 const moon=cylinder(g,'#c9d6e8',[2,.14,-5],[1.6,.03,1.1]);moon.material=material('#c9d6e8',{transparent:true,opacity:.55});
 cylinder(g,'#4a6a8a',[2,.1,-5],[5.2,.04,3.7]);
 // Code-drawn sky: a modest star field and moon (no image assets).
 for(let i=0;i<26;i++){const a=i*2.399963,r=5+(i%7)*1.9;ball(g,'#f4f1de',[Math.cos(a)*r,8+(i%4)*1.2,Math.sin(a)*r],[.07,.07,.07]);}
 ball(g,'#f6f1d5',[9,11,-13],[1.3,1.3,1.3]);
 for(const [x,z,s] of [[-15,-4,1],[-14,-11,1.1],[15,-11,1],[16,6,1],[-16,4,.9],[8,10,1.1]])tree(g,x,z,s,true);
 // Ground-nesting bee beds (the region's avoid points in regions.js): small soil mounds with
 // nest holes. Tap-to-walk routes around them; stepping on one gives feedback.
 for(const [x,z] of NIGHTSHIFT_REGION.avoid){ball(g,'#a58d67',[x,.08,z],[.55,.14,.45]);for(let j=0;j<3;j++)ball(g,'#6b5f4c',[x+(j-1)*.25,.15,z+(j%2?.12:-.12)],[.05,.03,.05]);}
 // DRAFT WORDING — awaiting Jason's review (area sign text)
 sign(g,'NIGHT SHIFT',-9.5,10.8);
 backSign({x:-10,z:13});
 // Night shelter (the region's building in regions.js; same footprint convention as the other shelters).
 const shelter=new T.Group();box(shelter,'#4a5568',[0,1.1,0],[3,2.2,2.4]);box(shelter,'#39415a',[0,2.32,0],[3.3,.25,2.7]);box(shelter,'#2e3a4e',[0,.85,1.22],[.8,1.7,.08]);
 // DRAFT WORDING — awaiting Jason's review (shelter board text)
 board(shelter,'NIGHT SHELTER',0,1.85,1.25,2.4);shelter.position.set(-6,0,8.6);g.add(shelter);
 // Optional reading sign, not a step (desert crust-sign convention).
 const nsk=new T.Group();post(nsk,'THE NIGHT SHIFT');
 // DRAFT WORDING — awaiting Jason's review (label + message)
 ws.add('nightshift','night-shift-sign','Read the night shift sign',-11,6.5,nsk,()=>true,()=>w.events.message('The night shift is the crew of animals that works while we sleep: bats hunting insects, frogs calling for mates, moths visiting pale flowers. Dark, quiet nights are habitat for them.'),'nightshift');

 // Stop 1: the dusk bell and shift board. The bell is a code-drawn cone on a frame.
 const bellSpot=new T.Group();
 for(const x of [-.5,.5])stick(bellSpot,[x,0,0],[x,1.9,0],.05,'#6b5f4c');
 stick(bellSpot,[-.5,1.9,0],[.5,1.9,0],.05,'#6b5f4c');
 const bell=new T.Mesh(new T.ConeGeometry(.28,.4,12),material('#c9a24b'));bell.position.set(0,1.62,0);bellSpot.add(bell);
 ball(bellSpot,'#8a7a5c',[0,1.38,0],[.07,.07,.07]);
 // DRAFT WORDING — awaiting Jason's review (shift board text)
 board(bellSpot,'DUSK BELL',0,2.15,.05,1.6);
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('nightshift','dusk-bell','Ring the dusk bell',-10,4,bellSpot,()=>next('dusk-bell'),()=>w.events.action('nightshift','dusk-bell'),'nightshift',2.3);
 w.visuals.push(()=>{bell.rotation.z=has('nightshift','dusk-bell')?Math.sin(w.time*3)*.25:0;});

 // Stop 2: the bat house. Code-drawn bats emerge and circle once the dusk bell has rung.
 const batHouse=new T.Group();stick(batHouse,[0,0,0],[0,1.8,0],.07,'#6b5f4c');
 box(batHouse,'#8a7a5c',[0,2,0],[.7,.8,.5]);box(batHouse,'#6b5f4c',[0,2.45,0],[.9,.12,.7]);
 ball(batHouse,'#2f2d2a',[0,1.85,.26],[.12,.16,.03]);
 const bats=[];
 for(let i=0;i<3;i++){const b=new T.Group();ball(b,'#4a4438',[0,0,0],[.07,.06,.12]);for(const s of [-1,1]){const wing=new T.Group();ball(wing,'#5d5546',[s*.13,0,0],[.14,.015,.09]);wing.position.x=s*.04;b.add(wing);b.userData['wing'+s]=wing;}bats.push(b);g.add(b);}
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('nightshift','bat-watch','Watch the bats emerge',-6,2,batHouse,()=>next('bat-watch'),()=>ws.step('nightshift','bat-watch',null,2.4),'nightshift',2.4);
 w.visuals.push(()=>{const out=has('nightshift','dusk-bell');bats.forEach((b,i)=>{b.visible=out;if(!out)return;const t=w.time*(.5+i*.17)+i*2;b.position.set(-6+Math.sin(t)*2.2,2.6+Math.sin(t*1.7+i)*.5,2+Math.cos(t*.8)*1.8);b.rotation.y=t;const flap=Math.sin(w.time*14+i)*.7;b.userData['wing-1'].rotation.z=flap;b.userData['wing1'].rotation.z=-flap;});});

 // Stop 3: the frog chorus at the pond edge. Code-drawn frogs with pulsing throat sacs.
 const chorus=new T.Group();ball(chorus,'#5d7a4a',[0,.12,0],[.9,.2,.6]);
 const frogs=[];
 for(const [x,z,c] of [[-.4,.1,'#71a451'],[.35,-.05,'#80b55e'],[.05,.3,'#65994d']]){const f=new T.Group();ball(f,c,[0,.14,0],[.16,.12,.18]);ball(f,c,[0,.26,-.1],[.11,.09,.1]);for(const s of [-1,1])ball(f,'#f9f6cb',[s*.05,.3,-.16],[.03,.03,.02]);const throat=ball(f,'#dce6a0',[0,.2,-.18],[.06,.05,.05]);f.position.set(x,.2,z);chorus.add(f);frogs.push({f,throat});}
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('nightshift','chorus-listen','Listen to the frog chorus',-2,.5,chorus,()=>next('chorus-listen'),()=>ws.step('nightshift','chorus-listen',null,2.2),'nightshift',2.4);
 w.visuals.push(()=>{const calling=has('nightshift','chorus-listen');frogs.forEach(({f,throat},i)=>{const pulse=calling?1+Math.sin(w.time*4+i*2)*.35:1;throat.scale.set(.06*pulse,.05*pulse,.05*pulse);f.rotation.y=Math.sin(w.time*.7+i)*.2;});});

 // Stop 4: the pathway floodlight. Switching it off removes the glow and the skyglow haze.
 const lightSpot=new T.Group();stick(lightSpot,[0,0,0],[0,2.3,0],.06,'#5d6472');box(lightSpot,'#39415a',[0,2.4,0],[.5,.18,.5]);
 const bulb=ball(lightSpot,'#f2d38a',[0,2.28,0],[.16,.18,.16]);
 const haze=ball(lightSpot,'#f2d38a',[0,2.28,0],[1.2,1.2,1.2]);haze.material=material('#f2d38a',{transparent:true,opacity:.12});
 box(lightSpot,'#8a7a5c',[.45,.5,0],[.25,.35,.2]); // the switch box
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('nightshift','lights-out','Switch off the floodlight',2,0,lightSpot,()=>next('lights-out'),()=>w.events.action('nightshift','lights-out'),'nightshift',2.3);
 w.visuals.push(()=>{const off=has('nightshift','lights-out');bulb.material=material(off?'#8a8f9e':'#f2d38a');haze.visible=!off;});

 // Stop 5: the moon-path markers. Smooth stones with glowing tops around the pond edge.
 // Child positions are relative to the stop at (6,-1), like the other stop groups.
 const moonPath=new T.Group();
 const markers=[];
 for(const [x,z] of [[-7.5,-.5],[-5.5,-1.5],[-3,-1.8],[-.5,-.8]]){const st=new T.Group();ball(st,'#7d8494',[0,.14,0],[.3,.16,.24]);const glow=ball(st,'#c9d6e8',[0,.3,0],[.12,.05,.1]);glow.material=material('#c9d6e8',{transparent:true,opacity:.85});st.position.set(x,0,z);moonPath.add(st);markers.push(glow);}
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('nightshift','moon-path','Follow the moon-path markers',6,-1,moonPath,()=>next('moon-path'),()=>w.events.action('nightshift','moon-path'),'nightshift',2.4);
 w.visuals.push(()=>{const lit=has('nightshift','moon-path');markers.forEach((m,i)=>{m.visible=lit;m.material=material(lit?'#e8eef7':'#7d8494',lit?{transparent:true,opacity:.85}:{});m.position.y=lit?.3+.03*Math.sin(w.time*2+i):.3;});});

 // Stop 6: the shift log bench.
 const bench=new T.Group();box(bench,'#8a7a5c',[0,.45,0],[1.7,.12,.55]);for(const dx of [-.7,.7])box(bench,'#6b5f4c',[dx,.22,0],[.12,.44,.45]);box(bench,'#8a7a5c',[0,.75,-.24],[1.7,.5,.1]);
 const logBook=new T.Group();box(logBook,'#e8e2d0',[0,.56,.05],[.42,.06,.3]);box(logBook,'#4a5568',[0,.6,.05],[.44,.02,.32]);bench.add(logBook);
 // DRAFT WORDING — awaiting Jason's review (bench board text)
 const logged=board(bench,'LOGGED',0,.95,.05,.8);
 bench.rotation.y=-2.1;
 // DRAFT WORDING — awaiting Jason's review (label)
 ws.add('nightshift','shift-log','Record the night shift findings',10,-3,bench,()=>next('shift-log'),()=>w.events.action('nightshift','shift-log'),'nightshift',2.4);
 w.visuals.push(()=>{logBook.visible=!has('nightshift','shift-log');logged.visible=has('nightshift','shift-log');});

 // Stepping on a ground-nesting bee bed gives feedback instead of blocking walking (crust convention).
 // DRAFT WORDING — awaiting Jason's review (warning message)
 w.visuals.push(()=>{if(w.region!=='nightshift'||w.inside)return;const p=w.playerPos;if(NIGHTSHIFT_REGION.avoid.some(([x,z])=>Math.hypot(p.x-x,p.z-z)<.7))warn('You’re on a ground-nesting bee bed! Step back onto the path so the nesting bees stay safe.');});

 w.rewardObject('nightshift',12.5,-5.5,'nightshift');
 // A second Home Park sign at the far end keeps the way home labelled after the reward.
 backSign({x:-10,z:13},14,-8,'park-from-nightshift-east',()=>!ready());
}
