import * as THREE from 'three';
const V=()=>new THREE.Vector3(),LS=k=>{try{return localStorage.getItem(k)}catch(e){return null}},SS=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let J,AC;
// ---------- audio (sintetizzato, gratis) ----------
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state!='running')AC.resume();return AC}
function tone(f0,f1,d,ty,v){const c=ac();if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(v||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d)}
function noise(d,v,fq){const c=ac();if(!c)return;const n=c.sampleRate*d|0,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=fq||1000;g.gain.setValueAtTime(v||.15,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);s.connect(f);f.connect(g);g.connect(c.destination);s.start()}
const SND={grab:()=>tone(500,800,.08,'square',.05),snap:()=>{tone(200,420,.12,'triangle',.2);noise(.08,.1,2000)},screw:()=>tone(1300,900,.05,'square',.06),weld:()=>noise(.2,.12,3500),calib:()=>tone(300,1600,.45,'sine',.14),shot:()=>tone(900,120,.15,'sawtooth',.1),laser:()=>tone(240,260,.09,'sawtooth',.04),blast:()=>{tone(130,30,.5,'sine',.3);noise(.4,.2,500)},sword:()=>tone(300,720,.14,'sine',.08),boom:()=>noise(.35,.22,700),hurt:()=>tone(160,60,.3,'square',.14),ok:()=>tone(600,1200,.2,'triangle',.1)};
function speak(t){try{if('speechSynthesis' in window){const u=new SpeechSynthesisUtterance(t);u.lang='it-IT';speechSynthesis.cancel();speechSynthesis.speak(u)}}catch(e){}}
// ---------- modelli ----------
const COL=0x2aa8ff,LC=[0xffffff,COL,0xffa030,0x00ffd5],PN=['cannone','propulsore','scudo','spada','laser'],TN=['cacciavite','saldatore','calibratore'];
function mk(geo,col,op){const g=new THREE.Group();g.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:col||0x0a3a66,transparent:true,opacity:op||.85})));g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo),new THREE.LineBasicMaterial({color:0xffffff})));return g}
const cyl=(r,l,col)=>{const m=mk(new THREE.CylinderGeometry(r,r,l,12),col);m.rotation.x=Math.PI/2;const w=new THREE.Group();w.add(m);return w};
const P={
 cannone:()=>{const g=new THREE.Group();g.add(mk(new THREE.BoxGeometry(.04,.025,.06)));const c=cyl(.012,.1);c.position.z=-.07;g.add(c);return g},
 propulsore:()=>{const g=new THREE.Group();for(const x of[-.02,.02]){const c=cyl(.014,.05);c.position.set(x,0,.02);g.add(c);const f=new THREE.Mesh(new THREE.ConeGeometry(.012,.06,10),new THREE.MeshBasicMaterial({color:0xffa030,transparent:true,opacity:.8}));f.rotation.x=Math.PI/2;f.position.set(x,0,.07);f.name='fl';g.add(f)}return g},
 scudo:()=>{const h=new THREE.Group(),g=new THREE.Group();g.add(new THREE.Mesh(new THREE.RingGeometry(.1,.12,32),new THREE.MeshBasicMaterial({color:COL,side:THREE.DoubleSide})),new THREE.Mesh(new THREE.CircleGeometry(.1,32),new THREE.MeshBasicMaterial({color:COL,transparent:true,opacity:.18,side:THREE.DoubleSide})));g.rotation.x=Math.PI/2;h.add(g);return h},
 spada:()=>{const g=new THREE.Group();g.add(mk(new THREE.BoxGeometry(.03,.02,.05)));const b=mk(new THREE.BoxGeometry(.012,.004,1),0x9fe0ff,.9);b.name='bl';b.scale.z=.001;g.add(b);return g},
 laser:()=>{const g=new THREE.Group();g.add(mk(new THREE.BoxGeometry(.03,.03,.05)));const l=new THREE.Mesh(new THREE.SphereGeometry(.013,10,10),new THREE.MeshBasicMaterial({color:0xff4060}));l.position.z=-.035;g.add(l);return g}};
