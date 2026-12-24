import * as T from './three.js'
export function random(seed=117){
 return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
const r=random(6756),pi=Math.PI
export function tex(w,h,draw,repeat=false){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 draw(c.getContext('2d'),w,h)
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=2
 if(repeat)m.wrapS=m.wrapT=T.RepeatWrapping
 return m
}
function grain(c,w,h,a){
 const pix=c.getImageData(0,0,w,h),d=pix.data
 for(let k=0;k<d.length;k+=4){
 let v=(r()+r()-1)*a
 d[k]+=v;d[k+1]+=v;d[k+2]+=v}
 c.putImageData(pix,0,0)
}
export function pavement(style){
 return tex(512,512,(c,w,h)=>{
 const grass=style=='grass',stone=style=='stone',road=style=='road'
 c.fillStyle=grass?'#86a95c':road?'#8d9090':stone?'#eeeae2':'#b1aea5';c.fillRect(0,0,w,h)
 if(style=='tile'||stone){
 let dx=stone?256:128,dy=stone?128:64
 for(let j=-1;j<512/dy;j++)for(let i=-1;i<=512/dx;i++){
 const x=i*dx+(j%2)*dx/2,y=j*dy
 let k=Math.trunc(r()*17)+(stone?230:189)
 c.fillStyle='rgb('+(k+4)+','+(k+1)+','+(k-4)+')';c.fillRect(x+1,y+1,dx-1,dy-1)
 c.fillStyle='#ffffff65';c.fillRect(x+1,y+1,dx-1,1);c.fillRect(x+1,y+1,1,dy-1)
 c.fillStyle=stone?'#86613e28':'#60574855';c.fillRect(x,y,dx,1.3);c.fillRect(x,y,1.2,dy)
 }}
 for(let i=0;i<(grass?1500:850);i++){
 const x=r()*w,y=r()*h,d=r()**2*61+3
 c.fillStyle=i%2?'#2c220f07':'#ffffee09';c.beginPath();c.arc(x,y,d,0,2*pi);c.fill()}
 if(grass){for(let i=0;i<39000;i++){
 c.fillStyle=['#cdcd7480','#567e4044','#c8db8580','#3e692c66'][i%4]
 let x=r()*w,y=r()*h;c.fillRect(x,y,r()*3,r()*5+.4)}}
 grain(c,w,h,grass?47:road?41:stone?11:18)
 },true)
}
export function canopy(){
 return tex(512,512,(c,w,h)=>{
 function twig(x,y,a,l,n){
 let X=x+Math.sin(a)*l,Y=y-Math.cos(a)*l
 c.lineWidth=n*.72;c.beginPath();c.strokeStyle='#56452ddd';c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 if(n>1)for(let i=-1;i<=1;i++)twig(X,Y,a+i*(.53+r()*.42)+(r()-.5)*.45,l*(.49+r()*.27),n-1)
 if(n<3)for(let i=0;i<14;i++){
 let t=r()*pi*2,f=r()**.65*39,u=X+Math.sin(t)*f,v=Y+Math.cos(t)*f
 c.save();c.translate(u,v);c.rotate(t+r()*.9)
 let s=7+r()*12
 let light= Math.min(1.1, .68+(1-v/512)*.31+r()*.2)
 const b=Math.round((132+r()*101)*light)
 c.fillStyle='rgb('+Math.round(b*.93)+','+b+','+Math.round(b*.76)+')'
 c.beginPath();c.moveTo(0,-s);c.quadraticCurveTo(s*.8,-s*.36,0,s*.84);c.quadraticCurveTo(-s*.79,0,0,-s);c.fill()
 c.fillStyle='#fff9b530';c.beginPath();c.moveTo(0,-s);c.quadraticCurveTo(s*.8,-s*.36,0,s*.84);c.fill()
 c.restore()}
 }
 for(let i=-2;i<=2;i++)twig(252,368,i*.91,88+r()*16,4)
 })
}
export function glassTex(){
 return tex(256,256,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,48,h)
 g.addColorStop(0,'#36556b');g.addColorStop(.1,'#5b8294');g.addColorStop(.49,'#8aafbb');g.addColorStop(1,'#434e47')
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<6;i++){
 c.fillStyle=['#132a3f45','#e5e8ca13','#2030354a'][i%3];c.fillRect(r()*w,0,r()*85,h)}
 for(let i=0;i<200;i++){
 c.fillStyle='#30545230';let x=r()*w; c.beginPath();c.arc(x,r()*87+195+22*Math.sin(x/48),r()*24,0,pi*2);c.fill()}
 c.fillStyle='#e4f4ff18';for(let i=0;i<42;i++)c.fillRect(i*6,0,1,256)
 grain(c,w,h,6)
 })
}
export function star(c,x,y,R,a){
 c.beginPath()
 for(let k=0;k<10;k++){const t=a+k*pi/5,s=(k%2?.382:1)*R;c.lineTo(x+s*Math.sin(t),y-s*Math.cos(t))}
 c.fill()
}
export const font='"Noto Sans CJK SC","Microsoft YaHei","PingFang SC",sans-serif'
export const serif='"STKaiti","KaiTi","Noto Serif CJK SC","Songti SC",serif'
export function crest(c,w,h){
 c.save();c.scale(w/500,h/500)
 function shield(s,color){
 c.save();c.translate(250,240);c.scale(s,s);c.fillStyle=color;c.beginPath();c.moveTo(-193,-205)
 c.bezierCurveTo(-84,-196,-66,-202,0,-235);c.bezierCurveTo(66,-202,84,-196,193,-205)
 c.lineTo(178,10);c.quadraticCurveTo(171,154,0,232);c.quadraticCurveTo(-171,154,-178,10);c.closePath();c.fill();c.restore()
 }
 shield(1,'#e9b956');shield(.95,'#fff9cd');shield(.9,'#163c76')
 c.fillStyle='#992533';c.fillRect(94,113,312,68)
 c.fillStyle='#fff8d8';c.beginPath();c.moveTo(250,50);c.lineTo(268,79);c.lineTo(232,79);c.fill()
 for(let i of [-1,1])star(c,250+53*i,81,13,0)
 c.font='bold 29px '+serif;c.textAlign='center';c.fillText('广东工商职业技术大学',250,158,300)
 for(let k of [-1,1]){
 c.fillStyle='#fffeeb';c.beginPath();c.moveTo(250+k*9,248);c.quadraticCurveTo(250+k*48,203,250+k*120,202)
 c.lineTo(250+k*120,299);c.quadraticCurveTo(250+k*45,301,250+k*9,341);c.fill()
 for(let i=0;i<3;i++){c.strokeStyle='#d1b565';c.lineWidth=5;c.beginPath();c.moveTo(250+30*k,254+i*23);c.lineTo(250+94*k,230+i*23);c.stroke()}
 }
 c.fillStyle='#ffd375';c.beginPath();c.moveTo(36,340);c.quadraticCurveTo(250,416,464,340)
 c.lineTo(446,401);c.quadraticCurveTo(250,458,54,401);c.fill()
 c.fillStyle='#17366d';c.font='bold 51px Georgia';c.fillText('1996',250,423)
 c.restore()
}
export function skyWorld(scene){
 const noise=tex(256,256,(c,w,h)=>{
 let px=c.createImageData(w,h);for(let i=0;i<px.data.length;i+=4){px.data[i]=r()*255;px.data[i+3]=255}c.putImageData(px,0,0)
 },true)
 noise.colorSpace=T.NoColorSpace;noise.magFilter=T.LinearFilter;noise.anisotropy=1
 let uniforms={n:{value:noise},time:{value:0},eve:{value:0}}
 const shader=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,vertexShader:`
 varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec3 v;uniform sampler2D n;uniform float time,eve;
 float f(vec2 p){return texture2D(n,p/256.).r;}
 float layers(vec2 p){
 mat2 m=mat2(1.62,1.25,-1.25,1.62);
 float g=f(p)*.49;p=m*p;g+=f(p)*.25;p=m*p;g+=f(p)*.125;p=m*p;g+=f(p)*.071;p=m*p;g+=f(p)*.038;p=m*p;g+=f(p)*.026;
 return g;}
 void main(){
 vec3 d=normalize(v);float h=max(0.,d.y);
 vec3 sun=normalize(vec3(-.74,.85,.54));
 float a=clamp(dot(d,sun),0.,1.);
 float k=pow(1.-h,3.25);
 vec3 top=mix(vec3(.176,.512,.83),vec3(.16,.29,.55),eve);
 vec3 sky=mix(top,mix(vec3(.84,.929,.99),vec3(1.,.71,.52),eve),k);
 sky+=vec3(.29,.23,.18)*pow(a,5.)+vec3(1.,.98,.87)*pow(a,220.)+smoothstep(.9996,.9999,a);
 vec2 p=d.xz*2.4/(h+.046)+vec2(29.5+time*.009,7.);
 float g=layers(p);float cl=smoothstep(.485,.603,g)*smoothstep(.035,.225,h);
 float rim=smoothstep(.57,.38,g)*.23;
 vec3 cloud=mix(vec3(.895,.935,.98),vec3(1.,.78,.68),eve)+rim+(.59-layers(p+vec2(.38,-.26)))*.43;
 gl_FragColor=vec4(mix(sky,cloud,cl*.96),1.);
 }`})
 const dome=new T.Mesh(new T.SphereGeometry(310,40,24),shader)
 dome.renderOrder=20;scene.add(dome);return {dome,uniforms}
}
