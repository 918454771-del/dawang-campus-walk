import {buildLivingArea} from './living.js'
import * as T from './three.js'
import {random,tex,canopy,glassTex,pavement,star,font,serif,crest,skyWorld} from './materials.js'
const P=Math.PI,V=T.Vector3,R=random(401),rr=(a,b)=>a+(b-a)*R(),pick=a=>a[Math.floor(R()*a.length)]
const unit=new T.BoxGeometry(1,1,1), panel=new T.PlaneGeometry(1,1), ball=new T.SphereGeometry(1,10,7),lump=new T.IcosahedronGeometry(1,0)
export const obstacles=[],layout=[],trees=[],actors=[],lights=[]
import {buildings,parking,beds,secondaryGates,roadLines,fence,fieldDoors,waterAt,lake,runCourse} from './plan.js'
export const limit={l:-301,r:94,t:-242,b:32}
export function blocked(x,z,r=.36){
 if(x<limit.l+r||x>limit.r-r||z<limit.t+r||z>limit.b-r)return true
 if(waterAt(x,z,r))return true
 for(const a of obstacles)if(x>a[0]-r&&z>a[1]-r&&x<a[2]+r&&z<a[3]+r)return true
 return false
}
export function createWorld(scene,render,low){
 const sky=skyWorld(scene),hemi=new T.HemisphereLight(0xe3f2ff,0xf2dbc4,1.82)
 const sun=new T.DirectionalLight(0xfff0d6,2.45)
 scene.add(hemi,sun,sun.target)
 render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap
 render.shadowMap.autoUpdate=false
 sun.castShadow=true;sun.shadow.mapSize.setScalar(low?2048:3072)
 Object.assign(sun.shadow.camera,{left:-44,right:44,bottom:-39,top:39,near:2,far:210})
 sun.shadow.normalBias=.026;sun.shadow.bias=-.00017
 const shadowCentre=new V(500,0,500)
 let evening=false
 function moveLight(x,z,force=false){
 if(!force&&Math.hypot(x-shadowCentre.x,z-shadowCentre.z)<21)return
 shadowCentre.set(x,0,z);sun.target.position.copy(shadowCentre)
 sun.position.set(x-66,evening?42:80,z+52)
 render.shadowMap.needsUpdate=true
 }
 moveLight(0,4)
 function light(on,x,z){
 evening=on;hemi.color.set(on?0xabbfe7:0xe3f2ff);hemi.intensity=on?1.29:1.82
 hemi.groundColor.set(on?0xbe9492:0xf2dbc4)
 sun.color.set(on?0xffac63:0xfff0d6);sun.intensity=on?2.17:2.45
 sky.uniforms.eve.value=+on;scene.fog.color.set(on?0xffceac:0xd8e8ef)
 lights.forEach(l=>l.color.set(on?0xffda8a:l.userData.day))
 moveLight(x,z,true)
 }
 scene.fog=new T.FogExp2(0xd8e8ef,.0084)
 const meshMat=(opt)=>new T.MeshLambertMaterial(opt)
 const mats={}
 for(let id of ['tile','stone','road','grass']){
 mats[id]=meshMat({map:pavement(id),vertexColors:true})}
 mats.basic=meshMat({vertexColors:true});mats.hedge=meshMat({map:mats.grass.map,vertexColors:true})
 mats.glass=meshMat({map:glassTex(),vertexColors:true})
 mats.leaf=meshMat({map:canopy(),alphaTest:.47,vertexColors:true,side:T.DoubleSide})
 mats.leaf.shadowSide=T.DoubleSide;mats.leaf.map.anisotropy=1
 mats.lamp=new T.MeshBasicMaterial({color:0xfff8d9,vertexColors:true})
 mats.lamp.userData.day=0xfff8d9;lights.push(mats.lamp)
 const batches=new Map(),o=new T.Object3D(),v=new V(),n=new V(),color=new T.Color(),normalMat=new T.Matrix3()
 function add(geo,x,y,z,sx,sy,sz,col,m='basic',ry=0,rx=0,rz=0,q=null){
 const mat=mats[m]||m
 const zone=(typeof m==='string' && (m==='leaf'||m==='basic'||m==='stone'||m==='glass'||m==='hedge'))? mat.id+'-'+Math.floor((x+19)/38)+'-'+Math.floor((z+12)/34):mat
 let a=batches.get(zone)
 if(!a){a={p:[],n:[],uv:[],c:[],i:[]};a.mat=mat;batches.set(zone,a)}
 o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz,'YXZ');if(q)o.quaternion.copy(q)
 o.updateMatrix();normalMat.getNormalMatrix(o.matrix);color.set(col)
 const base=a.p.length/3,{position,normal,uv}=geo.attributes
 for(let i=0;i<position.count;i++){
 v.fromBufferAttribute(position,i).applyMatrix4(o.matrix);n.fromBufferAttribute(normal,i).applyNormalMatrix(normalMat)
 a.p.push(v.x,v.y,v.z)
 if(m=='leaf'){
 n.set(n.x*.29,.63+Math.abs(n.y)*.23,n.z*.29).normalize()
 }
 a.n.push(n.x,n.y,n.z)
 const shade=(m=='leaf'?(uv.getY(i)*.51+.65):1)
 a.c.push(color.r*shade,color.g*shade,color.b*shade)
 if(m=='tile'||m=='stone'||m=='road'||m=='grass'||m=='hedge'){
 const s=m=='tile'?6.4:m=='grass'?5:m=='stone'?4.4:m=='hedge'?1.4:6
 if(Math.abs(n.y)>.7)a.uv.push(v.x/s,v.z/s)
 else a.uv.push((Math.abs(n.x)>.71?v.z:v.x)/s,v.y/s)
 }else a.uv.push(uv?uv.getX(i):0,uv?uv.getY(i):0)
 }
 if(geo.index){for(let index of geo.index.array)a.i.push(index+base)}
 else for(let i=0;i<position.count;i++)a.i.push(base+i)
 }
 function finish(){
 for(let [zone,a] of batches){const mat=a.mat
 const geo=new T.BufferGeometry()
 for(let [attr,arr,size] of [['position',a.p,3],['normal',a.n,3],['color',a.c,3],['uv',a.uv,2]])geo.setAttribute(attr,new T.Float32BufferAttribute(arr,size))
 geo.setIndex(a.i)
 const mesh=new T.Mesh(geo,mat);mesh.castShadow=![mats.tile,mats.grass,mats.road,mats.glass,mats.lamp].includes(mat)&&!mat.userData.noShadow
 mesh.receiveShadow=mat!==mats.lamp && mat!==mats.leaf;scene.add(mesh);batches.delete(zone)
 }}
 function box(x,y,z,w,h,d,c,m='basic',ry=0,rx=0,rz=0){add(unit,x,y,z,w,h,d,c,m,ry,rx,rz)}
 function ground(x,z,w,d,m,c=0xffffff,y=.01){add(panel,x,y,z,w,d,1,c,m,0,-P/2)}
 function hit(x,z,w,d){obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])}
 function map(x,z,w,d,type='building'){layout.push({x,z,w,d,type})}
 const cylinders={}
 function cylinder(s,ratio=1){const id=s+','+ratio;return cylinders[id]||(cylinders[id]=new T.CylinderGeometry(ratio,1,1,s))}
 function pole(x,y,z,r,h,c,ratio=1,s=10){add(cylinder(s,ratio),x,y,z,r,h,r,c)}
 function rod(A,B,r,c,s=7,ratio=1){
 const vec=new V(...B).sub(new V(...A)),len=vec.length()
 const mid=vec.clone().multiplyScalar(.5).add(new V(...A))
 add(cylinder(s,ratio),mid.x,mid.y,mid.z,r,len,r,c,'basic',0,0,0,new T.Quaternion().setFromUnitVectors(new V(0,1,0),vec.normalize()))
 }
 function dot(x,y,z,a,b,d,c,geo=ball){add(geo,x,y,z,a,b,d,c)}
 const signs=new Map()
 function art(x,y,z,w,h,key,draw,yaw=0,res=1024,H=0){
 let m=signs.get(key)
 if(!m){
 m=meshMat({map:tex(res,H||Math.max(64,Math.round(res*h/w)),draw),alphaTest:.36,side:T.DoubleSide,vertexColors:true})
 m.userData.noShadow=true;signs.set(key,m)}
 add(panel,x,y,z,w,h,1,0xffffff,m,yaw)
 }
 function text(x,y,z,w,h,str,ink='#342b26',bg='',yaw=0,f=font,k=.78){
 art(x,y,z,w,h,str+ink+bg,(c,W,H)=>{
 if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink
 c.font='bold '+Math.floor(H*k)+'px '+f;c.fillText(str,W/2,H*.48,W*.96)
 },yaw,str.length>9?1536:512)
 }
 const milk=0xfff6e4,sand=0xead5b5,stone=0xffebce,flint=0xc7ab8e,grey=0x79766d,iron=0x293940,bronze=0x725a42,gold=0xe9bb61,tile=0xddd4bd,blue=0x17657a
 function path(x,z,w,d,kind='tile',h=.006,c=0xffffff){ground(x,z,w,d,kind,c,h);map(x,z,w,d,kind)}
 ground(-97,-100,850,770,'grass',0xd7e7ce,-.04)
 const stretches=[]
 for(const [w,pts] of roadLines){
   const curve=new T.CatmullRomCurve3(pts.map(([x,z])=>new V(x,0,z)),pts.length===49)
   if(pts.length===49)curve.points.pop()
   const pt=curve.getPoints(pts.length===49?112:pts.length===2?1:pts.length*6)
   layout.push({type:'roadline',points:pt.map(p=>[p.x,p.z]),w})
   for(let i=1;i<pt.length;i++){
     const a=pt[i-1],b=pt[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),rot=-Math.atan2(dz,dx)
     stretches.push([a.x,a.z,dx,dz,len,w])
     add(panel,a.x+dx/2,-.011,a.z+dz/2,len+.76,w+1.2,1,0xf3efe8,'tile',rot,-P/2)
     add(panel,a.x+dx/2,.002,a.z+dz/2,len+.65,w,1,0xf0f3f2,'road',rot,-P/2)
   }
 }
 function onPath(x,z,pad=0){
   return stretches.some(([a,b,dx,dz,len,w])=>{
    if(Math.abs(x-a)>len+w+pad||Math.abs(z-b)>len+w+pad)return false
    let t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(len*len)))
    return (x-a-t*dx)**2+(z-b-t*dz)**2<(pad+w/2)**2
   })
 }
 path(0,-9,19,16,'tile',.001)
 for(let [x,z,w,d] of parking){
   path(x,z,w,d,'road',.02,0xd6d6d4)
   const hor=w>d
   for(let i=0;i<=Math.floor(Math.max(w,d)/2.8);i++){
     let X=hor?x-w/2+i*2.8:x,Z=hor?z:z-d/2+i*2.8
     ground(X,Z,hor?.12:4.7,hor?4.7:.12,'basic',0xf9efcc,.034)
   }
   const X=x-w/2+.36,Z=z-d/2+.45
   pole(X,1.28,Z,.055,2.56,iron)
   text(X,2.36,Z+.066,1.15,1.15,'P','#fff','#1969a4')
 }
 path(0,14,66,31,'tile')
 path(0,24,116,10,'road',.012)
 path(0,6,12,25.99,'road',.016,0xeeeeec)
 for(let k of [-1,1]){
 for(let x of [6.04,6.25])ground(k*x,6,.1,25,'basic',0xfff1c7,.028)
 for(let z=1;z<19;z+=2)box(6.55*k,.075,z,.32,.15,1.975,0xd7d2c8,'stone')
 for(let z of [19.2,28.8])ground(k*30,z,48,.15,'basic',0xe9e5dc,.025)
 for(let i=0;i<12;i++)ground(k*(i*4+8),24,2.2,.16,'basic',0xffde7e,.03)
 }
 for(let x=-5.5;x<6;x+=1.1){ground(x,14,.56,3.6,'basic',0xf7f3ea,.03);ground(x,24,.58,9.8,'basic',0xf7f3ea,.03)}
 for(let z of [11.5,16.55])ground(0,z,11.9,.19,'basic',0xf7f3e8,.03)
 // The east entrance, a flat central lintel and paired rounded arcades
 function ledge(x,y,z,w,d,scale=1){
 for(const [dy,h,s,b] of [[0,.13,.02,flint],[.14,.13,.18,stone],[.28,.12,.31,sand],[.415,.16,.55,milk],[.545,.1,.37,flint],[.64,.12,.58,stone]])
 box(x,y+dy*scale,z,w+s*scale,h*scale,d+s*scale,b,'stone')
 }
 function pillar(x,z,h,w,d,flute=false){
 box(x,h/2,z,w,h,d,stone,'stone')
 box(x,.44,z,w+.23,.88,d+.23,flint,'stone')
 for(let [dy,hi,ex,c] of [[.12,.23,.5,grey],[.81,.14,.35,sand],[.98,.17,.2,milk],[h-.31,.15,.14,sand],[h-.1,.2,.28,stone]]){
 box(x,dy,z,w+ex,hi,d+ex,c,'stone')}
 if(flute){
 for(let k of [-1,1]){
 const zz=z+k*(d/2+.09),a=w*.242
 for(let xx of [x-a,x+a]){
 pole(xx,h/2+.27,zz,.38,h-1.48,milk,.91,18)
 for(let [y,r,h1,c] of [[1.08,.48,.2,stone],[1.23,.43,.1,milk],[h-.72,.42,.12,flint],[h-.57,.48,.21,sand],[h-.39,.54,.16,milk]])pole(xx,y,zz,r,h1,c,1,16)
 for(let i=-3;i<=3;i++){
 let q=i*.41;pole(xx+Math.sin(q)*.358,h/2+.29,zz+k*Math.cos(q)*.358,.022,h-2.14,sand,1,5)}
 }
 }
 }else{
 for(let i=1.5;i<h-.32;i+=.55)box(x,i,z,w+.02,.024,d+.02,0xc1a689)
 }
 hit(x,z,w+.2,d+.3)
 }
 function arch(x,z,r,b,H,d){
 const sh=new T.Shape();sh.moveTo(-r,H);sh.lineTo(-r,b)
 for(let i=0;i<=24;i++){let a=P*i/24;sh.lineTo(-r*Math.cos(a),b+r*Math.sin(a))}
 sh.lineTo(r,H);sh.lineTo(-r,H)
 add(new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false}),x,0,z-d/2,1,1,1,stone,'stone')
 for(let k of [-1,1]){
 const zz=z+k*d/2
 for(let j=0;j<23;j++){
 const a=P*(j+.5)/23
 box(x+Math.cos(a)*(r+.13),b+Math.sin(a)*(r+.13),zz,.26,P*(r+.1)/23-.009,.24,j%2?sand:milk,'stone',0,0,a)
 }
 box(x,b+r+.16,zz,.44,.55,.38,milk,'stone')
 }
 }
 for(let k of [-1,1]){
 const x=k*8.25
 pillar(x,0,7.6,3.4,4.4,true)
 ledge(x,7.54,0,3.84,4.9)
 box(x,8.69,0,3.63,1.02,4.58,sand,'stone')
 ledge(x,9.16,0,3.75,4.66,.92)
 box(x,9.94,0,3.46,.38,4.4,stone,'stone')
 box(x,10.14,0,3.76,.16,4.62,milk,'stone')
 for(let j of [-1,1]){
 box(x,8.7,j*2.32,2.95,.77,.12,stone,'stone')
 for(let i=-3;i<=3;i++)box(x+.348*i,8.7,j*2.411,.24,.24,.08,flint,'basic',0,0,P/4)
 }
 for(let i=0;i<3;i++){
 const cx=(10.03+3.6*(i+1))*k
 pillar(cx,0,5.65,.92,2.96)
 arch(cx-k*1.8,0,1.36,3.03,5.38,2.64)
 box(cx-1.8*k,5.12,0,3.6,.48,3.05,stone,'stone')
 ledge(cx-1.8*k,5.31,0,3.63,3.1,.68)
 }
 pillar(k*22,0,6.6,2.1,3.72)
 ledge(k*22,6.46,0,2.25,3.8,.7)
 box(k*22,7.06,0,2.25,.25,3.85,milk,'stone')
 for(let xx of [11.83,15.43,19.03]){
 let x=k*xx
 box(x,1.16,-.68,2.69,2.36,.11,0x44575b,'glass')
 for(let p of [-1,0,1])box(x+p*1.23,1.17,-.57,.075,2.34,.12,iron)
 box(x,2.28,-.56,2.64,.1,.14,iron)
 hit(x,-.61,2.68,.2)
 }
 map(k*15,0,17,4)
 for(let i=0;i<13;i++){
 const xx=k*(5.05+i*.108)
 rod([xx,.22,-1.75],[xx+.15*k,1.09,-.94],.028,iron)
 rod([xx,1.09,-1.75],[xx+.15*k,.22,-.94],.028,grey)
 }
 box(k*5.8,.65,-1.39,1.48,.1,.83,grey);box(k*5,.59,-1.39,.37,1.16,.85,iron)
 box(k*5,.84,-.95,.28,.27,.04,0x91bca6)
 hit(k*5.74,-1.39,1.83,.9)
 }
 box(0,7.41,0,13.14,2.2,3.88,stone,'stone')
 box(0,6.27,0,13.14,.24,4.05,milk,'stone')
 ledge(0,8.4,0,13.5,4.28,1.12)
 box(0,9.42,0,14,.5,4.48,sand,'stone')
 box(0,9.67,0,14.5,.19,4.78,milk,'stone')
 for(let i=-13;i<=13;i++)for(let k of [-1,1])box(i*.467,8.44,k*2.08,.21,.21,.38,0xfff0d5)
 for(let k of [-1,1]){
 const a=k==1?0:P
 art(0,7.55,k*2.14,12.04,1.495,'school',(c,W,H)=>{
 c.textBaseline='middle';c.textAlign='center';c.font='900 '+Math.round(.645*H)+'px '+serif
 const name='广东工商职业技术大学'
 ;[...name].forEach((t,i)=>{
 let x=W*(.061+i*.0976)
 c.fillStyle='#79533e';c.shadowColor='#674130ad';c.shadowBlur=6;c.shadowOffsetX=5;c.shadowOffsetY=7;c.fillText(t,x,H*.395)
 c.shadowColor='transparent';c.fillStyle='#992a21';c.fillText(t,x-2,H*.395-3)
 })
 c.font='bold '+H*.145+'px Georgia,serif';c.fillStyle='#633e2c'
 c.fillText('GUANGDONG BUSINESS AND TECHNOLOGY UNIVERSITY',W/2,H*.891,W*.84)
 },a,2048)
 box(0,9.84,k*1.96,3.65,1.08,.46,stone,'stone')
 box(0,10.38,k*1.96,3.89,.15,.58,milk,'stone')
 art(0,10.22,k*2.56,1.63,1.63,'logo',crest,a,256)
 for(let i=1;i<=3;i++)for(let j of [-1,1])box(j*(.77+i*.26),9.88,k*2.2,.18,.9-i*.18,.12,flint)
 }
 art(8.25,4.08,2.3,.82,4.07,'campus',(c,w,h)=>{
 c.fillStyle='#edcd9b';c.fillRect(0,0,w,h)
 c.strokeStyle='#9b6638';c.lineWidth=6;c.strokeRect(11,11,w-22,h-22);c.fillStyle='#653519';c.font='bold 206px '+serif;c.textAlign='center';[...'大旺校区'].forEach((t,i)=>c.fillText(t,128,264+i*255))
 },0,256,1280)
 pole(0,11.99,0,.047,5.5,grey);dot(0,14.78,0,.1,.1,.1,gold)
 const flagMap=tex(480,320,(c,w,h)=>{c.fillStyle='#e62318';c.fillRect(0,0,w,h);c.fillStyle='#fed637';star(c,80,80,48,0)
 for(let [x,y] of [[160,32],[192,64],[192,112],[160,144]])star(c,x,y,16,Math.atan2(80-x,y-80))})
 const flag=new T.Mesh(new T.PlaneGeometry(2.76,1.84,18,4),meshMat({map:flagMap,side:T.DoubleSide}));flag.position.set(1.38,13.57,0);scene.add(flag)
 // Four aligned teaching blocks. Open entrances on both long facades,
 // with a level cross-passage from the lakeside to the sports & dormitory side.
 function teachingBlock([x,z,w,d,floors,name,kind]){
   const H=floors*3.36+.3,number=+name.match(/\d+/)[0],teal=0x205f68
   map(x,z,w,d)
   box(x,.035,z,w,.075,d,0xf2efe5,'tile')
   box(x,(H+5.94)/2,z,w,H-5.94,d,0xf7efdf,'stone')
   for(let k of [-1,1]){
     let Z=z+k*d/2
     box(x,2.98,Z,w,5.98,.32,0xf7efdf,'stone');hit(x,Z,w,.32)
     for(let f=0;f<floors;f++){
       for(let n=-5;n<=5;n++){
         let X=x+n*3.53,Y=1.78+f*3.36
         box(X,Y,Z+k*.19,2.6,1.94,.12,0x55666a)
         box(X,Y,Z+k*.264,2.49,1.84,.05,0xc6e0e5,'glass')
         box(X,Y,Z+k*.3,.09,1.84,.054,milk)
         box(X,Y+.42,Z+k*.3,2.58,.075,.054,milk)
         box(X,Y-1.02,Z+k*.26,2.81,.13,.42,0xe7d8c1)
       }
     }
     const X=x+k*w/2,A=k*P/2
     for(const j of [-1,1]){
       const zz=z+j*(d/4+1.38)
       box(X,3,zz,.34,6,d/2-2.76,0xf4ede0,'stone')
       hit(X,zz,.34,d/2-2.76)
       box(X+.24*k,2.07,zz,.15,2.69,d/2-3.62,0x9cbdc5,'glass')
       for(let i=-3;i<=3;i++)box(X+.34*k,2.07,zz+i*1.43,.081,2.81,.102,milk)
       box(X+k*.23,H/2,z+j*(d/2-.33),.65,H,.79,0xcba990,'stone')
       box(X+.28*k,3,z+j*2.84,.88,6,.36,0x9e7156)
       // The glass door leaves stay open against the sides of the entrance.
       box(X+.73*k,1.72,z+j*2.58,1.69,3.36,.09,0x9fc1c8,'glass')
       box(X+1.54*k,1.72,z+j*2.58,.08,3.44,.12,iron)
       box(X+1.33*k,1.27,z+j*2.46,.065,.62,.08,0xefbf62)
       box(X+2.68*k,1.87,z+4.5*j,.72,3.78,.72,0xe0caad,'stone')
       hit(X+2.68*k,z+4.5*j,.76,.76)
       box(X+k*.53,H/2+2.21,z+j*5.43,1.1,H-3.91,.73,0xab6944)
     }
     box(X,4.7,z,.34,2.62,5.54,stone)
     path(X+k*3.92,z,8.12,11.92,'tile',.072,0xf3eedc)
     box(X+1.56*k,3.8,z,3.76,.31,11.51,0xe3d7be)
     box(X+3.4*k,4.34,z,.3,1.32,11.56,teal)
     box(X+1.62*k,5.05,z,4.04,.18,11.8,stone)
     text(X+3.57*k,4.36,z,9.83,1.04,name,'#fff2ca','',A,serif,.93)
     text(X+.2*k,3.61,z,5.04,.46,k===1?'月亮湖侧　入口':'运动区侧　入口','#fff','#355251',A)
     text(X-.24*k,3.62,z,5.04,.55,k===1?'出门往月亮湖':'出门往宿舍区、运动场','#fff','#23564d',-A)
     for(let f=1;f<floors;f++){
       let Y=1.83+f*3.36
       for(let n=-4;n<=4;n++){
         if(Math.abs(n)<=1)continue
         const zz=z+n*3.17
         box(X+.27*k,Y,zz,.19,2.06,2.57,0x91afb5,'glass')
         box(X+.39*k,Y,zz,.095,2.1,.096,milk)
         box(X+.39*k,Y+.49,zz,.096,.082,2.6,milk)
       }
     }
     box(X+.18*k,11.13,z,.43,11.64,9.69,0x94b8c1,'glass')
     for(let i=-4;i<=4;i++)box(X+.44*k,11.18,z+i*1.17,.128,11.61,.085,milk)
     box(X+.68*k,11.98,z,.46,5.33,4.78,teal)
     text(X+.925*k,12.14,z,4.28,4.21,'0'+number,'#fff1cd','',A)
     ground(x,z+k*2.06,w,.09,'basic',0xa6947f,.087)
     for(let j=-2;j<=2;j++)box(x+j*7,5.82,z+6.43*k,3.22,.096,.48,0xffffff,'lamp')
   }
   for(let f=1;f<=floors;f++){
     box(x,f*3.36-.06,z,w+.85,.147,d+.77,0xdabca3)
     box(x,f*3.36+.08,z,w+.95,.121,d+.87,milk)
   }
   box(x,H+.27,z,w+.95,.64,d+.96,milk,'stone')
   box(x,H+1.21,z,11,1.26,6,0xcbb8a1,'stone')
   box(x,H+1.91,z,11.49,.19,6.49,grey)
   for(let n=-2;n<=2;n++)box(x+7.38*n,3.13,z,3.08,.068,.45,0xffffff,'lamp')
   if(kind==='class')classroom(x,z-6)
   if(kind==='plant')robotRoom(x,z-8)
   if(kind==='teaching'){
     for(let s of [-1,1]){
       const base=z+8.8*s
       for(let j=-2;j<=2;j++){
         if(j===0)continue
         box(x+5.74*j,.48,base,4.18,.92,1.85,0xb3a497)
         box(x+5.74*j,.99,base,4.37,.12,1.99,0x725444);hit(x+5.74*j,base,4.25,1.9)
         box(x+5.74*j,1.56,base,1.38,.87,.21,iron)
         box(x+5.74*j,1.58,base-s*.12,1.29,.72,.04,0x4f8e95)
       }
     }
     box(x,1.65,z-4.25,6.45,3.31,.29,teal);hit(x,z-4.25,6.45,.33)
     text(x,2.08,z-4.079,5.24,.87,number===3?'机械臂实训':'齿轮传动','#fff3d7','')
     text(x,1.09,z-4.076,5.77,.49,number===3?'教学实训楼 2 栋　→':'教学实训楼 1 栋　→','#fcf8cc','')
   }
 }

 function classroom(x,z){
 const d=18,w=37
 box(x,1.76,z-d/2+.19,7,1.84,.11,bronze)
 art(x,1.76,z-d/2+.264,6.87,1.72,'blackboard',(c,W,H)=>{
 c.fillStyle='#164c46';c.fillRect(0,0,W,H);c.fillStyle='#ededdc';c.font='bold 45px '+serif
 c.fillText('机械设计     /     齿轮传动',48,67)
 c.font='italic 37px Georgia';c.fillText('i  =  n₁ / n₂  =  z₂ / z₁',87,146);c.fillText('z₁ = 20      z₂ = 80',87,209)
 for(const [x,r,n] of [[728,42,12],[850,78,24]]){c.strokeStyle='#f2eee8';c.lineWidth=3;c.beginPath()
 for(let j=0;j<=n*4;j++){let a=j*P/(n*2),d=r+(j%4<2?7:0);c.lineTo(x+d*Math.sin(a),125+d*Math.cos(a))}c.closePath();c.stroke()
 c.beginPath();c.arc(x,125,r/3,0,P*2);c.stroke()}
 })
 for(let i=-3;i<=3;i++)for(let j=0;j<4;j++){
 if(i==0)continue
 const a=x+3.33*i,b=z-3.72+j*1.9
 box(a,.81,b,2.64,.083,.63,0xc29158)
 hit(a,b+.21,2.64,1.22)
 for(let k of [-1,1]){
 box(a+k*1.12,.446,b,.082,.74,.53,0x686d6c)
 box(a+k*.61,.49,b+.57,.87,.1,.43,0xcf9c58)
 box(a+k*.61,.76,b+.81,.86,.56,.071,0xbf8d52)
 box(a+k*.61,.29,b+.57,.13,.45,.22,iron)
 }}
 box(x,.24,z-d/2+.22,w,.33,.09,0x998577)
 for(let k of [-1,1]){
   box(x+5.75*k,1.85,z-d/2+.25,2.2,1.54,.11,0x685740)
   box(x+5.75*k,1.85,z-d/2+.32,2.1,1.47,.08,0xedebce)
   text(x+5.75*k,2.14,z-d/2+.373,1.8,.34,k>0?'笃 学 力 行':'博 学 求 真','#884a31','',0,serif,.88)
   text(x+5.75*k,1.59,z-d/2+.373,1.9,.23,k>0?'知行合一，学以致用':'学而不思则罔，思而不学则殆','#304547')
   for(let j=0;j<3;j++)box(x+5.75*k,1.46-.062*j,z-d/2+.379,1.68,.015,.007,0x968570)
 }
 for(let i=-2;i<=2;i++)for(let j of [-3,0,3]){
   box(x+i*5,3.006,z+j,2.73,.065,.43,0xa7a59f)
   box(x+i*5,2.96,z+j,2.59,.042,.39,0xffffff,'lamp')
 }
 for(let i=0;i<12;i++){
   let xx=x+(i%2?1:-1)*(3.33+(i%3)*3.33)+.48
   let zz=z-3.72+Math.floor(i/3)*1.9
   box(xx,.884,zz,.44,.057,.292,[0x5c857d,0x426499,0xbd633d][i%3],'basic',.13)
   box(xx,.916,zz,.37,.017,.237,0xeee9d8,'basic',.13)
 }
 
 box(x,.61,z-6.8,2.32,1.1,.95,0x915d3e);hit(x,z-6.8,2.32,.95)
 box(x,1.19,z-6.8,2.54,.12,1.08,0xc28e5b)
 box(x-.38,1.269,z-6.8,.52,.047,.37,milk)

 for(const k of [-1,1])for(let i=0;i<6;i++){
  const X=x+k*(i*2.3+3.72)
  box(X,.54,z+14,1.91,1.04,.86,0x986948);hit(X,z+14,1.96,.89)
  box(X,1.12,z+14,2,.12,1.1,0xe1b675)
  box(X,1.51,z+14.22,1.07,.76,.14,iron)
  box(X,1.52,z+14.13,.97,.66,.05,0x467285)
 }
 }
 function robotRoom(x,z){
     text(x,2.17,z-7.55,14,1.37,'工业机器人教学工厂　 /　实训区','#eff9fc','#1b6377')
     box(x,2.71,z-7.65,17,5.41,.15,0x316873);hit(x,z-7.65,17,.15)
     for(const k of [-1,1]){
       for(let i=0;i<6;i++){
         pole(x+4.6*k,1.5,z+i*2.6-8,.069,3,iron)
         if(i===5)break
         box(x+4.6*k,1.54,z+i*2.6-6.7,.028,2.88,2.49,0xafc7c8,'glass')
         box(x+4.6*k,1.22,z+i*2.6-6.7,.11,.134,2.6,0xf6bd30)
       }
       hit(x+4.6*k,z-1.5,.16,13)
       for(let i=0;i<4;i++){
        const xx=x+k*9,zz=z+i*4-8
        box(xx,.53,zz,4,1,1.45,0x7b8b8d);hit(xx,zz,4,1.45)
        box(xx,1.32,zz,2.8,.59,1.18,0x356d7c)
        box(xx,1.38,zz+.6,1.28,.38,.07,0x263e40)
        box(xx+.94,1.38,zz+.65,.34,.15,.07,0xff8d24)
       }
       for(let i=0;i<14;i++)ground(x+k*3.58,z-7+i*.8,.17,.62,'basic',0xf4b335,.094)
     }

 }
 // Only the two tall residences have open badminton courtyards.
 function residence(num,x,z,w,d,F){
  const b=8.2,h=F*3.14,g=w/2-b
  const B=(u,y,v,a,s,c,color,m='basic')=>box(x+u,y,z+v,a,s,c,color,m)
  const wall=(u,v,a,c,building=false)=>{
    hit(x+u,z+v,a,c)
    if(building)map(x+u,z+v,a,c)
  }
  const label=(u,y,v,a,s,word,j,bg='')=>text(x+u,y,z+v,a,s,word,'#fff4d7',bg,j,serif,.85)
  const facade=0xf3dfc2,white=0xfff7e8,trim=0xdfc4a4,rail=0x414949
  const jade=num===9?0x205974:0x1d675e
  const cloth=[0xe7ddce,0x6684a1,0xeead4b,0xc46d64,0x548888,0x646179]
  const rnd=random(265+num)
  path(x,z,w+1,d+1,'tile',.031,0xfcebd0)
  for(let k of [-1,1]){
   const id=num,c=k*(b+g/2),inside=k*b,outside=k*w/2
   for(let j of [-1,1]){
    let vv=j*(d/4+1.25)
    B(c,1.74,vv,g,3.5,d/2-2.5,facade,'stone')
    wall(c,vv,g,d/2-2.5,true)
    B(c,.32,vv,g+.16,.64,d/2-2.4,0x9f8c76,'stone')
    for(let i=0;i<4;i++){
      let v=j*(2.5+(i+.5)*(d/2-2.5)/4)
      B(inside-.07*k,1.81,v,.19,2.27,2.7,0x635e54)
      B(inside-.19*k,1.83,v,.062,2.11,2.55,0xa3c8cb,'glass')
      B(inside-.24*k,1.82,v,.08,2.2,.085,white)
      B(outside+.12*k,1.8,v,.24,2.12,2.66,0xa0bdc9,'glass')
    }
   }
   B(c,(h+3.46)/2,0,g,h-3.46,d,facade,'stone')
   B(c,3.39,0,g*.61,.082,.42,0xffffff,'lamp')
   {
   B(outside+.16*k,4.17,0,.46,1.3,6.36,jade)
   label(outside+.405*k,4.17,0,5.7,.85,'学生公寓'+id+'栋',k*P/2)
   B(inside-1.56*k,4.12,0,.21,1.15,5.92,jade)
   label(inside-1.69*k,4.12,0,5.21,.76,id+' 栋',-k*P/2)
   }
   for(let n of [-1,1]){
     const v=n*(d/2-1.04)
     B(c,h/2,v,g+.51,h,1.87,0xe5c8a5,'stone')
     for(const s of [-1,1])B(c+s*(g/2-.42),h/2,v,.57,h,2.35,0xfff0d7)
     B(c,6.18,n*(d/2+.24),3.86,4.83,.39,jade)
     label(c,6.18,n*(d/2+.47),3.5,3.67,String(id),n>0?0:P)
   }
   for(let f=1;f<F;f++){
     let y=f*3.14+.29
     B(c,y,0,g+.73,.19,d+.55,0xe6c9a6)
     B(c,y+.12,0,g+.79,.1,d+.65,white)
     B(inside-.86*k,y,0,1.88,.21,d+.18,white)
     B(inside-1.7*k,y+.38,0,.14,.71,d,0xe6c5a0)
     B(inside-1.7*k,y+1.11,0,.085,.082,d,rail)
     for(let j=-5;j<=5;j++){
       let v=j*(d-3)/11
       const tint=rnd()<.37?0xa5bbba:0xc6d7d5
       B(outside+.083*k,y+1.65,v,.195,1.91,2.38,tint,'glass')
       B(outside+.217*k,y+1.65,v,.086,1.99,.085,white)
       B(outside+.205*k,y+2.14,v,.078,.073,2.52,white)
       B(outside+.21*k,y+.62,v,.45,.133,2.7,white)
       B(inside-.042*k,y+1.46,v-.64,.12,2.13,1.48,tint,'glass')
       B(inside-.083*k,y+1.26,v+.72,.19,2.5,.88,0x55797b)
       for(let r of [-1,1])B(inside-1.7*k,y+.89,v+r*.77,.05,.41,.054,rail)
       if(rnd()<.38){
        B(inside-1.18*k,y+2.48,v,.04,.045,2.4,rail)
        B(inside-1.16*k,y+2.02,v-.43,.062,.92,.68,cloth[Math.floor(rnd()*6)])
        B(inside-1.16*k,y+1.93,v+.47,.057,1.1,.67,0xfbf4e5)
       }
       if(j%2===0&&f<7){
        B(inside-.24*k,y+2.79,v,.44,.45,.8,white)
        B(inside-.48*k,y+2.79,v-.12,.06,.32,.39,0x879496)
       }
     }
     if(f>2)for(const q of [-1,1]){
       B(c,y+1.67,q*(d/2+.1),g*.63,1.81,.28,0x9cb4ba,'glass')
       for(let a=-1;a<=1;a++)B(c+a*1.2,y+1.67,q*(d/2+.27),.086,1.83,.15,white)
     }
   }
   for(let v of [-1,1])for(let n=0;n<5;n++){
     const a=v*(2.55+n*(d/2-2.8)/4),u=inside-1.51*k
     B(u,h/2,a,.32,h,.38,0xffefd2,'stone');wall(u,a,.32,.38)
     B(u,.4,a,.46,.78,.56,0x9d917f)
   }
   B(c,h+.27,0,g+.71,.82,d+.71,white,'stone')
   B(c,h+.81,0,g+.89,.28,d+.97,trim)
   B(c,h+1.73,0,g*.67,1.85,d*.27,0xe6cbaa,'stone')
   B(c,h+2.66,0,g*.69,.18,d*.28,grey)
  }
  for(const side of [-1,1]){
    const v=side*(d/2-2.1)
    // Final layout: residence 8 opens toward the clinic (negative Z);
    // residence 9 opens toward the sports field (positive Z). The opposite
    // end remains a solid facade with no projecting balcony slabs or rails.
    const balconySide = num===8 ? -1 : 1
    if(side===balconySide) for(let f=1;f<=F;f++){
      const y=f*3.14+.27
      B(0,y,v,b*2,.28,4.24,white)
      if(f===F)break
      for(let j of [-1,1]){
       B(0,y+.43,v+j*2.01,b*2,.74,.165,0xe1c3a4,'stone')
       B(0,y+1.13,v+j*2.01,b*2,.076,.093,rail)
       for(let u=1-b;u<b;u+=1.33)B(u,y+.97,v+j*2.01,.055,.42,.05,rail)
      }
    }
    for(let j of [-1,1]){
      B(j*5.24,h/2,v,.73,h,4.15,0xf2dbbb,'stone');wall(j*5.24,v,.74,4.15)
      B(0,3.98,v+2.16*j,9.62,1.41,.23,jade)
      label(0,4.14,v+2.29*j,8.87,.79,'学生公寓 '+num+' 栋',j>0?0:P)
      label(0,3.61,v+2.3*j,7.5,.29,'天井羽毛球场',j>0?0:P)
    }
    B(0,3.22,v,3.4,.087,.48,0xffffff,'lamp')
  }
  {
    path(x,z,10.4,18.7,'basic',.06,0x27726a)
    map(x,z,10.4,18.7,'badminton')
    ground(x,z,6.1,13.4,'basic',0x389778,.071)
    for(const k of [-1,1]){
      for(let a of [3.05,2.59])ground(x+a*k,z,.055,13.4,'basic',0xfffff4,.081)
      for(let a of [1.98,5.94,6.7])ground(x,z+a*k,6.15,.054,'basic',0xfffff4,.082)
      ground(x,z+k*4.34,.053,4.72,'basic',0xfffff4,.084)
      pole(x+3.08*k,.85,z,.047,1.57,blue)
      box(x+3.26*k,.164,z,.6,.18,.35,0x234e59)
      hit(x+3.26*k,z,.6,.36)
    }
    for(let i=0;i<15;i++)box(x,.865+i*.051,z,6.16,.008,.009,0x27303b)
    for(let i=-56;i<=56;i++)box(x+.055*i,1.225,z,.008,.726,.008,0x27303b)
    box(x,1.62,z,6.23,.056,.048,0xfaf9eb);hit(x,z,6.21,.09)
    for(let k of [0,1]){
      const xx=x-4.03+.37*k,zz=z+5.34+.28*k
      rod([xx,.11,zz],[xx,.11,zz+.49],.016,0xf5df9a)
      rod([xx,.11,zz+.29],[xx,.11,zz+.5],.026,0x112531)
      add(new T.TorusGeometry(.13,.012,5,22),xx,.11,zz-.15,1,1.23,1,k?0xe7b548:0xc63f2e,'basic',0,-P/2)
      for(let j=-3;j<=3;j++)rod([xx+.025*j,.12,zz-.27],[xx+.025*j,.12,zz-.04],.0035,milk,4)
    }
   }
   finish()
 }
 // Academic buildings. The classroom on the entrance side is open at ground level.
 function block(x,z,w,d,levels,name,kind){
 const front=z+d/2,H=levels*3.36+.26,accent=kind=='plant'?0x4c7d82:kind=='hub'?0x966948:0xb47656

 map(x,z,w,d)
 const large=kind==='hall',open=false
 path(x,front+1.76,w+.76,5.38,'tile',.027)
 if(large){
   const lab=kind==='plant'
   box(x,(H+6.5)/2,z,w,H-6.5,d,milk,'stone')
   box(x,.03,z,w,.1,d,lab?0xdfe9ea:0xe9d4b8,'tile')
   box(x,3.25,z-d/2,w,6.5,.36,milk)
   hit(x,z-d/2,w,.36)
   for(const k of [-1,1]){
     let xx=x+k*(w/4+1.38)
     box(x+k*w/2,3.25,z,.31,6.5,d,stone);hit(x+k*w/2,z,.3,d)
     box(xx,3.25,front,w/2-2.76,6.5,.34,stone);hit(xx,front,w/2-2.76,.34)
     box(xx,2.4,front+.19,w/2-3.59,3.31,.09,0xc4d2d9,'glass')
     for(let i=-3;i<=3;i++)box(xx+i*(w/2-3.6)/7,2.4,front+.255,.086,3.4,.1,iron)
   }
   box(x,5.03,front,5.6,2.94,.4,milk)
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
     box(x+i*w/6,6.4,z+j*d/6,3,.11,.38,0xffffff,'lamp')
   }
     box(x,.21,z-12,w-1,.48,9,0x834132);hit(x,z-12,w-1,9)
     box(x,3.21,z-14.65,w-1.3,6,.49,0x732925)
     for(let k of [-1,1])for(let j=0;j<5;j++)box(x+k*(8.6+j*.81),3.21,z-14.1,.53,6,.92,0x982921)
     art(x,3.71,z-14.34,16,4,'seminar',(c,W,H)=>{
       const g=c.createLinearGradient(0,0,W,H)
       g.addColorStop(0,'#8e1423');g.addColorStop(.64,'#cb342c');g.addColorStop(1,'#8a1221')
       c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='#fff0bf';c.textAlign='center'
       c.font='bold 72px '+serif;c.fillText('智汇大讲堂',W/2,119)
       c.font='28px '+font;c.fillText('广东工商职业技术大学　 ·　 大旺校区',W/2,193)
     })
     box(x-5.1,1.18,z-9,1.18,1.47,1.1,0x6c321c)
     art(x-5.1,1.41,z-8.43,.7,.7,'logo',crest,0,256)
     for(let k of [-1,1])for(let j=0;j<8;j++){
       let zz=z-5+j*2.28
       for(let i=0;i<7;i++){
         const xx=x+k*(2.47+i*1.29)
         box(xx,.457,zz,.88,.85,.61,0x743329)
         box(xx,.91,zz+.31,.96,.78,.18,0xa2392c)
         box(xx,.76,zz-.16,.92,.12,.69,0xb64438)
       }hit(x+k*6.42,zz,8.88,.99)
     }
     ground(x,z+5,3.58,24,'basic',0xb1372b,.102)
 }else{
 box(x,H/2,z,w,H,d,kind=='plant'?0xe5e5dc:0xfff1da,'stone');hit(x,z,w,d)
 }
 for(let k of [-1,1]){
 for(let floor=0;floor<levels;floor++){
 if(large&&floor<2)continue
 let Y=1.82+floor*3.36,face=z+k*(d/2+.04)
 const count=Math.floor(w/3.4)
 for(let j=0;j<count;j++){
 let xx=x+(j-(count-1)/2)*w/count
 if(Math.abs(xx-x)<2.6&&floor==0&&k>0)continue
 const size=w/count*.74
 box(xx,Y,face,size+.15,2.14,.12,0x6b6e68)
 box(xx,Y,face+.075*k,size,1.97,.076,pick([0xe9efed,0xd0d2c6,0xc4dddd,0xffffff]),'glass')
 box(xx,Y+.52,face+.127*k,size,.063,.04,milk)
 box(xx,Y,face+.127*k,.076,2,.047,milk)
 if((floor+j)%3==0)box(xx+.2,Y,face+.128*k,size*.31,1.88,.057,0xb9b7a7)
 box(xx,Y-1.1,face+.14*k,size+.26,.125,.44,milk)
 }
 for(let j=0;j<Math.floor(d/3.26);j++){
 let zz=z+(j-(Math.floor(d/3.26)-1)/2)*3.29,xx=x+k*(w/2+.03)
 box(xx,Y,zz,.1,1.95,2.46,0xdfeced,'glass')
 box(xx+.057*k,Y,zz,.1,1.97,.08,milk);box(xx+.06*k,Y+.46,zz,.1,.09,2.44,milk)
 }
 if(k>0)box(x,Y+1.39,z,w+.57,.22,d+.57,accent)
 if(k>0)box(x,Y+1.53,z,w+.82,.15,d+.82,milk)
 if(kind=='dorm'&&floor>0){
 box(x,Y-1.56,face+k*.8,w,.16,1.48,stone)
 for(let s of [0,.48,1])box(x,Y-1.48+s,face+k*1.46,w,.07,.08,iron)
 for(let xx=x-w/2;xx<x+w/2;xx+=.98)box(xx,Y-1,face+k*1.46,.037,1,.04,grey)
 for(let j=-3;j<=3;j++){
 box(x+j*3.48,Y+.7,face+.93*k,1.27,.8,.08,pick([0x99726b,0x6082ac,0xeee7df,0xe9b234]))}
 }
 }
 box(x+k*(w/2-.16),H/2,front+.18,.86,H,.58,accent,'stone')
 }
 box(x,H+.22,z,w+.17,.6,d+.17,milk,'stone');ledge(x,H+.47,z,w+.38,d+.38,.68)
 box(x,H+1.9,z,w*.73,2.15,d*.61,0xd2b995,'stone')
 box(x,H+3,z,w*.75,.18,d*.63,0x635745)
 if(kind=='hub'){
 box(x,H/2+.81,front+.31,8.4,H+1.51,1,0xe6e3ca,'glass')
 for(let i=-3;i<=3;i++)box(x+i*1.25,H/2+.94,front+.83,.092,H+1.58,.13,milk)
 for(let i=1;i<=levels;i++)box(x,i*3.37,front+.89,8.36,.12,.21,milk)
 box(x,H+1.89,front,9.4,1.55,2.15,sand,'stone')
 art(x,H+2,front+1.1,2.4,2.4,'logo',crest,0,256)
 }
 if(!open&&!large){
 box(x,1.55,front+.29,4.38,3.07,.12,0x809ba3,'glass')
 for(let i=-2;i<=2;i++)box(x+i*1.1,1.52,front+.4,.082,3.06,.09,iron)
 box(x,2.54,front+.41,4.41,.09,.11,iron)
 }
 for(let k of [-1,1]){
 let xx=x+k*(4.1)
 pillar(xx,front+2.18,3.64,.49,.56);hit(xx,front+2.18,.8,.87)
 }
 box(x,3.7,front+1.45,10,.46,3.42,accent)
 box(x,4.18,front+3.11,10,1.26,.28,kind=='plant'?blue:0x914b30)
 box(x,4.86,front+1.46,10.32,.18,3.64,milk)
 text(x,4.16,front+3.27,8.95,.97,name,'#fff2bf','',0,serif,.9)
 }
 for(const b of buildings){
   if(b[6]==='class'||b[6]==='teaching'||b[6]==='plant')teachingBlock(b)
   else if(!['market','courtyard','diningWing'].includes(b[6]))block(...b)
   finish()
 }
 residence(8,-271,-122,33,40,14)
 residence(9,-270,-68,34,41,14)
 // Upper-floor links; the cross street below stays open.
 for(const [z,len] of [[-47.5,1.15],[-85,10.15],[-120.5,1.15]]){
   for(let f=1;f<=3;f++){
     const y=3.36*f+.6
     box(-113,y,z,6.88,.31,len,stone)
     for(let s of [-1,1]){
       box(-113+3.3*s,y+.67,z,.13,1.01,len,0x779c9d,'glass')
       box(-113+3.3*s,y+1.27,z,.155,.104,len,iron)
     }
   }
   box(-113,13.43,z,7.02,.29,len,0xddd0b7)
 }

 for(let i=0;i<60;i++){
 const a=i*2*P/60
 dot(Math.sin(a)*325-105,0,Math.cos(a)*252-96,rr(18,51),rr(10,30),rr(19,47),pick([0x699184,0x668b78,0x74968b]),new T.IcosahedronGeometry(1,1))}
 for(let courtX of [-231,-211,-192,-173])artCourt(courtX)
 function artCourt(courtX){
 path(courtX,-62,19.9,28.85,'road',.043,0x75c1b2)
 const m=meshMat({map:tex(768,1344,(c,w,h)=>{
 c.fillStyle='#59a3aa';c.fillRect(0,0,w,h);c.lineWidth=6;c.strokeStyle='#f5f1d4'
 c.translate(w/2,h/2)
 for(let j=0;j<2;j++){
 c.fillStyle='#c26257';c.fillRect(-112,-644,224,255)
 c.strokeRect(-112,-644,224,255)
 c.beginPath();c.arc(0,-389,81,0,P*2);c.stroke()
 c.beginPath();c.arc(0,-564,303,0,P);c.stroke()
 c.beginPath();c.moveTo(-303,-564);c.lineTo(-303,-644);c.moveTo(303,-564);c.lineTo(303,-644);c.stroke()
 c.rotate(P)}
 c.strokeRect(-344,-644,688,1288);c.beginPath();c.moveTo(-344,0);c.lineTo(344,0);c.stroke()
 c.beginPath();c.arc(0,0,85,0,2*P);c.stroke()
 }),vertexColors:true})
 m.userData.noShadow=true;ground(courtX,-62,16.7,28.1,m,0xffffff,.053)
 for(let k of [-1,1]){
 let end=-62+13.53*k
 const x=courtX
 pole(x,1.71,end,.12,3.4,0x187e76);hit(x,end,.39,.39)
 box(x,1.14,end,.51,2.24,.48,0x1b7062)
 rod([x,2.51,end],[x,3.44,end-k*1.32],.107,0x2d807a)
 box(x,3.5,end-k*1.39,1.85,1.08,.088,0xe2e3db)
 box(x,3.45,end-k*1.45,.65,.49,.041,0xad4324)
 box(x,3.45,end-k*1.477,.58,.42,.04,0xfff5d7)
 let zz=end-k*1.76
 add(new T.TorusGeometry(.241,.024,6,22),x,3.05,zz,1,1,1,0xdc501e,'basic',0,P/2)
 for(let i=0;i<11;i++){
 let a=i*2*P/11
 for(let j of [-1,1])rod([x+Math.sin(a)*.239,3.05,zz+Math.cos(a)*.239],[x+Math.sin(a+j*.66)*.147,2.69,zz+Math.cos(a+j*.66)*.147],.009,milk,4)
 }
 }}
 // Track, football pitch and smaller courts
 const track=meshMat({map:tex(2048,896,(c,W,H)=>{
  c.translate(W/2,H/2);c.scale(W/126,H/55)
  c.fillStyle='#6faf95';c.fillRect(-63,-28,126,56)
  const oval=r=>{c.beginPath();c.roundRect(-36-r,-r,72+r*2,2*r,r);c.closePath()}
  oval(26.24);c.fillStyle='#b64942';c.fill()
  c.strokeStyle='#ffe9da';c.lineWidth=.092
  for(let i=0;i<=8;i++){oval(26-i*1.03);c.stroke()}
  for(let i=0;i<8;i++){
   c.beginPath();c.moveTo(i*2.1-16,17.76+1.03*i);c.lineTo(i*2.1-16,18.79+1.03*i);c.stroke()
   c.fillStyle='#fffbea';c.textAlign='center';c.font='.86px Arial';c.fillText(i+1,i*2.1-17.3,18.56+1.03*i)
  }
  c.fillStyle='#5d9857';oval(17.76);c.fill()
  for(let i=-11;i<11;i++)if(i%2){c.fillStyle='#6ba461';c.fillRect(3.85*i,-16.15,3.86,32.3)}
  c.lineWidth=.182;c.strokeStyle='#fbf6da'
  c.strokeRect(-42,-16,84,32)
  c.beginPath();c.moveTo(0,16.3);c.lineTo(0,-16.3);c.stroke()
  c.beginPath();c.arc(0,0,6,0,2*P);c.stroke()
  for(let j=0;j<2;j++){
   c.strokeRect(-42,-9,13,18);c.strokeRect(-42,-4.77,4.46,9.54)
   c.beginPath();c.arc(-32,0,4.5,-.84,.84);c.stroke()
   c.beginPath();c.arc(-32,0,.22,0,2*P);c.fillStyle='white';c.fill()
   c.beginPath();c.arc(0,0,.18,0,P*2);c.fill();c.rotate(P)
  }
 }),vertexColors:true})
 track.userData.noShadow=true;track.map.anisotropy=6;ground(-217,-14,126,55,track,0xffffff,.053)
 const meshNet=(chain=false,repeats=[4,1.4])=>{
   const map=tex(256,256,(c,w,h)=>{
     c.strokeStyle=chain?'#124e43':'#fffefd';c.lineWidth=chain?3.1:3.4;c.beginPath()
     if(chain)for(let i=-256;i<=256;i+=32){
       c.moveTo(i,0);c.lineTo(i+256,256);c.moveTo(i,256);c.lineTo(i+256,0)
     }else for(let i=0;i<=256;i+=16){
       c.moveTo(i,0);c.lineTo(i,h);c.moveTo(0,i);c.lineTo(w,i)
     }
     c.stroke()
   },true)
   map.repeat.set(...repeats)
   const m=meshMat({map,transparent:true,depthWrite:false,side:T.DoubleSide,vertexColors:true})
   m.userData.noShadow=true;return m
 }
 const wire=meshNet(true,[2.45,2.66]),backNet=meshNet(),sideNet=meshNet(false,[1,1.4])
 const forest=0x116358
 for(const [a,b,c,d] of fence){
   const L=Math.hypot(c-a,d-b),n=Math.ceil(L/3.19),dx=(c-a)/n,dz=(d-b)/n
   const x=(a+c)/2,z=(b+d)/2,w=Math.abs(a-c),dep=Math.abs(b-d),H=w===0&&Math.abs(x+217)>60?4.15:3.12
   hit(x,z,w+.19,dep+.19)
   box(x,.106,z,w+.235,.204,dep+.235,0xbeb5a5,'stone')
   for(let y of [.26,H*.5,H])box(x,y,z,w+.087,.074,dep+.087,forest)
   for(let j=0;j<=n;j++){
     const X=a+dx*j,Z=b+dz*j
     pole(X,H/2+.035,Z,.068,H+.09,forest,1,8)
     pole(X,.35,Z,.095,.67,forest,1,8)
     if(j<n)add(panel,X+dx/2,(H+.25)/2,Z+dz/2,L/n,H-.25,1,0xffffff,wire,w?0:P/2)
   }
 }
 for(let [x,z,r] of fieldDoors){
   const h=r!==P/2
   for(let j of [-1,1]){
     const X=x+(h?2.94*j:0),Z=z+(h?0:2.94*j)
     box(X,1.87,Z,.24,3.69,.24,forest);hit(X,Z,.26,.26)
   }
   box(x,3.52,z,6.2,.95,.32,forest,'basic',r)
   box(x,4.01,z,6.42,.104,.42,0xffebbe,'basic',r)
   for(let rr of [r,r+P])text(x+.189*Math.sin(rr),3.53,z+.189*Math.cos(rr),5.71,.67,'田径场　·　足球场','#fff9db','',rr)
   path(x,z,h?5.67:6.29,h?6.29:5.67,'tile',.044)
 }
 for(let k of [-1,1]){
   const X=-217+k*42
   for(let j of [-1,1]){
     const Z=-14+j*3.66
     pole(X,1.318,Z,.075,2.46,0xfffef5)
     pole(X+k*1.8,1.318,Z,.049,2.46,0xfffef5)
     for(let Y of [.125,2.54])rod([X,Y,Z],[X+k*1.8,Y,Z],.043,0xfffef5)
     rod([X+k*1.8,1.7,Z],[X+k*.9,2.54,Z],.039,0xfffef5)
     add(panel,X+k*.9,1.31,Z,1.8,2.46,1,0xffffff,sideNet)
     hit(X+k*.9,Z,1.93,.17)
     pole(X,.883,-14+16*j,.028,1.65,0xffdb7c)
     box(X+.233*k,1.53,-14+16*j,.46,.31,.015,0xe43a24)
   }
   rod([X,2.54,-17.66],[X,2.54,-10.34],.077,0xffffff,12)
   for(let Y of [.115,2.54])rod([X+1.8*k,Y,-17.66],[X+1.8*k,Y,-10.34],.049,0xffffff)
   add(panel,X+1.8*k,1.31,-14,7.32,2.46,1,0xffffff,backNet,P/2)
   add(panel,X+.9*k,2.54,-14,7.32,1.8,1,0xffffff,backNet,P/2,-P/2)
   hit(X+1.8*k,-14,.12,7.34)
 }
 const football=new T.Group()
 football.add(new T.Mesh(new T.SphereGeometry(.114,32,20),meshMat({color:0xfffdf1})))
 const black=[],ico=new T.IcosahedronGeometry(1,0).attributes.position
 for(let i=0;i<ico.count;i+=3){
   const tri=[0,1,2].map(j=>new V().fromBufferAttribute(ico,i+j))
   for(let j=0;j<3;j++){
     const a=tri[j],b=a.clone().lerp(tri[(j+1)%3],.323).normalize(),c=a.clone().lerp(tri[(j+2)%3],.323).normalize()
     for(const q of [a,b,c])black.push(...q.clone().multiplyScalar(.119).toArray())
   }
 }
 const skin=new T.BufferGeometry()
 skin.setAttribute('position',new T.Float32BufferAttribute(black,3));skin.computeVertexNormals()
 football.add(new T.Mesh(skin,meshMat({color:0x172124,side:T.DoubleSide})))
 const ballShade=new T.Mesh(new T.CircleGeometry(.151,20),new T.MeshBasicMaterial({color:0x092b19,transparent:true,opacity:.55,depthWrite:false}))
 ballShade.rotation.x=-P/2;ballShade.position.set(-185,.064,-14)
 football.position.set(-185,.178,-14);scene.add(football,ballShade)
 for(const k of [-1,1]){
  for(const x of [-258,-219,-174]){
    let zz=-14+k*28.2
    pole(x,6.84,zz,.151,13.69,grey,.7);hit(x,zz,.36,.36)
    box(x,13.61,zz,3.31,1.62,.28,iron)
    for(let j=0;j<8;j++)box(x+(j%4-1.5)*.8,13.61+(j<4?.39:-.39),zz-.17*k,.69,.68,.09,milk,'lamp')
  }
 }
 for(let j=0;j<4;j++){
   box(-221,j*.32+.14,14.61+j*.88,54,.32*(j+1),.82,0xc3b5a5)
   for(let i=-25;i<26;i++)if(i%9!==0)box(-221+i,j*.32+.39,14.61+j*.88,.81,.16,.53,(i+27)%12<6?0x418a9a:0xf2b044)
 }
 hit(-221,15.9,54,3.51)
 text(-221,2.94,17.75,11,1.24,'大旺校区　田径场','#fff7dc','#155d69')
 box(-221,2.94,17.52,11.38,1.42,.41,0x246167)
 for(let k of [-1,1])pole(-221+k*4.1,1.32,17.42,.083,2.64,iron)
 const playArea=(x,z,w,d,col,along=false)=>{
  path(x,z,w,d,'basic',.039,col)
  const b=0xfaf8dd
  for(let k of [-1,1]){
    ground(x,z+k*(d/2-.95),w-1.8,.09,'basic',b,.05)
    ground(x+k*(w/2-.95),z,.09,d-1.8,'basic',b,.05)
    let X=along?x+k*(w/2-.85):x,Z=along?z:z+k*(d/2-.85)
    pole(X,.875,Z,.054,1.75,blue);hit(X,Z,.13,.13)
  }
  for(let y=1;y<1.68;y+=.064)box(x,y,z,along?w-1.69:.017,.023,along?.017:d-1.69,0x354b53)
  box(x,1.69,z,along?w-1.64:.07,.084,along?.07:d-1.64,milk)
  hit(x,z,along?w-1.64:.07,along?.07:d-1.64)
 }
 playArea(-168,-206,16,24,0x5ba9a0,true)
 playArea(-165,-186,16,12,0xcc7869,true)
 buildLivingArea({box,dot,rod,ground,art,path,hit,map,pole,text,finish,serif,font,buildings})
 // Paired roadside pillars at the secondary gates.
 for(const [x,z,name,rot] of secondaryGates){
   let side=!!(rot===P/2)
   for(const k of [-1,1]){
     let X=x+(side?0:6.61*k),Z=z+(side?6.61*k:0)
     box(X,2.41,Z,1.05,4.85,1.05,sand,'stone');hit(X,Z,1.05,1.05)
     box(X,4.83,Z,1.32,.35,1.32,milk)
     box(X,.43,Z,1.27,.83,1.27,flint,'stone')
   }
   box(x,4.37,z,side?.91:13.68,1.36,side?13.68:.91,0xf8e7c8,'stone')
   for(let r of [rot,rot+P])text(x+.49*Math.sin(r),4.37,z+.49*Math.cos(r),11.78,.89,'广东工商职业技术大学　·　'+name,'#7b231e','',r,serif)
   path(x,z,side?12:15,side?15:12,'tile',.01)
 }
 finish()
 // A shaded subtropical campus, with flowering shrubs and rows of trees.
 function tree(x,z,H,broad=1){
 trees.push({x,z,s:H*.29})
 const sway=rr(-.45,.45),off=rr(-.4,.4)
 const base=[x,0,z],mid=[x+sway,H*.33,z+off]
 rod(base,mid,H*.032,0x5e4d37,8,.72)
 rod(base,[x+sway*.36,H*.119,z+off*.36],H*.0327,0xdedbd0,8,.91)
 hit(x,z,H*.042,H*.042)
 for(let i=0;i<7;i++){
 const a=2.39*i,rad=(i<5?.235:.112)*H*broad
 const X=x+sway+Math.cos(a)*rad,Z=z+off+Math.sin(a)*rad,Y=H*(i<5?rr(.58,.72):rr(.75,.88))
 const bend=[X*.64+mid[0]*.36,Y*.74,Z*.64+mid[2]*.36]
 rod(mid,bend,H*.015,0x5d4c36,6,.6)
 rod(bend,[X,Y,Z],H*.009,0x62503d,5,.35)
 let sz=H*rr(.324,.44)*broad
 let K=(Math.abs(x)>49||z< -39)?(low?3:4):(H>7?7:5)
 for(let j=0;j<K;j++){
 let ang=j*P*.466+i
 let y0=Y+rr(-.078,.106)*H
 let col=pick(y0/H>.72?[0xb7d655,0xadd353,0x94d84d,0xa3c546,0xe1df65]:[0x8bbc45,0x74b84d,0x98b438,0x619c41,0x77aa52])
 add(panel,X+Math.cos(ang)*sz*.176,y0,Z+Math.sin(ang)*sz*.176,sz*rr(.81,1.19),sz*rr(.64,1.11),1,col,'leaf',ang,rr(-1.42,.31),rr(-1.2,1.2))
 }
 }
 }
 function hedge(x,z,w,d,h,flowers=false,border=false){
 if(border){
 box(x,.218,z,w+.29,.415,d+.29,0x948479,'stone')
 box(x,.425,z,w+.39,.093,d+.39,0xe3d4bc,'stone')
 hit(x,z,w+.27,d+.27)
 }
 const y=border?.47:.06
 box(x,y+h*.42,z,w,h*.85,d,0x8fbd67,'hedge')
 const len=Math.max(w,d),ns=Math.ceil(len*4)
 for(let i=0;i<ns;i++){
 const a=rr(-.5,.5),b=rr(-.5,.5)
 const X=x+(w>d?(i/ns-.5):a)*w,Z=z+(w>d?b:(i/ns-.5))*d
 const W=rr(.43,.67)
 add(panel,X,y+h*.79,Z,W,h,1,pick([0x89c136,0x599536,0x619838,0x649438]),'leaf',rr(0,3),rr(-1.5,.18))
 if(flowers){
 let C=pick([0xe44159,0xf68286,0xd32360,0xee6178,0xffadbf])
 for(let j=0;j<3;j++)dot(X+rr(-.12,.12),y+h+rr(-.01,.17),Z+rr(-.15,.15),rr(.06,.14),.089,.11,C,lump)
 }
 }
 }
 for(let k of [-1,1]){
 for(let z of [6.28,12.72,19.15,28.52]){
 tree(k*(z>8?10.98:12.65),z,rr(8.7,10),1.03)}
 for(const z of [-7,-13])tree(k*10.59,z,rr(8,9.7),.93)
 for(let x of [16,22,27,34,40,49]){
 tree(k*x,rr(8,14),rr(6,9));tree(k*x,rr(29,34),rr(6,11))}
 for(let x of [18,23,28,34,39,45]){
 tree(k*x,-4.4,rr(6,9))
 }
 hedge(k*11.72,9.45,1.65,10.61,.77,true,true)
 hedge(k*9.78,17.69,1.46,2.1,.53,true,true)
 hedge(k*16,3.05,9.5,1.7,.62,true,true)
 hedge(k*36,.39,24,1.43,.9)
 for(let x=24;x<55;x+=4.02){
 box(k*x,1.21,0,.45,2.45,.45,sand,'stone')
 box(k*x,2.41,0,.61,.17,.61,milk)
 box(k*(x+2),.46,0,4,.89,.28,flint)
 box(k*(x+2),2,0,4,.074,.1,iron)
 for(let i=1;i<=16;i++)box(k*(x+i*.238),1.51,0,.047,1.25,.047,iron)
 }
 hit(k*39,0,31,1.55)
 }
 for(let k of [-1,1]){
 // Tree canopies reaching in above the crossing
 tree(k*8.77,18.05,10.13,.999)
 tree(k*8.72,27.4,11,1.13)
 }
 for(let j=0;j<430;j++){
 let x=rr(-14,14),z=rr(-18,28)
 if(Math.abs(x)<5&&R()<.94)continue
 add(lump,x,.062,z,rr(.038,.092),.008,rr(.016,.041),pick([0xc4a667,0x947233,0xbb8133,0x9d923e]),'basic',rr(0,3))
 }
 function lamp(x,z,k,banner=false){
 const post=0x354448
 pole(x,2.61,z,.084,5.18,post,.68);pole(x,.41,z,.167,.82,post,.61)
 pole(x,.09,z,.225,.17,post);pole(x,4.68,z,.098,.12,gold);pole(x,5.24,z,.121,.12,gold)
 rod([x,4.82,z],[x+k*.86,5.45,z],.048,post)
 rod([x,5.13,z],[x+k*1.42,5.56,z],.049,post)
 box(x+k*1.3,5.54,z,.85,.125,.39,post)
 box(x+k*1.31,5.467,z,.64,.05,.3,0xffffff,'lamp')
 if(banner){
 for(let y of [4.67,2.08])box(x-k*.53,y,z,1.03,.04,.052,post)
 art(x-k*.54,3.37,z,.88,2.57,'banner'+k,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#0b4666');g.addColorStop(.84,'#16888b');g.addColorStop(1,'#75bd9e');c.fillStyle=g;c.fillRect(0,0,w,h)
 c.save();c.scale(.48,.48);c.translate(w*.55,w*.48);crest(c,w,w);c.restore()
 c.textAlign='center';c.fillStyle='#fff7dc';c.font='bold 99px '+serif
 ;[...(k==1?'广工商大':'大旺校区')].forEach((v,i)=>c.fillText(v,128,282+116*i))
 for(let j=0;j<8;j++){c.strokeStyle='#e7ca89';c.lineWidth=2;c.beginPath();c.moveTo(0,712-j*6);c.quadraticCurveTo(102,614+j*18,257,638-j*4);c.stroke()}
 },0,256,748)
 }
 hit(x,z,.32,.32)
 }
 for(let k of [-1,1]){
 for(let z of [8.19,-8.24])lamp(k*7.35,z,-k, z>-65)
 for(let x of [20,40])lamp(k*x,18.46,-k)
 }
 // Gate bollards, student information board, parked shared bicycles
 for(let k of [-1,1])for(let x of [4.41,5.29,6.17,7.12,8.04,8.96,9.89]){
 pole(x*k, .44,4.81,.104,.84,0x697779);pole(x*k,.75,4.81,.109,.09,0xe0ba43)
 dot(x*k,.86,4.81,.105,.054,.105,0xbac2bf);hit(k*x,4.81,.19,.19)}
 function board(x,z){
 for(let k of [-1,1])pole(x+k*1.52,1.34,z,.07,2.63,iron)
 box(x,1.65,z,3.12,1.89,.15,iron);box(x,2.65,z,3.51,.15,.73,blue)
 art(x,1.65,z+.081,2.93,1.75,'directions',(c,w,h)=>{
 c.fillStyle='#1d5967';c.fillRect(0,0,w,h);c.fillStyle='#ffffff'
 c.font='bold 70px '+font;c.fillText('大旺校区  /  导览',64,105)
 let words=['教学实训楼  ·  田径场','月亮湖  ·  湖心亭','北门  ·  圆梦园孵化城']
 for(let i=0;i<3;i++){
 c.fillStyle='#faf7dc';c.font='56px '+font;c.fillText(words[i],224,246+130*i)
 c.fillRect(52,155+i*129,899,3);c.save();c.translate(127,220+130*i);c.rotate((i-1)*P/2)
 c.lineWidth=11;c.strokeStyle='#fecb65';c.beginPath();c.moveTo(0,40);c.lineTo(0,-38);c.lineTo(-36,-2);c.moveTo(0,-38);c.lineTo(36,-2);c.stroke();c.restore()}
 });hit(x,z,3.28,.22)
 }
 board(-9.12,-4.81)
 const ring=new T.TorusGeometry(.304,.025,5,23)
 function bike(x,z,s){
 const c=pick([0xe2ae32,0x1caaaa,0x2183bc,0xe9b729])
 for(let k of [-1,1]){
 const xx=x+k*.49
 add(ring,xx,.344,z,1,1,1,iron)
 for(let j=0;j<4;j++)box(xx,.35,z,.59,.009,.009,grey,'basic',0,0,j*P/4)
 rod([xx,.35,z],[x+k*.29,.877,z],.028,c)
 rod([xx,.35,z],[x,.348,z],.034,c)
 }
 rod([x-.29,.847,z],[x,.348,z],.039,c)
 rod([x,.348,z],[x+.33,.71,z],.043,c)
 rod([x+.29,.85,z],[x+.29,1.038,z],.027,iron)
 box(x+.29,1.04,z,.05,.05,.48,iron);box(x-.267,.884,z,.23,.08,.164,iron)
 box(x+.52,.805,z,.29,.18,.34,0x465258)
 }
 for(let j=0;j<9;j++){bike(-13.97,5.6+.81*j);bike(-226+j*2.24,-45.5)}
 hit(-13.97,8.84,1.69,7.5);hit(-217,-45.5,19.6,.57)
 function bench(x,z,dir){
 const yaw=dir*P/2
 for(let i=0;i<5;i++)box(x+(i-2)*.119,.5,z,2.38,.068,.096,0xbc7e47,'basic',yaw)
 for(let i=0;i<3;i++)box(x-dir*.27,.73+i*.142,z,2.38,.116,.07,0xa66a3e,'basic',yaw)
 for(let k of [-1,1]){
 box(x-dir*.27,.66,z+k*.93,.082,.92,.078,iron)
 box(x,.27,z+k*.93,.46,.48,.061,iron);box(x,.71,z+k*.93,.54,.049,.064,iron)}
 hit(x,z,.64,2.48)
 }
 for(const b of beds)bench(...b)
 const vx=-247,vz=-154.2
 box(vx,1.16,vz,1.72,2.3,1.17,0x246987)
 art(vx,1.19,vz+.593,1.56,2.04,'soda',(c,w,h)=>{
 c.fillStyle='#095b80';c.fillRect(0,0,w,h)
 c.fillStyle='#f4faff';c.fillRect(32,132,397,351)
 c.font='bold 61px '+font;c.fillText('冰 镇 饮 料',40,90)
 for(let y=0;y<3;y++)for(let x=0;x<6;x++){
 let xx=45+x*65,yy=144+y*114;c.fillStyle=['#42acb9','#f7a939','#ee5640','#319b69','#3274b2','#96c9d6'][x]
 c.fillRect(xx,yy+12, 40,66);c.fillRect(xx+9,yy,22,16);c.fillStyle='#fff7c3';c.fillRect(xx+3,yy+28,34,20)
 c.fillStyle='#334154';c.fillRect(xx-10,yy+89,67,13)}
 c.fillStyle='#113247';c.fillRect(41,543,378,87);c.fillRect(447,228,50,151)
 c.fillStyle='#8ce6ce';c.fillRect(449,235,46,42)
 },0,512);hit(vx,vz,1.73,1.19)
 const rx=-113,rz=-75
 box(rx,.185,rz,5.94,.32,3.4,0x535e63);hit(rx,rz,5.94,3.4)
 box(rx,.36,rz,5.93,.056,3.38,0xdeb649)
 pole(rx,.54,rz,.73,.36,0x3f4e4d)
 const robot=new T.Group(),shoulder=new T.Group(),arm=new T.Group(),grip=new T.Group()
 scene.add(robot);robot.position.set(rx,.7,rz)
 function part(parent,geo,c,x,y,z,w,h,d){
 let m=meshMat({color:c});let obj=new T.Mesh(geo,m)
 obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.receiveShadow=true;parent.add(obj);return obj
 }
 const yellow=0xf39a19
 part(robot,cylinder(16),yellow,0,.16,0,.55,.32,.55)
 part(robot,unit,yellow,0,.42,0,.58,.55,.73)
 robot.add(shoulder);shoulder.position.y=.6;shoulder.rotation.z=.28
 part(shoulder,unit,yellow,0,.82,0,.35,1.66,.39)
 for(let Y of [0,1.59]){
 part(shoulder,cylinder(16),yellow,0,Y,0,.34,.64,.34).rotation.x=P/2
 part(shoulder,cylinder(16),iron,0,Y,0,.228,.685,.228).rotation.x=P/2}
 shoulder.add(arm);arm.position.y=1.59;arm.rotation.z=-.4
 part(arm,unit,yellow,.94,0,0,1.89,.35,.42)
 part(arm,unit,iron,-.31,0,0,.41,.46,.43)
 arm.add(grip);grip.position.x=1.83
 part(grip,ball,0x525d60,0,0,0,.24,.227,.231)
 part(grip,cylinder(12),0x73818b,0,-.28,0,.128,.37,.128)
 
 const claws=[-1,1].map(i=>part(grip,unit,iron,.17*i,-.535,0,.06,.239,.153))
 const payload=part(scene,unit,0x198f9f,rx+2.16,1.126,rz,.24,.24,.24)
 
 for(let i=0;i<3;i++){
 box(rx-2.19,.61,rz+i*.7-.74,.67,.48,.59,0x999b91)
 box(rx+2.16,.69,rz+i*.68-.74,.51,.63,.51,0xb69064)}
 let control=part(scene,unit,0x92ebd6,rx,1.27,rz+1.59,.58,.31,.06);control.rotation.x=-.27
 box(rx,.789,rz+1.5,.22,.91,.21,grey)
 box(rx,1.26,rz+1.5,.72,.467,.22,iron,'basic',0,-.27)
 text(rx,.184,rz+1.712,4.3,.277,'工业机器人  /  实训演示区','#ffffff','#164b62')
 // The lakeside promenade and the pier on the classroom side of the lake
 const waterMaterial=new T.ShaderMaterial({
  uniforms:{tick:{value:0},eve:{value:0}},vertexShader:`
    varying vec3 W;
    void main(){
      vec4 p = modelMatrix * vec4(position,1.);
      W = p.xyz;gl_Position = projectionMatrix * viewMatrix * p;
    }`,
  fragmentShader:`
    varying vec3 W;
    uniform float tick;
    uniform float eve;
    float hash(vec2 p){
     vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
     q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);
    }
    float wave(vec2 uv){
     vec2 i=floor(uv),f=fract(uv); f=f*f*(3.-2.*f);
     return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
    }
    void main(){
     vec2 p=W.xz;
     vec3 V=normalize(cameraPosition-W);
     float d=length(cameraPosition-W);
     float edge=length((p+vec2(16,70))/vec2(34,42));
     vec2 f=vec2(.16*tick, -.31*tick);
     float swell=wave(p*.35+f*.6);
     float a=wave(p*vec2(.86,3.8)+f+swell*2.1);
     float b=wave(p*vec2(1.16,8.)-f*.83+swell*.5);
     float rip=(a-.5)*.98+(b-.5)*.65;
     float gl=pow(1.-max(0.,V.y),3.);
     vec3 base=mix(vec3(.026,.215,.212),vec3(.145,.386,.323),smoothstep(.7,1.,edge));
     vec3 sky=mix(vec3(.48,.718,.83),vec3(1.,.557,.266),eve);
     vec3 col=mix(base,sky,clamp(gl*.64+rip*.22,0.,1.));
     col*=.94+swell*.1+rip*.16;
     vec2 R=normalize(V.xz+vec2(.00001));
     float trees=wave((R+.1*rip)*13.0);
     col=mix(col,col*vec3(.35,.57,.49),smoothstep(.82,1.,edge+.13*trees+.1*rip)*.74);
     col+=mix(vec3(.9,.99,1.),vec3(1.,.71,.43),eve)*smoothstep(.58,.77,rip)*(.3+1.9*pow(max(dot(R,vec2(.75,-.66)),0.),9.));
     col=mix(col,sky,smoothstep(40.,190.,d)*.38);
     gl_FragColor=vec4(col,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
 })
 const water=new T.Mesh(new T.CircleGeometry(1,144),waterMaterial)
 water.rotation.x=-P/2;water.scale.set(lake.a,lake.b,1);water.position.set(lake.x,.012,lake.z);scene.add(water)
 const shore=(a,d=0)=>[-16+Math.sin(a)*(34+d),-70+Math.cos(a)*(42+d)]
 const shorePoint=(a,d=0,y=0)=>{const [x,z]=shore(a,d);return [x,y,z]}
 for(let i=0;i<176;i++){
   const a=i*P/88,b=(i+1)*P/88,[x,z]=shore(a),[X,Z]=shore(b)
   if(x<-46&&Math.abs(z+73)<2.35)continue
   const angle=-Math.atan2(Z-z,X-x),len=Math.hypot(X-x,Z-z)
   box((x+X)/2,.075,(z+Z)/2,len+.12,.21,.75,0xd7c7ac,'stone',angle)
   if(i%2===0){
     const A=shorePoint(a,.08,1.01),B=shorePoint(a+2*P/88,.08,1.01)
     pole(A[0],.58,A[2],.077,1.08,0x334a44)
     dot(A[0],1.16,A[2],.103,.09,.103,0xb58d5e,lump)
     if(!(Math.min(A[0],B[0])< -46&&Math.min(Math.abs(A[2]+73),Math.abs(B[2]+73))<2.44)){
       rod(A,B,.05,0x976438,7)
       for(let L of [.33,.63])rod([A[0],L,A[2]],[B[0],L,B[2]],.027,iron,5)
     }
   }
   if(i%4===0){
     let [X,Z]=shore(a,2.21)
     if(!onPath(X,Z,1.3)&&!blocked(X,Z,1.7)&&X<16&&Math.abs(Z+73)>4.6&&!(Z>-37&&X>-27))
       tree(X,Z,rr(6.8,10.1),.9)
   }
   if(i%8<5&&R()<.74){
     for(let j=0;j<4;j++){
       let [X,Z]=shore(a+rr(-.028,.028),rr(-3.2,-.41))
       if(!waterAt(X,Z)||Math.abs(Z+73)<2.5)continue
       dot(X,.059,Z,rr(.21,.47),.024,.32,pick([0x5b964d,0x80ae60,0x739c58]),lump)
       if(R()<.2){
        pole(X,.18,Z,.018,.34,0x648346)
        for(let k=0;k<6;k++)dot(X+.079*Math.cos(k),.33+rr(.03,.068),Z+.079*Math.sin(k),.099,.09,.076,0xf89dae,lump)
        dot(X,.447,Z,.069,.058,.072,0xffcb61,lump)
       }
     }
   }
 }
 const wx=-28,wz=-73
 for(let j=0;j<82;j++)box(-53.65+.272*j,.086,wz,.266,.139,3.53,j%3?0xaa7954:0xb0835e)
 for(let k of [-1,1]){
   const zz=wz+k*1.61
   for(let j=0;j<=10;j++)box(-51.94+j*2,.624,zz,.142,1.26,.14,0x784931)
   for(let a of [.48,.77,1.18])box(-42,a,zz,20.2,.117,.129,0x845137)
 }
 pole(wx,.072,wz,4.67,.33,0xe7cc9d,1,24)
 for(let i=0;i<8;i++){
   const a=(i+.5)*P/4,b=a+P/4
   let x=wx+Math.sin(a)*3.55,z=wz+Math.cos(a)*3.55
   pole(x,1.95,z,.155,3.74,0x8f3826);pole(x,.42,z,.235,.47,0xe6ddc7);hit(x,z,.32,.32)
   pole(x,3.74,z,.29,.21,0xce9d58)
   let X=wx+Math.sin(b)*3.55,Z=wz+Math.cos(b)*3.55
   rod([x,3.44,z],[X,3.44,Z],.145,0x884120)
   if(i!==5)for(let y of [.52,.77,1.02])rod([x,y,z],[X,y,Z],.063,0x8b4127)
   const end=[wx+4.97*Math.sin(a),4.61,wz+4.97*Math.cos(a)]
   rod([x,4.16,z],end,.092,0x495757)
   if(!i)add(cylinder(8,.16),wx,4.9,wz,4.94,1.86,4.94,0x245050,'basic',P/8)
   if(i%2===1){
     pole(x,3.08,z,.017,.61,gold)
     dot(x,2.97,z,.22,.28,.22,0xf56538)
     pole(x,2.61,z,.028,.24,gold)
   }
 }
 pole(wx,5.96,wz,.29,.62,0xd1a65d,.35);dot(wx,6.26,wz,.117,.16,.117,gold)
 box(wx,3.21,wz+3.34,2.54,.83,.16,0x1d383a)
 text(wx,3.2,wz+3.43,2.4,.75,'湖 心 亭','#f5d390','#183939',0,serif)
 // A low inscribed stone at the main approach.
 const rock=-7.4
 box(rock,.23,-25.69,5.72,.46,1.49,0xae9e8d,'stone')
 box(rock,.89,-25.71,5.33,1.14,1.07,0xe9dbbc,'stone')
 text(rock,.956,-25.159,4.27,.97,'月 亮 湖','#962a19','',0,serif,.86);hit(rock,-25.69,5.68,1.44)
 hedge(rock,-26.43,8.54,.63,.62,true);hedge(rock,-24.93,6.41,.46,.41,true)
 for(let x of [-20,-16,1,5])tree(x,x>0?-29:-25,rr(7.4,9.7),.97)
 // The campus bus notice is informational. The boarding point isn't marked on the directory.
 box(8.4,1.46,-6,2.86,1.89,.157,0x194459)
 for(let k of [-1,1])pole(8.4+k*1.17,.69,-6,.076,1.38,iron)
 hit(8.4,-6,2.9,.22)
 art(8.4,1.46,-5.91,2.7,1.69,'bus',(c,W,H)=>{
   c.fillStyle='#fcf5de';c.fillRect(0,0,W,H);c.fillStyle='#11695f';c.fillRect(0,0,W,156)
   c.fillStyle='white';c.font='bold 78px '+font;c.fillText('教职工校巴信息',60,102)
   c.fillStyle='#1d4842';c.font='bold 56px '+font;c.fillText('大旺校区　 →　 星湖校区',56,276)
   c.font='53px '+font;c.fillText('上车地点',56,398)
   c.fillText('行政服务中心一楼门口',56,506)
 })
 finish()
 for(const z of [-17,-44,-52,-77,-93,-118,-124,-150]){
    for(let x of [-89.5,-135.3])tree(x,z,rr(6,9))
 }
 for(let z of [-25,-57,-98,-130]){
   lamp(-88.3,z,1,true);lamp(-136.05,z,-1,true)
 }
 for(let j=0;j<16;j++){
   let [x,z]=shore(j*.3927,4.42)
   if(!onPath(x,z,.1)&&!blocked(x,z,1.23)&&!(x<-42&&Math.abs(z+73)<4))lamp(x,z,x>-16?1:-1)
 }
 for(let i=0;i<55;i++){
   const x=-299+7.18*i
   if(Math.abs(x+250)>6)tree(x,-239,rr(8,15))
   if(x<-61||x>56)tree(x,29.68+rr(-.8,.8),rr(10,15))
 }
 for(let z=-233;z<28;z+=7.3){
   if(Math.abs(z+165)>7.6)tree(91,z,rr(9,14))
   tree(-298,z,rr(9,14))
 }
 const gardens=[[-42,-178,74,49,56],[-137,-225,79,52,60],[-85,-203,63,35,38],[31,-135,46,105,75],[-72,-118,23,85,24],[-237,-122,89,42,23],[-246,-228,76,65,24],[-90,-4,65,29,21],[-230,-237,61,18,17],[-258,-146,70,78,26],[21,-31,44,44,29],[-80,-83,29,70,20]]
 for(const [X,Z,W,D,N] of gardens){
   for(let j=0;j<N*5;j++){
     const x=X+W*R(),z=Z+D*R()

     if(x> -146&&x< -78&&[-32,-64,-105,-137].some(y=>Math.abs(z-y)<5.8))continue
     if(x< -239&&z< -44&&z>-237)continue
     if(x>=-238&&x<=-137&&z>=-175&&z<=-130)continue
     if(Math.abs(x+199)<3.5&&z>=-182&&z<=-107)continue
     if(x< -294||x>87||z<-236||z>25||waterAt(x,z,2)||onPath(x,z,1.45)||blocked(x,z,1.66))continue
     if(x<-144&&z>-80||x<-158&&x>-220&&z< -132||Math.abs(x)<23&&z> -24)continue
     if(buildings.some(([a,b,w,d])=>Math.abs(x-a)<w/2+1.39&&Math.abs(z-b-1.5)<d/2+3.85))continue
     if(parking.some(([a,b,w,d])=>Math.abs(x-a)<w/2+.8&&Math.abs(z-b)<d/2+.8))continue
     if(trees.some(t=>(x-t.x)**2+(z-t.z)**2<26))continue
     if(runCourse.some(s=>Math.hypot(s.x-x,s.z-z)<3))continue
     tree(x,z,rr(7,13),rr(.87,1.27))
   }finish()
 }
 for(const x of [-235,-215,-195,-175,-155]){
   tree(x,-42.35,rr(6,8));tree(x,-79.1,rr(6.8,9.2))
 }
 for(let j=0;j<28;j++){
   const x=rr(-28,49),z=rr(-174,-129)
   if(blocked(x,z,2.64)||onPath(x,z,3.57))continue
   hedge(x,z,5,.84,.82,j%3===0)
 }
 for(const z of [-41,-54,-76,-115,-126,-148]){
   for(const x of [-90.68,-135.55])hedge(x,z,1.02,6.46,.65,true)
 }
 // Animated students with articulated limbs, backpacks and ground contact shadows
 const crowd=new T.Group();scene.add(crowd)
 const groupParts=new Map()
 const contactMat=new T.MeshBasicMaterial({transparent:true,opacity:.39,map:tex(64,64,(c,w,h)=>{
 let g=c.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'#172238');g.addColorStop(1,'#1d294600');c.fillStyle=g;c.fillRect(0,0,64,64)
 }),depthWrite:false})
 function limb(g,geo,c,x,y,z,w,h,d){
 const s=new T.Object3D();g.add(s);s.position.set(x,y,z);s.scale.set(w,h,d)
 if(!groupParts.has(geo))groupParts.set(geo,[])
 groupParts.get(geo).push([s,c]);return s
 }
 function student(x,z,X,Z,index,start){
 const g=new T.Group(),legs=[],arms=[],s=rr(.945,1.053)
 g.scale.setScalar(s);crowd.add(g)
 const shirt=pick([0xe5dfce,0x719ab3,0xf2eddf,0x284960,0x87afaa,0xd99871,0xf7f3e9]),hair=pick([0x292528,0x352927,0x181d24]),pants=pick([0x2b3e53,0x4b6373,0x343941,0x565650])
 const skin=pick([0xe7b598,0xd7a081,0xe4b697]),bag=pick([0xb88c59,0x45627b,0x3e4b5b,0x282d34])
 limb(g,cylinder(10,.89),shirt,0,1.14,0,.219,.556,.148)
 limb(g,ball,shirt,0,1.384,0,.235,.105,.151)
 limb(g,cylinder(9),skin,0,1.48,0,.077,.158,.069)
 limb(g,ball,skin,0,1.606,.014,.128,.166,.127)
 limb(g,ball,hair,0,1.693,-.018,.145,.123,.153)
 limb(g,ball,hair,0,1.61,-.071,.138,.139,.101)
 if(index%2){limb(g,ball,hair,.004,1.529,-.157,.099,.191,.083)}
 for(let a of [-1,1]){
 limb(g,ball,hair,a*.054,1.614,.132,.01,.012,.01)
 limb(g,ball,skin,a*.126,1.58,.001,.027,.039,.023)
 limb(g,ball,bag,a*.152,1.302,.088,.037,.187,.033)
 const leg=new T.Group();leg.position.set(a*.105,.908,0);g.add(leg);legs.push(leg)
 limb(leg,cylinder(7,1.19),pants,0,-.389,0,.08,.849,.084)
 limb(leg,ball,0xece9de,0,-.82,.059,.087,.068,.154)
 const arm=new T.Group();arm.position.set(.226*a,1.354,0);g.add(arm);arms.push(arm)
 limb(arm,ball,shirt,0,-.085,0,.084,.181,.089)
 limb(arm,cylinder(8,1.2),skin,0,-.369,.008,.046,.302,.049)
 limb(arm,ball,skin,0,-.536,.027,.049,.076,.052)
 }
 limb(g,ball,bag,0,1.192,-.178,.204,.292,.134);limb(g,unit,bag,0,1.132,-.194,.338,.329,.198)
 limb(g,unit,0xdbd3be,0,1.06,-.299,.129,.036,.012)
 const shade=new T.Mesh(panel,contactMat);shade.rotation.x=-P/2;shade.scale.set(.98,1.42,1);scene.add(shade)
 const m=Math.hypot(X-x,Z-z)
 const actor={g,update(t){
 let a=(t*1.14/m+start)%2,phase=a>1?2-a:a
 g.position.set(x+(X-x)*phase,.044+Math.abs(Math.cos(t*5))*.035,z+(Z-z)*phase)
 g.rotation.y=Math.atan2(X-x,Z-z)+(a>1?P:0)
 shade.position.set(g.position.x,.069,g.position.z)
 let p=Math.sin(t*5+index)*.454
 for(let i=0;i<2;i++){legs[i].rotation.x=(i?1:-1)*p;arms[i].rotation.x=(i?-1:1)*p*.8-.09}
 }}
 actors.push(actor)
 }
 ;[[-3.83,12,-3.83,-19,.15],[-3.06,11.6,-3.06,-19,.15],[3.45,13,3.45,-18,1.76],
 [2.03,-9,2.03,-19,.42],[-43,-20,-8,-20,.23],[-26,-21,3,-21,.25],[-89,-11,-137,-11,.37],
 [-85,-24,-85,-138,.54],[-83.1,-24,-83.1,-138,.53],[-138,-118,-138,-43,.14],[-113,-85,-133,-85,.66],
 [-150,-129,-222,-129,.5],[-142,-128,-164,-128,.3],[-37,-185,34,-185,.76],[50,-166,82,-166,.26],
 [-224,-43.5,-145,-43.5,.4],[6.1,17,6.1,-9,.29],[-26,18,-8,18,.51],
 [-56,-73,-33,-73,.36],[26.2,-86,26.2,-54,.7],[-218,-36,-184,-36,.76],
 [-237,-145,-237,-95,.8],[-120,-137,-96,-137,.55],[-194,-180,-146,-180,.5],
 [-199.72,-179,-199.72,-109,.51],[-224,-151.4,-164,-151.4,.39],[-166,-153.6,-212,-153.6,.24],[-287,-150.1,-243,-150.1,.62],[-248,-206,-285,-206,.34],[-251,-219,-284,-219,.55],[-238,-207,-238,-147,.09],[-294,-204,-294,-148,.43]].forEach(([x,z,X,Z,s],i)=>student(x,z,X,Z,i,s))
 const crowdMeshes=[]
 for(let [geo,entries] of groupParts){
 let mesh=new T.InstancedMesh(geo,meshMat({}),entries.length)
 mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 entries.forEach((entry,i)=>mesh.setColorAt(i,color.set(entry[1])));scene.add(mesh);crowdMeshes.push([mesh,entries])
 }
 const racket=new T.Group(),shuttle=new T.Group()
 const targetRing=new T.Mesh(new T.RingGeometry(.68,.824,44),new T.MeshBasicMaterial({color:0xffcf4d,side:T.DoubleSide}))
 targetRing.rotation.x=-P/2
 for(const m of [racket,shuttle,targetRing]){scene.add(m);m.visible=false}
 part(shuttle,ball,0xf7e9b0,0,-.035,0,.034,.036,.034)
 part(shuttle,cylinder(16,2.46),0xfffff5,0,.054,0,.032,.128,.032)
 part(shuttle,cylinder(16),0x1d635c,0,-.004,0,.036,.021,.036)
 part(racket,cylinder(9),iron,0,-.282,0,.022,.33,.022)
 part(racket,cylinder(9),0x58b7ad,0,.024,0,.01,.36,.01)
 part(racket,new T.TorusGeometry(.155,.012,6,32),0xe05b30,0,.384,0,1,1.21,1)
 for(let i=-5;i<=5;i++){
   const len=Math.sqrt(1-(i/6)**2)
   part(racket,unit,0xf6f0ca,i*.0255,.384,0,.003,.369*len,.004)
   part(racket,unit,0xf6f0ca,0,.384+.03*i,0,.301*len,.003,.004)
 }
 const hoop=new T.Mesh(new T.SphereGeometry(.129,20,16),meshMat({map:tex(256,128,(c,w,h)=>{
 c.fillStyle='#cf5d28';c.fillRect(0,0,w,h);c.lineWidth=3;c.strokeStyle='#381e1b'
 for(let j=0;j<4;j++){c.beginPath();c.moveTo(64*j,0);c.lineTo(64*j,h);c.stroke()}
 for(let i of [-1,1]){c.beginPath();c.moveTo(0,64);for(let x=0;x<257;x++)c.lineTo(x,64+i*(26+22*Math.cos(x*P/64)));c.stroke()}
 })}))
 scene.add(hoop);hoop.position.set(-191.46,.197,-66)
 const birds=[]
 for(let i=0;i<9;i++){
 const b=new T.Group();scene.add(b)
 for(let j of [-1,1])part(b,lump,0x35414b,j*.32,.07,0,.365,.066,.147).rotation.z=.28*j
 birds.push(b)
 }
 finish()
 const navIcon=tex(128,128,(c,W,H)=>{
   c.lineJoin='round';c.beginPath()
   c.moveTo(63,14);c.lineTo(118,72);c.lineTo(116,107);c.lineTo(63,56);c.lineTo(11,107);c.lineTo(9,72)
   c.closePath();c.strokeStyle='#173d3d';c.lineWidth=11;c.stroke();c.lineWidth=5;c.strokeStyle='#fff7d2';c.stroke()
   c.fillStyle='#ffc04c';c.fill()
 })
 const routeArrows=new T.InstancedMesh(new T.PlaneGeometry(.91,.91),new T.MeshBasicMaterial({map:navIcon,alphaTest:.36}),14)
 routeArrows.frustumCulled=false;routeArrows.count=0;scene.add(routeArrows)
 const stepMat=new T.Object3D()
 function guide(p,trail){
   routeArrows.count=0
   if(!trail?.length)return
   let from=p,dist=1.96
   for(const to of trail){
     let dx=to.x-from.x,dz=to.z-from.z,len=Math.hypot(dx,dz)
     while(dist<len&&routeArrows.count<14){
       const x=from.x+dx*dist/len,z=from.z+dz*dist/len
       const onDeck=x>=-54&&x< -23&&Math.abs(z+73)<3.9
       stepMat.position.set(x,onDeck?.254:.135,z)
       stepMat.rotation.set(-P/2,-Math.atan2(dx,-dz),0,'YXZ')
       stepMat.updateMatrix()
       routeArrows.setMatrixAt(routeArrows.count++,stepMat.matrix)
       dist+=2.27
     }
     if(routeArrows.count>=14)break
     dist-=len;from=to
   }
   routeArrows.instanceMatrix.needsUpdate=true
 }
 const spatial=[]
 for(const m of scene.children){
   if(m.isMesh&&!m.isInstancedMesh&&m.matrixAutoUpdate&&m.geometry&&m.position.lengthSq()===0&&m.scale.x===1){
     const geo=m.geometry
     if(!geo.boundingSphere)geo.computeBoundingSphere()
     const {center:c,radius:r}=geo.boundingSphere
     if(r<82&&Math.abs(c.x)+Math.abs(c.z)>3){
       const isLeaves=m.material===mats.leaf
       spatial.push([m,c.x,c.z,(r+(low?106:137))**2,m.castShadow,(r+(isLeaves?58:66))**2])
       m.updateMatrix();m.matrixAutoUpdate=false
     }
   }
 }
 let lastX=500,lastZ=500
 function updateScenery(point,t){
   waterMaterial.uniforms.tick.value=t;waterMaterial.uniforms.eve.value=+evening
   if(Math.abs(point.x-lastX)+Math.abs(point.z-lastZ)<3)return
   lastX=point.x;lastZ=point.z
   for(const [m,x,z,r,casts,near] of spatial){
      const d=(x-lastX)**2+(z-lastZ)**2
      m.visible=d<r;m.castShadow=casts&&d<near
   }
 }
 let cycle=-10,fromRight=true
 function jointMotion(dt){
 // Two-link inverse kinematics, with a vertical wrist and a moving workpiece.
 const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)}
 let angle=-P*smooth((dt-1.65)/2.65)
 if(!fromRight)angle=-P-angle
 let lift=1-smooth(dt/.86)+smooth((dt-1.12)/.72)-smooth((dt-4.19)/.76)+smooth((dt-5.24)/.9)
 const along=-angle/P
 const H=1.126+(1.126-.97)*(-along)
 let a=1.59,b=1.83,X=2.16+along*.03,Y=H+.545+lift*1.13-1.30
 const bend=Math.acos(Math.max(-1,Math.min(1,(X*X+Y*Y-a*a-b*b)/(2*a*b))))
 const base=Math.atan2(Y,X)+Math.atan2(b*Math.sin(bend),a+b*Math.cos(bend))
 robot.rotation.y=angle;shoulder.rotation.z=base-P/2;arm.rotation.z=P/2-bend
 grip.rotation.z=-shoulder.rotation.z-arm.rotation.z
 const span=.192-.042*(smooth((dt-.86)/.25)-smooth((dt-4.98)/.25))
 claws[0].position.x=-span;claws[1].position.x=span
 const held=dt>1.02&&dt<5.12
 payload.position.set(rx+Math.cos(angle)*X,held?H+lift*1.13:H,rz-Math.sin(angle)*X)
 payload.rotation.y=angle
 control.material.color.set(dt<6.2?0x68ff7d:0x45bdbe)
 }
 jointMotion(0)
 
 function animate(t,camera){
 const point=camera.position
 sky.dome.position.copy(point);sky.uniforms.time.value=t
 updateScenery(point,t)
 moveLight(point.x,point.z)
 const fp=flag.geometry.attributes.position
 for(let i=0;i<fp.count;i++){
 const x=fp.getX(i)+1.38;fp.setZ(i,x*(.108*Math.sin(x*3.22-t*4.8)+.033*Math.sin(x*6-t*7+i*.14)))}
 fp.needsUpdate=true;flag.geometry.computeVertexNormals()
 actors.forEach(a=>a.update(t));crowd.updateMatrixWorld()
 for(let [mesh,entries] of crowdMeshes){
 entries.forEach((e,i)=>mesh.setMatrixAt(i,e[0].matrixWorld));mesh.instanceMatrix.needsUpdate=true}
 const dt=t-cycle
 if(dt<6.6)jointMotion(dt)
 else control.material.color.set(0x45bdbe)
 birds.forEach((b,i)=>{
 const t1=t*.081+i*.121;b.position.set(Math.cos(t1)*58-21,rrBird(i)+Math.sin(t1),-45+Math.sin(t1)*34-i*3)
 b.children[0].rotation.z=-.31-.58*Math.sin(5*t+i);b.children[1].rotation.z=-b.children[0].rotation.z
 })
 }
 function rrBird(i){return 20+Math.sin(i*2.17)*3.6}
 return {animate,light,hoop,racket,shuttle,targetRing,football,ballShade,guide,startRobot(t){if(cycle>=0)fromRight=!fromRight;cycle=t},refresh(x,z){moveLight(x,z,true)}}
}
