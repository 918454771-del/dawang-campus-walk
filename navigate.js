// One-metre routing grid. Walkable road surfaces are cheaper than shortcuts on grass.
import {obstacles,layout,limit,blocked} from './campus.js?v=16.1'
import {waterAt} from './plan.js?v=16.1'
const x0=limit.l,z0=limit.t,w=limit.r-x0+1,h=limit.b-z0+1
const toIndex=(x,z)=>Math.round(x-x0)+Math.round(z-z0)*w
const xy=i=>({x:i%w+x0,z:Math.floor(i/w)+z0})
const n=w*h, cost=new Float32Array(n),prev=new Int32Array(n),dist=new Float32Array(n)
let ready=false
function area(l,t,r,b,paint){
 for(let z=Math.max(z0,Math.ceil(t));z<=Math.min(limit.b,b);z++)
 for(let x=Math.max(x0,Math.ceil(l));x<=Math.min(limit.r,r);x++)paint(x,z,toIndex(x,z))
}
function prepare(){
 cost.fill(1.49)
 for(const a of layout){
   if(a.type==='roadline'){
    const q=a.w*.48
    for(let j=1;j<a.points.length;j++){
     let [x,z]=a.points[j-1],[X,Z]=a.points[j]
     const dx=X-x,dz=Z-z
     area(Math.min(x,X)-q,Math.min(z,Z)-q,Math.max(x,X)+q,Math.max(z,Z)+q,(u,v,i)=>{
       let m=Math.min(1,Math.max(0,((u-x)*dx+(v-z)*dz)/(dx*dx+dz*dz||1)))
       if((x+m*dx-u)**2+(z+m*dz-v)**2<=q*q)cost[i]=1
     })
    }
   }else area(a.x-a.w/2,a.z-a.d/2,a.x+a.w/2,a.z+a.d/2,(x,z,i)=>cost[i]=1.04)
 }
 area(-53,-115,21,-25,(x,z,i)=>cost[i]=waterAt(x,z,.56)?0:1.11)
 for(let [a,b,c,d] of obstacles){
   area(a-1.21,b-1.21,c+1.21,d+1.21,(x,z,i)=>{if(cost[i])cost[i]+=1})
   area(a-.58,b-.58,c+.58,d+.58,(x,z,i)=>cost[i]=0)
 }
 for(let i=0;i<w;i++)cost[i]=cost[n-i-1]=0
 for(let i=0;i<h;i++)cost[i*w]=cost[i*w+w-1]=0
 ready=true
}
function closest(x,z){
 let i=toIndex(x,z)
 if(cost[i])return i
 for(let r=1;r<5;r++){
   let a=null,best=10
   area(Math.round(x)-r,Math.round(z)-r,Math.round(x)+r,Math.round(z)+r,(u,v,j)=>{
    const d=Math.hypot(u-x,v-z)
    if(cost[j]&&d<best){best=d;a=j}
   })
   if(a!==null)return a
 }
 return -1
}
export function route(p,dest){
 if(!ready)prepare()
 const [X,Z]=dest.spawn
 const start=closest(p.x,p.z),end=closest(X,Z)
 if(start<0||end<0)return []
 const heap=[]
 function push(i,f){
   let k=heap.length
   while(k){
    const j=(k-1)>>1
    if(heap[j].f<=f)break
    heap[k]=heap[j];k=j
   }
   heap[k]={i,f,d:dist[i]}
 }
 function pop(){
   const a=heap[0],b=heap.pop()
   if(heap.length){
     let j=0
     while(j*2+1<heap.length){
       let c=j*2+1
       if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++
       if(heap[c].f>=b.f)break
       heap[j]=heap[c];j=c
     }
     heap[j]=b
   }
   return a
 }
 dist.fill(Infinity);dist[start]=0;push(start,0)
 const neighbors=[1,-1,w,-w,w+1,w-1,1-w,-w-1],tx=end%w,tz=Math.floor(end/w)
 while(heap.length){
   const {i,d}=pop()
   if(i===end)break
   if(d>dist[i])continue
   for(let j=0;j<8;j++){
     const k=i+neighbors[j]
     if(!cost[k])continue
     if(j>3&&(!cost[i+(j%2?-1:1)]||!cost[i+(j>5?-w:w)]))continue
     const dd=d+cost[k]*(j>3?1.4142:1)
     if(dd>=dist[k]-1e-5)continue
     prev[k]=i;dist[k]=dd
     const xx=Math.abs(k%w-tx),zz=Math.abs(Math.floor(k/w)-tz)
     push(k,dd+Math.max(xx,zz)+.4142*Math.min(xx,zz))
   }
 }
 if(!Number.isFinite(dist[end]))return []
 const result=[{x:X,z:Z}]
 let dir=0
 for(let k=end;k!==start;k=prev[k]){
   let delta=prev[k]-k
   if(delta!==dir)result.push(xy(k))
   dir=delta
 }
 result.push(xy(start))
 return result.reverse().filter((a,j,r)=>!j||a.x!==r[j-1].x||a.z!==r[j-1].z)
}
export function clearLine(a,b){
 const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),steps=Math.ceil(len/.32)
 for(let i=1;i<=steps;i++)if(blocked(a.x+dx*i/steps,a.z+dz*i/steps,.395))return false
 return true
}
