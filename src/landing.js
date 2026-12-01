
import { CAT } from './catalog.js';
import { TOUR } from './wizard.js';
/* landing: menú de productos tipo mega-menú, sección de productos y fotos 3D de cada pieza */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ORDER=['Brete y cepo','Manga','Corrales','Embarque'];
const GROUPS=ORDER.filter(g=>CAT.some(c=>c.g===g)).concat([...new Set(CAT.map(c=>c.g))].filter(g=>!ORDER.includes(g)));
const IMG={};
const pic=k=>IMG[k]?`<img src="${IMG[k]}" alt="" data-k="${k}">`:`<i class="ph" data-k="${k}"></i>`;

/* barra: categorías + mega-menú */
const nav=document.querySelector('.lnav'),mega=$('mega'),btn=$('lmenuBtn');
$('llinks').innerHTML=GROUPS.map(g=>`<button data-g="${esc(g)}" aria-expanded="false">${esc(g)}</button>`).join('')+'<a href="#como">Cómo funciona</a>';
let openG=null;
function megaHtml(gs){return `<div class="mwrap">${gs.map(g=>`<div class="mcol">${gs.length>1?`<h4>${esc(g)}</h4>`:''}<div class="mitems">${CAT.filter(c=>c.g===g).map(c=>
 `<a href="#p-${c.k}" data-k="${c.k}" class="mitem">${pic(c.k)}<b>${esc(c.name)}</b></a>`).join('')}</div></div>`).join('')}
 <div class="mside"><a href="/armar">Armá tu instalación</a><a href="#productos">Ver todos los productos</a><a href="#como">Cómo funciona</a></div></div>`}
function openMega(g){openG=g;mega.innerHTML=megaHtml(g==='*'?GROUPS:[g]);mega.hidden=false;nav.classList.add('open');
 document.querySelectorAll('#llinks button').forEach(b=>b.setAttribute('aria-expanded',b.dataset.g===g));btn.setAttribute('aria-expanded',g==='*');paint()}
function closeMega(){openG=null;mega.hidden=true;nav.classList.remove('open');
 document.querySelectorAll('#llinks button').forEach(b=>b.setAttribute('aria-expanded','false'));btn.setAttribute('aria-expanded','false')}
const fine=matchMedia('(hover:hover)');
$('llinks').addEventListener('mouseover',e=>{const b=e.target.closest('button[data-g]');if(b&&fine.matches&&openG!==b.dataset.g)openMega(b.dataset.g)});
$('llinks').addEventListener('click',e=>{const b=e.target.closest('button[data-g]');if(!b)return;openG===b.dataset.g?closeMega():openMega(b.dataset.g)});
nav.addEventListener('mouseleave',()=>{if(fine.matches&&openG&&openG!=='*')closeMega()});
btn.onclick=()=>openG==='*'?closeMega():openMega('*');
mega.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;closeMega();if(a.dataset.k)showGroup(CAT.find(c=>c.k===a.dataset.k).g,a.dataset.k)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&openG)closeMega()});
const sticky=$('lsticky');
const tourSec=$('recorrido');
/* el botón fijo se esconde durante el recorrido 3D, que tiene su propio cierre */
const onScroll=()=>{nav.classList.toggle('solid',scrollY>40);const r=tourSec.getBoundingClientRect();sticky.classList.toggle('show',scrollY>innerHeight*.8&&!(r.top<innerHeight*.5&&r.bottom>innerHeight*.5))};
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* sección de productos con pestañas por categoría */
let cur=GROUPS[0];
/* ficha técnica: los datos de catalog.js ("3 × 0,85 m · caño 50×50 mm · …") pasan a filas con nombre */
const LABEL=v=>/caño|marco/i.test(v)?'Estructura':/chapa/i.test(v)?'Chapa':/altura/i.test(v)?'Altura':/^ancho/i.test(v)?'Ancho':/^[\d,]+( × [\d,]+)+ m$|^[\d,]+ m$/.test(v)?'Medidas':/piso|pasarela|salida|puerta|tranquera|desmontable/i.test(v)?'Incluye':'Detalle';
const ficha=c=>`<dl class="ficha">${(c.d||'').split(' · ').map(v=>`<div><dt>${LABEL(v)}</dt><dd>${esc(v)}</dd></div>`).join('')}<div><dt>Código</dt><dd>${esc(c.code)}</dd></div></dl>`;
function renderProds(){
 $('ptabs').innerHTML=GROUPS.map(g=>`<button role="tab" aria-selected="${g===cur}" class="${g===cur?'on':''}" data-g="${esc(g)}">${esc(g)}</button>`).join('');
 const [f,...rest]=CAT.filter(c=>c.g===cur);
 $('pgrid').innerHTML=`<article class="pfeat pcard" id="p-${f.k}"><div class="pimg">${pic(f.k)}</div><div class="pbody"><h3>${esc(f.name)}</h3>${ficha(f)}<a href="/armar" class="lbtn dark">Sumala en el armador</a></div></article>`+
 (rest.length?`<div class="prest">${rest.map(c=>`<article class="pcard" id="p-${c.k}"><div class="pimg">${pic(c.k)}</div><div class="pbody"><h3>${esc(c.name)}</h3>${ficha(c)}</div></article>`).join('')}</div>`:'')}