const tool=tc=>()=>{const g=new THREE.Group(),h=cyl(.014,.08);h.position.z=.04;g.add(h);const t=new THREE.Mesh(new THREE.SphereGeometry(.01,10,10),new THREE.MeshBasicMaterial({color:tc}));t.position.z=-.06;g.add(t);return g};
const T={cacciavite:tool(0xffffff),saldatore:tool(0xff7020),calibratore:()=>{const g=tool(0x00ffd5)(),r=new THREE.Mesh(new THREE.TorusGeometry(.03,.003,6,24),new THREE.MeshBasicMaterial({color:0x00ffd5}));r.position.z=-.06;g.add(r);return g}};
const OFF={cannone:[.09,.05,0],propulsore:[-.03,.05,0],scudo:[.05,-.1,0],spada:[.09,-.03,0],laser:[.1,.05,.03]};
const items=[],W={on:false,hp:100,en:100,sc:0,wave:1,ds:[],bl:[],fx:[],sp:1,cd:0,bc:0,lz:0,hud:0,sw:0},M4=new THREE.Matrix4(),Q0=new THREE.Quaternion(),Y=V().set(0,1,0),TP=V(),SP=V();
let rec=+LS('jv_war')||0,wt=0,BEAM;
const DG=new THREE.OctahedronGeometry(.07),DM=new THREE.MeshBasicMaterial({color:0xff8a2a,wireframe:true}),BG=new THREE.SphereGeometry(.02,8,8),BM2=new THREE.MeshBasicMaterial({color:0x9fe0ff});
const byN=n=>items.find(i=>i.n==n);
function mkItem(k,n,b,i){const o=b();if(k=='t'){const tp=new THREE.Object3D();tp.position.z=-.06;o.add(tp);o.userData.tip=tp}
 const it={k,n,o,i,home:V(),held:null,hand:null,lvl:0,sw:[],w:0,c:0};
 if(k=='p')for(const q of[[-.02,.022,-.01],[.02,.022,-.01],[0,.022,.03]]){const m=new THREE.Mesh(new THREE.SphereGeometry(.007,8,8),new THREE.MeshBasicMaterial({color:0xffffff}));m.position.set(...q);o.add(m);it.sw.push({m,t:0,ok:false})}
 J.scene.add(o);items.push(it)}
function setLvl(it,l){it.lvl=l;it.o.traverse(c=>{if(c.isLineSegments)c.material.color.setHex(LC[l])});for(const s of it.sw){s.m.visible=l==0;if(l>0)s.ok=true}}
function layout(){const B=J.bench.position;for(const it of items){const x=it.k=='p'?-.32+it.i*.16:-.2+it.i*.2,z=it.k=='p'?.12:-.15;it.home.copy(B).addScaledVector(J.rr,x).addScaledVector(J.ff,z);it.home.y+=.1}}
function save(){const s={};for(const it of items)if(it.hand)s[it.n]={hi:J.hands.indexOf(it.hand),lvl:it.lvl};SS('jv_arm',JSON.stringify(s));draw()}
function draw(){const L=items.filter(i=>i.hand).map(i=>i.n+' L'+i.lvl).join(', ')||'nessuno';
 J.bP.draw([['Mani: '+J.hand(),'#ffffff'],['Montati: '+L,''],[W.on?'HP '+(W.hp|0)+'  Punti '+W.sc:'Record: '+rec,''],['Indice=cannone Medio=laser Anulare=repulsore Mignolo=spada','#80d0ff'],['Attrezzi: bianco=cacciavite arancio=saldatore ciano=calibratore','#80d0ff']])}
// ---------- mani ----------
function frame(H,g){const w=g('wrist'),m=g('middle-finger-metacarpal'),i=g('index-finger-metacarpal'),p=g('pinky-finger-metacarpal');if(!w||!m||!i||!p)return null;
 const f=m.clone().sub(w).normalize(),n=f.clone().cross(i.clone().sub(p)).normalize(),d=H.hand=='left'?n.negate():n;return{w:w.clone(),f,d,s:d.clone().cross(f).negate()}}
