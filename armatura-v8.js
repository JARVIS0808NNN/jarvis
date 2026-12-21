import * as THREE from 'three';
const V=()=>new THREE.Vector3(),LS=k=>{try{return localStorage.getItem(k)}catch(e){return null}},SS=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let J,AC;
// ---------- audio (sintetizzato, gratis) ----------
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state!='running')AC.resume();return AC}
function tone(f0,f1,d,ty,v){const c=ac();if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(v||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d)}
function noise(d,v,fq){const c=ac();if(!c)return;const n=c.sampleRate*d|0,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=fq||1000;g.gain.setValueAtTime(v||.15,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);s.connect(f);f.connect(g);g.connect(c.destination);s.start()}
const SND={click:()=>tone(1100,1500,.03,'square',.04),grab:()=>tone(500,800,.08,'square',.05),snap:()=>{tone(200,420,.12,'triangle',.2);noise(.08,.1,2000)},screw:()=>tone(1300,900,.05,'square',.06),weld:()=>noise(.2,.12,3500),calib:()=>tone(300,1600,.45,'sine',.14),shot:()=>tone(900,120,.15,'sawtooth',.1),laser:()=>tone(240,260,.09,'sawtooth',.04),blast:()=>{tone(130,30,.5,'sine',.3);noise(.4,.2,500)},sword:()=>tone(300,720,.14,'sine',.08),boom:()=>noise(.35,.22,700),hurt:()=>tone(160,60,.3,'square',.14),ok:()=>tone(600,1200,.2,'triangle',.1),zap:()=>tone(700,1500,.07,'triangle',.08),fin:()=>{tone(400,900,.18,'sine',.1);tone(800,1200,.12,'triangle',.05)}};
function speak(t){try{if(J&&J.speak)return J.speak(t);if('speechSynthesis' in window){const u=new SpeechSynthesisUtterance(t);u.lang='it-IT';speechSynthesis.cancel();speechSynthesis.speak(u)}}catch(e){}}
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
const vn=(z,a)=>VN[z<5?0:z-4][(a||DP)[z]];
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
 J.bP.draw([['Mani: '+J.hand(),'#ffffff'],['Montati: '+L,''],[W.on?'HP '+(W.hp|0)+'  Punti '+W.sc:'Record: '+rec,''],['GIOCA parte subito, anche senza pezzi montati.','#80d0ff'],['Gesti: indice=cannone medio=laser anulare=repulsore mignolo=spada','#80d0ff'],['Catalogo: scorra col dito, trascini un pezzo sulla mano ologramma, poi PRONTO.','#80d0ff'],['Banco: pizzichi la barra davanti per spostarlo.','#80d0ff']])}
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
function updG(G,jp,fm,on,pinch,pl){G.root.visible=on;if(!on){G.pg.visible=false;return}const k=G.k;
 G.tm.color.setHex(pinch?0xffffff:J.palc());
 for(const F of G.f){const v=pl[F.fi];
  for(const s of F.s){const A=jp(s.a),B=jp(s.b),vis=v>0&&!!A&&!!B;s.nd.visible=vis;if(!vis)continue;
   s.nd.position.copy(A);SP.copy(B).sub(A);const L=SP.length();s.nd.quaternion.setFromUnitVectors(Y,SP.divideScalar(L||1));s.nd.scale.setScalar(k);const Lk=L/k,wd=v==2?1.12:v==3?.8:1;
   s.body.position.y=Lk/2;s.body.scale.set(wd,Lk,wd);s.band.visible=v>=2;s.band.position.y=Lk*.82;s.g1.visible=s.g2.visible=v==3;s.g1.position.y=Lk*.28;s.g2.position.y=Lk*.6;if(s.sp){s.sp.visible=v==3;s.sp.position.y=Lk+.01}}
  for(const j of F.j){const A=jp(j.n),vis=v>0&&!!A;j.m1.visible=vis&&(j.last||v<3);if(j.m3)j.m3.visible=vis&&v==3;if(vis){j.m1.position.copy(A);j.m1.scale.setScalar(k);if(j.m3){j.m3.position.copy(A);j.m3.scale.setScalar(k)}}}}
 if(!fm){G.pg.visible=false;return}
 G.pg.visible=true;orient(G.pg,fm);G.pg.position.copy(fm.w);G.pg.scale.setScalar(k);
 const a=pl[5],b=pl[6],c=pl[7];G.pa.b.visible=a>=1;G.pa.e2.visible=a==2;G.pa.e3.visible=a==3;G.dr.b.visible=b>=1;G.dr.e2.visible=b==2;G.dr.e3.visible=b==3;G.wr.b.visible=c>=1;G.wr.e2.visible=c==2;G.wr.e3.visible=c==3;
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
// ---------- banco: carosello, schermo, mano ologramma, braccio ----------
const MJ={};const mj=(n,x,y,z)=>{MJ[n]=V().set(x,y,z)};
mj('wrist',0,0,0);mj('thumb-metacarpal',-.025,-.002,-.015);mj('thumb-phalanx-proximal',-.05,-.004,-.042);mj('thumb-phalanx-distal',-.068,-.006,-.068);mj('thumb-tip',-.08,-.007,-.088);
{const FJ={'index-finger':[-.028,-.033,-.092,-.133,-.157,-.175],'middle-finger':[0,-.035,-.095,-.14,-.165,-.185],'ring-finger':[.026,-.031,-.088,-.128,-.15,-.168],'pinky-finger':[.05,-.027,-.08,-.112,-.13,-.145]};
 for(const f in FJ){const[x,zm,zp,zi,zd,zt]=FJ[f];mj(f+'-metacarpal',x,0,zm);mj(f+'-phalanx-proximal',x*1.05,0,zp);mj(f+'-phalanx-intermediate',x*1.1,0,zi);mj(f+'-phalanx-distal',x*1.12,0,zd);mj(f+'-tip',x*1.14,0,zt)}}
for(const n in MJ)MQW[n]=V();
const MZJ=['thumb-phalanx-distal','index-finger-phalanx-intermediate','middle-finger-phalanx-intermediate','ring-finger-phalanx-intermediate','pinky-finger-phalanx-intermediate'];
const zpos=z=>z<5?MJ[MZJ[z]].clone():z==5?V().set(0,-.04,-.05):z==6?V().set(0,.04,-.05):V().set(0,0,.03);
function addPoke(o,r,fn,dw,vis){PO.push({o,r,fn,dw:dw||.3,t:0,armed:true,n:false,s0:o.scale.x,sz:o.scale.z,vis})}
// stato della costruzione
let MO=null,mode='edit',DP=PL.slice(),DW=[],BP=[0,0,0,0,0,0,0,0],BW=[],RA=null,CRg=null,CG=null,NL=null,AG=null,AY=null,AS=null,AE=null,AT=null,AF1=null,AF2=null,TK=null,MC=null,selI=0,HOLOH=null;
const CR={off:0,vel:0},CAT=[],ENT=[],HOLOS=[],MQP={};
const AB=V().set(.3,0,-.25),ARES=V().set(.3,.3,-.08),TRAY=V().set(.1,.07,-.2),L1=.2,L2=.2,LG=.07,L2E=L2+LG,CX=-.2,CZ=0,ENS=.14;
// ---------- materiale ologramma (bordo luminoso, centro trasparente, righe) ----------
const HV='varying vec3 vN;varying vec3 vV;varying vec3 vW;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);vW=(modelMatrix*vec4(position,1.0)).xyz;gl_Position=projectionMatrix*mv;}';
const HF='uniform vec3 col;uniform float time;uniform float alpha;varying vec3 vN;varying vec3 vV;varying vec3 vW;void main(){float f=1.0-abs(dot(normalize(vN),normalize(vV)));f=pow(f,2.0);float st=0.65+0.35*sin(vW.y*240.0-time*3.0);gl_FragColor=vec4(col*(f*1.5+0.18)*st,(f*0.85+0.16)*alpha);}';
function mkHolo(c,a){const m=new THREE.ShaderMaterial({uniforms:{col:{value:new THREE.Color(c)},time:{value:0},alpha:{value:a==null?1:a}},vertexShader:HV,fragmentShader:HF,transparent:true,depthWrite:false,side:THREE.DoubleSide});HOLOS.push(m);return m}
// ---------- mano umana a contorno (centro trasparente) ----------
function mkOL(k){const O={k,root:new THREE.Group(),s:[],j:[],pg:new THREE.Group()};O.root.visible=false;O.pg.visible=false;const mat=HOLOH;
 FCH.forEach((ch,fi)=>ch.forEach((n,i)=>{const last=i==ch.length-1,r=(fi==0?.0125:.0105)-i*.0011;
  if(!last){const nd=new THREE.Group(),bd=mesh(new THREE.CylinderGeometry(Math.max(.005,r-.0012),r,1,12),mat);nd.add(bd);O.root.add(nd);O.s.push({a:n,b:ch[i+1],nd,bd})}
  const jm=mesh(new THREE.SphereGeometry(last?r*.92:r*1.02,12,10),mat);O.root.add(jm);O.j.push({n,jm})}));
 const e=(a,b,c,x,y,z)=>{const m=mesh(new THREE.SphereGeometry(1,16,12),mat);m.scale.set(a,b,c);m.position.set(x,y,z);O.pg.add(m)};
 e(.046,.016,.054,0,0,-.05);e(.034,.021,.03,0,0,.012);J.scene.add(O.root,O.pg);return O}
function updOL(O,jp,fm,on){O.root.visible=on;if(!on||!fm){O.pg.visible=false;return}const k=O.k;
 for(const s of O.s){const A=jp(s.a),B=jp(s.b);s.nd.visible=!!A&&!!B;if(!A||!B)continue;s.nd.position.copy(A);SP.copy(B).sub(A);const L=SP.length();s.nd.quaternion.setFromUnitVectors(Y,SP.divideScalar(L||1));s.nd.scale.setScalar(k);s.bd.position.y=L/k/2;s.bd.scale.set(1,L/k,1)}
 for(const j of O.j){const A=jp(j.n);j.jm.visible=!!A;if(A){j.jm.position.copy(A);j.jm.scale.setScalar(k)}}
 O.pg.visible=true;orient(O.pg,fm);O.pg.position.copy(fm.w);O.pg.scale.setScalar(k)}
// ---------- catalogo ----------
const PZD={f:'Rivestimento per le dita. Lo porti sul tavolo e lo avviti: va sul dito scelto o su tutte le dita.',5:'Rivestimento del palmo. Lo porti sul tavolo di montaggio e lo avviti.',6:'Rivestimento del dorso della mano. Lo porti sul tavolo di montaggio e lo avviti.',7:'Bracciale del polso. Lo porti sul tavolo di montaggio e lo avviti.'};
for(const n of['cannone','laser','spada','propulsore','scudo'])CAT.push({n,t:'w',d:DESC[n]});
[['Dito liscio','f',1],['Dito rinforzato','f',2],['Dito energia','f',3],['Piastra palmo',5,1],['Palmo con anelli',5,2],['Repulsore palmare',5,3],['Piastra dorso',6,1],['Dorso a nervature',6,2],['Reattore dorsale',6,3],['Bracciale',7,1],['Bracciale con prese',7,2],['Bracciale a lame',7,3]].forEach(([n,z,v])=>CAT.push({n,t:'p',z,v,d:PZD[z]}));
let T2=null;
function partModel(z,v){const g=new THREE.Group();
 if(z=='f'){const r=.0095,tor=(rr,tt,mat,y)=>{const m=mesh(new THREE.TorusGeometry(rr,tt,6,16),mat);m.rotation.x=Math.PI/2;m.position.y=y;return m};
  g.add(mesh(new THREE.CylinderGeometry(r-.0012,r,.05,12),MA),M(mesh(new THREE.SphereGeometry(r*1.1,12,10),v==3?GH:MB),0,-.025,0),M(mesh(new THREE.SphereGeometry(r*1.1,12,10),v==3?GH:MB),0,.025,0));
  if(v>=2)g.add(tor(r*1.22,.0022,MB,.016));if(v==3){g.add(tor(r*1.15,.0013,GH,-.01),tor(r*1.15,.0013,GH,.004));g.add(M(mesh(new THREE.ConeGeometry(.0048,.02,8),MA),0,.04,0))}return g}
 if(!T2){T2={pg:new THREE.Group()};buildPG(T2)}
 const s=z==5?T2.pa:z==6?T2.dr:T2.wr;g.add(s.b.clone(true));if(v==2)g.add(s.e2.clone(true));if(v==3)g.add(s.e3.clone(true));return g}
const OC=c=>c.t=='w'?({cannone:[0,0,.05],laser:[0,0,0],spada:[0,0,-.01],propulsore:[0,0,-.025],scudo:[0,0,0]})[c.n]:c.z=='f'?[0,0,0]:c.z==5?[0,.014,.05]:c.z==6?[0,-.012,.05]:[0,0,-.02];
const OS=c=>c.t=='w'?1.5:c.z=='f'?3.4:2.7;
function holoOf(m,mat){m.traverse(x=>{if(x.isMesh)x.material=mat});return m}
function mkEntry(c,i){const en={c,i,g:new THREE.Group(),pad:new THREE.Group(),mat:mkHolo(0x35c0ff,1)};const o=OC(c),inn=new THREE.Group();inn.position.set(o[0]*OS(c),o[1]*OS(c),o[2]*OS(c));
 const md=holoOf(c.t=='w'?P[c.n]():partModel(c.z,c.v),en.mat);md.scale.setScalar(OS(c));inn.add(md);en.g.add(inn);en.inn=inn;
 const pr=mesh(new THREE.TorusGeometry(.085,.0025,8,40),glow(COL,.9));pr.rotation.x=Math.PI/2;const p2=mesh(new THREE.TorusGeometry(.115,.0015,8,48),glow(0x9fe8ff,.6));p2.rotation.x=Math.PI/2;
 en.pad.add(M(mesh(new THREE.CylinderGeometry(.09,.09,.006,28),glow(COL,.22)),0,.003,0),M(pr,0,.007,0),M(p2,0,.007,0));en.p2=p2;return en}
function say2(t){say(t)}
// ---------- costruzione banco ----------
function buildBench(){const B=J.bench;BN=new THREE.Group();B.add(BN);
 HBM=glow(J.palc(),.9);const hb=mesh(new THREE.CylinderGeometry(.013,.013,.3,14),HBM);hb.rotation.z=Math.PI/2;hb.position.set(0,.014,.42);BN.add(hb);
 for(const x of[-.15,.15])BN.add(M(mesh(new THREE.SphereGeometry(.02,12,10),MA),x,.014,.42));
 const hl=label('sposta banco');hl.position.set(0,.07,.42);hl.scale.set(.2,.05,1);BN.add(hl);
 // schermo
 const scr=new THREE.Group();scr.position.set(0,.3,-.36);scr.rotation.x=-.15;BN.add(scr);
 const SC=document.createElement('canvas');SC.width=1024;SC.height=576;SG=SC.getContext('2d');stex=new THREE.CanvasTexture(SC);
 scr.add(mesh(new THREE.BoxGeometry(.66,.38,.012),MB));const pl=mesh(new THREE.PlaneGeometry(.64,.36),new THREE.MeshBasicMaterial({map:stex,transparent:true,side:THREE.DoubleSide}));pl.position.z=.008;scr.add(pl);
 for(const x of[-.2,.2])BN.add(M(mesh(new THREE.CylinderGeometry(.008,.01,.14,10),MB),x,.07,-.37));
 // carosello di ologrammi
 CG=new THREE.Group();CG.position.set(CX,0,CZ);BN.add(CG);
 CAT.forEach((c,i)=>{const en=mkEntry(c,i);ENT.push(en);CG.add(en.g,en.pad)});
 NL=(()=>{const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d'),tx=new THREE.CanvasTexture(c),s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false}));s.scale.set(.3,.056,1);
  s.set=t=>{g.clearRect(0,0,512,96);g.fillStyle='rgba(0,10,25,.55)';g.fillRect(0,14,512,68);g.fillStyle='#bfe8ff';g.font='bold 40px system-ui';g.textAlign='center';g.fillText(String(t).toUpperCase(),256,63);tx.needsUpdate=true};return s})();
 NL.position.set(0,.01,.14);CG.add(NL);NL.set(CAT[0].n);
 // mano ologramma (manichino)
 MQ=new THREE.Group();MQ.position.set(.45,.12,.02);MQ.scale.setScalar(MS);BN.add(MQ);MI=new THREE.Group();MI.rotation.x=Math.PI/2;MQ.add(MI);
 BN.add(M(mesh(new THREE.CylinderGeometry(.1,.11,.01,28),MB),.45,.005,.02),M(mesh(new THREE.CylinderGeometry(.006,.006,.12,8),MA),.45,.06,.02));
 const rg=mesh(new THREE.TorusGeometry(.1,.002,8,40),GH);rg.rotation.x=Math.PI/2;rg.position.set(.45,.012,.02);BN.add(rg);
 const ringT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.arc(32,32,24,0,7);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(32,32,6,0,7);g.fill();return new THREE.CanvasTexture(c)})();
 for(let z=0;z<8;z++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:ringT,color:0xffd070,transparent:true,depthTest:false}));sp.scale.set(.045,.045,1);sp.position.copy(zpos(z));sp.renderOrder=5;MI.add(sp);MKS.push(sp);addPoke(sp,.035,()=>bump(z),.28)}
 const tl=label('mano ologramma');tl.position.set(.45,.5,.02);tl.scale.set(.2,.05,1);BN.add(tl);
 MG=mkG(MS);MO=mkOL(MS);
 for(const n of PN){const o=P[n]();o.visible=false;J.scene.add(o);MQP[n]=o}
 // finiture
 FIN.forEach((f,i)=>{const o=new THREE.Group(),bl=mesh(new THREE.SphereGeometry(.026,16,12),mkM(f.a,f.s)),rg2=mesh(new THREE.TorusGeometry(.036,.003,8,28),glow(0xffffff));o.add(bl,rg2);o.position.set(-.5+i*.1,.07,.33);BN.add(o);FO.push({i,ring:rg2});addPoke(o,.05,()=>pickFin(i),.3)});
 const fl=label('finitura');fl.position.set(-.35,.16,.33);fl.scale.set(.14,.035,1);BN.add(fl);
 // PRONTO e SVUOTA
 [['pronto',.4,startBuild],['svuota',.52,clearDraft]].forEach(([nm,x,fn])=>{const o=new THREE.Group();o.add(mesh(new THREE.CylinderGeometry(.034,.034,.012,22),MB),M(mesh(new THREE.TorusGeometry(.034,.003,8,26),nm=='pronto'?glow(0x00ffd5):GH),0,.008,0));o.children[1].rotation.x=Math.PI/2;
  const lb=label(nm);lb.position.y=.065;lb.scale.set(.11,.028,1);o.add(lb);o.position.set(x,.02,.26);BN.add(o);addPoke(o,.055,fn,nm=='pronto'?.5:.4)});
 // braccio meccanico
 AG=new THREE.Group();AG.position.copy(AB);BN.add(AG);AG.add(M(mesh(new THREE.CylinderGeometry(.06,.07,.03,24),MB),0,.015,0));
 AY=new THREE.Group();AY.position.y=.03;AG.add(AY);AY.add(M(mesh(new THREE.CylinderGeometry(.03,.04,.05,18),MA),0,.025,0));
 AS=new THREE.Group();AS.position.y=.06;AY.add(AS);AS.add(mesh(new THREE.SphereGeometry(.026,14,12),MB),M(mesh(new THREE.CylinderGeometry(.015,.019,L1,14),MA),0,L1/2,0));
 AE=new THREE.Group();AE.position.y=L1;AS.add(AE);AE.add(mesh(new THREE.SphereGeometry(.022,14,12),MB),M(mesh(new THREE.CylinderGeometry(.011,.015,L2,14),MA),0,L2/2,0));
 AT=new THREE.Group();AT.position.y=L2;AE.add(AT);AT.add(mesh(new THREE.SphereGeometry(.016,12,10),GH));
 AF1=M(mesh(new THREE.BoxGeometry(.006,.05,.01),MA),-.014,.03,0);AF2=M(mesh(new THREE.BoxGeometry(.006,.05,.01),MA),.014,.03,0);AT.add(AF1,AF2);
 TK=new THREE.Group();TK.visible=false;BN.add(TK);
 const vl=mesh(new THREE.TorusGeometry(.045,.002,8,30),glow(0x9fe8ff,.7));vl.rotation.x=Math.PI/2;BN.add(M(vl,TRAY.x,TRAY.y-.05,TRAY.z));
 // tavolo di montaggio
 {const mg=new THREE.BoxGeometry(.42,.006,.17);BN.add(M(mesh(mg,glow(0x2aa8ff,.14)),TCx,.003,TCz));
  MAT=new THREE.LineSegments(new THREE.EdgesGeometry(mg),new THREE.LineBasicMaterial({color:J.palc()}));MAT.position.set(TCx,.003,TCz);BN.add(MAT);
  SLX.forEach(x=>{const r=mesh(new THREE.TorusGeometry(.04,.0012,6,28),glow(0x9fe8ff,.5));r.rotation.x=Math.PI/2;r.position.set(TCx+x,.007,TCz);BN.add(r)});
  const tl2=mkLab('tavolo di montaggio',.22,.04);tl2.position.set(TCx,.03,TCz-.12);BN.add(tl2);
  BN.add(M(mesh(new THREE.CylinderGeometry(.02,.024,.02,14),MB),SDR.x,.01,SDR.z));
  SD=new THREE.Group();const sm=TL.cacciavite();sm.rotation.x=-Math.PI/2;sm.position.y=.06;SD.add(sm);SD.position.copy(SDR);BN.add(SD);
  const sl3=mkLab('cacciavite',.13,.032);sl3.position.set(SDR.x,.27,SDR.z);BN.add(sl3);
  const orb=(x,z,fn,dw)=>{const o=new THREE.Group();o.add(mesh(new THREE.CylinderGeometry(.03,.03,.012,20),MB),M(mesh(new THREE.TorusGeometry(.03,.003,8,24),glow(0xffd070)),0,.008,0));o.children[1].rotation.x=Math.PI/2;o.position.set(x,.02,z);BN.add(o);addPoke(o,.05,fn,dw);return o};
  const o1=orb(-.16,.2,()=>putOnTable(selI,null),.35);const l1=mkLab('prendi',.1,.026);l1.position.y=.06;o1.add(l1);
  const o3=orb(.46,.36,()=>{SIDE=(SIDE+1)%3;SS('jv_side',SIDE);SLb.set('mani: '+SIDEN[SIDE]);SND.click();scrKey=''},.3);SLb=mkLab('mani: '+SIDEN[SIDE],.17,.032);SLb.position.y=.06;o3.add(SLb);
  PH.R=mkPH('R');PH.L=mkPH('L');
  const o2=orb(-.02,.33,()=>{FT=FT>=4?-1:FT+1;FL.set('dito: '+(FT<0?'tutte':ZN[FT]));SND.click();scrKey=''},.3);FL=mkLab('dito: tutte',.17,.032);FL.position.y=.06;o2.add(FL)}
 armPose(ARES);setFin(fin)}
