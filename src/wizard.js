// Asistente paso a paso de la vista cliente.
// Cada paso tiene grupos de opciones; lo elegido se guarda en cfg[key] y layout(cfg) arma las piezas en 3D.
// Las instalaciones siguen el recorrido del animal sobre el eje x: corral → embudo → manga → brete → aparte → corrales → embarque.

export const STEPS=[
{id:'campo',short:'Tu campo',t:'Contanos de tu campo',d:'Con esto te recomendamos medidas. Después podés elegir lo que quieras.',groups:[
 {key:'cab',need:'cuántas cabezas trabajás',label:'¿Cuántas cabezas vas a trabajar por vez?',opts:[
  {v:'50',name:'Hasta 50'},{v:'200',name:'50 a 200'},{v:'500',name:'200 a 500'},{v:'mas',name:'Más de 500'}]},
 {key:'prod',need:'el tipo de producción',label:'¿Qué tipo de producción?',opts:[
  {v:'cria',name:'Cría'},{v:'invernada',name:'Invernada'},{v:'feedlot',name:'Feedlot'},{v:'tambo',name:'Tambo'}]},
 {key:'modo',need:'si arrancás de cero',label:'¿Arrancás de cero?',opts:[
  {v:'cero',name:'Sí, de cero'},{v:'ampliar',name:'Ya tengo algo y quiero ampliar'}]}]},
{id:'corral',short:'Corral',t:'Corral de encierre',d:'Donde juntás la hacienda antes de mandarla a la manga.',groups:[
 {key:'corral',need:'una opción de corral',img:true,opts:[
  {v:'chico',name:'Chico · 9 × 9 m',d:'11 paneles de 3 m y una tranquera.',img:'panel'},
  {v:'mediano',name:'Mediano · 12 × 12 m',d:'15 paneles de 3 m y una tranquera.',img:'panel'},
  {v:'grande',name:'Grande · 15 × 15 m',d:'19 paneles de 3 m y una tranquera.',img:'panel'},
  {v:'no',name:'Ya tengo corral',d:'Lo dibujamos en madera como referencia. No se cotiza.'}]}]},
{id:'embudo',short:'Embudo',t:'Embudo',d:'Lleva los animales del corral a la manga.',groups:[
 {key:'embudo',need:'una opción de embudo',img:true,opts:[
  {v:'si',name:'Embudo curvo',d:'Corral de arreo de chapa ciega con tranquera giratoria.',img:'fy'},
  {v:'no',name:'Sin embudo',d:'El corral da directo a la manga.'}]}]},
{id:'manga',short:'Manga',t:'Manga',d:'El pasillo donde los animales esperan en fila antes del brete.',groups:[
 {key:'manga',need:'el largo de la manga',label:'Largo',img:true,then:{tipo:'pasarela',puerta:'si'},opts:[
  {v:'2',name:'6 metros',d:'2 tramos de 3 m.',img:'race'},
  {v:'3',name:'9 metros',d:'3 tramos de 3 m.',img:'race'},
  {v:'4',name:'12 metros',d:'4 tramos de 3 m.',img:'race'}]},
 {key:'tipo',need:'las paredes',label:'Paredes',opts:[
  {v:'pasarela',name:'Con pasarela',d:'Un lado con pasarela para trabajar desde arriba.'},
  {v:'ciega',name:'Ciega de los dos lados',d:'Chapa lisa en ambos lados.'}]},
 {key:'puerta',need:'la puerta de corte',label:'Puerta de corte a la entrada',opts:[
  {v:'si',name:'Con puerta de corte',d:'Cierra la manga detrás de los animales.'},{v:'no',name:'Sin puerta de corte'}]}]},
{id:'brete',short:'Brete',t:'Brete y cepo',d:'Donde se trabaja al animal: vacunar, revisar, inseminar, curar.',groups:[
 {key:'brete',need:'una opción de brete',img:true,opts:[
  {v:'completo',name:'Brete con piso y cepo',d:'Brete de 3,05 m con piso y cepo cabecero adelante.',img:'crush'},
  {v:'cepo',name:'Solo cepo cabecero',d:'Cepo al final de la manga, sin brete.',img:'head'}]}]},
{id:'aparte',short:'Aparte',t:'Aparte',d:'Separa la hacienda en tres grupos a la salida del brete.',groups:[
 {key:'aparte',need:'una opción de aparte',img:true,opts:[
  {v:'si',name:'Aparte de 3 vías',d:'Tres salidas. Desmontable.',img:'draft'},
  {v:'no',name:'Sin aparte',d:'Todos salen por el mismo lado.'}]}]},
{id:'destino',short:'Corrales',t:'Corrales de salida',d:'Corrales a cada lado de la salida para recibir los grupos separados.',groups:[
 {key:'destino',need:'una opción de corrales',img:true,opts:[
  {v:'chico',name:'Dos corrales de 9 × 6 m',d:'Uno a cada lado, con tranquera.',img:'blindp'},
  {v:'grande',name:'Dos corrales de 12 × 9 m',d:'Uno a cada lado, con tranquera.',img:'blindp'},
  {v:'no',name:'Sin corrales de salida',d:'La hacienda sale directo al campo.'}]}]},
{id:'embarque',short:'Embarque',t:'Embarcadero',d:'Rampa para subir la hacienda al camión.',groups:[
 {key:'embarque',need:'una opción de embarcadero',img:true,then:{lugar:'pasillo'},opts:[
  {v:'si',name:'Embarcadero regulable',d:'3,23 m de largo, altura de 0,86 a 1,46 m.',img:'ramp'},
  {v:'no',name:'Sin embarcadero',d:'La hacienda se carga en otro lugar.'}]},
 {key:'lugar',need:'dónde va el embarcadero',label:'¿Dónde va?',show:c=>c.embarque==='si'&&c.destino&&c.destino!=='no',opts:[
  {v:'pasillo',name:'Al final del pasillo',d:'Entre los dos corrales de salida: la hacienda sube derecho al camión.'},
  {v:'corral',name:'En un corral de salida',d:'En la punta de un corral: cargás el grupo que apartaste.'}]}]},
{id:'fin',short:'Resumen',t:'Revisá tu instalación',d:'Si está todo bien, dejanos tu país y tu WhatsApp: en 48 hs hábiles te llamamos con el precio. Podés cambiar cualquier paso.'}];

