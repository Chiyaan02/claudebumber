// ===== Procedural toon bumper cars + story timelines + collision + VFX =====
const T=THREE, D=Math.PI/180;
const toon=c=>new T.MeshToonMaterial({color:c});
function part(g,geo,col,pos,rot,sc,outline=true){
  const m=new T.Mesh(geo,toon(col)); m.position.set(...pos); if(rot)m.rotation.set(...rot); if(sc)m.scale.set(...sc); g.add(m);
  if(outline){const o=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x111111,side:T.BackSide}));o.scale.setScalar(1.08);m.add(o);}
  return m;
}
function numTex(col){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  x.fillStyle='#fff';x.beginPath();x.arc(64,64,60,0,7);x.fill();x.fillStyle=col;x.font='bold 96px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('3',64,70);
  return new T.CanvasTexture(c);}
function makeCar(col,css){
  const g=new T.Group(), Y=0xffc61a, K=0x2a2a2a;
  part(g,new T.TorusGeometry(.16,.03,10,28),K,[0,.04,0],[Math.PI/2,0,0],[1,1.25,1]);          // black bumper ring
  part(g,new T.SphereGeometry(1,24,16),col,[0,.07,0],null,[.15,.07,.2]);                       // rounded body
  part(g,new T.BoxGeometry(.1,.04,.02),Y,[0,.07,.2]);                                          // yellow grille
  [-.06,.06].forEach(x=>part(g,new T.SphereGeometry(.018,10,8),0xffffff,[x,.08,.19],null,null,false)); // headlights
  g.userData.btn=[-1,1].map(s=>part(g,new T.CapsuleGeometry(.02,.07,6,10),Y,[s*.15,.07,.02],[Math.PI/2,0,0])); // SECRET yellow buttons
  [[-.13,.11],[.13,.11],[-.13,-.11],[.13,-.11]].forEach(([x,z])=>part(g,new T.CylinderGeometry(.035,.035,.03,14),0x222222,[x,.035,z],[0,0,Math.PI/2]));
  part(g,new T.BoxGeometry(.16,.06,.03),Y,[0,.15,-.13]);                                       // yellow spoiler/seat back
  const deco=new T.Mesh(new T.PlaneGeometry(.09,.09),new T.MeshBasicMaterial({map:numTex(css),transparent:true}));
  deco.rotation.x=-Math.PI/2.4;deco.position.set(0,.135,.1);g.add(deco);
  const d=new T.Group();d.position.set(0,.1,-.05);g.add(d);                                    // cat driver
  part(d,new T.CylinderGeometry(.04,.05,.07,12),col,[0,.03,0]);
  part(d,new T.SphereGeometry(.055,16,12),0x1b1b1b,[0,.1,0]);                                  // black cat head
  part(d,new T.SphereGeometry(.062,16,12,0,Math.PI*2,0,Math.PI*.55),col,[0,.105,-.005]);       // helmet
  part(d,new T.BoxGeometry(.08,.025,.02),0x333333,[0,.12,.05],null,null,false);                // visor
  [-1,1].forEach(s=>{part(d,new T.SphereGeometry(.012,8,8),0xffd23f,[s*.022,.09,.05],null,null,false);
    part(d,new T.CylinderGeometry(.018,.018,.02,10),0x222222,[s*.06,.1,0],[0,0,Math.PI/2]);});
  g.userData.drv=d; return g;
}
// ---- VFX ----
function wordSprite(txt,fill='#ff7a00'){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  x.beginPath();for(let i=0;i<24;i++){const r=i%2?70:120,a=i/24*Math.PI*2;x.lineTo(128+r*Math.cos(a),128+r*Math.sin(a));}
  x.closePath();x.fillStyle=fill;x.fill();x.lineWidth=6;x.stroke();x.fillStyle='#ffe14a';x.beginPath();x.arc(128,128,62,0,7);x.fill();
  x.font='bold 46px Arial';x.textAlign='center';x.textBaseline='middle';x.lineWidth=8;x.strokeStyle='#fff';x.strokeText(txt,128,130);x.fillStyle='#111';x.fillText(txt,128,130);
  return new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:false}));}
function fxBurst(S,p,n,cols,spd,size,grav=2,life=.8,geo){for(let i=0;i<n;i++){
  const m=new T.Mesh(geo||new T.OctahedronGeometry(size),new T.MeshBasicMaterial({color:cols[i%cols.length],transparent:true}));
  m.position.copy(p);const v=new T.Vector3(Math.random()-.5,Math.random()*.8+.3,Math.random()-.5).normalize().multiplyScalar(spd*(.5+Math.random()));
  S.root.add(m);S.fx.push({m,life,age:0,upd(dt,a){v.y-=grav*dt;m.position.addScaledVector(v,dt);m.rotation.x+=dt*8;m.material.opacity=1-a/life;}});}}
