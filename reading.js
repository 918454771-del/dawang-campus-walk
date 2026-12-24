// The library shares the incubator's ground floor and faces the parking lane.
export const library={x:12,z:-202,half:14,depth:21}
export const libraryViews={
  library:[12,-190.6,0,.135],reading:[12,-206.4,0,-.008],libraryRoad:[29,-174.4,-.58,.146]
}
export const insideLibrary=p=>!p.room&&Math.abs(p.x-library.x)<library.half&&p.z<library.z&&p.z>library.z-library.depth
const ink=0x244c49,pine=0x17584d,oak=0xb87f47,light=0xf1cf98,mid=0x90633c,
 metal=0x364644,paper=0xfffbeb,cream=0xffefda,trim=0xd1a77a,pi=Math.PI
const colors=[0x516c73,0xb5553e,0xc99039,0x32574d,0x866048,0x587f86]
export function buildLibrary({box,art,text,pole,rod,ground,hit,serif,font,dot,map,path}){
 const {x:X,z:Z,half:L,depth:D}=library
 // Local coordinates measure depth inwards from the parking side.
 const B=(x,y,d,w,h,l,c,m)=>box(X+x,y,Z-d,w,h,l,c,m)
 const H=(x,d,w,l)=>hit(X+x,Z-d,w,l)
 const T=(x,y,d,w,h,label,fg,bg,angle=0,f=font,size=.78)=>text(X+x,y,Z-d,w,h,label,fg,bg,angle,f,size)
 const section=(x,d,w,l,h,c)=>{B(x,h/2,d,w,h,l,c);H(x,d,w,l)}
 map(X,Z-D/2,2*L,D,'reading')
 ground(X,Z-D/2,2*L,D,'tile',0xeae4d6,.063)
 path(X,Z+6.63,5.18,13.4,'tile',.047,0xe3ded4)
 for(let i=-3;i<=3;i++)ground(X,Z+13.7+i*.98,4.47,.404,'basic',0xfff8e6,.052)
 for(let k of [-1,1])ground(X+k*2.42,Z+6.63,.114,13.4,'basic',0xebc780,.052)
 B(0,3.603,0,2*L,.86,.34,cream)
 B(0,3.42,D/2,2*L,.2,D,0xf4e7cd)
 section(0,D,L*2,.21,3.4,cream)
 // A readable fascia, recessed doors and a clear view through the windows.
 B(0,3.11,-1.24,10.78,.21,3.15,mid)
 B(0,3.606,-2.72,10.86,1.23,.24,ink)
 B(0,4.278,-1.26,11.07,.148,3.45,cream)
 B(0,3.026,-2.854,10.82,.048,.049,light)
 art(X,3.62,Z+2.851,8.9,1.084,'library-fascia',(c,w,h)=>{
   c.translate(w*.247,h*.48)
   c.strokeStyle='#f5d18d';c.lineWidth=4;c.lineJoin='round'
   for(let k of [-1,1]){
     c.beginPath();c.moveTo(0,29);c.quadraticCurveTo(k*17,17,k*40,21);c.lineTo(k*40,-26);c.quadraticCurveTo(k*20,-31,0,-16);c.closePath();c.stroke()
     c.beginPath();c.moveTo(0,34);c.quadraticCurveTo(k*22,25,k*48,29);c.lineTo(k*48,-17);c.stroke()
   }
   c.textAlign='center';c.textBaseline='middle';c.font='bold 94px '+serif;c.fillStyle='#fff5d8';c.fillText('图 书 馆',289,1,390)
 },0,1024)
 for(const k of [-1,1]){
   section(k*L,D/2,.22,D,3.42,cream)
   section(k*2.34,0,.22,.45,3.16,metal)
   H(k*2.17,-.78,.12,1.57)
   B(k*2.17,1.51,-.78,.107,2.9,1.53,0x9fc1c5,'glass')
   B(k*2.17,1.52,-1.57,.14,2.96,.08,metal)
   B(k*2.076,1.21,-1.36,.055,.65,.07,light)
   section(k*4.63,-2.23,.43,.46,3.07,trim)
   B(k*4.63,.226,-2.23,.58,.43,.61,mid)
   B(k*4.62,2.91,-2.23,.61,.214,.65,cream)
   for(let n=0;n<3;n++)B(k*(.77+1.42*n),2.986,-1.48,1.03,.034,.21,paper,'lamp')
   B(k*8.17,.275,0,11.66,.55,.27,0xd8bea0);H(k*8.17,0,11.66,.32)
   B(k*8.17,3.008,0,11.66,.41,.3,cream)
   for(let n=0;n<=8;n++)B(k*(2.48+n*1.427),1.673,0,.088,2.32,.177,metal)
   B(k*8.17,2.38,0,11.66,.076,.173,metal)
   B(k*8.17,.55,0,11.66,.095,.38,trim)
   for(let a of [5.21,9.53,13.66]){
     B(k*a,1.753,-.084,.55,3.4,.51,cream)
     for(let j=-1;j<=1;j++)B(k*a+j*.142,1.77,-.371,.09,3.31,.107,oak)
   }
   // Tall book stacks at the back and two reading bays by the windows.
   for(let j=0;j<3;j++){
     let u=k*(3.57+j*3.93)
     for(let i=0;i<3;i++)shelf(u,11.32+2.56*i,pi/2,2.53,j*3+i)
     B(u,1.12,10.015,.826,2.14,.095,oak)
     B(u,1.63,9.955,.754,.41,.047,ink)
     T(u,1.63,9.923,.699,.25,(k<0?['机 械','建 筑','计 算 机']:['文 学','历 史','艺 术'])[j],'#fff6d9')
   }
   for(let i=0;i<5;i++)shelf(k*(1.33+i*2.61),20.39,0,2.58,i)
   for(const a of [4.95,10.3])for(let b of [2.28,6.31])table(a*k,b)
   B(k*13.81,1.58,5.2,.19,3.17,9.93,oak)
   for(let j=0;j<33;j++)B(k*13.66,1.53,.67+j*.28,.097,3.06,.119,light)
   for(let j=0;j<4;j++)B(k*13.54,2.5,1.43+j*2.41,.12,1.03,.117,paper,'lamp')
   planter(k*5.82,-1.65);planter(k*12.92,5.39)
 }
 // Quiet reading area divided from the book stacks by a cross aisle.
 for(let a of [-10,-5,0,5,10])for(let b of [2.31,6.22,10.28,14.23,18.53]){
   B(a,3.279,b,2.48,.087,.415,0xb6ab9e);B(a,3.218,b,2.36,.054,.341,paper,'lamp')
 }
 for(const a of [-12,-7,-2,2,7,12])B(a,3.301,10.5,.07,.068,20.87,trim)
 B(0,2.75,9.64,4.81,.56,.122,ink)
 for(let k of [-1,1])B(k*1.85,3.113,9.64,.034,.5,.038,metal)
 T(0,2.75,9.565,4.45,.408,'阅 览 区    /    图 书 借 阅','#fff5da')
 B(0,2.85,20,7.43,.72,.23,mid)
 T(0,2.85,19.862,6.84,.48,'读 万 卷 书     行 万 里 路','#fff2d0','',0,serif)
 B(0,.733,16.29,3.57,1.33,.972,oak);H(0,16.29,3.68,1.04)
 B(0,1.41,16.29,3.71,.094,1.09,light)
 B(0,.856,15.784,3.35,.595,.07,pine)
 T(0,.865,15.732,2.49,.388,'借 还 服 务 台','#ffefce')
 B(-.87,1.723,16.4,.099,.52,.131,metal);B(-.87,1.827,16.34,.81,.52,.101,metal)
 B(-.87,1.836,16.278,.736,.451,.026,0xa1d8c9,'lamp')
 for(let i=0;i<4;i++)B(.97+i%2*.055,1.492+i*.075,16.18,.484,.074,.353,colors[i])
 B(0,2.96,.231,4.43,.44,.078,ink)
 T(0,2.96,.283,3.86,.34,'出口　·　圆梦园','#fffce6','',pi)
 function planter(x,d){
   pole(X+x,.365,Z-d,.389,.647,0x99735c,1.19,12);H(x,d,.84,.84)
   for(let i=0;i<13;i++)dot(X+x+.274*Math.cos(i*2.4),.785+.313*Math.sin(i*.29),Z-d+.27*Math.sin(i*2.4),.178,.287,.16,[0x547d45,0x699148,0x3e704f][i%3])
 }
 function table(x,d){
   B(x,.868,d,3.69,.098,1.24,light);H(x,d,3.72,1.32)
   B(x,.79,d,3.62,.08,1.2,mid)
   for(let k of [-1,1]){
     B(x+k*1.48,.43,d,.087,.75,.91,metal)
     B(x+k*1.39,1.142,d,.052,.5,.059,metal)
     for(let q of [-1,1]){
       const a=x+k*.88,b=d+q*1.013
       B(a,.518,b,.746,.103,.561,oak)
       B(a,.775,b+q*.26,.727,.511,.074,pine)
       B(a,.281,b,.112,.452,.134,metal)
       B(a,.09,b,.531,.053,.471,metal)
       H(a,b,.751,.62)
     }
   }
   B(x,1.424,d,3.18,.11,.14,pine);B(x,1.35,d,3.088,.04,.103,paper,'lamp')
   B(x-.89,.944,d+.341,.44,.049,.315,colors[Math.round(Math.abs(x+d))%6])
   B(x-.89,.975,d+.341,.407,.018,.298,paper)
   art(X+x-.89,.99,Z-d-.341,.408,.297,'reading-notes',(c,w,h)=>{
     c.fillStyle='#fffaeb';c.fillRect(0,0,w,h)
     const line=(x,y,x2,y2)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}
     c.strokeStyle='#9c7755';c.lineWidth=2.4;line(w/2,0,w/2,h)
     c.fillStyle='#25464c';c.font='bold 29px '+serif;c.fillText('齿轮传动',24,51)
     c.font='20px '+font;c.fillText('机械设计    /    01',w/2+22,48)
     c.lineWidth=1.8;c.strokeStyle='#307270'
     for(const [X,Y,r,N] of [[84,174,41,12],[184,174,59,18]]){
       c.beginPath()
       for(let i=0;i<N*4;i++){
         const a=pi*i/(2*N),b=r+(i%4<2?4:-4)
         c.lineTo(X+Math.cos(a)*b,Y+Math.sin(a)*b)
       }
       c.closePath();c.stroke()
       for(const t of [r*.28,r*.67]){c.beginPath();c.arc(X,Y,t,0,pi*2);c.stroke()}
     }
     c.font='italic 23px Georgia';c.fillText('i = n₁ / n₂ = z₂ / z₁',289,140)
     c.strokeStyle='#a09f8e';c.lineWidth=2
     for(let j of [0,1])for(let i=0;i<14;i++){
       if(i>=2&&i<(j?5:9))continue
       const X=j*w/2+24,Y=76+i*19
       line(X,Y,X+194-(i%4)*9,Y)
     }
   },pi,512,372,-pi/2)
   B(x+.84,.943,d-.326,.478,.051,.362,ink)
 }
 function shelf(x,d,angle,w,n){
   const across=angle===0
   section(x,d,across?w:.781,across?.78:w,2.182,mid)
   B(x,2.211,d,across?w+.038:.86,.084,across?.86:w+.038,light)
   for(let k of across?[1]:[-1,1]){
     art(X+x+(across?0:k*.4),1.142,Z-d+(across?.396:0),w-.075,2.023,'stack'+(n%4),books(n%4),angle*k,512,412)
   }
 }
 function books(seed){return (c,w,h)=>{
   let s=seed+31
   const rand=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
   c.fillStyle='#493624';c.fillRect(0,0,w,h)
   let palette=['#4c746c','#e9dfc6','#b96849','#5e7890','#f4e7cb','#bb994c','#436272','#8e4f47','#6c8378','#dcc799']
   for(let j=1;j<=6;j++){
     const y=h*j/6
     for(let i=1;i<w-7;){
       const a=6+Math.floor(rand()*10),b=38+rand()*21
       c.fillStyle=palette[Math.floor(rand()*palette.length)]
       c.fillRect(i,y-b,a-1,b-4)
       c.fillStyle='rgba(254,242,201,.81)';c.fillRect(i+1,y-14,a-3,6)
       c.fillStyle='rgba(31,28,19,.45)';c.fillRect(i+1,y-11,a-3,1)
       for(let m=0;m<4;m++)c.fillRect(i+a*.35,y-b+5+m*4,a*.3,2.8)
       i+=a
     }
     c.fillStyle='#c79762';c.fillRect(0,y-5,w,5)
     c.fillStyle='#e2bb87';c.fillRect(0,y-5,w,1)
   }
   c.fillStyle='#aa7949';c.fillRect(w/2-3,0,6,h)
 }}
}

