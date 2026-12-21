// JARVIS · modulo CASA (planimetria disegnata a mano, miniatura, stanze, note e oggetti)
import * as THREE from 'three';
const LS=k=>{try{return localStorage.getItem(k)}catch(e){return null}},SS=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const V=()=>new THREE.Vector3();
const nz=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const COL=0x2aa8ff;
let J=null;
// ---------- dati ----------
let D={rooms:[],A:null,B:null};
try{const o=JSON.parse(LS('jv_casa'));if(o&&Array.isArray(o.rooms))D=Object.assign({rooms:[],A:null,B:null},o)}catch(e){}
const save=()=>SS('jv_casa',JSON.stringify(D));
// trasformazione piano -> mondo (rotazione attorno a y + traslazione, solo su x,z)
const TR={c:1,s:0,tx:0,tz:0,ok:false};
const p2w=p=>[TR.c*p[0]-TR.s*p[1]+TR.tx,TR.s*p[0]+TR.c*p[1]+TR.tz];
const w2p=w=>{const x=w[0]-TR.tx,z=w[1]-TR.tz;return[TR.c*x+TR.s*z,-TR.s*x+TR.c*z]};
if(!D.rooms.length){TR.ok=true} // casa vuota: il primo disegno definisce il sistema
let showOvl=LS('jv_casa_ovl')!='no';
// ---------- stato ----------
let open=false,mode='idle',pts=[],sel=-1,HL=null,lastRoom=-1,alignStep=0,alignPts=[],miniYaw=.4,miniS=1,rebuildFlag=true;
const say=t=>{if(J){J.setStatus(t);if(J.toast)J.toast(t)}},tell=t=>{say(t);if(J&&J.speak)J.speak(t)};
const area=P=>{let a=0;for(let i=0;i<P.length;i++){const q=P[(i+1)%P.length];a+=P[i][0]*q[1]-q[0]*P[i][1]}return Math.abs(a)/2};
const inPoly=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){if((P[i][1]>z)!=(P[j][1]>z)&&x<(P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c}return c};
const cen=P=>{let x=0,z=0;for(const p of P){x+=p[0];z+=p[1]}return[x/P.length,z/P.length]};
const findRoom=q=>{const k=nz(q);if(!k)return -1;let i=D.rooms.findIndex(r=>nz(r.n)==k);if(i<0)i=D.rooms.findIndex(r=>nz(r.n).includes(k)||k.includes(nz(r.n)));return i};
const tidy=t=>{let s=String(t||'').replace(/[^\p{L}\p{N} '\-]/gu,' ').replace(/\s+/g,' ').trim();s=s.replace(/^(questa stanza |la stanza |stanza |si chiama |e la |e il |è la |è il |chiamala |chiamalo |la |il |lo |l')+/i,'').trim();return s?(s[0].toUpperCase()+s.slice(1)).slice(0,24):''};
// ---------- grafica ----------
function lab(txt,sub,w,h,big){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');const tx=new THREE.CanvasTexture(c);
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false}));sp.renderOrder=7;sp.scale.set(w,h,1);
 sp.set=(t,s2,hl)=>{g.clearRect(0,0,512,128);g.fillStyle=hl?'rgba(40,30,0,.8)':'rgba(0,10,25,.7)';g.fillRect(0,8,512,s2?112:80);g.strokeStyle=hl?'#ffd070':'#2aa8ff';g.lineWidth=4;g.strokeRect(2,10,508,s2?108:76);
  g.fillStyle=hl?'#ffe3a0':'#bfe8ff';g.font='bold 46px system-ui';g.textAlign='center';g.fillText(String(t).toUpperCase().slice(0,16),256,62);
  if(s2){g.font='28px system-ui';g.fillStyle='#8fd0ff';g.fillText(String(s2).slice(0,34),256,102)}tx.needsUpdate=true};sp.set(txt,sub);return sp}
