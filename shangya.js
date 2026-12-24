// Shangya occupies the shared base. All upper-floor details start above
// the same slab; no residential bridge crosses the glazed hall roof.
const P=Math.PI, plaster=0xffe5bd,light=0xffedcf,trim=0xcc8765,cap=0xe9b187,
      rail=0x595955,frame=0xc3c8c3,shade=0x746153
const both=[-1,1],linen=[0x264454,0xdfd7ca,0x403440,0x3697a1,0xf3ebe5,0x36405a,0xb67c72,0x4e5969]
export const outlook=[-253.59,-129.82,1.086,.043]
export const downstairs=[-251.55,-129.82,1.086,.123]

export function residencePlaque(art,serif,font,number,x,y,z,yaw){
   art(x,y,z,1.72,1.72,'wing'+number,(c,W,H)=>{
     c.translate(W/2,H/2)
     function circle(r,col){c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,2*P);c.fill()}
     circle(252,'#9b3434');circle(245,'#b74643')
     circle(117,'#ffe8c9');circle(110,'#aa393b')
     c.fillStyle='#fff4d9';c.textAlign='center';c.textBaseline='middle'
     c.font='bold 181px Georgia,serif';c.fillText(String(number),0,5)
     c.font='bold 39px '+font
     ;[...'广东工商职业技术大学'].forEach((l,i)=>{
       c.save();c.rotate((i-4.5)*.291);c.fillText(l,0,-173);c.restore()
     })
     c.font='bold 48px '+serif;c.fillText('学生公寓',0,167)
   },yaw,512,512)
}

