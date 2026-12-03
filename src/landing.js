/* landing: barra blanca con los tipos de producto (cada uno abre un panel con sus piezas en 3D a color), portada con el brete
   que se dibuja en plano y pasa a la foto, videos del campo y quiénes somos. */
import { CATS, PRODUCTS, bySlug } from './productos.js';
const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* productos: la barra abre un panel por categoría; cada pieza lleva a su ficha (/producto/<slug>) con fotos y datos del catálogo */
const GROUPS=CATS,items=cat=>PRODUCTS.filter(p=>p.cat===cat),esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const RENDER={},mega=$('mega'),catBtns=[...document.querySelectorAll('.lcats button')];let openCat=null,closeT=0;
const thumbOf=p=>p.photos[0]||RENDER[p.arm]||'';
const card=p=>`<a href="/producto/${p.slug}"><span class="mimg${p.photos[0]?(p.cut?' cut':' ph'):''}" data-k="${p.photos[0]?'':p.arm}">${thumbOf(p)?`<img src="${thumbOf(p)}" alt="" loading="lazy">`:''}</span><b>${esc(p.name)}</b><small>${esc(p.lead)}</small></a>`;
function showCat(cat){clearTimeout(closeT);if(openCat===cat)return;openCat=cat;
 mega.innerHTML=`<div class="mgrid">${items(cat).map(card).join('')}</div><div class="mfoot"><span>Tocá un producto para ver fotos y medidas. El precio te lo damos por teléfono.</span><a href="/armar">Armá tu instalación ›</a></div>`;
 mega.querySelectorAll('a[href="/armar"]').forEach(goArmar);mega.classList.add('open');catBtns.forEach(b=>b.setAttribute('aria-expanded',b.dataset.cat===cat));fillRenders(mega)}
function hideCat(now){clearTimeout(closeT);closeT=setTimeout(()=>{openCat=null;mega.classList.remove('open');catBtns.forEach(b=>b.setAttribute('aria-expanded','false'))},now?0:180)}
catBtns.forEach(b=>{b.addEventListener('mouseenter',()=>showCat(b.dataset.cat));b.addEventListener('mouseleave',()=>hideCat());
 b.addEventListener('click',()=>openCat===b.dataset.cat?hideCat(true):showCat(b.dataset.cat))});
mega.addEventListener('mouseenter',()=>clearTimeout(closeT));mega.addEventListener('mouseleave',()=>hideCat());
addEventListener('keydown',e=>{if(e.key==='Escape'){hideCat(true);if(!menu.hidden)openMenu(false)}});
addEventListener('scroll',()=>{if(openCat&&!mega.matches(':hover'))hideCat(true)},{passive:true});

/* menú del celular */
const menu=$('lmenu'),mb=$('menub');
$('mcats').innerHTML=GROUPS.map(g=>`<details><summary>${g[1]}</summary>${items(g[0]).map(p=>`<a href="/producto/${p.slug}">${esc(p.name)}<small>${esc(p.lead)}</small></a>`).join('')}</details>`).join('');
const openMenu=o=>{menu.hidden=!o;mb.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':'';if(o)$('mclose').focus()};
mb.onclick=()=>openMenu(true);$('mclose').onclick=()=>openMenu(false);
menu.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.getAttribute('href').includes('#'))openMenu(false)});

