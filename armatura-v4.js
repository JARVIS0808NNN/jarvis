import * as THREE from 'three';
const V=()=>new THREE.Vector3(),LS=k=>{try{return localStorage.getItem(k)}catch(e){return null}},SS=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let J,AC;
// ---------- audio (sintetizzato, gratis) ----------
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state!='running')AC.resume();return AC}
function tone(f0,f1,d,ty,v){const c=ac();if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(v||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d)}
function noise(d,v,fq){const c=ac();if(!c)return;const n=c.sampleRate*d|0,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=fq||1000;g.gain.setValueAtTime(v||.15,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);s.connect(f);f.connect(g);g.connect(c.destination);s.start()}
const SND={click:()=>tone(1100,1500,.03,'square',.04),grab:()=>tone(500,800,.08,'square',.05),snap:()=>{tone(200,420,.12,'triangle',.2);noise(.08,.1,2000)},screw:()=>tone(1300,900,.05,'square',.06),weld:()=>noise(.2,.12,3500),calib:()=>tone(300,1600,.45,'sine',.14),shot:()=>tone(900,120,.15,'sawtooth',.1),laser:()=>tone(240,260,.09,'sawtooth',.04),blast:()=>{tone(130,30,.5,'sine',.3);noise(.4,.2,500)},sword:()=>tone(300,720,.14,'sine',.08),boom:()=>noise(.35,.22,700),hurt:()=>tone(160,60,.3,'square',.14),ok:()=>tone(600,1200,.2,'triangle',.1),zap:()=>tone(700,1500,.07,'triangle',.08),fin:()=>{tone(400,900,.18,'sine',.1);tone(800,1200,.12,'triangle',.05)}};
function speak(t){try{if('speechSynthesis' in window){const u=new SpeechSynthesisUtterance(t);u.lang='it-IT';speechSynthesis.cancel();speechSynthesis.speak(u)}}catch(e){}}
// ---------- materiali e helper ----------
const COL=0x2aa8ff,LC=[0xffffff,COL,0xffa030,0x00ffd5],PN=['cannone','propulsore','scudo','spada','laser'],TN=['cacciavite','saldatore','calibratore'];
const metal=(c,ds)=>new THREE.MeshPhongMaterial({color:c,specular:0x9fd8ff,shininess:90,side:ds?THREE.DoubleSide:THREE.FrontSide});
const glow=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o==null?1:o,side:THREE.DoubleSide});
const FIN=[{n:'Mark blu',a:0x15406b,b:0x0d2a4a,s:0x9fd8ff},{n:'Rosso e oro',a:0x9a1626,b:0xc99a2e,s:0xffe9b0},{n:'Titanio',a:0x7b8794,b:0x3b434d,s:0xffffff},{n:'Nero cromo',a:0x23262e,b:0x0c0d11,s:0xdfe9ff}];
const mkM=(c,sp)=>new THREE.MeshPhongMaterial({color:c,specular:sp,shininess:90,side:THREE.DoubleSide}),MA=mkM(FIN[0].a,FIN[0].s),MB=mkM(FIN[0].b,FIN[0].s);
const M=(m,x,y,z)=>{m.position.set(x||0,y||0,z||0);return m};
const lathe=(pts,mat,seg)=>{const m=new THREE.Mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg||18),mat);m.rotation.x=-Math.PI/2;return m};
const cylz=(r,l,mat,seg)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,seg||14),mat);m.rotation.x=Math.PI/2;return m};
const led=()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.005,8,8),glow(LC[0]));m.name='lv';return m};
const mesh=(g,m)=>new THREE.Mesh(g,m);
// ---------- pezzi (asse avanti = -Z, dorso mano = +Y) ----------
const P={
 cannone(){const g=new THREE.Group(),m1=MA,m2=MB;
  const hb=mesh(new THREE.SphereGeometry(.03,18,14),m1);hb.scale.set(1.1,.5,1.7);g.add(hb);
  g.add(M(lathe([[.011,0],[.015,.012],[.015,.07],[.02,.076],[.02,.088],[.014,.094],[.014,.12],[.018,.126],[.018,.138],[.01,.14]],m2,18),0,0,-.02));
  for(const y of[.032,.056])g.add(M(mesh(new THREE.TorusGeometry(.0165,.0016,8,28),glow(COL)),0,0,-.02-y));
  const mz=mesh(new THREE.SphereGeometry(.008,10,10),glow(0x9fe8ff));mz.position.z=-.158;mz.name='mz';g.add(mz);
  for(const sx of[-1,1])for(let i=0;i<3;i++)g.add(M(mesh(new THREE.BoxGeometry(.004,.016,.012),m2),sx*.027,.002,.03-i*.018));
  g.add(M(led(),0,.018,.035));return g},
 propulsore(){const g=new THREE.Group(),m1=MA,m2=MB;
  const pl=mesh(new THREE.SphereGeometry(.03,16,12),m1);pl.scale.set(1.3,.35,1.1);g.add(pl);
  for(const x of[-.022,.022]){
   const bl=lathe([[.006,0],[.01,.015],[.015,.035],[.021,.055],[.019,.058],[.013,.04],[.008,.02],[.005,.004]],m2,18);bl.rotation.x=Math.PI/2;bl.position.set(x,0,.01);g.add(bl);
   g.add(M(mesh(new THREE.TorusGeometry(.02,.0018,8,24),glow(0xffa030)),x,0,.066));
   const pv=new THREE.Group();pv.name='fl';pv.position.set(x,0,.068);
   const f1=mesh(new THREE.ConeGeometry(.014,.07,12),glow(0xffa030,.75));f1.rotation.x=Math.PI/2;f1.position.z=.035;pv.add(f1);
   const f2=mesh(new THREE.ConeGeometry(.007,.045,10),glow(0xfff0c0,.9));f2.rotation.x=Math.PI/2;f2.position.z=.0225;pv.add(f2);g.add(pv)}
  g.add(M(led(),0,.014,-.02));return g},
 scudo(){const g=new THREE.Group(),m1=MA;
  g.add(mesh(new THREE.CylinderGeometry(.02,.026,.012,18),m1));
  const sh=new THREE.Group();sh.name='sh';
  const hx=mesh(new THREE.CircleGeometry(.115,6),glow(COL,.13));hx.rotation.x=-Math.PI/2;sh.add(hx);
  [['r1',.108,.118,COL,.9],['r2',.062,.066,0x9fe8ff,.8],['r3',.03,.033,0xffffff,.8]].forEach(([n,a,b,c,o])=>{const r=mesh(new THREE.RingGeometry(a,b,6),glow(c,o));r.rotation.x=-Math.PI/2;r.name=n;sh.add(r)});
  g.add(sh);g.add(M(led(),.03,.008,0));return g},
 spada(){const g=new THREE.Group(),m1=MA,m2=MB;
  g.add(M(lathe([[.008,0],[.011,.008],[.0095,.025],[.012,.034],[.012,.045],[.008,.05]],m1,14),0,0,.028));
  const gd=mesh(new THREE.SphereGeometry(.02,14,10),m2);gd.scale.set(2.2,.35,.45);gd.position.z=-.024;g.add(gd);
  g.add(M(mesh(new THREE.TorusGeometry(.009,.0018,8,18),glow(0x9fe8ff)),0,0,-.03));
  const bl=new THREE.Group();bl.name='bl';
  bl.add(mesh(new THREE.BoxGeometry(.005,.003,1),glow(0xffffff)));
  bl.add(mesh(new THREE.BoxGeometry(.016,.009,1),glow(COL,.38)));
  bl.scale.z=.001;g.add(bl);g.add(M(led(),0,.016,.02));return g},
 laser(){const g=new THREE.Group(),m1=MA,m2=MB;
  g.add(M(lathe([[.01,0],[.015,.01],[.018,.03],[.015,.05],[.01,.062]],m1,16),0,0,.02));
  const ln=mesh(new THREE.SphereGeometry(.011,12,12),glow(0xff4060));ln.position.z=-.046;ln.name='ln';g.add(ln);
  for(let i=0;i<3;i++){const a=i*Math.PI*2/3;g.add(M(mesh(new THREE.BoxGeometry(.004,.004,.035),m2),Math.cos(a)*.016,Math.sin(a)*.016,-.036))}
  g.add(M(mesh(new THREE.TorusGeometry(.016,.0014,8,22),glow(0xff4060)),0,0,-.052));
  g.add(M(led(),0,.02,.02));return g}};
