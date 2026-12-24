import * as T from './three.js'
import {tex,font} from './materials.js'
const pi=Math.PI
// Normal points from the parking strip to the nearest road. Spawn looks
// at the row, while departure faces into campus along the adjacent lane.
function station(id,name,X,Z,nx,nz,exit){
 const x=X+nx,z=Z+nz
 return {id,name:name+'电动车',label:'骑电动车',ico:'bike',dock:true,x,z,h:1.87,r:4.65,X,Z,nx,nz,exit,
   spawn:[X+nx*4.65,Z+nz*4.65,Math.atan2(-nx,nz),-.07],
   tip:'靠近黄车，点“骑电动车”或按 E 上车。免费骑行，途中可停车再骑。'}
}
export const stations=[
 station('bikeEast','东门',-15.77,8.01,1,0,[-10.6,8.01,0]),
 station('bikeWest','西南门',-244.64,-226.45,-1,0,[-250,-226.45,pi]),
 station('bikeNorth','北门',78.16,-172.17,0,1,[78.16,-165,-pi/2])
]
export function buildFleet({scene,render,box,add,pole,rod,dot,art,hit,ground,finish}){
 const yellow=0xffc600,amber=0xfba700,ink=0x202630,black=0x151a20,metal=0x79878c,silver=0xd9dfe0
 const side=[-1,1],tube=(a,b,r,c)=>rod(a,b,r,c,10)
 const tire=new T.TorusGeometry(.258,.041,7,32),rim=new T.TorusGeometry(.213,.021,5,24)
 const frame=new T.Group()
 const start=scene.children.length
 // Build one shared low draw-call model using the world's geometry batches.
 for(const j of side){
   const z=.554*j
   add(tire,0,.32,z,1,1,1,black,'basic',pi/2)
   add(rim,0,.32,z,1,1,1,metal,'basic',pi/2)
   for(let i=0;i<10;i++){
     const a=i*pi/5
     tube([0,.32,z],[0,.32+.209*Math.cos(a),z+.209*Math.sin(a)],.009,metal)
   }
   tube([-.065,.32,z],[.065,.32,z],j>0?.132:.055,j>0?ink:silver)
   for(let k of side){
     tube([.078*k,.32,z],[k*.06,j>0?.45:.77,j>0?.177:-.47],.029,j>0?ink:yellow)
     if(j>0)tube([k*.078,.32,z],[k*.091,.723,.37],.021,metal)
   }
   const mudguard=new T.TorusGeometry(.322,.03,6,20,pi*.79)
   add(mudguard,0,.32,z,1,1,2.05,yellow,'basic',pi/2,0,.33)
 }
 box(0,.294,.014,.283,.135,.677,yellow)
 box(0,.375,.014,.276,.04,.642,black)
 for(let i=-3;i<=3;i++)box(0,.398,i*.047,.222,.01,.014,0x424a54)
 tube([0,.284,-.211],[0,.766,-.473],.081,yellow)
 tube([0,.3,.211],[0,.72,.349],.078,yellow)
 box(0,.512,.301,.245,.384,.279,ink,'basic',0,.15)
 for(const j of side){
   box(j*.127,.54,.307,.018,.205,.266,yellow)
   box(j*.137,.543,.307,.009,.126,.034,ink,'basic',0,-.42)
 }
 tube([0,.608,.34],[0,.845,.34],.046,black)
 dot(0,.838,.384,.188,.074,.254,black)
 dot(0,.832,.226,.101,.05,.174,black)
 box(0,.696,.625,.302,.065,.426,yellow)
 box(0,.726,.689,.281,.037,.291,ink)
 box(0,.668,.852,.152,.074,.034,0xe64d2d)
 for(let j of side)tube([j*.1,.696,.787],[j*.085,.323,.555],.016,metal)
 // Front fairing, light, brake cables and swept bars
 tube([0,.652,-.475],[0,1.128,-.418],.049,ink)
 box(0,.885,-.462,.131,.317,.141,yellow,'basic',0,.065)
 for(const j of side){
   tube([0,1.132,-.43],[j*.198,1.173,-.404],.024,ink)
   tube([j*.198,1.173,-.404],[j*.354,1.173,-.368],.033,black)
   tube([j*.184,1.169,-.406],[j*.209,1.171,-.401],.039,yellow)
   tube([j*.177,1.17,-.412],[j*.237,1.154,-.49],.014,metal)
   tube([j*.237,1.154,-.49],[j*.34,1.154,-.471],.012,metal)
   tube([j*.179,1.15,-.423],[j*.156,.997,-.538],.006,black)
   tube([j*.156,.997,-.538],[0,.88,-.52],.006,black)
 }
 dot(0,1.124,-.445,.147,.105,.103,yellow)
 tube([0,1.127,-.511],[0,1.127,-.561],.08,ink)
 tube([0,1.127,-.561],[0,1.127,-.574],.065,0xfff5c9)
 box(0,1.163,-.386,.226,.148,.08,black,'basic',0,-.53)
 // Open wire basket with yellow identification plate
 box(0,.731,-.696,.371,.029,.302,ink)
 for(const j of side){
   for(let i=0;i<9;i++){
     const q=i/8-.5
     tube([q*.36,.727,-.698+j*.144],[q*.431,.984,-.698+j*.179],.007,ink)
     tube([j*.18,.727,-.698+q*.292],[j*.216,.984,-.698+q*.36],.007,ink)
   }
   for(let i=0;i<=2;i++){
     const a=.18+i*.018,b=.145+i*.017,y=.736+i*.124
     box(j*a,y,-.698,.019,.017,b*2+.012,ink)
     box(0,y,-.698+j*b,a*2+.012,.017,.019,ink)
   }
 }
 box(0,.86,-.88,.338,.163,.025,yellow)
 art(0,.857,-.895,.316,.149,'bike-plate',(c,w,h)=>{
   c.fillStyle='#202830';c.font='900 66px '+font;c.textBaseline='middle';c.textAlign='center';c.fillText('小黄车',w/2,h*.47)
 },pi,256,120)
 finish()
 for(const m of scene.children.slice(start))frame.add(m)
 const rows=[]
 for(const s of stations){
   const {X,Z,nx,nz}=s,a=Math.atan2(nx,nz)
   const pos=(u,v)=>[X+nz*u+nx*v,Z-nx*u+nz*v]
   const rect=(u,v,w,d,col,h)=>{
     const [x,z]=pos(u,v);ground(x,z,nx?d:w,nx?w:d,'basic',col,h)
   }
   rect(0,0,5.34,2.44,0x536765,.041)
   rect(0,0,5.16,2.27,0x415957,.045)
   for(let j=0;j<=5;j++)rect((j-2.5)*1.02,0,.038,2.26,yellow,.052)
   for(const k of side)rect(0,k*1.115,5.17,.044,yellow,.052)
   hit(X,Z,nx?1.89:5.04,nx?5.04:1.89)
   for(let i=-2;i<=2;i++){
     const [x,z]=pos(i*1.02,0),bike=frame.clone()
     bike.position.set(x,.032,z);bike.rotation.y=a+pi+.25
     scene.add(bike);rows.push({bike,s,x,z})
   }
   for(let u of [-1.58,1.58]){
     const [x,z]=pos(u,-1.03)
     pole(x,1.27,z,.043,2.56,ink)
     pole(x,.16,z,.093,.31,ink)
   }
   const [x,z]=pos(0,-1.03)
   box(x,2.16,z,4.08,.84,.11,black,'basic',a)
   for(const j of side)art(x+.062*j*nx,2.16,z+.062*j*nz,4,.771,s.id+'-sign',(c,w,h)=>{
     c.fillStyle='#ffca14';c.fillRect(0,0,w,h)
     c.fillStyle='#202a2d';c.fillRect(14,14,164,h-28)
     c.fillStyle='#ffce23';c.beginPath();for(const [x,y] of [[104,30],[51,108],[92,108],[73,167],[142,82],[104,82],[132,30]])c.lineTo(x,y);c.fill()
     c.textBaseline='middle';c.textAlign='center';c.fillStyle='#172a2b'
     c.font='900 93px '+font;c.fillText('共享电动车',442,h*.48)
     c.fillRect(707,43,4,h-86);c.font='bold 73px '+font;c.fillText(s.name.replace('电动车',''),858,h*.49,263)
   },j===1?a:a+pi,1024,198)
 }
 // Active bike uses the same model. Local +Z points to the tail.
 // Static shadows are only refreshed on a zone change. Give the moving
 // vehicle a contact shadow instead of leaving a silhouette at its origin.
 for(const m of frame.children)m.castShadow=false
 const shade=new T.Mesh(new T.PlaneGeometry(1.07,2.25),new T.MeshBasicMaterial({
   map:tex(32,64,(c,w,h)=>{
     c.scale(1,2)
     const grad=c.createRadialGradient(16,16,0,16,16,16)
     grad.addColorStop(0,'#121e2590');grad.addColorStop(1,'#121e2500')
     c.fillStyle=grad;c.fillRect(0,0,32,32)
   }),transparent:true,depthWrite:false
 }))
 shade.rotation.x=-pi/2;shade.position.y=.056;frame.add(shade)
 const lcd=tex(320,184,()=>{})
 const display=new T.Mesh(new T.PlaneGeometry(.211,.124),new T.MeshBasicMaterial({map:lcd}))
 display.position.set(0,1.186,-.347);display.rotation.x=-.53
 frame.add(display);frame.visible=false;scene.add(frame)
 let saved=null,prev=-1
 function release(){
   if(saved)saved.bike.visible=true
   saved=null;frame.visible=false;render.shadowMap.needsUpdate=true
 }
 function borrow(s,p){
   release()
   saved=rows.filter(r=>r.s===s).sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z))[0]
   saved.bike.visible=false;frame.visible=true;render.shadowMap.needsUpdate=true
 }
 function pose(x,z,yaw,kph,lean=0){
   frame.position.set(x,.022,z);frame.rotation.set(0,-yaw,lean,'YXZ')
   if(kph===prev)return
   prev=kph
   const c=lcd.image.getContext('2d')
   c.fillStyle='#101e24';c.fillRect(0,0,320,184)
   c.textAlign='center';c.textBaseline='middle'
   c.fillStyle='#fdffff';c.font='bold 120px monospace';c.fillText(String(kph).padStart(2,'0'),119,89)
   c.fillStyle='#87f8d0';for(let i=0;i<5;i++)c.fillRect(212+i*15,42,11,24)
   c.fillStyle='#d4eeec';c.font='bold 27px sans-serif';c.fillText('km/h',247,110)
   lcd.needsUpdate=true
 }
 return {borrow,pose,release,frame}
}

