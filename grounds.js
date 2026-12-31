import * as T from './three.js'
import {tex} from './materials.js'
import {badminton,volleyball} from './plan.js?v=16.1'
const P=Math.PI,both=[-1,1],ivory=0xf7f2e8,gold=0xf9c438,navy=0x154989
// The strip outside the buildings stays clear. Each atrium contains a pair
// of regulation-sized courts, with independent transverse nets.
export function courtyard({box,hit,rod,pole,ground,map,text,dot}){
 ground(-270.5,-95,34.8,8,'tile',0xddd8ce,.067)
 map(-270.5,-95,34.8,8,'tile')
 for(const {x,z,block,no} of badminton){
  const accent=block===8?0x21685f:0x205878
  map(x,z,6.1,13.4,'badminton')
  ground(x,z,6.18,13.48,'tile',0xb7bdb8,.076)
  for(const s of both){
   for(const f of [3.05,2.59])ground(x+f*s,z,.066,13.48,'basic',0xffffff,.084)
   for(const f of [1.98,5.94,6.7])ground(x,z+f*s,6.18,.068,'basic',0xffffff,.084)
   ground(x,z+4.34*s,.064,4.71,'basic',0xffffff,.083)
   const X=x+s*3.11
   pole(X,.88,z,.038,1.595,gold)
   box(X+s*.34,.173,z,.65,.21,.51,navy)
   box(X+s*.51,.311,z,.35,.138,.42,accent)
   rod([X,1.04,z],[X+s*.58,.33,z],.023,gold)
   for(const k of both)dot(X+s*.69,.16,z+k*.215,.095,.097,.067,0x343337)
   hit(X+s*.34,z,.756,.52)
   for(const k of both)text(X+s*.51,.305,z+k*.214,.34,.124,block+'-'+no,'#fff9d9',block===8?'#21685f':'#205878',k===1?0:P)
  }
  for(let j=-49;j<=49;j++)box(x+j*.063,1.258,z,.008,.723,.011,0x5c5253)
  for(let j=0;j<13;j++)box(x,.906+j*.059,z,6.22,.009,.01,0x524848)
  box(x,1.647,z,6.29,.058,.042,ivory);hit(x,z,6.33,.077)
 }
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
export function volleyballCourt({scene,box,ground,hit,pole,path}){
 const {x,z,w,d}=volleyball
 path(x,z,w,d,'basic',.05,0x408b8b)
 ground(x,z,8.4,15,'basic',0xd98057,.063)
 for(const s of both){
  for(const a of [2.5,7.5])ground(x,z+s*a,8.46,.085,'basic',ivory,.074)
  ground(x+s*4.2,z,.088,15,'basic',ivory,.074)
  pole(x+s*4.52,1.34,z,.083,2.62,navy)
  pole(x+s*4.52,.831,z,.152,1.54,0x2376a3)
  box(x+s*4.2,2.67,z,.039,.96,.032,0xcd3627)
  for(let j=0;j<4;j++)box(x+s*4.2,2.357+j*.223,z,.045,.109,.035,ivory)
 }
 ground(x,z,8.36,.075,'basic',ivory,.078)
 for(let j=0;j<=10;j++)box(x,1.521+j*.084,z,9.03,.014,.014,0x254153)
 for(let j=-44;j<=44;j++)box(x+j*.101,1.941,z,.013,.844,.012,0x254153)
 box(x,2.39,z,9.06,.092,.065,ivory)
 hit(x,z,9.34,.31)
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
 // Drill coordinates: u towards the player, v towards the player's left.
 const rig=new T.Group()
 rig.position.set(x,0,z);rig.rotation.y=-P/2
 rig.add(ball,ring,shadow,pads);scene.add(rig)
 ring.rotation.x=shadow.rotation.x=-P/2
 function place(u,h,v){ball.position.set(u,h,v);shadow.position.set(u,.086,v);shadow.material.opacity=.5/(1+h*.33)}
 function reset(){place(5,.25,1.2);ring.visible=pads.visible=false}
 reset()
 return {ball,pads,ring,place,reset}
}
