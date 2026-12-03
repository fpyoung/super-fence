
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CAT } from './catalog.js';
import { HIST } from './history.js';
import { PEND } from './pending.js';
import { models } from './models.js';
import { STEPS, rec, layout, chosen, shown } from './wizard.js';
import { fieldScene, fieldify, envFor, PHOTO } from './campo.js';

const BY=Object.fromEntries(CAT.map(c=>[c.k,c]));
const $=id=>document.getElementById(id);
const fmt=n=>'US$ '+Math.round(n).toLocaleString('es-AR');
let P=[],sel=null,hist=[],nid=1,showCows=true;
// Modo admin: entrando a /admin se ven precios, presupuesto, historial de pedidos y piezas a revisar.
// Sin /admin es la vista cliente: arma la instalación y pide cotización.
const ADMIN=/\/admin\/?$/.test(location.pathname);
const INTERNAL=ADMIN;
document.body.classList.toggle('admin',ADMIN);
/* vista cliente: campo de día a color (campo.js); el admin sigue con el 3D de atardecer. La clase bp da el estilo de la interfaz del cliente */
const BPM=!ADMIN,FIELD=!ADMIN;document.body.classList.toggle('bp',BPM);
document.title=ADMIN?'Admin · Armador BlueFence':'Armá tu instalación · BlueFence';
const THUMB={};
// Vista cliente: se arma con el asistente paso a paso. "manual" = ajuste fino (mover piezas a mano).
let cfg={},step=0,maxStep=0,manual=false,herdAt={x:-16.05,z:.35},DECOR=[];
const LOCK=()=>!ADMIN&&!manual;
let frame=()=>{},onThumbs=()=>{},setInteract=()=>{};
/* en el celular el 3D queda quieto mientras se arma (así el dedo desplaza la página); se puede girar recién en el resumen o en el ajuste fino */
const PHONE=matchMedia('(max-width:760px)');
const view3DLocked=()=>!ADMIN&&!manual&&PHONE.matches&&step<STEPS.length-1;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- presupuesto (funciona aunque falle el 3D) ---------- */
function totals(){
const q={};P.forEach(p=>q[p.k]=(q[p.k]||0)+1);
let fob=0,kg=0,cbm=0,rows='';
CAT.filter(c=>q[c.k]).forEach(c=>{const n=q[c.k];fob+=n*c.cost;kg+=n*c.kg;cbm+=n*c.cbm;
rows+=ADMIN?`<div class="row"><div><b>${c.name}</b><small>${c.code} · ${fmt(c.cost)} c/u</small></div><span class="q">${n}</span><span class="s">${fmt(n*c.cost)}</span></div>`
:`<div class="row"><div><b>${c.name}</b></div><span class="q">${n}</span></div>`});
/* vacío: en el armado paso a paso no hay catálogo a la vista, así que la indicación cambia */
$('bom').innerHTML=rows||(ADMIN||manual?'<p class="none">Todavía no hay piezas.<br>Sumalas desde el catálogo.</p>':'<p class="none">Todavía no hay piezas.<br>Elegí las partes en los pasos del armado.</p>');
const np=P.length?`${P.length} pieza${P.length===1?'':'s'}`:'Sin piezas todavía';
$('tFob').closest('.total').classList.toggle('empty',!P.length);
if(ADMIN){$('tFob').textContent=fmt(fob);$('tCount').textContent=np+' · precios FOB en dólares'}
else{$('tFob').textContent=np;$('tCount').textContent=P.length?(metros()||'Te llamamos con el precio en 48 hs hábiles.'):'Cuando sumes partes, te llamamos con el precio.'}
const bq=$('bQuote');if(bq)bq.disabled=!P.length;
return{q,fob,kg,cbm}}
/* metros de manga y de corral (paneles y tranqueras), para el resumen sin precios */
const LEN={panel:3,blindp:3,horse:3,manway:3,gate3:3,gate4:4};
function metros(){const race=P.filter(p=>p.k==='race'||p.k==='racep').length,cor=P.reduce((s,p)=>s+(LEN[p.k]||0),0);
 const f=n=>String(+n.toFixed(1)).replace('.',',');const out=[];if(race)out.push(`manga de ${f(race/2*3)} m`);if(cor)out.push(`${f(cor)} m de corral`);return out.join(' · ')}
