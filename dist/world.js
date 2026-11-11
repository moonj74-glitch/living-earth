import {zones} from './data.js';

const W=1820,H=1470;
const MEADOW_PLOTS=[{x:352,y:405},{x:565,y:402}];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const seeded=(seed)=>()=>{seed|=0;seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};

function ellipse(c,x,y,rx,ry,fill,stroke=null,lw=1){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function roundRect(c,x,y,w,h,r,fill,stroke=null,lw=1){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke();}}
function text(c,s,x,y,size,color='#27483c',weight='bold',align='center'){c.font=`${weight} ${size}px 'Trebuchet MS',sans-serif`;c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y);}

function tree(c,x,y,s=1,type='round'){
 c.save();c.translate(x,y);c.scale(s,s);
 ellipse(c,5,15,37,17,'#466b42a0');roundRect(c,-8,-18,15,53,5,'#81664d');
 if(type==='pine'){
  for(let i=0;i<3;i++){c.beginPath();const w=35-i*6;const by=10-i*19;c.moveTo(0,-73+i*8);c.lineTo(-w,by);c.lineTo(w,by);c.closePath();c.fillStyle=['#467b60','#3d735c','#58936e'][i];c.fill();}
 }else{
  ellipse(c,0,-30,39,37,'#477f57');ellipse(c,-17,-47,28,29,'#5a9564');ellipse(c,21,-45,30,32,'#6ca775');ellipse(c,4,-59,29,27,'#83b77d');
  for(let i=0;i<8;i++)ellipse(c,(i%4-1.5)*14,-53+Math.floor(i/4)*19,4,3,'#a3cb91');
 }
 c.restore();
}
function flower(c,x,y,s=1,t=0){c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle='#4c9366';c.lineWidth=3;c.beginPath();c.moveTo(0,13);c.lineTo(0,-5);c.stroke();const colors=['#fff7df','#f3b0ad','#e3c5f0','#f8d96c'];for(let i=0;i<5;i++){let a=i*Math.PI*2/5+t;ellipse(c,Math.cos(a)*8,Math.sin(a)*8-9,6,6,colors[Math.abs(Math.floor(x+y))%colors.length]);}ellipse(c,0,-9,6,6,'#e6ae51');c.restore();}
function mushroom(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);ellipse(c,1,11,22,8,'#5b655c66');roundRect(c,-7,-15,14,30,6,'#eee6ca');c.beginPath();c.moveTo(-27,-9);c.quadraticCurveTo(-18,-45,0,-41);c.quadraticCurveTo(19,-46,28,-9);c.closePath();c.fillStyle='#b56d69';c.fill();for(const [a,b] of [[-13,-17],[3,-28],[15,-17]])ellipse(c,a,b,4,3,'#f8d9b0');c.restore();}
function butterfly(c,x,y,s=1,t=0){c.save();c.translate(x,y+Math.sin(t*3)*6);c.rotate(Math.sin(t*2)*.15);const wing=Math.max(.4,Math.abs(Math.cos(t*8)));c.scale(s*wing,s);ellipse(c,-12,-5,16,23,'#d77f36','#302f31',3);ellipse(c,12,-5,16,23,'#d77f36','#302f31',3);ellipse(c,-10,13,12,13,'#e49b4e','#302f31',2);ellipse(c,10,13,12,13,'#e49b4e','#302f31',2);for(const x of [-21,-11,11,21])ellipse(c,x,-13,3,3,'#fff7e5');ellipse(c,0,0,4,22,'#2b3e34');c.restore();}
function sign(c,x,y,label,colors){roundRect(c,x-4,y-12,8,52,2,'#765c3d');roundRect(c,x-75,y-45,150,43,10,colors,'#eed3ab',3);text(c,label,x,y-17,14,'#1e463c');}