export function residenceWing({box,art,map,serif,font},x,z,w,d,floors,number){
 const base=4.19,step=3.02,top=base+step*(floors-1)
 map(x,z,w,d)
 // Recess the room walls behind the paired open corners.
 box(x,(top+base)*.5,z,w-3.04,top-base,d-.12,plaster,'stone')
 for(const k of both){
   const end=x+k*w/2
   // Broad uninterrupted end wall with the round residence plaque
   box(end-k*.77,(top+base)*.5,z,1.55,top-base,5.98,plaster)
   residencePlaque(art,serif,font,number,end+k*.031,top-1.38,z,k*P/2)
   // A thin clay coping runs continuously over the stepped parapet.
   box(end,top+.53,z,.22,.78,d+.23,light)
   for(let n=-4;n<=4;n++){
     box(end,top+1.105,z+n*1.137,.23,.42,.69,light)
     box(end,top+1.345,z+n*1.137,.28,.062,.74,trim)
   }
   box(end,top+.905,z,.28,.065,d+.24,cap)
   box(end,top+.17,z,.34,.112,d+.32,trim)
   const edge=z+k*d/2
   box(x,top+.53,edge,w,.78,.23,light)
   box(x,top+.905,edge,w,.065,.26,cap)
   for(let n=-19;n<=19;n++){
     box(x+n*1.15,top+1.105,edge,.69,.42,.24,light)
     box(x+n*1.15,top+1.345,edge,.75,.064,.28,trim)
   }
   box(x,top+.17,edge,w,.112,.34,trim)
   for(let j of both){
     const Z=z+j*(d/2-.083)
     box(end-k*.094,(base+top)*.5,Z,.186,top-base,.177,light)
   }
 }
 box(x,top,z,w+.18,.23,d+.22,plaster)
 box(x,top+.125,z,w-.25,.081,d-.3,0x998f81)
 for(let f=0;f<floors-1;f++){
   const y=base+step*f
   for(let k of both){
     const end=x+k*w/2
     for(let j of both){
       const Z=z+3.98*j
       const front=(offset,h,u,depth,height,width,c,m='basic',rot=0)=>box(end+k*offset,y+h,Z+j*u,depth,height,width,c,m,0,rot)
       // Four real balcony recesses per floor, open on the two outer sides.
       front(-1.52,1.42,0,.06,2.72,1.95,shade)
       front(-1.46,1.27,0,.044,2.39,1.61,0x688084,'glass')
       front(-1.42,1.31,0,.043,2.47,.067,frame)
       front(-.71,.074,0,1.76,.19,2.08,cap)
       front(-.74,step-.035,0,1.82,.177,2.08,light)
       front(-.74,step-.152,0,1.88,.083,2.1,trim)
       front(.035,.412,0,.125,.63,2,light)
       front(.081,.736,0,.13,.087,2.07,trim)
       front(-.78,.418,1,1.52,.61,.126,plaster)
       front(-.78,.745,1,1.6,.08,.166,trim)
       front(.008,1.075,0,.048,.051,2,rail)
       front(-.78,1.075,.98,1.62,.047,.058,rail)
       for(let a=-3;a<=3;a++)front(.008,.912,a*.27,.026,.318,.023,rail)
       for(let a=0;a<4;a++)front(-.28-a*.32,.912,.98,.03,.318,.025,rail)
       front(-.63,2.53,0,.036,.04,1.95,rail)
       for(let m=0;m<2;m++){
         const seed=number*11+f*3+j*2+k+3*m
         if(seed%5===0)continue
         const u=(m-.5)*.83,c=linen[seed%linen.length]
         front(-.63,2.406,u,.035,.22,.025,rail)
         if(seed%3===0){
           front(-.63,2.19,u,.077,.251,.49,c)
           for(let a of both)front(-.63,1.78,u+a*.144,.07,.781,.209,c,undefined,a*.07)
         }else{
           front(-.63,1.94,u,.076,.72,.465,c)
           for(let a of both)front(-.63,2.126,u+a*.285,.079,.344,.162,c,undefined,-a*.51)
           front(-.625,2.313,u,.085,.051,.173,0xacafa8)
         }
       }
     }
     // Long sides, window surrounds, air conditioners and downpipes
     const Z=z+k*d/2
     box(x,y+.075,Z,w-3,.13,.16,cap)
     for(let n=-5;n<=5;n++){
       const X=x+n*3.655
       box(X,y+1.6,Z,2.67,1.88,.142,trim)
       box(X,y+1.6,Z+k*.084,2.47,1.66,.085,(n+f)%4?0x99abb2:0x778b91,'glass')
       box(X,y+2.04,Z+k*.156,2.51,.062,.057,frame)
       for(const j of both)box(X+.416*j,y+1.62,Z+k*.157,.058,1.72,.059,frame)
       box(X,y+.66,Z+k*.155,2.78,.108,.49,light)
       if(n%2===0){
         box(X-1.57,y+1.03,Z+.32*k,.79,.59,.51,0xf0eadd)
         for(let q=0;q<4;q++)box(X-1.57,y+.88+q*.098,Z+.59*k,.568,.032,.032,0x7c8585)
       }
     }
     for(let j of both)box(x+j*21.23,y+1.5,Z+.181*k,.093,3.03,.078,0x98816b)
   }
 }
}

