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
  [-1,1].forEach(s=>part(g,new T.CapsuleGeometry(.02,.07,6,10),Y,[s*.15,.07,.02],[Math.PI/2,0,0])); // SECRET yellow buttons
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

// ---- Story pages: cars [x,z,rotY], acts [car,start,dur,{x,z,ry}], ev [time,name] ----
const PAGES=[
 {cap:'மின்னு மற்றும் சின்னு மோதலுக்குத் தயார்!',sfx:'engine',cars:{b:[-.6,0,90],r:[.6,0,-90]},acts:[['b',.4,.8,{x:-.12}],['r',.4,.8,{x:.12}]],word:'BOOM!'},
 {cap:'ரெடி... கெட் செட்... கோ!',sfx:'count,engine@1500,zoom@1600',cars:{b:[-.18,.45,180],r:[.18,.45,180]},acts:[['b',1.5,1.1,{z:-.6}],['r',1.6,1.1,{z:-.6}]],ev:[[1.5,'go']]},
 {cap:'ரகசியம்! மஞ்சள் பட்டனைத் தாக்கினால் வேடிக்கை!',sfx:'sparkle@1900',cars:{b:[0,0,0]},acts:[['b',0,1.8,{ry:270}]],ev:[[1.9,'secret']]},
 {cap:'சின்னுவின் சிவப்பு கார் மின்னல் வேகத்தில் வந்தது!',sfx:'zoom,zoom@350',cars:{r:[-.55,.2,90],b:[-.75,-.2,90]},acts:[['r',0,1,{x:.4}],['b',.35,1.2,{x:.15}]]},
 {cap:'மின்னு சட்டென்று ஒரு யூ-டர்ன் போட்டது!',sfx:'screech@200,screech@900',cars:{b:[-.1,.35,180],r:[.35,-.35,0]},acts:[['b',.2,1.1,{ry:0,x:.15,z:.15}],['b',1.3,.9,{x:0,z:-.3}]]},
 {cap:'இப்போது இலக்கு அந்த மஞ்சள் பட்டன்!',sfx:'engine,tick@2000',cars:{r:[-.25,0,90],b:[.6,0,-90]},acts:[['b',.2,2.5,{x:.1}]]},
 {cap:'பூம்! டமார்! மோதல் மிகவும் வலுவானது!',sfx:'zoom',cars:{b:[-.65,0,90],r:[.65,0,-90]},acts:[['b',.3,.65,{x:-.1}],['r',.3,.65,{x:.1}]],word:'டமார்!',big:1},
 {cap:'பூம்! சின்னு வானில் பறந்தான்!',sfx:'zoom',cars:{b:[-.65,.05,90],r:[.22,.05,0]},acts:[['b',.3,.6,{x:-.08}]],word:'POOM!',big:1,hit:'eject'},
 {cap:'என்ன பறப்புடா! ஆமா! ஹா! ஹா!',sfx:'engine',cars:{b:[-.45,0,90],r:[.45,0,-90]},acts:[['b',.3,.8,{x:-.14}],['r',.3,.8,{x:.14}]],word:'ZAP!',hit:'party',loop:'bounce'},
 {cap:'மீண்டும் விளையாடுவோம்! செம ஜாலிதான்!',sfx:'cheer,jingle@400',cars:{b:[0,0,0],r:[0,0,0]},loop:'orbit',ev:[[.5,'party']]}
];
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;