function save(){try{if(ADMIN)localStorage.setItem('super-fence-plan3d',JSON.stringify({P}));else localStorage.setItem('bf-armado',JSON.stringify({cfg,step,maxStep,manual,P:manual?P:null}))}catch(e){}}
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
let h=`${THUMB[k]?`<img src="${THUMB[k]}" alt="">`:'<i></i>'}<div><h3>${esc(c.name)}${ADMIN?`<span class="code">${esc(c.code)}</span>`:''}</h3><p>${esc(c.d||'')}</p>${ADMIN?`<div class="price">${fmt(c.cost)} <small>c/u FOB · ${n} en esta instalación</small></div>`:`<div class="price"><small>${n} en esta instalación</small></div>`}</div>`;
if(INTERNAL){const H=HIST[k]||[],np=new Set(H.filter(r=>r.t==='pedido').map(r=>r.doc.split(' ·')[0])).size,nq=H.filter(r=>r.t==='cotizacion').length;
h+=`<div class="ht"><h4>Historial de pedidos · ${np?`pedida en ${np} pedido${np>1?'s':''}`:'nunca pedida'}${nq?` · ${nq} cotizaci${nq>1?'ones':'ón'}`:''}</h4>`+
(H.length?`<table><thead><tr><th>Documento</th><th>Fecha</th><th class="n">Cant.</th><th class="n">Precio FOB</th></tr></thead><tbody>${H.map(r=>`<tr><td><span class="tag ${r.t}">${TN[r.t]}</span> <b>${r.doc}</b><br><small>${r.ref}${r.prov!=='—'?' · '+r.prov:''}${r.nota?' · '+r.nota:''}</small></td><td>${r.f}</td><td class="n">${r.q??r.qn}</td><td class="n">${r.p!=null?'US$ '+r.p.toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2}):'—'}</td></tr>`).join('')}</tbody></table>`:'<p class="muted">No aparece en los pedidos cargados.</p>')+'</div>'}
el.innerHTML=h}

/* piezas de los pedidos que todavía no están en el armador */
if(!INTERNAL){$('pend').remove();$('bCopy').remove();$('txt').remove();
$('foot').textContent='Las imágenes son ilustrativas. El precio, con el envío a tu país, te lo damos por teléfono.'}
else{$('tLabel').textContent='Presupuesto (admin)';$('bQuote').remove()}
if(INTERNAL){$('foot').textContent='Costos: últimas cotizaciones FOB Tianjin de Anping Aobiao / Fansi (jul–nov 2026). Modo interno.';
const n=PEND.reduce((s,g)=>s+g.items.length,0),nq=PEND.reduce((s,g)=>s+g.items.filter(i=>i.q).length,0);
$('pend').innerHTML=`<summary>Piezas a revisar <span>${n} piezas de los pedidos no están en el armador · ${nq} con dudas</span></summary>`+
PEND.map(g=>`<h4>${g.g}</h4><ul>${g.items.map(i=>`<li><b>${i.name}</b> <code>${i.code}</code><br><small>${i.d}</small>${i.q?`<div class="q">❓ ${i.q}</div>`:''}</li>`).join('')}</ul>`).join('')}

/* ---------- 3D ---------- */
/* pasto con un hueco donde va la tierra: si los dos pisos se superponen, la placa de video no sabe cuál
   va adelante y parpadean (z-fighting). La forma se dibuja en XY y se acuesta, por eso el hueco usa -z. */
const fieldWithHole=(T,R,cx,cz,hw,hd)=>{const s=new T.Shape();s.moveTo(-R,-R);s.lineTo(R,-R);s.lineTo(R,R);s.lineTo(-R,R);s.lineTo(-R,-R);
 const h=new T.Path();h.moveTo(cx-hw,-cz-hd);h.lineTo(cx-hw,-cz+hd);h.lineTo(cx+hw,-cz+hd);h.lineTo(cx+hw,-cz-hd);h.lineTo(cx-hw,-cz-hd);s.holes.push(h);return new T.ShapeGeometry(s)};

