import * as T from './three.js'
import {tex,font} from './materials.js'
const P=Math.PI,cream=0xfff7e9,white=0xf6f6ef,oak=0xc59971,pale=0xe1c39a,ink=0x36464b,teal=0x136b66,
  brick=0x92432c,iron=0x727d7c,blue=0xb8dbe3
const both=[-1,1],clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const halls=['class','robot','t3','t4','hall','hub']
export function building(id){
 const dorm=id==='home'?9:/^dorm\d$/.test(id)?1+Number(id.slice(4)):0
 const num=dorm||halls.indexOf(id)+1
 if(!num)return null
 return {id,num,dorm:!!dorm,title:(dorm?'学生公寓':'教学楼')+num+'栋',levels:dorm?[6,6,6,5,5,7,7,14,14][num-1]:5}
}
// Stair height is independent of the raised seating platforms in lecture rooms.
export function walkPlan(spec){
 const {dorm,levels}=spec,H=dorm?3.6:4.8,W=dorm?5.2:11.2,D=dorm?12.02:13.8
 const run=4.2,end=6.3,door=dorm?W/2:1.28
 const state={x:-3,z:2.5,h:0,y:0,f:0,room:0,stair:false}
 function step(x,z){
  const a=state
  if(x< -3.69||x>2*W-.31||z>3.08)return false
  const floor=Math.round(a.h/H)
  let h=floor*H,platform=0,room=0
  if(z<.28){
   if(x<0){
    if(x>-.31||z< -end+.28)return false
    if(z> -run+.22&&Math.abs(x+2)<.21)return false
    let lift=z<=-run?.5:clamp(-z/run,0,1)*.5
    if(x> -2)lift=1-lift
    const base=Math.round(a.h/H-lift)
    if(z<0&&(base<0||base>=levels-1))return false
    h=(base+lift)*H
   }else{
    if(!floor||x<.32||Math.abs(x-W)<.31||z< -D+.32)return false
    const u=x%W
    if(z>-.32&&Math.abs(u-door)>.56)return false
    if(z<-.28)room=1+Math.floor(x/W)
    if(dorm){
     if(z< -1.05&&z> -9.85&&Math.abs(u-W/2)>1.05)return false
     if(Math.abs(z+D-2.04)<.34&&Math.abs(u-W/2)>.47)return false
     if(z< -D+1.84&&u>W-2.08)return false
    }else{
     const lane=Math.abs(u-W/2)
     if(z< -11.15&&z> -12.87&&lane<1.65)return false
     if(z< -1.27&&z> -10.49&&lane>.66&&lane<3.98&&Math.abs(((-z-1.28)%1.52)-.76)<.708)return false
     platform=tier(z)
    }
   }
  }
  if(Math.abs(h-a.h)>.32)return false
  Object.assign(a,{x,z,h,y:h+platform,f:Math.round(h/H),room,stair:x<0&&z<0})
  return true
 }
 function tier(z){return dorm?0:.155*clamp(Math.ceil((z+10.45)/1.52),0,6)*clamp((-z-.36)/.97,0,1)}
 function move(dx,dz){
   const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.065))
   for(let j=0;j<n;j++){step(state.x+dx/n,state.z);step(state.x,state.z+dz/n)}
 }
 function go(f,room=0){
  if(!Number.isInteger(f)||f<0||f>=levels)return
  state.h=f*H
  step(room&&f?door+(room-1)*W:-3,room&&f?-1.25:2.45)
 }
 return {H,W,D,door,run,end,state,move,go,tier}
}
export function makeInterior(spec){
 const {dorm,levels,title,num}=spec
 const plan=walkPlan(spec),{W,H,D,door,run,end,state:a}=plan
 const scene=new T.Scene(),sky=new T.Color(0xcce6f1)
 scene.background=sky;scene.fog=new T.Fog(0xd4e9ed,23,64)
 const hemi=new T.HemisphereLight(0xfffcf4,0xf9e3cd,1.78),sun=new T.DirectionalLight(0xfff6e3,1.46)
 sun.position.set(5,9,-5)
 scene.add(hemi,sun)
 const lamp=new T.PointLight(0xfff8e9,8,8)
 scene.add(lamp)
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,8)
 const matte=new T.MeshLambertMaterial(),lit=new T.MeshBasicMaterial()
 const tmp=new T.Object3D(),color=new T.Color(),textures=new Map()
 let parent,batch
 function begin(){parent=new T.Group();batch=new Map()}
 function finish(){
  for(const [mat,parts] of batch){
   const mesh=new T.InstancedMesh(mat===sphere?sphere:cube,mat===sphere?matte:mat,parts.length)
   parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.setHex(c))})
   parent.add(mesh)
  }
  return parent
 }
 function b(x,y,z,w,h,d,c,rz=0,rx=0,mat=matte){
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,0,rz);tmp.updateMatrix()
  if(!batch.has(mat))batch.set(mat,[])
  batch.get(mat).push([tmp.matrix.clone(),c])
 }
 function sign(x,y,z,w,h,str,rot=0,bg='#175e5f',fg='#fffae8'){
  const key=str+bg+fg
  if(!textures.has(key)){
   const map=tex(512,Math.max(52,Math.round(512*h/w)),(c,W,H)=>{
    c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.font='bold '+H*.62+'px '+font
    c.textAlign='center';c.textBaseline='middle';c.fillText(str,W/2,H*.48,W*.93)
   })
   textures.set(key,new T.MeshBasicMaterial({map}))
  }
  const panel=new T.Mesh(new T.PlaneGeometry(w,h),textures.get(key))
  panel.position.set(x,y,z);panel.rotation.y=rot;parent.add(panel)
  return panel
 }
 function tile(x,z,w,d,c){
  b(x,-.085,z,w,.17,d,c)
  for(let i=.8;i<w;i+=.8)b(x-w/2+i,.002,z,.008,.004,d,0xb8ac97)
  for(let i=.8;i<d;i+=.8)b(x,.002,z-d/2+i,w,.004,.008,0xb8ac97)
 }
 function light(x,z,y=H-.24){
  b(x,y,z,1.37,.072,.29,iron)
  for(const k of both)b(x,y-.051,z+k*.071,1.28,.048,.05,0xf7ffff,0,0,lit)
 }
 function plant(x,z){
  b(x,.24,z,.45,.47,.45,0xc3794e)
  b(x,.465,z,.5,.065,.5,0xe6ae82)
  for(let j=0;j<6;j++)b(x+.19*Math.cos(j),.76+j*.048,z+.21*Math.sin(j),.112,.41,.12,[0x528350,0x346d59,0x87a452][j%3],-.84*Math.cos(j),.85*Math.sin(j),sphere)
 }
 function ac(x,z,y){
  b(x,y,z,1.44,.45,.34,white)
  b(x,y-.135,z+.172,1.26,.091,.03,iron)
  b(x+.57,y+.054,z+.176,.16,.068,.016,teal)
  b(x+.91,y,z,.43,.073,.078,cream)
 }
 function sleeping(X){
  const C=X+W/2
  tile(C,-D/2,W,D,0xd6b38e)
  for(const s of both){
   const side=C+s*W/2
   b(side,H/2,-D/2,.13,H,D,cream)
   b(side,.092,-D/2,.17,.185,D,0x78594a)
   for(let i=0;i<3;i++){
    const Z=-2.47-2.72*i,bedNo=1+i+(s>0?3:0)
    const q=(u,y,v,w,h,d,c,rot=0)=>b(side-s*u,y,Z+v,w,h,d,c,rot*s)
    // Powder-coated steel loft, guard panels and mosquito-net frame.
    q(.597,.012,0,1.06,.011,2.17,0x987658)
    q(.605,1.91,0,1.09,.09,2.13,white)
    q(.58,2.013,0,1,.12,2.04,[0x56738d,0x90a5ac,0xb6a29a,0x466785,0xa17762,0x608b83][bedNo-1])
    q(.55,2.115,-.73,.73,.146,.38,cream)
    for(const k of both){
     for(const u of [.126,1.107]){
      q(u,1.21,1.046*k,.053,2.42,.055,white)
      q(u,2.75,1.046*k,.024,.79,.025,white)
     }
     q(.614,3.127,1.046*k,1,.023,.026,white)
     q(.611,2.23,k*1.037,1,.27,.044,pale)
     q(.611,2.42,k*1.037,1,.05,.05,white)
    }
    q(1.11,3.127,0,.025,.026,2.12,white)
    q(1.104,2.204,0,.044,.36,2.02,pale)
    for(let j=0;j<3;j++)q(1.112,1.885+j*.055,0,.057,.032,2.12,white)
    q(1.106,2.443,0,.052,.047,2.11,white);q(1.125,2.23,0,.049,.409,.043,white)
    sign(side-s*1.14,2.22,Z+.75,.23,.19,String(bedNo),-s*P/2,'#ffcc42','#862d17')
    // Cabinet, writing desk with return, laptop, chair and cubbies.
    q(.47,.95,-.747,.81,1.84,.54,cream)
    for(const [y,ht] of [[.703,1.24],[1.625,.483]]){
      q(.89,y,-.747,.047,ht,.495,oak)
      q(.92,y,-.546,.027,.143,.037,0xe89536)
    }
    q(.38,.78,.255,.675,.065,1.474,pale)
    q(.57,.78,.878,1.008,.07,.319,pale)
    q(.57,.405,1.003,1.008,.78,.058,cream)
    q(.26,1.489,.255,.39,.045,1.448,pale)
    q(.25,1.684,.264,.39,.37,.04,cream)
    for(let j=0;j<5;j++)q(.26,1.632,.43+.085*j,.26,.24,.076,[teal,brick,iron,white,oak][j])
    q(.413,.833,.116,.31,.042,.482,ink)
    q(.28,.983,.116,.038,.305,.477,ink)
    q(.303,.995,.116,.013,.26,.425,i?0x487689:0x172939)
    q(.62,.829,.116,.129,.025,.386,white)
    q(.41,.917,.59,.096,.212,.09,0x3e7878)
    for(const k of both)for(const j of both)q(.918+k*.185,.252,.168+j*.19,.026,.48,.027,white)
    q(.919,.488,.169,.448,.062,.459,0xdcb990)
    q(1.112,.722,.169,.04,.444,.404,white)
    q(1.14,.807,.169,.035,.155,.392,pale)
    for(let j=0;j<5;j++){
     const u=.991-j*.177,y=.32*(j+1)
     q(u,y/2,-1.366,.19,y,.527,cream)
     q(u,y,-1.366,.219,.035,.53,oak)
     q(u+.1,y-.149,-1.366,.02,.221,.44,pale)
     q(u+.116,y-.149,-1.366,.022,.031,.139,0xe08a42)
    }
   }
  }
  for(const z of [-2.47,-5.19,-7.91])light(C,z)
  const Z=2.04-D
  for(const s of both){
   const u=C+s*1.64
   b(u,1.5,Z,1.97,3,.104,cream)
   b(C+s*.689,1.29,Z,.092,2.58,.17,0x432e25)
   b(C+s*1.176,1.61,Z,.87,1.994,.132,0x483a34)
   b(C+s*1.176,1.61,Z,.758,1.867,.14,0xd8e5df)
   b(C+s*1.176,2.094,Z,.84,.056,.16,ink)
  }
  b(C,3.029,Z,W,1.048,.19,cream);b(C,2.555,Z,1.43,.085,.18,ink)
  b(C-.653,1.19,Z-.634,.068,2.38,1.24,0x98462a)
  b(C-.59,1.021,Z-1.13,.082,.07,.15,0xf6cc72)
  ac(C+.45,Z+.18,3.042)
  b(C,.51,-D,W,1.024,.159,cream);b(C,1.045,-D,W,.079,.23,ink)
  b(C+1.82,.425,Z-1.29,.71,.83,.68,white)
  b(C+1.82,.876,Z-1.29,.57,.069,.48,blue)
  b(C+1,.245,Z-.97,.41,.08,.4,0xdf433e)
  for(const s of both)for(const j of both)b(C+1+s*.16,.12,Z-.97+.16*j,.051,.24,.053,0xc43632)
  b(C,2.55,Z-1.24,W,.036,.036,iron)
 }
 function lecture(X){
  const C=X+W/2
  tile(C,-D/2,W,D,0xe8dec9)
  for(const s of both){
   const u=C+s*W/2
   b(u,H/2,-D/2,.14,H,D,cream)
   for(let i=0;i<5;i++){
    const z=-1.64-i*2.59
    b(u-s*.1,2.61,z,.09,2.877,2.34,ink)
    b(u-s*.15,2.61,z,.05,2.776,2.21,0xc6e1e7,0,0,lit)
    b(u-s*.194,2.61,z,.047,2.77,.046,iron)
    b(u-s*.195,3.22,z,.047,.055,2.31,iron)
    for(let j=0;j<8;j++)b(u-s*(.265+.046*(j%2)),2.65,z-1.145+j*.119,.084,3.21,.132,j%2?0xdf922f:0xf7b949)
    b(u-s*.216,4.29,z,.08,.06,2.61,iron)
   }
   // Each row sits on a separate step. Leave a central and two side aisles.
   for(let i=0;i<6;i++){
    const z=-9.69+1.52*i,y=(i+1)*.155
    if(s===1){
     b(C,y/2,z,W,y,1.52,0xdac9ad)
     b(C,y-.031,z+.754,W,.059,.023,0xb9a686)
    }
    const u=C+s*2.32
    b(u,y+.773,z-.339,2.93,.065,.432,oak)
    b(u,y+.558,z-.531,2.88,.37,.057,0x9b6248)
    b(u,y+.454,z+.242,2.88,.071,.394,0xb17d5f)
    b(u,y+.806,z+.394,2.897,.35,.065,0xb57859,0,-.082)
    b(u,y+1,z+.41,2.94,.051,.06,0xd8d9cc)
    for(const k of [-1.425,-.474,.474,1.425]){
     b(u+k,y+.393,z-.357,.049,.741,.079,iron)
     b(u+k,y+.505,z+.405,.049,1.003,.06,0xc7c8bd)
     b(u+k,y+.058,z,.056,.063,.909,iron)
    }
    if(!(i%2))light(u,z)
    if(i%3===0)b(u+s*.39,y+.919,z-.301,.082,.232,.082,0x619f9c)
   }
   const x=C+4.55*s
   b(x,1.036,-13.16,.742,2.04,.488,white)
   for(let j=0;j<10;j++)b(x,1.434+j*.054,-12.903,.61,.03,.035,iron)
   b(x,1.14,-12.899,.24,.13,.035,ink)
  }
  b(C,.447,-.845,W,.05,Math.hypot(.93,.97),0xdac9ad,0,Math.atan(.93/.97))
  b(C,H/2,-D,W,H,.16,cream)
  b(C,2.225,-D+.13,7.94,2.468,.144,0x47524b)
  b(C,2.221,-D+.212,7.73,2.28,.052,0x215247)
  b(C,1,-D+.28,7.85,.081,.23,iron)
  sign(C,2.628,-D+.25,4.06,.632,'机械设计基础',0,'#205044')
  sign(C,1.765,-D+.25,5.7,.423,'齿轮传动     i = n₁ / n₂ = z₂ / z₁',0,'#205044')
  b(C,.534,-12,2.39,1.07,.83,0xd6caae)
  b(C,.54,-11.57,1.922,.617,.039,0xe89f49)
  b(C,1.1,-12,2.52,.128,.96,0x865c3e)
  b(C-.68,1.36,-12,.583,.414,.087,ink)
  b(C,4.16,-6.9,.57,.22,.39,white)
  b(C,4.48,-6.9,.059,.67,.067,iron)
  for(const s of both)b(C+s*4,H-.42,-6.91,.07,.07,D,0xae3429)
 }
 // Build one furnished level and recycle the stair flights above and below it.
 begin()
 tile(W-2,1.69,W*2+4,3.38,0xddd8c9)
 b(W-2,H-.092,1.69,W*2+4,.18,3.38,cream)
 for(const x of [-4,2*W])b(x,H/2,1.64,.146,H,3.44,cream)
 for(let i=-3;i<2*W;i+=3.27){
  b(i,H/2,3.36,.256,H,.29,cream)
  b(i,H-.34,2.798,.085,.079,.694,iron)
  if(i>0)light(i-1.356,1.715)
 }
 b(W-2,.514,3.36,W*2+4,1.026,.185,0xf3dfca)
 b(W-2,1.064,3.36,W*2+4,.078,.246,0x555754)
 b(W-2,H-.483,2.64,W*2+4,.109,.12,brick)
 b(-4,H/2,-end/2,.13,H,end,cream)
 b(0,H/2,-end/2,.13,H,end,cream)
 b(-2,H/2,-end,4,H,.155,cream)
 b(-2,H*.59,-end+.084,3.01,1.54,.04,ink)
 b(-2,H*.59,-end+.112,2.89,1.416,.024,blue,0,0,lit)
 b(-2,H*.59,-end+.134,.066,1.45,.043,ink)
 light(-2,-4.97,H+.67)
 b(-2,H-.428,.055,4,.48,.19,teal)
 sign(-3,H-.42,.162,1.55,.335,'↑ 上楼')
 sign(-1,H-.42,.162,1.55,.335,'↓ 下楼')
 sign(-2,1.846,3.22,2.827,.557,title+'   ·   楼梯间',P)
 b(-2,H/2,-.02,.198,H,.247,cream)
 b(-2,1.7,.082,.784,.772,.088,cream)
 const shell=finish(),upShell=shell.clone(),downShell=shell.clone()
 upShell.position.y=H;downShell.position.y=-H
 scene.add(shell,upShell,downShell)
 begin()
 b(-2,H/2-.093,-(run+end)/2,4,.186,end-run,0xdacdbd)
 const count=dorm?11:14
 for(const k of both){
  const x=-2+k
  for(let i=0;i<count;i++){
   const z=-run*(i+.5)/count,y=(k<0?i+1:2*count-i)*H/(2*count)
   b(x,y-.146,z,1.98,.29,run/count,0xd7cbba)
   b(x,y+.002,z-k*.435*run/count,1.934,.013,.03,0x83796a)
   if(i%2===0)b(x-k*.91,y+.435,z,.042,.901,.046,iron)
  }
  b(x-k*.91,(k<0?.25:.75)*H+.958,-run/2,.086,.089,Math.hypot(run,H/2),0x77442b,0,-k*Math.atan2(H/2,run))
 }
 sign(-3,H/2+1.46,-end+.19,1.72,.415,'上楼  →')
 sign(-1,H/2+1.46,-end+.19,1.72,.415,'←  下楼')
 const stair=finish(),lower=stair.clone()
 lower.position.y=-H;scene.add(stair,lower)
 begin()
 b(-2,-.09,-end/2,4,.18,end,0xdacdbd)
 b(-1,1.23,-.082,2,2.46,.15,0xebdfc9)
 sign(-1,1.53,.006,1.37,.47,'1F  大堂')
 b(W,H/2,0,2*W,H,.166,0xe7dfcd)
 sign(W*.45,1.843,.09,Math.min(W*.78,5),.714,dorm?'楼上宿舍    ←':'楼上阶梯教室    ←')
 plant(.622,.626);plant(2*W-.59,.56)
 const lobby=finish();scene.add(lobby)
 begin()
 b(-2,H-.094,-end/2,4,.188,end,cream)
 b(-3,1.157,-.08,2,2.32,.156,cream)
 sign(-3,1.53,.013,1.37,.46,'顶层')
 const cap=finish();scene.add(cap)
 begin()
 b(W,H-.09,-D/2,W*2,.18,D,cream)
 for(const X of [0,W]){
   const center=X+door
   for(const [x1,x2] of [[X,center-.754],[center+.754,X+W]]){
    b((x1+x2)/2,H/2,0,x2-x1,H,.143,cream)
    b((x1+x2)/2,.084,0,x2-x1,.162,.168,0x725443)
   }
   for(const k of both)b(center+.753*k,1.271,0,.085,2.551,.22,0x653f2b)
   b(center,2.543,0,1.555,.126,.212,0x653f2b)
   b(center,(H+2.58)/2,0,1.51,H-2.58,.133,cream)
   b(center+.73,1.207,-.715,.073,2.403,1.375,0x8c4d39)
   b(center+.647,1.036,-1.252,.109,.055,.144,0xeab866)
   if(dorm)sleeping(X);else lecture(X)
  }
 const rooms=finish();scene.add(rooms)
 begin()
 for(let j=0;j<12;j++){
  const x=-15+j*4.4,z=j%2?22:-28
  b(x,-2,z,4.43,20+(j%3)*4,7,0xe6d6bb)
  for(let f=-3;f<=3;f++)b(x,f*3.36,z-Math.sign(z)*3.54,2.63,1.84,.096,0x829da2)
  for(const s of both){
    b(x,-12,16*s,.326,21,.326,oak)
    b(x,-2,16*s,3.24,2.53,3.11,j%2?0x599565:0x84aa56,0,0,sphere)
  }
 }
 b(0,-16,0,100,.34,110,0x82a969)
 const view=finish();scene.add(view)
 let labels=null,level=-1
 function update(night=false){
  if(a.f!==level){
   level=a.f
   if(labels){scene.remove(labels);labels.children.forEach(m=>m.geometry.dispose())}
   begin()
   for(let i=0;i<2&&level;i++){
    const x=door+i*W
    sign(x,2.898,.098,1.85,.438,(level+1)+'0'+(i+1)+' '+(dorm?'六人间':'阶梯教室'))
    sign(x,2.881,-.095,1.34,.36,'安全出口',P)
   }
   sign(-2,1.7,.138,.71,.694,(level+1)+'F',0,'#a95436')
   labels=finish();scene.add(labels)
   rooms.visible=lower.visible=downShell.visible=level>0
   cap.visible=level===levels-1;stair.visible=upShell.visible=!cap.visible;lobby.visible=!level
  }
  view.position.y=-Math.min(level*H,12)
  lamp.position.set(a.x,H-.55,a.z)
  hemi.intensity=night?1.19:1.96;sun.intensity=night?.21:1.42
  sky.setHex(night?0x505279:0xcce6f1)
 }
 function dispose(){
  const all=new Set()
  scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)all.add(o.geometry);if(o.material)all.add(o.material)})
  for(const m of all){m.map?.dispose();m.dispose()}
 }
 function radar(c,yaw){
   c.save();c.fillStyle='#133b3f';c.fillRect(0,0,376,376)
   const zoom=258/(2*W+4)
   c.translate(188,188);c.scale(zoom,zoom);c.translate(2-W,dorm?4.35:5)
   const r=(x,z,w,d,col)=>{c.fillStyle=col;c.fillRect(x,z,w,d)}
   r(-4,0,W*2+4,3.36,'#e4d9bf')
   r(-4,-end,4,end,'#edbd61')
   for(let i=0;i<9;i++)r(-4,-.45-i*.45,4,.07,'#955840')
   if(a.f)for(let i=0;i<2;i++){
    r(i*W+.09,-D,W-.18,D-.2,'#88bfb6')
    if(dorm)for(const k of both)for(let j=0;j<3;j++)
     r(i*W+W/2+k*(W/2-.65)-.52,-3.53-j*2.72,1.04,2.12,'#fff2ce')
    r(i*W+door-.72,-.33,1.44,.52,'#e4d9bf')
   }
   c.translate(a.x,a.z);c.rotate(yaw);c.scale(1/zoom,1/zoom)
   c.beginPath();c.moveTo(0,-20);c.lineTo(-13,11);c.lineTo(0,7);c.lineTo(13,11);c.closePath()
   c.fillStyle='#ff693c';c.fill();c.strokeStyle='#fff';c.lineWidth=3;c.stroke();c.restore()
 }
 update()
 return {...plan,scene,update,dispose,radar,spec}
}
