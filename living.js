import {buildCounters} from './dining.js'
// Ground floors in the residential quarter. The long axis of the dining hall is X.
const P=Math.PI, cream=0xfff4df,white=0xfffbf1,iron=0x324349,wood=0x935932,
      rust=0xb04a29,green=0x195b53,glass=0xb4c7ce,edge=0xd29d78
export const stalls=[
 ['spicy','麻辣烫',-281,1,0xa82e25,'鲜蔬　丸滑　豆制品',[['番茄麻辣烫',12],['麻酱拌菜',11],['香辣牛肉烫',15]]],
 ['shaxian','沙县小吃',-271.5,1,0xb53b1b,'拌面　扁肉　炖罐',[['花生酱拌面',6],['鲜肉扁肉',7],['蒸饺配拌面',12]]],
 ['barber','理发店',-253,-1,0x254457,'洗发　剪发　造型',[['剪短一点',15],['修一下刘海',8],['洗剪吹',22]]],
 ['burger','汉堡店',-265,-1,0xc03c24,'炸鸡　汉堡　薯条',[['香辣鸡腿堡',12],['双层牛肉堡',16],['薯条',6]]],
 ['rice','鸡米饭',-277,-1,0x98632a,'鸡排　鸡腿　现焗',[['照烧鸡腿饭',13],['脆皮鸡排饭',12],['葱油鸡饭',14]]]
]
export function buildLivingArea(tools){
 const {box,dot,rod,ground,art,path,hit,map,pole,text,finish,serif,font,buildings}=tools
 function solid(x,y,z,w,h,d,c,m){box(x,y,z,w,h,d,c,m);hit(x,z,w,d)}
 function plant(x,z){
  pole(x,.32,z,.38,.54,0x82503b,1.17)
  pole(x,.61,z,.46,.1,0xcb8660)
  for(let j=0;j<7;j++)dot(x+Math.sin(j*4)*.19,.86+(j%3)*.1,z+Math.cos(j*4)*.19,.225,.28,.22,[0x467046,0x789342,0x708540][j%3])
  hit(x,z,.74,.74)
 }
 function light(x,z,h,len){box(x,h,z,len,.08,.29,0xffffff,'lamp')}
 function benchSet(x,z){
  box(x,.81,z,2.25,.109,.89,0xe8bf87)
  for(let k of [-1,1]){
   box(x+k*.78,.42,z,.12,.78,.6,iron)
   box(x,.47,z+k*.84,2.11,.105,.42,green)
   for(let j of [-1,1])box(x+j*.78,.251,z+k*.84,.094,.47,.31,iron)
  }
  box(x,.975,z,.29,.21,.16,0xfffdf6)
  hit(x,z,2.25,2.12)
 }
 // Four residential storeys above a taller, continuous first floor.
 const cx=-193,cz=-152.5
 path(cx,cz,52,40,'tile',.037,0xece6dc)
 ground(cx,cz,46,37,'tile',0xffeed3,.051)
 ground(cx,cz,46,4.8,'tile',0xf8fbf7,.057)
 map(cx,cz,46,37,'dining')
 for(const s of [-1,1])ground(cx,cz+s*2.5,46,.12,'basic',0xb49473,.061)
 for(const [x,z,w,d,floors,name,type] of buildings){
  if(type!=='diningWing')continue
  const H=4.15+(floors-1)*3.02,k=z<cz?-1:1
  map(x,z,w,d)
  box(x,(H+4.08)/2,z,w,H-4.08,d,cream,'stone')
  for(let i=0;i<floors-1;i++){
   const y=4.15+3.02*i
   box(x,y,z,w+.58,.21,d+.61,0xe7cbb1)
   for(let j of [-1,1]){
    const Z=z+j*(d/2+.075)
    for(let n=-6;n<=6;n++){
     const X=x+n*3.39
     box(X,y+1.57,Z,2.52,1.94,.13,edge)
     box(X,y+1.57,Z+j*.09,2.26,1.68,.082,(n+i)%4?glass:0x87a1a8,'glass')
     box(X,y+1.57,Z+j*.16,.058,1.68,.05,cream)
     box(X,y+2.02,Z+j*.16,2.26,.066,.052,cream)
     box(X,y+.62,Z+j*.17,2.6,.125,.43,cream)
     if((n+7)%2){
      box(X-1.6,y+1.14,Z+.32*j,.84,.61,.53,0xe7e3d7)
      for(let q=0;q<4;q++)box(X-1.6,y+.97+q*.096,Z+.61*j,.61,.039,.032,0x788383)
     }
    }
    for(let n=-1;n<=1;n++){
     const X=x+(w/2+.09)*j,Z=z+3.15*n
     box(X,y+1.52,Z,.18,1.98,2.47,edge)
     box(X+.12*j,y+1.52,Z,.1,1.73,2.24,glass,'glass')
     box(X+.19*j,y+1.52,Z,.06,1.8,.084,cream)
     box(X+.19*j,y+1.91,Z,.06,.086,2.28,cream)
    }
   }
  }
  box(x,H+.12,z,w+.63,.38,d+.6,cream)
  box(x,H+.33,z,w-.42,.1,d-.52,0x79776b)
  for(const j of [-1,1]){
   box(x,H+.54,z+j*4.96,w,.52,.22,cream)
   for(let a=-22;a<=22;a+=1.2)box(x+a,H+.91,z+j*4.96,.62,.33,.21,cream)
   box(x+j*22.94,H+.54,z,.2,.51,d,cream)
   box(x+j*20.8,H+.95,z,3.95,1.36,4.33,cream,'stone')
   box(x+j*20.8,H+1.66,z,4.27,.17,4.59,edge)
  }
  const face=z+k*5
  // Full-depth doorways to the third residence and the student parking lot.
  const door=-199
  for(const [a,b] of [[x-w/2,door-2.41],[door+2.41,x+w/2]])
    solid((a+b)/2,2.09,face,b-a,4.18,.23,cream,'stone')
  for(let q of [-1,1]){
   solid(door+q*2.38,1.76,face,.19,3.52,5.24,green)
   for(let i=0;i<3;i++)box(door+q*2.25,1.6,face+k*(.05+i*.17),.095,3.2,.088,iron)
  }
  box(door,3.64,face,4.92,.91,5.38,green)
  text(door,3.61,face+k*2.71,4.66,.68,'尚雅园饭堂','#fff1c9','',k>0?0:P,serif)
  text(door,3.56,face-k*2.71,4.66,.63,k<0?'出口　学生公寓 3 栋':'出口　停车场','#fff3d7','',k>0?P:0)
  light(door,face,3.134,2.42)
  if(k>0)path(door,-121.5,4.65,25.3,'tile',.035,0xe7e0ca)
  else path(door,-177.34,4.65,12.95,'tile',.035,0xe7e0ca)
  for(let n=-2;n<=2;n++)ground(door+n*.85,k>0?-128:-177,.4,4.21,'basic',0xfdf5db,.043)
  for(let j=-6;j<=6;j++){
   const X=x+j*3.39
   if(Math.abs(X-door)<4.02)continue
   for(let sign of [1,-1]){
    box(X,1.97,face+.14*sign,2.96,2.53,.12,glass,'glass')
    box(X,1.97,face+.23*sign,.072,2.59,.061,iron)
    box(X,2.66,face+.23*sign,3,.08,.05,cream)
   }
  }
  const Z=face+k*.28
  box(x,1.52,Z,3.53,3.05,.14,0x46747b,'glass')
  for(let n of [-1,0,1])box(x+1.71*n,1.56,Z+.1*k,.092,3.12,.1,iron)
  box(x,3.28,Z+k*.94,6,.21,2.55,cream)
  text(x,3.59,Z+k*2.23,5.82,.84,name,'#fff7e5','#27534c',k>0?0:P,serif)
  for(let j of [-1,1])solid(x+j*2.69,1.62,Z+1.76*k,.28,3.22,.28,edge)
 }
 // Clerestory over the main aisle, with end-to-end sight lines below.
 for(const k of [-1,1]){
  box(cx,4.1,cz+5.58*k,46,.3,6.02,cream)
  {
   const j=k,X=cx+21.5*j
   box(X,8.24,cz,3.22,8.52,17.44,cream,'stone')
   for(let n=0;n<2;n++)for(let q=-2;q<=2;q++){
    box(X+1.67*j,6.35+n*3.81,cz+q*3.23,.13,2.34,2.74,glass,'glass')
    box(X+1.76*j,6.35+n*3.81,cz+q*3.23,.077,2.36,.084,cream)
   }
   box(X,12.57,cz,3.56,.26,17.66,edge)
  }
  const X=cx+k*23
  for(const j of [-1,1]){
   const Z=cz+j*10.87
   solid(X,2.02,Z,.28,4.04,15.25,cream)
   for(let n=-2;n<=2;n++){
    box(X+.18*k,1.89,Z+n*2.94,.15,2.72,2.64,glass,'glass')
    box(X+.27*k,1.89,Z+n*2.94,.06,2.78,.08,iron)
   }
   solid(X+1.86*k,1.99,cz+4.33*j,.48,3.96,.52,cream,'stone')
   plant(X+2.65*k,cz+5.25*j)
   box(X,1.89,cz+3.22*j,.59,3.78,.22,green)
   for(let n=0;n<4;n++)box(X+.31*k,1.79,cz+j*(3.55+n*.14),.15,3.39,.089,iron)
  }
  box(X+1.2*k,3.84,cz,3.76,.18,11.78,0xf7dfb9)
  box(X+3.06*k,4.5,cz,.32,1.36,11.66,green)
  box(X+2.91*k,5.23,cz,.58,.16,11.89,cream)
  text(X+3.26*k,4.53,cz,10.24,1.1,'尚 雅 园 饭 堂','#ffedbe','',k*P/2,serif,.9)
  box(X-0.82*k,3.37,cz,.16,.71,6.04,green)
  for(const j of [-1,1])rod([X-0.82*k,3.66,cz+j*2.55],[X-0.82*k,4.2,cz+j*2.55],.024,iron)
  text(X-0.72*k,3.37,cz,5.92,.63,'一楼   ·   堂食区','#fff7e4','#205855',k*P/2)
  text(X-0.93*k,3.37,cz,5.92,.63,k<0?'出口   ·   学生公寓 8 栋':'出口   ·   教学实训楼 4 栋','#fff7e4','#205855',-k*P/2)
 }
 for(let n=-4;n<=4;n++){
  box(cx+n*4.5,4.29,cz,.145,.27,5.32,iron)
  for(let k of [-1,1]){
   const X=cx+n*4.5
   if(Math.abs(n)===2)solid(X,2,cz+7*k,.37,4,.37,0xeddbc3,'stone')
   for(let d of [4,10,15])light(X,cz+k*d,3.905,2.45)
   if(n!==-1&&n!==0&&Math.abs(n)<=3){
    benchSet(X+(n===-3?.93:0),cz+4.87*k)
    benchSet(X+(n===-3?.93:0),cz+9.24*k)
   }
  }
 }
 box(cx,4.53,cz,40,.096,5.34,0xbde1e1,'glass')
 for(let k of [-1,1])box(cx,4.18,cz+k*2.61,43,.39,.21,cream)
 ground(-199,cz,4.72,37,'tile',0xfffcf0,.059)
 for(const k of [-1,1]){
   for(const j of [-1,1])ground(-199+k*2.35,cz+j*10.5,.093,16,'basic',0xb49572,.068)
 }
 for(const k of [-1,1]){
   const z=cz+10.94*k
   box(-199,3.22,z,4.34,.68,.142,green)
   text(-199,3.24,z-.083*k,4.16,.57,k<0?'↑  学生公寓 3 栋':'↑  停车场','#fff2d0','',k>0?P:0)
   text(-199,3.24,z+.083*k,4.16,.57,k>0?'↑  学生公寓 3 栋':'↑  停车场','#fff2d0','',k<0?P:0)
   for(const q of [-1,1])rod([-199+1.84*q,3.54,z],[-199+1.84*q,4.08,z],.023,iron)
 }
 buildCounters(tools)
 finish()
 // The lot sign faces the south-side pedestrian approach to the hall.
 pole(-196.73,1.46,-111.54,.064,2.94,iron)
 hit(-196.73,-111.54,.14,.14)
 for(const q of [-1,1])text(-196.73,2.41,-111.54+q*.105,2.94,.85,'P   停车场','#fff','#1d5a89',q>0?0:P)
 // A small zebra crossing and the road leading to teaching building 4.
 for(let i=-3;i<=3;i++){
  ground(-139+i*.93,-137,.45,4.9,'basic',white,.029)
  ground(-234+i*.86,-148,.41,4.6,'basic',white,.028)
 }
 for(let z=-156;z<-91;z+=6)if(Math.abs(z+137)>4)ground(-139,z,.125,3.1,'basic',0xf8cc6b,.024)
 for(let k of [-1,1]){
  const x=cx+k*29.1,z=cz+4.21
  pole(x,1.41,z,.07,2.89,iron);hit(x,z,.22,.22)
  for(let j of [-1,1]){
   text(x,2.65,z+.08*j,4.19,.69,'教学实训楼4栋  '+(j>0?'→':'←'),'#fff9e8','#235b50',j>0?0:P)
   text(x,1.91,z+.08*j,4.19,.69,(j>0?'←':'→')+'  学生公寓8栋','#fff9e8','#235b50',j>0?0:P)
  }
 }
 finish()
 // One closed block. Exterior bays use the same footprint as the map and collision model.
 const [mx,mz,mw,md,floors]=buildings.find(b=>b[6]==='market')
 const roof=4.1+(floors-1)*3.14
 path(mx,mz,mw+8,md+11,'tile',.019,0xf3ebdd)
 path(-269,-217,45,22,'tile',.026)
 solid(mx,roof/2,mz,mw,roof,md,0xf4e3c9,'stone')
 map(mx,mz,mw,md)
 box(mx,roof+.1,mz,mw+.76,.31,md+.7,cream)
 box(mx,roof+.29,mz,mw-.48,.13,md-.52,0x8e8577)
 for(let f=1;f<floors;f++){
   const y=4.1+(f-1)*3.14
   box(mx,y,mz,mw+.68,.19,md+.68,0xe3bb94)
   box(mx,y+.14,mz,mw+.73,.105,md+.73,white)
 }
 for(const k of [-1,1]){
  const Z=mz+md/2*k,end=mx+mw/2*k
  // Wrap the same rows of windows around the side walls.
  for(const side of [false,true]){
   const L=side?md:mw,N=side?12:13
   const face=(u,y,offset,w,h,d,col,m='basic')=>{
    if(side)box(end+offset*k,y,mz+u,d,h,w,col,m)
    else box(mx+u,y,Z+offset*k,w,h,d,col,m)
   }
   face(0,roof+.61,0,L+.46,.7,.24,cream)
   face(0,roof+1,.025,L+.5,.13,.38,edge)
   for(let i=0;i<=N;i+=3)face((i/N-.5)*L,roof/2,.13,.48,roof,.38,0xf1d2b5,'stone')
   for(let i=0;i<N;i++){
    const u=((i+.5)/N-.5)*L
    for(let f=1;f<floors;f++){
     const y=5.78+(f-1)*3.14
     face(u,y,.073,2.67,1.94,.15,edge)
     face(u,y,.165,2.44,1.74,.083,(f+i)%4?0xc4d5d8:0x9fbfc7,'glass')
     face(u,y,.24,.076,1.78,.07,cream)
     face(u,y+.45,.24,2.44,.073,.065,cream)
     face(u,y-.99,.19,2.8,.125,.49,white)
     if((i+1)%3===0){
      face(u-.77,y-1.22,.37,.86,.53,.52,0xe5e1d4)
      for(let q=0;q<3;q++)face(u-.77,y-1.35+q*.11,.64,.69,.044,.037,0x6b7375)
     }
    }
    face(u,1.5,.052,L/N-.25,2.43,.095,0x839ea8,'glass')
    face(u,1.5,.121,.064,2.45,.065,iron)
    face(u,2.07,.121,L/N-.21,.07,.065,iron)
   }
   face(0,3.35,1.09,L+.21,.24,2.63,cream)
   face(0,3.52,2.34,L+.22,.14,.18,edge)
   if(side){
    face(0,2.91,1.83,L,.88,.54,0x813822)
    text(end+2.13*k,2.92,mz,10.8,.82,'小宝美食街','#fff4cf','',k*P/2,serif)
    for(let i=-3;i<=3;i++){
     const z=mz+i*6
     box(end+1.28*k,2.45,z,.78,.064,2.7,white,'lamp')
     solid(end+1.58*k,1.28,z+2.12,.31,2.56,.31,cream,'stone')
    }
   }
  }
  box(mx,4.36,Z+1.38*k,12.71,1.36,1.87,0x792d22)
  box(mx,5.08,Z+1.38*k,12.9,.11,2.03,0xe6b971)
  text(mx,4.37,Z+2.34*k,10.6,1.1,'小宝美食街','#fff0c6','',k>0?0:P,serif,.89)
  for(let rel of (k===-1?[-18,-6,6,18]:[-20.7,-11.24,-1.95,6.35,21])){
   const x=mx+rel
   dot(x,2.43,Z+2.74*k,.236,.31,.24,0xdc331b)
   for(const q of [-1,1])pole(x,2.43+q*.27,Z+2.74*k,.147,.072,0xf5b837)
   pole(x,2.01,Z+2.74*k,.046,.28,0xe99527)
   pole(x,2.98,Z+2.74*k,.019,.57,iron)
   rod([x,3.31,Z+2.74*k],[x,3.31,Z+2.09*k],.036,iron)
  }
 }
 // Outside seating leaves a continuous walking lane on each side.
 for(const k of [-1,1])for(let n of [-1,0,1]){
   const x=mx+k*25.14,z=mz+n*12
   benchSet(x,z);plant(x,z-2.02)
 }
 function front(id,name,x,k,tone,sub,w,wallZ=-177.5+21.5*k){
  const z=t=>wallZ+t*k,rot=k>0?0:P
  box(x,1.55,z(.3),w,3.1,.36,0x433831)
  box(x,1.43,z(.51),w-.34,2.43,.09,0xbdd3d7,'glass')
  for(let n=-2;n<=2;n++)box(x+n*(w-.34)/4,1.41,z(.58),.063,2.7,.075,0x50483e)
  box(x,2.94,z(1.97),w,.91,1.09,tone)
  text(x,2.91,z(2.524),w-.32,k<0?.91:.738,name,'#fff6d8','',rot,serif,.93)
  box(x,2.44,z(1.37),w,.09,2.13,cream)
  box(x,2.38,z(1.41),w-.61,.055,.19,0xffffff,'lamp')
  for(const j of [-1,1])box(x+j*(w/2-.11),1.31,z(.71),.18,2.51,.57,cream)
  hit(x,z(.45),w,.95)
  if(id==='barber'){
   for(let j of [-1,1]){
    const xx=x+j*2.15
    box(xx,1.68,z(.6),1.72,1.34,.14,0xd4e2dc,'glass')
    pole(xx,.45,z(1.52),.127,.82,iron)
    box(xx,.78,z(1.52),.92,.2,.79,0x693c27)
    box(xx,1.05,z(1.85),.91,.58,.14,0x59352b)
    hit(xx,z(1.36),1,1.31)
   }
   const xx=x+4.12
   for(let i=0;i<17;i++)pole(xx,.89+.085*i,z(1.21),.15,.087,[0xca3337,white,0x215483,white][i%4])
   dot(xx,2.38,z(1.21),.185,.185,.185,white)
  }else if(id!=='clinic'&&id!=='store'){
   solid(x,.57,z(.99),w-.35,1.04,.91,0x965537)
   box(x,1.12,z(1.02),w-.23,.107,1.18,cream)
   text(x,.65,z(1.46),w-1.04,.45,sub,'#ffedc4','',rot)
   for(let n=-2;n<=2;n++){
    let xx=x+n*1.13
    if(id==='burger'){
     for(let a=0;a<5;a++)pole(xx,1.22+a*.07,z(1.19),.24,.075,[0xf4ab44,0x599049,0x65391e,0xfad450,0xea9e3c][a])
    }else{
     pole(xx,1.24,z(1.14),.19,.18,white,1.33)
     dot(xx,1.34,z(1.14),.235,.093,.231,[0xe8a94a,0xb15d35,0x8daa4e,0xf8de9d,0xd16232][n+2])
    }
   }
   for(let j=0;j<6;j++)pole(x+3.4-.19*j,1.37,z(1.16),.075,.38,[0xb14323,0xe3bd61,0xf5e8cd][j%3])
   text(x,2.07,z(.77),w-1.38,.45,'取 餐 窗 口','#ffeccc','#452c20',rot)
   for(let i=-1;i<2;i++){
    let X=x+i*w*.328
    for(let t of [-1,1])box(X+t*w*.15,1.55,z(.71),.078,.7,.08,iron)
   }
  }else{
   for(let j of [-1,1]){
    box(x+1.01*j,1.26,z(.76),.059,.64,.077,white)
    box(x+2.39*j,1.36,z(.63),1.95,.14,.047,tone)
   }
   if(id==='clinic'){
    box(x-2.6,1.67,z(.77),1.17,1.17,.08,white)
    for(const n of [0,1])box(x-2.6,1.67,z(.82),n?.85:.26,n?.26:.85,.036,0xbc3325)
   }
  }
 }
 for(const row of stalls)front(...row.slice(0,6),row[3]<0?11.94:8.95)
 front('store','校园超市',-251,1,0x296761,'',13.3)
 front('clinic','校医室',-279.2,-1,0x227e78,'',7.46,-142.2)
 for(let x of [-287,-243])for(let z of [-202.1,-152.98])plant(x,z)
 for(let x of [-285,-276,-254]){
  for(let z of [-200.75,-154.4])light(x,z,3.115,3.6)
 }
 // From the gate one looks toward +Z. Right is -X, security before parcels.
 const gx=-261,gz=-226
 solid(gx,1.65,gz,6,3.3,5,0xeadabe,'stone');map(gx,gz,6,5)
 box(gx,1.88,gz+2.54,5.7,1.49,.12,glass,'glass')
 box(gx+3.04,1.88,gz,.13,1.49,4.81,glass,'glass')
 for(let i=-2;i<=2;i++){
  box(gx+i*1.13,1.87,gz+2.62,.083,1.56,.081,cream)
  box(gx+3.12,1.87,gz+i*.93,.09,1.56,.075,cream)
 }
 box(gx,3.51,gz,7.26,.93,6.12,0x28445d)
 text(gx,3.52,gz+3.08,6.6,.78,'保 安 室','#fff','',0)
 text(gx+3.65,3.52,gz,5.82,.78,'保 安 室','#fff','',P/2)
 box(gx,4.03,gz,7.48,.16,6.37,white)
 for(let i of [0,1])pole(gx-.23+i*.46,4.25,gz,.22,.32,i?0xc33229:0x3779c3)
 const sx=-277,sz=-226.5
 solid(sx,2,sz,17,4,7,cream,'stone');map(sx,sz,17,7)
 box(sx,4.14,sz+.41,17.62,.36,8.67,white)
 box(sx,3.51,sz+4.31,17.1,1.17,1.19,0x1960ac)
 text(sx,3.52,sz+4.93,15.16,1.01,'菜 鸟 驿 站','#ffffff','',0)
 text(sx+8.58,3.12,sz,6,.92,'菜鸟驿站','#ffffff','#1960ac',P/2)
 box(sx,1.48,sz+3.55,16.65,2.9,.11,0x263e45)
 for(let k of [-1,1]){
  const xx=sx+k*5.55
  for(let n=0;n<=4;n++){
   box(xx,.13+.59*n,sz+4.1,5.44,.066,.86,0xacc4cc)
   if(n<4)for(let i=-4;i<=4;i++){
    let X=xx+i*.591,h=.24+((i+n+8)%3)*.112
    box(X,.17+.59*n+h/2,sz+4.11,.55,h,.69,(i+n)%2?0xcb9053:0xeac083)
    box(X,.17+.59*n+h/2,sz+4.46,.25,.154,.012,white)
   }
  }
  for(let i of [-1,0,1])box(xx+2.69*i,1.36,sz+4.35,.072,2.69,.075,0x3466a0)
  hit(xx,sz+4,5.56,1.19)
 }
 solid(sx,.59,sz+4.55,5.67,1.11,1.44,0x347ac1)
 box(sx,1.19,sz+4.55,5.92,.111,1.51,white)
 text(sx,.67,sz+5.29,5.2,.48,'取 件 处','#fff','',0)
 box(sx,1.52,sz+4.65,.78,.52,.12,iron)
 text(sx,1.52,sz+4.72,.67,.35,'取件码','#b0ffd3','#193a45')
 for(let x of [-288,-267,-256])plant(x,-222)
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){
   const x=-250+s*(3.99+i*.87)
   pole(x,.51,-231,.125,1.01,iron);pole(x,.79,-231,.13,.18,0xf7c64b);hit(x,-231,.25,.25)
  }
 }
 finish()
}
