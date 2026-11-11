// Original, lightweight 3D geometry for Living Earth. No stock model or third-party asset.
// The wings are hinged polygons in 3D, projected onto a canvas so phones need no WebGL.
const FOREWING=[[.08,.25],[.37,.63],[1.13,1.52],[1.82,1.55],[2.12,1.1],[2.04,.47],[1.52,.14],[.38,.03]];
const HINDWING=[[.08,.12],[.76,.28],[1.51,.18],[1.86,-.53],[1.56,-1.11],[.85,-1.28],[.25,-.79],[.08,-.2]];
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));

export class ButterflyViewer {
  constructor(canvas){
    this.canvas=canvas;this.ctx=canvas.getContext('2d');this.yaw=-.2;this.pitch=-.18;this.zoom=1;
    this.start=performance.now();this.pointer=null;this.destroyed=false;
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.handleDown=e=>{this.pointer={x:e.clientX,y:e.clientY};canvas.setPointerCapture?.(e.pointerId);};
    this.handleMove=e=>{if(!this.pointer)return;const dx=e.clientX-this.pointer.x,dy=e.clientY-this.pointer.y;
      this.yaw+=dx*.012;this.pitch=clamp(this.pitch+dy*.009,-1.17,1.17);this.pointer={x:e.clientX,y:e.clientY};};
    this.handleUp=()=>{this.pointer=null;};
    this.handleWheel=e=>{e.preventDefault();this.zoom=clamp(this.zoom+(e.deltaY<0?.1:-.1),.65,1.6);};
    this.handleKey=e=>{if(e.key==='ArrowLeft')this.rotate(-.22);if(e.key==='ArrowRight')this.rotate(.22);if(e.key==='+'||e.key==='=')this.scale(.12);if(e.key==='-')this.scale(-.12);};
    canvas.addEventListener('pointerdown',this.handleDown);canvas.addEventListener('pointermove',this.handleMove);
    canvas.addEventListener('pointerup',this.handleUp);canvas.addEventListener('pointercancel',this.handleUp);
    canvas.addEventListener('lostpointercapture',this.handleUp);canvas.addEventListener('wheel',this.handleWheel,{passive:false});
    canvas.addEventListener('keydown',this.handleKey);
    this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(canvas);this.resize();
    this.loop=this.loop.bind(this);this.frame=requestAnimationFrame(this.loop);
  }
  rotate(amount){this.yaw+=amount;}
  scale(amount){this.zoom=clamp(this.zoom+amount,.65,1.6);}
  resize(){const bounds=this.canvas.getBoundingClientRect();if(!bounds.width||!bounds.height)return;
    this.dpr=Math.min(devicePixelRatio||1,2);this.w=bounds.width;this.h=bounds.height;
    this.canvas.width=Math.round(this.w*this.dpr);this.canvas.height=Math.round(this.h*this.dpr);}
  project(point,side=0,flap=0){
    let [x,y,z]=point;if(side){const d=Math.abs(x);x=side*d*Math.cos(flap);z=d*Math.sin(flap);}
    const cy=Math.cos(this.yaw),sy=Math.sin(this.yaw),cx=Math.cos(this.pitch),sx=Math.sin(this.pitch);
    const xx=x*cy+z*sy,zz=z*cy-x*sy,yy=y*cx-zz*sx,depth=y*sx+zz*cx;
    const focal=Math.min(this.w*.84,this.h*2.28)*this.zoom/(6.5-depth);
    return {x:this.w/2+xx*focal,y:this.h/2-yy*focal+12,z:depth,unit:focal};
  }
  line(a,b,color,width=2){const c=this.ctx;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke();}
  wing(points,side,flap,fore){
    const c=this.ctx,projection=points.map(([x,y])=>this.project([x,y,0],side,flap));
    c.beginPath();projection.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();
    c.fillStyle=fore?'#d97029':'#de812c';c.strokeStyle='#1a2924';c.lineJoin='round';
    c.lineWidth=clamp(projection[0].unit*.115,3.5,14);c.fill();c.stroke();
    const base=this.project([.12,fore?.25:-.07,0],side,flap);
    const veins=fore?[2,3,4,5,6]:[2,3,4,5,6];
    for(const index of veins){const p=projection[index];this.line(base,p,'#332f26b5',clamp(base.unit*.02,1,3));}
    // Short pale marks around the dark wing margin, distinctive of monarchs.
    const spots=fore?[[2,3,.24],[3,4,.22],[4,5,.27],[5,6,.35]]:[[2,3,.25],[3,4,.25],[4,5,.27],[5,6,.35]];
    for(const [a,b,t] of spots){const p=projection[a],q=projection[b],x=p.x*(1-t)+q.x*t,y=p.y*(1-t)+q.y*t;
      c.beginPath();c.ellipse(x,y,clamp(base.unit*.046,2,6),clamp(base.unit*.027,1.6,4),0,0,Math.PI*2);c.fillStyle='#f6edcb';c.fill();}
    if(fore){const spot=this.project([1.78,.98,0],side,flap);c.beginPath();c.ellipse(spot.x,spot.y,clamp(base.unit*.035,2,5),clamp(base.unit*.035,2,5),0,0,Math.PI*2);c.fillStyle='#f6edcb';c.fill();}
    return projection.reduce((a,p)=>a+p.z,0)/projection.length;
  }
  body(){
    const c=this.ctx;
    // Legs and antennae sit at different depths, giving the specimen real parallax.
    for(const side of [-1,1]){
      for(const y of [-.14,.08,.32]){
        const a=this.project([side*.055,y,-.025]),b=this.project([side*.27,y-.1,.09]),tip=this.project([side*.39,y-.37,.14]);
        this.line(a,b,'#282b23',clamp(a.unit*.025,1.2,3));this.line(b,tip,'#282b23',clamp(a.unit*.016,1,2));
      }
      const root=this.project([side*.05,.73,0]),mid=this.project([side*.22,1.11,.08]),tip=this.project([side*.4,1.22,.03]);
      this.line(root,mid,'#242e2b',clamp(root.unit*.026,1.4,3.2));this.line(mid,tip,'#242e2b',clamp(root.unit*.02,1,2.2));
      c.beginPath();c.arc(tip.x,tip.y,clamp(root.unit*.03,2,4),0,Math.PI*2);c.fillStyle='#242e2b';c.fill();
    }
    const tail=this.project([0,-.89,.12]),middle=this.project([0,-.19,.17]),thorax=this.project([0,.39,.2]),head=this.project([0,.75,.2]);
    c.beginPath();c.moveTo(tail.x-4,tail.y);c.quadraticCurveTo(middle.x-11,middle.y,middle.x-9,middle.y);
    c.lineTo(thorax.x-9,thorax.y);c.quadraticCurveTo(thorax.x,thorax.y-14,thorax.x+9,thorax.y);
    c.lineTo(middle.x+9,middle.y);c.quadraticCurveTo(tail.x+5,tail.y,tail.x-4,tail.y);
    c.fillStyle='#202b29';c.fill();
    for(const y of [-.62,-.48,-.32]){const p=this.project([0,y,.22]);c.beginPath();c.ellipse(p.x,p.y,3,2,0,0,Math.PI*2);c.fillStyle='#d3c7a9';c.fill();}
    c.beginPath();c.ellipse(head.x,head.y,clamp(head.unit*.11,6,13),clamp(head.unit*.105,6,13),0,0,Math.PI*2);c.fillStyle='#1b2422';c.fill();
    for(const side of [-1,1]){const p=this.project([side*.06,.72,.27]);c.beginPath();c.arc(p.x,p.y,2,0,Math.PI*2);c.fillStyle='#e2d4a9';c.fill();}
  }
  draw(t){
    if(!this.ctx||!this.w||!this.h)return;
    const c=this.ctx;c.setTransform(this.dpr,0,0,this.dpr,0,0);
    const bg=c.createLinearGradient(0,0,this.w,this.h);bg.addColorStop(0,'#eaf4e5');bg.addColorStop(1,'#f9f2dc');c.fillStyle=bg;c.fillRect(0,0,this.w,this.h);
    c.save();c.translate(this.w/2,this.h*.81);c.scale(1,.22);c.beginPath();c.arc(0,0,Math.min(this.w*.34,175),0,Math.PI*2);c.fillStyle='#759f7c26';c.fill();c.restore();
    const flap=this.reduced?.05:Math.sin(t*.005)*.32+.12;
    const sides=[-1,1];const pieces=[];
    for(const side of sides){for(const [shape,fore] of [[HINDWING,false],[FOREWING,true]]){
      const depth=shape.reduce((a,[x,y])=>a+this.project([x,y,0],side,flap).z,0)/shape.length;
      pieces.push({depth,draw:()=>this.wing(shape,side,flap,fore)});
    }}
    pieces.sort((a,b)=>a.depth-b.depth).forEach(p=>p.draw());this.body();
  }
  loop(t){if(this.destroyed)return;this.draw(t-this.start);this.frame=requestAnimationFrame(this.loop);}
  destroy(){this.destroyed=true;cancelAnimationFrame(this.frame);this.observer.disconnect();const c=this.canvas;
    c.removeEventListener('pointerdown',this.handleDown);c.removeEventListener('pointermove',this.handleMove);
    c.removeEventListener('pointerup',this.handleUp);c.removeEventListener('pointercancel',this.handleUp);
    c.removeEventListener('lostpointercapture',this.handleUp);c.removeEventListener('wheel',this.handleWheel);
    c.removeEventListener('keydown',this.handleKey);}
}