function orient(o,fm){M4.makeBasis(fm.s,fm.d,fm.f.clone().negate());o.quaternion.setFromRotationMatrix(M4)}
function pickUp(H){let b=null,bd=.09;for(const it of items){if(it.held)continue;const k=it.o.position.distanceTo(H.mid);if(k<bd){bd=k;b=it}}
 if(b){if(b.hand){b.hand=null;setLvl(b,0);for(const s of b.sw){s.ok=false;s.t=0;s.m.material.color.setHex(0xffffff)}save()}b.held=H;H.held=b;SND.grab()}}
function drop(H){const it=H.held;H.held=null;if(!it)return;it.held=null;
 if(it.k=='p')for(const O of J.hands)if(O!==H&&O.ok&&O.fm.w.distanceTo(it.o.position)<.14){it.hand=O;SND.snap();J.setStatus(it.n+' agganciato: stringa le 3 viti col cacciavite.');save();return}}
const emit=it=>{const o=OFF[it.n],fm=it.hand.fm;return fm.w.clone().addScaledVector(fm.f,o[0]+.06).addScaledVector(fm.d,o[1])};
// ---------- ciclo ----------
function tick(dt,xr){if(!xr)return;let lock=W.on;
 for(const H of J.hands){const j=H.h.joints,g=n=>j[n]&&j[n].visible?j[n].position:null;H.fm=frame(H,g);
  const th=g('thumb-tip'),ix=g('index-finger-tip'),md=g('middle-finger-tip'),rg=g('ring-finger-tip'),pk=g('pinky-finger-tip');
  if(!H.fm||!th||!ix||!md||!rg||!pk){H.ok=false;H.was=false;if(H.held)drop(H);continue}
  H.ok=true;H.pi=th.distanceTo(ix)<.03;H.pm=th.distanceTo(md)<.03;H.pr=th.distanceTo(rg)<.03;H.pk2=th.distanceTo(pk)<.03;H.mid=th.clone().add(ix).multiplyScalar(.5);
  if(H.mid.distanceTo(J.bench.position)<.4||H.held)lock=true;
  if(!W.on){if(H.pi&&!H.was)pickUp(H);if(!H.pi&&H.held)drop(H)}
  H.was=H.pi}
 J.lock=lock;
 for(const it of items){const o=it.o;
  if(it.held&&it.held.ok){orient(o,it.held.fm);o.position.copy(it.held.mid);if(it.k=='t')o.position.addScaledVector(it.held.fm.f,.05);o.scale.setScalar(it.k=='t'?1:1.2)}
  else if(it.hand){o.visible=!!it.hand.ok;if(it.hand.ok){const fm=it.hand.fm,f=OFF[it.n];orient(o,fm);o.position.copy(fm.w).addScaledVector(fm.f,f[0]).addScaledVector(fm.d,f[1]).addScaledVector(fm.s,f[2]);o.scale.setScalar(1)}}
  else{o.visible=true;o.position.lerp(it.home,.2);o.quaternion.slerp(Q0,.2);o.scale.setScalar(1.4)}
  o.updateMatrixWorld(true)}
 wt-=dt;
 for(const t of items){if(t.k!='t'||!t.held)continue;t.o.userData.tip.getWorldPosition(TP);
  for(const p of items){if(p.k!='p'||!p.hand||!p.hand.ok)continue;
   if(t.n=='cacciavite'&&p.lvl==0){for(const s of p.sw){if(s.ok)continue;s.m.getWorldPosition(SP);if(SP.distanceTo(TP)<.03){s.t+=dt;s.m.rotation.y+=dt*20;if(s.t>.5){s.ok=true;s.m.material.color.setHex(COL);SND.screw();if(p.sw.every(x=>x.ok)){setLvl(p,1);SND.snap();J.setStatus(p.n+' fissato. Ora il saldatore.');save()}}}}}
   else if((t.n=='saldatore'&&p.lvl==1)||(t.n=='calibratore'&&p.lvl==2)){if(TP.distanceTo(p.o.position)<.09){const w=t.n=='saldatore',k=w?'w':'c';p[k]+=dt;if(wt<0){wt=.18;w?SND.weld():SND.laser()}
    if(p[k]>1.2){setLvl(p,p.lvl+1);w?SND.weld():SND.calib();J.setStatus(w?p.n+' saldato. Ora il calibratore.':p.n+' calibrato: potenza massima.');save()}}}}}
 if(W.on)war(dt)}