const MN=new THREE.Group(),MC=new THREE.Group(),OV=new THREE.Group(),DR=new THREE.Group();MN.add(MC);MN.visible=false;OV.visible=false;DR.visible=false;
const floorMat=(o)=>new THREE.MeshBasicMaterial({color:COL,transparent:true,opacity:o,side:THREE.DoubleSide,depthWrite:false});
let LB=[];
function clear(g){while(g.children.length){const c=g.children.pop();g.remove(c);if(c.geometry&&c.geometry.dispose)c.geometry.dispose()}}
function bounds(){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const r of D.rooms)for(const p of r.pts){a=Math.min(a,p[0]);c=Math.max(c,p[0]);b=Math.min(b,p[1]);d=Math.max(d,p[1])}return D.rooms.length?{a,b,c,d}:{a:-2,b:-2,c:2,d:2}}
function roomSub(r){const o=r.objs.length?r.objs.slice(-3).map(x=>x.n).join(', '):'';return o||(r.notes.length?r.notes.length+' nota/e':'')}
function rebuild(){clear(MC);clear(OV);LB=[];const B=bounds(),cx=(B.a+B.c)/2,cz=(B.b+B.d)/2,ext=Math.max(B.c-B.a,B.d-B.b,4);miniS=.55/ext;MC.position.set(-cx*miniS,0,-cz*miniS);
 D.rooms.forEach((r,i)=>{const P=r.pts,isSel=i==sel;
  try{const sh=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1])));const fl=new THREE.Mesh(new THREE.ShapeGeometry(sh),floorMat(isSel?.5:.2));fl.rotation.x=-Math.PI/2;fl.position.y=.01;MC.add(fl)}catch(e){}
  const wm=new THREE.MeshBasicMaterial({color:isSel?0xffffff:COL,transparent:true,opacity:isSel?.95:.7});
  for(let k=0;k<P.length;k++){const q=P[(k+1)%P.length],dx=q[0]-P[k][0],dz=q[1]-P[k][1],L=Math.hypot(dx,dz);if(L<.01)continue;const w=new THREE.Mesh(new THREE.BoxGeometry(L,.55,.08),wm);w.position.set((P[k][0]+q[0])/2,.275,(P[k][1]+q[1])/2);w.rotation.y=-Math.atan2(dz,dx);MC.add(w)}
  const c=cen(P),l=lab(r.n,isSel?roomSub(r):'',3.2,isSel?1.05:.8);l.position.set(c[0],1.1,c[1]);l.userData.i=i;l.userData.w=3.2;l.userData.h=isSel?1.05:.8;MC.add(l);LB[i]=l;
  // overlay 1:1 sul pavimento reale
  const pw=P.map(p2w),pos=[];for(const p of pw)pos.push(p[0],.03,p[1]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));
  OV.add(new THREE.LineLoop(g,new THREE.LineBasicMaterial({color:COL})));
  const cw=p2w(c),ol=lab(r.n,roomSub(r),.9,.26);ol.position.set(cw[0],1.5,cw[1]);OV.add(ol)});
 rebuildFlag=false;ovlVis()}
function ovlVis(){OV.visible=!!(TR.ok&&showOvl&&D.rooms.length)}
const dotM=new THREE.MeshBasicMaterial({color:0xffd070}),dotG=new THREE.SphereGeometry(.03,10,8);
function drawPreview(cur){clear(DR);const pw=pts.map(p=>p2w(p));
 pw.forEach((p,i)=>{const m=new THREE.Mesh(dotG,i==0?new THREE.MeshBasicMaterial({color:0x66ff99}):dotM);m.position.set(p[0],.04,p[1]);DR.add(m)});
 const arr=pw.map(p=>[p[0],p[1]]);if(cur&&arr.length)arr.push(cur);
 if(arr.length>1){const pos=[];for(const p of arr)pos.push(p[0],.04,p[1]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));DR.add(new THREE.Line(g,new THREE.LineBasicMaterial({color:0xffd070})))}}
