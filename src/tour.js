// "El recorrido": una instalación completa en 3D que la cámara recorre a medida que se baja la página.
// Usa los mismos modelos y el mismo armado automático que el armador, así que muestra solo productos reales.
import * as T from 'three';
import { models } from './models.js';
import { layout, TOUR as STAGES } from './wizard.js';
import { BP, bpRenderer, fillOf, edgesOf, lines } from './blueprint.js';

const CFG={cab:'200',corral:'mediano',embudo:'si',manga:'3',tipo:'pasarela',puerta:'si',brete:'completo',aparte:'si',destino:'grande',embarque:'si',lugar:'pasillo'};


export function startTour({canvasBox,section,onStage,onProgress,reduced}){
 const {build,cowMesh}=models(T),V=(x,y,z)=>new T.Vector3(x,y,z);
 /* en plano: sin luces ni sombras, piso azul con grilla, aristas blancas y caras del color del fondo */
 const R=bpRenderer(T);R.setPixelRatio(Math.min(2,devicePixelRatio));
 canvasBox.innerHTML='';canvasBox.appendChild(R.domElement);
 const scene=new T.Scene();scene.background=new T.Color(BP.navy);scene.fog=new T.Fog(BP.navy,60,150);
 const cam=new T.PerspectiveCamera(32,1,.5,400);
 const L=layout(CFG),world=new T.Group();scene.add(world);
 const groups={corral:[],embudo:[],manga:[],brete:[],aparte:[],corrales:[],embarque:[]};
 const fy=L.pieces.find(p=>p.k==='fy'),dr=L.pieces.find(p=>p.k==='draft');
 const which=p=>{const k=p.k;
  if(k==='fy')return'embudo';if(/^(race|racep|vframe|slide)$/.test(k))return'manga';if(k==='crush'||k==='head')return'brete';
  if(k==='draft')return'aparte';if(k==='ramp'||k==='truck')return'embarque';if(k==='blindp')return'corrales';
  return p.x<fy.x-3?'corral':(p.x>dr.x?'corrales':'corral')};
 const ref=new T.Group();scene.add(ref);/* lo que no es de BlueFence (corral de madera, camión, vacas) va más tenue */
 for(const p of [...L.pieces,...L.decor]){const o=build(p.k);o.position.set(p.x,0,p.z);o.rotation.y=-p.r*Math.PI/180;o.userData.k=p.k;
  (/^(wpanel|wgate|truck)$/.test(p.k)?ref:world).add(o);groups[which(p)].push(o)}
 const all=new T.Box3().setFromObject(world).union(new T.Box3().setFromObject(ref)),sz=all.getSize(V(0,0,0)),ctr=all.getCenter(V(0,0,0));
 const herd=new T.Group();[[-1.6,-1.8,.3],[.9,-2.2,-.5],[-1.8,2,1.2],[1.4,1.2,.2],[-.2,-.1,-1.4],[2.2,3.2,.7],[-2.6,.2,2.1]].forEach(([x,z,r])=>{const c=cowMesh();c.position.set(L.herd.x+x,0,L.herd.z+z);c.rotation.y=r;herd.add(c)});ref.add(herd);
 fillOf(T,world);fillOf(T,ref);
 const lw=lines(edgesOf(T,world),{width:1.1}),lr=lines(edgesOf(T,ref),{width:1,opacity:.38});scene.add(lw,lr);
 const grid=new T.GridHelper(Math.ceil(Math.max(sz.x,sz.z)/2+40)*2,Math.ceil(Math.max(sz.x,sz.z)/2+40),BP.grid,BP.grid);grid.position.set(Math.round(ctr.x),-.01,Math.round(ctr.z));scene.add(grid);
 /* cuadros clave de cámara: vista general, una por etapa y vista general de cierre */
 const DIRS=[[-.9,.75,.9],[-.6,.55,1],[.25,.5,1],[.8,.45,.9],[.9,.6,-.5],[.3,.9,1],[-.35,.45,1]];
 const key=(box,dir,k=1.25,min=8)=>{const c=box.getCenter(V(0,0,0)),s=box.getSize(V(0,0,0)),r=Math.max(s.x,s.z,s.y*1.6,min);c.y=Math.min(c.y,1);return{tgt:c,pos:c.clone().add(V(...dir).normalize().multiplyScalar(r*k+4))}};
 const over=key(all,[-.6,.42,.8],1.05);
 const KEYS=[over,...Object.keys(groups).map((g,i)=>{const b=new T.Box3();groups[g].filter(o=>g!=='embarque'||o.userData.k==='ramp').forEach(o=>b.expandByObject(o));if(g==='embarque')b.expandByScalar(2.5);return key(b,DIRS[i])}),key(all,[.55,.38,.85],1.05)];
 const pos=V(0,0,0),tgt=V(0,0,0),curP=KEYS[0].pos.clone(),curT=KEYS[0].tgt.clone();
 const ss=t=>t*t*(3-2*t);
 let visible=false,lastStage=-1;
 function update(){const r=section.getBoundingClientRect(),span=r.height-innerHeight;
  const p=Math.max(0,Math.min(1,-r.top/Math.max(1,span)));onProgress(p);
  const f=p*(KEYS.length-1),i=Math.min(KEYS.length-2,Math.floor(f)),t=reduced?Math.round(f-i):ss(f-i);
  pos.lerpVectors(KEYS[i].pos,KEYS[i+1].pos,t);tgt.lerpVectors(KEYS[i].tgt,KEYS[i+1].tgt,t);
  const st=Math.round(f)-1;const sidx=st>=0&&st<STAGES.length?st:-1;if(sidx!==lastStage){lastStage=sidx;onStage(sidx)}}
 /* el texto ocupa la izquierda (o abajo en celular): corro el encuadre para que la pieza quede del otro lado */
 function resize(){const w=canvasBox.clientWidth,h=canvasBox.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?48:32;
  if(w>760)cam.setViewOffset(w,h,-w*.16,0,w,h);else cam.setViewOffset(w,h,0,h*.14,w,h);cam.updateProjectionMatrix();lw.material.resolution.set(w,h);lr.material.resolution.set(w,h)}
 new ResizeObserver(resize).observe(canvasBox);resize();
 new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible)loop()},{rootMargin:'200px'}).observe(section);
 function loop(){if(!visible)return;update();const k=reduced?1:.12;curP.lerp(pos,k);curT.lerp(tgt,k);/* en pantallas verticales la cámara se aleja para que entre la pieza */
 cam.position.copy(curP);if(cam.aspect<1)cam.position.sub(curT).multiplyScalar(1.55).add(curT);cam.lookAt(curT);R.render(scene,cam);requestAnimationFrame(loop)}
 update();curP.copy(pos);curT.copy(tgt);loop();
}
