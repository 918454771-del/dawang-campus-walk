import * as T from './three.js'
import {createWorld} from './campus.js?v=16.1'
export function init(){
const low=matchMedia('(pointer:coarse)').matches||innerWidth<790||innerHeight<550&&innerWidth<960
const renderer=new T.WebGLRenderer({canvas:document.querySelector('#scene'),antialias:true,powerPreference:'high-performance',alpha:false})
const camera=new T.PerspectiveCamera(60,1,.045,360);camera.rotation.order='YXZ'
let full=1, movingUntil=0, score=0, fastMode=false
const quality=(moving,elapsed,force=false)=>{
 const now=performance.now()
 if(elapsed>.05)score=Math.min(12,score+1)
 else if(elapsed<.025)score=Math.max(0,score-.1)
 if(moving)movingUntil=now+440
 const next=force?false:now<movingUntil&&(fastMode||score>=3)
 if(next!==fastMode){
 fastMode=next
 renderer.setPixelRatio(next?Math.min(full*.74,Math.sqrt(420000/(innerWidth*innerHeight))):full)
 }
}
const resize=()=>{
 const w=innerWidth,h=innerHeight
 full=Math.min(devicePixelRatio,low?1.5:1.65,Math.sqrt((low?1350000:2220000)/(w*h)));renderer.setPixelRatio(full);fastMode=false
 renderer.setSize(w,h,false)
 camera.aspect=w/h;camera.fov=camera.aspect<1?Math.min(95,60+(1-camera.aspect)*57):camera.aspect>1.95?54:60
 camera.updateProjectionMatrix()
}
resize();window.addEventListener('resize',resize)
const scene=new T.Scene()
const world=createWorld(scene,renderer,low)
function draw(t){
 if(world.interior){renderer.render(world.interior,camera);return}
 world.animate(t,camera)
 renderer.render(scene,camera)
}
camera.position.set(0,1.66,25.7);camera.rotation.x=.156
return {world,camera,renderer,draw,low,quality}
}