function buildTerrain(){
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');let g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#b2d69e');g.addColorStop(.5,'#a5ce8f');g.addColorStop(1,'#bdd8a5');c.fillStyle=g;c.fillRect(0,0,W,H);
 const rand=seeded(1337);
 for(let i=0;i<180;i++){const x=rand()*W,y=rand()*H,r=8+rand()*36;ellipse(c,x,y,r,r*.6,i%3?'#81b98424':'#e5d89f32');}
 // Patches of differentiated vegetation visually establish each habitat.
 for(const z of zones){ellipse(c,z.x,z.y,z.id==='museum'?210:270,z.id==='fungi'?210:220,z.secondary+'b0');}
 // The trails meet at the commons; each zone uses the same path network.
 for(const z of zones){
  c.beginPath();c.moveTo(905,655);let midX=(905+z.x)/2+(z.id==='forest'?40:-25);c.bezierCurveTo(midX,630,midX,z.y,z.x,z.y);c.lineCap='round';c.lineWidth=40;c.strokeStyle='#94ad7750';c.stroke();c.lineWidth=29;c.strokeStyle='#e8d9bc';c.stroke();
 }
 ellipse(c,905,655,115,80,'#e8d7b0','#b4b58d',5);
 // Tiny ground details, flowers and grass, deterministic rather than animated.
 for(let i=0;i<95;i++){let x=rand()*W,y=rand()*H;if(distance({x,y},{x:1420,y:770})<140)continue;c.strokeStyle='#5c9c6f4a';c.lineWidth=1.5;c.beginPath();c.moveTo(x-3,y);c.lineTo(x,y-8);c.lineTo(x+3,y);c.stroke();}
 drawStaticScenes(c,rand);
 return cv;
}

function drawStaticScenes(c,rand){
 // Meadow: wildflower swaths, painted planters, insect habitat.
 for(let i=0;i<23;i++){let a=rand()*Math.PI*2,r=90+rand()*130;flower(c,460+Math.cos(a)*r,300+Math.sin(a)*r,.55+rand()*.45,i);}
 for(const [x,y] of [[290,200],[640,195]])tree(c,x,y,.66);
 // Forest: overlapping canopies and an understory of native saplings.
 for(let i=0;i<13;i++){let a=rand()*Math.PI*2,r=95+rand()*180;let x=1320+Math.cos(a)*r,y=290+Math.sin(a)*r;tree(c,x,y,.75+rand()*.5,i%4===0?'pine':'round');}
 for(let i=0;i<10;i++)ellipse(c,1110+rand()*410,105+rand()*375,7+rand()*5,3+rand()*5,'#7fa166');
 // Animal care cottage, playful but not veterinary branding.
 ellipse(c,370,892,210,125,'#f3d6b3');roundRect(c,278,776,186,119,14,'#fce8c6','#a67757',5);c.beginPath();c.moveTo(262,785);c.lineTo(372,708);c.lineTo(478,785);c.closePath();c.fillStyle='#c87560';c.fill();roundRect(c,351,834,46,61,7,'#a26c5d');roundRect(c,300,810,35,33,5,'#a7cdda');roundRect(c,413,810,35,33,5,'#a7cdda');text(c,'ANIMAL CARE',372,812,14,'#4a654e');sign(c,226,900,'PETS & PEOPLE','#f4d2a4');
 for(let i=0;i<5;i++)flower(c,230+rand()*260,920+rand()*100,.6);
 // Frog pond; water surface, border, lily pads, cattails.
 c.beginPath();c.moveTo(1245,650);c.bezierCurveTo(1355,591,1546,619,1616,735);c.bezierCurveTo(1665,832,1548,950,1400,940);c.bezierCurveTo(1258,948,1187,831,1245,650);c.closePath();c.fillStyle='#7abbbb';c.fill();c.lineWidth=16;c.strokeStyle='#b0cc97';c.stroke();
 for(let i=0;i<8;i++){let x=1300+rand()*280,y=680+rand()*220;ellipse(c,x,y,13+rand()*7,7+rand()*6,'#6cab83');if(i%4===0)flower(c,x,y-5,.55);}
 for(let i=0;i<8;i++){let a=rand()*Math.PI*2,x=1420+Math.cos(a)*200,y=770+Math.sin(a)*145;c.strokeStyle='#679460';c.lineWidth=4;c.beginPath();c.moveTo(x,y+12);c.lineTo(x+2,y-26);c.stroke();ellipse(c,x+2,y-29,5,12,'#986f4e');}
 // Fungal grove: fallen logs, thick pine trees, fungi groups.
 for(let i=0;i<9;i++){let a=rand()*Math.PI*2,r=120+rand()*190;tree(c,850+Math.cos(a)*r,1110+Math.sin(a)*r,.65+rand()*.55,i%2?'pine':'round');}
 c.save();c.translate(858,1145);c.rotate(-.18);roundRect(c,-140,-27,270,53,20,'#947453','#654f3b',6);for(let i=0;i<5;i++)ellipse(c,-92+i*43,-9,4,11,'#c5a485');c.restore();
 for(let i=0;i<7;i++)mushroom(c,645+rand()*410,990+rand()*260,.45+rand()*.4);
 // Museum: neoclassical but whimsical, with an interactive exhibit at its doors.
 ellipse(c,1000,410,210,145,'#e3e7d3');roundRect(c,890,358,220,136,6,'#e8e9df','#a5b5a9',4);c.beginPath();c.moveTo(862,364);c.lineTo(1000,275);c.lineTo(1138,364);c.closePath();c.fillStyle='#8eaabb';c.fill();for(let i=0;i<4;i++)roundRect(c,917+i*49,375,23,111,3,'#faf6e3','#c0c2ad',2);roundRect(c,967,446,68,48,6,'#8bafae');text(c,'NATURE ARCHIVE',1000,350,17,'#304e4c');
 // Trailhead commons: information post and tiny picnic table.
 ellipse(c,901,648,38,27,'#c8c89a');roundRect(c,864,580,79,77,8,'#f8f3dc','#a88c61',4);text(c,'START',903,607,13,'#486353');text(c,'✦',903,635,25,'#dfaa59');
 roundRect(c,1010,686,86,20,9,'#9a7957');roundRect(c,1020,704,9,25,3,'#816446');roundRect(c,1077,704,9,25,3,'#816446');
}