// Driving is independent of the render rate. Sample both wheels as well
// as the rider, and subdivide each frame to stop before narrow obstacles.
export function drive(p,yaw,v,dt,throttle,steer,brake,blocked){
 let traveled=0,steps=Math.max(1,Math.ceil(dt/.012)),h=dt/steps,turn=0
 for(let i=0;i<steps;i++){
   const goal=brake?0:throttle*(throttle<0?2.4:10.2)
   const rate=brake?25:goal*v<0?17:goal===0?10.7:7.6
   v+=Math.max(-rate*h,Math.min(rate*h,goal-v))
   turn=steer*(2.04-.048*Math.abs(v))
   const next=yaw+turn*h,dx=Math.sin(next),dz=-Math.cos(next)
   const X=p.x+dx*v*h,Z=p.z+dz*v*h
   const clear=(x,z)=>!blocked(x,z,.405)&&!blocked(x+.93*dx,z+.93*dz,.31)&&!blocked(x-.52*dx,z-.52*dz,.29)
   if(clear(X,Z)){p.x=X;p.z=Z;traveled+=Math.abs(v)*h}
   else if(clear(p.x,p.z)){v=0}
   else if(!blocked(X,Z,.405)&&v<0){p.x=X;p.z=Z}
   else v=0
   yaw=next
 }
 return {yaw,v,traveled,turn}
}