// braccio: cinematica inversa a due segmenti
function armPose(t){const dx=t.x-AB.x,dz=t.z-AB.z;let r=Math.hypot(dx,dz),y=t.y-(AB.y+.09),d=Math.hypot(r,y);const mx=L1+L2E-.002;if(d>mx){r*=mx/d;y*=mx/d;d=mx}if(d<.08){y*=.08/(d||1);r*=.08/(d||1);d=.08}
 const cg=Math.max(-1,Math.min(1,(L1*L1+L2E*L2E-d*d)/(2*L1*L2E))),ga=Math.acos(cg),be=Math.atan2(r,y),ca=Math.max(-1,Math.min(1,(L1*L1+d*d-L2E*L2E)/(2*L1*d))),al=Math.acos(ca);
 AY.rotation.y=Math.atan2(-dx,-dz);AS.rotation.x=-(be-al);AE.rotation.x=-(Math.PI-ga)}
const zT=z=>{if(z=='w')return MQc();MKS[z].getWorldPosition(TV);return BN.worldToLocal(TV.clone())};
function MQc(){return V().set(.45,.3,.02)}
// ---------- ciclo di costruzione ----------
const DUR=[.7,.25,.9,.3,.25];
function stepBegin(){const s=RA.steps[RA.i];RA.ph=0;RA.t=0;RA.from.copy(RA.cur);RA.to.copy(TRAY);
 while(TK.children.length)TK.remove(TK.children[0]);const c=s.w?CAT.find(x=>x.n==s.w):CAT.find(x=>x.t=='p'&&x.z==(s.z<5?'f':s.z)&&x.v==s.v);
 const m=holoOf(c.t=='w'?P[c.n]():partModel(c.z,c.v),mkHolo(0x35c0ff,1));m.scale.setScalar(OS(c)*.6);const o=OC(c);m.position.set(o[0]*OS(c)*.6,o[1]*OS(c)*.6,o[2]*OS(c)*.6);TK.add(m);TK.visible=true;TK.position.copy(TRAY);
 cust.t=0;cust.ry=s.z==5?Math.PI:0}