function start3D(){
const T=THREE,fig=$('fig');
/* los colores de los modelos están en sRGB: sin esto se ven lavados con la salida sRGB */
T.ColorManagement.legacyMode=false;
const V=(x,y,z)=>new T.Vector3(x,y,z);const {build,cowMesh}=models(T);

/* escena */
const R3=new T.WebGLRenderer({antialias:true,alpha:true});R3.setPixelRatio(Math.min(2,devicePixelRatio));
R3.shadowMap.enabled=true;R3.shadowMap.type=T.PCFSoftShadowMap;
/* misma luz de atardecer que el recorrido de la landing; el cielo es la foto de fondo (cielo-armador.jpg) */
R3.outputEncoding=T.sRGBEncoding;R3.toneMapping=T.ACESFilmicToneMapping;R3.toneMappingExposure=1;
fig.prepend(R3.domElement);$('msg').remove();
const scene=new T.Scene();scene.fog=new T.Fog(0x0d0b09,75,170);if(FIELD)fieldScene(T,scene,R3);
/* campo: el gris de las piezas pasa a galvanizado con reflejos */
const bpify=o=>FIELD?fieldify(T,o):o;
const cam=new T.PerspectiveCamera(38,1,.5,400);
const ctl=new OrbitControls(cam,R3.domElement);
setInteract=()=>{const off=view3DLocked();ctl.enabled=!off;R3.domElement.style.pointerEvents=off?'none':'';$('fig').classList.toggle('still',off)};PHONE.addEventListener('change',()=>setInteract());ctl.maxPolarAngle=Math.PI*.495;ctl.minDistance=4;ctl.maxDistance=90;ctl.enableDamping=true;
if(!FIELD)scene.add(new T.HemisphereLight(0xa9bcd2,0x4a4232,1.1));
const sun=new T.DirectionalLight(0xffc28c,2.4);sun.position.set(-30,13,-16);
const fill=new T.DirectionalLight(0x9fc3e6,.7);fill.position.set(20,10,25);scene.add(fill);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-34,right:34,top:26,bottom:-26,far:110});sun.shadow.bias=-.0004;if(!FIELD)scene.add(sun);else scene.remove(fill);
const ground=new T.Mesh(new T.PlaneGeometry(70,50),new T.MeshStandardMaterial({color:0x5e5038,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const grass=new T.Mesh(fieldWithHole(T,400,0,0,35,25),new T.MeshStandardMaterial({color:0x3f4a2a,roughness:1}));grass.rotation.x=-Math.PI/2;grass.receiveShadow=true;scene.add(grass);
const grid=new T.GridHelper(48,48,0x8c7f5e,0x958866);grid.position.y=.01;grid.material.transparent=true;grid.material.opacity=.35;grid.visible=false;scene.add(grid);
if(FIELD){ground.visible=grass.visible=false;grid.material.color.set(0xffffff);grid.material.opacity=.5}
const world=new T.Group();scene.add(world);const deco=new T.Group();scene.add(deco);const herd=new T.Group();scene.add(herd);
[[-18,-2,.3],[-15.5,-2.5,-.5],[-18.2,2,1.2],[-14.6,1.2,.2],[-16.4,-.2,-1.4],[-13.6,3.6,.7]].forEach(([x,z,r])=>{const c=cowMesh();c.position.set(x,0,z);c.rotation.y=r;herd.add(c);bpify(c)});
const selBox=new T.BoxHelper(undefined,FIELD?0x176aa8:0x39a2da);selBox.visible=false;selBox.material.depthTest=false;selBox.renderOrder=9;scene.add(selBox);
const objs=new Map();
function views(v){grid.visible=v==='top';const sc=$('scale');if(sc)sc.hidden=v!=='top';if(v==='top'){cam.position.set(0,52,.01)}else if(v==='low'){cam.position.set(1,2.4,7.5)}else cam.position.set(-20,24,30);ctl.target.set(v==='low'?5:0,v==='low'?1:0,0);ctl.update()}
views('3d');
let goPos=null,goTgt=null;ctl.addEventListener('start',()=>{goPos=null});
frame=(now)=>{const b=new T.Box3().setFromObject(world).union(new T.Box3().setFromObject(deco));/* sin piezas: cámara baja mirando la hacienda contra el horizonte */
if(b.isEmpty()){goTgt=V(herdAt.x,1.8,herdAt.z);goPos=goTgt.clone().add(V(-8,.6,12))}else{
const c=b.getCenter(V(0,0,0)),sz=b.getSize(V(0,0,0)),r=Math.max(sz.x,sz.z,6);c.y=0;
goTgt=c;goPos=c.clone().add(V(-.5,.62,.75).normalize().multiplyScalar(r*1.3+6))}
/* al abrir la página la cámara arranca en su lugar, sin viaje */
if(now){cam.position.copy(goPos);ctl.target.copy(goTgt);ctl.update();goPos=null}};
draw=()=>{for(const o of objs.values()){world.remove(o);o.traverse(m=>m.geometry&&m.geometry.dispose())}objs.clear();
for(const p of P){const o=build(p.k);o.position.set(p.x,0,p.z);o.rotation.y=-p.r*Math.PI/180;o.userData.pid=p.id;world.add(o);bpify(o);objs.set(p.id,o)}
deco.children.slice().forEach(o=>{deco.remove(o);o.traverse(m=>m.geometry&&m.geometry.dispose())});
for(const p of DECOR){const o=build(p.k);o.position.set(p.x,0,p.z);o.rotation.y=-p.r*Math.PI/180;deco.add(o);bpify(o)}
herd.visible=showCows;herd.position.set(herdAt.x+16.05,0,herdAt.z-.35);hl();ui();totals();save()};
function hl(){const o=objs.get(sel);if(o){selBox.setFromObject(o);selBox.visible=true}else selBox.visible=false}
function resize(){const w=fig.clientWidth,h=fig.clientHeight;R3.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
const ro=new ResizeObserver(resize);ro.observe(fig);resize();
(function loop(){if(goPos){cam.position.lerp(goPos,.1);ctl.target.lerp(goTgt,.1);if(cam.position.distanceTo(goPos)<.05)goPos=null}ctl.update();R3.render(scene,cam);requestAnimationFrame(loop)})();

/* arrastrar piezas sobre el suelo */
const ray=new T.Raycaster(),ndc=new T.Vector2(),plane=new T.Plane(V(0,1,0),0),hit=new T.Vector3();
const setNdc=e=>{const r=R3.domElement.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,cam)};
let drag=null,down=null;
fig.addEventListener('pointerdown',e=>{if(e.target!==R3.domElement||LOCK())return;down={x:e.clientX,y:e.clientY};setNdc(e);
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

/* miniaturas del catálogo: para el cliente, foto real del catálogo si la pieza está fotografiada; si no, la pieza en 3D a color */
if(FIELD){Object.assign(THUMB,PHOTO);for(const k in PHOTO){const img=document.querySelector(`.item[data-k="${k}"] i`);if(img){const im=new Image();im.src=PHOTO[k];im.alt='';img.replaceWith(im)}}}
try{const tr=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});tr.setSize(252,174);
const ts=new T.Scene();if(FIELD){tr.outputEncoding=T.sRGBEncoding;tr.toneMapping=T.ACESFilmicToneMapping;ts.environment=envFor(T,tr)}ts.add(new T.HemisphereLight(0xffffff,0x8a7350,.9));const tl=new T.DirectionalLight(0xffffff,.8);tl.position.set(-3,6,5);ts.add(tl);
const tc=new T.PerspectiveCamera(30,252/174,.1,100);
for(const c of CAT){if(THUMB[c.k])continue;const o=bpify(build(c.k));ts.add(o);const b=new T.Box3().setFromObject(o),ctr=b.getCenter(V(0,0,0)),sz=b.getSize(V(0,0,0)).length();
tc.position.copy(ctr).add(V(-.55,.45,.85).normalize().multiplyScalar(sz*1.25));tc.lookAt(ctr);tr.render(ts,tc);
THUMB[c.k]=tr.domElement.toDataURL();const img=document.querySelector(`.item[data-k="${c.k}"] i`);if(img){const im=new Image();im.src=THUMB[c.k];im.alt='';img.replaceWith(im)}
ts.remove(o);o.traverse(m=>m.geometry&&m.geometry.dispose())}
tr.dispose()}catch(e){}
draw();onThumbs();setInteract();frame(true)}

/* ---------- catálogo y botones ---------- */
const GR=['Todas',...new Set(CAT.map(c=>c.g))];let fil='Todas';
const renderCat=()=>{let gname='';$('cat').innerHTML=CAT.filter(c=>fil==='Todas'||c.g===fil).map(c=>{const head=c.g!==gname&&fil==='Todas'?`<div class="grp">${gname=c.g}</div>`:'';
return head+`<button class="item" data-k="${c.k}" aria-label="Sumar ${esc(c.name)}">${THUMB[c.k]?`<img src="${THUMB[c.k]}" alt="">`:'<i></i>'}<span><b>${esc(c.name)}</b><small>${esc(c.d||c.code)}</small>${ADMIN?`<span class="pr">${fmt(c.cost)}</span>`:''}</span><span class="plus" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span></button>`}).join('')};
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
if(ADMIN)$('bPreset').onclick=()=>{snap();sel=null;presetData();draw()};
$('cCows').onchange=e=>{showCows=e.target.checked;draw()};
document.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;
if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();$('bUndo').click()}
else if(e.key==='Delete'||e.key==='Backspace'){if(cur()){e.preventDefault();del()}}
else if(e.key==='r'||e.key==='R')rot(90)
/* con una pieza elegida, las flechas la mueven 0,5 m (con Shift, 0,1 m) */
else if(/^Arrow/.test(e.key)&&cur()&&!LOCK()){e.preventDefault();const p=cur(),d=e.shiftKey?.1:.5;snap();
 if(e.key==='ArrowLeft')p.x-=d;else if(e.key==='ArrowRight')p.x+=d;else if(e.key==='ArrowUp')p.z-=d;else p.z+=d;p.x=+p.x.toFixed(2);p.z=+p.z.toFixed(2);draw()}});
