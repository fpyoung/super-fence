import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CAT } from './catalog.js';
import { HIST } from './history.js';
import { PEND } from './pending.js';

const BY=Object.fromEntries(CAT.map(c=>[c.k,c]));
const $=id=>document.getElementById(id);
const fmt=n=>'US$ '+Math.round(n).toLocaleString('es-AR');
let P=[],sel=null,hist=[],nid=1,showCows=true;
// Modo interno: agregando #interno a la dirección se ven el historial de pedidos y las piezas a revisar.
const INTERNAL=location.hash==='#interno';
const THUMB={};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- presupuesto (funciona aunque falle el 3D) ---------- */
function totals(){
const q={};P.forEach(p=>q[p.k]=(q[p.k]||0)+1);
let fob=0,kg=0,cbm=0,rows='';
CAT.filter(c=>q[c.k]).forEach(c=>{const n=q[c.k];fob+=n*c.cost;kg+=n*c.kg;cbm+=n*c.cbm;
rows+=`<div class="row"><div><b>${c.name}</b><small>${c.code} · ${fmt(c.cost)} c/u</small></div><span class="q">${n}</span><span class="s">${fmt(n*c.cost)}</span></div>`});
$('bom').innerHTML=rows||'<p class="none">Todavía no hay piezas.<br>Sumalas desde el catálogo.</p>';
$('tFob').textContent=fmt(fob);$('tCount').textContent=`${P.length} pieza${P.length===1?'':'s'} · precios FOB en dólares`;
return{q,fob,kg,cbm}}
function save(){try{localStorage.setItem('super-fence-plan3d',JSON.stringify({P}))}catch(e){}}
function snap(){hist.push(JSON.stringify(P));if(hist.length>60)hist.shift()}
function add(k,x,z,r=0){P.push({id:nid++,k,x,z,r});return P[P.length-1]}

/* instalación modelo: corral de encierre → embudo → manga → brete → cepo → aparte → corrales + embarcadero */
function presetData(){P=[];
const A=(k,x,y,r=0)=>add(k,+(x-21).toFixed(3),+(y-12).toFixed(3),r);
[1.5,4.5,7.5].forEach(x=>{A('panel',x,7.5);A('panel',x,16.5)});[9,12,15].forEach(y=>A('panel',0,y,90));
A('panel',9,9,90);A('panel',9,12,90);A('gate3',9,15,90);
A('fy',15.3,12);
[15.3,18.3,21.3,24.3].forEach(x=>A('vframe',x,12,90));
[16.8,19.8,22.8].forEach(x=>{A('racep',x,11.775,0);A('race',x,12.225,180)});
A('slide',15.6,12,90);
A('crush',25.85,12);A('head',27.55,12,90);A('draft',29.2,12);
for(const m of [1,-1]){const Y=y=>12+m*(y-12);
[29.2,32.2,35.2,38.2].forEach(x=>A('panel',x,Y(2.2)));[32.2,35.2,38.2].forEach(x=>A('blindp',x,Y(11.2)));
[3.7,6.7].forEach(y=>A('panel',27.7,Y(y),90));[3.7,6.7].forEach(y=>A('panel',39.7,Y(y),90));A('gate3',39.7,Y(9.7),m>0?90:270)}
A('ramp',32.4,12)}