/* recomendaciones según las respuestas del primer paso (solo marcan una opción, no obligan) */
export function rec(c){const big=c.cab==='500'||c.cab==='mas',mid=c.cab==='200',r={};
if(!c.cab)return r;
r.corral=c.modo==='ampliar'?'no':big?'grande':mid?'mediano':'chico';
r.embudo=c.cab==='50'?'no':'si';
r.manga=big?'4':mid?'3':'2';r.tipo='pasarela';r.puerta='si';
r.brete='completo';
r.aparte=c.cab==='50'&&c.prod!=='cria'?'no':'si';
r.destino=big?'grande':mid?'chico':'no';
r.embarque=big||c.prod==='invernada'||c.prod==='feedlot'?'si':'no';
return r}

/* arma las piezas en 3D a partir de lo elegido; lo que no se eligió todavía no aparece */
export function layout(c){const out=[],decor=[],A=(k,x,z,r=0)=>out.push({k,x,z,r});
let x=0,herd=null;
/* "Ya tengo corral": se dibuja uno de madera del tamaño que corresponde a la hacienda, solo como referencia (no se cotiza) */
const own=c.corral==='no',N=own?({'50':3,'200':4}[c.cab]||5):{chico:3,mediano:4,grande:5}[c.corral];
if(N){const Ac=own?(k,x,z,r=0)=>decor.push({k:k==='gate3'?'wgate':'wpanel',x,z,r}):A;const W=3*N,h=W/2,zs=[...Array(N)].map((_,j)=>-h+1.5+3*j);
 const want=c.embudo==='si'?3.5:0,gj=zs.reduce((b,z,j)=>Math.abs(z-want)<Math.abs(zs[b]-want)?j:b,0);
 zs.forEach((z,j)=>{const p=1.5+3*j;Ac('panel',p,-h);Ac('panel',p,h);Ac('panel',0,z,90);Ac(j===gj?'gate3':'panel',W,z,90)});
 herd={x:W/2,z:0};x=W}
if(c.embudo==='si'){x+=N?4.2:4;A('fy',x,0)}
else if(N)x+=.3;
const n=+c.manga||0;
if(n){if(c.puerta==='si')A('slide',x+.3,0,90);
 for(let i=0;i<=n;i++)A('vframe',x+3*i,0,90);
 for(let i=0;i<n;i++){A(c.tipo==='ciega'?'race':'racep',x+1.5+3*i,-.225,0);A('race',x+1.5+3*i,.225,180)}
 x+=3*n}
if(c.brete==='completo'){A('crush',x+1.55,0);A('head',x+3.25,0,90);x+=3.4}
else if(c.brete==='cepo'){A('head',x+.2,0,90);x+=.4}
const xs=x;
if(c.aparte==='si'){A('draft',x+1.5,0);x+=3}
const D={chico:[3,2],grande:[4,3]}[c.destino],inC=!!D&&c.embarque==='si'&&c.lugar==='corral';
if(D){const[nx,nz]=D;
 for(const s of [-1,1]){
  for(let i=0;i<nx;i++)A('panel',xs+1.5+3*i,s*(.8+3*nz));
  for(let i=1;i<nx;i++)A('blindp',xs+1.5+3*i,s*.8);
  for(let j=1;j<nz;j++)A('panel',xs,s*(2.3+3*j),90);
  for(let j=0;j<nz;j++)if(!(inC&&s>0&&j===nz-1))A(j?'panel':'gate3',xs+3*nx,s*(2.3+3*j),j?90:(s<0?90:270))}}
/* embarcadero: al final del pasillo entre corrales, en la punta de un corral, o a la salida si no hay corrales; el camión se arrima atrás */
if(c.embarque==='si'){const rx=D?xs+3*D[0]+1.65:x+1.7,rz=inC?2.3+3*(D[1]-1):0;
 A('ramp',rx,rz);decor.push({k:'truck',x:rx+2.3,z:rz,r:0})}
/* centrar la instalación en la escena */
if(!out.length&&!decor.length)return{pieces:[],decor:[],herd:{x:0,z:0}};
let lo=Infinity,hi=-Infinity;
for(const p of [...out,...decor]){lo=Math.min(lo,p.x-(p.k==='fy'?4:p.k==='truck'?0:1.5));hi=Math.max(hi,p.x+(p.k==='ramp'?2.2:p.k==='truck'?7.3:1.5))}
if(!herd){lo-=7;herd={x:lo+3,z:2}}
const sh=-(lo+hi)/2;[...out,...decor].forEach(p=>p.x=+(p.x+sh).toFixed(3));
return{pieces:out,decor,herd:{x:herd.x+sh,z:herd.z}}}