// ---------- combattimento ----------
function fx(p,r){const m=new THREE.Mesh(new THREE.SphereGeometry(1,12,12),new THREE.MeshBasicMaterial({color:0xffb050,transparent:true,opacity:.6,wireframe:true}));m.position.copy(p);J.scene.add(m);W.fx.push({m,t:0,r})}
function kill(d,np){if(d.dead)return;d.dead=true;J.scene.remove(d.m);fx(d.m.position,.25);SND.boom();if(!np){W.sc++;W.wave=1+(W.sc/8|0)}}
const hit=(d,a)=>{d.hp-=a;if(d.hp<=0)kill(d)};
function war(dt){const hp=n=>items.find(i=>i.n==n&&i.hand&&i.hand.ok),mu=i=>.6+.4*i.lvl;
 W.cd-=dt;W.bc-=dt;W.sw-=dt;W.lz-=dt;W.sp-=dt;let en=W.en+(12+(hp('propulsore')?8:0))*dt;
 if(W.sp<=0){W.sp=Math.max(.5,1.6-.1*W.wave);const a=(Math.random()-.5)*2,dir=J.ff.clone().multiplyScalar(Math.cos(a)).addScaledVector(J.rr,Math.sin(a)),m=new THREE.Mesh(DG,DM);
  m.position.copy(J.cp).addScaledVector(dir,2.4);m.position.y+=Math.random()*.6-.2;J.scene.add(m);W.ds.push({m,hp:2})}
 const ca=hp('cannone');if(ca&&ca.hand.pi&&W.cd<=0&&en>=4){const m=new THREE.Mesh(BG,BM2);m.position.copy(emit(ca));J.scene.add(m);W.bl.push({m,v:ca.hand.fm.f.clone().multiplyScalar(6),t:1.2,d:1.5*mu(ca)});en-=4;W.cd=.22;SND.shot()}
 BEAM.visible=false;const la=hp('laser');
 if(la&&la.hand.pm&&en>0){const e=emit(la),f=la.hand.fm.f;BEAM.visible=true;BEAM.position.copy(e).addScaledVector(f,1.5);BEAM.quaternion.setFromUnitVectors(Y,f);en-=25*dt;
  for(const d of W.ds){const r=d.m.position.clone().sub(e),t=r.dot(f);if(t>0&&r.addScaledVector(f,-t).length()<.12)hit(d,3*mu(la)*dt)}if(W.lz<=0){W.lz=.09;SND.laser()}}
 const pr=hp('propulsore');
 if(pr){pr.o.traverse(c=>{if(c.name=='fl')c.scale.y=(pr.hand.pr?2.5:1)*(.8+Math.random()*.4)});
  if(pr.hand.pr&&W.bc<=0&&en>=25){en-=25;W.bc=.9;const c=pr.hand.fm.w.clone().addScaledVector(pr.hand.fm.f,.1);fx(c,1.3);for(const d of W.ds)if(d.m.position.distanceTo(c)<1.3)hit(d,3*mu(pr));SND.blast()}}
 const sp=hp('spada');
 if(sp){const want=sp.hand.pk2?.6:.001;sp.len=(sp.len||.001)+(want-(sp.len||.001))*Math.min(1,dt*10);if(want>.5&&!sp.on)SND.sword();sp.on=want>.5;
  const bl=sp.o.getObjectByName('bl');bl.scale.z=sp.len;bl.position.z=-(sp.len/2+.025);
  if(sp.on&&W.sw<=0){W.sw=.25;const e=emit(sp),f=sp.hand.fm.f;for(const d of W.ds){const r=d.m.position.clone().sub(e),t=Math.min(sp.len,Math.max(0,r.dot(f)));if(r.addScaledVector(f,-t).length()<.14)hit(d,2*mu(sp))}}}
 const sc=hp('scudo'),sci=sc?sc.hand.fm.w.clone().addScaledVector(sc.hand.fm.f,.05).addScaledVector(sc.hand.fm.d,-.1):null;
 for(const b of W.bl){b.t-=dt;b.m.position.addScaledVector(b.v,dt);for(const d of W.ds)if(!d.dead&&d.m.position.distanceTo(b.m.position)<.12){hit(d,b.d);b.t=0;break}if(b.t<=0)J.scene.remove(b.m)}
 W.bl=W.bl.filter(b=>b.t>0);
 for(const d of W.ds){if(d.dead)continue;const p=d.m.position,v=J.cp.clone().sub(p),L=v.length();p.addScaledVector(v.normalize(),(.35+.04*W.wave)*dt);d.m.rotation.y+=dt*2;
  if(sci&&sci.distanceTo(p)<.3){kill(d);en=Math.min(100,en+8);continue}
  if(L<.3){W.hp-=10;SND.hurt();kill(d,true)}}
 W.ds=W.ds.filter(d=>!d.dead);
 for(const f of W.fx){f.t+=dt;const k=f.t/.35;f.m.scale.setScalar(.05+f.r*k);f.m.material.opacity=Math.max(0,.6*(1-k));if(k>=1)J.scene.remove(f.m)}
 W.fx=W.fx.filter(f=>f.t<.35);
 W.en=Math.min(100,en);W.hud-=dt;if(W.hud<=0){W.hud=.4;J.setStatus('HP '+(W.hp|0)+'  EN '+(W.en|0)+'  Punti '+W.sc+'  Onda '+W.wave);draw()}
 if(W.hp<=0)endWar()}