if(ADMIN)$('bCopy').onclick=()=>{const t=totals();let s='Presupuesto BlueFence – instalación de manejo de hacienda\n\n';
CAT.filter(c=>t.q[c.k]).forEach(c=>s+=`${t.q[c.k]} x ${c.name} (${c.code}) — ${fmt(c.cost)} c/u = ${fmt(t.q[c.k]*c.cost)}\n`);
s+=`\nTOTAL: ${fmt(t.fob)} (FOB, dólares)`;
const ta=$('txt');ta.value=s;ta.style.display='block';
const lab=$('bCopy').querySelector('span');try{navigator.clipboard.writeText(s).then(()=>{lab.textContent='¡Copiado!';setTimeout(()=>lab.textContent='Copiar presupuesto',2000)},()=>ta.select())}catch(e){ta.select()}};

/* ---------- pedido de cotización (vista cliente) ---------- */
const PAISES=[['Argentina','54'],['Uruguay','598'],['Paraguay','595'],['Brasil','55'],['Bolivia','591'],['Chile','56'],['Perú','51'],['Colombia','57'],['Ecuador','593'],['Venezuela','58'],['México','52'],['Guatemala','502'],['Honduras','504'],['El Salvador','503'],['Nicaragua','505'],['Costa Rica','506'],['Panamá','507'],['República Dominicana','1'],['Estados Unidos','1'],['España','34'],['Otro país','']];
if(!ADMIN){const dlg=$('quote'),form=$('qForm'),pais=$('qPais'),pref=$('qPref');
pais.innerHTML='<option value="">Elegí tu país</option>'+PAISES.map(([n,c])=>`<option value="${esc(n)}" data-c="${c}">${esc(n)}</option>`).join('');
pais.onchange=()=>{const c=pais.selectedOptions[0]?.dataset.c;pref.value=c?'+'+c:''};
pais.value='Argentina';pais.onchange();
const close=()=>dlg.close();
$('bQuote').onclick=()=>{const t=totals();
$('qSum').innerHTML=`<b>Tu instalación · ${P.length} pieza${P.length===1?'':'s'}${metros()?' · '+metros():''}</b><ul>${CAT.filter(c=>t.q[c.k]).map(c=>`<li><span>${t.q[c.k]}×</span> ${esc(c.name)}</li>`).join('')}</ul>`;
$('qStep').hidden=false;$('qDone').hidden=true;$('qErr').hidden=true;dlg.showModal()};
$('qClose').onclick=close;$('qOk').onclick=close;
dlg.addEventListener('click',e=>{if(e.target===dlg)close()});
form.onsubmit=e=>{e.preventDefault();form.classList.add('tried');
if(!form.checkValidity()){$('qErr').hidden=false;form.querySelector(':invalid')?.focus();return}
const d=Object.fromEntries(new FormData(form));const t=totals();
d.campo={cabezas:cfg.cab,produccion:cfg.prod,modo:cfg.modo};d.eleccion=Object.fromEntries(STEPS.slice(1,-1).map(s=>[s.short,chosen(s,cfg)]));d.piezas=CAT.filter(c=>t.q[c.k]).map(c=>({codigo:c.code,nombre:c.name,cantidad:t.q[c.k]}));
// TODO: enviar el pedido por mail a BlueFence. Por ahora solo se muestra "en proceso".
console.info('Pedido de cotización BlueFence (todavía no se envía):',d);
$('qName').textContent=d.nombre;$('qStep').hidden=true;$('qDone').hidden=false;form.reset();form.classList.remove('tried');pais.value='Argentina';pais.onchange()}}