const TL={
 cacciavite(){const g=new THREE.Group(),m1=metal(0x20507f,true);
  g.add(M(lathe([[.009,0],[.013,.008],[.0135,.03],[.012,.052],[.006,.06]],m1,14),0,0,.05));
  g.add(M(cylz(.003,.06,metal(0xcfe8ff)),0,0,-.03));
  g.add(M(mesh(new THREE.SphereGeometry(.006,10,10),glow(0xffffff)),0,0,-.06));return g},
 saldatore(){const g=new THREE.Group(),m1=metal(0x7a3a14,true);
  const bd=mesh(new THREE.SphereGeometry(.02,14,10),m1);bd.scale.set(.9,1,2);g.add(bd);
  const gp=cylz(.01,.05,metal(0x20507f));gp.rotation.x=0;gp.position.set(0,-.03,.015);g.add(gp);
  const nz=mesh(new THREE.ConeGeometry(.012,.04,12),m1);nz.rotation.x=-Math.PI/2;nz.position.z=-.05;g.add(nz);
  const tp=mesh(new THREE.SphereGeometry(.006,10,10),glow(0xff7020));tp.position.z=-.068;tp.name='tp';g.add(tp);return g},
 calibratore(){const g=new THREE.Group(),m1=metal(0x15605f,true);
  g.add(M(lathe([[.008,0],[.012,.01],[.012,.05],[.007,.058]],m1,14),0,0,.05));
  g.add(M(cylz(.0025,.04,metal(0xcfe8ff)),0,0,-.025));
  const r=M(mesh(new THREE.TorusGeometry(.03,.0025,8,28),glow(0x00ffd5)),0,0,-.06);r.name='spin';g.add(r);
  const r2=M(mesh(new THREE.TorusGeometry(.02,.002,8,24),glow(0x9fffee,.8)),0,0,-.06);r2.rotation.x=Math.PI/2;r2.name='spin2';g.add(r2);return g}};
const OFF={cannone:[.09,.05,0],propulsore:[-.03,.05,0],scudo:[.05,-.1,0],spada:[.09,-.03,0],laser:[.1,.05,.03]},SY={cannone:.024,propulsore:.018,scudo:.016,spada:.016,laser:.022};
const items=[],W={on:false,hp:100,en:100,sc:0,wave:1,ds:[],bl:[],fx:[],sp:1,cd:0,bc:0,lz:0,hud:0,sw:0},M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),Y=V().set(0,1,0),TP=V(),SP=V(),TV=V(),HP=V();
let rec=+LS('jv_war')||0,wt=0,BEAM,T=0,GH,lp=-1,fin=0,sel=null,BN=null,drag=null,HBM=null,HH=null,holo=null,holoKey='',SR=null,MQ=null,MI=null,MG=null,SG=null,stex=null,scrKey='',scrT=0;
const cust={t:0,z:-1,ry:0},PO=[],MKS=[],FO=[],MQW={},HS=1.5,MS=1.6;
let PL=[1,1,1,1,1,1,3,1];try{const a=JSON.parse(LS('jv_plates'));if(Array.isArray(a)&&a.length==8)PL=a.map(x=>(+x||0)&3)}catch(e){}
const ZN=['Pollice','Indice','Medio','Anulare','Mignolo','Palmo','Dorso','Polso'];
const VN=[['Libero','Liscio','Rinforzato','Energia'],['Libero','Piastra','Piastra e anelli','Repulsore palmare'],['Libero','Piastra','Nervature','Reattore'],['Libero','Bracciale',"Prese d'aria",'Lame']];
const vn=z=>VN[z<5?0:z-4][PL[z]];
const say=t=>{J.setStatus(t);if(J.toast)J.toast(t)};
const DG=new THREE.OctahedronGeometry(.07),DM=new THREE.MeshBasicMaterial({color:0xff8a2a,wireframe:true}),BG=new THREE.SphereGeometry(.014,8,8),BM2=new THREE.MeshBasicMaterial({color:0x9fe8ff});
const byN=n=>items.find(i=>i.n==n);
const DESC={cannone:'Cannone repulsore da polso. Spara colpi di plasma. Gesto: pizzico dell\'indice.',propulsore:'Propulsori: onda d\'urto che respinge i droni e più energia. Gesto: pizzico dell\'anulare.',scudo:'Scudo esagonale: assorbe i droni e ricarica energia. Funziona da solo.',spada:'Spada al plasma retrattile. Gesto: pizzico del mignolo.',laser:'Laser continuo ad alta precisione. Gesto: pizzico del medio.',
 cacciavite:'Stringe le 3 viti di un pezzo montato: tenga la punta su ogni vite.',saldatore:'Salda un pezzo già avvitato (livello 2): tenga la punta sul pezzo.',calibratore:'Calibra un pezzo saldato (livello 3): potenza massima.'};
const STAT={cannone:[.7,.5,.8],propulsore:[.9,.8,.4],scudo:[.5,.2,.3],spada:[.85,.3,.2],laser:[.6,.7,1]};
function label(txt){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.fillStyle='rgba(0,10,25,.55)';g.fillRect(0,8,256,48);g.fillStyle='#bfe8ff';g.font='bold 30px system-ui';g.textAlign='center';g.fillText(txt.toUpperCase(),128,43);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));s.scale.set(.12,.03,1);return s}
function mkItem(k,n,b,i){const o=b();if(k=='t'){const tp=new THREE.Object3D();tp.position.z=-.06;o.add(tp);o.userData.tip=tp}
 const it={k,n,o,i,home:V(),loc:k=='p'?V().set(-.32+i*.16,.1,-.02):V().set(-.2+i*.2,.1,.14),held:null,hand:null,temp:false,lvl:0,sw:[],w:0,c:0,b:0,rc:0,lb:label(n)};
 if(k=='p')for(const q of[[-.02,SY[n],-.01],[.02,SY[n],-.01],[0,SY[n],.03]]){const m=mesh(new THREE.CylinderGeometry(.006,.006,.004,6),glow(0xffffff));m.position.set(...q);o.add(m);it.sw.push({m,t:0,ok:false})}
 J.scene.add(o);J.scene.add(it.lb);items.push(it)}