function fxSmoke(S,p,n=6,s=.05){for(let i=0;i<n;i++){const m=new T.Mesh(new T.SphereGeometry(s,10,8),new T.MeshToonMaterial({color:0xf2eadb,transparent:true}));
  m.position.copy(p).add(new T.Vector3((Math.random()-.5)*.15,Math.random()*.05,(Math.random()-.5)*.15));S.root.add(m);
  S.fx.push({m,life:1,age:0,upd(dt,a){m.scale.setScalar(1+a*2.5);m.position.y+=dt*.12;m.material.opacity=1-a;}});}}
function fxWord(S,p,txt,col){const s=wordSprite(txt,col);s.position.copy(p).add(new T.Vector3(0,.25,0));S.root.add(s);
  S.fx.push({m:s,life:1.1,age:0,upd(dt,a){const k=a<.15?a/.15:1;s.scale.setScalar(.35*k*(1+.15*Math.sin(a*30)));s.material.opacity=a>.8?(1.1-a)/.3:1;}});}
function fxFlash(S,p){const m=new T.Mesh(new T.SphereGeometry(.05,16,12),new T.MeshBasicMaterial({color:0xfff6a0,transparent:true}));m.position.copy(p);S.root.add(m);
  S.fx.push({m,life:.35,age:0,upd(dt,a){m.scale.setScalar(1+a*12);m.material.opacity=1-a/.35;}});}
const confetti=(S)=>fxBurst(S,new T.Vector3((Math.random()-.5)*.6,.6,(Math.random()-.5)*.6),10,[0xff4d4d,0x3fa9ff,0xffd23f,0x6ee06e,0xff7ad9],.5,0,.7,2.5,new T.BoxGeometry(.015,.015,.003));

// ---- Story pages (matched to comic panels) ----
// cars {k:[x,z,rotY]}; acts [car,start,dur,{x,z,ry}|{path:[[x,z]..]},easing]; ev [time,name]; len = loop length (s)
const PAGES=[
 {len:5,cap:'மின்னு மற்றும் சின்னு மோதலுக்குத் தயார்!',sfx:'engine,engine@1600,zoom@2300',cars:{b:[-.3,-.55,0],r:[.3,-.55,0]},
  acts:[['b',.2,1.2,{z:0}],['r',.2,1.2,{z:0}],['b',1.5,.7,{x:-.6,ry:90}],['r',1.5,.7,{x:.6,ry:-90}],['b',2.3,.8,{x:0},'in'],['r',2.3,.8,{x:0},'in']],word:'BOOM!'},
 {len:4.5,nohit:1,cap:'ரெடி... கெட் செட்... கோ!',sfx:'count,engine@1500,zoom@1600',cars:{b:[-.22,-.55,0],r:[.22,-.55,0]},
  acts:[['b',1.55,1.4,{z:.55},'in'],['r',1.5,1.2,{z:.6},'in']],ev:[[1.5,'go']]},
 {len:5.5,cap:'ரகசியம்! மஞ்சள் பட்டனைத் தாக்கினால் வேடிக்கை!',sfx:'sparkle,engine@2100',cars:{b:[0,-.1,90],r:[-.02,.75,180]},
  acts:[['b',0,2,{ry:450}],['r',2.2,.7,{z:.1},'in']],ev:[[0,'glow']],word:'POW!',hit:'pop'},
 {len:4,cap:'சின்னுவின் சிவப்பு கார் மின்னல் வேகத்தில் வந்தது!',sfx:'zoom,zoom@350',cars:{b:[-.3,-.55,30],r:[-.55,-.7,30]},
  acts:[['b',0,1.7,{path:[[.05,-.1],[.35,.5]]}],['r',.3,1.5,{path:[[-.15,-.25],[.12,.05]]}]]},
 {len:4.5,cap:'மின்னு சட்டென்று ஒரு யூ-டர்ன் போட்டது!',sfx:'engine,screech@700,screech@1500',cars:{r:[-.6,-.35,90],b:[.35,.45,-90]},
  acts:[['r',0,3.2,{x:.35},'lin'],['b',.2,2.8,{path:[[-.15,.48],[-.42,.25],[-.25,.02],[.05,.06],[.38,.1]]}]]},
 {len:4.5,cap:'இப்போது இலக்கு அந்த மஞ்சள் பட்டன்!',sfx:'engine,tick@2400',cars:{r:[.5,-.12,-90],b:[.65,.4,-90]},
  acts:[['r',0,3.4,{x:-.3},'lin'],['b',0,3.4,{path:[[.25,.33],[-.05,.32],[-.28,.32]]}]],ev:[[0,'glowR']]},
 {len:4,big:1,cap:'பூம்! டமார்! மோதல் மிகவும் வலுவானது!',sfx:'engine,zoom@500',cars:{b:[-.7,.12,90],r:[.7,-.05,-90]},
  acts:[['b',.5,.8,{x:0},'in'],['r',.5,.8,{x:0},'in']],word:'டமார்!'},
 {len:4.5,big:1,cap:'பூம்! சின்னு வானில் பறந்தான்!',sfx:'zoom',cars:{b:[-.75,.05,90],r:[.15,0,180]},
  acts:[['b',.3,.7,{x:.15},'in']],word:'POOM!',hit:'eject'},
 {len:5,cap:'என்ன பறப்புடா! ஆமா! ஹா! ஹா!',sfx:'engine',cars:{b:[-.45,-.45,25],r:[.45,-.45,-25]},
  acts:[['b',.3,1.1,{x:-.05,z:.2}],['r',.3,1.1,{x:.05,z:.2}]],word:'ZAP!',hit:'party',loop:'bounce'},
 {len:6,nohit:1,cap:'மீண்டும் விளையாடுவோம்! செம ஜாலிதான்!',sfx:'cheer,jingle@400',cars:{b:[.32,0,180],r:[-.32,0,0]},loop:'oval',ev:[[.5,'party']]}
];
const EZ={io:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,in:t=>t*t*t,lin:t=>t};
let LOOP=true;
// ellipse radius of a car toward unit dir (nx,nz): length .23, width .19 incl. bumper ring
function rad(c,nx,nz){const a=c.base.ry*D,cs=Math.abs(nx*Math.sin(a)+nz*Math.cos(a)),sn=Math.sqrt(Math.max(0,1-cs*cs)),A=.23,B=.19;return A*B/Math.hypot(B*cs,A*sn);}

