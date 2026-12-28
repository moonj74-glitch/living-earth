import {ball,box,cylinder,stick,ring,creature} from './creatures.js?v=0.14.7';
import {ACTION_IDS} from './progress.js?v=0.14.7-b478bee62b01';
import {REGIONS} from './regions.js?v=0.14.7';
const T=window.THREE;
// 0.6: the planned desert and ice map sections, each reached by a real arch in Home Park.
export const biomePlaces=[
 {id:'desert',name:'Desert Wash',number:'16',pos:[-2,0],region:'desert',title:'Shade, stone,\nand patience.',description:'A dry wash and a\nslow-growing giant.'},
 {id:'ice',name:'Sea Ice Edge',number:'17',pos:[-2,2],region:'ice',title:'A floor\nmade of ice.',description:'Measure, observe,\nand keep your distance.'}
];
export const biomeDetails={
 desert:{title:'Give a saguaro a start',description:'Watch from the trail, plant in shade, and model how rocks slow runoff.',
  actions:{'borrow-binoculars':'Binoculars borrowed. Equip them to watch wildlife from a distance.','watch-tortoise':'A desert tortoise, watched from the trail. Never pick one up: a frightened tortoise can lose water it needs to survive.','choose-plot':'This ranger-prepared plot sits in the palo verde’s shade, clear of its roots and of intact crust. Nurse plants shelter young saguaros from harsh sun and frost.','plant-saguaro':'Seedling planted in the shade.','water-saguaro':'One watering helps it settle in this model. Real seedlings need rain at the right times over many years; a saguaro may be only a few centimeters tall after ten.','runoff-before':'Without rocks, the water races straight down the tray and carries sand with it.','rock-1':'One model rock is in place across the little channel.','rock-2':'Both model rocks are in place.','runoff-after':'With the rocks, the water slows, drops some sand and soaks in. This is a small model: real rock structures are carefully designed, and no small barrier makes a flash flood safe. Stay out of washes when storms are near or upstream: a flood can arrive even under a blue sky.'},
  prompts:{'borrow-binoculars':'Borrow binoculars at the ranger station.','watch-tortoise':'Equip your binoculars and watch the tortoise from the viewing spot on the trail.','choose-plot':'Choose where a young saguaro would do best.','plant-saguaro':'Plant the seedling in the prepared plot.','water-saguaro':'Equip the watering can and give the seedling a little water.','runoff-before':'At the ranger’s demonstration tray, pour water and watch where it goes.','rock-1':'Place the first model rock in the tray.','rock-2':'Place the second model rock.','runoff-after':'Pour again and compare the runoff.'}},
 ice:{title:'Read the sea ice',description:'Compare matched ice blocks, measure at research stations, and watch a polar bear from a protected hut.',
  actions:{'borrow-drill':'Ice drill borrowed. Equip it to measure at the marked research stations.','card-white':'A thin white card is on the first block.','card-dark':'A matching thin dark card is on the second block. Same blocks, same lamp, same card material: only the color differs.','compare-melt':'The block under the dark card melted faster. Dark surfaces absorb more sunlight; bright ice and snow reflect much of it.','drill-1':'About 1.5 m of ice at this marked station, in this model.','drill-2':'Thinner here, near the open water. Two holes show the ice varies from place to place; they cannot tell anyone where it is safe to travel.','watch-bear':'From the protected viewing hut, a polar bear waits by a seal’s breathing hole across the open water. Sea ice is its hunting platform.','log-findings':'Findings recorded: a melt test, two thickness readings, one bear seen from the hut. Monitoring builds a picture over time.'},
  prompts:{'borrow-drill':'Borrow the ice drill at the research hut.','card-white':'Lay the thin white card on the first ice block.','card-dark':'Lay the thin dark card on the second ice block.','compare-melt':'Watch the two matched blocks under the lamp.','drill-1':'Equip the ice drill and measure at research station 1.','drill-2':'Measure at research station 2, nearer the open water.','watch-bear':'Equip your binoculars and watch from the viewing hut.','log-findings':'Record your findings in the field notebook on the sled.'}}
};
// Off-trail living soil crust (regions.js): tap-to-walk routes around it; stepping on it gives feedback instead of a reading gate.
const CRUST=REGIONS.desert.avoid;
export function buildBiomes(ws){
 const w=ws.w,{path,board,sign}=ws.h;
 const has=(zone,id)=>w.has(zone,id),ready=zone=>w.events.done(CHAIN[zone])&&!w.events.done(zone);
 // Each step opens only after the ones before it.
 const next=(zone,id)=>{const ids=ACTION_IDS[zone];return ready(zone)&&ids.slice(0,ids.indexOf(id)).every(x=>has(zone,x))&&!has(zone,id);};
 const busyOn=(zone,id)=>ws.busy?.zone===zone&&ws.busy.id===id;
 const progress=(zone,id)=>has(zone,id)?1:busyOn(zone,id)?1-Math.max(0,ws.busy.time)/ws.busy.total:0;
 const gate=(text,colors)=>{const g=new T.Group();for(const x of [-.8,.8])stick(g,[x,0,0],[x,2.2,0],.08,colors[0]);box(g,colors[1],[0,2.25,0],[2,.35,.16]);board(g,text,0,2.25,.12,1.9);return g;};
 const backSign=(region,to,x=-12,z=10,id='park-from-'+region,active=()=>true)=>{const g=new T.Group();stick(g,[0,0,0],[0,1.7,0],.08,'#a58d67');board(g,'← HOME PARK',0,1.75,0,2.5);ws.add('travel',id,'Return to Home Park',x,z,g,active,()=>w.switchRegion('park',to),region,2.6);};
 const post=(g,text)=>{stick(g,[0,0,0],[0,1.3,0],.06,'#9c8160');board(g,text,0,1.35,.05,1.6);return g;};
 // Each warning keeps its own 7-second cooldown, so the tortoise reminder never hides the soil-crust one.
 const warned={};const warn=text=>{if(!w.paused&&w.time>(warned[text]||0)){warned[text]=w.time+7;w.events.message(text);}};

 // Home Park arches: west of the meadow to the desert, east of the pond to the ice.
 path(w.park,[[-12,5.5],[-15,7.4],[-18,8.5]],1.2);
 ws.add('travel','desert','Follow the trail to the Desert Wash',-18,8.5,gate('DESERT WASH →',['#b88a5c','#d7a874']),()=>true,()=>w.switchRegion('desert',{x:-12,z:7}),'park',2.6);
 path(w.park,[[13,-1],[16,1],[18.5,2.5]],1.2);
 ws.add('travel','ice','Follow the flags to the Sea Ice Edge',18.5,2.5,gate('SEA ICE EDGE →',['#8ea4ae','#b9cdd6']),()=>true,()=>w.switchRegion('ice',{x:-12,z:7}),'park',2.6);

 // ---- Desert Wash ----
 const d=w.regions.desert;
 box(d,'#e2c89a',[0,-.5,0],[40,1,30]);box(d,'#c9a877',[0,-1.1,0],[39.7,.3,29.7]);
 path(d,[[-12,10],[-10,4],[-6,1],[-1,1],[3,2],[8,0],[13,-1]],1.5,'#f0dfbd');
 path(d,[[-3,-3.6],[3,-3.8],[9,-3.4],[17,-3.6]],3,'#d4b98c');sign(d,'FLASH FLOOD AREA',1,-5.6);
 for(const [x,z,s] of [[-15,-2,1],[-14,-10,1.1],[-6,-11,.9],[6,-11,1.2],[15,-11,1],[16,6,1.1],[9,10,.9],[-1,11,1],[15,6,.8]]){const c=creature('saguaro',{scale:s*1.6});c.position.set(x,0,z);d.add(c);}
 for(const [x,z,sx,sz,h] of [[-17,-14,5,3,3.2],[0,-15,7,3,4],[14,-15,6,3,3.5],[19,0,2.5,8,3]])box(d,'#c98e62',[x,h/2-.4,z],[sx,h,sz]);
 CRUST.forEach(([x,z],i)=>{ball(d,['#6d6448','#7c7052','#5d5a44'][i%3],[x,.06,z],[.6,.08,.5]);ball(d,'#4f4a39',[x+.2,.11,z-.1],[.16,.06,.14]);ball(d,'#857a59',[x-.25,.1,z+.15],[.14,.05,.12]);});
 sign(d,'DESERT WASH',-9.5,10.8);backSign('desert',{x:-15.5,z:7.6});
 const crust=new T.Group();post(crust,'LIVING SOIL CRUST');ws.add('desert','crust-sign','Read the soil crust sign',-9,5.5,crust,()=>true,()=>w.events.message('Living soil crust: dark, bumpy ground built by tiny living things. It holds the soil together, and one footstep can crush it for decades. Stay on the trail.'),'desert');
 const station=new T.Group();box(station,'#d9b98a',[0,1.15,0],[3,2.3,2.4]);box(station,'#9a6f4c',[0,2.4,0],[3.4,.2,2.8]);box(station,'#8d6c4c',[0,.85,1.22],[.8,1.7,.08]);board(station,'RANGER STATION',0,1.95,1.25,2.4);station.position.set(-5,0,9);d.add(station);
 const bino=new T.Group();box(bino,'#c9a87c',[0,.45,0],[.8,.9,.6]);const binoMesh=ws.held.binoculars.clone();binoMesh.position.set(0,1.05,0);bino.add(binoMesh);w.visuals.push(()=>binoMesh.visible=!w.events.state().tools.includes('binoculars'));
 ws.add('desert','borrow-binoculars','Borrow the binoculars',-5,7,bino,()=>next('desert','borrow-binoculars'),()=>w.events.borrowTool('binoculars'),'desert');
 const view=new T.Group();post(view,'VIEWING SPOT');ring(view,'#b58d5e',.7,.04,.06);
 ws.add('desert','watch-tortoise','Watch the tortoise through binoculars',-2.5,1.6,view,()=>next('desert','watch-tortoise'),()=>ws.step('desert','watch-tortoise','binoculars',2.4),'desert',2.4);
 const tortoise=creature('tortoise',{scale:.9});d.add(tortoise);
 w.visuals.push(()=>{const t=w.time*.08;tortoise.position.set(-11+Math.sin(t)*2.2,0,-7+Math.cos(t*.7)*1.2);tortoise.rotation.y=Math.atan2(-Math.cos(t)*2.2,Math.sin(t*.7)*.84);if(w.region!=='desert'||w.inside)return;const p=w.playerPos;if(Math.hypot(p.x-tortoise.position.x,p.z-tortoise.position.z)<3)warn('Give the tortoise space. Watching from the trail keeps it calm.');if(CRUST.some(([x,z])=>Math.hypot(p.x-x,p.z-z)<.7))warn('You’re on living soil crust! Step back onto the trail so it can keep holding the soil.');});
 // Palo verde nurse tree with a ranger-prepared plot in its shade.
 const nurse=new T.Group();stick(nurse,[0,0,0],[0,1.4,0],.12,'#9bb26a');for(const [x,z] of [[-.7,.2],[.6,-.3],[.1,.6]])stick(nurse,[0,1.2,0],[x,2,z],.06,'#9bb26a');for(const [x,y,z,s] of [[0,2.2,0,1.3],[-.8,2,.3,.9],[.8,2.05,-.2,1],[.2,2.4,.6,.8]])ball(nurse,'#b9c97c',[x,y,z],[s,s*.45,s]);nurse.position.set(2,0,5.2);d.add(nurse);cylinder(d,'#cdb184',[2.2,.02,4.2],[1.5,.03,1.3]);
 const plot=new T.Group();cylinder(plot,'#9a7b55',[0,.05,0],[.55,.1,.55]);const flag=new T.Group();stick(flag,[.45,0,0],[.45,.7,0],.02,'#8a7356');box(flag,'#e0795a',[.55,.64,0],[.2,.12,.02]);plot.add(flag);const sprout=creature('saguaro-seedling');plot.add(sprout);
 ws.add('desert','choose-plot','Choose the prepared plot in the shade',2.3,3.8,plot,()=>next('desert','choose-plot'),()=>w.events.action('desert','choose-plot'),'desert');
 ws.add('desert','plant-saguaro','Plant the saguaro seedling',2.3,3.8,null,()=>next('desert','plant-saguaro'),()=>w.events.action('desert','plant-saguaro'),'desert');
 ws.add('desert','water-saguaro','Water the saguaro seedling',2.3,3.8,null,()=>next('desert','water-saguaro'),()=>ws.step('desert','water-saguaro','wateringcan'),'desert');
 w.visuals.push(()=>{flag.visible=!has('desert','choose-plot');sprout.visible=has('desert','plant-saguaro');});
 // The sunny spot is a real choice with comparative feedback, not a step.
 const sunny=new T.Group();ring(sunny,'#e8c27a',.6,.035,.06);ws.add('desert','sunny','Try the open, sunny spot',3.6,1.2,sunny,()=>next('desert','choose-plot'),()=>w.events.message('Out here in full sun, a tiny saguaro would bake in summer and have no cover from frost. Compare it with the prepared plot in the palo verde’s shade.'),'desert');
 // A contained ranger demonstration tray: runoff before and after two model rocks.
 const tray=new T.Group();for(const [x,z] of [[-1.1,-.5],[1.1,-.5],[-1.1,.5],[1.1,.5]])box(tray,'#8d6c4c',[x,.35,z],[.12,.7,.12]);box(tray,'#a9835a',[0,.74,0],[2.6,.12,1.3]);box(tray,'#dcc293',[0,.82,0],[2.4,.06,1.1]);const channel=box(tray,'#c8a978',[0,.86,0],[2.3,.02,.35]);
 const rocks=[-.3,.35].map(x=>ball(tray,'#8f7458',[x,.92,0],[.16,.1,.2]));const wet=box(tray,'#a98f68',[-.6,.88,0],[1,.01,.5]);const drops=[];for(let i=0;i<9;i++)drops.push(ball(tray,'#8fb7c0',[0,.92,0],[.06,.03,.06]));
 const trayStep=(id,label,act)=>ws.add('desert',id,label,6.5,0,id==='runoff-before'?tray:null,()=>next('desert',id),act,'desert',2.3);
 trayStep('runoff-before','Pour water on the demonstration tray',()=>ws.step('desert','runoff-before',null,2.5));
 trayStep('rock-1','Place model rock 1 in the tray',()=>w.events.action('desert','rock-1'));
 trayStep('rock-2','Place model rock 2 in the tray',()=>w.events.action('desert','rock-2'));
 trayStep('runoff-after','Pour again and compare the runoff',()=>ws.step('desert','runoff-after',null,2.5));
 w.visuals.push(()=>{rocks.forEach((r,i)=>r.visible=has('desert','rock-'+(i+1)));wet.visible=has('desert','runoff-after');channel.visible=!has('desert','runoff-after');const pouring=busyOn('desert','runoff-before')||busyOn('desert','runoff-after'),slow=has('desert','rock-2');drops.forEach((p,i)=>{p.visible=pouring;const t=(w.time*(slow?.35:1.4)+i*.11)%1;p.position.set(slow?1.1-t*1.1:1.1-t*2.3,.92,((i%3)-1)*.08);});});
 w.rewardObject('desert',8,2.2,'desert');backSign('desert',{x:-15.5,z:7.6},9.5,-1.5,'park-from-desert-east',()=>!ready('desert'));

 // ---- Sea Ice Edge ----
 const g=w.regions.ice;
 box(g,'#aebfc8',[0,-.5,0],[40,1,30]);box(g,'#b9cdd5',[0,-1.1,0],[39.7,.3,29.7]);
 // Open water crosses the whole map, so there is no walking route to the bear or the seal hole.
 box(g,'#4f7f8f',[0,.02,-9.5],[40,.06,4]).receiveShadow=true;
 path(g,[[-12,10],[-10,5],[-5,4],[0,1],[2,-2],[.5,-4]],1.3,'#e8eff2');for(let i=0;i<8;i++){const x=-11+i*2,z=8-i*1.1;stick(g,[x,0,z],[x,1,z],.03,'#7d6e5c');box(g,'#e0795a',[x+.15,.9,z],[.3,.18,.02]);}
 for(const [x,z,s] of [[-15,-5,1.4],[-8,-13,1],[4,-13.5,1.7],[16,-13,1.2],[16,8,1.5],[6,10,1.1],[-16,3,1],[14,4,.9]])ball(g,'#dfe9ed',[x,.2,z],[s*1.6,s*.6,s*1.1]);
 for(const [x,z,r] of [[4,8,.4],[11,6,-.3],[-10,-5,.2]])box(g,'#bcd2da',[x,.35,z],[3.5,.7,.9]).rotation.y=r;
 sign(g,'SEA ICE EDGE',-9.5,10.8);backSign('ice',{x:16.5,z:1.4});
 const hut=new T.Group();box(hut,'#c96f50',[0,1.1,0],[3,2.2,2.4]);box(hut,'#e9eef0',[0,2.32,0],[3.3,.25,2.7]);box(hut,'#8a5a43',[0,.85,1.22],[.8,1.7,.08]);board(hut,'RESEARCH HUT',0,1.85,1.25,2.4);hut.position.set(-6,0,8.6);g.add(hut);
 const rack=new T.Group();box(rack,'#b8c4c8',[0,.45,0],[.8,.9,.6]);const drillMesh=ws.held.icedrill.clone();drillMesh.position.set(0,1.3,0);rack.add(drillMesh);w.visuals.push(()=>drillMesh.visible=!w.events.state().tools.includes('icedrill'));
 ws.add('ice','borrow-drill','Borrow the ice drill',-6,6.6,rack,()=>next('ice','borrow-drill'),()=>w.events.borrowTool('icedrill'),'ice');
 const blocks=[];for(const [i,x,id,color,name] of [[0,-2.2,'card-white','#f6f4ec','Lay the thin white card'],[1,.4,'card-dark','#3f4446','Lay the thin dark card']]){const b=new T.Group();const ice=box(b,'#cfe6ee',[0,.45,0],[1,.9,1]);const card=box(b,color,[0,.91,0],[1,.02,1]);b.userData={ice,card};blocks.push(b);ws.add('ice',id,name+' on ice block '+(i+1),x,3,b,()=>next('ice',id),()=>w.events.action('ice',id),'ice');}
 const lamp=new T.Group();stick(lamp,[0,0,0],[0,1.2,0],.04,'#8f9aa0');ball(lamp,'#f3d36b',[0,1.3,0],[.2,.2,.2]);ws.add('ice','compare-melt','Watch the matched ice blocks melt',-.9,4.8,lamp,()=>next('ice','compare-melt'),()=>ws.step('ice','compare-melt',null,3),'ice',2.4);
 w.visuals.push(()=>{const m=progress('ice','compare-melt');blocks.forEach((b,i)=>{b.userData.card.visible=has('ice',i?'card-dark':'card-white');const h=1-m*(i?.6:.15);b.userData.ice.scale.y=.9*h;b.userData.ice.position.y=.45*h;b.userData.card.position.y=.9*h+.01;});});
 for(const [i,x,z] of [[1,4,1.5],[2,5.2,-4.2]]){const s=new T.Group();ring(s,'#d2795c',.55,.035,.04);stick(s,[.6,0,0],[.6,.8,0],.025,'#7d6e5c');box(s,'#e0795a',[.72,.72,0],[.22,.14,.02]);const holeMesh=cylinder(s,'#3d6676',[0,.03,0],[.12,.02,.12]);ws.add('ice','drill-'+i,'Drill at research station '+i,x,z,s,()=>next('ice','drill-'+i),()=>ws.step('ice','drill-'+i,'icedrill',1.6),'ice');w.visuals.push(()=>holeMesh.visible=has('ice','drill-'+i));}
 // A protected viewing hut faces the water; the bear stays on the far ice.
 const blind=new T.Group();for(const [x,z] of [[-1.1,-.8],[1.1,-.8],[-1.1,.8],[1.1,.8]])stick(blind,[x,0,z],[x,2,z],.06,'#8a5a43');box(blind,'#c96f50',[0,2.05,0],[2.6,.14,2]);box(blind,'#c96f50',[0,.5,-.85],[2.3,1,.1]);for(const x of [-1.15,1.15])box(blind,'#c96f50',[x,.9,0],[.1,1.8,1.6]);board(blind,'VIEWING HUT',0,1.75,.82,1.8);
 ws.add('ice','watch-bear','Watch the polar bear from the viewing hut',.5,-4.4,blind,()=>next('ice','watch-bear'),()=>ws.step('ice','watch-bear','binoculars',2.4),'ice',2.4);
 cylinder(g,'#45707f',[9.3,.03,-12.6],[.35,.02,.35]);const bear=creature('polarbear',{scale:1.1});bear.position.set(11,0,-12.7);bear.rotation.y=-1.3;g.add(bear);w.animals.push(bear);const seal=creature('seal',{scale:.7});seal.position.set(9.3,0,-12.6);g.add(seal);
 w.visuals.push(()=>{seal.visible=Math.sin(w.time*.5)>.4;bear.rotation.y=-1.3+Math.sin(w.time*.3)*.15;});
 const logBook=new T.Group();box(logBook,'#d7dfe2',[0,.25,0],[1.1,.2,.6]);box(logBook,'#f6f1df',[0,.38,0],[.5,.04,.36]);ws.add('ice','log-findings','Record findings in the field notebook',-2,-1,logBook,()=>next('ice','log-findings'),()=>w.events.action('ice','log-findings'),'ice');
 w.rewardObject('ice',-3.5,1,'ice');backSign('ice',{x:16.5,z:1.4},-6,-1.5,'park-from-ice-east',()=>!ready('ice'));
}
const CHAIN={desert:'wetland',ice:'desert'};