function showGroup(g,k){cur=g;renderProds();paint();
 const el=k&&$('p-'+k);if(el){el.classList.add('hl');setTimeout(()=>el.classList.remove('hl'),1600)}}
$('ptabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){cur=b.dataset.g;renderProds();paint()}});
renderProds();

/* fotos: se dibujan con los mismos modelos 3D del armador, después de que carga la página */
function paint(){document.querySelectorAll('.landing [data-k]').forEach(el=>{const u=IMG[el.dataset.k];if(!u)return;
 if(el.tagName==='I'){const im=new Image();im.src=u;im.alt='';im.dataset.k=el.dataset.k;el.replaceWith(im)}})}
async function makeImages(){try{
 const [T,{models}]=await Promise.all([import('three'),import('./models.js')]);T.ColorManagement.legacyMode=false;const {build}=models(T);
 /* luz de estudio: luz principal con sombra en el piso, relleno suave y contraluz */
 const W=1080,H=810,r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(W,H);r.setPixelRatio(1);
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1;
 const sc=new T.Scene();sc.add(new T.HemisphereLight(0xe8eef4,0x5a5a5a,1.2));
 const l=new T.DirectionalLight(0xffffff,2.2);l.position.set(-4,9,6);l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-8,right:8,top:8,bottom:-8,far:40});l.shadow.radius=6;sc.add(l);
 const rim=new T.DirectionalLight(0xdfeaf5,1.1);rim.position.set(5,4,-6);sc.add(rim);
 const floor=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.16}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;sc.add(floor);
 const cam=new T.PerspectiveCamera(28,W/H,.1,100);
 for(const c of CAT){const o=build(c.k);o.traverse(m=>{if(m.isMesh)m.castShadow=true});sc.add(o);const b=new T.Box3().setFromObject(o),ctr=b.getCenter(new T.Vector3()),sz=b.getSize(new T.Vector3()).length();
  cam.position.copy(ctr).add(new T.Vector3(-.55,.45,.85).normalize().multiplyScalar(sz*1.55));cam.lookAt(ctr);l.target=o;r.render(sc,cam);
  IMG[c.k]=r.domElement.toDataURL('image/png');sc.remove(o);o.traverse(m=>m.geometry&&m.geometry.dispose());paint()}
 r.dispose()}catch(e){console.warn('No se pudieron dibujar las piezas en 3D',e)}}
(window.requestIdleCallback||setTimeout)(makeImages);

/* recorrido 3D: la lista de etapas está siempre (sirve sin 3D y para lectores de pantalla); el 3D se carga al acercarse */
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
$('tstages').innerHTML=TOUR.map((s,i)=>`<li data-i="${i}"><b>${esc(s.t)}</b><p>${esc(s.d)}</p><small>${esc(s.s)}</small></li>`).join('')+
 '<li data-i="end" class="tend"><b>Armá la tuya</b><p>Elegí cada parte y pedí la cotización.</p><a href="/armar" class="lbtn primary">Armá tu instalación</a></li>';
const sec=$('recorrido'),items=[...document.querySelectorAll('#tstages li')];
const setStage=i=>{const n=i<0?null:i;items.forEach((li,j)=>li.classList.toggle('on',n===null?false:(j===n)));sec.classList.toggle('intro',i===-1&&!sec.classList.contains('done'))};
new IntersectionObserver(async(e,ob)=>{if(!e[0].isIntersecting)return;ob.disconnect();
 try{const {startTour}=await import('./tour.js');
  startTour({canvasBox:$('tcanvas'),section:sec,reduced,
   onProgress:p=>{$('tprog').style.width=(p*100)+'%';sec.classList.toggle('done',p>.94);if(p>.94)items.forEach(li=>li.classList.toggle('on',li.dataset.i==='end'))},
   onStage:i=>{if(!sec.classList.contains('done'))setStage(i)}})}
 catch(err){console.warn('No se pudo cargar el recorrido 3D',err);sec.classList.add('no3d')}},{rootMargin:'900px'}).observe(sec);
setStage(-1);

$('lyear').textContent=new Date().getFullYear();
/* los estilos llegan con el JS: si se entró con #seccion, volver a bajar cuando ya está todo armado */
if(location.hash){const t=document.querySelector(location.hash);if(t)requestAnimationFrame(()=>t.scrollIntoView())}