function endWar(){const sc=W.sc;W.on=false;BEAM.visible=false;for(const d of W.ds)J.scene.remove(d.m);for(const b of W.bl)J.scene.remove(b.m);for(const f of W.fx)J.scene.remove(f.m);W.ds=[];W.bl=[];W.fx=[];
 if(sc>rec){rec=sc;SS('jv_war',rec)}const t='Missione terminata, Signore. Punti: '+sc+'.';J.setStatus(t);speak(t);draw()}
function toggleWar(){if(W.on){endWar();return}
 if(!items.some(i=>i.k=='p'&&i.hand)){const t='Monti almeno un pezzo al banco, Signore.';J.setStatus(t);speak(t);return}
 Object.assign(W,{on:true,hp:100,en:100,sc:0,wave:1,sp:1,cd:0,bc:0,lz:0,hud:0,sw:0});J.face();SND.ok();speak('Sistemi armati. Droni in arrivo, Signore.');draw()}
export function init(jv){J=jv;
 for(const H of J.hands)H.h.addEventListener('connected',e=>{H.hand=e.data&&e.data.handedness});
 BEAM=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,1,6),new THREE.MeshBasicMaterial({color:0xff4060}));BEAM.scale.y=3;BEAM.visible=false;J.scene.add(BEAM);
 PN.forEach((n,i)=>mkItem('p',n,P[n],i));TN.forEach((n,i)=>mkItem('t',n,T[n],i));
 try{const s=JSON.parse(LS('jv_arm')||'{}');for(const n in s){const it=byN(n);if(it&&J.hands[s[n].hi]){it.hand=J.hands[s[n].hi];setLvl(it,s[n].lvl)}}}catch(e){}
 layout();J.onPlace=layout;J.tick.push(tick);J.war=toggleWar;J.draw=draw;J.renderer.xr.addEventListener('sessionstart',()=>ac());addEventListener('click',ac);draw()}
