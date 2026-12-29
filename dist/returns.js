import {ball,stick,creature,flower} from './creatures.js?v=0.14.9';
const T=window.THREE;
// 0.7 return visits (LE SETUPv14): once a habitat's own activity is complete, the place shows the care given.
// Derived from saved progress only; nothing new is saved. No time jump, no promised wildlife.
export const RETURN_NOTES={
 garden:'Your planted beds, with native wildflowers at the edges. Flowers like these offer nectar that pollinators such as monarchs may visit. The young oaks grow slowly; shade is decades away.',
 wetland:'Your reeds are in. Their roots hold the bank and their stems slow the water, so mud settles out. Water that carries less mud is still not proven safe to drink.',
 desert:'Your saguaro is settled in the palo verde’s shade, with stones marking it so no one steps on it. It will stay tiny for many years: a young saguaro may grow only about 1 to 1.5 inches (2.5 to 4 cm) in its first eight years.',
 ice:'Your field log: about 1.5 m of ice at station 1; thinner at station 2, nearer open water. Each reading needs only a small hole. Repeated over years, readings like these show how it is changing.'
};
export function buildReturns(ws){
 const w=ws.w,{board}=ws.h,done=zone=>w.events.done(zone);
 const shown=(zone,mesh)=>w.visuals.push(()=>mesh.visible=done(zone));
 const note=(zone,region,x,z,text)=>{const g=new T.Group();stick(g,[0,0,0],[0,1.3,0],.06,'#9c8160');board(g,text,0,1.35,.05,1.6);ws.add(zone,'return','See what changed here',x,z,g,()=>done(zone),()=>w.events.message(RETURN_NOTES[zone]),region);shown(zone,g);};
 // Garden: wildflowers around the planting beds; a monarch only passes by now and then (Vibe LE SETUPv16: no resident wildlife).
 const garden=new T.Group();for(const [x,z,c] of [[-9.6,15.4,'#e5a75d'],[-7.4,15.3,'#c98bd6'],[-9.5,17,'#f2c94c'],[-4.9,15.4,'#e5a75d'],[-4.8,17,'#c98bd6'],[-7.1,16.9,'#f2c94c']])flower(garden,x,z,c,1.1);
 const monarch=creature('monarch',{scale:.45});garden.add(monarch);w.park.add(garden);w.animals.push(monarch);shown('garden',garden);
 w.visuals.push(()=>{const p=(w.time/40)%1;monarch.visible=p<.25;const x=w.reduced?-7.1:-12+p*4*10;monarch.position.set(x,1.1+(w.reduced?0:Math.sin(w.time*1.3)*.15),w.reduced?16.9:16.2+Math.sin(x*.8)*.6);monarch.rotation.y=Math.PI/2;});
 note('garden','park',-6.6,13.4,'WHAT CHANGED?');
 // Wetland: established reed clumps along the planted edge (the sediment model already slows).
 const reeds=new T.Group();for(const [x,z] of [[-3.7,-.3],[-2.4,-1.6],[-3.6,-3.3],[-2.3,-4.6],[-3.1,-2.4]])for(let j=0;j<5;j++)stick(reeds,[x+(j%3-1)*.14,0,z+Math.floor(j/3)*.14],[x+(j%3-1)*.14,.9+(j%2)*.25,z+Math.floor(j/3)*.14],.025,'#7d9f6b');
 w.regions.wetland.add(reeds);shown('wetland',reeds);
 note('wetland','wetland',-6,-2.5,'WHAT CHANGED?');
 // Desert: the seedling stays tiny, marked by a stone ring and a growth stake.
 const marked=new T.Group();for(let i=0;i<8;i++){const a=i/8*Math.PI*2;ball(marked,'#8f7458',[Math.cos(a)*.62,.06,Math.sin(a)*.62],[.1,.07,.09]);}stick(marked,[.45,0,0],[.45,.6,0],.02,'#8a7356');for(let i=1;i<=3;i++)stick(marked,[.45,i*.15,0],[.51,i*.15,0],.008,'#5d4a36');
 marked.position.set(2.3,0,3.8);w.regions.desert.add(marked);shown('desert',marked);
 note('desert','desert',4.4,4.4,'WHAT CHANGED?');
 // Ice: the field log posts the player's own readings.
 const log=new T.Group();stick(log,[-.7,0,0],[-.7,1.6,0],.05,'#7d6e5c');stick(log,[.7,0,0],[.7,1.6,0],.05,'#7d6e5c');board(log,'STATION 1 · ABOUT 1.5 M',0,1.45,.05,1.9);board(log,'STATION 2 · THINNER',0,.95,.05,1.9);
 ws.add('ice','return','Read your field log',-3,-2.6,log,()=>done('ice'),()=>w.events.message(RETURN_NOTES.ice),'ice');shown('ice',log);
}