// One shared street frontage with the entrance in the middle of the ground floor.
export function podium({box,ground,hit,art,text,font},cx,cz){
 const x=cx-23
 for(let j of both){
   const X=cx+j*23
   box(X,4.098,cz,.58,.38,37.52,plaster)
   box(X+j*.33,4.21,cz,.13,.103,37.6,trim)
   box(X+j*.24,4.397,cz,.3,.277,17.03,light)
   box(X+j*.24,4.57,cz,.4,.075,17.04,cap)
   for(const k of both){
     const Z=cz+10.88*k
     box(X+.189*j,.277,Z,.165,.54,15.11,0x965641)
     for(let i=-2;i<=2;i++){
       const u=Z+i*2.94
       box(X+.264*j,2.665,u,.083,.07,2.61,rail)
       box(X+.287*j,.628,u,.205,.103,2.79,light)
       for(let m of both)box(X+.251*j,1.91,u+.98*m,.065,2.59,.037,rail)
     }
     for(let n=0;n<=5;n++)box(X+.213*j,2,Z+(n-2.5)*2.94,.38,3.95,.274,plaster)
     box(X+.373*j,3.394,cz+14.02*k,.966,.12,7.42,0x76624e,'basic',0,0,-.22*j)
     box(X+.84*j,3.238,cz+14.02*k,.067,.175,7.47,0x584d42)
     for(let i of [-1,1]){
       const u=cz+(13.94+i*1.47)*k
       box(X+.34*j,1.95,u,.085,1.464,2.51,0x597b75)
       art(X+.396*j,1.95,u,2.37,1.3,'mealWindow'+i,(c,W,H)=>{
         c.fillStyle=i===1?'#88d3e3':'#ecba78';c.fillRect(0,0,W,H)
         c.fillStyle='#213a3b';c.font='bold 60px '+font;c.textAlign='center';c.fillText(i===1?'尚 雅 园':'一 楼 堂 食',W*.5,H*.43)
         c.fillStyle='#fff7de';c.beginPath();c.arc(W*.52,H*.7,54,0,Math.PI);c.fill()
         for(let q=-1;q<=1;q++){c.beginPath();c.arc(W*.52+22*q,H*.68,12,0,6.29);c.fillStyle=['#a7643c','#7fb154','#dc9345'][q+1];c.fill()}
       },j*P/2,512,280)
     }
   }
 }
 // A covered patch at the end of each side of the skylight.
 for(const j of both)box(cx+j*21.46,4.216,cz,3.15,.25,5.45,plaster)
}
export function frontage({box,ground,pole,rod,dot,hit,path}){
 // Shallow balcony above the ground-floor footway of residence 8
 const Z=outlook[1]
 box(-253.41,3.51,Z,2.35,.23,4.22,plaster)
 box(-252.32,3.92,Z,.16,.62,4.15,plaster)
 box(-252.32,4.257,Z,.193,.075,4.24,trim)
 box(-252.32,4.61,Z,.085,.076,4.29,rail)
 for(const k of both){
    box(-253.37,3.92,Z+2*k,2.22,.62,.17,plaster)
    box(-253.37,4.61,Z+2*k,2.22,.066,.067,rail)
 }
 for(let i=-7;i<=7;i++)box(-252.32,4.423,Z+i*.28,.038,.35,.037,rail)
 // Raised window beds flanking the straight approach. Keep the lane open.
 for(const j of both){
   const z=-152.5+j*13.17
   ground(-222.48,z,10.61,7.63,'grass',0xe6efcd,.022)
   for(let i=0;i<3;i++){
     let x=-218.1-i*1.09
     dot(x,.42,z+i*.49,.8,.43,.74,[0x669642,0x7eaa55,0x5f8b46][i])
     for(let a=0;a<9;a++)dot(x+.51*Math.sin(a*2.43),.68+.096*Math.cos(a),z+i*.49+.44*Math.cos(a*2.43),.19,.19,.21,a%2?0x92b657:0x739b3c)
   }
   hit(-219.15,z+.52,3.5,1.59)
 }
 // White edge and drainage grates along the walk at the side of residence 5
 const white=0xfff9e9
 for(const k of both){
   for(let [a,b] of [[-226.2,-202],[-196,-195],[-190,-159.6]]){
     ground((a+b)/2,-130.21+2.11*k,b-a,.104,'basic',white,.062)
   }
 }
 for(const x of [-224.65,-209,-179.5]){
   ground(x,-128.47,.94,.41,'basic',0x484b47,.069)
   for(let i=-4;i<=4;i++)ground(x+i*.095,-128.47,.028,.37,'basic',0x949591,.073)
 }
 for(let z=-171.4;z<=-116;z+=5.2){
    if(Math.abs(z+148)<4.5||Math.abs(z+129)<3.8)continue
    ground(-234,z,.104,2.19,'basic',0xf3c364,.048)
 }
 // Mark the junction at the mouth of the narrow side lane.
 for(let i=0;i<7;i++)box(-230.12+i*1.13,.051,-130.15,.34,.012,3.89,white,'basic',-.36)
 for(let k of both){
   const x=-227.2,z=-130.2+4.1*k
   for(let i=0;i<16;i++){
     let a=(i+.5)*P/32
     box(x-2*Math.sin(a),.061,z-k*2*Math.cos(a),.217,.013,.094,white,'basic',a*k)
   }
 }
}