// Short, original reading cards. Only a book index is persisted on this device.
const books=[
 ['齿轮的秘密','机械','把两只外齿轮装在相邻的轴上。小齿轮有 20 齿，大齿轮有 60 齿。小齿轮转一圈，就把大齿轮推过了 20 个齿。','小齿轮顺时针转三圈，大齿轮怎么转？',['逆时针一圈','顺时针一圈','逆时针三圈'],0,'外啮合的两轮转向相反。小齿轮走过 60 个齿，刚好是大齿轮的一圈。'],
 ['月亮湖的傍晚','校园','天色暗下来时，湖对岸的灯一盏一盏亮了。一辆车从树影里滑过去，带起了几片落叶。湖心亭还在原处，水里那一座却被晚风揉成了碎金。','文中被揉成碎金的是什么？',['路上的落叶','亭子的倒影','树下的车灯'],1,'岸上的亭子静止不动，水里的倒影随波纹散开。'],
 ['从图纸到零件','制图','看图纸时先找比例。一个直径为 40 毫米的圆，在 1∶2 的图纸上只有 20 毫米宽，尺寸标注仍然写作 Φ40。','在 2∶1 的放大图上，这个圆的直径该标多少？',['Φ20','Φ80','Φ40'],2,'标注数字表示零件的实际尺寸，和图形的缩放比例无关。']
]
export function readingDesk({data,save,actions,close,say,sit,inside}){
 const current=()=>Number.isInteger(data.loan)?books[data.loan]:null
 function shelf(){
   const book=current()
   const choices=books.map(([title,type],i)=>[title,()=>page(i),i===data.loan?'已借阅':type])
   choices.push(['坐到窗边自习',()=>{close();sit()}])
   if(book)choices.push(['归还《'+book[0]+'》',()=>{delete data.loan;save();close();say('已归还《'+book[0]+'》','check')}])
   actions('图书馆',book?'借阅中　<b>《'+book[0]+'》</b>':'选一本小书，带到窗边读。借走的书也可以在校园手册里打开。',choices,{ico:'book',sub:'圆梦园 · 模拟借阅'})
 }
 function page(i){
   const [title,type,body]=books[i]
   const onSite=inside(),choices=[['试答一题',()=>quiz(i)]]
   if(onSite&&data.loan!==i)choices.push([current()?'归还上一本，改借这本':'借这本书',()=>{data.loan=i;save();close();say('《'+title+'》已放进校园手册','book')}])
   if(onSite)choices.push(['回到书架',shelf])
   else choices.push(['继续漫游',close])
   actions(title,body,choices,{ico:'book',sub:type+' · 一页阅读'})
 }
 function quiz(i){
   const [title,,body,q,choices,correct,explain]=books[i]
   actions(q,body,choices.map((answer,j)=>[answer,()=>{
     const ok=j===correct
     if(ok){data.readList=(data.readList||0)|(1<<i);save()}
     const count=books.filter((_,n)=>data.readList&(1<<n)).length
     actions(ok?'答对了':'再想一想',ok?explain:'翻回上一页，看看文中的细节。',[
       [ok?(inside()?'再选一本':'继续漫游'):'再读一遍',ok?(inside()?shelf:close):()=>page(i)],['合上书',close]
     ],{ico:'book',sub:'阅读练习　'+count+' / '+books.length})
   }]),{ico:'book',sub:title})
 }
 return {shelf,borrowed:()=>current()?.[0],read:()=>{if(current())page(data.loan)}}
}