/* texto de lo elegido en un paso, para el resumen */
export const shown=(s,c)=>(s.groups||[]).filter(g=>!g.show||g.show(c));
export function chosen(s,c){return shown(s,c).map(g=>g.opts.find(o=>o.v===c[g.key])?.name).filter(Boolean).join(' · ')}

/* etapas del recorrido 3D de la landing (mismo orden que el armado) */
export const TOUR=[
 {t:'Corral de encierre',d:'Donde juntás la hacienda antes de mandarla a la manga.',s:'De 9 × 9 a 15 × 15 m'},
 {t:'Embudo',d:'Lleva los animales del corral a la manga.',s:'Chapa ciega con tranquera giratoria'},
 {t:'Manga',d:'El pasillo donde esperan en fila antes del brete.',s:'6, 9 o 12 m, con pasarela o ciega'},
 {t:'Brete y cepo',d:'Donde se trabaja al animal: vacunar, revisar, inseminar.',s:'Brete de 3,05 m con piso y cepo cabecero'},
 {t:'Aparte',d:'Separa la hacienda en tres grupos a la salida del brete.',s:'Tres salidas, desmontable'},
 {t:'Corrales de salida',d:'Reciben los grupos que apartaste.',s:'Dos corrales de 9 × 6 o 12 × 9 m'},
 {t:'Embarcadero',d:'Rampa para subir la hacienda al camión.',s:'Altura regulable de 0,86 a 1,46 m'}];
