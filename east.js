import * as T from './three.js'

// Model coordinates in metres, +Z faces the road. The three passage centres
// and tower bases are shared by the scene, collisions and campus map.
const pi=Math.PI
export const eastLanes=[-10.6,0,10.6]
export function eastView(camera){
 const f=camera.fov*pi/360, halfWidth=camera.aspect*Math.tan(f)
 const z=Math.min(43.7,Math.max(2.7+20/halfWidth,25.6,14.7/Math.tan(f*.90)))
 const pitch=.46*(Math.atan2(23.9,z)-Math.atan2(1.67,z-2.5))
 return [0,z,0,pitch]
}
export function clearOfEastRoad(x,z){
 if(Math.abs(x)>60||z< -18)return true
 if(z>=10.8 && z<=32.3)return false
 if(Math.abs(x)<21.6&&z>=-5.8)return false
 return z< -5.8?Math.abs(x)>15.7:true
}
export function buildEastGate({add,box,ground,hit,map,path,pole,rod,dot,art,crest,serif,tex,meshMat}){
 const wall=0xecd9b4,cream=0xffedcd,light=0xfff2db,clay=0xc89e7c,shadow=0x9d7057,
 rose=0xd0a185,brass=0xb49054,slate=0x384253,iron=0x302f32,steel=0x80847c
 const block=(x,y,z,w,h,d,col)=>box(x,y,z,w,h,d,col,'stone')
 const both=[-1,1],face=s=>s>0?0:pi
 function relief(x,z,pts,depth,col,m='stone'){
   const sh=new T.Shape(pts.map(([u,v])=>new T.Vector2(u,v)))
   sh.closePath()
   add(new T.ExtrudeGeometry(sh,{depth,bevelEnabled:false}),x,0,z-depth*.5,1,1,1,col,m)
 }
 function course(x,y,z,w,d,rows){
   for(const [h,e,c] of rows){block(x,y+h/2,z,w+2*e,h,d+2*e,c);y+=h}
 }
 const cornice=[[.09,.04,shadow],[.13,.115,rose],[.08,.19,clay],[.18,.27,cream],[.095,.32,rose],[.085,.34,shadow]]
 // A recessed stone panel with raised leaf scrolls, central flowers and bevels.
 function plaque(x,y,z,w,h){
   const s=Math.sign(z)
   block(x,y,z,w,h,.135,clay)
   for(const k of both){
     block(x+k*(w/2-.048),y,z+s*.06,.09,h,.1,cream)
     block(x,y+k*(h/2-.045),z+s*.06,w-.18,.09,.1,k>0?shadow:cream)
   }
   art(x,y,z+.08*s,w-.2,h-.2,'rinceau',(c,W,H)=>{
     c.scale(W/560,H/210)
     c.fillStyle='#cc9f7c';c.fillRect(0,0,560,210)
     for(const [delta,color] of [[4,'#90604a'],[-2,'#fbe0b5'],[0,'#dfb590']]){
       c.save();c.translate(280,105+delta);c.fillStyle=c.strokeStyle=color;c.lineWidth=6
       c.strokeRect(-274,-99,548,198)
       for(let k of both)for(let j of both){
         c.save();c.scale(k,j)
         c.beginPath();c.moveTo(18,7);c.bezierCurveTo(100,-18,98,92,169,66)
         c.bezierCurveTo(227,30,149,-13,138,26);c.bezierCurveTo(135,47,163,46,162,34);c.stroke()
         for(let [X,Y,A,B] of [[67,22,1.3,44],[100,53,2.9,41],[109,21,2.5,55],[176,65,.13,77],[195,30,-.28,60],[26,16,.92,59],[39,67,0,38]]){
           c.save();c.translate(X,Y);c.rotate(A);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(B*.4,23,B,0);c.quadraticCurveTo(B*.52,-23,0,0);c.fill();c.restore()
         }
         c.restore()
       }
       for(let i=0;i<8;i++){c.rotate(pi/4);c.beginPath();c.ellipse(0,26,8,20,0,0,pi*2);c.fill()}
       c.beginPath();c.arc(0,0,12,0,pi*2);c.fill();c.restore()
     }
   },face(s),512,176)
 }
 function arch(x,r,spring,top){
   const depth=3.74,faceZ=depth/2,cap=spring+r
   const curve=(a,R)=>[R*Math.cos(a),spring+R*Math.sin(a)]
   const rim=(inner,outer,a,b,z,d,col,count=32)=>{
     const pts=[]
     for(let i=0;i<=count;i++)pts.push(curve(a+(b-a)*i/count,inner))
     for(let i=count;i>=0;i--)pts.push(curve(a+(b-a)*i/count,outer))
     relief(x,z,pts,d,col)
   }
   const pts=[[-r,top],[r,top]]
   for(let i=0;i<=40;i++)pts.push(curve(i*pi/40,r))
   relief(x,0,pts,depth,wall)
   // Recessed soffit and graduated archivolts
   rim(r-.08,r+.01,0,pi,0,depth+.06,clay,40)
   for(const s of both){
     const Z=s*faceZ
     for(const [a,b,d,c] of [[-.09,.02,.155,shadow],[.02,.105,.21,clay],[.105,.26,.135,rose],[.26,.325,.185,shadow],[.325,.376,.155,light]])
       rim(r+a,r+b,0,pi,Z+s*d*.5,d+.008,c,40)
     const n=x?5:7
     for(let j=1;j<n;j++){
       const a=j*pi/n,R=r+.38
       const q=Math.min((r-.025)/Math.abs(Math.cos(a)),(top-spring-.25)/Math.sin(a))
       if(q<=R)continue
       const [u,v]=curve(a,R),[U,V]=curve(a,q)
       rod([x+u,v,Z+s*.006],[x+U,V,Z+s*.006],.022,shadow,5)
     }
     block(x,top-.19,Z+s*.04,2*r,.069,.12,clay)
     const shape=[[-.31,cap-.17],[-.54,cap+.73],[.54,cap+.73],[.31,cap-.17]]
     relief(x,Z+s*.202,shape,.36,rose)
     block(x,cap+.75,Z+s*.23,1.09,.12,.42,cream)
     block(x,cap-.148,Z+s*.2,.7,.085,.435,clay)
     for(const k of both){
       const X=x+k*(r-.1)
       block(X,spring,Z+s*.02,.57,.17,.45,shadow)
       block(X,spring+.13,Z+s*.07,.72,.12,.5,rose)
     }
   }
   for(const k of both){
     block(x+k*r,spring/2,0,.18,spring,depth,wall)
     block(x+k*r,spring+.065,0,.52,.24,depth+.22,clay)
     // Folded black wrought iron leaves stay flush with the jambs.
     const X=x+k*(r-.21)
     for(let j=0;j<17;j++){
       const z=-1.64+j*.192,h=2.82+.13*Math.cos(z*2)
       pole(X,h*.5,z,.027,h,iron,1,6)
       pole(X,h+.07,z,.067,.17,brass,.06,6)
     }
     for(const y of [.25,.53,2.16,2.51])box(X,y,-.09,.11,.075,3.24,iron)
     hit(X,0,.18,3.65)
   }
 }
 arch(0,3.8,5.14,11.22)
 block(0,12.65,0,7.74,2.86,4.02,wall)
 course(0,10.98,0,7.72,3.94,[[.11,.08,shadow],[.15,.19,rose],[.088,.27,cream]])
 course(0,13.47,0,7.86,3.98,cornice)
 for(const s of both){
   const X=10.6*s
   arch(X,2.96,4.42,9.34)
   course(X,9.25,0,6.05,3.77,[[.085,.09,shadow],[.107,.16,rose],[.065,.205,cream]])
   block(X,10.63,0,6.12,2.26,3.95,wall)
   course(X,11.7,0,6.09,3.91,cornice)
   // Curved parapet between the two turrets
   const edge=[]
   for(let j=0;j<=16;j++){
     const f=j/16
     edge.push([s*(7.42+6.19*f),12.56+1.45*(1-f)**2])
   }
   relief(0,0,[[7.42*s,12.34],[13.61*s,12.34],...edge.slice().reverse()],3.51,wall)
   relief(0,0,[...edge,...edge.slice().reverse().map(([u,v])=>[u,v+.16])],3.91,rose)
   for(const j of both)plaque(X,10.64,j*2.006,3.48,1.62)
 }
 // Stepped centre crown, dark calligraphic lettering and shield.
 for(const [y,w,h] of [[14.07,7.82,.63],[14.76,6.18,.71],[15.52,4.14,.92]]){
   block(0,y+h/2,0,w,h,3.69,wall)
   block(0,y+h+.024,0,w+.12,.092,3.83,clay)
 }
 for(const s of both){
   art(0,12.29,s*2.027,6.36,1.09,'east-title',(c,W,H)=>{
     c.textBaseline='middle';c.textAlign='center'
     const name='广东工商职业技术大学'
     c.font='900 '+Math.round(H*.71)+'px '+serif
     ;[...name].forEach((t,i)=>{
       const X=(i+.5)*W/name.length
       c.strokeStyle='#4c382e';c.lineWidth=3;c.shadowColor='#724d38b3';c.shadowOffsetX=6;c.shadowOffsetY=9;c.shadowBlur=5
       c.strokeText(t,X,H*.485,W*.096);c.shadowColor='transparent';c.fillStyle='#302c2a';c.fillText(t,X,H*.485,W*.096)
     })
   },face(s),2048,352)
   art(0,15.29,s*1.97,1.41,1.41,'east-shield',crest,face(s),256)
 }
 for(const j of both)rod([1.42*j,16.5,.42],[1.42*j,17.1,.42],.028,steel)
 for(let y of [16.78,17.07])rod([-1.42,y,.42],[1.42,y,.42],.024,steel)
 pole(0,21.23,0,.063,9.64,steel,.57,12)
 dot(0,26.1,0,.095,.11,.095,brass)
 // Slate fish-scale tiles, lead ribs and dormer windows
 const roofMaterial=meshMat({map:tex(768,192,(c,W,H)=>{
   c.fillStyle='#22262d';c.fillRect(0,0,W,H)
   for(let j=0;j<12;j++)for(let i=-1;i<53;i++){
     const x=(i+(j%2)*.5)*15,y=(11-j)*16
     c.fillStyle=['#464956','#343746','#595559','#404252','#4f5261'][(i*7+j*9+9)%5]
     c.beginPath();c.moveTo(x,y);c.lineTo(x+14,y);c.lineTo(x+14,y+13);c.quadraticCurveTo(x+7,y+24,x,y+13);c.fill()
     c.strokeStyle='#252837';c.lineWidth=1;c.stroke()
   }
 }),vertexColors:true})
 const dome=new T.LatheGeometry([[1.87,0],[1.83,.46],[1.69,.86],[1.43,1.23],[1.08,1.54],[.73,1.75],[.38,1.86],[0,1.91]].map(([x,y])=>new T.Vector2(x,y)),32)
 function turret(x,y){
   add(dome,x,y,0,1,1,1,0xffffff,roofMaterial)
   for(let i=0;i<8;i++){
     const a=pi*(i+.5)/4
     let prev
     for(const pt of dome.parameters.points.slice(0,7)){
       const p=[x+Math.cos(a)*pt.x,y+pt.y+.014,Math.sin(a)*pt.x]
       if(prev)rod(prev,p,.036,brass);prev=p
     }
   }
   for(const j of both){
     block(x,y+.37,1.67*j,1.03,.78,.65,clay)
     const front=2.01*j
     const cap=[[.518,y+.73]]
     for(let i=0;i<=16;i++)cap.push([.52*Math.cos(pi*i/16),y+.73+.52*Math.sin(pi*i/16)])
     relief(x,1.675*j,cap,.64,rose)
     art(x,y+.568,front,1.07,1.16,'dormer',(c,W,H)=>{
       for(const [r,col] of [[.49,'#f6d6a1'],[.45,'#6b4635'],[.39,'#dcb688'],[.307,'#1d2630']]){
         c.beginPath();c.arc(W/2,H*.48,r*W,pi,2*pi);c.lineTo(W*(.5+r),H);c.lineTo(W*(.5-r),H);c.fillStyle=col;c.fill()
       }
       c.fillStyle='#5b6064';for(let i=-2;i<=2;i++)c.fillRect(W*(.49+.099*i),H*.41,3,H*.57)
     },face(j),144,156)
     block(x,y+.043,1.93*j,1.33,.14,.42,cream)
   }
   for(const [h,r,H,c,t] of [[1.3,.58,.15,clay,.81],[1.45,.43,.21,brass,.93],[1.62,.44,.13,iron,.71],[1.81,.33,.31,slate,.49],[2.04,.161,.24,iron,.3],[2.92,.055,1.6,iron,.12]])pole(x,y+h+.54,0,r,H,c,t,12)
 }
 function tower(x,inner){
   const w=inner?3.86:3.69,Y=inner?12.03:10.25
   block(x,Y/2,0,w,Y,4.36,wall)
   course(x,0,0,w,5.43,[[.18,.23,shadow],[.17,.18,rose],[1.54,.09,rose],[.09,.14,shadow],[.18,.18,clay],[.15,.28,cream],[.085,.16,shadow]])
   hit(x,0,w+.48,5.87);map(x,0,w+.4,5.85)
   for(const s of both){
     for(let i=0;i<4;i++){
       const Z=s*2.816
       block(x,.52+i*.38,Z,w+.1,.032,.023,shadow)
       for(const k of both)block(x+k*(i%2===0?.54:1.32),.71+i*.38,Z,.025,.37,.026,shadow)
     }
     for(const j of both){
       const X=x+j*.952,Z=s*2.434
       block(X,2.47,Z,1.16,.173,1.13,clay)
       for(const [y,r,h,c,k] of [[2.61,.568,.14,cream,.96],[2.72,.52,.09,clay,.97],[2.82,.535,.13,cream,.87],[Y-.73,.453,.107,clay,1.03],[Y-.57,.51,.238,cream,1.19],[Y-.35,.6,.22,wall,1.09]])pole(X,y,Z,r,h,c,k,20)
       const h=Y-3.56
       pole(X,2.84+h/2,Z,.46,h,light,.924,24)
       for(let i=-5;i<=5;i++){
         const a=i*.307
         rod([X+.46*Math.sin(a),2.89,Z+s*.46*Math.cos(a)],[X+.425*Math.sin(a),Y-.8,Z+s*.425*Math.cos(a)],.024,0xd4c4a6,5)
       }
       block(X,Y-.157,Z,1.39,.276,1.26,wall)
       for(const side of both){
         const U=X+side*.45
         for(const [R,zz,c] of [[.197,.55,clay],[.165,.59,light],[.107,.62,rose],[.071,.66,cream]])
           rod([U,Y-.41,Z+s*zz],[U,Y-.41,Z+s*(zz+.064)],R,c,12)
       }
     }
   }
   course(x,Y,0,w,5.88,cornice)
   block(x,Y+1.568,0,w-.13,1.835,4.77,wall)
   for(let s of both)plaque(x,Y+1.54,2.45*s,inner?2.79:1.45,1.21)
   course(x,Y+2.435,0,w-.12,4.72,cornice)
   block(x,Y+3.431,0,w-.21,.68,4.33,wall)
   course(x,Y+3.74,0,w-.11,4.34,[[.09,.085,shadow],[.14,.128,rose],[.09,.19,cream]])
   turret(x,Y+4.04)
   for(let s of both)for(let j of both){
     pole(x+1.75*s,Y+4.33,1.98*j,.049,.52,brass,.44)
     dot(x+1.75*s,Y+4.59,1.98*j,.06,.08,.06,brass)
   }
 }
 for(const k of both){
   tower(5.718*k,true);tower(15.394*k,false)
   block(20.66*k,1.03,0,6.9,2.04,.62,wall)
   block(20.66*k,2.09,0,6.95,.16,.82,clay)
   hit(k*20.66,0,6.85,.8)
 }
 // Small charcoal guard kiosk, set to the right of the pedestrian arch
 const X=16.91,Z=4.74
 box(X,1.26,Z,2.55,2.52,2.12,iron);hit(X,Z,2.6,2.16);map(X,Z,2.6,2.16)
 for(let k of both){
   box(X,1.66,Z+1.071*k,2.36,1.22,.046,0x798590,'glass')
   box(X+1.29*k,1.66,Z,.044,1.22,1.93,0x84969d,'glass')
   box(X,1.66,Z+1.11*k,.061,1.23,.068,iron)
   box(X+k*1.32,1.66,Z,.064,1.23,.057,iron)
 }
 box(X,2.48,Z,3.12,.143,2.68,iron)
 add(new T.CylinderGeometry(.49,1,.86,4,1,false,pi/4),X,2.97,Z,2.2,1,1.88,0x393942)
 box(X,3.43,Z,1.56,.1,1.38,iron)
 // Asphalt forecourt, side footways and painted pedestrian crossing
 path(0,15,50,34,'tile',.004)
 path(0,4.36,27.25,15.64,'road',.012,0xe3e2e0)
 for(const x of eastLanes.filter(Boolean)){
   path(x,.4,5.7,22.2,'tile',.02)
   path(x,-11.83,5.7,2.31,'tile',.011)
   path(x*.5,-11.83,Math.abs(x),2.31,'tile',.008)
 }
 path(0,22.25,128,20.5,'road',.015,0xdcdcd9)
 path(0,38.6,124,12.2,'tile',.009)
 const white=0xfffef4
 for(let j=-12;j<=12;j++)ground(j*1.04,13.48,.51,3.99,'basic',white,.034)
 for(const z of [16,28.67])ground(0,z,127,.13,'basic',white,.029)
 for(const z of [22.15,22.39])ground(0,z,127,.09,'basic',0xefc04b,.027)
 for(let i=-10;i<=10;i++)for(let z of [19.05,25.56])ground(i*6,z,3.12,.122,'basic',white,.028)
 for(let k of both){
   ground(k*13.59,3.45,.11,16.7,'basic',white,.03)
   for(let j=0;j<4;j++){
     let x=(j*18-18)*k,z=k>0?20.59:24
     ground(x,z,3.54,.158,'basic',white,.038)
     reliefArrow(x,z,k)
   }
 }
 function reliefArrow(x,z,k){
   const sh=new T.Shape([[-2.81,0],[-1.58,-.362],[-1.58,.362]].map(([u,v])=>new T.Vector2(k*u,v)))
   add(new T.ShapeGeometry(sh),x,.039,z,1,1,1,white,'basic',0,-pi/2)
 }
}