// ---------- mani costruite: si presentano aperte, si chiudono sulle mani vere ----------
let SIDE=+LS('jv_side')||0,BQ=[],BNOW='R',BDP=null,BDW=null,SLb=null;
const PH={R:null,L:null},PPOS={R:V().set(.16,.24,.38),L:V().set(-.16,.24,.38)},PS=1.0,SIDEN=['entrambe','destra','sinistra'];
const FNG=['index-finger','middle-finger','ring-finger','pinky-finger'];
function curlPose(c,out){for(const n in MJ)out[n].copy(MJ[n]);
 for(const f of FNG){const pp=MJ[f+'-phalanx-proximal'],pi=MJ[f+'-phalanx-intermediate'],pd=MJ[f+'-phalanx-distal'],pt=MJ[f+'-tip'];
  const l2=pp.distanceTo(pi),l3=pi.distanceTo(pd),l4=pd.distanceTo(pt),a1=c*1.45,a2=a1+c*1.5,a3=a2+c*1.0;
  const y1=pp.y-l2*Math.sin(a1),z1=pp.z-l2*Math.cos(a1),y2=y1-l3*Math.sin(a2),z2=z1-l3*Math.cos(a2),y3=y2-l4*Math.sin(a3),z3=z2-l4*Math.cos(a3);
  out[f+'-phalanx-intermediate'].set(pi.x,y1,z1);out[f+'-phalanx-distal'].set(pd.x,y2,z2);out[f+'-tip'].set(pt.x,y3,z3)}
 const tm=MJ['thumb-metacarpal'],t1=MJ['thumb-phalanx-proximal'],t2=MJ['thumb-phalanx-distal'],t3=MJ['thumb-tip'];
 const rot=(x,z,t)=>[x*Math.cos(t)+z*Math.sin(t),-x*Math.sin(t)+z*Math.cos(t)];
 const th=[-c*.45,-c*1.05,-c*1.55],sg=[[t1.x-tm.x,t1.z-tm.z],[t2.x-t1.x,t2.z-t1.z],[t3.x-t2.x,t3.z-t2.z]];let x=tm.x,z=tm.z,y=tm.y;const nm=['thumb-phalanx-proximal','thumb-phalanx-distal','thumb-tip'];
 for(let i=0;i<3;i++){const[rx,rz]=rot(sg[i][0],sg[i][1],th[i]);x+=rx;z+=rz;y-=c*.01;out[nm[i]].set(x,y,z)}}
