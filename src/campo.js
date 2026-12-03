/* Campo de día para el armador del cliente: cielo celeste, pasto con textura, tierra pisoteada donde va la instalación,
   árboles en el horizonte y acero galvanizado que refleja el cielo. Todo procedural (canvas), sin imágenes extra. */
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const SKY={top:'#5fa8dc',hor:'#dcebf0',fog:0xd6e7ee};

/* fotos reales del catálogo para las piezas que tenemos fotografiadas; el resto se muestra en 3D a color */
export const PHOTO={panel:'/media/cat-corral.jpg',race:'/media/cat-manga.jpg',crush:'/media/brete-campo.jpg',head:'/media/cepo.jpg',gate:'/media/cat-puerta.jpg'};

const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(7);
function canvasTex(T,size,paint,rep){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');paint(g,size);
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(rep)t.repeat.set(rep,rep);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}

/* pasto: base verde con manchas y miles de hojitas de distintos verdes y amarillos */
function grassTex(T,rep){return canvasTex(T,512,(g,s)=>{g.fillStyle='#5f8a34';g.fillRect(0,0,s,s);
 for(let i=0;i<70;i++){const x=rnd()*s,y=rnd()*s,r=20+rnd()*70,gr=g.createRadialGradient(x,y,0,x,y,r);
  const c=['rgba(124,160,62,.22)','rgba(74,110,38,.18)','rgba(150,160,70,.16)'][i%3];gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');
  for(const dx of[-s,0,s])for(const dy of[-s,0,s]){g.save();g.translate(dx,dy);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}}
 const cols=['#7aa83f','#4f7a2a','#8fb44a','#3f6a24','#a3b85a','#6a9636'];
 for(let i=0;i<9000;i++){const x=rnd()*s,y=rnd()*s,l=2+rnd()*5,a=rnd()*Math.PI;g.strokeStyle=cols[i%cols.length];g.globalAlpha=.55;g.lineWidth=1;
  g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}g.globalAlpha=1},rep)}

/* tierra pisoteada: marrón con piedritas y huellas, bordes que se funden con el pasto (alfa radial) */
function dirtTex(T){return canvasTex(T,1024,(g,s)=>{g.fillStyle='#a8865d';g.fillRect(0,0,s,s);
 for(let i=0;i<90;i++){const x=rnd()*s,y=rnd()*s,r=30+rnd()*120,gr=g.createRadialGradient(x,y,0,x,y,r);
  gr.addColorStop(0,['rgba(140,104,68,.22)','rgba(196,164,118,.3)','rgba(120,90,58,.18)'][i%3]);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}
 for(let i=0;i<14000;i++){const x=rnd()*s,y=rnd()*s;g.fillStyle=['#7a5c3c','#b8946a','#6b4f33','#c9a77c'][i%4];g.globalAlpha=.5;g.fillRect(x,y,1+rnd()*2,1+rnd()*2)}
 g.globalAlpha=.18;g.fillStyle='#5c4630';for(let i=0;i<260;i++){const x=rnd()*s,y=rnd()*s;g.beginPath();g.ellipse(x,y,4,6,rnd()*3,0,7);g.fill()}
 /* borde: el pasto se come la tierra de a poco, con matas sueltas */
 g.globalAlpha=1;g.globalCompositeOperation='destination-in';const m=g.createRadialGradient(s/2,s/2,s*.3,s/2,s/2,s*.5);
 m.addColorStop(0,'rgba(0,0,0,1)');m.addColorStop(.75,'rgba(0,0,0,.65)');m.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=m;g.fillRect(0,0,s,s);
 g.globalCompositeOperation='destination-out';for(let i=0;i<500;i++){const a=rnd()*7,d=s*(.3+rnd()*.2),x=s/2+Math.cos(a)*d,y=s/2+Math.sin(a)*d;g.globalAlpha=.4;g.beginPath();g.arc(x,y,3+rnd()*14,0,7);g.fill()}
 g.globalAlpha=1;g.globalCompositeOperation='source-over'})}