function setLvl(it,l,q){it.lvl=l;it.b=.35;it.o.traverse(c=>{if(c.name=='lv')c.material.color.setHex(LC[l])});for(const s of it.sw){s.m.visible=l==0;if(l>0)s.ok=true}if(l>0&&!q)fx(it.o.position,.14)}
function unmountIt(it){it.hand=null;it.temp=false;setLvl(it,0,true);for(const s of it.sw){s.ok=false;s.t=0;s.m.material.color.setHex(0xffffff)}}
function save(){const s={};for(const it of items)if(it.hand&&!it.temp)s[it.n]={hi:J.hands.indexOf(it.hand),lvl:it.lvl};SS('jv_arm',JSON.stringify(s));draw()}
function draw(){const L=items.filter(i=>i.hand).map(i=>i.n+' L'+i.lvl).join(', ')||'nessuno';
 J.bP.draw([['Mani: '+J.hand(),'#ffffff'],['Montati: '+L,''],[W.on?'HP '+(W.hp|0)+'  Punti '+W.sc:'Record: '+rec,''],['GIOCA parte subito, anche senza pezzi montati.','#80d0ff'],['Gesti: indice=cannone medio=laser anulare=repulsore mignolo=spada','#80d0ff'],['Banco: pizzichi la barra davanti per spostarlo.','#80d0ff']])}
// ---------- mani ----------
function frame(H,g){const w=g('wrist'),m=g('middle-finger-metacarpal'),i=g('index-finger-metacarpal'),p=g('pinky-finger-metacarpal');if(!w||!m||!i||!p)return null;
 const f=m.clone().sub(w).normalize(),n=f.clone().cross(i.clone().sub(p)).normalize(),d=H.hand=='left'?n.negate():n;return{w:w.clone(),f,d,s:d.clone().cross(f).negate()}}
function orient(o,fm){M4.makeBasis(fm.s,fm.d,fm.f.clone().negate());o.quaternion.setFromRotationMatrix(M4)}
// ---------- guanto armatura personalizzabile (3D) ----------
const FCH=[['thumb-metacarpal','thumb-phalanx-proximal','thumb-phalanx-distal','thumb-tip']];
for(const f of['index-finger','middle-finger','ring-finger','pinky-finger'])FCH.push([f+'-phalanx-proximal',f+'-phalanx-intermediate',f+'-phalanx-distal',f+'-tip']);
function mkG(k){const G={k,f:[],root:new THREE.Group(),pg:new THREE.Group(),tm:glow(0xffffff)};G.root.visible=false;G.pg.visible=false;
 FCH.forEach((ch,fi)=>{const F={fi,s:[],j:[]};
  ch.forEach((n,i)=>{const last=i==ch.length-1,r=.0095-i*.0012-(fi==0?.0012:0),jo={n,last,m1:null,m3:null};
   if(last){jo.m1=mesh(new THREE.SphereGeometry(.0062,10,8),fi<2?G.tm:GH);G.root.add(jo.m1)}
   else{jo.m1=mesh(new THREE.SphereGeometry(r*1.12,10,8),MB);jo.m3=mesh(new THREE.SphereGeometry(r*1.05,10,8),GH);G.root.add(jo.m1,jo.m3);
    const nd=new THREE.Group(),body=mesh(new THREE.CylinderGeometry(Math.max(.004,r-.0012),r,1,10),MA),band=mesh(new THREE.TorusGeometry(r*1.22,.0022,6,14),MB),g1=mesh(new THREE.TorusGeometry(r*1.15,.0013,6,14),GH),g2=mesh(new THREE.TorusGeometry(r*1.15,.0013,6,14),GH);
    band.rotation.x=Math.PI/2;g1.rotation.x=Math.PI/2;g2.rotation.x=Math.PI/2;nd.add(body,band,g1,g2);
    const s={a:n,b:ch[i+1],nd,body,band,g1,g2,sp:null};
    if(i==ch.length-2){s.sp=mesh(new THREE.ConeGeometry(.0048,.02,8),MA);nd.add(s.sp)}
    G.root.add(nd);F.s.push(s)}
   F.j.push(jo)});
  G.f.push(F)});
 buildPG(G);J.scene.add(G.root,G.pg);return G}
function buildPG(G){const pg=G.pg,ell=(a,b,c,m)=>{const e=mesh(new THREE.SphereGeometry(1,18,12),m);e.scale.set(a,b,c);return e},ng=()=>({b:new THREE.Group(),e2:new THREE.Group(),e3:new THREE.Group()});
 const pa=ng(),dr=ng(),wr=ng();G.pa=pa;G.dr=dr;G.wr=wr;
 // palmo (lato -Y)
 pa.b.add(M(ell(.04,.011,.05,MA),0,-.014,-.05));for(let i=0;i<4;i++)pa.b.add(M(mesh(new THREE.SphereGeometry(.008,10,8),MB),(i-1.5)*.02,-.016,-.094));
 for(const r of[.012,.021]){const t=M(mesh(new THREE.TorusGeometry(r,.0014,6,28),GH),0,-.0235,-.05);t.rotation.x=Math.PI/2;pa.e2.add(t)}
 {const g=new THREE.Group();g.position.set(0,-.026,-.05);g.rotation.x=Math.PI/2;g.add(mesh(new THREE.TorusGeometry(.014,.0022,8,26),GH),mesh(new THREE.CircleGeometry(.0105,20),glow(0xcfefff,.85)));const ro=mesh(new THREE.TorusGeometry(.021,.001,6,30),GH);g.add(ro);G.rp=g;G.rpo=ro;pa.e3.add(g)}
 // dorso (lato +Y)
 dr.b.add(M(ell(.042,.011,.05,MA),0,.012,-.048));for(let i=0;i<4;i++)dr.b.add(M(mesh(new THREE.SphereGeometry(.008,10,8),MB),(i-1.5)*.02,.015,-.094));
 for(let i=0;i<4;i++)dr.e2.add(M(mesh(new THREE.BoxGeometry(.004,.006,.07),MB),(i-1.5)*.011,.026,-.05));
 {const g=new THREE.Group();g.position.set(0,.026,-.05);g.rotation.x=-Math.PI/2;g.add(mesh(new THREE.TorusGeometry(.015,.0022,8,26),GH),mesh(new THREE.CircleGeometry(.011,20),glow(0xcfefff,.85)));const ro=mesh(new THREE.TorusGeometry(.021,.001,6,30),GH);g.add(ro);G.rc=g;G.rco=ro;dr.e3.add(g)}
 // polso (bracciale verso il gomito = +Z)
 const br=mesh(new THREE.CylinderGeometry(.034,.037,.055,20,1,true),MA);br.rotation.x=Math.PI/2;br.position.z=.02;wr.b.add(br);
 wr.b.add(M(mesh(new THREE.TorusGeometry(.036,.0022,6,28),GH),0,0,-.008),M(mesh(new THREE.TorusGeometry(.037,.0016,6,28),GH),0,0,.047));
 for(let i=0;i<6;i++){const a=i*Math.PI/3,v=M(mesh(new THREE.BoxGeometry(.012,.004,.022),MB),Math.cos(a)*.0385,Math.sin(a)*.0385,.02);v.rotation.z=a+Math.PI/2;wr.e2.add(v)}
 for(const x of[-1,1]){const c=M(mesh(new THREE.ConeGeometry(.012,.07,4),MA),x*.042,0,.08);c.rotation.x=Math.PI/2;wr.e3.add(c);const c2=M(mesh(new THREE.ConeGeometry(.005,.045,4),GH),x*.042,0,.075);c2.rotation.x=Math.PI/2;wr.e3.add(c2)}
 pg.add(pa.b,pa.e2,pa.e3,dr.b,dr.e2,dr.e3,wr.b,wr.e2,wr.e3)}