function mkPH(sd){const pq=new THREE.Group(),pi=new THREE.Group();pi.rotation.x=Math.PI/2;pq.add(pi);pq.scale.set(sd=='L'?-PS:PS,PS,PS);pq.position.copy(PPOS[sd]);pq.visible=false;BN.add(pq);
 const loc={},wor={};for(const n in MJ){loc[n]=V();wor[n]=V()}const Wp={};for(const n of PN){const o=P[n]();o.visible=false;J.scene.add(o);Wp[n]=o}
 return{sd,pq,pi,G:mkG(PS),O:mkOL(PS),loc,wor,W:Wp,st:'none',t:0,c:1,from:V(),pl:[0,0,0,0,0,0,0,0],wl:[],H:null}}
const wsFor=sd=>{const all=BDW||DW;if(SIDE!=0)return all.slice();return all.filter(n=>(n=='propulsore'||n=='scudo')==(sd=='L'))};
function saveWorn(){SS('jv_worn',J.hands.map(h=>h.worn?1:0).join(''))}
function removeWorn(){PL=[0,0,0,0,0,0,0,0];SS('jv_plates',JSON.stringify(PL));for(const H of J.hands)H.worn=false;for(const it of items)if(it.k=='p'&&it.hand&&!it.temp)unmountIt(it);save();saveWorn()}
function presentHand(sd){const h=PH[sd];if(!h)return;h.pl=BDP.slice();h.wl=wsFor(sd);h.st='rise';h.t=0;h.c=1;h.H=null;h.from.copy(MQ.position);h.from.y+=.12;h.pq.position.copy(h.from);h.pq.visible=true;SND.snap()}
function wear(sd,h){const H=h.H;if(!H)return;PL=h.pl.slice();SS('jv_plates',JSON.stringify(PL));H.worn=true;
 for(const it of items){if(it.k!='p')continue;if(h.wl.includes(it.n)){it.hand=H;it.temp=false;setLvl(it,3,true);it.b=.35}else if(it.hand===H&&!it.temp)unmountIt(it)}
 save();saveWorn();BN.localToWorld(TU.copy(h.pq.position));fx(TU.clone(),.18);SND.calib();say((sd=='R'?'Mano destra':'Mano sinistra')+' armata, Signore.');scrKey=''}
function palmW(h,out){return out.copy(h.wor['wrist']).lerp(h.wor['middle-finger-metacarpal'],.7)}
function phStep(dt){for(const sd of['R','L']){const h=PH[sd];if(!h)continue;const on=h.st!='none';h.pq.visible=on;
  if(!on){updG(h.G,null,null,false,false,PL);updOL(h.O,null,null,false);for(const n of PN)h.W[n].visible=false;continue}
  h.t+=dt;
  if(h.st=='rise'){const u=Math.min(1,h.t/.9),k=u*u*(3-2*u);h.pq.position.lerpVectors(h.from,PPOS[sd],k);h.pq.position.y+=.1*Math.sin(Math.PI*k);h.c=1;if(u>=1){h.st='open';h.t=0;SND.calib();scrKey=''}}
  else if(h.st=='open'){h.c=Math.max(0,1-h.t/.9);h.pq.position.copy(PPOS[sd]);h.pq.position.y+=.008*Math.sin(T*2.2+(sd=='L'?1:0));
   if(h.t>1){const H=J.hands.find(x=>x.ok&&x.fm&&!x.pi&&x.hand==(sd=='R'?'right':'left'));if(H&&!W.on){palmW(h,TU);if(hcen(H).distanceTo(TU)<.17){h.st='close';h.t=0;h.H=H;SND.grab();scrKey=''}}}}
  else if(h.st=='close'){const u=Math.min(1,h.t/.55);h.c=u*u*(3-2*u);
   if(h.H&&h.H.ok&&h.H.fm){TT.copy(hcen(h.H));BN.worldToLocal(TT);h.pq.position.lerp(TT,Math.min(1,dt*6))}
   if(u>=1){h.st='none';wear(sd,h);continue}}
  curlPose(h.c,h.loc);h.pq.updateMatrixWorld(true);for(const n in MJ)h.wor[n].copy(h.loc[n]).applyMatrix4(h.pi.matrixWorld);
  const fm=frame({hand:sd=='L'?'left':'right'},n=>h.wor[n]);updG(h.G,n=>h.wor[n],fm,true,false,h.pl);updOL(h.O,n=>h.wor[n],fm,true);
  for(const n of PN){const o=h.W[n],onw=!!fm&&h.wl.includes(n);o.visible=onw;if(onw){const f=OFF[n];orient(o,fm);o.position.copy(fm.w).addScaledVector(fm.f,f[0]*PS).addScaledVector(fm.d,f[1]*PS).addScaledVector(fm.s,f[2]*PS);o.scale.setScalar(PS);animO(o,n,dt,0);o.updateMatrixWorld(true)}}}}
function beginHand(sd){BNOW=sd;MQ.scale.x=sd=='L'?-MS:MS;
 const steps=[];[7,5,6,0,1,2,3,4].forEach(z=>{if(BDP[z]>0)steps.push({z,v:BDP[z]})});for(const n of wsFor(sd))steps.push({w:n});
 if(!steps.length){nextHand();return}
 BP=[0,0,0,0,0,0,0,0];BW=[];RA={steps,i:0,ph:0,t:0,cur:ARES.clone(),from:ARES.clone(),to:ARES.clone(),grip:0};mode='build';stepBegin();scrKey=''}
