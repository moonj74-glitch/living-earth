const T=window.THREE;
const mats=new Map(),geos=new Map();
// Plain colours (the usual case) key on the colour alone; only real extras are serialised.
export function material(color,extra){const key=extra&&Object.keys(extra).length?color+JSON.stringify(extra):color;if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color,roughness:.85,...(extra||{})}));return mats.get(key);}
function geometry(kind){if(!geos.has(kind)){geos.set(kind,kind==='sphere'?new T.SphereGeometry(1,16,12):kind==='box'?new T.BoxGeometry(1,1,1):new T.CylinderGeometry(1,1,1,16));}return geos.get(kind);}
export function part(parent,kind,color,pos=[0,0,0],scale=[1,1,1],extra={}){const m=new T.Mesh(geometry(kind),material(color,extra));m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
export function ball(parent,color,pos,scale){return part(parent,'sphere',color,pos,scale);}
export function box(parent,color,pos,scale){return part(parent,'box',color,pos,scale);}
export function cylinder(parent,color,pos,scale){return part(parent,'cylinder',color,pos,scale);}
export function stick(parent,a,b,r,color){const v1=new T.Vector3(...a),v2=new T.Vector3(...b),m=cylinder(parent,color,v1.clone().add(v2).multiplyScalar(.5).toArray(),[r,v1.distanceTo(v2),r]);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v2.sub(v1).normalize());return m;}
// Tori are shared by size so shelf dolls and wheelbarrows rebuilt on sync do not leak GPU buffers.
function torus(r,tube,radial=8,tubular=48){const key='torus:'+[r,tube,radial,tubular];if(!geos.has(key))geos.set(key,new T.TorusGeometry(r,tube,radial,tubular));return geos.get(key);}
export function ring(parent,color,r,tube,y=0){const m=new T.Mesh(torus(r,tube),material(color));m.rotation.x=-Math.PI/2;m.position.y=y;parent.add(m);return m;}
export function creature(type,{doll=false,scale=1,variant=null}={}){
 const root=new T.Group();root.userData.kind=type;const moving={};
 if(type==='monarch'){
  for(const side of [-1,1]){const wing=new T.Group();root.add(wing);moving[side<0?'left':'right']=wing;wing.position.x=side*.07;
   for(const [x,z,sx,sz] of [[.68,-.38,.72,.9],[.52,.52,.54,.58]]){
    ball(wing,'#262a29',[side*x,0,z],[sx,.055,sz]);ball(wing,'#e78a39',[side*(x+.015),.048,z],[sx*.82,.022,sz*.83]);
    for(let i=0;i<7;i++){const a=i/6*Math.PI*1.5-.5;ball(wing,'#fff4d4',[side*(x+Math.cos(a)*sx*.9),.055,z+Math.sin(a)*sz*.9],[.045,.015,.045]);}
    for(const a of [-.6,0,.6])stick(wing,[side*.13,.073,z<0?-.08:.18],[side*(x+sx*.58),.073,z+a*sz],.018,'#353029');
   }
  }
  ball(root,'#30322a',[0,.06,0],[.105,.12,.75]);ball(root,'#272b26',[0,.08,-.8],[.13,.13,.14]);for(const s of [-1,1]){stick(root,[s*.06,.1,-.87],[s*.22,.2,-1.15],.014,'#2e3528');ball(root,'#30322a',[s*.22,.2,-1.15],[.035,.035,.035]);}
 }else if(type==='frog'){
  ball(root,'#71a451',[0,.43,.08],[.6,.43,.62]);ball(root,'#dce6a0',[0,.4,-.27],[.47,.3,.32]);ball(root,'#80b55e',[0,.69,-.33],[.59,.32,.43]);
  for(const s of [-1,1]){ball(root,'#65994d',[s*.46,.24,.43],[.31,.21,.36]);ball(root,'#7caf57',[s*.52,.10,-.14],[.25,.095,.35]);stick(root,[s*.35,.43,-.15],[s*.45,.12,-.45],.10,'#72a454');for(let i=0;i<3;i++)ball(root,'#7caf57',[s*(.38+i*.085),.09,-.55],[.055,.035,.15]);ball(root,'#8dbd65',[s*.32,.93,-.48],[.22,.24,.20]);ball(root,'#f9f6cb',[s*.32,1.01,-.63],[.155,.16,.09]);ball(root,'#243d28',[s*.32,1.025,-.705],[.078,.10,.035]);ball(root,'#fffbe1',[s*.29,1.07,-.735],[.026,.03,.015]);}
  stick(root,[-.18,.63,-.71],[.18,.63,-.71],.018,'#4d7741');for(const p of [[-.2,.78,.25],[.22,.76,.3],[0,.84,.45]])ball(root,'#54883c',p,[.09,.025,.08]);
 }else if(type==='dog'){
  ball(root,'#cf9458',[0,.69,.2],[.4,.43,.77]);ball(root,'#ebc48c',[0,1.1,-.5],[.43,.45,.42]);ball(root,'#f5dfb5',[0,.97,-.83],[.32,.23,.26]);ball(root,'#3c3930',[0,1.06,-1.05],[.13,.09,.07]);
  for(const s of [-1,1]){ball(root,'#9e6d43',[s*.38,1.05,-.39],[.18,.4,.21]);ball(root,'#3b382b',[s*.18,1.23,-.86],[.045,.055,.03]);ball(root,'#fff3d3',[s*.17,1.245,-.882],[.012,.015,.009]);for(const z of [-.25,.65]){ball(root,'#d39d62',[s*.27,.28,z],[.16,.33,.17]);ball(root,'#f0d3a3',[s*.27,.09,z-.05],[.18,.10,.23]);}}
  const collar=ring(root,'#619b8b',.36,.052,0);collar.rotation.x=0;collar.position.set(0,.91,-.56);ball(root,'#e8b951',[0,.64,-.72],[.08,.09,.035]);const tail=new T.Group();tail.position.set(0,.83,.8);stick(tail,[0,0,0],[0,.45,.32],.10,'#c28c56');ball(tail,'#f0cf98',[0,.46,.33],[.11,.13,.13]);root.add(tail);moving.tail=tail;
 }else if(type==='oak'){
  cylinder(root,'#9c7350',[0,.7,0],[.16,1.4,.16]);for(const [x,y,z,s] of [[0,1.6,0,.8],[-.55,1.7,0,.55],[.5,1.9,.13,.6],[0,2.25,-.13,.57],[.15,1.8,-.5,.55]])ball(root,'#73965c',[x,y,z],[s,s*.9,s]);
  for(const s of [-1,1])stick(root,[0,.6,0],[s*.45,1.4,.1],.08,'#9c7350');
 }else if(type==='mushroom'){
  for(const [x,z,s] of [[0,0,1],[-.42,.22,.65],[.42,.3,.55]]){cylinder(root,'#e6d7b1',[x,.35*s,z],[.11*s,.7*s,.11*s]);ball(root,'#a8753b',[x,.76*s,z],[.56*s,.21*s,.5*s]);ball(root,'#cc9b53',[x,.8*s,z],[.5*s,.19*s,.45*s]);cylinder(root,'#ead8a6',[x,.68*s,z],[.46*s,.035,.41*s]);for(let i=0;i<5;i++){let a=i*2.4;ball(root,'#d9b779',[x+Math.cos(a)*.28*s,.97*s,z+Math.sin(a)*.24*s],[.035*s,.008,.04*s]);}}
 }else if(type==='wheelbarrow'){
  root.add(wheelbarrowModel());const sprout=creature('oak',{scale:.35});sprout.position.set(0,.67,0);root.add(sprout);
 }else if(type==='acorn'){
  ball(root,'#bd8d52',[0,.53,0],[.45,.58,.45]);ball(root,'#8f704b',[0,.91,0],[.48,.22,.48]);stick(root,[0,1,0],[.1,1.25,0],.055,'#7b613f');for(let i=0;i<12;i++){let a=i*Math.PI*2/12;ball(root,'#aa8759',[Math.cos(a)*.39,.94,Math.sin(a)*.39],[.09,.055,.08]);}
 }else if(type==='windbreak'){
  box(root,'#b59667',[0,.12,0],[1.65,.24,1.1]);for(let i=0;i<3;i++){const x=-.52+i*.52;stick(root,[x,.2,0],[x,.95,0],.045,'#8e7149');ball(root,'#8daa6b',[x,1.03,0],[.31,.4,.25]);}for(let i=0;i<6;i++)stick(root,[-.67+i*.26,.25,.36],[-.67+i*.26,.55,.36],.035,'#9eb677');
 }else if(type==='otter'){
  ball(root,'#9b7857',[0,.4,.15],[.36,.32,.8]);ball(root,'#aa8865',[0,.64,-.65],[.35,.3,.35]);ball(root,'#dbc39b',[0,.53,-.94],[.25,.17,.15]);ball(root,'#423c32',[0,.6,-1.05],[.075,.06,.055]);for(const q of [-1,1]){ball(root,'#886949',[q*.27,.86,-.62],[.10,.11,.09]);ball(root,'#333c32',[q*.15,.75,-.92],[.035,.04,.025]);for(const z of [-.25,.65])ball(root,'#856947',[q*.33,.16,z],[.22,.11,.2]);for(const y of [.50,.57])stick(root,[q*.13,y,-1],[q*.42,y+.025,-1.04],.009,'#e4d7b8');}ball(root,'#8c6a49',[0,.19,1.02],[.2,.12,.61]);
 }else if(type==='saguaro-seedling'){
  // A young saguaro is a small ribbed column: no arms or flowers for many decades.
  cylinder(root,'#6f9a62',[0,.11,0],[.075,.22,.075]);ball(root,'#7ea86d',[0,.22,0],[.075,.05,.075]);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;cylinder(root,'#628a56',[Math.cos(a)*.068,.11,Math.sin(a)*.068],[.016,.2,.016]);}
 }else if(type==='saguaro'){
  cylinder(root,'#6f9a62',[0,.75,0],[.26,1.5,.26]);ball(root,'#7ea86d',[0,1.5,0],[.26,.2,.26]);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;cylinder(root,'#628a56',[Math.cos(a)*.24,.75,Math.sin(a)*.24],[.035,1.42,.035]);}
  for(const s of [-1,1]){const h=s<0?.75:.95;stick(root,[s*.2,h,0],[s*.5,h,0],.13,'#6f9a62');cylinder(root,'#6f9a62',[s*.5,h+.28,0],[.13,.56,.13]);ball(root,'#7ea86d',[s*.5,h+.56,0],[.13,.1,.13]);}
  for(const [x,z] of [[0,.05],[.12,-.1],[-.1,-.08]])ball(root,'#f3e3b0',[x,1.66,z],[.07,.05,.07]);
 }else if(type==='polarbear'){
  ball(root,'#f3eedf',[0,.62,.15],[.55,.48,.9]);ball(root,'#f6f2e6',[0,.86,-.72],[.33,.31,.36]);ball(root,'#ece5d2',[0,.78,-1.02],[.19,.15,.2]);ball(root,'#2f2d2a',[0,.83,-1.2],[.07,.06,.05]);
  for(const s of [-1,1]){ball(root,'#ebe4d0',[s*.22,1.12,-.66],[.09,.09,.06]);ball(root,'#2f2d2a',[s*.13,.98,-.98],[.035,.04,.025]);for(const z of [-.4,.6]){ball(root,'#eee8d8',[s*.3,.3,z],[.18,.33,.2]);ball(root,'#e4dcc6',[s*.3,.06,z-.04],[.2,.08,.25]);}}ball(root,'#efe9da',[0,.78,1.02],[.12,.11,.1]);
 }else if(type==='tortoise'){
  ball(root,'#9b8058',[0,.34,0],[.62,.36,.78]);for(const [x,z] of [[0,0],[-.28,-.25],[.28,-.25],[-.28,.28],[.28,.28]])ball(root,'#b29467',[x,.6,z],[.17,.05,.19]);cylinder(root,'#c3ad83',[0,.1,0],[.64,.1,.8]);
  ball(root,'#a69373',[0,.28,-.9],[.17,.15,.22]);for(const s of [-1,1]){ball(root,'#2f2d27',[s*.09,.34,-1.03],[.025,.03,.02]);for(const z of [-.45,.45])ball(root,'#a69373',[s*.5,.1,z],[.14,.12,.16]);}
 }else if(type==='seal'){
  ball(root,'#7c8790',[0,.22,0],[.32,.28,.55]);ball(root,'#8c97a0',[0,.36,-.42],[.22,.2,.22]);for(const s of [-1,1])ball(root,'#2b3035',[s*.08,.42,-.6],[.03,.035,.02]);
 }else if(type==='museum'||type==='turtle'){
  ball(root,'#5c957c',[0,.34,.08],[.67,.29,.75]);ball(root,'#e4d5a2',[0,.23,.08],[.62,.13,.69]);ball(root,'#83ae77',[0,.42,-.8],[.25,.22,.34]);for(const s of [-1,1]){ball(root,'#233d32',[s*.15,.5,-1.02],[.035,.04,.025]);for(const z of [-.38,.55]){const flipper=ball(root,'#76a477',[s*.68,.22,z],[.41,.09,.19]);flipper.rotation.y=s*(z<0?.5:-.5);}}for(const [x,z] of [[0,0],[-.34,-.18],[.34,-.18],[-.26,.34],[.26,.34]])ball(root,'#7fa381',[x,.6,z],[.18,.035,.22]);
 }
 if(doll&&type==='monarch'){const pose=new T.Group();while(root.children.length)pose.add(root.children[0]);pose.rotation.x=Math.PI/2;pose.position.y=.8;root.add(pose);}
 if(doll){const base=cylinder(root,'#e9d5ab',[0,-.035,0],[.75,.12,.75]);base.receiveShadow=true;if(variant==='nectar')flower(root,.45,.35,'#e8ad7b',.9);if(variant==='log')box(root,'#9c7b56',[0,.12,0],[1.3,.22,.85]);if(variant==='comfort'){cylinder(root,'#87b5ac',[.48,.06,-.6],[.24,.13,.24]);cylinder(root,'#b6d4c9',[.48,.14,-.6],[.18,.02,.18]);}root.scale.setScalar(scale*.62);}else root.scale.setScalar(scale);
 root.userData.animate=(t,motion=1)=>{if(type==='monarch'){moving.left.rotation.z=.3+Math.sin(t*7)*.6*motion;moving.right.rotation.z=-.3-Math.sin(t*7)*.6*motion;if(!doll)root.rotation.x=Math.sin(t*.9)*.05*motion;}if(moving.tail)moving.tail.rotation.z=Math.sin(t*7)*.35*motion;if(type==='frog')root.scale.y=scale*(doll?.62:1)*(1+Math.sin(t*2.5)*.025*motion);};return root;
}
export function explorer(){const root=new T.Group();const limbs=[];
 ball(root,'#e3a067',[0,.9,0],[.3,.42,.23]);ball(root,'#ebbb94',[0,1.5,0],[.3,.32,.28]);ball(root,'#6b5540',[0,1.58,.06],[.31,.29,.25]);ball(root,'#eac194',[0,1.48,-.16],[.265,.25,.14]);
 cylinder(root,'#e8bb70',[0,1.73,0],[.42,.065,.42]);cylinder(root,'#cf9e59',[0,1.85,.02],[.28,.23,.27]);cylinder(root,'#8a7853',[0,1.77,.02],[.285,.045,.275]);
 for(const s of [-1,1]){ball(root,'#493f31',[s*.1,1.51,-.286],[.022,.029,.015]);const arm=new T.Group();arm.position.set(s*.31,1.12,0);ball(arm,'#e3a067',[0,-.19,0],[.1,.25,.11]);ball(arm,'#e8b68c',[0,-.42,0],[.11,.1,.1]);root.add(arm);limbs.push(arm);const leg=new T.Group();leg.position.set(s*.14,.61,0);ball(leg,'#567d79',[0,-.2,0],[.115,.28,.125]);ball(leg,'#675548',[0,-.43,-.07],[.14,.11,.21]);root.add(leg);limbs.push(leg);}
 box(root,'#7c9d71',[0,1,.28],[.46,.48,.20]);ball(root,'#b8c397',[0,.9,.4],[.17,.14,.06]);root.userData.animate=(t,walking,motion=1)=>{limbs.forEach((l,i)=>l.rotation.x=walking?Math.sin(t*10+(i%3)*Math.PI)*.45:motion?Math.sin(t*1.8)*.025:0);root.position.y=walking?Math.abs(Math.sin(t*10))*.05:0;};return root;
}
export function flower(parent,x,z,color='#e5a75d',size=1){const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(size);stick(g,[0,0,0],[0,.43,0],.025,'#6e9553');for(let i=0;i<5;i++){const a=i/5*Math.PI*2;ball(g,color,[Math.cos(a)*.13,.46,Math.sin(a)*.13],[.12,.045,.12]);}ball(g,'#f0d786',[0,.49,0],[.09,.035,.09]);ball(g,'#82a35a',[.08,.22,0],[.14,.025,.055]);parent.add(g);return g;}
export function tree(parent,x,z,size=1,pine=false){const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(size);cylinder(g,'#a7845c',[0,1,0],[.17,2,.17]);if(pine){for(let i=0;i<3;i++){const cone=new T.Mesh(new T.ConeGeometry(1.2-i*.23,1.7,7),material(['#5c8162','#709873','#86aa7b'][i]));cone.position.y=1.5+i*.65;cone.castShadow=true;g.add(cone);}}else{for(const [xx,yy,zz,s] of [[0,2,0,1.2],[-.7,2.4,0,.95],[.65,2.3,.2,.95],[0,3,-.1,.9]])ball(g,['#74945c','#86a86d','#92b573','#a0bd7a'][Math.floor(yy*10)%4],[xx,yy,zz],[s,s*.9,s]);}parent.add(g);return g;}
export function toolModel(id){const g=new T.Group();if(id==='shovel'){stick(g,[0,.45,0],[0,-.65,0],.035,'#b18a58');const grip=ring(g,'#8e704b',.12,.026,.49);grip.rotation.x=0;ball(g,'#81978c',[0,-.77,0],[.19,.26,.055]);box(g,'#718a7a',[0,-.60,0],[.35,.05,.07]);}else if(id==='binoculars'){for(const x of [-.11,.11]){const t=cylinder(g,'#5d6b62',[x,0,0],[.085,.26,.085]);t.rotation.x=Math.PI/2;const l=cylinder(g,'#a9c4c8',[x,0,-.135],[.07,.012,.07]);l.rotation.x=Math.PI/2;}box(g,'#46524a',[0,0,0],[.12,.06,.1]);}else if(id==='icedrill'){stick(g,[0,.45,0],[0,-.75,0],.035,'#8f9aa0');stick(g,[-.28,.45,0],[.28,.45,0],.04,'#c27a4e');for(let i=0;i<7;i++){const y=-.15-i*.09;stick(g,[-.1,y,0],[.1,y-.05,0],.025,'#b3bec4');}ball(g,'#6d777c',[0,-.78,0],[.04,.06,.04]);}else{cylinder(g,'#83aca4',[0,-.06,0],[.23,.34,.23]);const h=ring(g,'#6f9b92',.2,.035,.2);h.rotation.x=0;stick(g,[0,-.1,-.1],[0,.05,-.47],.055,'#83aca4');ball(g,'#cadcce',[0,.05,-.49],[.11,.055,.055]);}return g;}
export function wheelbarrowModel(){const g=new T.Group();box(g,'#7c9a80',[0,.55,0],[.85,.15,1.05]);for(const x of [-.46,.46])box(g,'#8eaa8d',[x,.74,0],[.08,.4,1.1]);box(g,'#8eaa8d',[0,.74,-.55],[.92,.4,.08]);for(const x of [-.3,.3]){stick(g,[x,.48,-.4],[x,.82,1.05],.04,'#a4875f');stick(g,[x,.5,.35],[x,.04,.42],.035,'#6c8271');}const wheel=new T.Mesh(torus(.27,.07,8,16),material('#596653'));wheel.rotation.y=Math.PI/2;wheel.position.set(0,.28,-.68);g.add(wheel);stick(g,[-.21,.28,-.68],[.21,.28,-.68],.04,'#9ba58d');const load=ball(g,'#a78959',[0,.78,0],[.39,.22,.46]);load.visible=false;g.userData.loadMesh=load;g.userData.wheel=wheel;return g;}