// ---------- pannello ----------
let cP=null,bRows=[];
function panelDraw(){if(!cP)return;const R=[];
 if(mode=='draw')R.push(['DISEGNO: angolo '+(pts.length+1)+'. Vada nell\'angolo e pizzichi. Per finire pizzichi vicino al primo punto (verde) o tocchi CHIUDI.','#ffd070']);
 else if(mode=='align')R.push([alignStep==0?'ALLINEA: pizzichi il PRIMO angolo della prima stanza.':'ALLINEA: ora pizzichi il SECONDO angolo.','#ffd070']);
 else if(!D.rooms.length)R.push(['Nessuna stanza. Tocchi DISEGNA e giri la casa angolo per angolo.','']);
 R.push([D.rooms.length?'Stanze: '+D.rooms.map((r,i)=>(i==sel?'▶ ':'')+r.n).join(' · '):'','#bfe8ff']);
 if(sel>=0&&D.rooms[sel]){const r=D.rooms[sel];R.push(['«'+r.n+'» — '+(r.objs.length?'oggetti: '+r.objs.map(o=>o.n).join(', '):'nessun oggetto')+(r.notes.length?' · note: '+r.notes.slice(-2).join(' / '):''),'#fff'])}
 if(D.rooms.length)R.push([TR.ok?'Pianta allineata a questa stanza reale.':'Pianta NON allineata: tocchi ALLINEA (serve solo per la sovrapposizione a grandezza reale).',TR.ok?'#7dffb0':'#ffb070']);
 R.push(['Dispositivi smart: non collegati.','#6aa6d0']);cP.draw(R)}
function openCasa(q){if(!J)return;open=true;J.face();cP.visible=true;cP.position.copy(J.cp).addScaledVector(J.ff,.55).addScaledVector(J.rr,-.25);cP.userData.tp.copy(cP.position);
 MN.visible=true;MN.position.copy(J.cp).addScaledVector(J.ff,.5).addScaledVector(J.rr,.25);MN.position.y=J.cp.y-.3;
 if(rebuildFlag)rebuild();panelDraw();if(!q)tell(D.rooms.length?'Casa aperta, Signore: '+D.rooms.length+' stanze.':'Casa aperta, Signore. Non c\'è ancora nessuna stanza: tocchi DISEGNA.')}
function closeCasa(){open=false;if(mode!='idle'){mode='idle';pts=[];DR.visible=false;J.lock2=false}if(cP)cP.visible=false;MN.visible=false;say('Casa chiusa.')}
// ---------- azioni ----------
function startDraw(){if(!open)openCasa(true);if(!TR.ok){tell('Prima allinei la pianta, Signore: tocchi ALLINEA.');return false}
 mode='draw';pts=[];J.lock2=true;DR.visible=true;drawPreview(null);panelDraw();
 tell('Disegno stanza. Vada in un angolo della stanza e pizzichi; poi nell\'angolo successivo. Chiuda pizzicando vicino al primo punto verde.');return true}
function undoPt(){if(mode!='draw'||!pts.length){say('Niente da annullare.');return false}pts.pop();drawPreview(null);panelDraw();say('Ultimo angolo annullato.');return true}
function finishDraw(){if(mode!='draw')return false;if(pts.length<3){tell('Servono almeno tre angoli, Signore.');return false}
 if(area(pts)<.8){tell('La stanza è troppo piccola: ricontrolli gli angoli.');return false}
 const first=!D.rooms.length;if(first&&pts.length>=2){D.A=pts[0].slice();D.B=pts[1].slice()}
 const r={n:'Stanza '+(D.rooms.length+1),pts:pts.map(p=>[Math.round(p[0]*1000)/1000,Math.round(p[1]*1000)/1000]),notes:[],objs:[]};
 D.rooms.push(r);lastRoom=D.rooms.length-1;sel=lastRoom;save();mode='idle';pts=[];DR.visible=false;J.lock2=false;rebuild();panelDraw();
 tell('Stanza salvata. Come si chiama? Me lo dica a voce, oppure usi SCRIVI.');
 if(J.setCapture)J.setCapture(txt=>{const nm=tidy(txt);if(!nm||/^(annulla|niente|lascia|no)\b/i.test(nm)){say('Resta «'+r.n+'».');return}rename(nm,D.rooms.indexOf(r))});return true}
