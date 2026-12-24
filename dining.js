// Floor plan in metres. The 8-dorm entrance is on the left of the plan.
// Each shop normal points toward the customer. Both the map and 3D scene use it.
const P=Math.PI
function shop(id,name,x,z,nx,nz,width,tone,menu,style){
 const distance=id==='mixue'?4.65:3.52
 return {id,name,x,z,nx,nz,width,tone,menu,style,
  spawn:[x+nx*distance,z+nz*distance,Math.atan2(-nx,nz),.095]}
}
export const counters=[
 shop('mixue','蜜雪冰城',-212.57,-155.93,0,1,6.12,0xd91e31,[['冰鲜柠檬水',4],['珍珠奶茶',7],['冰淇淋',2]],'drink'),
 shop('roast','烧腊',-213.35,-142.88,1,0,12.25,0x983d22,[['蜜汁叉烧饭',13],['烧鸭饭',14]],'rice'),
 shop('fried','炒饭',-210.36,-136.73,0,-1,5.86,0xa85319,[['扬州炒饭',11],['蛋炒饭',9]],'rice'),
 shop('nanchang','南昌拌粉',-204.4,-136.73,0,-1,5.88,0x9d2923,[['经典南昌拌粉',8],['卤蛋拌粉',10]],'noodle'),
 shop('offal','牛杂面',-190.61,-136.73,0,-1,11.84,0x21645a,[['萝卜牛杂面',13],['香辣牛杂面',14]],'noodle'),
 shop('beef','牛肉面',-178.66,-136.73,0,-1,11.84,0x944323,[['红烧牛肉面',13],['番茄牛肉面',14]],'noodle'),
 shop('buffet','自选快餐',-172.65,-142.88,-1,0,12.25,0x1b675b,[['一荤一素',10],['两荤一素',13],['番茄炒蛋饭',9]],'buffet'),
 shop('lanzhou','兰州拉面',-178.66,-168.27,0,1,11.84,0x116652,[['清汤拉面',12],['牛肉拌面',14]],'noodle'),
 shop('combo','双拼饭',-190.61,-168.27,0,1,11.84,0x973f22,[['叉烧烧鸭双拼饭',15],['鸡排卤肉双拼饭',14]],'rice'),
 shop('burger90','0090汉堡',-204.4,-168.27,0,1,5.88,0xc03222,[['香辣鸡腿堡',12],['鸡肉汉堡套餐',16]],'burger'),
 shop('stir','品味小炒',-210.36,-168.27,0,1,5.86,0x2b5145,[['青椒炒肉',12],['小炒黄牛肉',16]],'buffet')
]
// Two service windows of the same self-service counter straddle the far exit.
const buffet=counters.find(s=>s.id==='buffet')
export const windows=[...counters,{...buffet,id:'buffet2',z:-162.12,spawn:[-176.17,-162.12,P/2,.095]}]
export const doorViews={
 dorm8:[-228,-152.5,P/2,.15],training:[-158,-152.5,-P/2,.15],
 dorm3:[-199,-163.65,0,.097],parking:[-199,-141.1,P,.099]
}
export const inHall=p=>p.x>=-216&&p.x<=-170&&p.z>=-171&&p.z<=-134
export function buildCounters({box,hit,pole,dot,rod,text,art,font,serif}){
 const ivory=0xfff6dd,white=0xffffff,iron=0x344041,red=0xe92136
 for(const {id,name,x,z,nx,nz,width:w,tone,menu,style} of windows){
  const yaw=Math.atan2(nx,nz),tea=style==='drink'
  const X=(u,v)=>x+u*nz+v*nx,Z=(u,v)=>z-u*nx+v*nz
  const b=(u,y,v,a,h,d,c,m='basic')=>box(X(u,v),y,Z(u,v),nx?d:a,h,nx?a:d,c,m)
  const oval=(u,y,v,a,h,d,c)=>dot(X(u,v),y,Z(u,v),nx?d:a,h,nx?a:d,c)
  const cyl=(u,y,v,r,h,c,ratio=1)=>pole(X(u,v),y,Z(u,v),r,h,c,ratio)
  const sign=(u,y,v,W,H,label,fg,bg='',k=.82)=>text(X(u,v),y,Z(u,v),W,H,label,fg,bg,yaw,font,k)
  const depth=tea?6.12:2.42
  hit(X(0,-depth/2),Z(0,-depth/2),nx?depth:w,nx?w:depth)
  b(0,1.98,-(depth+1.47)/2,w,3.94,depth-1.47,tea?white:0xede0bf,'stone')
  b(0,3.36,-.75,w,1.22,1.88,tone)
  b(0,3.93,-.75,w,.081,1.98,ivory)
  b(0,2.715,-.65,w,.09,1.61,white,'lamp')
  b(0,2.82,.206,w,.038,.046,tea?white:0xffda81)
  const W=Math.min(w-.4,name.length*1.12+1.18)
  sign(0,3.351,.212,W,1.01,name,'#fff9e9','',.86)
  for(const j of [-1,1]){
    b(j*(w/2-.075),1.4,-.68,.146,2.72,1.54,tea?red:0xb59875)
    if(w>8)for(let t=0;t<2;t++)b(j*(w/2-.54-t*.14),3.35,.206,.055,.65,.035,0xffd98a)
  }
  b(0,.58,-.38,w-.17,1.1,.76,tea?white:0xa8724d)
  b(0,.2,.018,w-.24,.23,.067,tone)
  b(0,1.115,-.38,w-.06,.127,.94,tea?red:ivory)
  b(0,1.19,-.38,w-.06,.049,.97,white)
  b(0,.7,.026,Math.min(3.5,w-.64),.58,.038,tone)
  sign(0,.71,.054,2.5,.4,tea?'点 单   ·   取 杯':'刷 卡   ·   取 餐','#fff7e9')
  b(0,2.29,-1.436,w-.27,.76,.08,tea?0xefe7d2:0x253d38)
  const space=Math.min((w-.4)/menu.length,3.46)
  menu.forEach(([food,price],i)=>{
    const u=(i-(menu.length-1)/2)*space
    sign(u,2.315,-1.375,space-.08,.39,food+'  ¥'+price,tea?'#9b1520':'#ffefc6')
  })
  b(w*.32,1.422,-.085,.47,.398,.15,iron)
  sign(w*.32,1.45,.008,.43,.23,'校园卡','#66ffce','#123438')
  // Counter attendant with cap, apron and a pair of sleeves.
  const a=tea?.42:-.43
  oval(a,1.39,-1.04,.246,.36,.173,white)
  b(a,1.394,-.874,.354,.39,.042,tone)
  oval(a,1.839,-1.01,.15,.19,.15,0xe6a277)
  cyl(a,2.003,-1.01,.17,.128,tea?red:white,1.05)
  b(a,1.97,-.879,.31,.038,.19,tea?red:white)
  for(let k of [-1,1]){
   oval(a+.06*k,1.86,-.873,.014,.013,.012,0x282421)
   oval(a+.217*k,1.432,-1,.081,.179,.079,white)
   oval(a+.224*k,1.254,-.895,.063,.084,.101,0xd4a379)
  }
  oval(a,1.771,-.892,.136,.079,.075,0xcddedb)
  if(id==='roast'){
   b(5.96,3.33,.18,.18,1.18,3.67,tone)
   text(x+.18,3.33,z-6.06,3.25,.86,name,'#fff9e9','',P,font)
   b(5.93,1.45,-1.16,.32,2.65,2.26,0xae6438)
  }
  if(tea){
   // The red return and double-sided projecting sign are visible as one walks in.
   b(-1.92,1.97,-9.24,2.34,3.9,6.19,red)
   hit(x-1.92,z-9.24,2.34,6.19)
   text(x-.738,2.4,z-9.24,5.81,.77,'蜜雪冰城','#fff','',P/2,font)
   for(let m of [-1,1]){
    b(-.73,1.17,-9.24+m*1.31,.087,1.58,2.37,0xf6e8d1)
    text(x-.67,1.17,z-9.24+m*1.31,2.15,.43,m>0?'鲜 茶':'冰 淇 淋','#b32624','',P/2)
   }
   b(2.99,1.98,-3.1,.14,3.9,6.12,red)
   text(x+3.075,3.25,z-3.1,5.4,.93,name,'#ffffff','',P/2,font,.89)
   text(x+3.075,1.75,z-3.1,5.36,.52,'柠檬水　奶茶　冰淇淋','#fff5da','',P/2)
   b(2.78,3.42,.87,.18,1.18,1.53,red)
   for(const j of [-1,1])text(x+2.78+.1*j,3.42,z+.87,1.41,.57,name,'#ffffff','',j*P/2,font,.82)
   for(let k=0;k<3;k++){
    let U=-2.28+k*.53
    b(U,1.592,-1.21,.44,.67,.38,0xb4c6c8)
    b(U,1.6,-.99,.31,.45,.082,[0xf0c140,0xf7f0d4,0xf58f73][k])
    b(U,1.3,-.938,.086,.12,.111,iron)
   }
   for(let i=0;i<4;i++){
    let U=-1.59+i*.61,V=-.22
    cyl(U,1.437,V,.125,.43,[0xffdf6c,0xd8a565,0xff8e73,0xf8efe2][i],1.23)
    cyl(U,1.682,V,.167,.05,white)
    cyl(U,1.435,V,.147,.12,red)
    rod([x+U,1.682,z+V],[x+U+.071,1.96,z+V],.021,red)
   }
   cyl(1.05,1.285,-.21,.144,.127,0xcb242b)
   cyl(1.05,1.516,-.21,.064,.365,0xeaa94d,2.18)
   for(let i=0;i<5;i++)oval(1.05+.017*Math.cos(i*3),1.712+i*.068,-.21,.15-i*.023,.077,.15-i*.023,0xfff6cc)
  }else{
   const count=w>9?7:5
   for(let i=0;i<count;i++){
    const u=(i-(count-1)/2)*.67,v=-.293
    const food=[0xce5c28,0x74973e,0xc6782b,0xe5b752,0x934223][i%5]
    if(style==='burger'){
     for(let l=0;l<4;l++)cyl(u,1.269+l*.052,v,.203,.054,[0xe5a63d,0x78a042,0x7b3421,0xf4a433][l])
     oval(u,1.421,v,.207,.079,.207,0xe4a03a)
    }else if(style==='buffet'){
     b(u,1.273,v,.625,.113,.56,0xc3c5bb);b(u,1.339,v,.523,.029,.438,food)
     for(let j=-1;j<=1;j++)oval(u+j*.139,1.38,v+j*.066,.105,.065,.09,j?food:0xfde199)
    }else{
     const noodle=style==='noodle'
     cyl(u,1.292,v,.17,.154,ivory,1.41)
     oval(u,1.378,v,.227,.06,.22,noodle?0xd99943:0xffecb9)
     for(let j=0;j<4;j++)oval(u+.113*Math.cos(j*1.6),1.434,v+.1*Math.sin(j*1.6),.086,.033,.055,j===1?0x619436:food)
    }
   }
   for(let j of [-1,1])b(j*(w*.5-.63),1.86,-.218,.065,1.34,.065,iron)
   b(0,1.94,-.31,w-.91,.069,.56,0xc2bdab)
   b(0,1.897,-.31,w-1.05,.025,.16,white,'lamp')
   for(let j=0;j<5;j++)cyl(1.04+j*.21,1.435,-1.173,.087,.434,[0xc94b26,0xffbd53,0x934627,0xfbca83,0x496536][j])
  }
 }
}
