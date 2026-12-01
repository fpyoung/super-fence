// Modelos 3D de cada pieza (y del corral de madera, el camión y las vacas).
// Se usa en el armador y en la landing para dibujar las fotos de los productos.
export function models(T){
const M=(c,m=.15,r=.5)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r});
const wood=M('#8a6a45',0,.9),woodD=M('#5f4630',0,.95),galv=M('#b9c2c8'),galvD=M('#8f99a0'),sheet=M('#a9b2b8',.1,.6),green=M('#3c7a48',.2,.5),floor=M('#6d757a',.1,.8),yellow=M('#d9a13b',.2,.5),hide=M('#5a3b26',0,.9),white=M('#efe8da',0,.9),dark=M('#2b2b2b',0,.8);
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
/* corral de madera que el cliente ya tiene (solo referencia, no es pieza del catálogo) */
function woodFence(g,L=3,isGate=false){const h=L/2;
[-h,h].forEach(x=>{const p=new T.Mesh(new T.CylinderGeometry(.08,.09,1.7,8),woodD);p.position.set(x,.85,0);g.add(p)});
if(isGate){[.25,.55,.85,1.15].forEach(y=>box(g,wood,0,y,0,L-.3,.12,.04));beam(g,wood,V(-h+.2,.25,0),V(h-.2,1.15,0),.08)}
else{box(g,woodD,0,.85,0,.09,1.6,.09);[.35,.7,1.05,1.4].forEach(y=>box(g,wood,0,y,.05,L,.15,.04))}}
/* camión jaula (solo referencia, se arrima al embarcadero; la cola queda en x=0) */
function truck(g){const red=M('#b8452f',.3,.45),cabM=M('#e9edf0',.3,.4),glass=M('#2c3e4f',.4,.2),wh=M('#1e1e1e',0,.8);
const L=5.2,W=2.4,y0=1.2,H=2;
box(g,dark,3.5,.85,0,7,.25,1.2);
box(g,galvD,L/2,y0,0,L,.1,W);
for(const z of [-W/2,W/2]){[0,L/3,2*L/3,L].forEach(x=>box(g,red,x,y0+H/2,z,.1,H,.1));
 for(let i=0;i<5;i++)box(g,red,L/2,y0+.25+i*.42,z,L,.12,.05)}
[0,L].forEach(x=>box(g,red,x,y0+H,0,.1,.1,W));box(g,red,L/2,y0+H,0,L,.06,.06);
box(g,red,L,y0+H/2,0,.08,H,W);
box(g,cabM,L+1,1.75,0,1.6,1.9,W);box(g,glass,L+1.81,2.1,0,.04,.8,W-.3);box(g,cabM,L+1.9,1.05,0,.3,.6,W);
[1.4,2.5,L+1.3].forEach(x=>[-1,1].forEach(s=>{const w=new T.Mesh(new T.CylinderGeometry(.5,.5,.35,18),wh);w.rotation.x=Math.PI/2;w.position.set(x,.5,s*(W/2-.1));g.add(w)}))}
function build(k){const g=new T.Group();
switch(k){case 'panel':panel(g);break;case 'blindp':panel(g,3,1.6,galv,true);break;case 'horse':panel(g,3,1.6,green);break;
case 'manway':panel(g,3,2.5,galv,false,8);box(g,yellow,0,1.0,.03,.7,2,.03);break;
case 'gate3':gate(g,3);break;case 'gate4':gate(g,4,1.28,galvD);break;
case 'race':raceWall(g,false);break;case 'racep':raceWall(g,true);break;case 'vframe':vframe(g);break;
case 'slide':{box(g,galv,0,1,0,.9,2,.04);box(g,sheet,0,1,.02,.84,1.9,.01);box(g,dark,0,2.1,0,1.9,.06,.06);break}
case 'crush':crush(g);break;case 'head':headgate(g);break;case 'draft':draft(g);break;case 'ramp':ramp(g);break;case 'fy':forceYard(g);break;case 'wpanel':woodFence(g);break;case 'wgate':woodFence(g,3,true);break;case 'truck':truck(g);break}
g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return g}
function cowMesh(){const g=new T.Group();box(g,hide,0,.95,0,1.6,.75,.6);box(g,white,-.3,1.05,.31,.5,.4,.01);
box(g,hide,.95,1.1,0,.45,.4,.36);box(g,white,1.18,1.05,0,.06,.25,.3);
[[.6,.22],[.6,-.22],[-.6,.22],[-.6,-.22]].forEach(([x,z])=>box(g,hide,x,.3,z,.14,.6,.14));
[-1,1].forEach(s=>box(g,white,.95,1.35,s*.2,.05,.05,.18));return g}
return{build,cowMesh}}
