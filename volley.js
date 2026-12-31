// Six touches: alternate a precision serve with an incoming ball.
export function drill({model,ui,save,best=0,sound,portrait}){
 let phase,round=0,score=0,side=0,target=0,time=0,pos=0,landing=0,success=false,from=0
 const {ring,pads,place,ball}=model
 const {title,message,button,needle,zone,left,right}=ui
 const width=portrait?1.58:2.35
 const lane=()=>['左','中','右'][side+1]
 const direction=()=>['左','中','右'][target+1]
 function status(){
   title.textContent='排球  '+(round+1)+' / 6　得分 '+score+'　最佳 '+best
   left.classList.toggle('atEdge',side===-1);right.classList.toggle('atEdge',side===1)
 }
 function prepare(){
  time=pos=0;side=0;target=[0,-1,1,0,-1,1][round]
  phase=round%2?'ready':'serve';button.disabled=false
  button.textContent=phase==='serve'?'发球':'准备接球'
  ring.visible=true;pads.visible=phase==='ready'
  zone.style.left=phase==='serve'?'36%':'78%';zone.style.width=phase==='serve'?'28%':'22%'
  needle.style.left='0%';status();hint()
 }
 function hint(){
  const dest=direction()+'区'
  message.textContent=phase==='serve'?'瞄准'+dest+' · 金色区域发球　当前 '+lane():phase==='ready'?'下一球落在'+dest+'，移动到金圈再垫球':dest+'来球 · 金色区域垫球　当前 '+lane()
 }
 function shift(s){
  if(!['serve','ready','receive'].includes(phase))return
  side=Math.max(-1,Math.min(1,side+s));status();hint()
 }
 function fire(){
  if(phase==='over'){score=round=0;prepare();return}
  if(phase==='ready'){phase='receive';time=0;button.textContent='垫球';hint();return}
  if(phase!=='serve'&&phase!=='receive')return
  const serve=phase==='serve'
  const timely=serve?Math.abs(pos-.5)<=.14:pos>=.78&&pos<=1
  success=timely&&side===target
  if(!serve&&!success){
   phase='miss';button.disabled=true;message.textContent=side!==target?'没对准落点':'垫早了';return
  }
  if(success)score++
  const miss=Math.sign(pos-.5)*(1.23+Math.abs(pos-.5)*1.35)
  landing=serve?-side*width+(timely?(pos-.5)*5:side===target?miss:0):0
  from=serve?0:-target*width
  phase=serve?'out':'contact';if(serve)time=0;button.disabled=true
  message.textContent=success?(serve?'好球！落点命中 +1':'接住了！+1'):side!==target?'方向偏了':pos<.5?'发早了':'发晚了'
  status();sound()
 }
 function next(){
  if(round<5){round++;prepare();return}
  phase='over';best=Math.max(score,best);save(best)
  title.textContent='挑战完成　'+score+' / 6　最佳 '+best
  message.textContent='发球和接球共得 '+score+' 分 · 最佳 '+best+' 分'
  button.disabled=false;button.textContent='再来一局';ring.visible=pads.visible=false
 }
 function update(dt){
  time+=dt
  if(phase==='over')return
  const receive=round%2===1
  ring.position.set(-165+(receive?4.42:-4.56),.093,-186-target*width)
  pads.position.set(-160.25,.84+(phase==='return'?.27*Math.max(0,1-time*2):0),-186-side*width)
  if(phase==='serve'){
    pos=.5-.5*Math.cos(time*2.23)
    place(5.9,1.52+.043*Math.sin(4*time),-side*width*.28)
  }else if(phase==='ready')place(-5,1.93,0)
  else if(phase==='receive'||phase==='miss'||phase==='contact'){
    const r=phase==='contact'?Math.min(time/1.62,1):time/1.62
    pos=Math.min(1,r)
    place(-5+9.42*r,Math.max(.25,1.93-.72*r+8.1*r*(1-r)),-target*width*r)
    if(r>=1&&phase==='contact'){phase='return';time=0}
    if(r>1&&phase==='receive'){phase='miss';message.textContent='慢了一点，等球进入金色区域就垫球';button.disabled=true}
    if(r>1.59)next()
  }else{
    const r=Math.min(1,time/1.53),serve=phase==='out'
    const h=serve?1.52:1.21
    place((serve?5.9:4.42)*(1-r)-4.56*r,h*(1-r)+.25*r+9.62*r*(1-r),from*(1-r)+landing*r)
    if(time>(serve?2.32:2.12))next()
  }
  ball.rotation.z+=dt*4.72;needle.style.left=(pos*100)+'%'
 }
 prepare();update(0)
 return {fire,shift,update,get phase(){return phase},get score(){return score}}
}