/* galvanizado: gris claro con un moteado suave (las "flores" del zinc) */
function galvTex(T){return canvasTex(T,256,(g,s)=>{g.fillStyle='#f1f3f4';g.fillRect(0,0,s,s);
 for(let i=0;i<260;i++){const x=rnd()*s,y=rnd()*s,r=4+rnd()*16;g.fillStyle=rnd()<.5?'rgba(200,206,211,.14)':'rgba(255,255,255,.25)';
  g.beginPath();for(let k=0;k<6;k++){const a=k/6*7+rnd()*.5,rr=r*(.7+rnd()*.5);g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.fill()}})}

export function fieldScene(T,scene,R3,{extent=60}={}){
 R3.toneMapping=T.ACESFilmicToneMapping;R3.toneMappingExposure=1.05;R3.shadowMap.enabled=true;R3.shadowMap.type=T.PCFSoftShadowMap;
 scene.fog=new T.Fog(SKY.fog,90,230);
 const pm=new T.PMREMGenerator(R3);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;pm.dispose();
 scene.add(new T.HemisphereLight(0xcfe6ff,0x6d8a3c,.75));
 const sun=new T.DirectionalLight(0xfff0d8,2.3);sun.position.set(-26,40,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-36,right:36,top:30,bottom:-30,far:120});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;scene.add(sun);
 /* pasto hasta el horizonte */
 const gt=grassTex(T,160);const grass=new T.Mesh(new T.CircleGeometry(400,64),new T.MeshStandardMaterial({map:gt,roughness:1,envMapIntensity:.3}));
 grass.rotation.x=-Math.PI/2;grass.receiveShadow=true;scene.add(grass);
 /* tierra pisoteada bajo la instalación */
 const dirt=new T.Mesh(new T.PlaneGeometry(extent,extent*.72),new T.MeshStandardMaterial({map:dirtTex(T),transparent:true,depthWrite:false,roughness:1,envMapIntensity:.3}));
 dirt.rotation.x=-Math.PI/2;dirt.position.y=.012;dirt.receiveShadow=true;dirt.renderOrder=1;scene.add(dirt);
 /* árboles (montecitos de eucaliptos y talas) y postes de alambrado en el horizonte */
 const trees=new T.Group();scene.add(trees);
 const trunkM=new T.MeshStandardMaterial({color:0x6b5038,roughness:1}),leafM=[0x3f6b2c,0x4f7d33,0x355e27,0x5d8a3a].map(c=>new T.MeshStandardMaterial({color:c,roughness:.95,flatShading:true}));
 const leafG=new T.IcosahedronGeometry(1,1),trunkG=new T.CylinderGeometry(.18,.28,1,6);
 const tree=(x,z,s)=>{const t=new T.Group();const tr=new T.Mesh(trunkG,trunkM);tr.scale.set(s,s*3,s);tr.position.y=s*1.5;t.add(tr);
  for(let k=0;k<3;k++){const l=new T.Mesh(leafG,leafM[(rnd()*4)|0]);const r=s*(1.4+rnd()*.9);l.scale.set(r,r*(1+rnd()*.4),r);l.position.set((rnd()-.5)*s*1.6,s*3.2+k*s*.9,(rnd()-.5)*s*1.6);l.castShadow=true;t.add(l)}
  t.position.set(x,0,z);trees.add(t)};
 const groves=[[-70,-62,7],[-20,-88,9],[48,-80,6],[92,-30,5],[-104,10,6],[80,58,5],[-58,86,6],[18,104,4]];
 groves.forEach(([cx,cz,n])=>{for(let i=0;i<n;i++)tree(cx+(rnd()-.5)*22,cz+(rnd()-.5)*14,1.3+rnd()*1.3)});
 const postM=new T.MeshStandardMaterial({color:0x7a6048,roughness:1}),postG=new T.BoxGeometry(.12,1.2,.12);
 for(let i=-40;i<=40;i++){const p=new T.Mesh(postG,postM);p.position.set(i*2.6,.6,-56);trees.add(p)}
 const wire=new T.Mesh(new T.BoxGeometry(208,.015,.015),new T.MeshBasicMaterial({color:0x6d6d6d}));[.75,1.05].forEach(y=>{const w=wire.clone();w.position.set(0,y,-56);trees.add(w)});
 return {sun,grass,dirt}}

/* materiales de las piezas: el gris pasa a galvanizado con brillo y moteado; madera y tierra quedan mates */
const done=new WeakSet();let GT=null;
export function fieldify(T,o){o.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.receiveShadow=true;const mt=m.material;if(!mt||done.has(mt))return;done.add(mt);
 const c=mt.color;if(!c)return;const hsl={};c.getHSL(hsl);
 if(hsl.s<.12&&hsl.l>.35){GT=GT||galvTex(T);mt.map=GT;mt.metalness=.55;mt.roughness=.38;mt.envMapIntensity=1.1;mt.needsUpdate=true}
 else mt.envMapIntensity=.5});return o}

/* reflejos para un renderer aparte (miniaturas) */
export function envFor(T,R){const pm=new T.PMREMGenerator(R);const t=pm.fromScene(new RoomEnvironment(),.04).texture;pm.dispose();return t}
