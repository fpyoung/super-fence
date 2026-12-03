// Planos técnicos: convierte los modelos 3D en dibujo de líneas (aristas blancas sobre azul marino, cotas en dorado).
// Las caras se pintan del mismo azul que el fondo, así tapan las líneas de atrás (dibujo de "líneas ocultas").
// Con bajo detalle un plano se lee como intención, no como un render pobre: por eso la landing usa este estilo.
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';

export const BP={navy:0x0e2a3d,line:0xf2f2ee,gold:0xd0a968,grid:0x24506d};

/* renderer sin tono ni sombras: el azul de las caras tiene que salir idéntico al fondo */
export function bpRenderer(T,opts={}){T.ColorManagement.legacyMode=false;
 const r=new T.WebGLRenderer({antialias:true,alpha:true,...opts});r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.NoToneMapping;return r}

/* aristas de todas las piezas en coordenadas del mundo (un arreglo plano x,y,z,x,y,z…) */
export function edgesOf(T,obj,angle=40){obj.updateMatrixWorld(true);const out=[],cache=new Map(),v=new T.Vector3();
 obj.traverse(m=>{if(!m.isMesh)return;let e=cache.get(m.geometry);
  if(!e){const g=new T.EdgesGeometry(m.geometry,angle);e=g.attributes.position.array;g.dispose();cache.set(m.geometry,e)}
  for(let i=0;i<e.length;i+=3){v.set(e[i],e[i+1],e[i+2]).applyMatrix4(m.matrixWorld);out.push(v.x,v.y,v.z)}});
 return out}

/* reemplaza los materiales por un relleno azul que queda un poco atrás de sus propias líneas */
const FILLS=new Map();/* un material por color: el armador rearma las piezas en cada cambio */
export function fillOf(T,obj,color=BP.navy){let mat=FILLS.get(color);if(!mat){mat=new T.MeshBasicMaterial({color,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});FILLS.set(color,mat)}
 obj.traverse(m=>{if(m.isMesh){m.material=mat;m.castShadow=m.receiveShadow=false}});return obj}

/* ordena los segmentos para que el dibujo avance de izquierda a derecha y de abajo hacia arriba */
export function sortSegs(p,key=(x,y,z)=>x+y*.7+z*.25){const n=p.length/6,idx=[...Array(n).keys()],k=new Float32Array(n);
 for(let i=0;i<n;i++){const j=i*6;k[i]=key((p[j]+p[j+3])/2,(p[j+1]+p[j+4])/2,(p[j+2]+p[j+5])/2)}
 idx.sort((a,b)=>k[a]-k[b]);const o=new Float32Array(p.length);idx.forEach((s,i)=>o.set(p.subarray?p.subarray(s*6,s*6+6):p.slice(s*6,s*6+6),i*6));return o}

/* líneas de ancho fijo en píxeles (las líneas comunes de WebGL siempre miden 1 px) */
export function lines(positions,{color=BP.line,width=1.2,opacity=1}={}){
 const g=new LineSegmentsGeometry();g.setPositions(positions instanceof Float32Array?positions:new Float32Array(positions));
 const m=new LineMaterial({color,linewidth:width,transparent:opacity<1,opacity});const l=new LineSegments2(g,m);l.computeLineDistances();
 l.count=positions.length/6;l.draw=t=>{g.instanceCount=Math.max(0,Math.round(l.count*Math.min(1,t)))};return l}

/* cota: líneas de referencia, línea de cota y marcas a 45°, como en un plano de taller */
export function dimSegs(T,a,b,off,tick=.12){const A=a.clone().add(off),B=b.clone().add(off),d=B.clone().sub(A).normalize(),o=off.clone().normalize();
 const ext=o.clone().multiplyScalar(.12),t=d.clone().add(o).normalize().multiplyScalar(tick),s=[];
 const seg=(p,q)=>s.push(p.x,p.y,p.z,q.x,q.y,q.z);
 seg(a.clone().add(o.clone().multiplyScalar(.08)),A.clone().add(ext));seg(b.clone().add(o.clone().multiplyScalar(.08)),B.clone().add(ext));
 seg(A.clone().sub(d.clone().multiplyScalar(.1)),B.clone().add(d.clone().multiplyScalar(.1)));
 seg(A.clone().sub(t),A.clone().add(t));seg(B.clone().sub(t),B.clone().add(t));
 return{segs:s,mid:A.clone().add(B).multiplyScalar(.5)}}

/* el brete con su cepo, armado igual que en el armador (cepo 1,7 m adelante del centro del brete, girado 90°) */
export function brete(T,build){const g=new T.Group(),c=build('crush'),h=build('head');h.position.x=1.7;h.rotation.y=-Math.PI/2;g.add(c,h);return g}

