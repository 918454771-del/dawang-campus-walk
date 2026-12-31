import {insideLibrary,libraryViews,library} from './reading.js'
import {views} from './lecture.js'
import {windows,inHall} from './dining.js'
import {stalls} from './living.js'
import {stations} from './ebike.js'
import {layout,trees} from './campus.js?v=16.1'
import {badminton,entrances,volleyball as vb,dorms,buildings,parking,fence} from './plan.js?v=16.1'
const P=Math.PI,D=2*P
export const sites=[
 {id:'gate',name:'东门',label:'东门打卡',ico:'pin',x:2.87,z:2.1,h:1.6,r:5.7,spawn:[0,6.03,0,.18],tip:'从东门走进校园，盖下第一枚印章，或参加环校跑。'},
 {id:'class',name:'教学实训楼1栋',label:'机械设计课',ico:'book',x:-113,z:-43.53,h:1.65,r:3.64,spawn:[-113,-40.33,0,.021],tip:'进一楼教室，沿中间过道走到讲台，解一道齿轮题。'},
 {id:'drink',name:'自动售货机',label:'买瓶饮料',ico:'cup',x:-247,z:-153.58,h:1.74,r:3.09,spawn:[-247,-151.36,0,-.12],tip:'校园超市旁边摆着蓝色售货机，可以刷校园卡买一瓶冻柠茶。'},
 {id:'robot',name:'教学实训楼2栋',label:'启动机械臂',ico:'gear',x:-113,z:-73.04,h:1.3,r:4.12,spawn:[-113,-69.36,0,.037],tip:'走进机器人实训区，启动机械臂，观察它抓取和放下工件。'},
 {id:'bench',name:'湖畔长椅',label:'坐一会儿',ico:'bench',x:-57,z:-81,dir:1,h:1.05,r:2.9,spawn:[-54.8,-81,-P/2,-.28],tip:'栈桥边的长椅正对月亮湖。坐下来，点时间看看晚霞。'},
 {id:'court',name:'篮球场',label:'定点投篮',ico:'ball',x:-192,z:-66,h:1.01,r:4.21,spawn:[-192,-62.3,0,-.062],tip:'找田径场旁的篮球场，靠近地上的篮球，投进一球。'},
 {id:'hub',name:'圆梦园孵化城',label:'设计工坊',ico:'bulb',x:-14.5,z:-201.86,h:1.82,r:6.33,spawn:views.hub,tip:'从智汇大讲堂旁的门进入，楼上是 6 栋教学区。为自己的机械设计工坊选一个创意项目。'},
 {id:'meal',name:'尚雅园饭堂',label:'查看饭堂档口',ico:'meal',x:-199,z:-152.5,h:1.64,r:3.1,spawn:[-199,-152.5,P/2,.049],tip:'4、5 栋共用的一楼饭堂，四个方向都能进。点平面图选档口。'},
 {id:'home',name:'学生公寓9栋',label:'进入9栋',ico:'bed',x:-270,z:-46.15,h:1.82,r:4.95,spawn:[-270,-43.53,0,.198],tip:'9栋天井内有两片前后排列的羽毛球场。到任意一栋公寓休息都能恢复校园卡。'}
]
function place(id,name,ico,label,x,z,r,spawn,tip){return {id,name,ico,label,x,z,r,h:1.62,spawn,tip}}
const directions={
 mixue:'从 8 栋方向进门，左手第一间。',roast:'从 8 栋方向进门右转，第一家是烧腊。',
 fried:'在 8 栋入口右边，沿着烧腊走到炒饭。',nanchang:'在 8 栋入口右边，紧挨炒饭。',offal:'在 8 栋入口右边，顺着南昌拌粉往前走。',
 combo:'从 8 栋方向进门，沿左边档口往里走。',burger90:'从学生公寓 3 栋方向进门，右手第一间。',stir:'从 3 栋进门，经过 0090 汉堡再往右走。',
 buffet:'从 8 栋进门一直到底，在实训楼方向出口旁。',buffet2:'实训楼方向出口另一侧的取餐窗口。'
}
export const places=[...sites,...stations,
 ...windows.map(s=>({...place(s.id,s.name,s.style==='drink'?'cup':'meal',s.id==='mixue'?'蜜雪冰城点单':s.name+'点餐',s.x+s.nx*.51,s.z+s.nz*.51,s.id==='mixue'?4.96:4.16,s.spawn,directions[s.id]||'沿尚雅园一楼的环形过道走到档口。'),counter:s})),
 place('lot','生活区停车场','pin','查看周边',-199,-107,4.5,[-199,-106,0,.06],'沿步道可直接走进尚雅园一楼。'),
 place('lake','月亮湖','cam','看湖畔风景',-7.4,-24.86,4.9,[-11.55,-23.3,-.205,-.083],'沿东门进来，绕过刻着湖名的景石，沿湖散步或去湖心亭。'),
 place('pier','湖心亭','cam','拍张纪念照',-28,-73,4.32,[-28.55,-73.4,2.999,-.068],'从教学区一侧走木栈桥进亭子，回头能看到湖岸和校门。'),
 place('library','图书馆','book','借阅与自习',12,-206.4,4.4,libraryViews.reading,'从孵化城门前往北门走，穿过停车位中间的步道进馆。可以选书、借还书或坐下自习。'),
 place('hall','智汇大讲堂','talk','听讲座',-37,-196,6.61,views.lecture,'正门朝圆梦园停车道。进门走到后排中间，右转看舞台，也可上楼到 5 栋教学区。'),
 place('stadium','田径场','run','跑一圈',-217,7.96,7.2,[-217,7.96,-P/2,.02],'到红色跑道，按路标跑一圈，挑战自己的最好成绩。'),
 place('t3','教学实训楼3栋','book','查看课程牌',-113,-108.66,4.5,[-113,-104.9,0,.015],'从湖侧或宿舍侧入楼，在一楼连通大厅查看实训课程。'),
 place('t4','教学实训楼4栋','book','查看课程牌',-113,-140.66,4.5,[-113,-136.9,0,.015],'靠近饭堂的教学实训楼，两面设有入口。大厅里有机械设计课提示。'),
 place('park','大学科技园','gear','参观作品展',70,-188.76,4.69,[70,-184.53,0,.21],'在科技园门前看看机械设计作品的创意说明。'),
 place('intl','国际教育学院','book','翻开英语卡',69,-211.85,2.46,[69,-210.15,0,.42],'试试用英语向交换生介绍月亮湖。'),
 place('street','小宝美食街','meal','逛美食街',-265,-216.75,5.14,[-265,-220.7,P,.09],'进西南门，从左到右是理发店、汉堡店、鸡米饭。沿外圈绕到校医室一侧，有麻辣烫和沙县小吃。'),
 ...stalls.map(([id,name,x,k,tone,sub])=>{
   const z=-177.5+21.5*k
   return place(id,name,id==='barber'?'pin':'meal',id==='barber'?'选发型':id==='burger'?'点汉堡':'点一份'+name,x,z+1.81*k,4.48,[x,z+5.87*k,k>0?0:P,.078],'小宝美食街 · '+(k>0?'校医室一面':'西南门一面')+'。'+sub+'。')
 }),
 place('guard','保安室','pin','问路',-261,-222.8,4.61,[-261,-218.6,0,.122],'从西南门进来在右手边，再往右是菜鸟驿站。'),
 place('parcel','菜鸟驿站','pin','取快递',-277,-220.65,4.76,[-277,-216.3,0,.069],'进西南门向右，经过保安室就能看到蓝色招牌。'),
 place('clinic','校医室','pin','查看校医室',-279.2,-143.91,4.41,[-279.2,-148,P,.1],'在小宝美食街对面，朝向麻辣烫和沙县小吃。'),
 place('store','校园超市','cup','去买饮料',-251,-154.96,3.56,[-251,-151.8,0,.26],'校园超市门前有一台蓝色售货机。'),
 place('west','西南门','pin','看看附近',-250,-233,5.5,[-249.5,-229.5,-2.7,.074],'进门右手是保安室，再向右是菜鸟驿站，往前走到小宝美食街。'),
 place('north','北门','pin','北门留影',84,-165,5.36,[79.2,-165,P/2,.18],'从北门沿路走，经过大学科技园，到圆梦园孵化城。'),
 place('south','南门','pin','南门留影',-275,24,5.42,[-275,19.18,P,.18],'南门在田径场一角，从这里能望见红色跑道。'),
 ...badminton.map(c=>({...place(c.id,c.block+'栋天井 · 羽毛球'+c.no+'号场','racquet','练习发球',
   c.x,c.z+4.5*c.dir,3.85,[c.x+.69*c.dir,c.z+6.26*c.dir,(c.dir===1?0:P)-.124,-.039],
   '从两栋之间走进'+c.block+'栋天井，'+(c.no===1?'靠入口的是1号场。':'绕过第一张球网，里面是2号场。')),court:c})),
 place('football','足球场','football','定点射门',-185,-14,5.56,[-188.8,-14,P/2,-.16],'足球场在红色跑道内。穿过绿色围栏的入口，靠近球门前的足球试一脚。'),
 place('volley','排球场','ball','发球与接球',vb.x-1.2,vb.z+5,6.1,[vb.x,vb.z+7.1,0,-.12],'每局三次发球、三次接球。左右选区，等指针进入金色范围出手。'),
 place('road8','8栋楼外','pin','看看8栋外街景',-245,-138,3.4,[-245,-139,P,-.05],'沿着黄线向前走，右手边是8栋宿舍。进入8栋天井就能看见两片羽毛球场。'),
 place('dorm5','学生公寓6栋','bed','进6栋楼梯间',-239.22,-193,3.9,[-238.2,-193,-P/2,.118],'小宝美食街东侧楼梯口，二楼起可进宿舍。'),
 place('dorm6','学生公寓7栋','bed','进7栋楼梯间',-239.22,-162,3.9,[-238.2,-162,-P/2,.118],'从美食街侧门上楼，沿走廊进入宿舍。'),
 place('bus','校巴信息牌','map','查看校巴信息',15.43,-6,3.54,[15.43,-3.91,0,-.076],'东门旁设有游戏信息牌，可以查看校方公布的校巴上车地点。'),
 ...[-32,-64,-105,-137].flatMap((z,i)=>[-1,1].map(k=>({
   ...place('stairs'+i+(k>0?'a':'b'),(i+1)+'栋楼梯间','book','上楼 · 阶梯教室',-113+17*k,z,3.85,[-113+17*k,z,-k*P/2,0],'进楼梯间后沿左侧上楼，右侧房门通往阶梯教室。'),
   entry:['class','robot','t3','t4'][i]
 }))),
 ...dorms.slice(0,5).map(([x,z,w,d],i)=>{
   const k=i===3?-1:1
   return place('dorm'+i,'学生公寓'+(i+1)+'栋','bed','进入'+(i+1)+'栋',x,z+k*(d/2+1.06),4.12,[x,z+k*(d/2+4.75),k===1?0:P,.22],i>=3?'4、5 栋楼上分开，一楼连通，穿过尚雅园饭堂可到对面。':'公寓楼下可以休息，补满校园卡，并获得公寓印章。')
 }),
 place('dorm7','学生公寓8栋','bed','进入8栋',-271,-99,3.4,entrances[8],'8栋天井内有两片前后排列的羽毛球场。上二楼阳台能看到对面的尚雅园和 4、5 栋。')
]
export function dist(pt,p){return Math.hypot(pt.x-p.x,pt.z-p.z)}
export function territory(p){
 const {x,z}=p
 if(p.room)return p.room.name
 const c=badminton.find(q=>Math.abs(x-q.x)<3.65&&Math.abs(z-q.z)<7.3)
 if(c)return c.block+'栋天井 · 羽毛球'+c.no+'号场'
 if(Math.abs(x+270.5)<17.4&&Math.abs(z+95)<4)return '8、9栋之间'
 if(Math.abs(x-vb.x)<vb.w/2&&Math.abs(z-vb.z)<vb.d/2)return '排球场'
 if(insideLibrary(p)||Math.abs(x-library.x)<4&&z>=library.z&&z<library.z+6)return '图书馆'
 if(Math.hypot(x+253.59,z+129.82)<1.28)return '8 栋阳台'
 if(inHall(p)){
  const shop=places.find(s=>s.counter&&dist(p,s)<s.r)
  return shop?shop.name:'尚雅园饭堂'
 }
 if(Math.abs(x+204)<25&&Math.abs(z+98)<11.5)return '生活区停车场'
 if(x>=-294&&x<=-237&&z>=-211&&z<=-149){
   const at=places.find(s=>stalls.some(a=>a[0]===s.id)&&dist(s,p)<4.6)
   return at?at.name:'小宝美食街'
 }
 if(z>-5&&Math.abs(x)<19)return '东门'
 if(Math.abs(x+217)<=42&&Math.abs(z+14)<=16.13)return '足球场'
 for(const n of [8,9]){
   const [X,Y,,depth]=dorms[n-1]
   if(Math.abs(x-X)<8.3&&Math.abs(z-Y)<depth/2)return n+'栋天井'
 }
 if(x>=-280&&x<=-154&&z>=-41.5&&z<=13.5)return '田径场'
 if(x>=-241&&x<=-161&&z>=-77&&z<=-47.5)return '篮球场'
 for(const [a,b,w,d,,name] of buildings){
   if(Math.abs(x-a)<=w/2+.35&&Math.abs(z-b)<=d/2+.43)return name
 }
 let nearest=null,n=6.45
 for(let s of places){if(s.counter)continue;const d=dist(s,p);if(d<n){nearest=s;n=d}}
 if(nearest)return nearest.name
 if(x> -54&&x< -32&&Math.abs(z+73)<2.5)return '月亮湖栈桥'
 if(((x+16)/48)**2+((z+70)/56)**2<=1.14)return '月亮湖'
 if(x< -145&&z< -88)return '学生生活区'
 if(x< -145)return '体育运动区'
 if(x< -81&&z< -3&&z>-160)return '教学实训区'
 if(z< -169&&x>-56)return '圆梦园'
 return '校园林荫道'
}
function circle(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,D);c.fillStyle=col;c.fill()}
function groundMap(){
 const cvs=document.createElement('canvas')
 cvs.width=5*420;cvs.height=5*300
 const c=cvs.getContext('2d')
 c.scale(5,5);c.translate(310,250)
 c.fillStyle='#84af8d';c.fillRect(-310,-250,420,300)
 c.fillStyle='#b0cc9f';c.fillRect(-302,-243,396,276)
 c.lineCap=c.lineJoin='round'
 for(const {x,z,w,d,type,points} of layout){
   if(type==='roadline'){
     c.beginPath();for(const [X,Z] of points)c.lineTo(X,Z)
     c.lineWidth=w+1.28;c.strokeStyle='#fcf8ea';c.stroke()
     c.lineWidth=w;c.strokeStyle='#e6e4d8';c.stroke()
   }else if(type==='dining'){
     c.fillStyle='#eac296';c.fillRect(x-w/2,z-d/2,w,d)
   }else if(type!=='building'){
     c.fillStyle=type==='tile'?'#f0eddf':type==='road'?'#c2cbc4':'#7bb9ac';c.fillRect(x-w/2,z-d/2,w,d)
   }
 }
 for(let [x,z,w,d] of parking){c.fillStyle='#adc1bd';c.fillRect(x-w/2,z-d/2,w,d);c.fillStyle='#397997';c.fillRect(x-2,z-2,4,4);c.fillStyle='#fff';c.font='bold 4px Arial';c.fillText('P',x-1.3,z+1.42)}
 c.fillStyle='#72a994';c.fillRect(-280,-41.5,126,55)
 c.beginPath();c.roundRect(-279,-40.5,124,53,26.4);c.fillStyle='#c96255';c.fill()
 for(let i=0;i<=5;i++){let a=i*1.62;c.beginPath();c.roundRect(-279+a,-40.5+a,124-2*a,53-2*a,26.4-a);c.strokeStyle='#ffe5d5';c.lineWidth=.27;c.stroke()}
 c.beginPath();c.roundRect(-270,-31.5,106,35,17.4);c.fillStyle='#78ae66';c.fill()
 c.strokeStyle='#f7f3da';for(let j=0;j<15;j+=2){c.fillStyle='#669f54';c.fillRect(-259+j*5.25,-30,5.25,32)}
 c.lineWidth=.52;c.strokeRect(-259,-30,84,32)
 c.beginPath();c.moveTo(-217,-30);c.lineTo(-217,2);c.stroke()
 c.beginPath();c.arc(-217,-14,6,0,D);c.stroke()
 for(const k of [-1,1]){
   c.strokeRect(-217+42*k,-23,-13*k,18)
   c.strokeRect(-217+42*k,-17.66,2*k,7.32)
 }
 c.lineWidth=1;c.strokeStyle='#295d4e'
 for(const [a,b,u,v] of fence){c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.stroke()}
 for(let x of [-231,-211,-192,-173]){
   c.fillStyle='#72b5bf';c.fillRect(x-9.62,-76.6,19.24,29.2)
   c.strokeStyle='#fffbe5';c.lineWidth=.32;c.strokeRect(x-7.56,-75.7,15.12,27.4)
   c.strokeRect(x-7.56,-62,15.12,.14)
   for(let i of [0,1]){c.fillStyle='#d9877c';c.fillRect(x-2.3,-75.5+21.6*i,4.6,5.4)}
 }
 c.beginPath();c.ellipse(-16,-70,34,42,0,0,D);c.fillStyle='#62b6b2';c.fill();c.strokeStyle='#fff2ce';c.lineWidth=1.15;c.stroke()
 c.fillStyle='#b08357';c.fillRect(-53,-74.65,26,3.3);circle(c,-28,-73,4.6,'#f5d5a5');circle(c,-28,-73,3.7,'#365b52')
 for(const {x,z,w,d,type} of layout){
   if(type!=='building')continue
   c.fillStyle='#819d86';c.fillRect(x-w/2+1,z-d/2+1,w,d)
   c.fillStyle='#f7f3e6';c.fillRect(x-w/2,z-d/2,w,d)
   c.fillStyle='#d8ccbb';c.fillRect(x-w*.463,z-d*.42,w*.926,d*.84)
   c.fillStyle='#f4ecdc';c.fillRect(x-w*.315,z-d*.3,w*.63,d*.6)
 }
 c.fillStyle='#a7cdc3';c.fillRect(library.x-library.half,library.z-library.depth,library.half*2,library.depth)
 c.fillStyle='#fff6d8';c.fillRect(library.x-2.4,library.z-9,4.8,23)
 c.fillStyle='#22685e';c.fillRect(library.x-4.5,library.z-1,9,1.8)
 // Show the real pedestrian passages, not an unbroken roof over the courts.
 for(const [,y] of buildings.slice(0,4)){
   c.fillStyle='#fcf8e5';c.fillRect(-135,y-2.69,44,5.38)
   for(const a of [-133,-93]){c.fillStyle='#1c6a72';c.fillRect(a-1.3,y-2.67,2.6,5.34)}
 }
 c.fillStyle='#fff6d8';c.fillRect(-201.4,-173.6,4.8,42.2)
 for(let z of [-171,-134]){c.fillStyle='#ae4326';c.fillRect(-201.4,z-1.06,4.8,2.12)}
 c.fillStyle='#fff6d8';c.fillRect(-219,-155.2,52,5.4)
 for(const x of [-216,-170]){c.fillStyle='#ae4326';c.fillRect(x-1.1,-155.2,2.2,5.4)}
 for(const [,,x,k,tone] of stalls){
   c.fillStyle='#'+tone.toString(16).padStart(6,'0');c.fillRect(x-(k<0?5.8:4),-179+21.5*k,k<0?11.6:8,3)
 }

 for(const [x,z,,d] of dorms.slice(7)){
   for(const k of [-1,1]){
    c.fillStyle='#e0ceb3';c.fillRect(x-8.37,z+(d/2-2.1)*k-1.55,16.74,3.1)
   }
 }
 for(const {x,z,block} of badminton){
   c.fillStyle=block===8?'#388175':'#43758a';c.fillRect(x-3.05,z-6.7,6.1,13.4)
   c.strokeStyle='#fffbea';c.lineWidth=.2;c.strokeRect(x-3.05,z-6.7,6.1,13.4)
   c.fillStyle='#fafcda';c.fillRect(x-3.21,z-.17,6.42,.34)
 }
 c.fillStyle='#cf8158';c.fillRect(vb.x-4.2,vb.z-7.5,8.4,15)
 c.strokeStyle='#fffbea';c.lineWidth=.27;c.strokeRect(vb.x-4.2,vb.z-7.5,8.4,15)
 c.fillStyle='#fffbea';c.fillRect(vb.x-4.55,vb.z-.2,9.1,.4)
 for(let t of trees){
   circle(c,t.x+.28,t.z+.52,t.s*.89,'#548265')
   circle(c,t.x,t.z,t.s*.91,'#719d62')
   circle(c,t.x-.36,t.z-.45,t.s*.62,'#94b568')
 }
 return cvs
}
function arrow(c,r){
 c.save()
 c.beginPath();c.moveTo(0,-r);c.lineTo(.77*r,.78*r);c.lineTo(0,.46*r);c.lineTo(-.77*r,.78*r);c.closePath()
 c.fillStyle='#175c65';c.shadowColor='#16372da0';c.shadowBlur=6;c.lineJoin='round';c.lineWidth=r*.21;c.strokeStyle='white';c.stroke();c.shadowBlur=0;c.fill();c.restore()
}
export function mapUI(){
 const backing=groundMap()
 const mini=document.querySelector('#radar').getContext('2d'),r=188
 const compass=document.querySelector('#heading').getContext('2d')
 function heading(a){
 const c=compass;c.clearRect(0,0,680,106);c.save()
 const map=['西','西北','北','东北','东','东南','南','西南']
 const now=a*180/P/5
 c.translate(340,0)
 for(let n=Math.floor(now)-15;n<=Math.ceil(now)+15;n++){
 let x=(n-now)*22
 c.globalAlpha=Math.max(0,1-(Math.abs(x)/334)**3)
 c.fillStyle='white'
 if(n%9==0){c.font='650 29px sans-serif';c.textAlign='center';c.fillText(map[((n/9)%8+8)%8],x,32)}
 c.fillRect(x-1,46,n%9==0?3:2,n%9==0?19:n%3==0?14:8)
 }
 c.globalAlpha=1;c.fillStyle='#ffd778'
 c.beginPath();c.moveTo(-10,88);c.lineTo(0,72);c.lineTo(10,88);c.fill();c.restore()
 }
 function draw(p,ang,done,target,path){
 heading(ang)
 const c=mini,scale=3.24;c.fillStyle='#96bc92';c.fillRect(0,0,376,376);c.save();c.translate(r,r)
 c.rotate(-ang);c.scale(scale,scale);c.translate(-p.x,-p.z)
 c.drawImage(backing,-310,-250,420,300);drawRoute(c,p,path,.83)
 c.restore()
 c.save();c.translate(r,r)
 let grad=c.createRadialGradient(0,0,3,0,0,135);grad.addColorStop(0,'#2389a996');grad.addColorStop(1,'#2288aa00')
 c.fillStyle=grad;c.beginPath();c.moveTo(0,0);c.arc(0,0,133,-P*.72,-P*.28);c.fill()
 for(let s of (target&&!sites.includes(target)?[...sites,target]:sites)){
 let dx=s.x-p.x,dz=s.z-p.z,a=Math.atan2(dx,-dz)-ang,d=Math.hypot(dx,dz)*scale
 let focus=target===s
 if(d>185&&!focus)continue
 d=Math.min(160,d)
 const X=Math.sin(a)*d,Y=-Math.cos(a)*d
 if(focus)circle(c,X,Y,24,'#e6971b57')
 circle(c,X,Y,focus?15:11,'#fffdf7');circle(c,X,Y,focus?11:8,done[s.id]?'#157962':'#dd8b1f')
 }
 for(const s of stations){
   const dx=s.x-p.x,dz=s.z-p.z,a=Math.atan2(dx,-dz)-ang,d=Math.hypot(dx,dz)*scale
   if(d>=168||d<21)continue
   const x=Math.sin(a)*d,y=-Math.cos(a)*d
   circle(c,x,y,21,'#254643');circle(c,x,y,18,'#ffcf28')
   c.fillStyle='#183132';c.beginPath()
   for(const [u,v] of [[1,-14],[-10,2],[-1,2],[-5,14],[10,-3],[2,-3],[7,-14]])c.lineTo(x+u,y+v)
   c.fill()
 }
 arrow(c,29)
 const X=Math.cos(ang)*159,Y=-Math.sin(ang)*159
 circle(c,X,Y,21,'#274438d9');c.font='bold 25px Arial';c.fillStyle='white';c.textAlign='center';c.fillText('N',X,Y+9)
 c.restore()
 }
 function drawRoute(c,p,path,width){
   if(!path?.length)return
   c.save();c.strokeStyle='#fcffef';c.lineWidth=width*1.68;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(p.x,p.z)
   for(let v of path)c.lineTo(v.x,v.z)
   c.stroke();c.strokeStyle='#036d78';c.lineWidth=width;c.stroke();c.restore()
 }
 // Floor plan as seen on the campus map. The left-hand entrance is from 8栋.
 function hallMap(c,w,h,p,ang,target,path){
   const u=w/100,v=h/100,fs=Math.max(10,Math.min(16,w*.032)),ar=[]
   const X=x=>w*(.5+(x+193)*.016),Z=z=>h*(.5+(z+152.5)*.020)
   function rect(x,y,a,b,color,r=4){
    c.fillStyle=color;c.beginPath();c.roundRect(x*u,y*v,a*u,b*v,r);c.fill()
   }
   function word(t,x,y,col,size=fs,max=100){
    c.fillStyle=col;c.font='bold '+size+'px sans-serif';c.fillText(t,x*u,y*v,max*u)
   }
   c.textBaseline='middle';c.textAlign='center'
   rect(0,0,100,100,'#e0ebe2',0)
   rect(10,10,80,80,'#8b9d91')
   rect(10.6,10.8,78.8,78.4,'#fcf7e8')
   rect(7,44,86,12,'#fffef9',0);rect(36,8,9,84,'#fffef9',0)
   for(let x of [28.4,35.6,57.2,64.4,71.6])for(let z of [31.5,40.3,59.7,68.5]){
    if(x===35.6)continue
    rect(x-1.97,z-1.77,3.94,3.54,'#d7bf99',2)
    for(let a of [-1,1])rect(x-1.48,z-0.46+a*2.49,2.96,.92,'#74a093',1)
   }
   c.save();c.beginPath();c.rect(6*u,6*v,88*u,88*v);c.clip()
   c.translate(X(0),Z(0));c.scale(w*.016,h*.02)
   drawRoute(c,p,path,Math.max(.32,2.55/(w*.016)));c.restore()
   const pads=[
    ['stir',11,11,12.3,11],['burger90',23.7,11,13.1,11],['combo',44.7,11,20.5,11],['lanzhou',65.6,11,23.4,11],
    ['fried',11,78,12.3,11],['nanchang',23.7,78,13.1,11],['offal',44.7,78,20.5,11],['beef',65.6,78,23.4,11],
    ['mixue',11,23,14.7,20.5],['roast',11,56.5,14.7,20.5],
    ['buffet2',74.4,23,14.6,20.5],['buffet',74.4,56.5,14.6,20.5]]
   for(const [id,x,z,a,b] of pads){
     const s=places.find(q=>q.id===id),sel=target.id===id
     rect(x,z,a,b,sel?'#ffd475':id==='mixue'?'#cc243a':id==='burger90'?'#ab3b25':s.counter.style==='noodle'?'#256457':'#975132')
     const name=s.name
     if(name.length>=4 && (a<15&&w<490||id==='burger90')){
       let n=id==='burger90'?4:2
       word(name.slice(0,n),x+a/2,z+b*.293,sel?'#48290c':'white',Math.min(fs,b*v*.423),a-1)
       word(name.slice(n),x+a/2,z+b*.733,sel?'#48290c':'white',Math.min(fs,b*v*.423),a-1)
     }else word(name,x+a/2,z+b/2,sel?'#48290c':'white',fs,a-1)
     ar.push([x,z,a,b,s])
   }
   for(let [label,x,y] of [['3 栋',40.4,5.4],['停车场',40.4,94.4],['8 栋',7.2,50],['实训 4 栋',91.5,50]]){
     c.lineWidth=3;c.strokeStyle=y===50?'#fffef9':'#e0ebe2';c.font='bold '+fs+'px sans-serif';c.strokeText(label,x*u,y*v,15.2*u)
     word(label,x,y,'#145348',fs,15.2)
   }
   if(inHall(p)){
     c.save();c.translate(X(p.x),Z(p.z));c.rotate(ang);arrow(c,Math.max(6,fs*.62));c.restore()
   }
   return (a,b)=>ar.find(([x,z,dx,dz])=>a>=x*u&&a<=(x+dx)*u&&b>=z*v&&b<=(z+dz)*v)?.[4]||target
 }
 function big(canvas,p,ang,done,target,path,full=false){
   const c=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight
   canvas.width=w*2;canvas.height=h*2;c.scale(2,2)
   if(!full&&(target.counter||target.id==='meal'))return hallMap(c,w,h,p,ang,target,path)
   if(!full&&target.court){
     const {block,dir}=target.court,[X,Z]=dorms[block-1]
     const zoom=Math.min(w/35,h/47),u=x=>w/2+(x-X)*zoom*dir,v=z=>h/2+(z-Z)*zoom*dir
     c.fillStyle='#e9e4d8';c.fillRect(0,0,w,h)
     c.save();c.translate(u(0),v(0));c.scale(zoom*dir,zoom*dir)
     c.drawImage(backing,-310,-250,420,300)
     drawRoute(c,p,path,.38);c.restore()
     c.textAlign='center';c.textBaseline='middle'
     c.font='bold '+Math.min(17,Math.max(11,zoom*1.55))+'px sans-serif'
     c.fillStyle='#264a47';c.fillText(block+' 栋天井',w/2,h/2-19.5*zoom)
     c.fillText('入口 · 靠近'+(17-block)+'栋',w/2,h/2+19.5*zoom)
     const courts=places.filter(q=>q.court?.block===block)
     for(const q of courts){
       const {x,z,no}=q.court,selected=q===target
       c.strokeStyle=selected?'#ef9b24':'#f9f8e9';c.lineWidth=selected?3:1
       c.strokeRect(u(x)-3.05*zoom,v(z)-6.7*zoom,6.1*zoom,13.4*zoom)
       c.fillStyle=selected?'#ffda7d':'#ffffff'
       c.beginPath();c.roundRect(w/2+4.2*zoom,v(z)-1.7*zoom,6.7*zoom,3.4*zoom,zoom*.55);c.fill()
       c.fillStyle='#183f40';c.fillText(no+'号场',w/2+7.55*zoom,v(z),5.9*zoom)
     }
     if(Math.abs(p.x-X)<17&&Math.abs(p.z-Z)<23){
       c.save();c.translate(u(p.x),v(p.z));c.rotate(ang+(dir===1?0:P));arrow(c,7);c.restore()
     }
     return (a,b)=>courts.find(({court:q})=>a>w/2-6*zoom&&a<w/2+11*zoom&&Math.abs(b-v(q.z))<=7.8*zoom)||target
   }
   const scale=Math.min(w/416,h/296),small=scale<1.34
   let mx=x=>w/2+(x+102)*scale,my=z=>h/2+(z+104)*scale
   c.fillStyle='#84af8d';c.fillRect(0,0,w,h)
   c.drawImage(backing,mx(-310),my(-250),420*scale,300*scale)
   c.save();c.translate(mx(0),my(0));c.scale(scale,scale);drawRoute(c,p,path,Math.max(1.65,2/scale));c.restore()
   const tags=[
    ['gate','东门',0,1,0],['south','南门',-274,23,0],['west','西南门',-245,-234,0],['parcel',small?'驿站':'菜鸟驿站',-285,-228,6],['guard',small?'岗亭':'保安室',-257,-217,6],['north','北门',82,-165,0],
    ['hub',small?'圆梦园':'圆梦园孵化城',-12,-224,1],['hall',small?'大讲堂':'智汇大讲堂',-42,-198,1],['library','图书馆',15,-198,4],['park',small?'科技园':'大学科技园',69,-198,1],
    ['intl',small?'国际教育':'国际教育学院',69,-221,1],
    ['lake','月亮湖',-9,-60,3],['pier',small?'亭':'湖心亭',-28,-77,4],
    ['stadium','田径场',-233,7,3],['football','足球场',-208,-15,2],['court','篮球场',-202,-61,3],['lot','停车场',-204,-98,6],
    ...[8,9].map(n=>[target.court?.block===n?target.id:n===8?'between':'bad2',small?'羽毛球':'羽毛球 × 2',dorms[n-1][0],dorms[n-1][1]+(n===8?8:-8),3]),['volley','排球',vb.x,vb.z,3],
    ['meal',small?'尚雅园':'尚雅园饭堂',-193,-152.5,5],['street',small?'小宝美食街':'小宝美食街',-265,-178,5],
    ['clinic','校医室',-282,-146,6],['store','超市',-250,-148,6],
    ['bus','校巴',20,-12,6],['bench','长椅',-59,-89,4],
    ...['class','robot','t3','t4'].map((id,i)=>[id,(small?'实训':'教学实训楼')+(i+1)+'栋',-113,[-32,-64,-105,-137][i],1]),
    ...dorms.map(([x,z],i)=>[i===8?'home':'dorm'+i,(small?'公寓':'学生公寓')+(i+1),x,i>6?z+(i===7?-9:9):i===3?z-2:i===4?z+2:z,2]).filter((_,i)=>i!==5&&i!==6)
   ]
   const local=['street','guard','parcel','clinic','drink','store','west',...stalls.map(a=>a[0])]
   if(!full&&local.includes(target.id)){
    // Turn the street detail to face in from the gate, including paths and heading.
    const zoom=Math.min(w/84,h/112),u=x=>w/2-(x+264)*zoom,v=z=>h/2-(z+189)*zoom
    c.fillStyle='#d2e2ce';c.fillRect(0,0,w,h)
    c.save();c.translate(u(0),v(0));c.scale(-zoom,-zoom)
    c.drawImage(backing,-310,-250,420,300)
    drawRoute(c,p,path,Math.max(.77,2/zoom));c.restore()
    const pts=[]
    const locals=[['west',-246,-234],['guard',-260,-224],['parcel',-278,-224],['street',-265,-177.5],['clinic',-279,-142.5],['store',-252,-158],['drink',-240,-148],...stalls.map(([id,,x,k])=>[id,x+(id==='barber'?4:id==='rice'?-4:id==='spicy'?-5:id==='shaxian'?2:0),-177.5+k*22.5])]
    const fs=Math.min(15,Math.max(9,zoom*3.14))
    c.textBaseline='middle';c.textAlign='center';c.font='bold '+fs+'px sans-serif'
    for(const [id,X,Z] of locals){
     let s=places.find(a=>a.id===id),str=id==='drink'?'售货机':s.name,sel=s===target
     const dx=c.measureText(str).width/2+(small?2:4),dy=fs*.84
     const x=Math.max(dx+2,Math.min(w-dx-2,u(X))),y=Math.max(dy+2,Math.min(h-dy-2,v(Z)))
     pts.push({x,y,dx,dy,s})
     c.beginPath();c.roundRect(x-dx,y-dy,dx*2,dy*2,3);c.fillStyle=sel?'#ffdf88':s.ico==='meal'?'#ae4424':'#225b54';c.fill()
     if(sel){c.strokeStyle='#954c26';c.lineWidth=1.25;c.stroke()}
     c.fillStyle=sel?'#533912':'#fff';c.fillText(str,x,y)
    }
    c.save();c.translate(u(p.x),v(p.z));c.rotate(ang+P);arrow(c,small?6:8);c.restore()
    return (x,y)=>pts.find(a=>Math.abs(x-a.x)<=a.dx&&Math.abs(y-a.y)<=a.dy)?.s||target
   }
   if(target.dock){
     const labels=[[-22,20],[-218,-224],[56,-180]]
     stations.forEach((s,i)=>tags.push([s.id,'电动车',...labels[i],7]))
   }
   const pts=[]
   c.textBaseline='middle';c.textAlign='center'
   for(let [id,txt,X,Z,k] of tags){
     const s=places.find(a=>a.id===id),sel=target===s
     let x=mx(X),y=my(Z)
     const fontSz=small?Math.min(11.7,Math.max(8,scale*10.65)):Math.min(14,scale*8.05)
     c.font='600 '+fontSz+'px sans-serif'
     let dx=c.measureText(txt).width/2+(small?2.5:4.7),dy=fontSz*.69
     x=Math.max(dx+2,Math.min(w-dx-2,x));y=Math.max(dy+2,Math.min(h-dy-2,y))
     pts.push({x,y,s,dx,dy})
     c.fillStyle=sel?'#ffdf88':['#246d90','#ae4142','#307252','#b87523','#246562','#c65332','#785e77','#f1d452'][k]
     c.beginPath();c.roundRect(x-dx,y-dy,dx*2,dy*2,sel?4:2.5);c.fill()
     if(sel){c.lineWidth=1.7;c.strokeStyle='#75471b';c.stroke()}
     c.fillStyle=sel||k===7?'#342d19':'#fffefa';c.fillText(txt,x,y+.5)
     if(done[id]){circle(c,x+dx,y-dy,3.6,'#fff');circle(c,x+dx,y-dy,2.36,'#158060')}
   }
   c.save();c.translate(mx(p.x),my(p.z));c.rotate(ang);arrow(c,small?7:9);c.restore()
   c.font='bold '+(small?10:13)+'px sans-serif';c.fillStyle='#163e37'
   c.fillText('北 →',mx(79),my(22))
   return (x,y)=>{
     let t=pts.find(a=>Math.abs(x-a.x)<a.dx+1&&Math.abs(y-a.y)<a.dy+1)
     if(t)return t.s
     return pts.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0].s
   }
 }
 return {draw,big,heading}
}