function updG(G,jp,fm,on,pinch){G.root.visible=on;if(!on){G.pg.visible=false;return}const k=G.k;
 G.tm.color.setHex(pinch?0xffffff:J.palc());
 for(const F of G.f){const v=PL[F.fi];
  for(const s of F.s){const A=jp(s.a),B=jp(s.b),vis=v>0&&!!A&&!!B;s.nd.visible=vis;if(!vis)continue;
   s.nd.position.copy(A);SP.copy(B).sub(A);const L=SP.length();s.nd.quaternion.setFromUnitVectors(Y,SP.divideScalar(L||1));s.nd.scale.setScalar(k);const Lk=L/k,wd=v==2?1.12:v==3?.8:1;
   s.body.position.y=Lk/2;s.body.scale.set(wd,Lk,wd);s.band.visible=v>=2;s.band.position.y=Lk*.82;s.g1.visible=s.g2.visible=v==3;s.g1.position.y=Lk*.28;s.g2.position.y=Lk*.6;if(s.sp){s.sp.visible=v==3;s.sp.position.y=Lk+.01}}
  for(const j of F.j){const A=jp(j.n),vis=v>0&&!!A;j.m1.visible=vis&&(j.last||v<3);if(j.m3)j.m3.visible=vis&&v==3;if(vis){j.m1.position.copy(A);j.m1.scale.setScalar(k);if(j.m3){j.m3.position.copy(A);j.m3.scale.setScalar(k)}}}}
 if(!fm){G.pg.visible=false;return}
 G.pg.visible=true;orient(G.pg,fm);G.pg.position.copy(fm.w);G.pg.scale.setScalar(k);
 const a=PL[5],b=PL[6],c=PL[7];G.pa.b.visible=a>=1;G.pa.e2.visible=a==2;G.pa.e3.visible=a==3;G.dr.b.visible=b>=1;G.dr.e2.visible=b==2;G.dr.e3.visible=b==3;G.wr.b.visible=c>=1;G.wr.e2.visible=c==2;G.wr.e3.visible=c==3;
 const pu=1+.08*Math.sin(T*5)+(pinch?.3:0);G.rp.scale.setScalar(pu);G.rc.scale.setScalar(pu);G.rco.rotation.z+=.04;G.rpo.rotation.z-=.05}
// ---------- afferrare, montare ----------
const hcen=H=>H.fm.w.clone().addScaledVector(H.fm.f,.06);
function pickUp(H){let b=null,bd=.09;for(const it of items){if(it.held)continue;const k=it.o.position.distanceTo(H.mid);if(k<bd){bd=k;b=it}}
 if(b){if(b.hand){unmountIt(b);save()}b.held=H;H.held=b;SND.grab()}}
function drop(H){const it=H.held;H.held=null;if(!it)return;it.held=null;
 if(it.k=='p')for(const O of J.hands)if(O!==H&&O.ok&&hcen(O).distanceTo(it.o.position)<.18){it.hand=O;SND.snap();say(it.n+' agganciato: stringa le 3 viti col cacciavite.');save();return}}
const emit=it=>{const o=OFF[it.n],fm=it.hand.fm;return fm.w.clone().addScaledVector(fm.f,o[0]+.06).addScaledVector(fm.d,o[1])};
function animO(o,n,dt,i){const g=q=>o.getObjectByName(q);
 if(n=='scudo'){const s=g('sh');if(s){s.getObjectByName('r1').rotation.z+=dt*.5;s.getObjectByName('r2').rotation.z-=dt*1.1;s.getObjectByName('r3').rotation.z+=dt*1.8}}
 else if(n=='calibratore'){const a=g('spin'),b=g('spin2');if(a)a.rotation.z+=dt*3;if(b)b.rotation.y+=dt*4}
 else if(n=='laser'){const l=g('ln');if(l)l.scale.setScalar(1+.18*Math.sin(T*9))}
 else if(n=='saldatore'){const t=g('tp');if(t)t.scale.setScalar(.8+.4*Math.random())}
 else if(n=='cannone'){const m=g('mz');if(m)m.scale.setScalar(1+.25*Math.sin(T*6+i))}}
// ---------- banco: barra, schermo, proiettore, manichino ----------
const MJ={};const mj=(n,x,y,z)=>{MJ[n]=V().set(x,y,z)};
mj('wrist',0,0,0);mj('thumb-metacarpal',-.025,-.002,-.015);mj('thumb-phalanx-proximal',-.05,-.004,-.042);mj('thumb-phalanx-distal',-.068,-.006,-.068);mj('thumb-tip',-.08,-.007,-.088);
{const FJ={'index-finger':[-.028,-.033,-.092,-.133,-.157,-.175],'middle-finger':[0,-.035,-.095,-.14,-.165,-.185],'ring-finger':[.026,-.031,-.088,-.128,-.15,-.168],'pinky-finger':[.05,-.027,-.08,-.112,-.13,-.145]};
 for(const f in FJ){const[x,zm,zp,zi,zd,zt]=FJ[f];mj(f+'-metacarpal',x,0,zm);mj(f+'-phalanx-proximal',x*1.05,0,zp);mj(f+'-phalanx-intermediate',x*1.1,0,zi);mj(f+'-phalanx-distal',x*1.12,0,zd);mj(f+'-tip',x*1.14,0,zt)}}
for(const n in MJ)MQW[n]=V();
const MZJ=['thumb-phalanx-distal','index-finger-phalanx-intermediate','middle-finger-phalanx-intermediate','ring-finger-phalanx-intermediate','pinky-finger-phalanx-intermediate'];
const zpos=z=>z<5?MJ[MZJ[z]].clone():z==5?V().set(0,-.04,-.05):z==6?V().set(0,.04,-.05):V().set(0,0,.03);
function addPoke(o,r,fn,dw,vis){PO.push({o,r,fn,dw:dw||.3,t:0,armed:true,n:false,s0:o.scale.x,sz:o.scale.z,vis})}
function bump(z){PL[z]=(PL[z]+1)%4;SS('jv_plates',JSON.stringify(PL));cust.t=5;cust.z=z;if(z==5)cust.ry=Math.PI;else if(z==6)cust.ry=0;SND.zap();if(J.hsv()!=3&&J.setStyle)J.setStyle(3);say(ZN[z]+': '+vn(z))}
function setFin(i){fin=i;const f=FIN[i];MA.color.setHex(f.a);MB.color.setHex(f.b);MA.specular.setHex(f.s);MB.specular.setHex(f.s);for(const o of FO)o.ring.visible=o.i==i}
function pickFin(i){setFin(i);SS('jv_fin',i);cust.t=5;cust.z=-1;SND.fin();say('Finitura: '+FIN[i].n)}
function autoBuild(){const it=sel;if(!it||it.k!='p'){say('Selezioni prima un pezzo, Signore.');return}if(it.held){say('Lasci il pezzo e riprovi, Signore.');return}
 const R=J.hands.find(h=>h.ok&&h.hand=='right')||J.hands.find(h=>h.ok);if(!it.hand){if(!R){say('Mostri le mani, Signore.');return}it.hand=R;it.temp=false}
 for(const s of it.sw){s.ok=true}setLvl(it,3);save();SND.calib();say(it.n+' completato al livello 3.')}