let draw=()=>{totals();save()};
const ui=()=>{const s=P.find(p=>p.id===sel);$('selbar').hidden=!s;if(s)$('selName').textContent=BY[s.k].name;
showHist(s&&s.k)};
const TN={pedido:'Pedido',lista:'En armado',cotizacion:'Cotización'};
function showHist(k){const el=$('hist');
if(!k){el.className='card detail empty';el.innerHTML='Tocá una pieza de la maqueta para ver su ficha.';return}
const c=BY[k],n=P.filter(p=>p.k===k).length;el.className='card detail';
let h=`${THUMB[k]?`<img src="${THUMB[k]}" alt="">`:'<i></i>'}<div><h3>${esc(c.name)}<span class="code">${esc(c.code)}</span></h3><p>${esc(c.d||'')}</p><div class="price">${fmt(c.cost)} <small>c/u FOB · ${n} en esta instalación</small></div></div>`;
if(INTERNAL){const H=HIST[k]||[],np=new Set(H.filter(r=>r.t==='pedido').map(r=>r.doc.split(' ·')[0])).size,nq=H.filter(r=>r.t==='cotizacion').length;
h+=`<div class="ht"><h4>Historial de pedidos · ${np?`pedida en ${np} pedido${np>1?'s':''}`:'nunca pedida'}${nq?` · ${nq} cotizaci${nq>1?'ones':'ón'}`:''}</h4>`+
(H.length?`<table><thead><tr><th>Documento</th><th>Fecha</th><th class="n">Cant.</th><th class="n">Precio FOB</th></tr></thead><tbody>${H.map(r=>`<tr><td><span class="tag ${r.t}">${TN[r.t]}</span> <b>${r.doc}</b><br><small>${r.ref}${r.prov!=='—'?' · '+r.prov:''}${r.nota?' · '+r.nota:''}</small></td><td>${r.f}</td><td class="n">${r.q??r.qn}</td><td class="n">${r.p!=null?'US$ '+r.p.toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2}):'—'}</td></tr>`).join('')}</tbody></table>`:'<p class="muted">No aparece en los pedidos cargados.</p>')+'</div>'}
el.innerHTML=h}

/* piezas de los pedidos que todavía no están en el armador */
if(!INTERNAL)$('pend').remove();
else{$('foot').textContent='Costos: últimas cotizaciones FOB Tianjin de Anping Aobiao / Fansi (jul–nov 2026). Modo interno.';
const n=PEND.reduce((s,g)=>s+g.items.length,0),nq=PEND.reduce((s,g)=>s+g.items.filter(i=>i.q).length,0);
$('pend').innerHTML=`<summary>Piezas a revisar <span>${n} piezas de los pedidos no están en el armador · ${nq} con dudas</span></summary>`+
PEND.map(g=>`<h4>${g.g}</h4><ul>${g.items.map(i=>`<li><b>${i.name}</b> <code>${i.code}</code><br><small>${i.d}</small>${i.q?`<div class="q">❓ ${i.q}</div>`:''}</li>`).join('')}</ul>`).join('')}