function nextHand(){if(BQ.length){beginHand(BQ.shift());return}
 mode='edit';RA=null;TK.visible=false;MQ.scale.x=MS;const t=PH.R&&PH.R.st!='none'&&PH.L&&PH.L.st!='none'?'Mani pronte, Signore. Avvicini le mani: si chiuderanno su di Lei.':'Mano pronta, Signore. Avvicini la mano: si chiuderà su di Lei.';say(t);speak(t);SND.calib();scrKey=''}
function startBuild(){if(mode!='edit'){say('Costruzione in corso, Signore.');return}
 if(TW.length&&J.toast)J.toast('Ci sono '+TW.length+' pezzi non ancora avvitati sul tavolo, Signore.',4000);
 BDP=DP.slice();BDW=DW.slice();for(const sd of['R','L'])if(PH[sd])PH[sd].st='none';
 if(!BDP.some(v=>v>0)&&!BDW.length){removeWorn();say('Armatura rimossa, Signore.');speak('Armatura rimossa, Signore.');return}
 BQ=SIDE==0?['R','L']:[SIDE==1?'R':'L'];const t='Costruzione avviata, Signore.';say(t);speak(t);SND.ok();beginHand(BQ.shift())}
function finishBuild(){presentHand(BNOW);SND.calib();
 if(BQ.length){const t=(BNOW=='R'?'Mano destra pronta. Costruisco la sinistra, Signore.':'Mano sinistra pronta. Costruisco la destra, Signore.');say(t);BP=[0,0,0,0,0,0,0,0];BW=[];RA=null;beginHand(BQ.shift())}
 else nextHand()}
function clearDraft(){if(mode!='edit'){say('Costruzione in corso, Signore.');return}DP=[0,0,0,0,0,0,0,0];DW=[];cust.t=0;clearTable();for(const sd of['R','L'])if(PH[sd])PH[sd].st='none';SND.snap();say('Mano ologramma, tavolo e mani non indossate svuotati.')}
function armStep(dt){if(!AG)return;
 if(mode=='build'&&RA){const s=RA.steps[RA.i];RA.t+=dt;const d=DUR[RA.ph],u=Math.min(1,RA.t/d),e=u*u*(3-2*u);
  if(RA.ph==1)RA.grip=Math.min(1,RA.grip+dt*5);else if(RA.ph==3)RA.grip=Math.max(0,RA.grip-dt*5);
  RA.cur.copy(RA.from).lerp(RA.to,e);
  if(RA.ph>=1&&RA.ph<=2){TK.position.copy(RA.cur);TK.position.y-=.02}else if(RA.ph==0)TK.position.copy(TRAY);
  if(u>=1){RA.ph++;RA.t=0;RA.from.copy(RA.cur);
   if(RA.ph==2){RA.to.copy(zT(s.w?'w':s.z));RA.to.y+=.02}
   else if(RA.ph==3){RA.to.copy(RA.cur);if(s.w)BW.push(s.w);else BP[s.z]=s.v;TK.visible=false;SND.snap();MKS[s.w?6:s.z].getWorldPosition(TV);fx(TV.clone(),.12)}
   else if(RA.ph==4){RA.to.copy(ARES)}
   else if(RA.ph>=5){RA.i++;if(RA.i>=RA.steps.length){finishBuild()}else stepBegin()}}
  armPose(RA?RA.cur:ARES);const g=RA?RA.grip:0;AF1.position.x=-(.016-.01*g);AF2.position.x=.016-.01*g}
 else{armPose(ARES);AF1.position.x=-.016;AF2.position.x=.016}}
// ---------- tavolo di montaggio ----------
const TCx=.1,TCz=.2,SLX=[-.15,-.05,.05,.15],TW=[],SDR=V().set(.3,.022,.33),TT=V(),TU=V();let FT=-1,SD=null,SDg=null,TG=null,MAT=null,FL=null,scT=0;
const TS=c=>(c.t=='w'?.45:c.z=='f'?.4:.3)*OS(c);
function mkLab(txt,w,h){const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d'),tx=new THREE.CanvasTexture(c),sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false}));sp.scale.set(w||.2,h||.0375,1);sp.renderOrder=6;
 sp.set=t=>{g.clearRect(0,0,512,96);g.fillStyle='rgba(0,10,25,.6)';g.fillRect(0,14,512,68);g.fillStyle='#bfe8ff';g.font='bold 38px system-ui';g.textAlign='center';g.fillText(String(t).toUpperCase(),256,62);tx.needsUpdate=true};sp.set(txt);return sp}
const slotPos=j=>V().set(TCx+SLX[j],.008,TCz);
function putOnTable(i,pt){const c=CAT[i];if(!BN)return false;if(mode!='edit'){say('Costruzione in corso, Signore.');return false}
 if(TW.some(e=>e.i==i)){say(c.n+' è già sul tavolo.');SND.click();return false}
 let lx=TCx;if(pt){TT.copy(pt);BN.worldToLocal(TT);lx=TT.x}
 let bj=-1,bd=9;for(let j=0;j<4;j++){if(TW.some(e=>e.j==j))continue;const d=Math.abs(TCx+SLX[j]-lx);if(d<bd){bd=d;bj=j}}
 if(bj<0){say('Tavolo pieno: avviti prima i pezzi già sul tavolo.');SND.click();return false}
 const g=new THREE.Group(),n=c.t=='w'?3:2,e={i,c,j:bj,g,scr:[],st:'work',t:0,from:null,s0:TS(c)};
 g.add(M(mesh(new THREE.BoxGeometry(.09,.006,.07),MB),0,.003,0));
 const m=c.t=='w'?P[c.n]():partModel(c.z,c.v);m.scale.setScalar(e.s0);const o=OC(c);m.position.set(o[0]*e.s0,.014+o[1]*e.s0,o[2]*e.s0);g.add(m);
 const sp=n==3?[[-.035,.025],[.035,.025],[0,-.028]]:[[-.035,0],[.035,0]];
 for(const[x,z]of sp){const sg=new THREE.Group(),hd=mesh(new THREE.CylinderGeometry(.007,.007,.004,10),MA),sl=M(mesh(new THREE.BoxGeometry(.011,.0012,.0022),glow(0xffd070)),0,.0028,0),rn=M(mesh(new THREE.TorusGeometry(.0105,.0012,6,16),glow(0xffd070)),0,.001,0);rn.rotation.x=Math.PI/2;
  sg.add(hd,sl,rn);sg.position.set(x,.008,z);g.add(sg);e.scr.push({sg,hd,sl,rn,p:0,done:false,tk:0})}
 g.position.copy(slotPos(bj));g.position.y=.06;g.scale.setScalar(.3);BN.add(g);TW.push(e);SND.grab();say(c.n+' sul tavolo: tocchi le viti gialle col cacciavite.');scrKey='';return true}
function applyAsm(c){
 if(c.t=='w'){if(!DW.includes(c.n))DW.push(c.n);say(c.n+' montato sulla mano ologramma.')}
 else if(c.z=='f'){if(FT<0){for(let z=0;z<5;z++)DP[z]=c.v;cust.z=1;say('Tutte le dita: '+VN[0][c.v])}else{DP[FT]=c.v;cust.z=FT;say(ZN[FT]+': '+VN[0][c.v])}}
 else{DP[c.z]=c.v;cust.z=c.z;say(ZN[c.z]+': '+vn(c.z));cust.ry=c.z==5?Math.PI:c.z==6?0:cust.ry}
 cust.t=4;SND.snap();BN.localToWorld(TU.copy(MQc()));fx(TU.clone(),.12);scrKey=''}