AFRAME.registerComponent('page',{schema:{i:{type:'int'}},
 init(){this.on=false;this.el.addEventListener('targetFound',()=>this.start());
   this.el.addEventListener('targetLost',()=>{this.on=false;cap.style.display='none';hint.style.display='block';});},
 start(){const P=PAGES[this.data.i],S=this.S||(this.S={});
   if(!S.root){S.root=new T.Group();S.root.rotation.x=Math.PI/2;this.el.object3D.add(S.root);S.cars={};
     for(const k in P.cars){S.cars[k]={g:makeCar(k=='b'?0x3fa9ff:0xe8322b,k=='b'?'#3fa9ff':'#e8322b')};S.root.add(S.cars[k].g);}}
   (S.fx||[]).forEach(f=>S.root.remove(f.m));S.fx=[];S.t=0;S.cool=0;S.eject=null;S.done=new Set();S.partyT=0;
   for(const k in P.cars){const c=S.cars[k],[x,z,ry]=P.cars[k];c.base={x,z,ry,y:0};c.knock=new T.Vector3();c.prev=null;
     c.g.userData.drv.position.set(0,.1,-.05);c.g.userData.drv.rotation.set(0,0,0);}
   playSfx(P.sfx.split(','));cap.textContent=P.cap;cap.style.display='block';hint.style.display='none';this.on=true;},
 tick(_,dtms){if(!this.on)return;const dt=Math.min(dtms/1000,.05),P=PAGES[this.data.i],S=this.S;S.t+=dt;const t=S.t;
   (P.acts||[]).forEach((a,i)=>{const[k,st,du,to]=a,c=S.cars[k];if(t<st)return;if(!a.from)a.from={};
     if(!S.done.has('a'+i)){a.from[this.data.i]={...c.base};S.done.add('a'+i);}const f=a.from[this.data.i],e=ease(Math.min((t-st)/du,1));
     for(const p in to)c.base[p]=f[p]+(to[p]-f[p])*e;});
   (P.ev||[]).forEach(([et,n],i)=>{if(t>=et&&!S.done.has('e'+i)){S.done.add('e'+i);this.event(n);}});
   const C=Object.values(S.cars);
   if(P.loop=='orbit')C.forEach((c,i)=>{const a=t*1.4+i*Math.PI;c.base.x=Math.cos(a)*.32;c.base.z=Math.sin(a)*.42;c.base.ry=-a/D;});
   if(P.loop=='bounce'&&t>1.4)C.forEach((c,i)=>c.base.y=Math.abs(Math.sin(t*6+i))*.06);
   if(S.partyT>0){S.partyT-=dt;if(Math.random()<.25)confetti(S);}
   // collision
   S.cool-=dt;if(C.length==2&&S.cool<=0){const[a,b]=C,dx=b.base.x-a.base.x,dz=b.base.z-a.base.z,d=Math.hypot(dx,dz);
     if(d<.3){S.cool=1.2;const n=new T.Vector3(dx,0,dz).normalize(),mid=new T.Vector3((a.base.x+b.base.x)/2,.08,(a.base.z+b.base.z)/2),k=P.big?.14:.08;
       a.knock.addScaledVector(n,-k);b.knock.addScaledVector(n,k);fxFlash(S,mid);fxWord(S,mid,P.word||'POOM!');fxSmoke(S,mid,P.big?10:6);
       fxBurst(S,mid,P.big?28:16,[0xffd23f,0xff7a00,0xffffff],P.big?1.4:.9,.02);S.shake=P.big?.35:.2;playSfx(P.big?['boom','crash']:['crash']);
       if(P.hit)this.event(P.hit);}}
   C.forEach(c=>{c.knock.multiplyScalar(Math.pow(.02,dt));const g=c.g;g.position.set(c.base.x+c.knock.x,c.base.y,c.base.z+c.knock.z);g.rotation.y=c.base.ry*D;
     if(c.prev){const sp=Math.hypot(g.position.x-c.prev.x,g.position.z-c.prev.z)/dt;if(sp>.35&&Math.random()<.35)fxSmoke(S,g.position.clone().add(new T.Vector3(0,.02,0)),1,.025);}
     c.prev=g.position.clone();});
   if(S.eject){const s=t-S.eject,d=S.cars.r.g.userData.drv;if(s<2.3){d.position.y=.1+1.1*s-s*s;d.rotation.x=s*6;}else{d.position.y=.1;d.rotation.x=0;S.eject=null;}}
   if(S.shake>0){S.shake-=dt;S.root.position.set((Math.random()-.5)*.03*S.shake*4,(Math.random()-.5)*.03*S.shake*4,0);}else S.root.position.set(0,0,0);
   S.fx=S.fx.filter(f=>{f.age+=dt;f.upd(dt,f.age);if(f.age>=f.life){S.root.remove(f.m);return false;}return true;});},
 event(n){const S=this.S;
   if(n=='go'){const p=new T.Vector3(0,.05,.5);fxSmoke(S,p,12,.04);fxWord(S,new T.Vector3(0,.1,0),'GO!','#3fd16b');}
   if(n=='secret'){const g=S.cars.b.g,p=new T.Vector3(.15,.07,.02).applyMatrix4(g.matrix);fxBurst(S,p,22,[0xffe14a,0xffffff],.6,.012,.3,1);fxFlash(S,p);fxWord(S,p,'ரகசியம்!','#ffb400');playSfx(['boom@300']);}
   if(n=='eject'){S.eject=S.t;fxSmoke(S,S.cars.r.g.position.clone(),8,.04);playSfx(['whee']);}
   if(n=='party'){S.partyT=3;playSfx(['cheer']);}}
});