/* piezas sin foto: se dibujan en 3D a color, con el mismo acero galvanizado del armador (three.js se carga recién cuando hace falta) */
let rendering=null;
function fillRenders(root){const fill=()=>root.querySelectorAll('[data-k]').forEach(d=>{const u=RENDER[d.dataset.k];if(d.dataset.k&&u&&!d.querySelector('img')){const im=new Image();im.src=u;im.alt='';d.append(im)}});
 fill();if(!root.querySelector('[data-k]:not([data-k=""])'))return;if(rendering)return rendering.then(fill);
 rendering=(async()=>{try{
  const [T,{models},{fieldify,envFor}]=await Promise.all([import('three'),import('./models.js'),import('./campo.js')]);
  T.ColorManagement.legacyMode=false;const {build}=models(T),W=640,H=480;
  const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(W,H);R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;
  const S=new T.Scene();S.environment=envFor(T,R);S.add(new T.HemisphereLight(0xdcecff,0x8a9a6a,.8));const l=new T.DirectionalLight(0xfff2dc,1.6);l.position.set(-4,8,6);S.add(l);
  const cam=new T.PerspectiveCamera(30,W/H,.1,100);
  for(const k of PRODUCTS.filter(p=>!p.photos[0]&&p.arm).map(p=>p.arm)){await new Promise(r=>requestAnimationFrame(r));const ob=fieldify(T,build(k));S.add(ob);
   const b=new T.Box3().setFromObject(ob),ctr=b.getCenter(new T.Vector3()),sz=b.getSize(new T.Vector3()).length();
   cam.position.copy(ctr).add(new T.Vector3(-.6,.42,.85).normalize().multiplyScalar(sz*1.2));cam.lookAt(ctr);R.render(S,cam);
   RENDER[k]=R.domElement.toDataURL('image/png');S.remove(ob);document.querySelectorAll('.mega,.pview').forEach(r=>r.querySelectorAll(`[data-k="${k}"]`).forEach(d=>{if(!d.querySelector('img')){const im=new Image();im.src=RENDER[k];im.alt='';d.append(im)}}))}
  R.dispose()}catch(err){console.warn('No se pudieron dibujar las piezas',err)}})();
 return rendering}