/* ---------- 3D ---------- */
function start3D(){
const T=THREE,fig=$('fig');
const M=(c,m=.15,r=.5)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r});
const galv=M('#b9c2c8'),galvD=M('#8f99a0'),sheet=M('#a9b2b8',.1,.6),green=M('#3c7a48',.2,.5),floor=M('#6d757a',.1,.8),yellow=M('#d9a13b',.2,.5),hide=M('#5a3b26',0,.9),white=M('#efe8da',0,.9),dark=M('#2b2b2b',0,.8);
const V=(x,y,z)=>new T.Vector3(x,y,z);
const box=(g,m,x,y,z,sx,sy,sz)=>{const o=new T.Mesh(new T.BoxGeometry(sx,sy,sz),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
const beam=(g,m,a,b,s=.05)=>{const d=b.clone().sub(a),L=d.length(),o=new T.Mesh(new T.BoxGeometry(L,s,s),m);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(1,0,0),d.normalize());o.castShadow=true;g.add(o);return o};
const tube=(g,m,a,b,r=.021)=>{const d=b.clone().sub(a),L=d.length(),o=new T.Mesh(new T.CylinderGeometry(r,r,L,10),m);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.castShadow=true;g.add(o);return o};

/* panel genérico de corral: postes, 6 caños ovales, 2 parantes */
function panel(g,L=3,H=1.6,m=galv,blind=false,rails=6){const h=L/2;
box(g,m,-h,H/2,0,.05,H,.05);box(g,m,h,H/2,0,.05,H,.05);
for(let i=0;i<rails;i++){const y=.22+i*(H-.3)/(rails-1);box(g,m,0,y,0,L,.08,.04)}
[-L/6,L/6].forEach(x=>box(g,m,x,H/2,0,.05,H-.1,.012));
[-h,h].forEach(x=>box(g,galvD,x,.01,0,.3,.02,.3));
if(blind)box(g,sheet,0,H/2+.02,.025,L-.06,H-.2,.008)}
function gate(g,L=3,H=1.28,m=galv){const h=L/2;
tube(g,m,V(-h,0,0),V(-h,H,0),.03);tube(g,m,V(h,.08,0),V(h,H,0),.025);
for(let i=0;i<6;i++){const y=.12+i*(H-.16)/5;tube(g,m,V(-h,y,0),V(h,y,0))}
tube(g,m,V(-h,H*.15,0),V(h,H*.95,0),.018);
box(g,dark,-h-.12,H/2,0,.12,H+.4,.12);/* poste de colgado */}
function raceWall(g,withPlat){const t=new T.Group(),H=1.85;g.add(t);t.rotation.x=-Math.atan2(.525,1.75);
box(t,galv,-1.5,H/2,0,.05,H,.05);box(t,galv,1.5,H/2,0,.05,H,.05);box(t,galv,0,H-.03,0,3,.05,.05);box(t,galv,0,.05,0,3,.05,.05);
box(t,sheet,0,H/2,.02,2.95,H-.15,.01);
if(withPlat){box(g,galvD,0,1.0,-.95,3,.04,.6);
for(let x=-1.4;x<=1.41;x+=.2)box(g,galv,x,1.025,-.95,.04,.012,.58);
[-1.45,1.45].forEach(x=>{beam(g,galv,V(x,0,-1.2),V(x,1,-1.2));beam(g,galv,V(x,.05,-.3),V(x,.98,-1.2))});
tube(g,galv,V(-1.5,1.9,-1.22),V(1.5,1.9,-1.22),.02);[-1.45,0,1.45].forEach(x=>tube(g,galv,V(x,1,-1.22),V(x,1.9,-1.22),.02))}}
function vframe(g){const p=[V(-.225,0,0),V(-.78,1.78,0),V(.78,1.78,0),V(.225,0,0)];
beam(g,galv,p[0],p[1]);beam(g,galv,p[3],p[2]);beam(g,galv,p[0],p[3]);beam(g,galv,p[1],p[2]);
box(g,galvD,0,.01,0,.6,.02,.2)}
function headgate(g){const H=2.52;
[-.76,.76].forEach(x=>box(g,galv,x,H/2,0,.06,H,.06));box(g,galv,0,H-.03,0,1.58,.06,.08);box(g,galv,0,.04,0,1.58,.06,.08);
[-1,1].forEach(s=>{box(g,sheet,s*.5,.75,0,.48,1.3,.02);beam(g,galv,V(s*.1,.08,0),V(s*.22,H-.1,0),.06);beam(g,galv,V(s*.22,1.45,0),V(s*.74,1.45,0),.05)});
beam(g,yellow,V(.74,H-.1,0),V(1.15,H+.3,0),.04)}
function crush(g){const L=3.05,W=.85,H=2.25,h=L/2,w=W/2,xs=[-h,-.5,.5,h];
box(g,floor,0,.12,0,L,.06,W);[-w+.05,w-.05].forEach(z=>box(g,galvD,0,.05,z,L,.08,.08));
for(const x of xs)for(const z of [-w,w])box(g,galv,x,H/2,z,.06,H,.06);
[-w,w].forEach(z=>{box(g,galv,0,H,z,L,.06,.06);box(g,sheet,0,.6,z,L,.9,.012);[1.3,1.65,2.0].forEach(y=>box(g,galv,0,y,z,L,.05,.04))});
xs.forEach(x=>box(g,galv,x,H,0,.06,.06,W));
[-w,w].forEach(z=>box(g,yellow,0,1.5,z*1.04,.9,.5,.02));
box(g,galv,-h-.04,H/2,0,.04,H-.1,W);/* puerta trasera guillotina */
for(let z=-.3;z<=.31;z+=.15)box(g,galvD,-h-.07,H/2,z,.03,H-.2,.03)}
function draft(g){const L=3,W=.85,H=2.1,h=L/2,w=W/2;
for(const x of [-h,0,h])for(const z of [-w,w])box(g,galv,x,H/2,z,.06,H,.06);
[-w,w].forEach(z=>{box(g,galv,0,H,z,L,.06,.06);box(g,sheet,-h/2,.75,z,h-.05,1.3,.012);
for(let i=0;i<5;i++)box(g,galv,h/2,.25+i*.38,z,h-.1,.06,.03)});
[-h,0,h].forEach(x=>box(g,galv,x,H,0,.06,.06,W));
for(let i=0;i<5;i++)box(g,yellow,h,.25+i*.38,0,.03,.06,W-.06);
beam(g,yellow,V(0,H+.05,0),V(-.6,H+.4,0),.04)}
function ramp(g){const L=3.23,W=.71,h=L/2,top=1.2,a=Math.atan2(top,L),c=Math.cos(a);
const f=box(g,floor,0,top/2+.03,0,L/c,.05,W);f.rotation.z=a;
for(let i=1;i<12;i++){const x=-h+i*L/12;const k=box(g,galvD,x,(x+h)*top/L+.07,0,.04,.04,W);}
[-1,1].forEach(s=>{const w=box(g,sheet,0,top/2+.62,s*(W/2+.02),L/c,1.1,.016);w.rotation.z=a;
const r=box(g,galv,0,top/2+1.2,s*(W/2+.02),L/c,.05,.05);r.rotation.z=a;
[-h,-h/3,h/3,h].forEach(x=>box(g,galv,x,((x+h)*top/L+1.2)/2+.02,s*(W/2+.03),.05,(x+h)*top/L+1.2,.05))});
box(g,floor,h+.3,top+.03,0,.6,.05,1.43);[-1,1].forEach(s=>box(g,galv,h+.55,(top+1.1)/2,s*.7,.05,top+1.1,.05));
[-.6,.6].forEach(z=>box(g,galvD,h+.05,top/2,z,.08,top,.08))}
function forceYard(g){const R=4,cz=R-.45,H=1.85,N=14;
for(let i=0;i<N;i++){const a0=Math.PI/2+i*Math.PI/N,a1=a0+Math.PI/N,mid=(a0+a1)/2;
if(Math.abs(mid-Math.PI)<.2)continue;/* entrada desde el corral */
const p0=V(R*Math.cos(a0),0,cz+R*Math.sin(a0)),p1=V(R*Math.cos(a1),0,cz+R*Math.sin(a1)),len=p0.distanceTo(p1);
const seg=new T.Group();seg.position.copy(p0).add(p1).multiplyScalar(.5);seg.rotation.y=-Math.atan2(p1.z-p0.z,p1.x-p0.x);g.add(seg);
box(seg,sheet,0,H/2,0,len,H-.1,.02);box(seg,galv,0,H,0,len,.05,.05);box(seg,galv,len/2,H/2,0,.06,H,.06)}
const sw=new T.Group();sw.position.set(0,0,(.45+cz+R)/2);sw.rotation.y=Math.PI/2;g.add(sw);
box(sw,sheet,0,H/2,0,cz+R-.5,H-.1,.02);box(sw,galv,0,H,0,cz+R-.45,.05,.05);
const cg=new T.Group();cg.position.set(0,0,cz);cg.rotation.y=Math.PI*.78;g.add(cg);
box(cg,galv,0,H/2+.1,0,.1,H+.2,.1);for(let i=0;i<5;i++)box(cg,yellow,(R-.3)/2,.3+i*.35,0,R-.3,.05,.04);
box(cg,galvD,R-.3,.9,0,.06,1.8,.06);box(g,galvD,0,.02,cz,.5,.04,.5)}
function build(k){const g=new T.Group();
switch(k){case 'panel':panel(g);break;case 'blindp':panel(g,3,1.6,galv,true);break;case 'horse':panel(g,3,1.6,green);break;
case 'manway':panel(g,3,2.5,galv,false,8);box(g,yellow,0,1.0,.03,.7,2,.03);break;
case 'gate3':gate(g,3);break;case 'gate4':gate(g,4,1.28,galvD);break;
case 'race':raceWall(g,false);break;case 'racep':raceWall(g,true);break;case 'vframe':vframe(g);break;
case 'slide':{box(g,galv,0,1,0,.9,2,.04);box(g,sheet,0,1,.02,.84,1.9,.01);box(g,dark,0,2.1,0,1.9,.06,.06);break}
case 'crush':crush(g);break;case 'head':headgate(g);break;case 'draft':draft(g);break;case 'ramp':ramp(g);break;case 'fy':forceYard(g);break}
g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return g}
function cowMesh(){const g=new T.Group();box(g,hide,0,.95,0,1.6,.75,.6);box(g,white,-.3,1.05,.31,.5,.4,.01);
box(g,hide,.95,1.1,0,.45,.4,.36);box(g,white,1.18,1.05,0,.06,.25,.3);
[[.6,.22],[.6,-.22],[-.6,.22],[-.6,-.22]].forEach(([x,z])=>box(g,hide,x,.3,z,.14,.6,.14));
[-1,1].forEach(s=>box(g,white,.95,1.35,s*.2,.05,.05,.18));return g}

/* escena */
const R3=new T.WebGLRenderer({antialias:true,alpha:true});R3.setPixelRatio(Math.min(2,devicePixelRatio));
R3.shadowMap.enabled=true;R3.shadowMap.type=T.PCFSoftShadowMap;
fig.prepend(R3.domElement);$('msg').remove();
const scene=new T.Scene();scene.fog=new T.Fog(0xdcecf6,70,150);
const cam=new T.PerspectiveCamera(38,1,.1,400);
const ctl=new OrbitControls(cam,R3.domElement);ctl.maxPolarAngle=Math.PI*.495;ctl.minDistance=4;ctl.maxDistance=90;ctl.enableDamping=true;
scene.add(new T.HemisphereLight(0xe3f1ff,0x6f7a52,.55));
const sun=new T.DirectionalLight(0xfff3df,.85);sun.position.set(-18,30,14);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-28,right:28,top:20,bottom:-20,far:90});sun.shadow.bias=-.0004;scene.add(sun);
const ground=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:0x9b8b68,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const grass=new T.Mesh(new T.RingGeometry(30,110,64),new T.MeshStandardMaterial({color:0x7d9c50,roughness:1}));grass.rotation.x=-Math.PI/2;grass.position.y=.005;scene.add(grass);
const grid=new T.GridHelper(48,48,0x8c7f5e,0x958866);grid.position.y=.01;grid.material.transparent=true;grid.material.opacity=.3;scene.add(grid);
const world=new T.Group();scene.add(world);const herd=new T.Group();scene.add(herd);
[[-18,-2,.3],[-15.5,-2.5,-.5],[-18.2,2,1.2],[-14.6,1.2,.2],[-16.4,-.2,-1.4],[-13.6,3.6,.7]].forEach(([x,z,r])=>{const c=cowMesh();c.position.set(x,0,z);c.rotation.y=r;herd.add(c)});
const selBox=new T.BoxHelper(undefined,0xf0941d);selBox.visible=false;selBox.material.depthTest=false;selBox.renderOrder=9;scene.add(selBox);
const objs=new Map();
function views(v){if(v==='top'){cam.position.set(0,52,.01)}else if(v==='low'){cam.position.set(1,2.4,7.5)}else cam.position.set(-20,24,30);ctl.target.set(v==='low'?5:0,v==='low'?1:0,0);ctl.update()}
views('3d');
draw=()=>{for(const o of objs.values()){world.remove(o);o.traverse(m=>m.geometry&&m.geometry.dispose())}objs.clear();
for(const p of P){const o=build(p.k);o.position.set(p.x,0,p.z);o.rotation.y=-p.r*Math.PI/180;o.userData.pid=p.id;world.add(o);objs.set(p.id,o)}
herd.visible=showCows;hl();ui();totals();save()};
function hl(){const o=objs.get(sel);if(o){selBox.setFromObject(o);selBox.visible=true}else selBox.visible=false}
function resize(){const w=fig.clientWidth,h=fig.clientHeight;R3.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
const ro=new ResizeObserver(resize);ro.observe(fig);resize();
(function loop(){ctl.update();R3.render(scene,cam);requestAnimationFrame(loop)})();

/* arrastrar piezas sobre el suelo */
const ray=new T.Raycaster(),ndc=new T.Vector2(),plane=new T.Plane(V(0,1,0),0),hit=new T.Vector3();
const setNdc=e=>{const r=R3.domElement.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,cam)};
let drag=null,down=null;
fig.addEventListener('pointerdown',e=>{if(e.target!==R3.domElement)return;down={x:e.clientX,y:e.clientY};setNdc(e);
const h=ray.intersectObjects(world.children,true)[0];if(!h)return;
let o=h.object;while(o&&o.userData.pid===undefined)o=o.parent;if(!o)return;
const p=P.find(q=>q.id===o.userData.pid);sel=p.id;hl();ui();ctl.enabled=false;
ray.ray.intersectPlane(plane,hit);snap();drag={p,o,dx:p.x-hit.x,dz:p.z-hit.z,moved:false};R3.domElement.setPointerCapture(e.pointerId)},true);
R3.domElement.addEventListener('pointermove',e=>{if(!drag)return;setNdc(e);if(!ray.ray.intersectPlane(plane,hit))return;
const s=.1,p=drag.p;p.x=Math.round(Math.max(-24,Math.min(24,hit.x+drag.dx))/s)*s;p.z=Math.round(Math.max(-24,Math.min(24,hit.z+drag.dz))/s)*s;
drag.o.position.set(p.x,0,p.z);drag.moved=true;hl()});
const end=e=>{if(drag){if(!drag.moved)hist.pop();drag=null;ctl.enabled=true;save()}
else if(down&&e&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<5&&e.target===R3.domElement){sel=null;hl();ui()}down=null};
R3.domElement.addEventListener('pointerup',end);R3.domElement.addEventListener('pointercancel',()=>{drag&&(drag=null,ctl.enabled=true)});
[['v3d','3d'],['vTop','top'],['vLow','low']].forEach(([id,v])=>$(id).onclick=()=>{views(v);document.querySelectorAll('.seg button').forEach(b=>b.classList.toggle('on',b.id===id))});