export class World {
 constructor(canvas,events){this.canvas=canvas;this.c=canvas.getContext('2d');this.events=events;this.terrain=buildTerrain();this.player={x:904,y:707};this.cam={x:904,y:707};this.keys=new Set();this.destination=null;this.pending=null;this.paused=false;this.last=performance.now();this.nearby=null;this.zone=null;this.elapsed=0;this.meadow={active:false,stage:'',observed:0,planted:new Set()};this.pendingPlot=null;this.resize();this.bind();this.frame=requestAnimationFrame(t=>this.tick(t));}
 resize(){let r=this.canvas.getBoundingClientRect();this.width=Math.max(1,r.width);this.height=Math.max(1,r.height);const dpr=Math.min(window.devicePixelRatio||1,2);this.canvas.width=Math.round(this.width*dpr);this.canvas.height=Math.round(this.height*dpr);this.dpr=dpr;this.zoom=clamp(Math.min(this.width/920,this.height/590),.53,1.3);}
 bind(){window.addEventListener('resize',()=>this.resize());window.addEventListener('keydown',e=>{const key=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(key)&&!this.paused){this.keys.add(key);e.preventDefault();this.destination=null;this.pendingPlot=null;}});window.addEventListener('keyup',e=>this.keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>this.keys.clear());this.canvas.addEventListener('pointerdown',e=>{if(this.paused)return;const rect=this.canvas.getBoundingClientRect();const p=this.toWorld(e.clientX-rect.left,e.clientY-rect.top);if(this.meadow.active&&this.meadow.stage==='plant'){const n=MEADOW_PLOTS.findIndex((plot,i)=>!this.meadow.planted.has(i)&&distance(p,plot)<65);if(n>=0){if(distance(this.player,MEADOW_PLOTS[n])<110)this.plantMeadow(n);else {this.destination={...MEADOW_PLOTS[n]};this.pendingPlot=n;this.pending=null;}return;}}const hotspot=zones.find(z=>distance(p,{x:z.x,y:z.y+52})<78);if(hotspot){if(distance(this.player,hotspot)<155)this.events.interact(hotspot.id);else {this.destination={x:hotspot.x,y:hotspot.y+52};this.pending=hotspot;}}else{this.destination=p;this.pending=null;this.pendingPlot=null;}});document.querySelectorAll('[data-move]').forEach(btn=>{const key=btn.dataset.move;const down=e=>{e.preventDefault();this.destination=null;this.pendingPlot=null;this.keys.add(key);btn.setPointerCapture?.(e.pointerId);};const up=()=>this.keys.delete(key);btn.addEventListener('pointerdown',down);btn.addEventListener('pointerup',up);btn.addEventListener('pointercancel',up);btn.addEventListener('lostpointercapture',up);});}
 toWorld(x,y){return{x:(x-this.width/2)/this.zoom+this.cam.x,y:(y-this.height/2)/this.zoom+this.cam.y};}
 focusZone(id){let z=zones.find(z=>z.id===id);if(!z)return;this.stopMeadow();this.player={x:z.x-45,y:z.y+130};this.cam={...this.player};this.destination=null;this.pending=null;this.pendingPlot=null;this.updateNearby();}
 startMeadow(){if(this.meadow.active){this.events.message('Look for the monarch among the flowers.');return;}this.meadow={active:true,stage:'track',observed:0,planted:new Set()};this.pendingPlot=null;this.events.meadowUpdate({stage:'track',progress:0});this.updateNearby();}
 stopMeadow(){if(!this.meadow.active)return;this.meadow.active=false;this.pendingPlot=null;this.events.meadowUpdate(null);this.updateNearby();}
 plantMeadow(i){if(this.meadow.stage!=='plant'||this.meadow.planted.has(i))return;if(distance(this.player,MEADOW_PLOTS[i])>112){this.events.message('Walk closer to the planting bed.');return;}this.meadow.planted.add(i);this.pendingPlot=null;this.events.meadowUpdate({stage:'plant',count:this.meadow.planted.size});this.updateNearby();if(this.meadow.planted.size===MEADOW_PLOTS.length){this.stopMeadow();this.events.meadowComplete();}}
 interactNearest(){if(this.meadow.active){if(this.meadow.stage==='plant'){const n=MEADOW_PLOTS.findIndex((p,i)=>!this.meadow.planted.has(i)&&distance(this.player,p)<112);if(n>=0)return this.plantMeadow(n);this.events.message('Walk toward one of the two glowing soil beds.');}else this.events.message('Follow the monarch and watch quietly from nearby.');return;}if(this.nearby)this.events.interact(this.nearby.id);else this.events.message('Walk toward a glowing ✦ discovery marker.');}
 updateNearby(){let near=null;if(this.meadow.active){if(this.meadow.stage==='plant'){const i=MEADOW_PLOTS.findIndex((p,i)=>!this.meadow.planted.has(i)&&distance(this.player,p)<112);if(i>=0)near={id:'meadow-plot-'+i,activity:'Plant milkweed here'};}}else near=zones.filter(z=>distance(this.player,{x:z.x,y:z.y+52})<165).sort((a,b)=>distance(this.player,a)-distance(this.player,b))[0]||null;if(near?.id!==this.nearby?.id){this.nearby=near;this.events.nearby(near);}const zone=zones.filter(z=>distance(this.player,z)<245).sort((a,b)=>distance(this.player,a)-distance(this.player,b))[0]||null;if(zone?.id!==this.zone?.id){this.zone=zone;this.events.zone(zone);}}
 tick(t){
  const dt=Math.min((t-this.last)/1000,.06);this.last=t;this.elapsed+=dt;
  if(!this.paused){
   let dx=0,dy=0;const keys=this.keys;
   for(const key of ['a','arrowleft','left'])if(keys.has(key))dx-=1;
   for(const key of ['d','arrowright','right'])if(keys.has(key))dx+=1;
   for(const key of ['w','arrowup','up'])if(keys.has(key))dy-=1;
   for(const key of ['s','arrowdown','down'])if(keys.has(key))dy+=1;
   if(this.destination){dx=this.destination.x-this.player.x;dy=this.destination.y-this.player.y;if(Math.hypot(dx,dy)<7){this.destination=null;dx=dy=0;}}
   const length=Math.hypot(dx,dy);this.walking=length>.05;
   if(length>.05){const step=225*dt;this.player.x+=dx/length*Math.min(step,length);this.player.y+=dy/length*Math.min(step,length);}
   this.player.x=clamp(this.player.x,35,W-35);this.player.y=clamp(this.player.y,35,H-35);
   if(this.pending&&distance(this.player,{x:this.pending.x,y:this.pending.y+52})<140){const z=this.pending;this.pending=null;this.destination=null;this.events.interact(z.id);}
   if(this.pendingPlot!==null&&distance(this.player,MEADOW_PLOTS[this.pendingPlot])<105){const i=this.pendingPlot;this.destination=null;this.pendingPlot=null;this.plantMeadow(i);}
   if(this.meadow.active&&this.meadow.stage==='track'){
    const b={x:495+Math.cos(this.elapsed*.8)*70,y:250+Math.sin(this.elapsed*.9)*29};
    const close=distance(this.player,b)<105;
    this.meadow.observed=clamp(this.meadow.observed+(close?dt:-dt*.45),0,2.6);
    const progress=Math.round(this.meadow.observed/2.6*20)/20;
    if(progress!==this.meadow.lastProgress){this.meadow.lastProgress=progress;this.events.meadowUpdate({stage:'track',progress});}
    if(this.meadow.observed>=2.6){this.meadow.stage='plant';this.events.meadowUpdate({stage:'plant',count:0});this.events.message('Monarch observed! Find two soil beds and plant milkweed.');}
   }
   this.updateNearby();
  }
  const k=clamp(dt*5,0,1);this.cam.x+=(this.player.x-this.cam.x)*k;this.cam.y+=(this.player.y-this.cam.y)*k;
  this.draw();this.frame=requestAnimationFrame(x=>this.tick(x));
 }
 draw(){const c=this.c;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,this.width,this.height);c.save();c.translate(this.width/2,this.height/2);c.scale(this.zoom,this.zoom);c.translate(-this.cam.x,-this.cam.y);c.drawImage(this.terrain,0,0);
 // Animated water glints: environment changes as the pond is restored.
 const pondComplete=this.events.completed('pond');for(let i=0;i<8;i++){const a=this.elapsed*.45+i*1.7,x=1420+Math.cos(a)*110,y=770+Math.sin(a*1.3)*75;ellipse(c,x,y,11,3,pondComplete?'#fffad0a3':'#d4e3d893');}
 // Location-dependent living inhabitants.
 const butterflyX=495+Math.cos(this.elapsed*.8)*70,butterflyY=250+Math.sin(this.elapsed*.9)*29;
 if(this.meadow.active&&this.meadow.stage==='track'){ellipse(c,butterflyX,butterflyY,40,40,'#fff7df2c','#fff7ddbd',3);}
 butterfly(c,butterflyX,butterflyY,.9,this.elapsed);
 if(this.meadow.active||this.events.completed('meadow')){
  MEADOW_PLOTS.forEach((p,i)=>{
   const planted=this.meadow.active?this.meadow.planted.has(i):this.events.completed('meadow');
   ellipse(c,p.x,p.y+17,44,19,'#81976550');ellipse(c,p.x,p.y,39,24,planted?'#839d61':'#a67c54',planted?'#a8c97c':'#f9e4a9',4);
   if(planted){c.strokeStyle='#4e8750';c.lineWidth=4;c.beginPath();c.moveTo(p.x,p.y+5);c.lineTo(p.x,p.y-34);c.stroke();for(const side of [-1,1])ellipse(c,p.x+side*12,p.y-17,14,6,'#6d9f5f');flower(c,p.x,p.y-45,.45);}
   else {text(c,'+',p.x,p.y+9,32,'#fff2c4');if(this.meadow.stage==='plant'){text(c,'MILKWEED',p.x,p.y-40,11,'#3f6442');}}
  });
 }
 text(c,'🐕',438,906+Math.sin(this.elapsed*2)*3,48);
 text(c,'🐸',1518,808+Math.sin(this.elapsed*2)*2,40);
 if(this.events.completed('meadow'))for(let i=0;i<6;i++)flower(c,390+i*28,363+Math.sin(i*2)*12,.8);
 if(this.events.completed('forest'))for(let i=0;i<3;i++)tree(c,1240+i*50,400,.42);
 if(this.events.completed('fungi'))for(let i=0;i<4;i++)mushroom(c,760+i*44,1162,.67);
 for(const z of zones){const h={x:z.x,y:z.y+52};let bop=Math.sin(this.elapsed*3+z.x)*3;const done=this.events.completed(z.id);ellipse(c,h.x,h.y+23,19,6,'#36533b25');ellipse(c,h.x,h.y+bop,23,23,done?'#81ab79':'#f8efc7','#fffdf0',3);text(c,done?'✓':'✦',h.x,h.y+7+bop,20,done?'#fff':'#a67542');if(distance(this.player,h)<220){roundRect(c,h.x-77,h.y-62+bop,154,28,12,'#fffdf0f0');text(c,z.name,h.x,h.y-44+bop,12,'#335844');}}
 // Player sprite: top-down illustrated field explorer.
 const p=this.player;ellipse(c,p.x+4,p.y+23,26,13,'#23482e61');c.save();c.translate(p.x,p.y);let stride=this.walking?Math.sin(this.elapsed*13)*6:0;roundRect(c,-12,7+stride,10,24,5,'#416c72');roundRect(c,5,7-stride,10,24,5,'#416c72');ellipse(c,-7,30+stride,8,5,'#473d37');ellipse(c,10,30-stride,8,5,'#473d37');roundRect(c,-19,-17,38,37,13,'#df9c5a','#b86e40',2);roundRect(c,13,-12,15,30,7,'#7aa78c');ellipse(c,0,-32,18,19,'#d69f77');ellipse(c,0,-45,23,10,'#547866');roundRect(c,-14,-58,28,15,8,'#456d5b');ellipse(c,-7,-32,2,2,'#324d43');ellipse(c,7,-32,2,2,'#324d43');c.restore();
 c.restore();}
 destroy(){cancelAnimationFrame(this.frame);}
}
