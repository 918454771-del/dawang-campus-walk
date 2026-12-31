import * as T from './three.js'
import {tex} from './materials.js'
const P=Math.PI,both=[-1,1],ivory=0xf7f2e8,gold=0xf9c438,navy=0x154989
// Open court on the axis between the two residences, with two clear side paths.
export function courtyard({box,hit,rod,pole,ground,map,text,dot}){
 const x=-270.5,z=-95
 ground(x,z,30,13,'tile',0xe4ded5,.067);map(x,z,16.2,7.7,'badminton')
 for(let i=-8;i<=8;i++)ground(x+i*.88,z,.012,8.4,'basic',0xb6b2ac,.072)
 for(let i=-4;i<=4;i++)ground(x,z+i*.88,15,.012,'basic',0xb6b2ac,.073)
 for(const s of both){
  for(const f of [3.05,2.59])ground(x,z+f*s,13.48,.055,'basic',0xffffff,.084)
  for(const f of [1.98,5.94,6.7])ground(x+f*s,z,.061,6.18,'basic',0xffffff,.084)
  ground(x+4.34*s,z,4.71,.057,'basic',0xffffff,.083)
  const Z=z+s*3.11
  pole(x,.88,Z,.038,1.595,gold)
  box(x,.173,Z+s*.34,.51,.21,.65,navy)
  box(x,.311,Z+s*.51,.42,.138,.35,navy)
  rod([x,1.04,Z],[x,.33,Z+s*.58],.023,gold)
  for(const k of both)dot(x+k*.215,.16,Z+s*.69,.067,.097,.095,0x343337)
  hit(x,Z+s*.34,.52,.756)
  const X=x+s*9.14
  for(let j=-2;j<=2;j++){
   box(X,1.764,z+2.84*j,.565,3.53,.6,ivory)
   box(X,.261,z+2.84*j,.593,.482,.637,0x73615b)
   hit(X,z+2.84*j,.61,.67)
  }
  ground(X+s*2.35,z,5.13,12.66,'tile',0xc78a5a,.082)
  box(X+s*2.32,3.55,z,5.63,.278,13.53,0xe5dac7)
  for(let j of both){
   const Z=z+j*3.14
   box(X+s*.38,.495,Z,.1,.814,4.46,navy);hit(X+s*.38,Z,.1,4.46)
   text(X+s*.32,.52,Z,3.47,.324,'广东工商职业技术大学','#fff5ca','',-s*P/2)
   rod([X+s*.33,3.16,z-6.63],[X+s*.33,3.16,z+6.63],.062,0xc1392c)
   box(X+s*2.34,3.32,Z,1.83,.098,.316,ivory,'lamp')
  }
  box(X+s*1.58,1.024,z-4.41,.96,1.93,1.12,0xb33528)
  hit(X+s*1.58,z-4.41,.96,1.12)
  box(X+s*1.08,1.234,z-4.41,.043,1.38,.944,0x87c4d6,'glass')
  for(let j=0;j<4;j++)for(let i=0;i<5;i++)box(X+s*1.05,.735+j*.3,z-4.76+i*.177,.06,.221,.132,[0x378fab,ivory,gold,0xed5654,0x3e9d74][i])
  text(X-s*.315,2.538,z,2.65,.423,'8 · 9 栋羽毛球场','#fef6db','#1b6964',-s*P/2)
 }
 for(let j=-49;j<=49;j++)box(x,1.258,z+j*.063,.011,.723,.008,0x5c5253)
 for(let j=0;j<13;j++)box(x,.906+j*.059,z,.01,.009,6.22,0x524848)
 box(x,1.647,z,.042,.058,6.29,ivory);hit(x,z,.077,6.33)
}
// Broad asphalt bend, chevron island, no-parking hatching and raised rain gardens.
export function frontage8({box,ground,rod,pole,tree,hedge,hit,text,path}){
 const white=0xfffcef,yellow=0xffca65
 path(-244,-119,18.72,46,'road',.038,0xdbdedf)
 path(-232,-122,19,7,'road',.04,0xdbdedf)
 const stripe=(x,z,w,d,c=white,angle=0)=>box(x,.053,z,w,.009,d,c,'basic',angle)
 for(let i=0;i<15;i++)if(i<6||i>8)stripe(-244,-140+i*3.03,.124,1.47,yellow)
 for(let k of both){
  const z=-122+k*11.16
  for(let s of both)stripe(-252+s*1.34,z,.115,15.11,yellow)
  for(let i=-4;i<=4;i++)for(const s of both)stripe(-252,z+i*1.54,3.087,.079,yellow,s*.493)
  stripe(-249.78,z,.146,15.56)
  for(let i=-1;i<=1;i++){
   const Z=z+i*5.54
   hedge(-252,Z,1.76,1.674,.34,false,true)
   tree(-252,Z,8.17+.37*i,1.2)
   for(let j=0;j<8;j++)stripe(-248.98,Z-.286+j*.079,.78,.046,0x434847)
  }
  hedge(-236.45,z,2.11,11.64,.55,false,true)
  for(const j of [-1,0,1])tree(-236.45,z+j*4.82,7.8,1.08)
  pole(-237.94,2.254,z,.072,4.46,ivory)
  box(-238.19,4.51,z,.98,.105,.53,0x32465a,'basic',0,0,.225)
  box(-238.39,3.89,z,.75,.14,.274,ivory,'lamp')
  text(-238.026,1.996,z,.66,.65,'禁停','#bb3325','#fff7e7',-P/2)
  hit(-237.94,z,.18,.18)
 }
 for(let j=0;j<8;j++)stripe(-239.5,-124.5+.725*j,4.08,.245,white,.32)
 stripe(-241.74,-122,.14,6.85)
 stripe(-237.31,-122,.14,6.85)
 for(const z of [-139,-103.3]){
  stripe(-245.87,z,.17,2.47)
  for(let s of both)stripe(-245.87+s*.34,z-.92,.134,1.158,white,-s*.665)
 }
}
export function volleyballCourt({scene,box,ground,hit,pole,path,text}){
 const x=-165,z=-186
 path(x,z,17.4,11.75,'basic',.05,0x408b8b)
 ground(x,z,15,8.4,'basic',0xd98057,.063)
 for(let s of both){
  for(let d of [2.5,7.5])ground(x+s*d,z,.085,8.46,'basic',ivory,.074)
  ground(x,z+s*4.2,15,.088,'basic',ivory,.074)
  pole(x,1.34,z+s*4.52,.083,2.62,navy)
  pole(x,.831,z+s*4.52,.152,1.54,0x2376a3)
  box(x,2.67,z+s*4.2,.032,.96,.039,0xcd3627)
  for(let j=0;j<4;j++)box(x,2.357+j*.223,z+s*4.2,.035,.109,.045,ivory)
 }
 ground(x,z,.075,8.36,'basic',ivory,.078)
 for(let j=0;j<=10;j++)box(x,1.521+j*.084,z,.014,.014,9.03,0x254153)
 for(let j=-44;j<=44;j++)box(x,1.941,z+j*.101,.012,.844,.013,0x254153)
 box(x,2.39,z,.065,.092,9.06,ivory)
 hit(x,z,.15,9.18)
 const ball=new T.Mesh(new T.SphereGeometry(.173,32,22),new T.MeshLambertMaterial({map:tex(512,256,(c,w,h)=>{
  c.fillStyle='#ffdd46';c.fillRect(0,0,w,h)
  for(let i=-1;i<7;i++){
   c.fillStyle=['#1859ab','#fffdf3','#ffcc21'][(i+3)%3];c.beginPath()
   for(let y=0;y<=h;y+=4)c.lineTo(w*i/6+51*Math.sin(y*P/h),y)
   for(let y=h;y>=0;y-=4)c.lineTo(w*(i+1)/6+51*Math.sin(y*P/h),y)
   c.closePath();c.fill();c.strokeStyle='#374d79';c.lineWidth=2;c.stroke()
  }
 })}))
 const shadow=new T.Mesh(new T.CircleGeometry(.188,24),new T.MeshBasicMaterial({color:0x422a23,transparent:true,opacity:.43}))
 const ring=new T.Mesh(new T.RingGeometry(.86,1.02,48),new T.MeshBasicMaterial({color:0xffdf50,side:T.DoubleSide}))
 const pads=new T.Group()
 for(let s of both){
  const arm=new T.Mesh(new T.CylinderGeometry(.071,.097,.586,14),new T.MeshLambertMaterial({color:0xe5ad82}))
  arm.rotation.z=1.3;arm.rotation.y=.24*s;arm.position.set(0,0,.123*s);pads.add(arm)
  const hand=new T.Mesh(new T.SphereGeometry(.085,12,10),arm.material)
  hand.position.set(-.299,.094,.052*s);pads.add(hand)
 }
 scene.add(ball,ring,shadow,pads)
 ring.rotation.x=shadow.rotation.x=-P/2
 function place(u,h,v){ball.position.set(x+u,h,z+v);shadow.position.set(x+u,.086,z+v);shadow.material.opacity=.5/(1+h*.33)}
 function reset(){place(5,.25,1.2);ring.visible=pads.visible=false}
 reset()
 return {ball,pads,ring,place,reset}
}