function unmountSel(){const it=sel;if(!it||!it.hand){say('Il pezzo selezionato non è montato.');return}unmountIt(it);save();SND.snap();say(it.n+' smontato.')}
function buildBench(){const B=J.bench;BN=new THREE.Group();B.add(BN);
 HBM=glow(J.palc(),.9);const hb=mesh(new THREE.CylinderGeometry(.013,.013,.3,14),HBM);hb.rotation.z=Math.PI/2;hb.position.set(0,.014,.42);BN.add(hb);
 for(const x of[-.15,.15])BN.add(M(mesh(new THREE.SphereGeometry(.02,12,10),MA),x,.014,.42));
 const hl=label('sposta banco');hl.position.set(0,.07,.42);hl.scale.set(.2,.05,1);BN.add(hl);
 // schermo
 const scr=new THREE.Group();scr.position.set(0,.3,-.52);scr.rotation.x=-.15;BN.add(scr);
 const SC=document.createElement('canvas');SC.width=1024;SC.height=576;SG=SC.getContext('2d');stex=new THREE.CanvasTexture(SC);
 scr.add(mesh(new THREE.BoxGeometry(.66,.38,.012),MB));const pl=mesh(new THREE.PlaneGeometry(.64,.36),new THREE.MeshBasicMaterial({map:stex,transparent:true,side:THREE.DoubleSide}));pl.position.z=.008;scr.add(pl);
 for(const x of[-.2,.2])BN.add(M(mesh(new THREE.CylinderGeometry(.008,.01,.14,10),MB),x,.07,-.53));
 // proiettore dell'anteprima
 const pj=new THREE.Group();pj.position.set(-.21,0,-.36);BN.add(pj);
 pj.add(M(mesh(new THREE.CylinderGeometry(.085,.095,.012,28),MB),0,.006,0));
 const pr=mesh(new THREE.TorusGeometry(.08,.002,8,40),GH);pr.rotation.x=Math.PI/2;pr.position.y=.013;pj.add(pr);
 pj.add(M(mesh(new THREE.CylinderGeometry(.095,.06,.3,28,1,true),glow(COL,.07)),0,.16,0));
 SR=mesh(new THREE.TorusGeometry(.075,.0016,6,40),glow(0x9fe8ff,.8));SR.rotation.x=Math.PI/2;pj.add(SR);
 HH=new THREE.Group();HH.position.y=.17;pj.add(HH);
 // manichino (mano da personalizzare)
 MQ=new THREE.Group();MQ.position.set(.45,.12,.02);MQ.scale.setScalar(MS);BN.add(MQ);MI=new THREE.Group();MI.rotation.x=Math.PI/2;MQ.add(MI);
 BN.add(M(mesh(new THREE.CylinderGeometry(.1,.11,.01,28),MB),.45,.005,.02),M(mesh(new THREE.CylinderGeometry(.006,.006,.12,8),MA),.45,.06,.02));
 const rg=mesh(new THREE.TorusGeometry(.1,.002,8,40),GH);rg.rotation.x=Math.PI/2;rg.position.set(.45,.012,.02);BN.add(rg);
 const ringT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.arc(32,32,24,0,7);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(32,32,6,0,7);g.fill();return new THREE.CanvasTexture(c)})();
 for(let z=0;z<8;z++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:ringT,color:0xffd070,transparent:true,depthTest:false}));sp.scale.set(.045,.045,1);sp.position.copy(zpos(z));sp.renderOrder=5;MI.add(sp);MKS.push(sp);addPoke(sp,.035,()=>bump(z),.28)}
 const tl=label('personalizza mano');tl.position.set(.45,.5,.02);tl.scale.set(.2,.05,1);BN.add(tl);
 MG=mkG(MS);
 // finiture
 FIN.forEach((f,i)=>{const o=new THREE.Group(),bl=mesh(new THREE.SphereGeometry(.026,16,12),mkM(f.a,f.s)),rg2=mesh(new THREE.TorusGeometry(.036,.003,8,28),glow(0xffffff));o.add(bl,rg2);o.position.set(-.4,.07,-.05+i*.1);BN.add(o);FO.push({i,ring:rg2});addPoke(o,.05,()=>pickFin(i),.3)});
 const fl=label('finitura');fl.position.set(-.4,.16,.1);fl.scale.set(.14,.035,1);BN.add(fl);
 // AUTO e SMONTA
 [['auto',.12,autoBuild],['smonta',.26,unmountSel]].forEach(([nm,z,fn])=>{const o=new THREE.Group();o.add(mesh(new THREE.CylinderGeometry(.03,.03,.012,20),MB),M(mesh(new THREE.TorusGeometry(.03,.003,8,24),GH),0,.008,0));o.children[1].rotation.x=Math.PI/2;
  const lb=label(nm);lb.position.y=.06;lb.scale.set(.1,.025,1);o.add(lb);o.position.set(.34,.02,z);BN.add(o);addPoke(o,.05,fn,.4)});
 setFin(fin)}
// anteprima 3D del pezzo selezionato
function holoSet(it){const key=it.n+':'+it.lvl+(it.hand?'m':'');if(key==holoKey||!HH)return;holoKey=key;if(holo)HH.remove(holo);
 const tp0=it.o.userData.tip;delete it.o.userData.tip;try{holo=it.o.clone(true)}finally{if(tp0)it.o.userData.tip=tp0}holo.position.set(0,0,0);holo.quaternion.set(0,0,0,1);holo.scale.setScalar(HS);holo.visible=true;
 if(it.n=='spada'){const bl=holo.getObjectByName('bl');if(bl){bl.scale.z=.45;bl.position.z=-.25}}
 HH.add(holo)}
function pickSel(){for(const H of J.hands)if(H.held)return H.held;
 let b=null,bd=.1;for(const H of J.hands){const j=H.ok&&H.h.joints['index-finger-tip'];if(!j||!j.visible)continue;for(const it of items){if(it.hand||it.held)continue;const k=it.o.position.distanceTo(j.position);if(k<bd){bd=k;b=it}}}
 return b||sel||items[0]}
