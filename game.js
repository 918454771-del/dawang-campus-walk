import {makeInterior,building} from './floors.js?v=15.1'
import {drill} from './volley.js'
import {libraryViews,insideLibrary,readingDesk} from './reading.js'
import {views,upper,roomBlocked} from './lecture.js'
import {outlook,downstairs} from './shangya.js'
import {stations,drive} from './ebike.js'
import {eastView} from './east.js'
import {counters,doorViews,inHall} from './dining.js'
import {stalls} from './living.js'
import * as T from './three.js'
import {init} from './scene.js?v=15'
import {blocked,actors} from './campus.js?v=15'
import {route,clearLine} from './navigate.js?v=15'
import {beds,runCourse} from './plan.js'
import {places,sites,mapUI,dist,territory} from './map.js?v=15'
import {icon,renderIcons} from './icons.js'
import {soundEngine} from './audio.js'
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s)
const PI=Math.PI,clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
const status=$('#loading')
renderIcons()
const domain='dawang.walk.release1'
function read(){
 const base={done:{},money:50,choice:{},sound:false,sens:1,bob:true,stamp:0,best:0}
 try{return Object.assign(base,JSON.parse(localStorage.getItem(domain)||'{}'))}catch{return base}
}
let data=read()
function save(){try{localStorage.setItem(domain,JSON.stringify(data))}catch{}}
const audio=soundEngine()
async function main(){
 await new Promise(r=>setTimeout(r,25))
 const {camera,draw,world,renderer,low,quality}=init()
 const hud=$('#hud'),scene=$('#scene'),overlay=$('#overlay'),dlg=$('#dialog'),act=$('#act'),stick=$('#stick')
 const map=mapUI(),keys=new Set()
 const benches=beds.slice(1).map(([x,z,dir])=>({...sites[4],x,z,dir}))
 const signboard={id:'directions',ico:'map',label:'查看校园导览',x:-15.54,z:-5.92,r:3.1}
 let p={x:0,z:eastView(camera)[1]}
 let inside=null
 let yaw=0,pitch=eastView(camera)[3],t=0,last=performance.now(),phase=0,walkDist=0,viewMoved=false
 let evening=false,mute=true,running=false,paused=false,modal='',focused=null,manual=null
 let target=null,seated=null,shot=null,locked=0,toastTimer,joystick=null,look=null
 const fleet=world.fleet,rideButtons=$('#rideControls'),brake=$('#brake'),bikeLink=$('#bikeLink')
 let riding=false,velocity=0,braking=false,parked=null,tilt=0
 let controlX=0,controlY=0,lastRadar=-1,shownTip=true,lookTime=0
 window.addEventListener('resize',()=>{
   if(!viewMoved&&Math.abs(p.x)<.01&&p.z>24&&walkDist<.05){
     const home=eastView(camera);p.z=home[1];pitch=home[3]
   }
 })
 let tally=()=>sites.filter(s=>data.done[s.id]).length
 const point=new T.Vector3()
 const markers=$('#markers')
 markers.innerHTML='<div class="marker"><span></span><i></i></div>'
 const pin=$('.marker')
 function say(str,i='check',ms=2300){
 const el=$('#toast');el.innerHTML=icon(i)+'<span>'+str+'</span>';el.hidden=false
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>{el.hidden=true},ms)
 }
 function credit(s,note){
 let fresh=!data.done[s.id];data.done[s.id]=true;save()
 if(manual?.id===s.id)manual=null
 $('#progress').textContent=tally()+'/'+sites.length
 if(fresh&&tally()==sites.length)say('已集齐 9 枚校园印章！\n打开手册领取漫游纪念照。','book',4500)
 else say(note+(fresh?'　·　印章 '+tally()+'/9':''),s.ico,2700)
 if(!mute)audio.pass()
 }
 $('#progress').textContent=tally()+'/'+sites.length
 function clock(){
 let minutes=(evening?18*60+10:15*60+40)+Math.floor((t/18)%30)
 const value=Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0')
 if($('#clock b').textContent!==value)$('#clock b').textContent=value
 }
 function timeOfDay(value,show=true){
 evening=value;world.light(evening,p.x,p.z);$('#clock span').innerHTML=icon(evening?'moon':'sun');clock()
 if(show)say(evening?'傍晚 · 灯亮了':'午后 · 晴',evening?'moon':'sun')
 }
 $('#clock').onclick=()=>timeOfDay(!evening)
 function setVolume(on){
 mute=!audio.toggle(on)
 const b=$('#sound');b.innerHTML=icon(mute?'mute':'volume')
 b.title=mute?'开启声音':'关闭声音';b.setAttribute('aria-label',b.title)
 if(on&&mute)say('当前浏览器未启用音频','mute')
 }
 $('#sound').onclick=()=>setVolume(mute)
 function clearJoy(){
 joystick=null;controlX=controlY=0;stick.firstElementChild.style.transform=''
 }
 function clearInputs(){
 keys.clear();clearJoy();look=null;velocity=0;braking=false;brake.classList.remove('held')
 }
 function teleport([x,z,a,b]){
 if(blocked(x,z))return false
 dropInside()
 clearInputs();seated=null;p.room=null
 if(riding||parked){fleet.release();endRide();parked=null}
 p.x=x;p.z=z;yaw=a;pitch=b;viewMoved=true;lastRadar=-1
 return true
 }
 function close(){
 clearInputs();paused=false;overlay.hidden=true;dlg.innerHTML='';modal='';last=performance.now()
 if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
 }
 function modalBox(title,body,opts={}){
 releaseMouse()
 clearInputs();paused=true;modal=opts.id||'interact'
 if(!mute)audio.click()
 dlg.className=opts.cls||''
 dlg.innerHTML='<button class="close" aria-label="关闭">'+icon('x')+'</button>'+
 (opts.sub?'<div class="eyebrow">'+icon(opts.ico||'pin')+opts.sub+'</div>':'')+
 '<h2>'+title+'</h2>'+body
 overlay.hidden=false
 dlg.querySelector('.close').onclick=close;dlg.scrollTop=0
 }
 overlay.onclick=e=>{if(e.target===overlay)close()}
 function actions(title,msg,choices,options={}){
 modalBox(title,'<p>'+msg+'</p><div class="list">'+choices.map(([txt,,desc],i)=>'<button class="'+(desc?'tilebtn':i==0?'primary':'sub')+'" data-idx="'+i+'"><span>'+txt+'</span>'+(desc?'<small>'+desc+'</small>':'')+'</button>').join('')+'</div>',options)
 dlg.querySelectorAll('[data-idx]').forEach(b=>b.onclick=choices[+b.dataset.idx][1])
 }
 let race=null,routeTarget=null,pastPoint={x:1e6,z:1e6},trail=[],guidePoint=null,nextPlan=-1
 const raceBtn=$('#race')
 const lapPoints=(()=>{
  const a=[]
  for(let i=1;i<=3;i++)a.push([-217-12*i,8])
  for(let i=1;i<=6;i++)a.push([-253-22*Math.sin(PI*i/6),-14+22*Math.cos(PI*i/6)])
  for(let i=1;i<=6;i++)a.push([-253+12*i,-36])
  for(let i=1;i<=6;i++)a.push([-181+22*Math.sin(PI*i/6),-14-22*Math.cos(PI*i/6)])
  for(let i=1;i<=3;i++)a.push([-181-12*i,8])
  return a.map(([x,z],i)=>({id:'track'+i,x,z,name:i===a.length-1?'跑道终点':'跑道弯标 '+(i+1),ico:'run',r:4.25,h:1.13,spawn:[x,z]}))
 })()
 const format=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')+'.'+Math.floor(n*10)%10
 function startRace(track){
  const type=track?'track':'campus',name=track?'田径场一圈':'东门环校跑'
  actions(name,'依次经过亮起的路标，回到终点。'+(track?'沿看台旁的红色跑道出发。':'从东门起跑，跟随地面箭头经过教学实训区、圆梦园，再沿月亮湖跑回东门。')+'<br>点击计时器可以退出。'+(data[type]?'　最好成绩 '+format(data[type]):''),[
    ['开始计时',()=>{
      close();dismissTip()
      teleport(track?[-217,8,-PI/2,.018]:[0,2,-.575,.018])
      race={type,name,path:track?lapPoints:runCourse,start:performance.now(),elapsed:0,index:0,previous:running}
      if(!running)toggleSprint()
      manual=race.path[0];raceBtn.hidden=false;lastRadar=-1;$('#toast').hidden=true
    }],['再逛一会儿',close]],{ico:'run',sub:'校园挑战　·　游戏路线'})
 }
 function stopRace(){
  if(!race)return
  if(running!==race.previous)toggleSprint()
  manual=null;race=null;raceBtn.hidden=true;lastRadar=-1
 }
 function tickRace(){
   if(!race)return
   const r=race
   r.elapsed=(performance.now()-r.start)/1000
   if(dist(p,r.path[r.index])<r.path[r.index].r){
     if(!mute)audio.pass()
     r.index++
     if(r.index===r.path.length){
       const win=!data[r.type]||r.elapsed<data[r.type]
       if(win){data[r.type]=r.elapsed;save()}
       stopRace()
       actions(win?'刷新个人纪录！':'顺利到达终点',r.name+'　'+format(r.elapsed)+'<br>最好成绩　'+format(data[r.type]),[
         ['继续漫游',close],['再跑一圈',()=>startRace(r.type==='track')]],{sub:'校园挑战',ico:'run'})
       return
     }
     manual=r.path[r.index];lastRadar=-1
   }
   const txt=r.name+'　'+(r.index+1)+' / '+r.path.length+'　'+format(r.elapsed)+'　×'
   if(raceBtn.textContent!==txt)raceBtn.textContent=txt
 }
 function quitRace(){
  actions('要结束本次跑步吗？','中途退出不会记录本次成绩。',[['继续跑',close],['结束挑战',()=>{stopRace();close()}]],{ico:'run',sub:'校园挑战'})
 }
 raceBtn.onclick=quitRace
 function atGate(s){
 actions('欢迎来大旺','从东门进去，正前方就是月亮湖。沿左侧湖岸走，能到教学实训楼和球场。沿右侧湖岸可以走到北门和圆梦园。',[
 [data.done.gate?'再盖一次印章':'盖下东门印章',()=>{close();credit(s,'东门 · 今日到校')}],
 ['去东门骑电动车',()=>visitDock(stations[0])],['参加环校跑',()=>startRace(false)],['打开校园地图',()=>openMap()]],{ico:'campus',sub:'广东工商职业技术大学'})
 }
 const streetViews={gate:places.find(s=>s.id==='street').spawn,clinic:[-273.2,-143.61,-.158,.14]}
 const find=id=>places.find(s=>s.id===id)
 const libraryDesk=readingDesk({data,save,actions,close,say,inside:()=>insideLibrary(p),sit(){
   if(!seated?.study)seated={x:p.x,z:p.z,yaw,pitch,study:true}
   clearInputs();p.x=16.07;p.z=-205.29;yaw=PI;pitch=-.342;viewMoved=true
   manual=null;routeTarget=null;dismissTip();lastRadar=-1
   say(libraryDesk.borrowed()?'打开校园手册，阅读借来的书':'打开书架，选一本书来读','book')
 }})
 function dropInside(){
  if(!inside)return
  world.interior=null;inside.dispose();inside=null;lastRadar=-1
 }
 function enterBuilding(id,f=0,room=0){
  const spec=building(id)
  if(!spec||race||shot)return
  const spot=find(id)
  if(!teleport(spot.spawn))return say('请先到楼门口','pin')
  close();manual=target=routeTarget=focused=null
  inside=makeInterior(spec);world.interior=inside.scene
  world.guide(p,null);dismissTip()
  arrive(f,room)
  if(!room)say('直走上楼，平台处向右折返。也可点选层。','pin',3300)
 }
 function arrive(f,room=0){
  close();inside.go(f,room);inside.update(evening)
  yaw=room&&!inside.spec.dorm?.23:0;pitch=room?-.105:-.047
  lastRadar=-1;viewMoved=true;syncHud()
 }
 function outside(){
  const id=inside.spec.id
  dropInside();close();yaw=find(id).spawn[2]+PI;pitch=-.055
  syncHud()
 }
 function insideMenu(){
  const {spec,state:a}=inside
  const label=spec.dorm?'宿舍':'阶梯教室'
  modalBox(spec.title+' · '+(a.f+1)+' 楼',
    '<p>左梯向上，右梯向下。沿走廊从敞开的门走进'+label+'，也可选择楼层。</p>'+
    '<div class="floors">'+Array.from({length:spec.levels},(_,i)=>'<button class="'+(i===a.f?'primary':'sub')+'" data-floor="'+i+'">'+(i+1)+'F</button>').join('')+'</div>'+
    '<div class="row"><button id="roomIn" class="primary">去'+(Math.max(1,a.f)+1)+'楼'+label+'</button><button id="goOut" class="sub">回到楼外</button></div>'+
    (a.room?'<div class="row"><button class="sub" id="doTask">'+(spec.dorm?'休息并补满校园卡':'答一道齿轮题')+'</button><button id="roomPhoto" class="sub">拍照</button></div>':''),{id:'floors',ico:spec.dorm?'bed':'book',sub:'楼层导览'})
  $$('[data-floor]').forEach(b=>b.onclick=()=>arrive(+b.dataset.floor))
  $('#goOut').onclick=outside
  $('#roomIn').onclick=()=>arrive(Math.max(1,a.f),1)
  if(a.room){
   $('#doTask').onclick=()=>{
    if(!spec.dorm)return course(sites[1])
    data.money=50;data.parcel=false;close();timeOfDay(false,false);credit(sites[8],'休息好了，校园卡已补至 ¥50')
   }
   $('#roomPhoto').onclick=()=>{close();photo()}
  }
 }
 function indoorHud(){
  const {spec,state:a}=inside
  const name=spec.num+'栋 · '+(a.room?(a.f+1)+'0'+a.room:(a.f+1)+'F')
  const label=a.room?(spec.dorm?'宿舍':'阶梯教室')+' · 选层 / 出楼':'选层 / 出楼'
  focused={id:'indoor',label}
  if(act.dataset.focus!==label){
   act.innerHTML='<kbd>E</kbd>'+icon(spec.dorm?'bed':'book')+label;act.dataset.focus=label
  }
  if($('#place').textContent!==name)$('#place').textContent=name
  act.hidden=false;bikeLink.hidden=pin.hidden=$('#guide').hidden=true
  if(t-lastRadar>.06||lastRadar<0){
   inside.radar($('#radar').getContext('2d'),yaw);map.heading(yaw);lastRadar=t;clock()
  }
 }
 function volleyball(){
  releaseMouse();clearInputs();seated=null
  shot={origin:[p.x,p.z,yaw,pitch]}
  hud.hidden=true;shotBox.hidden=false;world.guide(p,null)
  yaw=-PI/2;pitch=-.254
  const left=$('#vLeft'),right=$('#vRight')
  left.hidden=right.hidden=false;shotBox.classList.add('volley')
  shot.volley=drill({model:world.volley,best:data.volley||0,portrait:camera.aspect<.9,
   save(n){data.volley=n;save()},sound(){if(!mute)audio.ball()},
   ui:{title:$('#shot strong'),message:$('#shot p'),button:shooter,needle:$('.power em'),zone:$('.power i'),left,right}})
  left.onclick=()=>shot.volley.shift(-1);right.onclick=()=>shot.volley.shift(1)
 }
 function extra(s){
   if(s.id==='volley')return volleyball()
   if(s.entry)return enterBuilding(s.entry)
   if(s.id==='library')return libraryDesk.shelf()
   const info=(title,body,actionsList=[])=>actions(title,body,[...actionsList,['继续漫游',close]],{sub:s.name,ico:s.ico})
   const nav=(id,txt)=>[txt,()=>openMap(find(id))]
   const shootView=['拍照留念',()=>{close();photo()}]
   if(s.id==='road8')return info('8栋楼外',s.tip,[['进8栋楼梯间',()=>enterBuilding('dorm7')],nav('between','去羽毛球场'),shootView])
   if(s.id==='stadium')return startRace(true)
   if(['football','bad','bad2','between'].includes(s.id))return startPractice(s)
   if(s.id==='hall')return info('智汇大讲堂','今天的主题是机械设计与智能制造。下课后可以去实训区观察机械臂，也可以到圆梦园挑一个项目。',[['进5栋楼梯间',()=>enterBuilding('hall')],['上楼去 5 栋教室',()=>enterBuilding('hall',1,1)],nav('robot','去实训区操作机械臂'),nav('hub','去圆梦园选设计项目'),shootView])
   if(s.id==='bus')return info('教职工校巴','大旺校区 → 星湖校区<br>校方公布的上车点是<b>行政服务中心一楼门口</b>。这里是游戏里的信息牌。实际班次请以学校通知为准。')
   if(s.id==='t3')return info('今天的实训','机械臂能先垂直提起工件，再回转到另一侧吗？去2栋的控制台，观察一次完整的搬运动作。',[['进楼梯间',()=>enterBuilding('t3')],nav('robot','查看实训区路线')])
   if(s.id==='t4')return info('课前预习','一对外啮合齿轮的转向相反。主动轮转得快还是慢，要看两轮的齿数。',[['进楼梯间',()=>enterBuilding('t4')],nav('class','去1栋上机械设计课')])
   if(s.id==='park'){
     const cards={'智能送餐小车':'先规划绕过月亮湖的路线，再给小车加上防洒托盘。','自动浇花装置':'土壤湿度低时开泵，达到阈值便自动停下。','桌面分拣机械臂':'用颜色区分工件，再让夹爪把工件放到对应的料盘。'}
     return info(data.choice.hub||'校园创意作品展',cards[data.choice.hub]||'这里展示同学们为校园设计的机械作品。去圆梦园选择项目，再回来看看它的工作原理。',[nav('hub','前往创意工坊')])
   }
   if(s.id==='intl')return info('校园英语卡','<b>Moon Lake is just inside the east gate.</b><br>从东门进来就能看见月亮湖。',[nav('lake','去月亮湖走走')])
   if(s.id==='clinic')return info('校医室','对面是小宝美食街。麻辣烫和沙县小吃在这一排。',[nav('spicy','去吃麻辣烫'),nav('shaxian','去沙县小吃')])
   if(s.id==='north')return info('北门',s.tip,[['去北门骑电动车',()=>visitDock(stations[2])],shootView])
   if(s.id==='west')return info('西南门',s.tip,[['去西南门骑电动车',()=>visitDock(stations[1])],nav('guard','去保安室问路'),nav('parcel','去菜鸟驿站取件'),nav('street','去小宝美食街'),shootView])
   if(s.id==='guard')return info('同学，想去哪里？','进门往右走，蓝招牌那家是驿站。对面一排是小宝美食街。',[nav('parcel','去取快递'),nav('street','去美食街'),nav('meal','去尚雅园饭堂')])
   if(s.id==='street')return info('今天逛哪一面？',s.tip,[nav('barber','理发店'),nav('burger','汉堡店'),nav('rice','鸡米饭'),nav('spicy','麻辣烫'),nav('shaxian','沙县小吃'),nav('meal','去尚雅园饭堂')])
   if(s.id==='parcel'){
     if(data.parcel)return info('快递已取走','包裹已放进背包。回宿舍休息后再来看看吧。',[nav('home','带回宿舍')])
     const code='3-08-16'
     const take=v=>()=>{
       if(v!==code){say('货架号不对，再核对一下。','pin');return}
       data.parcel=true;save();close();say('取件成功 · 包裹已放进背包','check')
     }
     return actions('菜鸟驿站','校园短信　取件码 <b>'+code+'</b><br>按取件码找出你的包裹。',['3-09-16',code,'3-08-61'].map(v=>[v,take(v),'取件']),{ico:'pin',sub:'西南门 · 模拟取件'})
   }
   if(s.id==='lot')return info(s.name,s.tip,[nav('meal','去尚雅园'),nav('dorm2','去学生公寓 3 栋')])
   if(s.counter){
    const shop=s.counter,key=shop.id==='buffet2'?'buffet':shop.id
    return actions(shop.name,'校园卡余额 <b>¥ '+data.money+'</b>　·　模拟菜单'+(data.choice[key]?'<br>上次点了'+data.choice[key]:''),
     [...shop.menu.map(([item,price])=>[item,()=>{
       if(data.money<price){say('余额不足，回公寓休息可以补满校园卡。','bed');return}
       data.money-=price;data.choice[key]=item;data.choice.meal=item
       close();credit(find('meal'),item+'　−¥'+price+'　余额 ¥'+data.money)
     },'¥ '+price]),['查看其他档口',()=>openMap(s)]],{ico:s.ico,sub:'尚雅园饭堂 · 一楼'})
   }
   const stall=stalls.find(row=>row[0]===s.id)
   if(stall){
    const barber=s.id==='barber'
    return actions(s.name,'校园卡余额 <b>¥ '+data.money+'</b>　·　游戏内模拟消费'+(data.choice[s.id]?'<br>上次选了'+data.choice[s.id]:''),
     stall[6].map(([name,price])=>[name,()=>{
       if(data.money<price){say('余额不足，回公寓休息可以补满校园卡。','bed');return}
       data.money-=price;data.choice[s.id]=name;save();close()
       say((barber?'理发完成':'已取餐')+' · '+name+'　余额 ¥'+data.money,'check')
     },'¥ '+price]),{ico:s.ico,sub:'小宝美食街 · '+(stall[3]>0?'校医室一侧':'西南门一侧')})
   }
   if(s.id==='store')return info('课间补给','旁边有台蓝色售货机。可以刷校园卡买凉茶、冻柠茶或矿泉水。',[nav('drink','去买饮料')])
   if(s.id==='lake')return info('湖畔散步','左手边的木栈桥通往湖心亭。傍晚从亭子往回看，能看见东门。',[nav('pier','去湖心亭'),['切换时段',()=>{close();timeOfDay(!evening)}],shootView])
   if(s.id==='pier')return info('湖心亭','沿刚才的栈桥回到岸上，就是教学实训区。也可以在这里等一场晚霞。',[shootView,['切换时段',()=>{close();timeOfDay(!evening)}]])
   return info('走到'+s.name,s.tip,[shootView])
 }
 function course(s){
 actions('齿轮传动','小齿轮主动，齿数为 20。大齿轮从动，齿数为 80。这对齿轮的传动比是多少？',[
 ['i = 2',()=>say('再试试，用大齿轮齿数除以小齿轮齿数。','book')],
 ['i = 4',()=>{close();credit(s,'答对了！80 ÷ 20 = 4')}],
 ['i = 0.25',()=>say('主动轮是小齿轮，分母应该是 20。','book')]],
 {sub:'教学实训楼1栋 · 机械设计课',ico:'gear'})
 }
 function shop(s){
 const items=[['冻柠茶',4],['矿泉水',2],['凉茶',3]]
 actions('冰镇饮料','校园卡余额 <b>¥ '+data.money+'.00</b>'+(data.choice[s.id]?'<br><small>上次选了'+data.choice[s.id]+'</small>':''),
 items.map(([title,price])=>[title,()=>{
 if(data.money<price){say('余额不足，回学生公寓休息可以补满校园卡。','bed');return}
 data.money-=price;data.choice[s.id]=title;close();credit(s,title+'　−¥'+price+'　余额 ¥'+data.money)
 },'¥ '+price+'.00']),{ico:s.ico,sub:'自动售货机 · 校园卡支付'})
 }
 const chat=['教学实训楼1栋一楼有道齿轮题，黑板上写了公式，一眼就能看懂。','8栋、9栋天井都能打羽毛球。从操场过去，先到9栋。','月亮湖边的长椅很舒服。坐下后点右上角的时间，可以看晚霞。','我刚从圆梦园回来，那里可以选机械设计的创意项目。','从8栋走到尚雅园，穿过一楼就能往实训楼4栋走。']
 function visitDock(dock){
   if(race||shot||riding)return
   if(!teleport(dock.spawn))return
   if(paused)close()
   manual=null;routeTarget=null;dismissTip();syncHud()
 }
 const nearestDock=()=>stations.reduce((a,b)=>dist(a,p)<dist(b,p)?a:b)
 bikeLink.onclick=()=>visitDock(nearestDock())
 function mount(s){
   const [x,z,a]=s.exit
   if(blocked(x,z,.41))return
   if(s.dock)fleet.borrow(s,p)
   parked=null;clearInputs();dismissTip();riding=true;viewMoved=true
   p.x=x;p.z=z;yaw=a;pitch=camera.aspect<.8?-.135:-.196
   if(manual?.dock)manual=null
   lastRadar=-1;routeTarget=null;rideButtons.hidden=false
   $('#sprint').hidden=true;act.hidden=true;bikeLink.hidden=true
   say(low?'摇杆前推加速，左右转向，松开减速':'W 加速　A / D 转向　S 倒车　空格刹车','bike',3200)
   poseBike()
 }
 function poseBike(){
   fleet.pose(p.x+.245*Math.sin(yaw),p.z-.245*Math.cos(yaw),yaw,Math.round(Math.abs(velocity)*3.6),tilt)
 }
 function endRide(){
   clearInputs();riding=false;tilt=0;rideButtons.hidden=true;$('#sprint').hidden=false;lastRadar=-1
 }
 function park(){
   if(!riding||paused)return
   endRide()
   const x=p.x,z=p.z
   const candidates=[yaw+PI/2,yaw-PI/2,yaw+PI,yaw]
   let a=candidates.find(q=>[.5,1,1.55].every(d=>!blocked(x+Math.sin(q)*d,z-Math.cos(q)*d,.4)))
   if(a==null){fleet.release();say('这里空间太窄，车辆已归还。','bike');pitch=0;return}
   poseBike()
   parked={id:'resumeBike',ico:'bike',label:'继续骑行',x,z,r:3.3,exit:[x,z,yaw]}
   p.x+=1.55*Math.sin(a);p.z-=1.55*Math.cos(a)
   pitch=-.03;focused=null
   say('已停车，靠近黄车可继续骑行。','bike')
 }
 $('#parkBike').onclick=park
 brake.onpointerdown=e=>{brake.setPointerCapture(e.pointerId);braking=true;brake.classList.add('held')}
 brake.onlostpointercapture=brake.onpointerup=brake.onpointercancel=()=>{braking=false;brake.classList.remove('held')}
 function interact(){
 if(race)return
 if(paused||shot||locked>t&&focused?.id==="robot")return
 if(inside)return insideMenu()
 if(riding){park();return}
 if(p.room)return downstairsFromClass()
 if(seated?.study){return actions('窗边自习座','书桌旁可以看见停车道。',[[libraryDesk.borrowed()?'读《'+libraryDesk.borrowed()+'》':'挑一本书',libraryDesk.borrowed()?libraryDesk.read:libraryDesk.shelf],['起身',()=>{close();stand()}]],{ico:'book',sub:'图书馆'})}
 if(seated){stand();return}
 let s=focused
 if(!s){if(target)openMap(target);return}
 if(s.dock||s===parked)return mount(s)
 if(s.id==='npc'){
 actions('路过的同学',chat[s.i%chat.length],[['谢谢，回头见',close]],{sub:'课间闲聊',ico:'talk'});return
 }
 if(s.id==='directions'){openMap();return}
 if(manual===s&&s.id!=='court'){manual=null;lastRadar=-1}
 if(s.id==='home'||s.id.startsWith('dorm')){
   const opts=[['进楼梯间',()=>enterBuilding(s.id)],['直接去二楼宿舍',()=>enterBuilding(s.id,1,1)]]
   if(['dorm7','home'].includes(s.id))opts.push(['去8、9栋间羽毛球场',()=>openMap(find('between'))])
   if(s.id==='dorm7')opts.push(['上阳台看尚雅园',balcony])
   opts.push(['休息一下 · 补满校园卡',()=>{data.money=50;data.parcel=false;close();timeOfDay(false,false);credit(sites[8],'校园卡已补至 ¥50')}])
   return actions(s.name,'进楼后沿楼梯上楼，穿过走廊就能进宿舍。',opts,{ico:'bed',sub:'生活区'})
 }
 if(!sites.includes(s)&&s.id!=='bench'){manual=null;return extra(s)}
 if(s.id==='gate')atGate(s)
 if(s.id==='class')return actions(s.name,'一楼是机械设计课，楼上有阶梯教室。',[['进楼梯间',()=>enterBuilding(s.id)],['上机械设计课',()=>course(s)]])
 if(s.id==='drink')shop(s)
 if(s.id==='meal')return openMap(s)
 if(s.id==='robot'){
 return actions(s.name,'一楼是机器人实训区。',[['启动机械臂',()=>{close();teleport(s.spawn);world.startRobot(t);locked=t+6.3;credit(s,'机械臂已启动，正在搬运工件')}],['进楼梯间',()=>enterBuilding(s.id)]])
 }
 if(s.id==='bench'){
 seated={x:p.x,z:p.z,yaw,pitch};p.x=s.x+s.dir*.24;p.z=s.z;yaw=s.dir*PI*.5;pitch=.017;viewMoved=true
 credit(s,'坐下歇会儿，点右上角时间看晚霞')
 }
 if(s.id==='hub'){
 const list=['桌面分拣机械臂','智能送餐小车','自动浇花装置']
 actions('你的创意项目','如果要为校园设计一件机械作品，你最想做哪一个？选中的项目会记进校园手册。',list.map(str=>[str,()=>{
 data.choice.hub=str;close();credit(s,'已选项目 · '+str)
 }]).concat([['进6栋楼梯间',()=>enterBuilding('hub')],['去6栋阶梯教室',()=>enterBuilding('hub',1,1)]]),{ico:'bulb',sub:'圆梦园孵化城 · 创意工坊'})
 }
 if(s.id==='court')startShot(s)
 }
 function upstairs(id){
   const room=upper[id]
   if(!teleport(room.exit))return
   if(paused)close()
   p.room=room;p.x=room.x;p.z=room.z+5.83;yaw=0;pitch=-.065
   manual=null;target=null;routeTarget=null;focused=null;dismissTip()
   $('#toast').hidden=true;lastRadar=-1;syncHud()
 }
 function downstairsFromClass(){
   if(!p.room)return
   teleport(p.room.exit);manual=null;routeTarget=null;lastRadar=-1;syncHud()
 }
 function balcony(){
   if(!teleport(outlook))return
   if(paused)close()
   manual=null;routeTarget=null;dismissTip()
   const [x,z,yaw,pitch]=downstairs
   seated={x,z,yaw,pitch,balcony:true};focused=null
   $('#toast').hidden=true
 }
 function stand(){
 let s=seated;seated=null;teleport([s.x,s.z,s.yaw,s.pitch])
 }
 act.onclick=interact
 function openMap(selected){
 if(shot)return
 if(race)return quitRace()
 let pick=selected||(inside&&find(inside.spec.id))||manual||target||sites.find(s=>!data.done[s.id])||sites[0]
 if(pick.entry)pick=find(pick.entry)
 if(!places.includes(pick))pick=sites[0]
 modalBox('校园地图','<div class="columns"><div class="cartography"><canvas id="atlas" aria-label="大旺校区游戏地图，西南门在左上方，北门在右侧"></canvas><button id="zoomArea" class="sub" hidden>全校地图</button></div><section class="mapright"><div class="tabs"></div><div class="list maplist"></div><div class="selectedInfo"><b id="mapName"></b><p id="mapInfo"></p><div class="entrychoices" hidden><button id="lakeDoor">湖侧入口</button><button id="dormDoor">宿舍侧入口</button><button id="toThird">3 栋方向出口</button><button id="toLot">停车场出口</button></div></div><div class="row"><button class="sub" id="navTo"></button><button class="primary" id="travel">快速前往</button></div></section></div>',{id:'map',cls:'big',sub:'大旺校区　/　西向上 · 游戏示意图',ico:'map'})
 const groups=[['集章',sites],['教学', ['class','robot','t3','t4','hub','hall','library','park','intl'].map(find)],['生活',['dorm7','home','road8','meal','street','lot','west','guard','parcel',...stalls.map(a=>a[0]),'clinic','store','drink','bus','dorm0','dorm1','dorm2','dorm3','dorm4','dorm5','dorm6'].map(find)],['饭堂',['meal',...counters.map(a=>a.id)].map(find)],['游玩',['volley','between','bad','bad2','football','stadium','court','lake','pier','bench','tennis'].map(find)],['校门',['gate','bikeEast','west','bikeWest','north','bikeNorth','south'].map(find)]]
 let resolve,tab=-1,full=false
 const axes={class:-32,robot:-64,t3:-105,t4:-137}
 const tabs=$('.tabs'),list=$('.maplist')
 tabs.innerHTML=groups.map(([n],i)=>'<button data-tab="'+i+'">'+n+'</button>').join('')
 const renderGroup=i=>{
   tab=i
   $$('[data-tab]').forEach(b=>b.classList.toggle('selected',+b.dataset.tab===i))
   list.innerHTML=groups[i][1].map(s=>'<button class="tilebtn" data-s="'+places.indexOf(s)+'">'+icon(s.ico)+'<span>'+s.name+'</span><small>'+(data.done[s.id]?'✓　':'')+Math.round(dist(s,p))+' m</small></button>').join('')
   $$('[data-s]').forEach(b=>b.onclick=()=>set(places[b.dataset.s]))
   list.scrollTop=0
 }
 function set(s){
   const row=s.id==='buffet2'?find('buffet'):s
   pick=s
   if((s.counter||s.id==='meal'&&tab===-1)&&tab!==3)renderGroup(3)
   if(!groups[tab]?.[1].includes(row))renderGroup(groups.findIndex(g=>g[1].includes(row)))
   $$('[data-s]').forEach(b=>b.classList.toggle('active',places[b.dataset.s]===row))
   const el=list.querySelector('.active')
   if(el){
     let d=el.getBoundingClientRect(),e=list.getBoundingClientRect()
     if(d.bottom>e.bottom||d.top<e.top)list.scrollTop+=d.top-e.top-12
   }
   const path=route(p.room?{x:p.room.exit[0],z:p.room.exit[1]}:p,pick)
   const distance=path.reduce((n,a,i)=>n+dist(a,i?path[i-1]:p),0)
   $('#mapName').textContent=pick.name+(path.length?(riding?'　·　路线约 ':'　·　步行约 ')+Math.round(distance)+' m':'')
   $('#mapInfo').textContent=s.tip
   const meal=s.id==='meal',street=s.id==='street',eight=s.id==='dorm7'
   const dining=meal||!!s.counter,academic=upper[s.id],lib=s.id==='library'
   $('.entrychoices').hidden=!(s.id in axes||meal||street||eight||academic||lib)
   $('.entrychoices').classList.toggle('four',meal)
   $('#toThird').hidden=$('#toLot').hidden=!meal
   $('#lakeDoor').textContent=lib?'图书馆门口':academic?(s.id==='hall'?'停车道正门':'转角看两栋楼'):eight?'二楼看尚雅园':meal?'8 栋方向入口':street?'西南门一面':'湖侧入口'
   $('#dormDoor').textContent=lib?'馆内阅览区':academic?'上楼去 '+academic.num+' 栋教室':eight?'一楼连廊':meal?'实训楼方向入口':street?'校医室一面':'宿舍侧入口'
   const toDoor=k=>{
     if(academic&&k===-1)return upstairs(s.id)
     if(eight&&k===1)return balcony()
     const dest=lib?(k===1?libraryViews.library:libraryViews.reading):academic?(s.id==='hall'?views.hall:views.corner):eight?pick.spawn:meal?({1:doorViews.dorm8,'-1':doorViews.training,2:doorViews.dorm3,3:doorViews.parking})[k]:street?(k>0?streetViews.gate:streetViews.clinic):[-113+k*29,axes[s.id],-k*PI/2,.18]
     if(!teleport(dest))return
     manual=null;routeTarget=null;close();dismissTip();$('#toast').hidden=true;lastRadar=-1;syncHud()
   }
   $('#toThird').onclick=()=>toDoor(2)
   $('#toLot').onclick=()=>toDoor(3)
   $('#lakeDoor').onclick=()=>toDoor(1)
   $('#dormDoor').onclick=()=>toDoor(-1)
   const spec=building(s.id)
   if(spec){
    $('.entrychoices').hidden=false
    const four=eight||!!academic||s.id in axes
    $('.entrychoices').classList.toggle('four',four)
    if(four){
      $('#toThird').hidden=$('#toLot').hidden=false
      $('#toThird').textContent=$('#lakeDoor').textContent;$('#toLot').textContent=$('#dormDoor').textContent
      $('#toThird').onclick=()=>toDoor(1);$('#toLot').onclick=()=>toDoor(-1)
    }
    $('#lakeDoor').textContent='进楼梯间'
    $('#dormDoor').textContent=spec.dorm?'二楼宿舍':'阶梯教室'
    $('#lakeDoor').onclick=()=>enterBuilding(s.id)
    $('#dormDoor').onclick=()=>enterBuilding(s.id,1,1)
   }else if(meal){$('#toThird').textContent='3 栋方向出口';$('#toLot').textContent='停车场出口'}
   $('#travel').textContent=s.id==='volley'?'开始排球挑战':s.id==='between'?'开始练习发球':'快速前往'
   $('#navTo').textContent=manual===pick?'取消导航':riding?'骑行导航':'步行导航'
   const detail=['street','guard','parcel','clinic','store','drink','west',...stalls.map(a=>a[0])].includes(s.id)
   if(!detail&&!dining)full=false
   const zoom=$('#zoomArea')
   $('#atlas').setAttribute('aria-label',dining&&!full?'尚雅园一楼档口与四个出入口':detail&&!full?'小宝美食街地图，从西南门朝里看':'大旺校区游戏地图，西南门在左上方，北门在右侧')
   dlg.querySelector('.eyebrow').innerHTML=icon('map')+(dining&&!full?'尚雅园一楼　/　点击档口选餐':detail&&!full?'小宝美食街　/　从西南门向里看':'大旺校区　/　西向上 · 游戏示意图')
   zoom.hidden=!detail&&!dining;zoom.textContent=full?(dining?'饭堂地图':'街区地图'):'全校地图'
   zoom.onclick=()=>{full=!full;set(pick)}
   resolve=map.big($('#atlas'),p,yaw,data.done,pick,path,full)
 }
 $$('[data-tab]').forEach(b=>b.onclick=()=>{
   const i=+b.dataset.tab
   renderGroup(i);set(groups[i][1][0])
 })
 set(pick)
 $('#atlas').onclick=e=>set(resolve(e.offsetX,e.offsetY))
 $('#navTo').onclick=()=>{if(inside)outside();if(p.room)downstairsFromClass();manual=manual===pick?null:pick;routeTarget=null;close();lastRadar=-1;say(manual?'沿地面箭头前往'+manual.name:'已取消导航','pin')}
 $('#travel').onclick=()=>{
 if(!teleport(pick.spawn)){say('落点被挡住了，请从附近步行前往','pin');return}
 manual=pick;routeTarget=null;close();dismissTip();$('#toast').hidden=true;syncHud()
 if(pick.id==='volley'||pick.id==='between'){manual=null;extra(pick)}
 }
 }
 $('#map').onclick=()=>openMap()
 function journal(){
 if(race)return quitRace()
 const list=sites.map((s,i)=>{
 const done=data.done[s.id]
 return '<button class="tilebtn" data-visit="'+i+'">'+icon(s.ico)+'<span>'+s.name+'</span><small>'+(done?(data.choice[s.id]||'已盖章'):s.label)+'</small>'+(done?'<span style="flex:0" class="stamped">'+icon('check')+'</span>':'')+'</button>'
 }).join('')
 modalBox('校园手册','<div class="line"><small>校园卡　¥ '+data.money+'.00</small><small>投篮 '+data.best+' · 排球 '+(data.volley||0)+'/6</small></div><div class="list">'+list+'</div><div class="row"><button class="primary" id="openAtlas">查看地图</button>'+(tally()==sites.length?'<button class="sub" id="souvenir">漫游纪念照</button>':'')+'</div>',{sub:'校园印章　'+tally()+' / '+sites.length,id:'journal',ico:'book'})
 if(libraryDesk.borrowed()){
  const el=document.createElement('button');el.className='tilebtn'
  el.innerHTML=icon('book')+'<span>《'+libraryDesk.borrowed()+'》</span><small>借阅中 · 打开</small>'
  el.onclick=libraryDesk.read;dlg.querySelector('.list').prepend(el)
 }
 $$('[data-visit]').forEach(b=>b.onclick=()=>openMap(sites[b.dataset.visit]))
 $('#openAtlas').onclick=()=>openMap()
 if($('#souvenir'))$('#souvenir').onclick=()=>{close();photo(true)}
 }
 $('#journal').onclick=journal
 function settings(){
 modalBox('游戏设置','<div class="line">环境音与音效<button class="sub" id="optsound">'+(mute?'已关闭':'已开启')+'</button></div>'+
 '<div class="line">行走时视角起伏<button id="bob" class="sub">'+(data.bob?'已开启':'已关闭')+'</button></div>'+
 '<label class="line" for="sens">视角灵敏度<input id="sens" type="range" min="0.4" max="2" step="0.1" value="'+data.sens+'"></label>'+
 '<div class="line">校园时段<button class="sub" id="timeofday">'+(evening?'傍晚':'午后')+'</button></div>'+
 '<p class="muted">'+(low?'用左下角摇杆移动，滑动右侧转头。点击奔跑图标可切换速度。':'单击画面锁定鼠标，移动鼠标转头，Esc 释放。也可拖动或用方向键转头。WASD 移动，Shift 奔跑，E 互动，C 拍照，M 地图，J 手册。')+'<br>在地图的“校门”分类可找共享电动车。靠近后点骑车，左右转向，松开减速，随时可下车。进度保存在这台设备的浏览器中。<br>校园按导览图缩放。建筑外观、室内和活动路线为游戏创作，实训区设在2栋。</p>'+
 '<div class="row">'+(document.fullscreenEnabled?'<button id="full" class="sub">'+icon('full')+(document.fullscreenElement?'退出全屏':'全屏')+'</button>':'')+'<button id="recenter" class="sub">回东大门</button></div><div class="row"><button class="primary" id="resume">继续漫游</button></div>',{id:'settings',sub:'大旺漫游 · 学生视角',ico:'settings'})
 $('#optsound').onclick=()=>{setVolume(mute);$('#optsound').textContent=mute?'已关闭':'已开启'}
 $('#bob').onclick=()=>{data.bob=!data.bob;save();$('#bob').textContent=data.bob?'已开启':'已关闭'}
 $('#sens').oninput=e=>{data.sens=+e.target.value;save()}
 $('#timeofday').onclick=()=>{timeOfDay(!evening,false);$('#timeofday').textContent=evening?'傍晚':'午后';draw(t)}
 if($('#full'))$('#full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();close()}catch{say('当前窗口不支持全屏','full')}}
 $('#recenter').onclick=()=>{stopRace();manual=null;teleport(eastView(camera));viewMoved=false;close()}
 $('#resume').onclick=close
 }
 $('#settings').onclick=settings
 function photo(souvenir=false){
 if(shot||paused)return
 quality(false,0,true);draw(t)
 if(!mute)audio.photo()
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 const w=canvas.width=scene.width,h=canvas.height=scene.height
 ctx.drawImage(scene,0,0,w,h)
 if(souvenir){
 const f=Math.min(w,h)/24
 let gradient=ctx.createLinearGradient(0,h-f*5,0,h);gradient.addColorStop(0,'#102f3700');gradient.addColorStop(1,'#0b3021e6')
 ctx.fillStyle=gradient;ctx.fillRect(0,h-f*5,w,f*5)
 ctx.fillStyle='#ffda83';ctx.font='bold '+f*.58+'px sans-serif'
 ctx.fillText('广东工商职业技术大学   /   DAWANG',f,h-f*2.51)
 ctx.fillStyle='white';ctx.font='bold '+f+'px sans-serif'
 ctx.fillText('大旺漫游   ·   校园印章  9 / 9',f,h-f*.99)
 }
 const u=canvas.toDataURL('image/jpeg',.95)
 const a=$('#flash');a.classList.remove('on');void a.offsetWidth;a.classList.add('on')
 modalBox(souvenir?'漫游纪念照':'校园随拍','<img alt="当前校园画面" id="print"><div class="line"><small>'+territory(p)+'　·　'+$('#clock b').textContent+'</small><small>也可以长按图片保存</small></div><div class="row"><button class="sub" id="back">继续漫游</button><a class="primary" id="download" download="大旺漫游-'+Date.now()+'.jpg">保存照片</a></div>',{id:'photo',cls:'photo'})
 $('#print').src=u;$('#download').href=u;$('#back').onclick=close
 }
 $('#photo').onclick=()=>photo(false)
 // Timed shot. The on-screen ball follows a ballistic arc into the near rim.
 const shotBox=$('#shot'),shooter=$('#throw')
 // The same timing control works with a football or a shuttle.
 function startPractice(s){
   releaseMouse()
   const kick=s.id==='football'
   clearInputs();seated=null
   shot={s,kick,practice:true,start:t,release:0,indicator:0,won:false,origin:[p.x,p.z,yaw,pitch]}
   hud.hidden=true;shotBox.hidden=false;world.guide(p,null)
   if(kick)teleport([-189.55,-14,PI/2,-.198])
   else{
     const center=s.id==='between'?-95:s.id==='bad'?-122:-68
     shot.center=center
     if(s.id==='between')teleport([-264.24,-95.69,-PI/2+.124,-.039]);else teleport([s.x+.69,center+6.26,-.124,-.039])
     world.shuttle.visible=true;world.targetRing.visible=true;world.racket.visible=true
     if(s.id==='between')world.targetRing.position.set(-274.98,.112,-93.82);else world.targetRing.position.set(s.x-1.18,.099,center-4.48)
   }
   $('#shot strong').textContent=kick?'足球场 · 定点射门':s.name+' · 定点发球'
   $('#shot p').textContent=kick?'指针进入金色区域时射门':'瞄准网对面的金色落点，在金色区域发球'
   shooter.disabled=false;shooter.textContent=kick?'射门':'发球'
 }
 function resetPractice(){
   world.football.position.set(-185,.178,-14);world.football.rotation.set(0,0,0)
   world.ballShade.position.set(-185,.064,-14)
   world.ballShade.material.opacity=.55
   world.shuttle.visible=world.targetRing.visible=world.racket.visible=false
 }
 function practiceFrame(){
   const {s,kick,center,won}=shot
   const x=s.x
   const off=shot.indicator-.5
   const dt=shot.release?t-shot.release:0
   if(!shot.release){
     shot.indicator=.5-.5*Math.cos((t-shot.start)*1.74)
     $('.power em').style.left=shot.indicator*100+'%'
   }
   const r=Math.min(1,dt/(kick?.84:1.52))
   if(kick){
     const drift=won?off*22:Math.sign(off)*(3.98+Math.abs(off)*4)
     const u=Math.min(1,dt/.75)
     const yy=.178+.92*r+3.45*r*(1-r)
     const dx=won?10*r+Math.min(1.34,Math.max(0,dt-.84)*10):12*r
     const height=Math.max(.178,yy-Math.max(0,dt-.84)*5)
     world.football.position.set(-185+dx,height,-14+drift*r)
     world.football.rotation.z=-u*19
     world.ballShade.position.set(-185+dx,.064,-14+drift*r)
     world.ballShade.material.opacity=.54/(1+height)
   }else{
     const travel=1-(1-r)**1.43
     const aim=won?off*5:Math.sign(off)*(.93+Math.abs(off)*2.8)
     world.racket.position.set(x+.89,1.024,center+4.94)
     world.racket.rotation.set(-.2-1.13*Math.sin(Math.min(1,dt/.44)*PI),0,-.93+.65*Math.sin(Math.min(1,dt/.45)*PI))
     world.shuttle.position.set(x+.94+(-2.12+aim)*travel,1.348-1.188*r+10.38*r*(1-r),center+4.36-8.84*travel)
     if(s.id==='between'){
       world.racket.position.set(-265.56,1.024,-95.89)
       world.racket.rotation.reorder('YXZ');world.racket.rotation.y=PI/2
       world.shuttle.position.set(-266.14-8.84*travel,1.348-1.188*r+10.38*r*(1-r),-95.94+(2.12-aim)*travel)
     }
     world.shuttle.rotation.x=2.79*(1-r)
     world.shuttle.rotation.y=dt*10
   }
   if(dt>(kick?1.43:2.06)){
     resetPractice()
     if(won){
       const key=kick?'goals':'serves'
       data[key]=(data[key]||0)+1;save()
       leaveShot();if(!mute)audio.pass()
       say((kick?'射门得分！累计进球 ':'落点命中！累计成功发球 ')+data[key]+' 次',s.ico)
     }else{
       shot.release=0;shot.start=t
       if(!kick)world.shuttle.visible=world.targetRing.visible=world.racket.visible=true
       shooter.disabled=false;shooter.textContent=kick?'再踢一次':'再发一次'
       $('#shot p').textContent=kick?'踢偏了，再试一次':'偏离落点，再试一次'
     }
   }
 }
 function startShot(s){
 releaseMouse()
 $('#shot strong').textContent='定点投篮'
 clearInputs();seated=null
 shot={s,start:t,release:0,indicator:0,won:false,origin:[p.x,p.z,yaw,pitch]}
 hud.hidden=true;shotBox.hidden=false
 teleport([-192,-65.2,0,.113])
 shooter.textContent='投篮';shooter.disabled=false
 $('#shot p').textContent='指针进入金色区域时出手'
 world.hoop.position.set(-191.68,1.28,-66.07)
 }
 function leaveShot(){
 if(!shot)return
 if(shot.volley){
  world.volley.reset();shotBox.classList.remove('volley')
  $('#vLeft').hidden=$('#vRight').hidden=true
  $('.power i').style.cssText='';shooter.disabled=false
 }
 if(shot.practice)resetPractice()
 teleport(shot.origin);shot=null;hud.hidden=false;shotBox.hidden=true
 world.hoop.position.set(-191.46,.197,-66)
 }
 function shoot(){
 if(shot?.volley)return shot.volley.fire()
 if(!shot||shot.release)return
 shot.won=Math.abs(shot.indicator-.5)<=.13;shot.release=t
 shooter.textContent=shot.practice?(shot.kick?'射门！':'发球！'):'投出去了…';shooter.disabled=true
 if(shot.practice&&!mute)audio.ball()
 }
 function flight(){
 if(shot.practice){practiceFrame();return}
 const b=world.hoop
 if(!shot.release){
 shot.indicator=.5+.5*Math.sin((t-shot.start)*1.82-PI/2)
 $('.power em').style.left=shot.indicator*100+'%';b.position.y=1.27+.025*Math.sin(t*4);return
 }
 let r=(t-shot.release)/1.23
 if(r<1){
 const drift=shot.won?0:(shot.indicator>.5?1:-1)*(.54+Math.abs(shot.indicator-.5))
 b.position.set(-192+.32*(1-r)+drift*r,1.27+r*1.78+7.42*r*(1-r),-66.07-r*7.7);b.rotation.x=-r*11
 }else{
 const dt=(r-1)*1.23
 b.position.y=Math.max(.18,3.05-dt*4.58-dt*dt*4.9)
 if(dt>.51){
 if(!mute)audio.ball()
 if(shot.won){const s=shot.s;leaveShot();data.best++;credit(s,'空心入网！累计命中 '+data.best+' 球')}
 else{
 shot.release=0;shot.start=t;b.position.set(-191.68,1.28,-66.07);shooter.disabled=false;shooter.textContent='再投一次';$('#shot p').textContent='偏了一点，等指针到中间再试试。'
 }
 }
 }
 }
 shooter.onclick=shoot;$('#quitShot').onclick=leaveShot
 function dismissTip(){
 if(!shownTip)return;shownTip=false;$('#tips').style.opacity=0;$('#looktip').style.opacity=0
 }
 function toggleSprint(){running=!running;$('#sprint').classList.toggle('fast',running)}
 $('#sprint').onclick=toggleSprint
 window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 let k=e.code
 if(k==='Escape'){
 if(e.repeat)return
 if(mouseLocked()){releaseMouse();return}
 if(!paused&&!shot&&performance.now()-lastUnlock<180)return
 if(shot)leaveShot();else if(paused)close();else if(p.room)downstairsFromClass();else if(seated)stand();else settings()
 return
 }
 if(shot?.volley&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(k)){
  e.preventDefault();if(!e.repeat)shot.volley.shift(k==='KeyA'||k==='ArrowLeft'?-1:1);return
 }
 if(shot){if(k==='Space'||k==='KeyE'){e.preventDefault();if(!e.repeat)shoot()}return}
 if(paused){if(!e.repeat&&((k==='KeyM'&&modal==='map')||(k==='KeyJ'&&modal==='journal')||(k==='KeyC'&&modal==='photo')))close();return}
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault()
 if(e.repeat)return
 keys.add(k)
 if(k==='KeyM')openMap()
 if(k==='KeyE')interact()
 if(k==='KeyJ')journal()
 if(k==='KeyC')photo()
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',()=>{releaseMouse();clearInputs()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseMouse();clearInputs();last=performance.now()})
 function updateJoystick(e){
 const r=stick.getBoundingClientRect()
 let x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2
 const range=r.width*.345,d=Math.max(range,Math.hypot(x,y))
 controlX=x/d;controlY=-y/d
 stick.firstElementChild.style.transform='translate('+controlX*range+'px,'+(-controlY*range)+'px)'
 }
 stick.onpointerdown=e=>{
 if(joystick!==null||paused||shot)return
 joystick=e.pointerId;stick.setPointerCapture(e.pointerId);updateJoystick(e);dismissTip()
 }
 stick.onpointermove=e=>{if(joystick===e.pointerId)updateJoystick(e)}
 stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=e=>{if(joystick===e.pointerId)clearJoy()}
 const mouseLocked=()=>document.pointerLockElement===scene
 let lastUnlock=-Infinity,wasLocked=false,requesting=false
 function releaseMouse(){
   if(mouseLocked())document.exitPointerLock()
 }
 function lockFailed(){
   if(!requesting)return
   requesting=false
   if(!paused&&!shot&&!document.hidden)say('未能锁定鼠标，可拖动转头或稍后再点画面','mouse')
 }
 function lockMouse(){
   if(requesting||mouseLocked())return
   requesting=true
   try{scene.requestPointerLock()?.catch(lockFailed)}catch{lockFailed()}
 }
 document.addEventListener('pointerlockerror',lockFailed)
 document.addEventListener('pointerlockchange',()=>{
   requesting=false
   if(mouseLocked()){
     look=null
     if(paused||shot||document.hidden||!document.hasFocus()){releaseMouse();return}
     wasLocked=true
     dismissTip()
     say('移动鼠标转头 · Esc 释放鼠标','mouse',1700)
   }else if(wasLocked){
     wasLocked=false;lastUnlock=performance.now();clearInputs()
     if(!paused&&!shot&&!document.hidden&&document.hasFocus())say('单击画面重新锁定鼠标','mouse',1800)
   }
 })
 document.addEventListener('mousemove',e=>{
   if(!mouseLocked()||paused||shot||(!e.movementX&&!e.movementY))return
   // Constant angular speed per mouse count, independent of window size.
   const m=.0022*data.sens
   yaw+=e.movementX*m
   pitch=clamp(pitch-e.movementY*m,-1.26,1.36)
   viewMoved=true;lookTime=performance.now()
 })
 scene.addEventListener('mousedown',e=>{
   if(mouseLocked()&&e.button===0&&focused&&!riding&&!paused&&!shot)interact()
 })
 scene.oncontextmenu=e=>e.preventDefault()
 scene.onpointerdown=e=>{
 if(shot||paused||look||mouseLocked())return
 scene.setPointerCapture(e.pointerId)
 look={id:e.pointerId,x:e.clientX,y:e.clientY,start:performance.now(),dist:0}
 }
 scene.onpointermove=e=>{
 if(shot||paused||look?.id!==e.pointerId)return
 let dx=e.clientX-look.x,dy=e.clientY-look.y
 look.x=e.clientX;look.y=e.clientY;look.dist+=Math.hypot(dx,dy)
 let m=(e.pointerType==='mouse'?2.77/Math.max(650,innerWidth):3.45/Math.max(530,innerWidth))*data.sens
 yaw+=dx*m;pitch=clamp(pitch-dy*m,-1.26,1.36)
 if(look.dist>4){viewMoved=true;lookTime=performance.now();if(low)dismissTip()}
 }
 scene.onpointerup=e=>{
 if(look?.id!==e.pointerId)return
 const tap=look.dist<6&&performance.now()-look.start<460;look=null
 if(tap&&e.pointerType==='mouse'&&e.button===0&&scene.requestPointerLock&&!paused&&!shot){
   lockMouse();return
 }
 if(tap&&focused&&!riding)interact()
 }
 scene.onlostpointercapture=scene.onpointercancel=e=>{if(look?.id===e.pointerId)look=null}
 function walk(dt){
 const held=k=>keys.has(k)?1:0
 const ar=held('ArrowRight')-held('ArrowLeft'),ap=held('ArrowUp')-held('ArrowDown')
 if(ar||ap){viewMoved=true;yaw+=ar*dt*1.76*data.sens;pitch=clamp(pitch+ap*dt*1.16*data.sens,-1.26,1.36)}
 const forward=held('KeyW')-held('KeyS')+controlY,side=held('KeyD')-held('KeyA')+controlX
 if(inside){
   const f=clamp(forward,-1,1),s=clamp(side,-1,1),speed=(keys.has('ShiftLeft')||keys.has('ShiftRight')||running?4.25:2.54)*dt/Math.max(1,Math.hypot(f,s))
   inside.move((Math.sin(yaw)*f+Math.cos(yaw)*s)*speed,(-Math.cos(yaw)*f+Math.sin(yaw)*s)*speed)
   if(f||s)phase+=speed*3.11
   if(!mute)audio.frame(t,!!(f||s),false)
   return f||s||ar||ap
 }
 if(riding){
   pitch=clamp(pitch,-.72,.86)
   const stop=braking||keys.has('Space')
   const result=drive(p,yaw,velocity,dt,Math.abs(forward)>.06?clamp(forward,-1,1):0,Math.abs(side)>.105?clamp(side,-1,1):0,stop,blocked)
   velocity=result.v;yaw=result.yaw;walkDist+=result.traveled
   tilt+=(-result.turn*velocity*.0038-tilt)*Math.min(1,dt*8)
   poseBike()
   if(!mute)audio.frame(t,false,false)
   brake.classList.toggle('held',stop)
   return ar||ap||Math.abs(side)>.1||Math.abs(velocity)>.04
 }
 const mag=Math.hypot(forward,side)
 const moving=mag>.055
 const fast=keys.has('ShiftLeft')||keys.has('ShiftRight')||running
 if(moving){
 if(seated)stand()
 const step=dt*(fast?6.35:3.53)/Math.max(1,mag),count=Math.ceil(step*mag/.15)
 const dx=(Math.sin(yaw)*forward+Math.cos(yaw)*side)*step/count
 const dz=(-Math.cos(yaw)*forward+Math.sin(yaw)*side)*step/count
 const beforeX=p.x,beforeZ=p.z
 for(let i=0;i<count;i++){
 if(p.room?!roomBlocked(p.room,p.x+dx,p.z):!blocked(p.x+dx,p.z)&&(!parked||Math.hypot(p.x+dx-parked.x,p.z-parked.z)>.55))p.x+=dx
 if(p.room?!roomBlocked(p.room,p.x,p.z+dz):!blocked(p.x,p.z+dz)&&(!parked||Math.hypot(p.x-parked.x,p.z+dz-parked.z)>.55))p.z+=dz}
 const delta=Math.hypot(p.x-beforeX,p.z-beforeZ);walkDist+=delta;phase+=delta*(fast?3.11:4.27)
 if(walkDist>3.9||low)dismissTip()
 if(!viewMoved&&p.z<16)pitch+=(.021-pitch)*Math.min(1,dt*2.1)
 }
 if(!mute)audio.frame(t,moving,fast);return moving||ar||ap
 }
 function planStep(){
  if(!manual){trail=[];routeTarget=null;guidePoint=null;return}
  if(race){routeTarget=manual;trail=race.path.slice(race.index);guidePoint=manual;return}
  if(routeTarget!==manual||t>=nextPlan&&dist(p,pastPoint)>2.75){
    routeTarget=manual;pastPoint={...p};nextPlan=t+.57
    trail=route(p,manual)
  }
  if(trail.length){
    let w=0
    for(let i=0;i<trail.length;i++){
     const d=dist(p,trail[i])
     if(d>15&&i>0)break
     if(i&&d<12&&clearLine(p,trail[i]))w=i
    }
    if(w)trail=trail.slice(w)
    if(trail.length>1&&dist(p,trail[0])<1.18)trail.shift()
  }
  guidePoint=trail[0]||manual
 }
 function syncHud(){
 if(inside)return indoorHud()
 if(p.room){
   const room=p.room
   focused={id:'down'+room.num,label:'回到一楼'}
   if(act.dataset.focus!==focused.id){
     act.innerHTML='<kbd>E</kbd>'+icon('pin')+focused.label
     act.dataset.focus=focused.id;$('#place').textContent=room.name
   }
   act.hidden=false;bikeLink.hidden=true;pin.hidden=true;$('#guide').hidden=true
   if(t-lastRadar>.085||lastRadar<0){
     world.guide(p,null);map.draw(p,yaw,data.done,null,[]);lastRadar=t;clock()
   }
   return
 }
 const distSort=(a,b)=>dist(a,p)-dist(b,p)
 const near=[...places,...benches,signboard].filter(s=>s.id==='library'?insideLibrary(p):((!s.counter||inHall(p))&&dist(s,p)<s.r&&(s.id!=='hall'||p.z< -189.8)&&(s.id!=='hub'||p.x> -20.8))||(s.id==='gate'&&Math.abs(p.x)<4.7&&Math.abs(p.z-2.1)<4.9)).sort(distSort)
 focused=race||riding?null:near.includes(manual)?manual:near[0]||null
 if(!riding&&!race&&!seated&&parked&&dist(parked,p)<parked.r){
   const aligned=((parked.x-p.x)*Math.sin(yaw)-(parked.z-p.z)*Math.cos(yaw))>.6*dist(parked,p)
   if(!focused||focused.dock||aligned)focused=parked
 }
 bikeLink.hidden=!!(race||riding||seated||shot||focused?.dock||focused?.id==='resumeBike'||dist(p,nearestDock())>45)
 if(!riding&&!race&&!focused&&!seated){
 const i=actors.findIndex(a=>{
 const pos=a.g.position,d=dist(pos,p)
 return d<2.59&&((pos.x-p.x)*Math.sin(yaw)-(pos.z-p.z)*Math.cos(yaw))>d*.63
 })
 if(i!==-1)focused={id:'npc',label:'和同学聊聊',ico:'talk',i}
 }
 if(!seated&&focused&&(locked<t||focused.id!=='robot')){
 const field='<kbd>E</kbd>'+icon(focused.ico)+focused.label
 if(act.dataset.focus!==focused.id){act.innerHTML=field;act.dataset.focus=focused.id}
 act.hidden=false
 }else if(seated){
 const action=seated.study?'阅读或起身':seated.balcony?'回到楼下':'起身'
 if(act.dataset.focus!==action){act.innerHTML='<kbd>E</kbd>'+action;act.dataset.focus=action}act.hidden=false
 }else act.hidden=true
 if(!act.hidden&&low)dismissTip()
 if(!shownTip||!act.hidden)$('#tips').style.opacity=0
 else $('#tips').style.opacity=1
 const area=territory(p)
 if($('#place').textContent!==area)$('#place').textContent=area
 const neighbors=places.filter(s=>{
 if(riding)return false
 if(s.dock)return dist(p,s)<18&&Math.cos(Math.atan2(s.x-p.x,p.z-s.z)-yaw)>.46
 const d=dist(s,p),a=Math.atan2(s.x-p.x,p.z-s.z)
 if(Math.cos(a-yaw)<.45||d>(s.id==='gate'?46:18))return false
 if(p.z>1&&Math.abs(p.x)<18&&s.id!=='gate')return false
 if(s.counter&&(!inHall(p)||d>6))return false
 if(s.id==='library'&&(!insideLibrary(p)&&p.z< -202))return false
 if(s.id==='hall'&&(p.z< -222||p.z> -189.8))return false
 if((s.id==='street'||stalls.some(row=>row[0]===s.id))&&d>7.3)return false
 if(s.id!=='gate'&&d>6&&!clearLine(p,{x:s.spawn[0],z:s.spawn[1]}))return false
 return true
 }).sort((a,b)=>Number(!!data.done[a.id])-Number(!!data.done[b.id])||distSort(a,b))
 target=manual||neighbors[0]||null
 if(t-lastRadar>.085||lastRadar<0||routeTarget!==manual){planStep();world.guide(p,manual&&!seated&&(!focused||focused.id!==manual.id)?trail:null);map.draw(p,yaw,data.done,target,trail);lastRadar=t;clock()}
 const guide=$('#guide')
 guide.hidden=true;pin.hidden=true
 if(!target||seated||(locked>t&&target.id==='robot')||focused?.id===target.id||(!manual&&focused&&focused.id!=='npc'))return
 const aiming=manual&&guidePoint?guidePoint:target
 const d=dist(target,p)
 let pos=point.set(aiming.x,manual?1.36:target.h+.24,aiming.z)

 const ahead=(pos.x-p.x)*Math.sin(yaw)-(pos.z-p.z)*Math.cos(yaw)
 pos.project(camera)
 let x=(pos.x+1)*.5*innerWidth,y=(1-pos.y)*.5*innerHeight
 if(ahead>.1&&x>65&&x<innerWidth-65&&y>125&&y<innerHeight-60&&(manual||d<42)){
 const title=manual&&!race&&d>8?'前往'+target.name:target.id==='gate'?'东门打卡':target.name
 if(pin.dataset.id!==target.id){
 pin.dataset.id=target.id;pin.querySelector('i').innerHTML=icon(target.ico)
 }
 const text=title+'<small>'+Math.round(d)+' m</small>'
 if(pin.firstElementChild.innerHTML!==text)pin.firstElementChild.innerHTML=text
 pin.hidden=false;pin.classList.toggle('done',!!data.done[target.id])
 pin.style.left=x+'px';pin.style.top=y+'px'
 }else if(manual){
 const a=Math.atan2(aiming.x-p.x,p.z-aiming.z)-yaw
 const dir=Math.cos(a)<-.87?'后方':Math.abs(Math.sin(a))<.23?'前方':Math.sin(a)>0?'右侧':'左侧'
 guide.hidden=false;guide.textContent=dir+' · '+target.name+'　'+Math.ceil(d)+' m'
 }
 }
 function frame(now){
 requestAnimationFrame(frame)
 if(document.hidden||paused){last=now;return}
 const elapsed=(now-last)*.001
 const dt=clamp(elapsed,.001,.26);last=now;t+=dt
 let moving=!!look||!!shot||performance.now()-lookTime<370
 if(!shot)moving=!!walk(Math.min(elapsed,.5))||moving
 else if(shot.volley)shot.volley.update(dt)
 else flight()
 quality(moving,elapsed)
 const bob=data.bob&&!shot&&!seated&&!riding?Math.sin(phase)*.028:0
 const zoom=seated?.balcony?Math.min(1.95,Math.max(1,camera.aspect*Math.tan(camera.fov*PI/360)/.532)):1
 if(camera.zoom!==zoom){camera.zoom=zoom;camera.updateProjectionMatrix()}
 camera.position.set(p.x,(p.room?.y||0)+(riding?1.486:seated?.balcony?5.33:seated?.study?1.296:seated?1.16:1.67)+bob,p.z)
 if(inside){
  const a=inside.state
  camera.position.set(a.x,a.y-a.f*inside.H+1.61+bob,a.z)
  inside.update(evening)
 }
 if(shot?.volley){
  camera.position.set(-152.6,4.52,-186)
  pitch=innerHeight<550?-.401:innerHeight<800?-.34:-.275
 }
 camera.rotation.set(pitch,-yaw,0,'YXZ')
 camera.updateMatrixWorld()
 if(race)tickRace()
 if(!shot)syncHud()
 draw(t)
 }
 addEventListener('resize',()=>{
 lastRadar=-1
 if(modal==='map'){
 const selected=places[$('.tilebtn.active')?.dataset.s]
 openMap(selected)
 }
 if(paused)draw(t)
 })
 // Optional starting views for shared links. Reset navigation when changing views.
 function startView(){
   if(shot||race||paused)return
   if(location.hash==='#dorm8')return enterBuilding('dorm7',1,1)
   if(location.hash==='#stairs8')return enterBuilding('dorm7')
   if(location.hash==='#lecture1')return enterBuilding('class',1,1)
   if(location.hash==='#volley'){if(teleport(find('volley').spawn))volleyball();return}
   if(location.hash==='#shangya')return balcony()
   if(location.hash==='#class5'||location.hash==='#class6')return upstairs(location.hash==='#class5'?'hall':'hub')
   const dest={between:find('between').spawn,road8:find('road8').spawn,...views,...libraryViews,below8:downstairs,bikeEast:stations[0].spawn,bikeWest:stations[1].spawn,bikeNorth:stations[2].spawn,east:eastView(camera),insideEast:[0,-15,PI,.44],west:find('west').spawn,meal:doorViews.dorm8,from8:[-215.53,-151.51,.86,.116],from3:[-199,-162.32,-.898,.11],mixue:find('mixue').spawn,burger90:find('burger90').spawn,parking:doorViews.parking,third:doorViews.dorm3,street:streetViews.gate,clinic:streetViews.clinic,dining:find('meal').spawn}[location.hash.slice(1)]
   if(Array.isArray(dest)&&teleport(dest)){manual=null;routeTarget=null;dismissTip()}
 }
 startView();addEventListener('hashchange',startView)
 requestAnimationFrame(now=>{
 last=now;frame(now);status.hidden=true
 })
}
main().catch(e=>{
 status.innerHTML='<b>暂时无法加载校园</b><span>请使用支持 WebGL 2 的浏览器。</span><button class="sub" style="width:165px" onclick="location.reload()">重新加载</button>'
 console.error(e)
})
