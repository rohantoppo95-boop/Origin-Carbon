import * as T from 'three'
import {Faces,clamp,ease,noise,sin,cos,PI,normal,abs,mix,max,min,pow,light,exp,rng} from './geometry.js'

export function ranges(group,lite){
 const mountain=new Faces(891),r=mountain.r
 // A high watershed: angular shoulders separated by ridgelines, with smaller spurs towards the plain.
 const chain=[[-99,23,1],[-68,19,1.2],[-52,17,.9],[-35,13,.7],[-26,15,1],[-10,12,.7],[1,12.7,.87],[10,16,1],[15.4,19.7,1.12],[21.5,17.8,1],[25,22,1.15],[29,23.7,1.5],[32.6,28.4,1.18],[35.6,25.7,1.15],[40.4,20,1],[45,23.8,1.04],[49,20.8,.87],[57,18,1],[69,22,1.1],[89,24,1]]
 const steps=lite?205:315,rows=lite?30:46
 let prev
 for(let j=0;j<=rows;j++){
  const row=[]
  for(let i=0;i<=steps;i++){
   let x=-100+194*(i+r(-.24,.24))/steps,t=(j+r(-.31,.31))/rows
   let a=x+1.65*sin(x*.33+t*7)*t+1.3*t*sin(x*1.2+t*10)+t*2
   let h=-40
   for(let [u,v,s] of chain) h=max(h,v-s*abs(a-u))
   let ridges=(noise(.39*a,.2+t*5)-.5)*3.8+(noise(.83*a,3+t*8)-.5)*1.82
   let y=h*(1-.93*t)+ridges*(.5+.85*sin(PI*t))+r(-.46,.46)
   row.push([x,y,-88+t*25+(noise(x*.23,t*3.4,5)-.5)*(3+8*t)+r(-.45,.45)])
  }
  function facet(a,b,c){
   let [nx,ny,nz]=normal(a,b,c)
   const x=(a[0]+b[0]+c[0])/3,y=(a[1]+b[1]+c[1])/3
   const lit=-.9*nx+.21*ny+.19*nz
   let ice=y+ny*3.2+1.5*noise(x*.28,y*.32,4)+r(-1.7,1.7)>18.8
   const blue=mix(0x436375,0xafc2c9,clamp(.19+lit*.58+y*.012))
   const snow=lit<.18?mix(0x7f9fb9,0xe4e8df,clamp((lit+.75)*.95)):mix(0xf1e4cf,0xfffcf2,clamp(lit*1.6))
   const haze=.07+.86*ease((21.8-y)/17.7)
   let k=mix(ice?snow:blue,0xf2e6ca,haze)
   mountain.tri(a,b,c,k)
  }
  if(prev)for(let i=1;i<row.length;i++){
   const a=prev[i-1],b=prev[i],c=row[i],d=row[i-1]
   if(r()<.5){facet(a,d,c);facet(a,c,b)}else{facet(a,d,b);facet(b,d,c)}
  }
  prev=row
 }
 const peaks=mountain.mesh('The high Himalaya');peaks.scale.x=1.18;peaks.position.set(lite?-9.7:-7.2,1.36,0);group.add(peaks)
 // Receding foothill profiles, with the tree line modelled against the light.
 const palettes=[
  [-57,9.4,5,0x90a8a9,0xf2e7ce,3],
  [-45,6.2,6.5,0x6b8b89,0xeee3c3,11],
  [-35,4.1,5,0x426e67,0xe3dbac,8],
  [-27,2.1,4.9,0x22483d,0xc8c991,23],
 ]
 for(let [z,h,amp,base,haze,s] of palettes){
  const f=new Faces(s*137),r=f.r,steps=lite?128:205
  let prev
  function height(x){
   const v=x/(13-z)
   return h-1.3+amp*(.2*sin(8*v+s)+.19*sin(v*13-s)+noise(v*5,3,s)*.65+.45*abs(v)-.23)+.13*sin(x*1.4+s)+.09*sin(x*2.06)+max(0,v-.15)*3
  }
  for(let j=0;j<=10;j++){
   const row=[]
   for(let i=0;i<=steps;i++){
    let x=(-1.22+2.44*(i+r(-.22,.22))/steps)*(13-z)
    let y=height(x)*(1-j*.105)+r(-.12,.12)-.1*j
    let p=[x,y,z+1.0*j+r(-.39,.39)+sin(x*.45+s)]
    row.push(p)
    if(i&&j===0){
     const a=row[i-1]
     const n=z<-40?6:11
     for(let k=0;k<n;k++){
      const X=a[0]+(x-a[0])*k/n,Y=a[1]+(y-a[1])*k/n,Z=a[2]+(p[2]-a[2])*k/n
      const w=r(.055,.18),H=r(.04,.35)
      f.tri([X-w,Y-.15,Z],[X+r(-.05,.05),Y+H,Z],[X+w,Y-.15,Z],mix(base,haze,r(.12,.35)))
     }
    }
   }
   if(j)for(let i=1;i<row.length;i++){
    let a=prev[i-1],b=prev[i],c=row[i],d=row[i-1]
    const paint=(a,b,c)=>{
     const [x,y]=a
     const l=normal(a,b,c)
     const mist=clamp(.21+.56*ease(1-y/(h+2))+.12*noise(x*.42,y*.45,s)+.041*(-l[0]+l[1])+.062*r())
     f.tri(a,b,c,mix(base,haze,mist))
    }
    paint(a,d,c);paint(a,c,b)
   }
   prev=row
  }
  group.add(f.mesh('Forest ridge '+s))
 }
 const sky=new Faces()
 // Upright solar disc at a greater depth than the ridges.
 for(let i=0;i<80;i++){
  const p=k=>[12.8+4.25*cos(k*PI/40),25.8+4.25*sin(k*PI/40),-109]
  sky.tri([12.8,25.8,-109],p(i),p(i+1),0xfffcdf)
 }
 const sun=sky.mesh('Sun');group.add(sun)
}
export function flock(){
 const birds=new T.Group(),r=rng(732)
 for(let i=0;i<7;i++){
  const w=r(.23,.44),bird=new T.Group()
  for(let s of [-1,1]){
   const f=new Faces()
   f.tri([0,0,.05],[w*.55*s,w*.39,0],[w*s,w*.16,-w*.25],0x384944)
   f.tri([0,0,.05],[w*.67*s,w*.29,-w*.15],[0,-w*.09,-w*.04],0x36453f)
   bird.add(f.mesh('Wing'))
  }
  bird.position.set((i-3)*.91+r(-.38,.38),r(-.8,.7)+.6*sin(i*.6),r(-2.8,3.1));bird.rotation.set(r(-.5,.15),r(-.45,.35),r(-.21,.21));birds.add(bird)
 }
 birds.position.set(4.31,13.7,-32)
 birds.name='Swallows'
 birds.userData.dynamic=true
 return birds
}
export function flap(group,t){
 group.position.x=4.31+sin(t*.108)*2.82
 group.position.y=13.7+sin(t*.29)*.47
 group.children.forEach((bird,i)=>{
  const a=sin(t*(2.3+i*.15)+i*11)
  bird.children[0].rotation.z=-a*.36
  bird.children[1].rotation.z=a*.36
 })
}