function wrapT(g,t,w){const o=[];let l='';for(const x of String(t).split(' ')){const s=l?l+' '+x:x;if(g.measureText(s).width>w&&l){o.push(l);l=x}else l=s}o.push(l);return o}
function scrDraw(){const g=SG,it=sel;if(!g||!it)return;g.clearRect(0,0,1024,576);g.fillStyle='rgba(0,12,28,.9)';g.fillRect(0,0,1024,576);g.strokeStyle='#2aa8ff';g.lineWidth=5;g.strokeRect(4,4,1016,568);
 g.fillStyle='rgba(42,168,255,.18)';g.fillRect(4,4,1016,70);g.fillStyle='#2aa8ff';g.fillRect(4,4,60,9);g.fillRect(4,4,9,50);g.fillRect(960,563,60,9);g.fillRect(1011,522,9,50);g.textAlign='left';
 if(cust.t>0){g.font='bold 38px system-ui';g.fillStyle='#fff';g.fillText('PERSONALIZZA MANO',24,54);
  if(cust.z>=0){g.font='bold 44px system-ui';g.fillStyle='#ffd070';g.fillText(ZN[cust.z]+': '+vn(cust.z),24,130)}else{g.font='bold 44px system-ui';g.fillStyle='#ffd070';g.fillText('Finitura: '+FIN[fin].n,24,130)}
  g.font='28px system-ui';for(let i=0;i<8;i++){g.fillStyle=i==cust.z?'#fff':'#8fcff0';g.fillText((i==cust.z?'▶ ':'   ')+ZN[i],24,190+i*38);g.fillStyle=i==cust.z?'#00ffd5':'#5fa8d0';g.fillText(vn(i),230,190+i*38)}
  g.fillStyle='#2aa8ff';g.font='bold 28px system-ui';g.fillText('FINITURA',640,190);g.font='28px system-ui';FIN.forEach((f,i)=>{g.fillStyle=i==fin?'#fff':'#8fcff0';g.fillText((i==fin?'▶ ':'   ')+f.n,640,232+i*38)});
  g.fillStyle='#6fb8e8';g.font='24px system-ui';g.fillText('Tocchi i cerchi gialli sulla mano per cambiare i pezzi.',24,550);}
 else{g.font='bold 40px system-ui';g.fillStyle='#fff';g.fillText((it.k=='p'?'PEZZO · ':'ATTREZZO · ')+it.n.toUpperCase(),24,54);
  g.strokeStyle='rgba(42,168,255,.3)';g.lineWidth=2;for(let i=0;i<=6;i++){g.beginPath();g.moveTo(20+i*50,100);g.lineTo(20+i*50,500);g.stroke()}for(let i=0;i<=8;i++){g.beginPath();g.moveTo(20,100+i*50);g.lineTo(320,100+i*50);g.stroke()}
  g.fillStyle='#8fdcff';g.font='bold 22px system-ui';g.fillText('ANTEPRIMA 3D',24,532);
  const x0=360;let st=it.held?'IN MANO':it.hand?'MONTATO · MANO '+(it.hand.hand=='left'?'SINISTRA':'DESTRA'):'SUL BANCO';
  g.font='bold 34px system-ui';g.fillStyle=it.hand?'#00ffd5':'#ffd070';g.fillText(st,x0,120);
  g.font='27px system-ui';g.fillStyle='#bfe8ff';wrapT(g,DESC[it.n]||'',640).slice(0,3).forEach((s,i)=>g.fillText(s,x0,166+i*36));
  if(it.k=='p'){const stt=STAT[it.n]||[.5,.5,.5],f=Math.min(1,.55+.15*it.lvl);['POTENZA','CONSUMO','PORTATA'].forEach((nm,i)=>{const y=300+i*40,v=i==0?Math.min(1,stt[0]*f*1.3):stt[i];g.font='bold 22px system-ui';g.fillStyle='#8fcff0';g.fillText(nm,x0,y);g.fillStyle='rgba(42,168,255,.2)';g.fillRect(x0+150,y-18,320,20);g.fillStyle=i==1?'#ffa030':'#2aa8ff';g.fillRect(x0+150,y-18,320*v,20)});
   const ns=it.sw.filter(s=>s.ok).length,L=['1 Aggancia','2 Viti '+(it.lvl>=1?3:ns)+'/3','3 Salda','4 Calibra'],dn=[!!it.hand,it.lvl>=1,it.lvl>=2,it.lvl>=3];let cur=dn.indexOf(false);
   L.forEach((s,i)=>{g.fillStyle=dn[i]?'#00ffd5':i==cur?'#ffffff':'#4a7fa8';g.fillRect(x0+i*162,438,152,5);g.font='bold 21px system-ui';g.fillText((dn[i]?'✓ ':'')+s,x0+i*162,472)})}
  else{g.font='26px system-ui';g.fillStyle='#8fcff0';g.fillText(it.n=='cacciavite'?'Livello 0 → 1 (3 viti)':it.n=='saldatore'?'Livello 1 → 2':'Livello 2 → 3',x0,320)}
  g.fillStyle='#6fb8e8';g.font='22px system-ui';g.fillText('Pizzichi un pezzo e lo porti sull\'altra mano per montarlo.',x0,548)}
 stex.needsUpdate=true}
function scrStep(dt){if(!stex||!sel)return;scrT+=dt;const k=sel.n+'|'+sel.lvl+'|'+(sel.hand?sel.hand.hand:'')+(sel.held?'h':'')+'|'+sel.sw.map(s=>s.ok?1:0).join('')+PL.join('')+fin+(cust.t>0?'c'+cust.z:'');
 if(k!=scrKey||scrT>1){scrKey=k;scrT=0;scrDraw()}}
function mqStep(dt){if(!MQ||!MI)return;cust.t=Math.max(0,cust.t-dt);
 MQ.rotation.y+=((cust.ry+.28*Math.sin(T*.8))-MQ.rotation.y)*Math.min(1,dt*4);MQ.updateMatrixWorld(true);
 for(const n in MJ)MQW[n].copy(MJ[n]).applyMatrix4(MI.matrixWorld);
 const cz=Math.cos(MQ.rotation.y);MKS[5].visible=cz<-.25;MKS[6].visible=cz>.25;
 MKS.forEach((s,i)=>s.material.color.setHex(i==cust.z&&cust.t>0?0xffffff:0xffd070));
 const fm=frame({hand:'right'},n=>MQW[n]);updG(MG,n=>MQW[n],fm,true,false)}
function pokeStep(dt){if(!PO.length||W.on)return;for(const p of PO)p.n=false;
 for(const H of J.hands){const j=H.ok&&!H.pi&&H.h.joints['index-finger-tip'];if(!j||!j.visible)continue;let b=null,bd=9;
  for(const p of PO){if(!p.o.visible||(p.vis&&!p.vis()))continue;p.o.getWorldPosition(TV);const d=TV.distanceTo(j.position);if(d<p.r&&d<bd){bd=d;b=p}}if(b)b.n=true}
 for(const p of PO){if(p.n){p.t+=dt;if(p.t>p.dw&&p.armed){p.armed=false;p.fn()}}else{p.t=Math.max(0,p.t-dt*3);if(p.t==0)p.armed=true}
  const f=1+.4*Math.min(1,p.t/p.dw);p.o.scale.set(p.s0*f,p.s0*f,p.sz*f)}}
function startDrag(H){drag={H};say('Sposti il banco, Signore.')}
function endDrag(){drag=null;say('Banco posizionato.')}
function dragStep(dt){if(!drag)return;const B=J.bench,H=drag.H;if(!H.ok){endDrag();return}
 let th=B.rotation.y;const tg=Math.atan2(J.cp.x-B.position.x,J.cp.z-B.position.z);let dl=tg-th;dl=Math.atan2(Math.sin(dl),Math.cos(dl));th+=dl*Math.min(1,dt*6);B.rotation.y=th;
 TP.set(H.mid.x-.42*Math.sin(th),H.mid.y-.014,H.mid.z-.42*Math.cos(th));B.position.lerp(TP,Math.min(1,dt*14));B.position.y=Math.min(J.cp.y-.25,Math.max(J.cp.y-1.1,B.position.y))}