function clearTable(){for(const e of TW)BN.remove(e.g);TW.length=0;TG=null}
function toolPinch(H){if(!SD)return false;SD.localToWorld(TU.set(0,.07,0));if(H.mid.distanceTo(TU)>.1)return false;SDg={H};SND.grab();say('Cacciavite in mano: tocchi le viti gialle.');return true}
function toolDrop(){SDg=null;SND.click()}
function tablePinch(H){let b=null,bd=.08;for(const e of TW){if(e.st!='work')continue;e.g.getWorldPosition(TU);const d=TU.distanceTo(H.mid);if(d<bd){bd=d;b=e}}if(!b)return false;TG={H,e:b};SND.grab();return true}
function tableDrop(H){const e=TG.e;TG=null;TT.copy(H.mid);BN.worldToLocal(TT);
 if(Math.abs(TT.x-TCx)<.27&&Math.abs(TT.z-TCz)<.18){let bj=e.j,bd=9;for(let j=0;j<4;j++){if(j!=e.j&&TW.some(x=>x.j==j))continue;const d=Math.abs(TCx+SLX[j]-TT.x);if(d<bd){bd=d;bj=j}}e.j=bj;e.g.position.copy(slotPos(bj));SND.snap()}
 else{BN.remove(e.g);TW.splice(TW.indexOf(e),1);say(e.c.n+' rimesso nel catalogo.');SND.click();scrKey=''}}
function tableStep(dt){if(!BN||!MAT)return;scT+=dt;MAT.material.color.setHex((CRg||TG)?0xffffff:J.palc());
 if(SD){if(SDg&&SDg.H.ok){TT.copy(SDg.H.mid);BN.worldToLocal(TT);SD.position.copy(TT)}else SD.position.lerp(SDR,Math.min(1,dt*7))}
 if(TG&&TG.H.ok){TT.copy(TG.H.mid);BN.worldToLocal(TT);TG.e.g.position.set(TT.x,Math.max(.03,TT.y),TT.z)}
 const tips=[];if(SDg&&SDg.H.ok)tips.push({p:SDg.H.mid,r:.034,k:1/.55});
 for(const H of J.hands){if(!H.ok||H.pi||(SDg&&SDg.H===H))continue;const j=H.h.joints['index-finger-tip'];if(j&&j.visible)tips.push({p:j.position,r:.02,k:1/1.3})}
 for(let q=TW.length-1;q>=0;q--){const e=TW[q];
  if(e.st=='work'){e.t+=dt;if(!(TG&&TG.e===e)){const k=Math.min(1,e.t/.3);e.g.scale.setScalar(.3+.7*k);e.g.position.y=.008+.05*(1-k)*(1-k)}
   for(const s of e.scr){if(s.done)continue;s.sg.getWorldPosition(TU);let on=false;
    for(const t of tips)if(t.p.distanceTo(TU)<t.r){s.p=Math.min(1,s.p+dt*t.k);on=true}
    if(on){s.hd.rotation.y+=dt*14;s.sg.position.y=.008-.0025*s.p;s.tk-=dt;if(s.tk<=0){s.tk=.16;SND.screw()}}else s.p=Math.max(0,s.p-dt*.15);
    if(s.p>=1){s.done=true;s.rn.material.color.setHex(0x00ffd5);s.sl.material.color.setHex(0x00ffd5);SND.snap();fx(TU.clone(),.05);scrKey=''}}
   if(e.scr.every(s=>s.done)&&!(TG&&TG.e===e)){e.st='fly';e.t=0;e.from=e.g.position.clone();SND.calib();say(e.c.n+' avvitato: lo porto sulla mano ologramma.')}}
  else if(e.st=='fly'){e.t+=dt/.8;const u=Math.min(1,e.t),k=u*u*(3-2*u);TT.copy(MQc());e.g.position.lerpVectors(e.from,TT,k);e.g.position.y+=.12*Math.sin(Math.PI*k);e.g.scale.setScalar(Math.max(.15,1-.85*k));e.g.rotation.y+=dt*6;
   if(u>=1){BN.remove(e.g);TW.splice(q,1);applyAsm(e.c)}}}}
// ---------- carosello ----------
function carStep(dt){if(!CG)return;let busy=false;const N=CAT.length;
 for(const H of J.hands){if(!H.ok||H.pi||(CRg&&CRg.H===H)){H.px=null;continue}const j=H.h.joints['index-finger-tip'];if(!j||!j.visible){H.px=null;continue}
  TV.copy(j.position);BN.worldToLocal(TV);const inz=Math.abs(TV.x-CX)<.5&&Math.abs(TV.z-CZ)<.14&&TV.y>-.02&&TV.y<.34&&mode=='edit';
  if(inz){busy=true;if(H.px!=null){let dx=TV.x-H.px;dx=Math.max(-.06,Math.min(.06,dx));CR.off-=dx/ENS;CR.vel=-dx/ENS/Math.max(dt,.008)*.4+CR.vel*.6}H.px=TV.x}else H.px=null}
 if(!busy&&!CRg){CR.off+=CR.vel*dt;CR.vel*=Math.max(0,1-dt*5);if(Math.abs(CR.vel)<.6)CR.off+=(Math.round(CR.off)-CR.off)*Math.min(1,dt*7)}else if(busy&&!CRg){}
 CR.off=Math.max(-.45,Math.min(N-.55,CR.off));const ni=Math.max(0,Math.min(N-1,Math.round(CR.off)));if(ni!=selI){selI=ni;NL.set(CAT[selI].n);SND.click()}
 ENT.forEach((en,i)=>{const ds=i-CR.off,ad=Math.abs(ds),vis=ad<3.4,k=Math.max(0,1-ad);en.g.visible=en.pad.visible=vis;if(!vis)return;
  if(CRg&&CRg.i==i){CRg.H.mid&&(TV.copy(CRg.H.mid),BN.worldToLocal(TV),en.g.position.set(TV.x-CX,TV.y-CG.position.y,TV.z-CZ));en.g.scale.setScalar(.75);en.mat.uniforms.alpha.value=1}
  else{en.g.position.set(ds*ENS,.07+.03*k,0);en.g.scale.setScalar(.3+.4*k);en.mat.uniforms.alpha.value=(ad<2?1:Math.max(0,(3.4-ad)/1.4))*(.5+.5*k)}
  en.g.rotation.y=.35;en.pad.position.set(ds*ENS,0,0);en.pad.scale.setScalar(.35+.3*k);en.p2.rotation.z+=dt*(1.5*k+.3)})}
function carPinch(H){let b=-1,bd=.12;ENT.forEach((en,i)=>{if(!en.g.visible)return;en.g.getWorldPosition(TV);const d=TV.distanceTo(H.mid);if(d<bd){bd=d;b=i}});if(b<0)return false;
 if(mode!='edit'){say('Costruzione in corso, Signore.');return true}CRg={H,i:b};SND.grab();say(CAT[b].n+' afferrato: lo porti sul tavolo di montaggio.');return true}
function carDrop(H){const g=CRg;CRg=null;if(!g)return;TT.copy(H.mid);BN.worldToLocal(TT);
 if(Math.abs(TT.x-TCx)<.28&&Math.abs(TT.z-TCz)<.2&&TT.y<.32){putOnTable(g.i,H.mid);return}
 BN.localToWorld(TU.copy(MQc()));if(H.mid.distanceTo(TU)<.3)dropOn(g.i,H.mid);else say('Pezzo riportato nel catalogo.')}
function dropOn(i,pt){const c=CAT[i];
 if(c.t=='w'){const k=DW.indexOf(c.n);if(k>=0){DW.splice(k,1);SND.snap();say(c.n+' tolto dalla mano ologramma.')}else{DW.push(c.n);SND.snap();say(c.n+' montato sulla mano ologramma.')}cust.t=0;return}
 if(c.z=='f'){let bz=-1,bd=.075;for(let z=0;z<5;z++){MKS[z].getWorldPosition(TV);const d=TV.distanceTo(pt);if(d<bd){bd=d;bz=z}}
  if(bz>=0){DP[bz]=c.v;cust.z=bz;say(ZN[bz]+': '+VN[0][c.v])}else{for(let z=0;z<5;z++)DP[z]=c.v;cust.z=1;say('Tutte le dita: '+VN[0][c.v])}}
 else{DP[c.z]=c.v;cust.z=c.z;say(ZN[c.z]+': '+vn(c.z));cust.ry=c.z==5?Math.PI:c.z==6?0:cust.ry}
 cust.t=4;SND.snap()}