/* portada: el brete se dibuja solo, aparecen las cotas y la cámara gira despacio */
export function heroPlan({box,T,build,reduced,dur=2600}){
 const r=bpRenderer(T);r.setPixelRatio(Math.min(2,devicePixelRatio));box.appendChild(r.domElement);
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,100);
 const obj=fillOf(T,brete(T,build));sc.add(obj);
 const pos=sortSegs(new Float32Array(edgesOf(T,obj)),(x,y,z)=>x*1.2+y*.35+Math.abs(z)*.1);
 const L=lines(pos,{width:1.15});sc.add(L);
 /* cotas: largo del brete (3,05 m) abajo y alto (2,25 m) en la punta trasera */
 const V=(x,y,z)=>new T.Vector3(x,y,z),w=.425;
 const d1=dimSegs(T,V(-1.525,0,-w),V(1.525,0,-w),V(0,0,-.75)),d2=dimSegs(T,V(-1.525,0,-w),V(-1.525,2.25,-w),V(-.6,0,0));
 const grid=new T.GridHelper(14,28,BP.grid,BP.grid);grid.material.transparent=true;grid.material.opacity=.55;grid.position.set(.3,-.002,0);sc.add(grid);
 const D=lines([...d1.segs,...d2.segs],{color:BP.gold,width:1.1});D.material.transparent=true;D.material.opacity=0;sc.add(D);
 const tags=[[d1.mid,'3,05 m'],[d2.mid,'2,25 m']].map(([p,t])=>{const e=document.createElement('span');e.className='bpdim';e.textContent=t;box.appendChild(e);return{p,e}});
 const ctr=V(.35,1.05,0);let W=1,H=1,t0=performance.now(),raf=0,on=true;
 function size(){W=box.clientWidth;H=box.clientHeight;r.setSize(W,H,false);cam.aspect=W/H;cam.fov=W<H?38:24;cam.updateProjectionMatrix();L.material.resolution.set(W,H);D.material.resolution.set(W,H)}
 new ResizeObserver(size).observe(box);size();
 const ease=t=>1-Math.pow(1-t,3);
 function frame(now){const t=reduced?1:Math.min(1,(now-t0)/dur);L.draw(ease(t));
  const td=reduced?1:Math.max(0,Math.min(1,(now-t0-dur*.85)/600));D.material.opacity=td;
  /* mismo lado que la foto (cepo adelante a la izquierda); gira apenas mientras se mira */
  const a=2.25-(reduced?0:Math.min(1,(now-t0)/9000)*.25),rad=W<H?9.6:8.1;
  cam.position.set(ctr.x+Math.sin(a)*rad,ctr.y+3.1,ctr.z+Math.cos(a)*rad);cam.lookAt(ctr);r.render(sc,cam);
  for(const {p,e} of tags){const q=p.clone().project(cam);e.style.transform=`translate(${((q.x+1)/2*W).toFixed(1)}px,${((1-q.y)/2*H).toFixed(1)}px) translate(-50%,-50%)`;e.style.opacity=td}
  if(on&&(now-t0<9000||!reduced))raf=requestAnimationFrame(frame)}
 return{play(){t0=performance.now();on=true;cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)},
  stop(){on=false;cancelAnimationFrame(raf)},get dur(){return dur}}}

/* miniaturas de cada producto en plano, para la vitrina y el menú */
export async function planThumbs(keys,onEach){
 const T=await import('three'),{models}=await import('./models.js'),{build}=models(T);
 const Wd=960,Ht=720,r=bpRenderer(T,{preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(Wd,Ht);
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,Wd/Ht,.1,100);
 for(const k of keys){const o=fillOf(T,build(k));sc.add(o);const b=new T.Box3().setFromObject(o),c=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3()).length();
  const L=lines(edgesOf(T,o),{width:1.6});L.material.resolution.set(Wd,Ht);sc.add(L);
  cam.position.copy(c).add(new T.Vector3(-.6,.42,.85).normalize().multiplyScalar(s*2.05));cam.lookAt(c);r.render(sc,cam);
  onEach(k,r.domElement.toDataURL('image/png'));sc.remove(o,L);L.geometry.dispose();o.traverse(m=>m.geometry&&m.geometry.dispose());
  await new Promise(res=>setTimeout(res,0))}
 r.dispose()}

/* material de línea compartido por muchas piezas (hay que avisarle el tamaño del lienzo con .resolution.set) */
export const lineMat=({color=BP.line,width=1.1,opacity=1}={})=>new LineMaterial({color,linewidth:width,transparent:opacity<1,opacity});
/* pasa a plano una pieza que después se mueve: relleno azul y contorno como hijo, en coordenadas propias de la pieza */
export function outline(T,obj,mat,fill=BP.navy){const p=obj.position.clone(),r=obj.rotation.clone(),pr=obj.parent;
 if(pr)pr.remove(obj);obj.position.set(0,0,0);obj.rotation.set(0,0,0);fillOf(T,obj,fill);
 const g=new LineSegmentsGeometry();g.setPositions(new Float32Array(edgesOf(T,obj)));const l=new LineSegments2(g,mat);l.raycast=()=>{};obj.add(l);
 obj.position.copy(p);obj.rotation.copy(r);if(pr)pr.add(obj);return obj}
