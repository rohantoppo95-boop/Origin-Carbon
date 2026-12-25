// All colours in the procedural meshes are display RGB, painted per face.
import * as T from 'three'
export const {sin,cos,PI,abs,min,max,sqrt,exp,floor,round,pow}=Math
export const TAU=2*PI
export const clamp=(n,a=0,b=1)=>max(a,min(b,n))
export const ease=x=>(x=clamp(x), x*x*(3-2*x))
export const lerp=(a,b,t)=>a+(b-a)*t
export const rgb=(r,g,b)=>(clamp(r+.5,0,255)<<16)|(clamp(g+.5,0,255)<<8)|clamp(b+.5,0,255)
export const mix=(a,b,t)=>rgb(lerp(a>>16,b>>16,t),lerp(a>>8&255,b>>8&255,t),lerp(a&255,b&255,t))
export const light=(a,t)=>rgb((a>>16)*t,(a>>8&255)*t,(a&255)*t)
export function rng(seed=1){return (lo=0,hi=1)=>{seed=Math.imul(seed,1664525)+1013904223|0;return lo+(hi-lo)*(seed>>>0)/4294967296}}
export function noise(x,z=0,s=2){
 const hash=(a,b)=> {let n=Math.imul(a,7873)^Math.imul(b+s*63,31337);n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296}
 const ix=floor(x),iz=floor(z),dx=ease(x-ix),dz=ease(z-iz)
 return lerp(lerp(hash(ix,iz),hash(ix+1,iz),dx),lerp(hash(ix,iz+1),hash(ix+1,iz+1),dx),dz)
}
export function normal(a,b,c){
 const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
 const X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u,l=1/(sqrt(X*X+Y*Y+Z*Z)||1)
 return [X*l,Y*l,Z*l]
}
export function sunlight(a,b,c){
 const [x,y,z]=normal(a,b,c)
 return .77+.35*(-.72*x+.65*y+.24*z)
}
export class Faces{
 constructor(s=42){this.r=rng(s);this.xyz=[];this.col=[];this.wind=[]}
 tri(a,b,c,colour,wa=0,wb=0,wc=0){
  this.xyz.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2])
  const r=colour>>16,g=colour>>8&255,bl=colour&255
  this.col.push(r,g,bl,r,g,bl,r,g,bl);this.wind.push(wa,wb,wc)
 }
 quad(a,b,c,d,k,l=k){this.tri(a,b,d,k);this.tri(d,b,c,l)}
 box(x,y,z,w,h,d,col,ang=0){
  const ct=cos(ang),st=sin(ang)
  const p=(i,j,k)=>[x+i*w*.5*ct+k*d*.5*st,y+j*h,z-i*w*.5*st+k*d*.5*ct]
  let ends=[[-1,1],[1,1],[1,-1],[-1,-1]]
  const b=ends.map(([i,k])=>p(i,0,k)),t=ends.map(([i,k])=>p(i,1,k))
  for(let i=0;i<4;i++){let j=(i+1)%4;this.quad(b[i],b[j],t[j],t[i],light(col,sunlight(b[i],b[j],t[i])))}
  this.quad(...t,light(col,1.1));this.quad(...b,light(col,.58))
 }
 rod(a,b,rad,col,end=rad,N=5){
  const v=new T.Vector3().fromArray(b).sub(new T.Vector3(...a)).normalize()
  const u=new T.Vector3().crossVectors(v,abs(v.x)<.8?new T.Vector3(1,0,0):new T.Vector3(0,0,1)).normalize(),w=new T.Vector3().crossVectors(v,u)
  let lastA,lastB
  for(let i=0;i<=N;i++){
   let dir=u.clone().multiplyScalar(cos(i*TAU/N)).addScaledVector(w,sin(i*TAU/N))
   const np=(o,k)=>[o[0]+dir.x*k,o[1]+dir.y*k,o[2]+dir.z*k]
   const p=np(a,rad),q=np(b,end)
   if(i){
    this.quad(lastA,p,q,lastB,light(col,.79+.35*(-.68*dir.x+.72*dir.y+.1*dir.z)))
    this.tri(b,lastB,q,light(col,1.08));this.tri(a,lastA,p,light(col,.65))
   }
   lastA=p;lastB=q
  }
 }
 rock(x,y,z,sx,sy,sz,col,rough=.18,detail=0){
  const array=ball[detail]
  const face=new Map(),r=this.r
  function pt(i){
   let key=10000*round(array[i]*80)+100*round(array[i+1]*80)+round(array[i+2]*80)
   if(!face.has(key)){
    const k=r(1-rough,1+rough)
    face.set(key,[x+array[i]*sx*k,y+array[i+1]*sy*k,z+array[i+2]*sz*k])
   }
   return face.get(key)
  }
  for(let i=0;i<array.length;i+=9){
   const a=pt(i),b=pt(i+3),c=pt(i+6)
   this.tri(a,b,c,light(col,r(.94,1.04)*sunlight(a,b,c)))
  }
 }
 disc(x,y,z,sx,sz,col,N=16,skew=0){
  let a=[x+sx,y,z]
  for(let i=1;i<=N;i++){
   let s=sin(i*TAU/N),b=[x+sx*cos(i*TAU/N)+skew*s,y,z+sz*s];this.tri([x,y,z],a,b,col);a=b
  }
 }
 mesh(name,weather){
  const g=new T.BufferGeometry()
  if(weather)for(let i=0;i<this.xyz.length;i+=9){
   let c=weather((this.xyz[i+0]+this.xyz[i+3]+this.xyz[i+6])/3,(this.xyz[i+1]+this.xyz[i+4]+this.xyz[i+7])/3,(this.xyz[i+2]+this.xyz[i+5]+this.xyz[i+8])/3,(this.col[i]<<16)+(this.col[i+1]<<8)+this.col[i+2])
   for(let j=i;j<i+9;j+=3){this.col[j]=c>>16;this.col[j+1]=c>>8&255;this.col[j+2]=c&255}
  }
  g.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(this.col,3,true))
  const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  if(this.wind.some(n=>n)){
   g.setAttribute('bend',new T.Float32BufferAttribute(this.wind,1))
   m.userData.time={value:0}
   m.onBeforeCompile=s=>{
    s.uniforms.uTime=m.userData.time
    s.vertexShader='attribute float bend; uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     vec3 transformed=position;
     float wave = sin(1.8*uTime+position.x*1.5+position.z*.85) + .4*sin(3.*uTime + position.z*2.5);
     transformed.x += bend*wave;
     transformed.y -= bend*abs(wave)*.21;
    `)
   }
   m.customProgramCacheKey=()=>'wind'
  }
  const o=new T.Mesh(g,m);o.name=name;this.xyz=[];this.col=[];this.wind=[];return o
 }
}
const ball=[0,1,2].map(i=>new T.IcosahedronGeometry(1,i).attributes.position.array)
