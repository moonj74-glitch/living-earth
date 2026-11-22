import {stick,creature,flower,material} from './creatures.js?v=0.7';
const T=window.THREE;
// 0.7 return visits: once a habitat's thank-you is collected, the place shows what the help changed.
// Derived from saved progress only (collected rewards); nothing new is saved.
export const RETURN_NOTES={
 garden:'Months later, in this model: the young oaks have filled out a little. Oaks grow slowly and take decades to give shade, but even small native oaks feed hundreds of kinds of caterpillars, and those caterpillars feed nesting birds.',
 wetland:'Months later, in this model: the reeds have spread along the edge. Their roots hold the bank and their stems slow the water, so mud settles out. Clearer water lets light reach underwater plants, and turtles and frogs shelter in the planted edge.',
 desert:'Years later, in this model: the saguaro is still tiny. A young saguaro may grow only about 1 to 1.5 inches (2.5 to 4 cm) in its first eight years, and its first arms may not appear until it is 50 to 100 years old. After a good rain, wildflowers in the wash can bloom within weeks. Both are desert timing.',
 ice:'Your field log: station 1 had about 1.5 m of ice in this model; station 2, nearer open water, was thinner. Scientists repeat measurements like these year after year, and compare them with satellite images, to see how sea ice changes over time.'
};
export function buildReturns(ws){
 const w=ws.w,{board}=ws.h,back=zone=>w.events.collected(zone);
 const note=(zone,region,x,z,text)=>{const g=new T.Group();stick(g,[0,0,0],[0,1.3,0],.06,'#9c8160');board(g,text,0,1.35,.05,1.6);ws.add(zone,'return','See what changed here',x,z,g,()=>back(zone),()=>w.events.message(RETURN_NOTES[zone]),region);w.visuals.push(()=>g.visible=back(zone));};
 // Garden: the planted oaks are a little bigger.
 const base=ws.beds.map(b=>b.seedling.scale.x);
 w.visuals.push(()=>ws.beds.forEach((b,i)=>b.seedling.scale.setScalar(base[i]*(back('garden')?1.5:1))));
 note('garden','park',-6.6,13.4,'WHAT CHANGED?');
 // Wetland: thicker reeds, clearer water and a basking turtle.
 const wet=w.regions.wetland,reeds=new T.Group();
 for(const [x,z] of [[-3.7,-.3],[-2.4,-1.6],[-3.6,-3.3],[-2.3,-4.6],[-3.1,-2.4]])for(let j=0;j<5;j++)stick(reeds,[x+(j%3-1)*.14,0,z+Math.floor(j/3)*.14],[x+(j%3-1)*.14,.9+(j%2)*.25,z+Math.floor(j/3)*.14],.025,'#7d9f6b');
 wet.add(reeds);const turtle=creature('turtle',{scale:.6});turtle.position.set(-2.6,.12,-2.7);turtle.rotation.y=1.2;wet.add(turtle);
 const murky=ws.marshWater.material,clear=material('#93c8c2');
 w.visuals.push(()=>{const b=back('wetland');reeds.visible=b;turtle.visible=b;ws.marshWater.material=b?clear:murky;});
 note('wetland','wetland',-6,-2.5,'WHAT CHANGED?');
 // Desert: the saguaro stays tiny beside a growth stake; wildflowers answer the rain.
 const des=w.regions.desert,stake=new T.Group();stick(stake,[0,0,0],[0,.6,0],.02,'#8a7356');for(let i=1;i<=3;i++)stick(stake,[0,i*.15,0],[.06,i*.15,0],.008,'#5d4a36');stake.position.set(2.75,0,3.8);des.add(stake);
 const blooms=new T.Group();for(const [x,z,c] of [[-1,-3.2,'#f2c94c'],[.6,-3.9,'#e98d5b'],[2.4,-3.3,'#f2c94c'],[3.9,-4.1,'#c98bd6'],[6,-3.3,'#f2c94c'],[7.6,-3.9,'#e98d5b']])flower(blooms,x,z,c,1.2);des.add(blooms);
 w.visuals.push(()=>{const b=back('desert');stake.visible=b;blooms.visible=b;});
 note('desert','desert',4.4,4.4,'WHAT CHANGED?');
 // Ice: the field log is posted at the sled.
 note('ice','ice',-3,-2.6,'FIELD LOG');
}