AFRAME.registerComponent('page',{schema:{i:{type:'int'}},
 init(){this.on=false;this.el.addEventListener('targetFound',()=>this.start());
   this.el.addEventListener('targetLost',()=>{this.on=false;cap.style.display='none';hint.style.display='block';});},
 start(){const P=PAGES[this.data.i],S=this.S||(this.S={});
   if(!S.root){S.root=new T.Group();S.root.rotation.x=Math.PI/2;this.el.object3D.add(S.root);S.cars={};
     for(const k in P.cars){S.cars[k]={g:makeCar(k=='b'?0x3fa9ff:0xe8322b,k=='b'?'#3fa9ff':'#e8322b')};S.root.add(S.cars[k].g);}}
   (S.fx||[]).forEach(f=>S.root.remove(f.m));Object.assign(S,{fx:[],t:0,cool:0,eject:null,done:new Set(),from:{},partyT:0,glow:null,shake:0});
   for(const k in P.cars){const c=S.cars[k],[x,z,ry]=P.cars[k];
     Object.assign(c,{base:{x,z,ry,y:0},vel:new T.Vector3(),spin:0,vy:0,free:false,prev:null});
     c.g.userData.btn.forEach(b=>b.material.emissive.setHex(0));const d=c.g.userData.drv;d.position.set(0,.1,-.05);d.rotation.set(0,0,0);}
   playSfx(P.sfx.split(','));cap.textContent=P.cap;cap.style.display='block';hint.style.display='none';this.on=true;},
 tick(_,dtms){if(!this.on)return;const dt=Math.min(dtms/1000,.05),P=PAGES[this.data.i],S=this.S;S.t+=dt;const t=S.t;
   if(LOOP&&t>P.len)return this.start();
   // 1) scripted moves (skipped once a car is knocked free by a hit)
   (P.acts||[]).forEach((a,i)=>{const[k,st,du,to,ez]=a,c=S.cars[k];if(t<st||c.free)return;
     if(!S.from[i])S.from[i]={...c.base,cv:to.path&&new T.CatmullRomCurve3([[c.base.x,c.base.z],...to.path].map(([x,z])=>new T.Vector3(x,0,z)))};
     const f=S.from[i],e=(EZ[ez]||EZ.io)(Math.min((t-st)/du,1));
     if(f.cv){const p=f.cv.getPointAt(e),tg=f.cv.getTangentAt(Math.min(e,.999));c.base.x=p.x;c.base.z=p.z;c.base.ry=Math.atan2(tg.x,tg.z)/D;}
     else for(const p in to)c.base[p]=f[p]+(to[p]-f[p])*e;});
   (P.ev||[]).forEach(([et,n],i)=>{if(t>=et&&!S.done.has(i)){S.done.add(i);this.event(n);}});
   const C=Object.values(S.cars);
   if(P.loop=='oval')C.forEach((c,i)=>{const a=t*1.3+i*Math.PI,x=Math.cos(a)*.32,z=Math.sin(a)*.45;c.base.ry=Math.atan2(-Math.sin(a)*.32,Math.cos(a)*.45)/D;c.base.x=x;c.base.z=z;});
   if(P.loop=='bounce'&&t>1.8)C.forEach((c,i)=>c.base.y=Math.abs(Math.sin(t*6+i*1.5))*.05);
   // 2) knocked-free physics: slide with friction, spin, hop
   C.forEach(c=>{if(c.free){c.base.x+=c.vel.x*dt;c.base.z+=c.vel.z*dt;c.vel.multiplyScalar(Math.pow(.04,dt));c.base.ry+=c.spin*dt;c.spin*=Math.pow(.05,dt);}
     if(c.vy||c.base.y>0&&!P.loop){c.vy-=3*dt;c.base.y=Math.max(0,c.base.y+c.vy*dt);if(c.base.y==0)c.vy=0;}
     if(!c.free&&c.prev)c.vel.set((c.base.x-c.prev.x)/dt,0,(c.base.z-c.prev.z)/dt);c.prev={x:c.base.x,z:c.base.z};});
   // 3) collision: ellipse contact, no overlap, real bounce
   if(C.length==2&&!P.nohit){const[a,b]=C,dx=b.base.x-a.base.x,dz=b.base.z-a.base.z,d=Math.hypot(dx,dz)||1e-4,nx=dx/d,nz=dz/d,R=rad(a,nx,nz)+rad(b,nx,nz);
     if(d<R){const pen=(R-d)/2;a.base.x-=nx*pen;a.base.z-=nz*pen;b.base.x+=nx*pen;b.base.z+=nz*pen;
       const n=new T.Vector3(nx,0,nz),close=a.vel.dot(n)-b.vel.dot(n);
       if(close>0&&S.cool<=0){S.cool=.8;const j=Math.max(.6*close,.25)*(P.big?1.6:1);
         a.vel.addScaledVector(n,-j);b.vel.addScaledVector(n,j);a.free=b.free=true;
         const side=(nx*Math.cos(a.base.ry*D)-nz*Math.sin(a.base.ry*D))>0?1:-1;a.spin=side*j*120;b.spin=-side*j*120;
         const mid=new T.Vector3(a.base.x+nx*rad(a,nx,nz),.08,a.base.z+nz*rad(a,nx,nz));
         fxFlash(S,mid);fxWord(S,mid,P.word||'POOM!');fxSmoke(S,mid,P.big?10:6);fxBurst(S,mid,P.big?28:16,[0xffd23f,0xff7a00,0xffffff],P.big?1.4:.9,.02);
         S.shake=P.big?.35:.2;playSfx(P.big?['boom','crash']:['crash']);if(P.hit)this.event(P.hit);}}}
   S.cool-=dt;
   // 4) render
   C.forEach(c=>{const g=c.g;g.position.set(c.base.x,c.base.y,c.base.z);g.rotation.y=c.base.ry*D;
     const sp=c.vel.length();if(sp>.35&&Math.random()<.35)fxSmoke(S,g.position.clone().add(new T.Vector3(0,.02,0)),1,.025);});
   if(S.glow)S.glow.forEach(b=>{b.material.emissive.setHex(0xffaa00);b.material.emissiveIntensity=.5+.5*Math.sin(t*10);});
   if(S.eject!=null){const s=t-S.eject,d=S.cars.r.g.userData.drv;if(s<2.3){d.position.y=.1+1.1*s-s*s;d.rotation.x=s*6;}else{d.position.y=.1;d.rotation.x=0;S.eject=null;}}
   if(S.shake>0){S.shake-=dt;const k=.12*S.shake;S.root.position.set((Math.random()-.5)*k,(Math.random()-.5)*k,0);}else S.root.position.set(0,0,0);
   S.fx=S.fx.filter(f=>{f.age+=dt;f.upd(dt,f.age);if(f.age>=f.life){S.root.remove(f.m);return false;}return true;});},
 event(n){const S=this.S;
   if(n=='go'){fxSmoke(S,new T.Vector3(0,.05,-.6),12,.04);fxWord(S,new T.Vector3(0,.1,-.3),'GO!','#3fd16b');}
   if(n=='glow')S.glow=S.cars.b.g.userData.btn;
   if(n=='glowR')S.glow=S.cars.r.g.userData.btn;
   if(n=='pop'){const b=S.cars.b;b.vy=1.3;const p=b.g.position.clone().add(new T.Vector3(0,.1,0));fxBurst(S,p,22,[0xffe14a,0xffffff],.7,.012,.3,1);playSfx(['boom@100','sparkle@200']);}
   if(n=='eject'){S.eject=S.t;S.cars.r.vy=.8;fxSmoke(S,S.cars.r.g.position.clone(),8,.04);playSfx(['boom@80','whee@150']);}
   if(n=='party'){S.partyT=3;playSfx(['cheer']);}
   if(S.partyT>0){const tick=()=>{if(S.partyT>0&&this.on){S.partyT-=.12;confetti(S);setTimeout(tick,120);}};tick();}}
});