// ---------- ciclo ----------
function tick(dt,xr){if(!xr)return;T+=dt;let lock=W.on;const B=J.bench;B.updateMatrixWorld(true);
 const pc=J.palc();if(pc!==lp){lp=pc;GH.color.setHex(pc);if(HBM)HBM.color.setHex(pc)}
 HP.set(0,.014,.42).applyMatrix4(B.matrixWorld);
 for(const H of J.hands){const j=H.h.joints,g=n=>j[n]&&j[n].visible?j[n].position:null;H.fm=frame(H,g);
  const th=g('thumb-tip'),ix=g('index-finger-tip'),md=g('middle-finger-tip'),rg=g('ring-finger-tip'),pk=g('pinky-finger-tip');
  if(!H.fm||!th||!ix||!md||!rg||!pk){H.ok=false;H.was=false;H.pi=false;if(H.held)drop(H);if(drag&&drag.H===H)endDrag();continue}
  H.ok=true;H.pi=th.distanceTo(ix)<.03;H.pm=th.distanceTo(md)<.03;H.pr=th.distanceTo(rg)<.03;H.pk2=th.distanceTo(pk)<.03;H.mid=th.clone().add(ix).multiplyScalar(.5);
  TV.copy(H.mid);B.worldToLocal(TV);if(Math.abs(TV.x)<.85&&TV.z>-.72&&TV.z<.62&&TV.y>-.2&&TV.y<.36)lock=true;
  if(H.held||(drag&&drag.H===H))lock=true;
  if(!W.on&&!J.kbOpen()){if(H.pi&&!H.was){if(!H.held&&H.mid.distanceTo(HP)<.1)startDrag(H);else pickUp(H)}
   if(!H.pi){if(H.held)drop(H);if(drag&&drag.H===H)endDrag()}}
  H.was=H.pi}
 J.lock=lock;
 const arm=J.hsv()==3;for(const H of J.hands)if(H.G)updG(H.G,H.jp,H.fm,arm&&!!H.ok,!!H.pi);
 if(HBM){let nr=false;for(const H of J.hands)if(H.ok&&H.mid.distanceTo(HP)<.1)nr=true;HBM.color.setHex(nr||drag?0xffffff:pc)}
 for(const it of items){const o=it.o;it.home.copy(it.loc).applyMatrix4(B.matrixWorld);
  if(it.held&&it.held.ok){orient(o,it.held.fm);o.position.copy(it.held.mid);if(it.k=='t')o.position.addScaledVector(it.held.fm.f,.05);o.scale.setScalar(it.k=='t'?1:1.2)}
  else if(it.hand){o.visible=!!it.hand.ok;if(it.hand.ok){const fm=it.hand.fm,f=OFF[it.n];orient(o,fm);o.position.copy(fm.w).addScaledVector(fm.f,f[0]-it.rc).addScaledVector(fm.d,f[1]).addScaledVector(fm.s,f[2]);o.scale.setScalar(1);if(it.rc>0)it.rc=Math.max(0,it.rc-dt*.15)}}
  else{o.visible=true;SP.copy(it.home);SP.y+=.012*Math.sin(T*2+it.i);o.position.lerp(SP,.25);Q.setFromEuler(E.set(.35,T*.7+it.i*1.3,0));o.quaternion.slerp(Q,.12);o.scale.setScalar(1.4)}
  if(it.b>0){it.b-=dt;o.scale.multiplyScalar(1+.3*Math.max(0,it.b)/.35)}
  it.lb.visible=!(it.held||it.hand);if(it.lb.visible){it.lb.position.copy(it.home);it.lb.position.y-=.075}
  if(o.visible)animO(o,it.n,dt,it.i);
  o.updateMatrixWorld(true)}
 wt-=dt;
 for(const f of W.fx){f.t+=dt;const k=f.t/.35;f.m.scale.setScalar(.05+f.r*k);f.m.material.opacity=Math.max(0,.6*(1-k));if(k>=1)J.scene.remove(f.m)}
 W.fx=W.fx.filter(f=>f.t<.35);
 for(const t of items){if(t.k!='t'||!t.held)continue;t.o.userData.tip.getWorldPosition(TP);
  for(const p of items){if(p.k!='p'||!p.hand||!p.hand.ok)continue;
   if(t.n=='cacciavite'&&p.lvl==0){for(const s of p.sw){if(s.ok)continue;s.m.getWorldPosition(SP);if(SP.distanceTo(TP)<.03){s.t+=dt;s.m.rotation.y+=dt*20;if(s.t>.5){s.ok=true;s.m.material.color.setHex(COL);SND.screw();if(p.sw.every(x=>x.ok)){setLvl(p,1);SND.snap();say(p.n+' fissato. Ora il saldatore.');save()}}}}}
   else if((t.n=='saldatore'&&p.lvl==1)||(t.n=='calibratore'&&p.lvl==2)){if(TP.distanceTo(p.o.position)<.09){const w=t.n=='saldatore',k=w?'w':'c';p[k]+=dt;if(wt<0){wt=.18;w?SND.weld():SND.laser()}
    if(p[k]>1.2){setLvl(p,p.lvl+1);w?SND.weld():SND.calib();say(w?p.n+' saldato. Ora il calibratore.':p.n+' calibrato: potenza massima.');save()}}}}}
 sel=pickSel();dragStep(dt);
 if(HH){holoSet(sel);HH.rotation.y=T*.9;if(holo){holo.rotation.x=.2;animO(holo,sel.n,dt,sel.i)}if(SR){const q=(T*.35)%1;SR.position.y=.02+q*.3;SR.material.opacity=.8*(1-q)}}
 mqStep(dt);pokeStep(dt);scrStep(dt);
 if(W.on)war(dt)}
