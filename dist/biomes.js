import {ball,box,cylinder,stick,ring,creature} from './creatures.js?v=0.6';
import {ACTION_IDS} from './progress.js?v=0.6';
const T=window.THREE;
// 0.6: the planned desert and ice map sections, each reached by a real arch in Home Park.
export const biomePlaces=[
 {id:'desert',name:'Desert Wash',number:'16',pos:[-2,0],region:'desert',title:'Shade, stone,\nand patience.',description:'A dry wash and a\nslow-growing giant.'},
 {id:'ice',name:'Sea Ice Edge',number:'17',pos:[-2,2],region:'ice',title:'A floor\nmade of ice.',description:'Measure, observe,\nand keep your distance.'}
];
export const biomeDetails={
 desert:{title:'Give a saguaro a start',description:'Stay on the trail, watch from afar, plant in shade, and slow the wash.',
  actions:{'crust-sign':'That dark, bumpy ground is living soil crust. One footstep can crush it for decades, so stay on the trail.','borrow-binoculars':'Binoculars borrowed. Equip them to watch wildlife from a distance.','watch-tortoise':'A desert tortoise, watched from afar. Never pick one up: a frightened tortoise can lose water it needs to survive.','dig-nurse':'A marked spot is ready in the palo verde’s shade. Nurse plants shelter young saguaros from harsh sun and frost.','plant-saguaro':'Seedling planted. A saguaro may be only a few centimeters tall after ten years.','water-saguaro':'A little water helps it settle. In this model, the nurse tree’s shade does much of the work.','rock-1':'One rock placed across the wash at its marked spot.','rock-2':'Both rocks are placed. Carefully designed rock structures can slow runoff and hold soil and moisture.','storm-model':'In the model, water slows behind the rocks and soaks in. Real washes can flood suddenly: stay out of them in storms.'},
  prompts:{'crust-sign':'Read the trail sign near the entrance.','borrow-binoculars':'Borrow binoculars at the ranger station.','watch-tortoise':'Equip your binoculars and watch the tortoise from the viewing spot.','dig-nurse':'Equip your shovel. Choose where a young saguaro would do best.','plant-saguaro':'Plant the saguaro seedling in the shady spot.','water-saguaro':'Equip the watering can and give the seedling a little water.','rock-1':'Place a rock at the first marked spot across the wash.','rock-2':'Place a rock at the second marked spot.','storm-model':'Run the storm model at the wash table.'}},
 ice:{title:'Read the sea ice',description:'Test melting, measure the ice, and watch a polar bear from afar.',
  actions:{'borrow-drill':'Ice drill borrowed. Equip it to measure the ice at the marked spots.','cover-white':'A white cover is on the first ice block.','cover-dark':'A dark cover is on the second ice block. Now watch them in the sun.','compare-melt':'The block under the dark cover melted faster. Dark surfaces absorb more sunlight; bright ice and snow reflect much of it.','drill-1':'About 1.5 m of ice at this model spot. One hole measures only one place.','drill-2':'Thinner ice near the open water. Field teams check the ice before they travel on it.','watch-bear':'A polar bear waits by a seal’s breathing hole. Sea ice is its hunting platform, and you watched from a safe distance.','log-findings':'Findings recorded: a melt test, two thickness readings, one bear seen from afar. Monitoring builds a picture over time.'},
  prompts:{'borrow-drill':'Borrow the ice drill at the research hut.','cover-white':'Lay the white cover on the first ice block.','cover-dark':'Lay the dark cover on the second ice block.','compare-melt':'Watch the two ice blocks in the sun.','drill-1':'Equip the ice drill and measure at the first marked spot.','drill-2':'Measure at the second marked spot, near the open water.','watch-bear':'Equip your binoculars and watch from the viewing spot.','log-findings':'Record your findings in the field notebook on the sled.'}}
};
export function buildBiomes(ws){
 const w=ws.w,{path,board,sign}=ws.h;
 const has=(zone,id)=>w.has(zone,id),ready=zone=>w.events.done(CHAIN[zone])&&!w.events.done(zone);
 // Each step opens only after the ones before it.
 const next=(zone,id)=>{const ids=ACTION_IDS[zone];return ready(zone)&&ids.slice(0,ids.indexOf(id)).every(x=>has(zone,x))&&!has(zone,id);};
 const progress=(zone,id)=>has(zone,id)?1:ws.busy?.zone===zone&&ws.busy.id===id?1-Math.max(0,ws.busy.time)/ws.busy.total:0;
 const gate=(text,colors)=>{const g=new T.Group();for(const x of [-.8,.8])stick(g,[x,0,0],[x,2.2,0],.08,colors[0]);box(g,colors[1],[0,2.25,0],[2,.35,.16]);board(g,text,0,2.25,.12,1.9);return g;};
 const backSign=(region,to)=>{const g=new T.Group();stick(g,[0,0,0],[0,1.7,0],.08,'#a58d67');board(g,'← HOME PARK',0,1.75,0,2.5);ws.add('travel','park-from-'+region,'Return to Home Park',-12,10,g,()=>true,()=>w.switchRegion('park',to),region,2.6);};
 const post=(g,text)=>{stick(g,[0,0,0],[0,1.3,0],.06,'#9c8160');board(g,text,0,1.35,.05,1.6);return g;};

 // Home Park arches: west of the meadow to the desert, east of the pond to the ice.
 path(w.park,[[-12,5.5],[-15,7.4],[-18,8.5]],1.2);
 ws.add('travel','desert','Follow the trail to the Desert Wash',-18,8.5,gate('DESERT WASH →',['#b88a5c','#d7a874']),()=>true,()=>w.switchRegion('desert',{x:-12,z:7}),'park',2.6);
 path(w.park,[[13,-1],[16,1],[18.5,2.5]],1.2);
 ws.add('travel','ice','Follow the flags to the Sea Ice Edge',18.5,2.5,gate('SEA ICE EDGE →',['#8ea4ae','#b9cdd6']),()=>true,()=>w.switchRegion('ice',{x:-12,z:7}),'park',2.6);

 // ---- Desert Wash ----
 const d=w.regions.desert;
 box(d,'#e2c89a',[0,-.5,0],[40,1,30]);box(d,'#c9a877',[0,-1.1,0],[39.7,.3,29.7]);
 path(d,[[-12,10],[-10,4],[-6,1],[-1,1],[3,2],[8,0],[13,-1]],1.5,'#f0dfbd');
 path(d,[[-3,-3],[3,-3.2],[9,-2.8],[17,-3]],3,'#d4b98c');
 for(const [x,z,s] of [[-15,-2,1],[-14,-10,1.1],[-6,-11,.9],[6,-11,1.2],[15,-11,1],[16,6,1.1],[9,10,.9],[-1,11,1],[15,6,.8]]){const c=creature('saguaro',{scale:s*1.6});c.position.set(x,0,z);d.add(c);}
 for(const [x,z,sx,sz,h] of [[-17,-14,5,3,3.2],[0,-15,7,3,4],[14,-15,6,3,3.5],[19,0,2.5,8,3]])box(d,'#c98e62',[x,h/2-.4,z],[sx,h,sz]);
 for(let i=0;i<26;i++){const a=i*2.4,x=-14+(i%9)*3.4+Math.sin(a),z=-2-(Math.floor(i/9))*2.6+Math.cos(a)*.6;if(Math.abs(z+3)<2)continue;ball(d,['#6d6448','#7c7052','#5d5a44'][i%3],[x,.06,z],[.55,.07,.45]);}
 sign(d,'DESERT WASH',-9.5,10.8);backSign('desert',{x:-15.5,z:7.6});
 const crust=new T.Group();post(crust,'LIVING SOIL CRUST');ws.add('desert','crust-sign','Read the soil crust sign',-9,5.5,crust,()=>next('desert','crust-sign'),()=>w.events.action('desert','crust-sign'),'desert');
 const station=new T.Group();box(station,'#d9b98a',[0,1.15,0],[3,2.3,2.4]);box(station,'#9a6f4c',[0,2.4,0],[3.4,.2,2.8]);box(station,'#8d6c4c',[0,.85,1.22],[.8,1.7,.08]);board(station,'RANGER STATION',0,1.95,1.25,2.4);station.position.set(-5,0,9);d.add(station);
 const bino=new T.Group();box(bino,'#c9a87c',[0,.45,0],[.8,.9,.6]);const binoMesh=ws.held.binoculars.clone();binoMesh.position.set(0,1.05,0);bino.add(binoMesh);w.visuals.push(()=>binoMesh.visible=!w.events.state().tools.includes('binoculars'));
 ws.add('desert','borrow-binoculars','Borrow the binoculars',-5,7,bino,()=>next('desert','borrow-binoculars'),()=>w.events.borrowTool('binoculars'),'desert');
 const view=new T.Group();post(view,'VIEWING SPOT');ring(view,'#b58d5e',.7,.04,.06);
 ws.add('desert','watch-tortoise','Watch the tortoise through binoculars',-3,1,view,()=>next('desert','watch-tortoise'),()=>ws.step('desert','watch-tortoise','binoculars',2.4),'desert',2.4);
 const tortoise=creature('tortoise',{scale:.9});d.add(tortoise);w.visuals.push(()=>{const t=w.time*.08;tortoise.position.set(-11+Math.sin(t)*2.2,0,-7+Math.cos(t*.7)*1.2);tortoise.rotation.y=Math.atan2(-Math.cos(t)*2.2,Math.sin(t*.7)*.84);});
 // Palo verde nurse tree with its shady planting spot.
 const nurse=new T.Group();stick(nurse,[0,0,0],[0,1.4,0],.12,'#9bb26a');for(const [x,z] of [[-.7,.2],[.6,-.3],[.1,.6]])stick(nurse,[0,1.2,0],[x,2,z],.06,'#9bb26a');for(const [x,y,z,s] of [[0,2.2,0,1.3],[-.8,2,.3,.9],[.8,2.05,-.2,1],[.2,2.4,.6,.8]])ball(nurse,'#b9c97c',[x,y,z],[s,s*.45,s]);nurse.position.set(2,0,5.2);d.add(nurse);cylinder(d,'#cdb184',[2.2,.02,4.2],[1.5,.03,1.3]);
 const plot=new T.Group();cylinder(plot,'#b49269',[0,.05,0],[.6,.1,.6]);const hole=cylinder(plot,'#7a6447',[0,.11,0],[.35,.015,.35]);const sprout=creature('saguaro',{scale:.22});plot.add(sprout);
 ws.add('desert','dig-nurse','Dig the marked spot in the shade',2.3,3.8,plot,()=>next('desert','dig-nurse'),()=>ws.step('desert','dig-nurse','shovel'),'desert');
 ws.add('desert','plant-saguaro','Plant the saguaro seedling',2.3,3.8,null,()=>next('desert','plant-saguaro'),()=>w.events.action('desert','plant-saguaro'),'desert');
 ws.add('desert','water-saguaro','Water the saguaro seedling',2.3,3.8,null,()=>next('desert','water-saguaro'),()=>ws.step('desert','water-saguaro','wateringcan'),'desert');
 w.visuals.push(()=>{hole.visible=has('desert','dig-nurse');sprout.visible=has('desert','plant-saguaro');});
 // The sunny spot is a real choice with feedback, not a step.
 const sunny=new T.Group();ring(sunny,'#e8c27a',.6,.035,.06);ws.add('desert','sunny','Try the open, sunny spot',4.5,.5,sunny,()=>next('desert','dig-nurse'),()=>w.events.message('Full sun is harsh on a tiny saguaro, with no shelter from frost either. Try the marked spot in the palo verde’s shade.'),'desert');
 for(const [i,x] of [[1,5],[2,9]]){const g=new T.Group();ring(g,'#9c7a52',.65,.04,.05);const rock=ball(g,'#a7896a',[0,.3,0],[.55,.35,.4]);ws.add('desert','rock-'+i,'Place a rock across the wash '+i,x,-3,g,()=>next('desert','rock-'+i),()=>w.events.action('desert','rock-'+i),'desert');w.visuals.push(()=>{rock.visible=has('desert','rock-'+i);g.children[0].visible=!has('desert','rock-'+i);});}
 const table=new T.Group();box(table,'#bf9d73',[0,.45,0],[1,.9,.8]);const lever=stick(table,[0,.9,0],[0,1.35,.2],.05,'#7f9ea5');ws.add('desert','storm-model','Run the storm model',12,.5,table,()=>next('desert','storm-model'),()=>{ws.stormTime=6;w.events.action('desert','storm-model');},'desert');
 ws.stormTime=0;const flood=[];for(let i=0;i<12;i++)flood.push(ball(d,'#8fb7c0',[0,.15,0],[.12,.05,.12]));const damp=cylinder(d,'#bf9e74',[7,.1,-3],[4.5,.02,1.2]);
 w.visuals.push(()=>{lever.rotation.x=has('desert','storm-model')?.6:0;damp.visible=has('desert','storm-model');flood.forEach((p,i)=>{p.visible=ws.stormTime>0;const slow=has('desert','rock-2'),t=(w.time*(slow?.5:1.6)+i*.55)%6;p.position.set(17-t*(slow?1.4:3.3),.15,-3+((i%3)-1)*.5);});});
 w.rewardObject('desert',8,2.2,'desert');

 // ---- Sea Ice Edge ----
 const g=w.regions.ice;
 box(g,'#aebfc8',[0,-.5,0],[40,1,30]);box(g,'#b9cdd5',[0,-1.1,0],[39.7,.3,29.7]);
 const lead=cylinder(g,'#4f7f8f',[10,.02,-6.5],[6.2,.08,2.25]);lead.receiveShadow=true;
 path(g,[[-12,10],[-10,5],[-5,4],[0,1],[3,-1]],1.3,'#e8eff2');for(let i=0;i<8;i++){const x=-11+i*2,z=8-i*1.1;stick(g,[x,0,z],[x,1,z],.03,'#7d6e5c');box(g,'#e0795a',[x+.15,.9,z],[.3,.18,.02]);}
 for(const [x,z,s] of [[-15,-5,1.4],[-8,-11,1],[4,-12,1.7],[16,-12,1.2],[16,8,1.5],[6,10,1.1],[-16,3,1],[14,4,.9]])ball(g,'#dfe9ed',[x,.2,z],[s*1.6,s*.6,s*1.1]);
 for(const [x,z,r] of [[4,8,.4],[11,6,-.3],[-2,-9,.2]])box(g,'#bcd2da',[x,.35,z],[3.5,.7,.9]).rotation.y=r;
 sign(g,'SEA ICE EDGE',-9.5,10.8);backSign('ice',{x:16.5,z:1.4});
 const hut=new T.Group();box(hut,'#c96f50',[0,1.1,0],[3,2.2,2.4]);box(hut,'#e9eef0',[0,2.32,0],[3.3,.25,2.7]);box(hut,'#8a5a43',[0,.85,1.22],[.8,1.7,.08]);board(hut,'RESEARCH HUT',0,1.85,1.25,2.4);hut.position.set(-6,0,8.6);g.add(hut);
 const rack=new T.Group();box(rack,'#b8c4c8',[0,.45,0],[.8,.9,.6]);const drillMesh=ws.held.icedrill.clone();drillMesh.position.set(0,1.3,0);rack.add(drillMesh);w.visuals.push(()=>drillMesh.visible=!w.events.state().tools.includes('icedrill'));
 ws.add('ice','borrow-drill','Borrow the ice drill',-6,6.6,rack,()=>next('ice','borrow-drill'),()=>w.events.borrowTool('icedrill'),'ice');
 const logBook=new T.Group();box(logBook,'#d7dfe2',[0,.5,0],[.7,1,.5]);box(logBook,'#f6f1df',[0,1.02,0],[.5,.04,.36]);ws.add('ice','log-findings','Record findings in the field notebook',-3.5,1.4,logBook,()=>next('ice','log-findings'),()=>w.events.action('ice','log-findings'),'ice');
 const blocks=[];for(const [i,x,id,color,name] of [[0,-2.2,'cover-white','#f6f4ec','Lay the white cover'],[1,.4,'cover-dark','#3f4446','Lay the dark cover']]){const b=new T.Group();const ice=box(b,'#cfe6ee',[0,.45,0],[1,.9,1]);const cover=box(b,color,[0,.93,0],[1.08,.06,1.08]);b.userData={ice,cover};blocks.push(b);ws.add('ice',id,name+' on ice block '+(i+1),x,3,b,()=>next('ice',id),()=>w.events.action('ice',id),'ice');}
 const lamp=new T.Group();stick(lamp,[0,0,0],[0,1.2,0],.04,'#8f9aa0');ball(lamp,'#f3d36b',[0,1.3,0],[.2,.2,.2]);ws.add('ice','compare-melt','Watch the ice blocks melt',-.9,4.8,lamp,()=>next('ice','compare-melt'),()=>ws.step('ice','compare-melt',null,3),'ice',2.4);
 w.visuals.push(()=>{const m=progress('ice','compare-melt');blocks.forEach((b,i)=>{b.userData.cover.visible=has('ice',i?'cover-dark':'cover-white');const h=1-m*(i?.6:.15);b.userData.ice.scale.y=.9*h;b.userData.ice.position.y=.45*h;b.userData.cover.position.y=.9*h+.03;});});
 for(const [i,x,z] of [[1,4,4],[2,7,-3.2]]){const s=new T.Group();ring(s,'#d2795c',.55,.035,.04);const holeMesh=cylinder(s,'#3d6676',[0,.03,0],[.12,.02,.12]);ws.add('ice','drill-'+i,'Drill marked spot '+i,x,z,s,()=>next('ice','drill-'+i),()=>ws.step('ice','drill-'+i,'icedrill',1.6),'ice');w.visuals.push(()=>holeMesh.visible=has('ice','drill-'+i));}
 const bview=new T.Group();post(bview,'VIEWING SPOT');ring(bview,'#93a9b2',.7,.04,.06);ws.add('ice','watch-bear','Watch the polar bear through binoculars',0,-3,bview,()=>next('ice','watch-bear'),()=>ws.step('ice','watch-bear','binoculars',2.4),'ice',2.4);
 cylinder(g,'#45707f',[9.5,.03,-11.2],[.35,.02,.35]);const bear=creature('polarbear',{scale:1.1});bear.position.set(11.2,0,-11.4);bear.rotation.y=-1.2;g.add(bear);w.animals.push(bear);const seal=creature('seal',{scale:.7});seal.position.set(9.5,0,-11.2);g.add(seal);
 let warned=0;w.visuals.push(()=>{seal.visible=Math.sin(w.time*.5)>.4;bear.rotation.y=-1.2+Math.sin(w.time*.3)*.15;if(w.region==='ice'&&!w.paused&&w.time>warned&&Math.hypot(w.playerPos.x-11.2,w.playerPos.z+11.4)<6){warned=w.time+8;w.events.message('Too close! Back away. People watch polar bears only from a safe distance.');}});
 w.rewardObject('ice',-3,0,'ice');
}
const CHAIN={desert:'wetland',ice:'desert'};