/* ficha de producto */
const PSLUG=(location.pathname.match(/^\/producto\/([^/]+)/)||[])[1];
if(PSLUG)productPage(bySlug[decodeURIComponent(PSLUG)]);
function productPage(p){const v=$('pview');document.body.classList.add('is-product');v.hidden=false;
 if(!p){document.title='Producto no encontrado · BlueFence';v.innerHTML=`<div class="pnone"><h1>No encontramos ese producto</h1><p>Elegí uno desde la barra de arriba o armá tu instalación.</p><a href="/armar" class="btn">Armá tu instalación</a></div>`;return}
 const cat=GROUPS.find(g=>g[0]===p.cat)[1];document.title=`${p.name} · BlueFence`;
 const pics=p.photos.length?p.photos:[''];
 const tbl=p.table?`<table class="ptable"><thead><tr>${p.table.head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${p.table.rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'';
 const rel=items(p.cat).filter(x=>x!==p);
 v.innerHTML=`<nav class="crumb" aria-label="Ruta"><a href="/">Inicio</a><span aria-hidden="true">›</span><span>${cat}</span></nav>
 <div class="pmain">
  <div class="pgal">
   <div class="pbig" data-k="${p.photos[0]?'':p.arm||''}">${p.photos[0]?`<img src="${p.photos[0]}" alt="${esc(p.name)}">`:''}</div>
   ${p.photos.length>1?`<div class="pthumbs" role="group" aria-label="Fotos">${p.photos.map((u,i)=>`<button type="button" aria-label="Foto ${i+1}" aria-pressed="${i===0}"><img src="${u}" alt="" loading="lazy"></button>`).join('')}</div>`:''}
  </div>
  <div class="pinfo">
   <small class="pcat">${cat}</small><h1>${esc(p.name)}</h1><p class="plead">${esc(p.lead)}</p>
   ${p.text?`<p class="ptext">${esc(p.text)}</p>`:''}
   ${p.specs?`<dl class="pspecs">${p.specs.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`:''}
   ${tbl}
   ${p.feats?`<h2 class="psub">Características</h2><ul class="plist">${p.feats.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`:''}
   ${p.incl?`<h2 class="psub">Incluye</h2><ul class="plist">${p.incl.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`:''}
   <div class="pcta"><a href="/armar" class="btn">${p.arm?'Sumalo a tu instalación':'Pedí el precio'}</a><p>Dejás tu país y tu WhatsApp y te llamamos con el precio en 48 hs hábiles.</p></div>
  </div>
 </div>
 ${rel.length?`<section class="prel"><h2>Más en ${cat}</h2><div class="mgrid">${rel.map(card).join('')}</div></section>`:''}`;
 v.querySelectorAll('a[href="/armar"]').forEach(goArmar);
 const big=v.querySelector('.pbig'),tb=[...v.querySelectorAll('.pthumbs button')];
 tb.forEach((b,i)=>b.onclick=()=>{big.querySelector('img').src=p.photos[i];tb.forEach((x,j)=>x.setAttribute('aria-pressed',i===j))});
 fillRenders(v);scrollTo(0,0)}

/* portada: el brete se dibuja como plano y después se funde con la foto del mismo brete instalado en el campo */
const frame=$('hframe'),seg=frame.querySelector('.hseg'),segBtns=[...seg.querySelectorAll('button')],thumb=seg.querySelector('i');
let plan=null,auto=0,touched=false,heroSeen=true;
function placeThumb(){const b=segBtns.find(x=>x.dataset.m===frame.dataset.mode);thumb.style.setProperty('--w',b.offsetWidth+'px');thumb.style.setProperty('--x',b.offsetLeft+'px')}
function setMode(m){frame.dataset.mode=m;segBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));placeThumb();
 if(!plan)return;if(m==='plan')plan.play();else setTimeout(()=>{if(frame.dataset.mode==='photo')plan.stop()},1000)}
seg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;touched=true;clearTimeout(auto);setMode(b.dataset.m)});
document.fonts?.ready.then(placeThumb);placeThumb();addEventListener('resize',placeThumb);
if(!PSLUG)(async()=>{try{
 const [T,{models},{heroPlan}]=await Promise.all([import('three'),import('./models.js'),import('./blueprint.js')]);
 plan=heroPlan({box:$('hplan'),T,build:models(T).build,reduced});plan.play();
 /* cuando termina de dibujarse pasa sola a la foto; si el usuario ya tocó el selector, manda él */
 auto=setTimeout(()=>{if(!touched&&heroSeen)setMode('photo')},plan.dur+2600);
 new IntersectionObserver(e=>{heroSeen=e[0].isIntersecting;if(!heroSeen)plan.stop();else if(frame.dataset.mode==='plan')plan.play()}).observe(frame);
}catch(err){console.warn('No se pudo dibujar el plano',err);setMode('photo')}})();

/* videos: corren sin sonido mientras se ven; tocar uno le da sonido (y se lo saca a los demás) */
const reels=[...document.querySelectorAll('.reel')];
const vio=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target.querySelector('video');
 if(e.isIntersecting&&!reduced){v.preload='auto';v.play().catch(()=>{})}else{v.pause();if(!e.isIntersecting){v.muted=true;e.target.classList.remove('sound')}}}),{threshold:.5});
reels.forEach(r=>{vio.observe(r);const v=r.querySelector('video'),b=r.querySelector('.snd');
 r.addEventListener('click',()=>{const on=v.muted;reels.forEach(o=>{o.querySelector('video').muted=true;o.classList.remove('sound');o.querySelector('.snd').setAttribute('aria-label','Activar sonido')});
  if(on){v.muted=false;v.play().catch(()=>{});r.classList.add('sound');b.setAttribute('aria-label','Quitar sonido')}})});

/* aparición suave al bajar */
if(!reduced){const rv=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rv.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
 document.querySelectorAll('.facts .wrap>div,.campo h2,.reels,.nhead,.pillars>div,.nstats,.lead2,.final .wrap').forEach(el=>{el.classList.add('rv');
  const sib=el.matches('.facts .wrap>div,.pillars>div');if(sib)el.style.transitionDelay=[...el.parentNode.children].indexOf(el)*.08+'s';rv.observe(el)})}

/* al ir al armador: el cielo sube desde abajo y empalma con la pantalla de carga del armador */
function goArmar(a){a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();
 const g=document.createElement('div');g.className='bgo';document.body.append(g);requestAnimationFrame(()=>requestAnimationFrame(()=>g.classList.add('on')));
 setTimeout(()=>location.href=a.href,reduced?0:560)})}
document.querySelectorAll('a[href="/armar"]').forEach(goArmar);
addEventListener('pageshow',e=>{if(e.persisted)document.querySelectorAll('.bgo').forEach(g=>g.remove())});

$('lyear').textContent=new Date().getFullYear();
if(location.hash){const t=document.querySelector(location.hash);if(t)requestAnimationFrame(()=>t.scrollIntoView())}