function bump(z){if(mode!='edit'){say('Costruzione in corso, Signore.');return}DP[z]=(DP[z]+1)%4;cust.t=5;cust.z=z;if(z==5)cust.ry=Math.PI;else if(z==6)cust.ry=0;SND.zap();if(J.hsv()!=3&&J.setStyle)J.setStyle(3);say(ZN[z]+': '+vn(z))}
function setFin(i){fin=i;const f=FIN[i];MA.color.setHex(f.a);MB.color.setHex(f.b);MA.specular.setHex(f.s);MB.specular.setHex(f.s);for(const o of FO)o.ring.visible=o.i==i}
function pickFin(i){setFin(i);SS('jv_fin',i);cust.t=5;cust.z=-1;SND.fin();say('Finitura: '+FIN[i].n)}
// ---------- schermo ----------
function wrapT(g,t,w){const o=[];let l='';for(const x of String(t).split(' ')){const s=l?l+' '+x:x;if(g.measureText(s).width>w&&l){o.push(l);l=x}else l=s}o.push(l);return o}
function scrDraw(){const g=SG,c=CAT[selI];if(!g||!c)return;g.clearRect(0,0,1024,576);g.fillStyle='rgba(0,12,28,.9)';g.fillRect(0,0,1024,576);g.strokeStyle='#2aa8ff';g.lineWidth=5;g.strokeRect(4,4,1016,568);
 g.fillStyle='rgba(42,168,255,.18)';g.fillRect(4,4,1016,70);g.fillStyle='#2aa8ff';g.fillRect(4,4,60,9);g.fillRect(4,4,9,50);g.fillRect(960,563,60,9);g.fillRect(1011,522,9,50);g.textAlign='left';
 if(mode=='build'&&RA){g.font='bold 38px system-ui';g.fillStyle='#fff';g.fillText('COSTRUZIONE · MANO '+(BNOW=='L'?'SINISTRA':'DESTRA'),24,54);const s=RA.steps[Math.min(RA.i,RA.steps.length-1)];
  g.font='bold 46px system-ui';g.fillStyle='#ffd070';g.fillText(s.w?s.w.toUpperCase():ZN[s.z]+': '+VN[s.z<5?0:s.z-4][s.v],24,140);
  g.fillStyle='rgba(42,168,255,.2)';g.fillRect(24,170,976,22);g.fillStyle='#00ffd5';g.fillRect(24,170,976*(RA.i/RA.steps.length),22);g.font='28px system-ui';g.fillStyle='#bfe8ff';g.fillText('Pezzo '+(Math.min(RA.i+1,RA.steps.length))+' di '+RA.steps.length,24,236)}
 else if(['R','L'].some(sd=>PH[sd]&&PH[sd].st!='none')){g.font='bold 38px system-ui';g.fillStyle='#fff';g.fillText('MANI PRONTE',24,54);g.font='32px system-ui';
  [['R','Mano destra'],['L','Mano sinistra']].forEach(([sd,nm],k)=>{const h=PH[sd],stt=!h||h.st=='none'?'—':h.st=='rise'?'arriva…':h.st=='open'?'aperta: avvicini la mano':h.st=='close'?'si chiude…':'';g.fillStyle='#ffd070';g.fillText(nm.toUpperCase(),24,130+k*64);g.fillStyle='#bfe8ff';g.fillText(stt,360,130+k*64)});
  g.font='24px system-ui';g.fillStyle='#6fb8e8';g.fillText('Porti la sua mano vicino alla mano che si è aperta:',24,420);g.fillText('si chiude e Le trasferisce l\'armatura.',24,456)}
 else if(cust.t>0){g.font='bold 38px system-ui';g.fillStyle='#fff';g.fillText('MANO OLOGRAMMA',24,54);
  g.font='28px system-ui';for(let i=0;i<8;i++){g.fillStyle=i==cust.z?'#fff':'#8fcff0';g.fillText((i==cust.z?'▶ ':'   ')+ZN[i],24,126+i*38);g.fillStyle=i==cust.z?'#00ffd5':'#5fa8d0';g.fillText(vn(i),230,126+i*38)}
  g.fillStyle='#2aa8ff';g.font='bold 28px system-ui';g.fillText('ARMI',560,126);g.font='28px system-ui';g.fillStyle='#bfe8ff';g.fillText(DW.length?DW.join(', '):'nessuna',560,164);
  g.fillStyle='#2aa8ff';g.font='bold 28px system-ui';g.fillText('FINITURA',560,230);g.font='28px system-ui';g.fillStyle='#bfe8ff';g.fillText(FIN[fin].n,560,268)}
 else if(TW.length&&mode=='edit'){g.font='bold 38px system-ui';g.fillStyle='#fff';g.fillText('TAVOLO DI MONTAGGIO',24,54);
  g.font='28px system-ui';TW.forEach((e,k)=>{const n=e.scr.filter(x=>x.done).length,y=126+k*62;g.fillStyle='#ffd070';g.textAlign='left';g.fillText(e.c.n.toUpperCase(),24,y);g.fillStyle='rgba(42,168,255,.2)';g.fillRect(400,y-24,420,22);g.fillStyle='#00ffd5';g.fillRect(400,y-24,420*(n/e.scr.length),22);g.fillStyle='#bfe8ff';g.fillText('viti '+n+'/'+e.scr.length,840,y)});
  g.font='24px system-ui';g.fillStyle='#6fb8e8';g.fillText("Prenda il cacciavite e tocchi le viti gialle (o le tocchi con l'indice).",24,496);g.fillText('Dito bersaglio: '+(FT<0?'tutte le dita':ZN[FT].toLowerCase())+'  ·  poi PRONTO',24,540)}
 else{g.font='bold 40px system-ui';g.fillStyle='#fff';g.fillText((c.t=='w'?'ARMA · ':'RIVESTIMENTO · ')+c.n.toUpperCase(),24,54);
  g.font='27px system-ui';g.fillStyle='#bfe8ff';wrapT(g,c.d||'',960).slice(0,3).forEach((s,i)=>g.fillText(s,24,114+i*36));
  const L=['1 Scorri','2 Sul tavolo','3 Avvita','4 PRONTO'],cur=DW.length||DP.some(x=>x>0)?3:0;L.forEach((s,i)=>{g.fillStyle=i==cur?'#ffffff':i<cur?'#00ffd5':'#4a7fa8';g.fillRect(24+i*246,470,232,6);g.font='bold 24px system-ui';g.fillText((i<cur?'✓ ':'')+s,24+i*246,508)});
  g.fillStyle='#6fb8e8';g.font='22px system-ui';g.fillText('Scorra col dito. Pizzichi un pezzo e lo metta sul tavolo, oppure tocchi PRENDI.',24,548)}
 stex.needsUpdate=true}
function scrStep(dt){if(!stex)return;scrT+=dt;const k=selI+'|'+mode+'|'+(RA?RA.i:'')+'|'+DP.join('')+DW.join(',')+fin+(cust.t>0?'c'+cust.z:'')+TW.map(e=>e.scr.filter(x=>x.done).length).join('')+FT+['R','L'].map(sd=>PH[sd]?PH[sd].st:'').join();
 if(k!=scrKey||scrT>1){scrKey=k;scrT=0;scrDraw()}}
