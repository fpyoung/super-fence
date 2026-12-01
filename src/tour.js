// "El recorrido": una instalación completa en 3D que la cámara recorre a medida que se baja la página.
// Usa los mismos modelos y el mismo armado automático que el armador, así que muestra solo productos reales.
import * as T from 'three';
import { models } from './models.js';
import { layout, TOUR as STAGES } from './wizard.js';

const CFG={cab:'200',corral:'mediano',embudo:'si',manga:'3',tipo:'pasarela',puerta:'si',brete:'completo',aparte:'si',destino:'grande',embarque:'si',lugar:'pasillo'};


/* pasto con un hueco donde va la tierra: si los dos pisos se superponen, la placa de video no sabe cuál
   va adelante y parpadean (z-fighting). La forma se dibuja en XY y se acuesta, por eso el hueco usa -z. */
const fieldWithHole=(T,R,cx,cz,hw,hd)=>{const s=new T.Shape();s.moveTo(-R,-R);s.lineTo(R,-R);s.lineTo(R,R);s.lineTo(-R,R);s.lineTo(-R,-R);
 const h=new T.Path();h.moveTo(cx-hw,-cz-hd);h.lineTo(cx-hw,-cz+hd);h.lineTo(cx+hw,-cz+hd);h.lineTo(cx+hw,-cz-hd);h.lineTo(cx-hw,-cz-hd);s.holes.push(h);return new T.ShapeGeometry(s)};
export function startTour({canvasBox,section,onStage,onProgress,reduced}){
 T.ColorManagement.legacyMode=false;
 const {build,cowMesh}=models(T),V=(x,y,z)=>new T.Vector3(x,y,z);
 const R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(2,devicePixelRatio));
 R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
 canvasBox.innerHTML='';canvasBox.appendChild(R.domElement);
 const scene=new T.Scene();scene.fog=new T.Fog(0x6b6258,55,140);
 const cam=new T.PerspectiveCamera(32,1,.5,400);
 /* luz de atardecer: sol bajo y cálido desde atrás a la izquierda, cielo frío */
 scene.add(new T.HemisphereLight(0xa9bcd2,0x4a4232,1.1));
 const sun=new T.DirectionalLight(0xffc28c,2.4);sun.position.set(-34,11,-20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-35,right:35,top:25,bottom:-25,far:120});sun.shadow.bias=-.0005;scene.add(sun);
 const fill=new T.DirectionalLight(0x9fc3e6,.7);fill.position.set(20,10,25);scene.add(fill);
 const ground=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshStandardMaterial({color:0x3f4a2a,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
 const L=layout(CFG),world=new T.Group();scene.add(world);
 const groups={corral:[],embudo:[],manga:[],brete:[],aparte:[],corrales:[],embarque:[]};
 const fy=L.pieces.find(p=>p.k==='fy'),dr=L.pieces.find(p=>p.k==='draft');
 const which=p=>{const k=p.k;
  if(k==='fy')return'embudo';if(/^(race|racep|vframe|slide)$/.test(k))return'manga';if(k==='crush'||k==='head')return'brete';
  if(k==='draft')return'aparte';if(k==='ramp'||k==='truck')return'embarque';if(k==='blindp')return'corrales';
  return p.x<fy.x-3?'corral':(p.x>dr.x?'corrales':'corral')};
 for(const p of [...L.pieces,...L.decor]){const o=build(p.k);o.position.set(p.x,0,p.z);o.rotation.y=-p.r*Math.PI/180;o.userData.k=p.k;world.add(o);groups[which(p)].push(o)}
 /* piso de tierra bajo la instalación */
 const all=new T.Box3().setFromObject(world),sz=all.getSize(V(0,0,0)),ctr=all.getCenter(V(0,0,0));
 const dirt=new T.Mesh(new T.PlaneGeometry(sz.x+10,sz.z+10),new T.MeshStandardMaterial({color:0x5e5038,roughness:1}));dirt.rotation.x=-Math.PI/2;dirt.position.set(ctr.x,0,ctr.z);
 ground.geometry.dispose();ground.geometry=fieldWithHole(T,200,ctr.x,ctr.z,(sz.x+10)/2,(sz.z+10)/2);dirt.receiveShadow=true;scene.add(dirt);
 const herd=new T.Group();[[-1.6,-1.8,.3],[.9,-2.2,-.5],[-1.8,2,1.2],[1.4,1.2,.2],[-.2,-.1,-1.4],[2.2,3.2,.7],[-2.6,.2,2.1]].forEach(([x,z,r])=>{const c=cowMesh();c.position.set(L.herd.x+x,0,L.herd.z+z);c.rotation.y=r;herd.add(c)});scene.add(herd);
 scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});ground.castShadow=dirt.castShadow=false;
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
  if(w>760)cam.setViewOffset(w,h,-w*.16,0,w,h);else cam.setViewOffset(w,h,0,h*.14,w,h);cam.updateProjectionMatrix()}
 new ResizeObserver(resize).observe(canvasBox);resize();
 new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible)loop()},{rootMargin:'200px'}).observe(section);
 function loop(){if(!visible)return;update();const k=reduced?1:.12;curP.lerp(pos,k);curT.lerp(tgt,k);/* en pantallas verticales la cámara se aleja para que entre la pieza */
 cam.position.copy(curP);if(cam.aspect<1)cam.position.sub(curT).multiplyScalar(1.55).add(curT);cam.lookAt(curT);R.render(scene,cam);requestAnimationFrame(loop)}
 update();curP.copy(pos);curT.copy(tgt);loop();
}
