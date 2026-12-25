// Offline asset builder. Pass the original cut-out PNG as the first argument.
// pngjs is only needed to regenerate this asset. Nothing reads the photo at runtime.
import {PNG} from 'pngjs'
import fs from 'node:fs'
import * as T from 'three'
import {Faces,PI,TAU,light,sin,cos,clamp,rgb,mix,abs} from '../src/land/geometry.js'
const photo=PNG.sync.read(fs.readFileSync(process.argv[2])),{width:w,height:h,data}=photo
const f=new Faces(127),r=f.r
const idx=(u,v)=>(Math.floor(clamp(u,0,.9999)*w)+Math.floor(clamp(v,0,.9999)*h)*w)*4
const top=[]
for(let i=0;i<99;i++){
 let sum=0
 for(let j=0;j<11;j++){
  let u=(i+j/11)/99,v=0
  while(v<.99&&data[idx(u,v)+3]<153)v+=.003
  sum+=v
 }
 top.push(sum/11)
}
function tone(u,v){
 const cols=[0,0,0]
 let n=0
 for(let i=0;i<16;i++){
  let q=idx(u+r(-.028,.028),v+r(-.038,.038))
  if(data[q+3]<140)continue
  for(let j=0;j<3;j++)cols[j]+=data[q+j]
  n++
 }
 return n?rgb(...cols.map(k=>Math.min(102,7+k/n*.86))):0x343033
}
function chip(x,y,z,s,c,tilt,Y,detail){
 const rot=new T.Quaternion().setFromEuler(new T.Euler(r(-.8,.85),Y,tilt,'YXZ'))
 const H=s*r(.24,.48),D=s*r(.32,.58)
 const p=(a,b,k)=>new T.Vector3(s*a,H*b,D*k).applyQuaternion(rot).add(new T.Vector3(x,y,z)).toArray()
 const num=detail?9:6,ring=[]
 for(let i=0;i<num;i++){
  const a=i/num*TAU,v=cos(a)*r(.8,1.19),b=sin(a)*r(.82,1.14)
  ring.push([p(r(-1.16,-.82),v,b),p(r(-.25,.31),v*1.15,b*1.14),p(r(.81,1.12),v*r(.65,.99),b*r(.66,1.12))])
 }
 const mid=[p(-.95,0,0),p(1,0,0)]
 for(let i=0;i<num;i++){
  const q=ring[i],b=ring[(i+1)%num],lit=r(.49,1.45),shade=light(c,lit)
  for(let j=0;j<2;j++){
   f.quad(q[j],q[j+1],b[j+1],b[j],shade,light(shade,r(.67,1.17)))
   f.tri(mid[j],q[j*2],b[j*2],light(c,r(.62,1.46)))
  }
  if(detail||i%3===0){
   let a=q[0],t=q[1],end=q[2]
   let l=t.map((k,j)=>k+.058*(b[1][j]-k))
   f.tri(a,l,t,light(shade,1.81));f.tri(t,end,l,light(shade,1.6))
  }
  if(detail)for(let k of [0,2]){
   const face=mid[k/2],point=(u,v)=>face.map((n,j)=>n+u*(q[k][j]-n)+v*(b[k][j]-n)+(n-[x,y,z][j])*.008)
   const d=r(.12,.21),v=r(.17,.36),t=r(.2,.39)
   f.quad(point(v-d,t),point(v,t-d),point(v+d,t),point(v,t+d),0x100f10)
  }
 }
}
function height(x,z){
 const rad=Math.sqrt((x/1.8)**2+(z/1.31)**2)
 const X=clamp(Math.round((x/3.6+.5)*98),0,98)
 const roof=(1-top[X])*1.86
 return Math.max(.02,roof*(1-Math.pow(abs(z)/1.33,1.66))*(1-.46*rad)+.04)
}
const sample=(x,y,z)=>tone(.5+x/3.61,.854-y*.49+z*.133)
// Build a closed core from the measured contour before laying chips along its surface.
for(let i=0;i<19;i++){
 const point=(j,t)=>{let a=t*TAU/77,k=j/19,x=1.78*k*cos(a),z=1.27*k*sin(a);return [x,-.81+.92*height(x,z)*(1-.97*Math.pow(k,10)),z]}
 for(let t=0;t<77;t++){
  f.quad(point(i,t),point(i+1,t),point(i+1,t+1),point(i,t+1),0x201e1f)
  if(i===18){
   let a=point(i+1,t),b=point(i+1,t+1),u=[a[0],-.894,a[2]],v=[b[0],-.894,b[2]]
   f.quad(a,u,v,b,0x262327);f.tri([0,-.899,0],u,v,0x241f20)
  }
 }
}
for(let i=0;i<585;i++){
 const a=i*2.39996,k=Math.sqrt((i+.5)/585),x=1.74*cos(a)*k,z=1.30*sin(a)*k
 const y=height(x,z)
 chip(x,y-.788+r(-.025,.044),z,r(.105,.285)*(1-.35*k),sample(x,y,z),r(-.63,.63)-x*.24,r(-PI,PI),i%6===0)
}
for(let i=0;i<54;i++){
 const a=i*2.4,k=r(.1,.95),x=1.52*cos(a)*k,z=1.17*sin(a)*k,y=height(x,z)
 chip(x,y-.717,z,r(.18,.36),light(sample(x,y,z),1.14),r(-.44,.47)-x*.25,r(-1.6,1.6),true)
}
// Smaller fragments soften the rim where the pile meets the ground.
for(let j=0;j<105;j++){
 const t=j*2.39996,k=r(.85,1.04),x=1.75*cos(t)*k,z=1.26*sin(t)*k
 chip(x,-.793+r(-.049,.027),z,r(.066,.181),sample(x,.08,z),r(-.29,.35),r(-PI,PI),false)
}
const pos=new Float32Array(f.xyz),col=new Uint8Array(f.col)
const n=pos.length/3,box=new T.Box3().setFromBufferAttribute(new T.BufferAttribute(pos,3))
const bin=Buffer.concat([Buffer.from(pos.buffer),Buffer.from(col.buffer),Buffer.alloc((4-col.byteLength%4)%4)])
const g={asset:{version:'2.0',generator:'Origin Carbon · contour and chip study'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name:'Biochar'}],meshes:[{primitives:[{attributes:{POSITION:0,COLOR_0:1},material:0}]}],extensionsUsed:['KHR_materials_unlit'],materials:[{doubleSided:true,extensions:{KHR_materials_unlit:{}}}],buffers:[{byteLength:bin.length}],bufferViews:[{buffer:0,byteOffset:0,byteLength:pos.byteLength},{buffer:0,byteOffset:pos.byteLength,byteLength:col.byteLength}],accessors:[{bufferView:0,componentType:5126,type:'VEC3',count:n,min:box.min.toArray(),max:box.max.toArray()},{bufferView:1,componentType:5121,type:'VEC3',count:n,normalized:true}]}
const bytes=Buffer.from(JSON.stringify(g)),json=Buffer.concat([bytes,Buffer.alloc((4-bytes.length%4)%4,32)])
const start=Buffer.alloc(20);start.write('glTF');start.writeUInt32LE(2,4);start.writeUInt32LE(28+json.length+bin.length,8);start.writeUInt32LE(json.length,12);start.write('JSON',16)
const header=Buffer.alloc(8);header.writeUInt32LE(bin.length);header.write('BIN',4)
fs.writeFileSync('public/biochar.glb',Buffer.concat([start,json,header,bin]))
console.log(w,h,n/3,box.min,box.max)