function mqStep(dt){if(!MQ||!MI)return;cust.t=Math.max(0,cust.t-dt);
 MQ.rotation.y+=((cust.ry+.28*Math.sin(T*.8))-MQ.rotation.y)*Math.min(1,dt*4);MQ.updateMatrixWorld(true);
 for(const n in MJ)MQW[n].copy(MJ[n]).applyMatrix4(MI.matrixWorld);
 const cz=Math.cos(MQ.rotation.y);MKS[5].visible=mode=='edit'&&cz<-.25;MKS[6].visible=mode=='edit'&&cz>.25;for(let z=0;z<5;z++)MKS[z].visible=mode=='edit';MKS[7].visible=mode=='edit';
 MKS.forEach((s,i)=>s.material.color.setHex(i==cust.z&&cust.t>0?0xffffff:0xffd070));
 const fm=frame({hand:MQ.scale.x<0?'left':'right'},n=>MQW[n]),pl=mode=='build'?BP:DP,wn=mode=='build'?BW:DW;updG(MG,n=>MQW[n],fm,true,false,pl);updOL(MO,n=>MQW[n],fm,true);
 for(const n of PN){const o=MQP[n],on=!!fm&&wn.includes(n);o.visible=on;if(on){const f=OFF[n];orient(o,fm);o.position.copy(fm.w).addScaledVector(fm.f,f[0]*MS).addScaledVector(fm.d,f[1]*MS).addScaledVector(fm.s,f[2]*MS);o.scale.setScalar(MS);animO(o,n,dt,0);o.updateMatrixWorld(true)}}}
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
 const pc=J.palc();if(pc!==lp){lp=pc;GH.color.setHex(pc);if(HBM)HBM.color.setHex(pc);if(HOLOH)HOLOH.uniforms.col.value.setHex(pc)}
 for(const m of HOLOS)m.uniforms.time.value=T;
 HP.set(0,.014,.42).applyMatrix4(B.matrixWorld);
 for(const H of J.hands){const j=H.h.joints,g=n=>j[n]&&j[n].visible?j[n].position:null;H.fm=frame(H,g);
  const th=g('thumb-tip'),ix=g('index-finger-tip'),md=g('middle-finger-tip'),rg=g('ring-finger-tip'),pk=g('pinky-finger-tip');
  if(!H.fm||!th||!ix||!md||!rg||!pk){H.ok=false;H.was=false;H.pi=false;if(CRg&&CRg.H===H)CRg=null;if(SDg&&SDg.H===H)SDg=null;if(TG&&TG.H===H)TG=null;if(drag&&drag.H===H)endDrag();continue}
  H.ok=true;H.pi=th.distanceTo(ix)<.03;H.pm=th.distanceTo(md)<.03;H.pr=th.distanceTo(rg)<.03;H.pk2=th.distanceTo(pk)<.03;H.mid=th.clone().add(ix).multiplyScalar(.5);
  TV.copy(H.mid);B.worldToLocal(TV);if(Math.abs(TV.x)<.85&&TV.z>-.72&&TV.z<.62&&TV.y>-.2&&TV.y<.36)lock=true;
  if((CRg&&CRg.H===H)||(SDg&&SDg.H===H)||(TG&&TG.H===H)||(drag&&drag.H===H))lock=true;
  if(!W.on&&!J.kbOpen()){if(H.pi&&!H.was){if(H.mid.distanceTo(HP)<.1)startDrag(H);else if(!toolPinch(H)&&!tablePinch(H))carPinch(H)}
   if(!H.pi){if(CRg&&CRg.H===H)carDrop(H);if(SDg&&SDg.H===H)toolDrop();if(TG&&TG.H===H)tableDrop(H);if(drag&&drag.H===H)endDrag()}}
  H.was=H.pi}
 J.lock=lock;
 const arm=J.hsv()==3;for(const H of J.hands){if(H.G)updG(H.G,H.jp,H.fm,arm&&!!H.ok&&(!!H.worn||W.on),!!H.pi,PL);if(H.O)updOL(H.O,H.jp,H.fm,arm&&!!H.ok)}
 if(HBM){let nr=false;for(const H of J.hands)if(H.ok&&H.mid.distanceTo(HP)<.1)nr=true;HBM.color.setHex(nr||drag?0xffffff:pc)}
 for(const it of items){const o=it.o;it.lb.visible=false;
  if(it.hand){o.visible=!!it.hand.ok;if(it.hand.ok){const fm=it.hand.fm,f=OFF[it.n];orient(o,fm);o.position.copy(fm.w).addScaledVector(fm.f,f[0]-it.rc).addScaledVector(fm.d,f[1]).addScaledVector(fm.s,f[2]);o.scale.setScalar(1);if(it.rc>0)it.rc=Math.max(0,it.rc-dt*.15)}}
  else o.visible=false;
  if(it.b>0){it.b-=dt;o.scale.multiplyScalar(1+.3*Math.max(0,it.b)/.35)}
  if(o.visible)animO(o,it.n,dt,it.i);
  o.updateMatrixWorld(true)}
 for(const f of W.fx){f.t+=dt;const k=f.t/.35;f.m.scale.setScalar(.05+f.r*k);f.m.material.opacity=Math.max(0,.6*(1-k));if(k>=1)J.scene.remove(f.m)}
 W.fx=W.fx.filter(f=>f.t<.35);
 dragStep(dt);carStep(dt);tableStep(dt);armStep(dt);phStep(dt);mqStep(dt);pokeStep(dt);scrStep(dt);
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
 GH=glow(J.palc());HOLOH=mkHolo(J.palc(),1);fin=Math.max(0,Math.min(3,+LS('jv_fin')||0));setFin(fin);
 BEAM=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,1,6),new THREE.MeshBasicMaterial({color:0xff4060}));BEAM.scale.y=3;BEAM.visible=false;J.scene.add(BEAM);
 PN.forEach((n,i)=>mkItem('p',n,P[n],i));
 try{const s=JSON.parse(LS('jv_arm')||'{}');for(const n in s){const it=byN(n);if(it&&J.hands[s[n].hi]){it.hand=J.hands[s[n].hi];setLvl(it,s[n].lvl,true);it.b=0}}}catch(e){}
 DW=items.filter(i=>i.k=='p'&&i.hand).map(i=>i.n);
 try{const w=LS('jv_worn');J.hands.forEach((h,i)=>{h.worn=!!w&&w[i]=='1'})}catch(e){}
 J.onPlace=()=>{drag=null};J.cmd=(()=>{const nz=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const fingerNames=['pollice','indice','medio','anulare','mignolo'];
 return{pronto:()=>startBuild(),svuota:()=>clearDraft(),removeArmor:()=>{removeWorn();say('Armatura rimossa, Signore.')},
 side:v=>{const k=nz(v);const i=/entramb|due|tutte/.test(k)?0:/destr/.test(k)?1:/sinis/.test(k)?2:-1;if(i<0)return false;SIDE=i;SS('jv_side',SIDE);if(SLb)SLb.set('mani: '+SIDEN[SIDE]);scrKey='';SND.click();return SIDEN[SIDE]},
 finger:v=>{const k=nz(v);let i=fingerNames.findIndex(n=>k.includes(n));if(/tutt/.test(k))i=-1;else if(i<0)return false;FT=i;if(FL)FL.set('dito: '+(FT<0?'tutte':ZN[FT]));scrKey='';SND.click();return FT<0?'tutte':ZN[FT]},
 piece:v=>{const k=nz(v);let i=CAT.findIndex(c=>nz(c.n)==k);if(i<0)i=CAT.findIndex(c=>nz(c.n).includes(k)||k.includes(nz(c.n)));if(i<0)return false;selI=i;if(NL)NL.set(CAT[i].n);return putOnTable(i,null)?CAT[i].n:'ko'},
 pieces:()=>CAT.map(c=>c.n),
 finish:v=>{const k=nz(v);let i=/^\d+$/.test(k)?+k-1:FIN.findIndex(f=>nz(f.n).includes(k)||k.includes(nz(f.n)));if(!(i>=0&&i<FIN.length))return false;pickFin(i);return FIN[i].n},
 state:()=>{const o=[];o.push('banco: '+(mode=='edit'?'in modifica':'costruzione in corso'));o.push('mani da costruire: '+SIDEN[SIDE]);o.push('dito selezionato: '+(FT<0?'tutte':ZN[FT]));o.push('finitura: '+FIN[fin].n);
  o.push('carosello su: '+(CAT[selI]?CAT[selI].n:'-'));
  o.push('tavolo: '+(TW.length?TW.map(e=>e.c.n+(e.st=='work'?' ('+e.scr.filter(x=>x.done).length+'/'+e.scr.length+' viti)':' (montato)')).join(', '):'vuoto'));
  const parts=DP.map((v,z)=>v?ZN[z]+':'+(z<5?VN[0][v]:vn(z)):null).filter(Boolean);
  o.push('bozza: armi ['+DW.join(', ')+'] parti ['+parts.join(', ')+']');
  o.push('indossata: destra '+(J.hands.some(h=>h.hand=='right'&&h.worn)?'sì':'no')+', sinistra '+(J.hands.some(h=>h.hand=='left'&&h.worn)?'sì':'no'));
  o.push('partita: '+(W.on?'in corso, punti '+W.sc:'ferma'));return o.join('; ')}}})();J.tick.push(tick);J.war=toggleWar;J.warOn=()=>W.on;J.draw=draw;J.click=SND.click;
 J.renderer.xr.addEventListener('sessionstart',()=>ac());addEventListener('click',ac);
 for(const H of J.hands){H.h.addEventListener('connected',e=>{H.hand=e.data&&e.data.handedness});H.jp=n=>{const q=H.h.joints[n];return q&&q.visible?q.position:null};try{H.G=mkG(1);H.O=mkOL(1)}catch(e){say('Errore guanti: '+e.message)}}
 try{buildBench()}catch(e){say('Errore banco: '+e.message)}
 draw()}