function rename(nm,i){i=i==null||i<0?(sel>=0?sel:lastRoom):i;const r=D.rooms[i];if(!r)return false;nm=tidy(nm);if(!nm)return false;r.n=nm;save();rebuild();panelDraw();tell('Stanza «'+nm+'» salvata.');return true}
function startAlign(){if(!D.rooms.length||!D.A||!D.B){tell('Non c\'è ancora una pianta da allineare, Signore.');return false}
 if(!open)openCasa(true);mode='align';alignStep=0;alignPts=[];J.lock2=true;panelDraw();
 tell('Allineamento. Si metta nel primo angolo della prima stanza e pizzichi; poi nel secondo angolo e pizzichi di nuovo.');return true}
function doAlign(a,b){const A=D.A,B=D.B,la=Math.hypot(B[0]-A[0],B[1]-A[1]),lb=Math.hypot(b[0]-a[0],b[1]-a[1]);
 if(Math.abs(la-lb)>.3+.08*la){mode='idle';J.lock2=false;panelDraw();tell('I due punti non corrispondono: la distanza misurata è '+lb.toFixed(1)+' metri contro '+la.toFixed(1)+'. Riprovi con ALLINEA, Signore.');return false}
 const th=Math.atan2(b[1]-a[1],b[0]-a[0])-Math.atan2(B[1]-A[1],B[0]-A[0]);TR.c=Math.cos(th);TR.s=Math.sin(th);
 const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,px=(A[0]+B[0])/2,pz=(A[1]+B[1])/2;TR.tx=mx-(TR.c*px-TR.s*pz);TR.tz=mz-(TR.s*px+TR.c*pz);TR.ok=true;
 mode='idle';J.lock2=false;rebuild();panelDraw();tell('Pianta allineata, Signore. Errore sulla distanza: '+Math.round(Math.abs(la-lb)*100)+' centimetri.');return true}
function addNote(room,txt){const i=room?findRoom(room):(sel>=0?sel:lastRoom);if(i<0)return false;const r=D.rooms[i];txt=String(txt||'').trim().slice(0,160);if(!txt)return false;r.notes.push(txt);if(r.notes.length>12)r.notes.shift();save();rebuild();panelDraw();return r.n}
function addObj(room,name){const i=room?findRoom(room):(sel>=0?sel:lastRoom);if(i<0)return false;const r=D.rooms[i];name=String(name||'').trim().slice(0,40);if(!name)return false;
 for(const q of D.rooms)q.objs=q.objs.filter(o=>nz(o.n)!=nz(name)); // un oggetto è in una sola stanza
 r.objs.push({n:name,d:new Date().toISOString().slice(0,10)});if(r.objs.length>30)r.objs.shift();save();rebuild();panelDraw();return r.n}