// ---------- combattimento ----------
function mkDrone(){const g=new THREE.Group();g.add(new THREE.Mesh(DG,DM));g.add(mesh(new THREE.SphereGeometry(.025,10,10),glow(0xffd070)));g.add(mesh(new THREE.TorusGeometry(.09,.003,6,24),glow(0xff8a2a,.7)));return g}
function fx(p,r){const m=new THREE.Mesh(new THREE.SphereGeometry(1,12,12),new THREE.MeshBasicMaterial({color:0xffb050,transparent:true,opacity:.6,wireframe:true}));m.position.copy(p);J.scene.add(m);W.fx.push({m,t:0,r})}
function kill(d,np){if(d.dead)return;d.dead=true;J.scene.remove(d.m);fx(d.m.position,.25);SND.boom();if(!np){W.sc++;W.wave=1+(W.sc/8|0)}}
const hit=(d,a)=>{d.hp-=a;if(d.hp<=0)kill(d)};
function war(dt){const hp=n=>items.find(i=>i.n==n&&i.hand&&i.hand.ok),mu=i=>.6+.4*i.lvl;
 W.cd-=dt;W.bc-=dt;W.sw-=dt;W.lz-=dt;W.sp-=dt;let en=W.en+(12+(hp('propulsore')?8:0))*dt;
 if(W.sp<=0){W.sp=Math.max(.5,1.6-.1*W.wave);const a=(Math.random()-.5)*2,dir=J.ff.clone().multiplyScalar(Math.cos(a)).addScaledVector(J.rr,Math.sin(a)),m=mkDrone();
  m.position.copy(J.cp).addScaledVector(dir,2.4);m.position.y+=Math.random()*.6-.2;J.scene.add(m);W.ds.push({m,hp:2})}
 const ca=hp('cannone');if(ca&&ca.hand.pi&&W.cd<=0&&en>=4){const m=new THREE.Mesh(BG,BM2),e=emit(ca),v=ca.hand.fm.f.clone().multiplyScalar(6);m.position.copy(e);m.scale.set(1,1,3.5);m.lookAt(e.clone().add(v));J.scene.add(m);W.bl.push({m,v,t:1.2,d:1.5*mu(ca)});en-=4;W.cd=.22;ca.rc=.016;SND.shot()}
 BEAM.visible=false;const la=hp('laser');
 if(la&&la.hand.pm&&en>0){const e=emit(la),f=la.hand.fm.f;BEAM.visible=true;BEAM.position.copy(e).addScaledVector(f,1.5);BEAM.quaternion.setFromUnitVectors(Y,f);en-=25*dt;
  for(const d of W.ds){const r=d.m.position.clone().sub(e),t=r.dot(f);if(t>0&&r.addScaledVector(f,-t).length()<.12)hit(d,3*mu(la)*dt)}if(W.lz<=0){W.lz=.09;SND.laser()}}
 const pr=hp('propulsore');
 if(pr){pr.o.traverse(c=>{if(c.name=='fl')c.scale.z=(pr.hand.pr?2.5:1)*(.8+Math.random()*.4)});
  if(pr.hand.pr&&W.bc<=0&&en>=25){en-=25;W.bc=.9;const c=pr.hand.fm.w.clone().addScaledVector(pr.hand.fm.f,.1);fx(c,1.3);for(const d of W.ds)if(d.m.position.distanceTo(c)<1.3)hit(d,3*mu(pr));SND.blast()}}
 const sp=hp('spada');
 if(sp){const want=sp.hand.pk2?.6:.001;sp.len=(sp.len||.001)+(want-(sp.len||.001))*Math.min(1,dt*10);if(want>.5&&!sp.on)SND.sword();sp.on=want>.5;
  const bl=sp.o.getObjectByName('bl');bl.scale.z=sp.len;bl.position.z=-(sp.len/2+.025);
  if(sp.on&&W.sw<=0){W.sw=.25;const e=emit(sp),f=sp.hand.fm.f;for(const d of W.ds){const r=d.m.position.clone().sub(e),t=Math.min(sp.len,Math.max(0,r.dot(f)));if(r.addScaledVector(f,-t).length()<.14)hit(d,2*mu(sp))}}}
 const sc=hp('scudo'),sci=sc?sc.hand.fm.w.clone().addScaledVector(sc.hand.fm.f,.05).addScaledVector(sc.hand.fm.d,-.1):null;
 for(const b of W.bl){b.t-=dt;b.m.position.addScaledVector(b.v,dt);for(const d of W.ds)if(!d.dead&&d.m.position.distanceTo(b.m.position)<.12){hit(d,b.d);b.t=0;break}if(b.t<=0)J.scene.remove(b.m)}
 W.bl=W.bl.filter(b=>b.t>0);
 for(const d of W.ds){if(d.dead)continue;const p=d.m.position,v=J.cp.clone().sub(p),L=v.length();p.addScaledVector(v.normalize(),(.35+.04*W.wave)*dt);d.m.rotation.y+=dt*2;d.m.children[2].rotation.x+=dt*3;
  if(sci&&sci.distanceTo(p)<.3){kill(d);en=Math.min(100,en+8);continue}
  if(L<.3){W.hp-=10;SND.hurt();kill(d,true)}}
 W.ds=W.ds.filter(d=>!d.dead);
 W.en=Math.min(100,en);W.hud-=dt;if(W.hud<=0){W.hud=.4;J.setStatus('HP '+(W.hp|0)+'  EN '+(W.en|0)+'  Punti '+W.sc+'  Onda '+W.wave);draw()}
 if(W.hp<=0)endWar()}
function endWar(){const sc=W.sc;W.on=false;if(BEAM)BEAM.visible=false;for(const d of W.ds)J.scene.remove(d.m);for(const b of W.bl)J.scene.remove(b.m);for(const f of W.fx)J.scene.remove(f.m);W.ds=[];W.bl=[];W.fx=[];
 for(const it of items)if(it.temp)unmountIt(it);
 if(sc>rec){rec=sc;SS('jv_war',rec)}const t='Missione terminata, Signore. Punti: '+sc+'.';say(t);speak(t);draw()}
function equipStd(){const ok=J.hands.filter(h=>h.ok);if(!ok.length)return false;const R=ok.find(h=>h.hand=='right')||ok[0],L=ok.find(h=>h.hand=='left')||ok[0];
 for(const[n,h]of[['cannone',R],['laser',R],['spada',R],['propulsore',L],['scudo',L]]){const it=byN(n);if(!it||it.hand||it.held)continue;it.hand=h;it.temp=true;setLvl(it,1,true);it.b=0}return true}
function toggleWar(){if(W.on){endWar();return}
 if(!J.hands.some(h=>h.ok)){const t='Mostri le mani davanti al visore, Signore.';say(t);speak(t);return}
 let std=false;if(!items.some(i=>i.k=='p'&&i.hand))std=equipStd();
 Object.assign(W,{on:true,hp:100,en:100,sc:0,wave:1,sp:1,cd:0,bc:0,lz:0,hud:0,sw:0,ds:[],bl:[],fx:[]});J.face();SND.ok();
 const t=std?'Armatura standard montata. Droni in arrivo, Signore.':'Sistemi armati. Droni in arrivo, Signore.';say(t);speak(t);draw()}
export function init(jv){J=jv;
 const hl=new THREE.HemisphereLight(0xcfeaff,0x1a2a40,1.5),dl=new THREE.DirectionalLight(0xffffff,1.6);dl.position.set(.5,1,.7);J.scene.add(hl,dl);
 GH=glow(J.palc());fin=Math.max(0,Math.min(3,+LS('jv_fin')||0));setFin(fin);
 BEAM=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,1,6),new THREE.MeshBasicMaterial({color:0xff4060}));BEAM.scale.y=3;BEAM.visible=false;J.scene.add(BEAM);
 PN.forEach((n,i)=>mkItem('p',n,P[n],i));TN.forEach((n,i)=>mkItem('t',n,TL[n],i));
 try{const s=JSON.parse(LS('jv_arm')||'{}');for(const n in s){const it=byN(n);if(it&&J.hands[s[n].hi]){it.hand=J.hands[s[n].hi];setLvl(it,s[n].lvl,true);it.b=0}}}catch(e){}
 J.onPlace=()=>{drag=null};J.tick.push(tick);J.war=toggleWar;J.warOn=()=>W.on;J.draw=draw;J.click=SND.click;
 J.renderer.xr.addEventListener('sessionstart',()=>ac());addEventListener('click',ac);
 for(const H of J.hands){H.h.addEventListener('connected',e=>{H.hand=e.data&&e.data.handedness});H.jp=n=>{const q=H.h.joints[n];return q&&q.visible?q.position:null};try{H.G=mkG(1)}catch(e){say('Errore guanti: '+e.message)}}
 try{buildBench()}catch(e){say('Errore banco: '+e.message)}
 draw()}
