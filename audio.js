export function soundEngine(){
 let audio,out,buffer,next=0,step=0
 function note(f,d,g,offset=0,f2=f,type='sine'){
  if(!audio)return
  const t=audio.currentTime+offset,o=audio.createOscillator(),v=audio.createGain()
  o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d*.84);o.type=type
  v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+.009);v.gain.exponentialRampToValueAtTime(.0001,t+d)
  o.connect(v).connect(out);o.start(t);o.stop(t+d+.01)
 }
 function noise(freq,g,d){
  if(!audio)return
  let s=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain(),t=audio.currentTime
  s.buffer=buffer;f.type='lowpass';f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(freq*.22,t+d)
  v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(g,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+d)
  s.connect(f).connect(v).connect(out);s.start(t,Math.random());s.stop(t+d)
 }
 function toggle(on){
 try{
 if(on&&!audio){
 audio=new (window.AudioContext||window.webkitAudioContext)()
 out=audio.createGain();out.connect(audio.destination)
 buffer=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate);let d=buffer.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=(Math.random()-.5)*2
 let f=audio.createBiquadFilter(),s=audio.createBufferSource(),g=audio.createGain()
 s.buffer=buffer;s.loop=true;f.type='lowpass';f.frequency.value=480;g.gain.value=.069
 s.connect(f).connect(g).connect(out);s.start()
 }
 if(!audio)return false
 if(on){audio.resume();out.gain.value=.64;note(784,.19,.08)}else{out.gain.value=0;audio.suspend()}
 return on
 }catch{return false}
 }
 return {toggle,frame(t,moving,speed){
 if(!audio||audio.state!='running')return
 if(t>next){
 next=t+4.13+Math.random()*6
 let high=2300+Math.random()*800
 for(let i=0;i<3;i++)note(high,.144,.027,i*.152,high+(i==2?-540:870))
 }
 if(moving&&t>step){step=t+(speed?.267:.393);noise(1080,.3,.16);note(132,.12,.086,0,68)}
 },pass(){note(587,.22,.18);note(880,.42,.14,.093)},click(){note(722,.11,.09)},ball(){noise(550,.64,.17);note(163,.22,.23,0,60)},photo(){noise(3300,.34,.097);note(690,.06,.122,.045)}}
}