/* ---------- asistente paso a paso (vista cliente) ---------- */
function rebuild(){const L=layout(cfg);P=[];nid=1;L.pieces.forEach(p=>add(p.k,p.x,p.z,p.r));herdAt=L.herd;DECOR=L.decor;sel=null;hist=[];draw();frame()}
const complete=s=>shown(s,cfg).every(g=>cfg[g.key]!==undefined);
const ICON='<i class="none"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></i>';
function setMode(){setTimeout(()=>setInteract());$('wiz').hidden=manual;$('catBox').hidden=!manual;$('steps').hidden=true;
document.querySelector('.sum').hidden=!manual;
document.body.classList.toggle('locked',LOCK());document.body.classList.toggle('manual',manual);if(LOCK()){sel=null;ui()}}
let listOpen=false;
/* barra de progreso: un tramo por paso; los ya recorridos se pueden tocar para volver */
function progHtml(){return `<ol class="psteps" aria-label="Pasos">${STEPS.map((t,i)=>`<li><button data-go="${i}" class="${i===step?'on':i<=maxStep?'ok':''}" ${i>maxStep?'disabled':''} ${i===step?'aria-current="step"':''} aria-label="Paso ${i+1}: ${t.short}" title="${t.short}"></button></li>`).join('')}</ol>`}
/* pie del panel: cuántas piezas lleva la instalación y la lista desplegable */
function footHtml(){totals();const n=P.length;if(!n)return '';
return `<div class="wsum"><button class="wsumb" data-act="list" aria-expanded="${listOpen}"><b>${n} pieza${n===1?'':'s'}${metros()?`<small>${metros()}</small>`:''}</b><span>${listOpen?'Ocultar lista':'Ver lista'}</span></button>${listOpen?`<div class="wlist">${$('bom').innerHTML}</div>`:''}</div>`}
function renderWiz(){const s=STEPS[step],R=rec(cfg),el=$('wiz');setInteract();
$('fig').classList.toggle('intro',step===0&&!P.length&&!manual);
const head=`<div class="whead"><div class="wtop"><small>Paso ${step+1} de ${STEPS.length}</small><button class="link wreset" data-act="reset">Empezar de nuevo</button></div>${progHtml()}<h2>${s.t}</h2><p>${s.d}</p></div>`;
if(s.id==='fin'){el.innerHTML=head+`<div class="wbody"><ul class="review">${STEPS.slice(1,-1).map((t,i)=>`<li><span>${t.t}</span><b>${esc(chosen(t,cfg)||'Sin elegir')}</b><button class="link" data-go="${i+1}">Cambiar</button></li>`).join('')}</ul></div>
<div class="wfoot">${footHtml()}<div class="wnav col"><button class="btn cta" data-act="quote"><span>Quiero que me llamen</span></button>
<button class="btn ghost" data-act="manual"><span>Ajuste fino: mover piezas a mano</span></button></div></div>`;return}
el.innerHTML=head+`<div class="wbody">${shown(s,cfg).map(g=>`<fieldset class="grp2"><legend${g.label?'':' class="sr"'}>${g.label||s.t}</legend><div class="opts ${g.img?'pics':'chips2'}">${g.opts.map(o=>{const on=cfg[g.key]===o.v,rc=R[g.key]===o.v;
return `<button class="opt${on?' on':''}" data-key="${g.key}" data-v="${o.v}" aria-pressed="${on}">${g.img?(o.img&&THUMB[o.img]?`<img src="${THUMB[o.img]}" alt="">`:ICON):''}<span class="ot"><b>${esc(o.name)}</b>${o.d?`<small>${esc(o.d)}</small>`:''}${rc?'<em>Recomendado</em>':''}</span></button>`}).join('')}</div></fieldset>`).join('')}</div>
<div class="wfoot">${footHtml()}${complete(s)?'':`<p class="whint" id="whint">Para seguir, elegí ${miss(s)}.</p>`}
<div class="wnav">${step?'<button class="btn ghost" data-act="back">Atrás</button>':''}<button class="btn cta" data-act="next" ${complete(s)?'':'disabled aria-describedby="whint"'}>${step===STEPS.length-2?'Ver resumen':'Siguiente'}</button></div></div>`}
/* lo que falta elegir en el paso, para explicar por qué "Siguiente" está desactivado */
function miss(s){const m=shown(s,cfg).filter(g=>cfg[g.key]===undefined).map(g=>g.need);return m.length>1?m.slice(0,-1).join(', ')+' y '+m[m.length-1]:m[0]}
function go(i){if(manual){if(!confirm('Si volvés al armado paso a paso se pierden los cambios que hiciste a mano. ¿Seguir?'))return;manual=false;setMode();rebuild()}
step=i;maxStep=Math.max(maxStep,i);renderWiz();save();const b=$('wiz').querySelector('.wbody');if(b)b.scrollTop=0}
function resetAll(){if(P.length&&!confirm('¿Borrar lo que armaste y empezar de nuevo?'))return;cfg={};step=0;maxStep=0;manual=false;listOpen=false;setMode();rebuild();renderWiz()}
function initWizard(){
try{const d=JSON.parse(localStorage.getItem('bf-armado')||'null');if(d&&d.cfg){cfg=d.cfg;step=d.step|0;maxStep=d.maxStep|0;manual=!!d.manual}
if(manual&&d.P){P=d.P.filter(p=>BY[p.k]);nid=Math.max(0,...P.map(p=>p.id))+1}else manual=false}catch(e){}
{const L=layout(cfg);if(!manual)L.pieces.forEach(p=>add(p.k,p.x,p.z,p.r));herdAt=L.herd;DECOR=L.decor}
setMode();renderWiz();onThumbs=renderWiz;
$('wiz').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
if(b.dataset.key){const s=STEPS[step],g=s.groups.find(g=>g.key===b.dataset.key);cfg[g.key]=b.dataset.v;
if(g.then)for(const k in g.then)if(cfg[k]===undefined)cfg[k]=g.then[k];
rebuild();renderWiz();return}
if(b.dataset.go)return go(+b.dataset.go);
const a=b.dataset.act;if(a==='next')go(step+1);else if(a==='back')go(step-1);
else if(a==='quote')$('bQuote').click();
else if(a==='reset')resetAll();
else if(a==='list'){listOpen=!listOpen;renderWiz()}
else if(a==='manual'){manual=true;setMode();save()}});
$('bPreset').onclick=resetAll;
$('wizBack')?.remove();
const back=document.createElement('button');back.className='btn ghost wback';back.id='wizBack';back.innerHTML='<span>← Volver al paso a paso</span>';
back.onclick=()=>go(STEPS.length-1);$('catBox').prepend(back)}

if(ADMIN){try{const d=JSON.parse(localStorage.getItem('super-fence-plan3d')||localStorage.getItem('bf-plan3d')||'null');if(d&&d.P&&d.P.length){P=d.P.filter(p=>BY[p.k]);nid=Math.max(0,...P.map(p=>p.id))+1}}catch(e){}
if(!P.length)presetData()}
else initWizard();
try{start3D()}catch(e){console.error(e);$('msg').textContent='No se pudo iniciar el 3D en este navegador.';draw()}
/* pantalla de carga: se va cuando el 3D ya pintó y el panel terminó de dibujarse */
{const bl=$('bload');if(bl){const wait=Math.max(0,(matchMedia('(prefers-reduced-motion: reduce)').matches?0:1500)-performance.now());
 requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{bl.classList.add('out');setTimeout(()=>bl.remove(),700)},wait)))}}
ui();