function find(q){const k=nz(q);if(!k)return null;for(const r of D.rooms)for(const o of r.objs){const n=nz(o.n);if(n==k||n.includes(k)||k.includes(n))return{room:r.n,obj:o.n,d:o.d}}return null}
function highlight(room){const i=findRoom(room);if(i<0)return false;if(!open)openCasa(true);sel=i;HL={i,t:8};rebuild();panelDraw();return D.rooms[i].n}
function removeRoom(room){const i=findRoom(room);if(i<0)return false;const n=D.rooms[i].n;D.rooms.splice(i,1);sel=-1;lastRoom=-1;if(!D.rooms.length){D.A=D.B=null;TR.c=1;TR.s=0;TR.tx=TR.tz=0;TR.ok=true}save();rebuild();panelDraw();say('Stanza «'+n+'» eliminata.');return n}
function summary(){if(!D.rooms.length)return 'nessuna stanza disegnata';let s=D.rooms.map(r=>r.n+(r.objs.length?' [oggetti: '+r.objs.map(o=>o.n).join(', ')+']':'')+(r.notes.length?' [note: '+r.notes.slice(-3).join(' / ')+']':'')).join('; ');if(s.length>900)s=s.slice(0,900)+'…';return s+'. Pianta '+(TR.ok?'allineata':'non allineata')+(open?', pannello Casa aperto':'')}
// ---------- mani ----------
const tmp=V(),tmp2=V(),a=V(),b=V();let dwellArrow=0,armed=true,selDw=0,selI=-1;
function pinchInfo(H){const j=H.h.joints,t=j['thumb-tip'],x=j['index-finger-tip'];if(!t||!x||!t.visible||!x.visible)return null;t.getWorldPosition(a);x.getWorldPosition(b);return{d:a.distanceTo(b),mid:a.clone().add(b).multiplyScalar(.5),tip:b.clone()}}
let drag=null,two=null;
function tick(dt,xr){if(!xr||!J)return;
 const infos=J.hands.map(pinchInfo);
 // freccia sul banco
 if(arrow){arrow.rotation.y+=dt*1.5;arrow.position.y=.05+Math.sin(performance.now()/400)*.008;let near=false;
  arrow.getWorldPosition(tmp);for(const I of infos)if(I&&I.tip.distanceTo(tmp)<.07)near=true;
  if(near&&armed){dwellArrow+=dt;if(dwellArrow>.5){armed=false;dwellArrow=0;if(J.click)J.click();open?closeCasa():openCasa()}}else if(!near){dwellArrow=0;armed=true}
  arrow.scale.setScalar(1+(near?.25:0))}
 if(HL){HL.t-=dt;const l=LB[HL.i];if(l){const k=1+.12*Math.sin(performance.now()/160);l.scale.set(l.userData.w*k,l.userData.h*k,1)}if(HL.t<=0){HL=null;rebuild()}}
 // pizzichi durante disegno/allineamento
 J.hands.forEach((H,i)=>{const I=infos[i];if(!I){H._cp=false;return}const pin=I.d<.03,rel=I.d>.05;
  if(pin&&!H._cp){H._cp=true;onPinch(I,i)}else if(rel)H._cp=false});
 if(mode=='draw'){const I=infos.find(x=>x);drawPreview(I?[I.mid.x,I.mid.z]:null)}
 // miniatura: ruota con un pizzico, scala con due
 if(open&&MN.visible){const pin=infos.map((I,i)=>I&&I.d<.035&&I.mid.distanceTo(MN.position)<.35&&!(cP&&I.mid.distanceTo(cP.position)<.2)?{I,i}:null).filter(Boolean);
  if(mode=='idle'){
   if(pin.length>=2){const d=pin[0].I.mid.distanceTo(pin[1].I.mid);if(!two)two={d0:d,s0:MN.scale.x||1};else MN.scale.setScalar(Math.max(.5,Math.min(3,two.s0*d/two.d0)));drag=null}
   else if(pin.length==1){two=null;const m=pin[0].I.mid,r=J.rr;const x=m.x*r.x+m.z*r.z;if(!drag||drag.i!=pin[0].i)drag={i:pin[0].i,x0:x,y0:miniYaw};else miniYaw=drag.y0+(x-drag.x0)*7}
   else{drag=null;two=null}}
  MN.rotation.y=miniYaw;
  // tocco su una stanza
  let hit=-1;MN.updateMatrixWorld(true);
  for(let k=0;k<infos.length;k++){const I=infos[k];if(!I||I.d<.05)continue;tmp.copy(I.tip);MN.worldToLocal(tmp);const sc=MN.scale.x||1,lx=tmp.x/sc-MC.position.x,lz=tmp.z/sc-MC.position.z,ly=tmp.y/sc;
   if(ly>-.04&&ly<.14){const q=lx/miniS,r2=lz/miniS;for(let ri=0;ri<D.rooms.length;ri++)if(inPoly(q,r2,D.rooms[ri].pts)){hit=ri;break}}if(hit>=0)break}
  if(hit>=0&&hit!=sel){if(hit==selI)selDw+=dt;else{selI=hit;selDw=0}if(selDw>.35){sel=hit;selDw=0;selI=-1;if(J.click)J.click();rebuild();panelDraw()}}else{selDw=0;if(hit<0)selI=-1}
 }
 MC.scale.setScalar(miniS);}