/* miniaturas 3D del catálogo */
try{const tr=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});tr.setSize(252,174);
const ts=new T.Scene();ts.add(new T.HemisphereLight(0xffffff,0x8a7350,.9));const tl=new T.DirectionalLight(0xffffff,.8);tl.position.set(-3,6,5);ts.add(tl);
const tc=new T.PerspectiveCamera(30,252/174,.1,100);
for(const c of CAT){const o=build(c.k);ts.add(o);const b=new T.Box3().setFromObject(o),ctr=b.getCenter(V(0,0,0)),sz=b.getSize(V(0,0,0)).length();
tc.position.copy(ctr).add(V(-.55,.45,.85).normalize().multiplyScalar(sz*1.25));tc.lookAt(ctr);tr.render(ts,tc);
THUMB[c.k]=tr.domElement.toDataURL();const img=document.querySelector(`.item[data-k="${c.k}"] i`);if(img){const im=new Image();im.src=THUMB[c.k];im.alt='';img.replaceWith(im)}
ts.remove(o);o.traverse(m=>m.geometry&&m.geometry.dispose())}
tr.dispose()}catch(e){}
draw()}

/* ---------- catálogo y botones ---------- */
const GR=['Todas',...new Set(CAT.map(c=>c.g))];let fil='Todas';
const renderCat=()=>{let gname='';$('cat').innerHTML=CAT.filter(c=>fil==='Todas'||c.g===fil).map(c=>{const head=c.g!==gname&&fil==='Todas'?`<div class="grp">${gname=c.g}</div>`:'';
return head+`<button class="item" data-k="${c.k}" aria-label="Sumar ${esc(c.name)}">${THUMB[c.k]?`<img src="${THUMB[c.k]}" alt="">`:'<i></i>'}<span><b>${esc(c.name)}</b><small>${esc(c.d||c.code)}</small><span class="pr">${fmt(c.cost)}</span></span><span class="plus" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span></button>`}).join('')};
$('chips').innerHTML=GR.map(g=>`<button role="tab" class="${g===fil?'on':''}" data-g="${esc(g)}">${esc(g)}</button>`).join('');
$('chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;fil=b.dataset.g;document.querySelectorAll('#chips button').forEach(x=>x.classList.toggle('on',x===b));renderCat()});
renderCat();
$('cat').addEventListener('click',e=>{const b=e.target.closest('.item');if(!b)return;snap();const n=P.length%6;sel=add(b.dataset.k,-3+n*.8,-6+n*.5,0).id;b.classList.remove('flash');void b.offsetWidth;b.classList.add('flash');draw()});
const cur=()=>P.find(p=>p.id===sel);
const rot=d=>{const p=cur();if(!p)return;snap();p.r=(p.r+d+360)%360;draw()};
const del=()=>{if(!cur())return;snap();P=P.filter(p=>p.id!==sel);sel=null;draw()};
$('bRot').onclick=()=>rot(90);$('bRotL').onclick=()=>rot(-15);$('bDel').onclick=del;
$('bDup').onclick=()=>{const p=cur();if(!p)return;snap();sel=add(p.k,p.x+1,p.z+1,p.r).id;draw()};
$('bUndo').onclick=()=>{if(!hist.length)return;P=JSON.parse(hist.pop());sel=null;draw()};
$('bClear').onclick=()=>{snap();P=[];sel=null;draw()};
$('bPreset').onclick=()=>{snap();sel=null;presetData();draw()};
$('cCows').onchange=e=>{showCows=e.target.checked;draw()};
document.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;
if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();$('bUndo').click()}
else if(e.key==='Delete'||e.key==='Backspace'){if(cur()){e.preventDefault();del()}}
else if(e.key==='r'||e.key==='R')rot(90)});
$('bCopy').onclick=()=>{const t=totals();let s='Presupuesto BlueFence – instalación de manejo de hacienda\n\n';
CAT.filter(c=>t.q[c.k]).forEach(c=>s+=`${t.q[c.k]} x ${c.name} (${c.code}) — ${fmt(c.cost)} c/u = ${fmt(t.q[c.k]*c.cost)}\n`);
s+=`\nTOTAL: ${fmt(t.fob)} (FOB, dólares)`;
const ta=$('txt');ta.value=s;ta.style.display='block';
const lab=$('bCopy').querySelector('span');try{navigator.clipboard.writeText(s).then(()=>{lab.textContent='¡Copiado!';setTimeout(()=>lab.textContent='Copiar presupuesto',2000)},()=>ta.select())}catch(e){ta.select()}};

try{const d=JSON.parse(localStorage.getItem('super-fence-plan3d')||localStorage.getItem('bf-plan3d')||'null');if(d&&d.P&&d.P.length){P=d.P.filter(p=>BY[p.k]);nid=Math.max(0,...P.map(p=>p.id))+1}}catch(e){}
if(!P.length)presetData();
try{start3D()}catch(e){console.error(e);$('msg').textContent='No se pudo iniciar el 3D en este navegador.';draw()}
ui();
