import {library,buildLibrary} from './reading.js'
// X points north. The lecture hall faces along the parking lane, the incubator
// faces across it. Their upper classrooms have a separate collision layer.
const P=Math.PI, both=[-1,1], white=0xfff8e8, cream=0xf8efde,stone=0xe1c5ab,
 oak=0xc79c68,ply=0xe3bf89,iron=0x344445,teal=0x215864,brass=0xe0b779
export const doors={hall:[-23.5,-195.6],hub:[-14.5,-202]}
export const views={
 hallRoad:[5,-187.35,-1.19,.157], hall:[-10.6,-194.65,-1.5,.213],
 lecture:[-37,-195.6,0,.066],hub:[-14.5,-196,0,.35],
 corner:[-4.1,-185.3,-.913,.222]
}
export const upper={
 hall:{x:-37,z:-206,y:6.84,name:'5 栋教学区',num:5,exit:views.lecture},
 hub:{x:-14.5,z:-212,y:6.84,name:'6 栋教学区',num:6,exit:views.hub}
}
export function roomBlocked(room,x,z){
 const a=Math.abs(x-room.x),b=z-room.z
 if(a>5.52||Math.abs(b)>6.51)return true
 if(a<1.6&&Math.abs(b+5.15)<.9)return true
 return a>0.7&&a<4.99&&[-3.04,-1.23,.58,2.39,4.2].some(row=>b>row-.53&&b<row+1.13)
}
export function buildLecturePair(t,[x,z,w,d,levels,name,kind]){
 const {box,hit,ground,text,art,serif,font,path,map,pillar,rod,pole,dot,crest}=t
 const isHall=kind==='hall', [X,Z]=doors[kind],r=upper[kind]
 const H=3.36*levels+.3,front=z+d/2,rear=z-d/2,end=x+w/2
 map(x,z,w,d)
 function wall(a,b,c,e,h=6.52){
   box(a,h/2,b,c,h,e,cream,'stone');hit(a,b,c,e)
 }
 // No elevated architectural detail participates in ground-level collision.
 box(x,6.68,z,w,.32,d,cream)
 box(x,(H+10.06)/2,z,w,H-10.06,d,cream,'stone')
 for(let k of both){
   box(x,8.45,z+k*(d/2-.18),w,3.23,.36,cream,'stone')
   box(x+k*(w/2-.18),8.45,z,.36,3.23,d,cream,'stone')
 }
 box(x,H+.21,z,w+.7,.55,d+.73,white,'stone')
 box(x,H+1.13,z,w*.49,1.45,d*.46,0xd0bba5,'stone')
 box(x,H+1.9,z,w*.5,.14,d*.5,0x776855)
 for(let f=2;f<=levels;f++){
   box(x,3.36*f-.06,z,w+.6,.13,d+.6,stone)
   box(x,3.36*f+.068,z,w+.72,.12,d+.72,white)
 }
 for(const k of both)for(const j of both)
   box(x+k*(w/2-.21),H/2,z+j*(d/2-.22),.65,H,.65,0xc69e7e,'stone')
 for(const k of both)for(const side of [true,false]){
   const L=side?d:w, n=Math.floor(L/3.39),faceX=x+k*w/2,faceZ=z+k*d/2
   for(let i=0;i<n;i++){
     const off=(i-(n-1)/2)*L/n
     const atDoor=k===1&&side===isHall&&Math.abs(side?z+off-Z:x+off-X)<6.29
     if(atDoor)continue
     function sash(y,q,s,h,c,m){if(side)box(faceX+k*q,y,z+off,s,h,2.55,c,m)
       else box(x+off,y,faceZ+k*q,2.55,h,s,c,m)}
     for(let f=0;f<levels;f++){
       const Y=1.92+3.36*f
       if(f<2&&isHall&&k<0)continue
       if(f===0&&isHall&&side)continue
       if(!isHall&&!side&&k>0&&f===0&&Math.abs(x+off-library.x)<library.half+1.28)continue
       sash(Y,.1,.21,2.08,0x656962)
       sash(Y,.22,.044,1.91,0xbbd6dc,'glass')
       sash(Y+.45,.26,.065,.078,white)
       if(side)box(faceX+k*.26,Y,z+off,.075,1.95,.077,white)
       else box(x+off,Y,faceZ+k*.26,.077,1.95,.075,white)
       sash(Y-1.07,.186,.41,.122,stone)
     }
   }
 }
 // The common corner is open from the car park to both entrances.
 if(isHall){
   path(-16.35,Z,14.37,12.37,'tile',.039,0xe2ded4)
   path(-6.25,-195.13,9.14,11.37,'tile',.035,0xe2ded4)
   ground(x,z,w,d,'tile',0xe5e0d8,.081)
   wall(x,rear,w,.29);wall(x,front,w,.29);wall(x-w/2,z,.3,d)
   for(const [a,b] of [[rear,Z-2.66],[Z+2.66,front]])wall(X,(a+b)/2,.32,b-a)
   box(X,5.08,Z,.36,2.88,5.38,cream)
   auditorium()
 }else{
   const left=x-w/2
   wall((left+X-2.66)/2,front,X-2.66-left,.31)
   const a=library.x-library.half,b=library.x+library.half
   wall((a+X+2.66)/2,front,a-X-2.66,.31)
   wall((end+b)/2,front,end-b,.31)
   box(library.x,4.97,front,b-a,3.1,.31,cream,'stone')
   buildLibrary(t)
   box(X,5.08,front,5.4,2.88,.35,cream)
   wall(x,rear,w,.35)
   for(const k of both)wall(x+k*w/2,z,.32,d)
   // Walk-in project lobby at the near end of the long classroom block.
   for(const k of both)wall(X+k*6.6,Z-5,.23,10)
   wall(X,Z-10,13.2,.28)
   ground(X,Z-5,13.2,10,'tile',0xebe7dd,.079)
   box(X,4.52,Z-5,13.2,.22,10,white)
   for(let j=-1;j<=1;j++)for(let i=0;i<3;i++)box(X+j*3.65,4.38,Z-2-i*2.86,2.35,.045,.35,white,'lamp')
   box(X,2.22,Z-9.76,12.9,4.35,.16,oak)
   for(let j=-24;j<=24;j++)box(X+j*.254,2.22,Z-9.65,.082,4.32,.12,ply)
   box(X,2.57,Z-9.47,8.71,2.39,.23,teal)
   text(X,2.85,Z-9.32,6.24,.85,name,'#fff1cb','',0,serif,.9)
   text(X,1.99,Z-9.32,5.49,.43,'创 意 工 坊   /   项 目 展 示','#fff6df')
   box(X, .61,Z-7.4,5.3,1.16,1.01,oak);hit(X,Z-7.4,5.3,1.01)
   box(X,1.23,Z-7.4,5.5,.12,1.2,white)
   for(const k of both){
     box(X+k*1.66,1.49,Z-7.5,.67,.42,.1,iron)
     box(X+k*1.66,1.35,Z-7.49,.13,.31,.14,iron)
   }
   path(x,front+1.76,w,5.38,'tile',.027)
 }
 // Build the portals in local coordinates, so all door details turn together.
 function pos(u,v){return isHall?[X+v,Z-u]:[X+u,Z+v]}
 function part(u,y,v,a,h,b,c,m){const [xx,zz]=pos(u,v);box(xx,y,zz,isHall?b:a,h,isHall?a:b,c,m)}
 function label(y,v,a,h,s,yaw=0){const [xx,zz]=pos(0,v);text(xx,y,zz,a,h,s,'#fff2d2','',(isHall?P/2:0)+yaw,serif,.91)}
 for(const k of both){
   const [a,b]=pos(k*4.34,2.43)
   pillar(a,b,3.78,.52,.52);hit(a,b,1.02,1.02)
   part(k*4.11,1.99,.21,2.63,2.97,.19,0xb9d6dd,'glass')
   part(k*4.15,2,.35,.086,3,.07,iron)
   part(k*4.15,2.76,.35,2.58,.076,.07,iron)
   part(k*2.68,1.84,.18,.23,3.63,.55,iron)
   part(k*2.51,1.83,.92,.098,3.52,1.71,0xb9d8de,'glass')
   part(k*2.51,1.83,1.79,.15,3.56,.096,iron)
   part(k*2.39,1.28,1.58,.06,.77,.072,brass)
   const [ex,ez]=pos(k*2.56,.91);hit(ex,ez,isHall?1.8:.23,isHall?.23:1.8)
   part(k*5.32,H/2+.12,.29,.53,H,.81,0xc9a586,'stone')
 }
 part(0,3.77,1.51,10.62,.27,3.51,stone)
 part(0,4.32,3.21,10.72,1.19,.26,teal)
 part(0,4.99,1.52,11.03,.18,3.9,white)
 part(0,3.77,3.36,10.72,.066,.043,brass)
 label(4.34,3.362,8.85,1.03,name)
 for(let i=-1;i<=1;i++)part(i*2.88,3.616,1.51,1.76,.036,.31,white,'lamp')
 part(0,11.12,.2,10.14,11.74,.47,0xa6bbc2,'glass')
 for(let i=-4;i<=4;i++)part(i*1.13,11.12,.48,.093,11.74,.08,white)
 for(let i=2;i<=5;i++)part(0,3.36*i,.48,10.18,.093,.086,white)
 part(0,3.91,-.27,5.21,.59,.095,teal)
 label(3.91,-.335,4.63,.45,isHall?'出口　·　圆梦园孵化城':'出口　·　智汇大讲堂',P)
 function auditorium(){
   // Warm ash battens, an ivory screen and slate upholstered seats.
   box(x,.235,z-12,w-1,.45,9,oak);hit(x,z-12,w-1,9)
   box(x,.42,z-7.49,w-1,.058,.04,ply)
   box(x,3.37,z-14.65,w-1.1,6.1,.41,0x896d50)
   for(let i=-39;i<=39;i++)box(x+.321*i,3.39,z-14.32,.134,6.03,.25,oak)
   for(let k of both){
     for(let j=0;j<10;j++)box(x+k*13.11,3.43,z-12.86+j*2.42,.28,5.72,2.34,j%2?0xdac9af:0xe5d5bc)
     box(x+k*12.94,1.06,z-2,.12,1.41,24,oak)
     box(x+k*12.88,5.93,z-2,.16,.072,24,white,'lamp')
     for(let j=0;j<4;j++)box(x+k*11.17,3.29,z-14.03+j*.098,1.61-j*.26,5.49,.12,j%2?0x455863:0x647982)
     for(let j=0;j<3;j++)box(x+k*8.95,3.37+j*.35,z-14,.069,5.66-j*.71,.24,brass)
   }
   box(x,3.58,z-14.05,16.5,4.56,.25,iron)
   art(x,3.58,z-13.9,16.13,4.18,'seminar',(c,W,H)=>{
     const g=c.createLinearGradient(0,0,W,H)
     g.addColorStop(0,'#d9eced');g.addColorStop(.57,'#fffcef');g.addColorStop(1,'#dce8e5')
     c.fillStyle=g;c.fillRect(0,0,W,H)
     for(let j=0;j<11;j++){
       c.strokeStyle=j===5?'#c2a06d':'#94b7b9';c.lineWidth=1.6
       c.beginPath();c.moveTo(0,H*.67+j*7);c.bezierCurveTo(W*.27,H*1.2,W*.62,H*.44+j*9,W,H*.7+j*4);c.stroke()
     }
     c.fillStyle='#18495c';c.textAlign='center'
     c.font='bold 65px '+serif;c.fillText('智 汇 大 讲 堂',W/2,124)
     c.font='26px '+font;c.fillText('广东工商职业技术大学　 ·　 大旺校区',W/2,179)
   })
   box(x-5.1,1.15,z-9,1.23,1.4,.98,0x986d46)
   box(x-5.1,1.88,z-9,1.41,.105,1.08,ply)
   art(x-5.1,1.34,z-8.49,.61,.61,'logo',crest,0,256)
   rod([x-5.1,1.86,z-9],[x-5.1,2.23,z-8.84],.026,iron)
   dot(x-5.1,2.23,z-8.84,.055,.055,.105,iron)
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
     box(x+i*5.17,6.41,z+j*6.35,3.45,.11,.56,0xe6e1d5)
     box(x+i*5.17,6.334,z+j*6.35,3.3,.061,.38,white,'lamp')
   }
   for(const k of both)for(let j=0;j<8;j++){
     let zz=z-5.14+j*1.91
     for(let i=0;i<7;i++){
       const xx=x+k*(2.47+i*1.29)
       box(xx,.397,zz,.41,.65,.42,iron)
       box(xx,1.031,zz+.34,.98,.91,.17,0x476171,'basic',.084)
       box(xx,.706,zz-.08,.96,.185,.72,0x627d89)
       box(xx,1.024,zz+.455,.91,.69,.052,0xb99973,'basic',.084)
       for(let q of both)box(xx+.535*q,.814,zz-.016,.084,.132,.71,oak)
     }
     hit(x+k*6.39,zz,9.05,1.08)
   }
   ground(x,z+4.83,3.39,24.44,'basic',0x78878a,.102)
   for(const k of both)ground(x+k*1.62,z+4.83,.041,24.44,'basic',0xd7c7a1,.107)
 }
 // A sample classroom on each building's upper teaching floor.
 const A=r.x,B=r.z,Y=r.y
 const desk=(a,y,b,w,h,d,c,m)=>box(A+a,Y+y,B+b,w,h,d,c,m)
 for(const k of both){
   desk(0,1.61,7*k,12,3.22,.16,cream)
   desk(6*k,1.61,0,.15,3.22,14,cream)
   desk(0,.124,6.89*k,11.9,.23,.079,0x998e7d)
   desk(5.9*k,.124,0,.074,.23,13.84,0x998e7d)
   for(let j=-2;j<=2;j++){
     desk(5.87*k,1.83,j*2.52,.094,1.95,2.27,iron)
     desk(5.8*k,1.83,j*2.52,.055,1.86,2.18,0xbcd9df,'lamp')
     desk(5.755*k,1.83,j*2.52,.07,1.9,.06,white)
     desk(5.755*k,2.28,j*2.52,.07,.06,2.18,white)
     desk(5.75*k,.84,j*2.52,.38,.09,2.4,stone)
     desk(5.66*k,1.84,j*2.52+.99,.15,2.56,.38,isHall?0x648789:0x738399)
   }
 }
 ground(A,B,11.88,13.92,'tile',0xfff7e7,Y+.012)
 desk(0,1.8,-6.78,7.52,1.87,.18,0x96734d)
 art(A,Y+1.8,B-6.66,7.31,1.73,kind+'-board',(c,W,H)=>{
   c.fillStyle=isHall?'#214f4c':'#2a4959';c.fillRect(0,0,W,H)
   c.fillStyle='#f5eed4';c.font='bold 44px '+font
   c.fillText(isHall?'机械原理　 /　 平面机构':'机械设计　 /　 带传动',50,84)
   c.font='italic 38px Georgia'
   c.fillText(isHall?'F  =  3n  −  2Pₗ  −  Pₕ':'i   ≈   d₂ / d₁   =   n₁ / n₂',54,172)
   c.strokeStyle='#f1dcad';c.lineWidth=5
   const circle=(a,b,m)=>{c.beginPath();c.arc(a,b,m,0,P*2);c.stroke()}
   if(isHall){
     const pts=[[668,178],[731,64],[838,82],[922,178]]
     c.beginPath();for(const [a,b] of pts)c.lineTo(a,b);c.stroke()
     for(const [a,b] of pts)circle(a,b,9)
     for(let a of [668,922]){c.beginPath();c.moveTo(a-19,205);c.lineTo(a,185);c.lineTo(a+19,205);c.closePath();c.stroke()}
   }else{
     circle(668,122,43);circle(880,122,79)
     for(let k of both){c.beginPath();c.moveTo(661,122+k*42.4);c.lineTo(867,122+k*77.85);c.stroke()}
   }
 })
 desk(0,.587,-5.15,2.42,1.16,.94,oak)
 desk(0,1.2,-5.15,2.58,.092,1.02,ply)
 desk(-.54,1.27,-5.05,.65,.044,.34,white)
 desk(.76,1.39,-5.04,.56,.29,.065,iron)
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    desk(j*3.71,3.09,i*4.49,2.48,.12,.51,0x938f84)
    desk(j*3.71,3.019,i*4.49,2.37,.047,.389,white,'lamp')
 }
 for(const k of both)for(let j=0;j<5;j++){
    const u=k*2.834,b=-3.04+1.81*j
    desk(u,.77,b,3.58,.098,.64,ply)
    desk(u,.599,b-.19,3.49,.28,.07,oak)
    for(const q of both)desk(u+q*1.54,.366,b,.098,.72,.54,iron)
    for(let i=-1;i<=1;i++){
      desk(u+i*1.1,.461,b+.51,.712,.087,.456,oak)
      desk(u+i*1.1,.69,b+.767,.701,.429,.073,oak)
      desk(u+i*1.1,.241,b+.51,.125,.45,.18,iron)
    }
    if(j%2==0){desk(u+.68,.85,b,.38,.062,.27,teal);desk(u+.68,.89,b,.351,.022,.26,white)}
 }
 desk(0,1.22,6.83,2.23,2.44,.13,0x73583d)
 for(const k of both){desk(.53*k,1.2,6.74,1,2.4,.09,oak);desk(.53*k,1.764,6.68,.64,.86,.055,0xb5cbcd,'glass');desk(.153*k,1.12,6.643,.05,.33,.082,brass)}
 text(A,Y+2.71,B+6.8,2.67,.36,r.name+'　·　下楼','#fff4d4','#265862',P)
}