function onPinch(I,hi){
 if(open&&cP&&I.mid.distanceTo(cP.position)<.22)return;
 const w=[I.mid.x,I.mid.z];
 if(mode=='draw'){const p=w2p(w);
  if(pts.length>=3&&Math.hypot(p[0]-pts[0][0],p[1]-pts[0][1])<.45){finishDraw();return}
  if(pts.length&&Math.hypot(p[0]-pts[pts.length-1][0],p[1]-pts[pts.length-1][1])<.3){say('Troppo vicino al punto precedente.');return}
  pts.push(p);if(J.click)J.click();drawPreview(null);panelDraw();say('Angolo '+pts.length+' registrato.')}
 else if(mode=='align'){alignPts.push(w);alignStep=alignPts.length;if(J.click)J.click();if(alignPts.length==2)doAlign(alignPts[0],alignPts[1]);else{panelDraw();say('Primo punto registrato. Ora il secondo angolo.')}}}
// ---------- inizializzazione ----------
let arrow=null;
export function init(jv){J=jv;const sc=J.scene;sc.add(MN,OV,DR);
 cP=J.panel('CASA',0,1.2,-.6);cP.visible=false;
 J.button(cP,'DISEGNA',-.17,-.18,()=>mode=='draw'?undoPt():startDraw());
 J.button(cP,'CHIUDI',0,-.18,()=>{if(mode=='draw')finishDraw();else say('Stanza non in disegno.')});
 J.button(cP,'ANNULLA',.17,-.18,()=>{if(mode=='draw'){mode='idle';pts=[];DR.visible=false;J.lock2=false;panelDraw();say('Disegno annullato.')}else if(mode=='align'){mode='idle';J.lock2=false;panelDraw();say('Allineamento annullato.')}else say('Niente da annullare.')},true);
 J.button(cP,'ALLINEA',-.17,-.235,startAlign);
 const bo=J.button(cP,showOvl?'PIANTA:SI':'PIANTA:NO',0,-.235,()=>{showOvl=!showOvl;SS('jv_casa_ovl',showOvl?'si':'no');bo.lab(showOvl?'PIANTA:SI':'PIANTA:NO');ovlVis();say(showOvl?'Pianta a grandezza reale visibile.':'Pianta a grandezza reale nascosta.')});
 J.button(cP,'ESCI',.17,-.235,closeCasa);
 // freccia sul banco
 arrow=new THREE.Group();const cone=new THREE.Mesh(new THREE.ConeGeometry(.04,.09,4),new THREE.MeshBasicMaterial({color:0xffd070}));cone.rotation.x=Math.PI;arrow.add(cone);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.055,.004,8,28),new THREE.MeshBasicMaterial({color:COL}));ring.rotation.x=Math.PI/2;ring.position.y=-.045;arrow.add(ring);
 const al=lab('casa','',.2,.05);al.position.y=.11;arrow.add(al);arrow.position.set(-.56,.05,-.26);J.bench.add(arrow);
 J.casa={open:openCasa,close:closeCasa,isOpen:()=>open,draw:startDraw,finish:finishDraw,undo:undoPt,align:startAlign,rename,note:addNote,obj:addObj,find,highlight,remove:removeRoom,summary,count:()=>D.rooms.length,rooms:()=>D.rooms.map(r=>r.n),
  cmd:n=>{if(/(chiudi|termina|finisci|salva).*(stanza|disegno)|stanza.*(finita|completa)/.test(n))return mode=='draw'?(finishDraw(),true):false;
   if(/(annulla|cancella|togli).*(punto|angolo)/.test(n))return mode=='draw'?(undoPt(),true):false;
   if(/(apri|mostra|vai).*(casa|planimetria|pianta|miniatura)/.test(n)){openCasa();return true}
   if(/(chiudi|nascondi|esci).*(casa|planimetria|pianta|miniatura)/.test(n)){closeCasa();return true}
   if(/(disegna|aggiungi|crea|nuova).*stanza|(inizia|avvia).*disegno/.test(n)){startDraw();return true}
   if(/(allinea|riallinea)/.test(n)){startAlign();return true}return false}};
 J.tick.push(tick);rebuild();ovlVis();
 // test hooks
 J.casa.__t={D,TR,w2p,p2w,inPoly,tidy,get mode(){return mode},get pts(){return pts},get sel(){return sel},MN,MC,OV,DR,cP,arrow,get open(){return open}};
}
