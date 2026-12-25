import * as T from 'three'
import {Faces,PI,TAU,clamp,cos,sin,light,mix,abs} from './geometry.js'
import {sheaf} from './farm.js'

const wood=0x734125
function log(f,a,b,size,burnt=false){
 const start=new T.Vector3(...a),end=new T.Vector3(...b),dir=end.clone().sub(start).normalize()
 const c=burnt?0x37302e:wood
 f.rod(a,b,size,c,size*.87,12)
 const u=new T.Vector3().crossVectors(dir,new T.Vector3(0,1,0)).normalize(),v=dir.clone().cross(u)
 for(const k of [-1,1]){
  const p=k===-1?start:end
  for(let i=0;i<5;i++){
   let prev=p.clone().addScaledVector(dir,.001*k*i)
   f.rod(prev.toArray(),prev.addScaledVector(dir,.001*k).toArray(),size*(.813-i*.153),burnt?(i%2?0xb4491a:0x261f19):(i%2?0xb77843:0xe8af6b),size*(.813-i*.153),14)
  }
 }
 for(let i=0;i<21;i++){
  const t=i*2.4,axis=u.clone().multiplyScalar(cos(t)).addScaledVector(v,sin(t))
  const p=start.clone().addScaledVector(axis,size*.97),q=end.clone().addScaledVector(axis,size*.846)
  const pt=p.clone().lerp(q,f.r(.2,.85)).addScaledVector(axis,size*.078)
  f.tri(p.toArray(),pt.toArray(),q.toArray(),light(c,f.r(.55,1.65)))
 }
}
function rice(f){
 // The opaque body beneath the individual husks keeps the pile dense at every angle.
 const point=(d,j)=>[.854*d*cos(j*TAU/54),.008+.418*(1-d),.597*d*sin(j*TAU/54)]
 for(let j=0;j<54;j++){
  for(let k=0;k<7;k++){
   let a=k/7,b=(k+1)/7
   f.quad(point(a,j),point(b,j),point(b,j+1),point(a,j+1),mix(0xa35c1b,0xe6ae54,f.r()))
  }
  f.tri([0,.008,0],point(1,j),point(1,j+1),0xae722e)
 }
 for(let i=0;i<1050;i++){
  const a=i*2.4,d=Math.sqrt((i+.5)/1050),x=d*cos(a)*.877,z=d*sin(a)*.61,y=(1-d)*.42+f.r(.025,.079),k=f.r(0,TAU)
  const c=mix(0xa76017,0xffde8c,f.r(.18,1)),w=f.r(.05,.104),tilt=f.r(-.39,.39)
  const p=(u,v,h)=>[x+w*(cos(k)*u-sin(k)*v),y+w*(h+u*tilt),z+w*(sin(k)*u+cos(k)*v)]
  for(let s of [-1,1]){
   const b=p(0,0,-.08),l=p(.11,.24*s,.25)
   f.tri(p(-1,0,.08),l,b,light(c,.73));f.tri(b,l,p(1,0,.18),c)
   f.tri(p(-1,0,.08),l,p(.1,.31*s,.07),light(c,1.12))
   f.tri(p(1,0,.18),l,p(.1,.31*s,.07),light(c,1.18))
  }
 }
}
function cob(f,x,y,z,s,tilt,angle,seeds=true){
 const point=(u,v,k)=>new T.Vector3(u*s,v*s,k*s).applyEuler(new T.Euler(.03,angle,tilt,'YXZ')).add(new T.Vector3(x,y,z)).toArray()
 const ring=(h,a,w)=>point(cos(a)*w,h,sin(a)*w)
 f.rod(point(0,0,0),point(0,1.09,0),.136*s,0xcb8e40,.091*s,14)
 f.rod(point(0,1.09,0),point(0,1.21,0),.092*s,0xc69051,.012*s,11)
 for(let i=0;i<13;i++)for(let j=0;j<19;j++){
  const h=.075+j*.058,w=(.146-h*.043)*s,ang=i*TAU/13+j*.011
  f.rock(...ring(h,ang,w/s),s*.035,s*.037,s*.032,seeds?mix(0xd27812,0xffdb43,f.r(.18,1)):mix(0xac6331,0xf3c88a,f.r()),.12)
 }
 if(seeds)for(let j=0;j<7;j++){
  const a=j*2.4
  for(let i=0;i<9;i++){
   const pt=(i,w)=>{let t=i/9;return ring(.83*t+.11*sin(t*PI),a+.33*t+w*(1-t*t),.15+.39*t*t)}
   for(let d of [-1,1])f.quad(pt(i,0),pt(i,d*.45),pt(i+1,d*.45),pt(i+1,0),light(j%2?0xd49131:0xf0c974,f.r(.81,1.15)))
  }
 }
}
export function feedstock(){
 const group=new T.Group()
 const raw=[
  ['Rice husks',f=>rice(f),[-.23,-.72,.62],1.65],
  ['Paddy straw',f=>{sheaf(f,0,0,0,1.77);sheaf(f,-.28,.005,.12,1.37)},[-1.03,-.72,-.25],1.07],
  ['Maize',f=>{
    cob(f,.01,.073,-.09,1.17,-.42,.43)
    cob(f,.47,.05,-.12,.94,.14,-.14)
    cob(f,.84,.131,.16,.86,1.43,-.12,false)
    for(let j=0;j<6;j++){
     const a=[-.11+j*.097,0,-.3],b=[.34+j*.13,1.1+f.r(.17,.58),-.36]
     f.rod(a,b,.032,0xc58f3a,.023)
     const t=b.map((v,i)=>v*.60+a[i]*.4)
     f.tri(t,[t[0]+.35,t[1]+.27,t[2]+.06],[t[0]+.18,t[1]+.21,t[2]+.03],0xe1c166)
    }
   },[.43,-.71,.21],1.1],
  ['Woody residues',f=>{
    for(let i=0;i<5;i++){
     const z=i%3*.31,y=.174+(i>=3?.26:0)
     log(f,[-.76,y,z-.22],[.83+f.r(-.11,.12),y+.08,z+.12],.174)
    }
    for(let i=0;i<9;i++){
     let x=f.r(-.95,.57),z=f.r(-.34,.27),b=[x,.55,z],p=[x+f.r(.22,.63),f.r(.62,1.29),z-.07]
     f.rod(b,p,.03,wood,.014)
     for(let d of [-1,1])f.rod(p,[p[0]+.21*d,p[1]+f.r(.08,.38),z+.13],.013,0x94603e,.004)
    }
   },[.12,-.73,-.85],1.32]
 ]
 const parts=raw.map(([name,make,xyz,scale],i)=>{
  const f=new Faces(973+i*3);make(f)
  const o=f.mesh(name);o.geometry.computeBoundingBox()
  o.position.fromArray(xyz);group.add(o)
  return {o,xyz,scale,center:o.geometry.boundingBox.getCenter(new T.Vector3())}
 })
 let last=-9
 group.userData.choose=i=>{
  if(last===i)return
  last=i
  parts.forEach(({o,xyz,scale,center},j)=>{
   o.visible=i<0||i===j
   o.scale.setScalar(i<0?1:scale)
   if(i<0)o.position.fromArray(xyz)
   else o.position.copy(center).multiplyScalar(-scale)
  })
 }
 return group
}

export function konTiki(){
 const f=new Faces(929),r=f.r
 const p=(angle,rad,y)=>[cos(angle)*rad,y,sin(angle)*rad]
 // Tapered steel body, heat tint, rolled rim and reinforcing hoops.
 const panels=80
 const ring=(rad,y,thick,c)=>{
  for(let i=0;i<panels;i++){
   let a=i*TAU/panels,b=a+TAU/panels
   f.rod(p(a,rad,y),p(b,rad,y),thick,light(c,.89+.22*sin(a*5)),thick,5)
  }
 }
 for(let i=0;i<panels;i++){
  const a=i*TAU/panels,b=a+TAU/panels
  const l=.7+.16*sin(3*a+.3)+.35*Math.pow(abs(cos(2.3*a+.6)),7)+r(-.014,.021)
  const side=(a,u)=>p(a,.317+.955*u,-.926+u*1.38)
  for(let j=0;j<14;j++){
   const u=j/14,v=(j+1)/14,c=mix(0x5b5046,0xa5937d,u)
   f.quad(side(a,u),side(b,u),side(b,v),side(a,v),light(c,l))
  }
  f.quad(p(a,1.249,.455),p(b,1.249,.455),p(b,.985,.091),p(a,.985,.091),light(0x49301f,1.05+.34*sin(a*4)))
  if(i%20===0)f.rod(side(a,.05),side(a,.989),.009,0x625144)
 }
 ring(1.265,.46,.032,0x73665c);ring(.794,-.231,.026,0x3c3732);ring(.319,-.917,.027,0x383430)
 f.disc(0,.156,0,1.041,1.041,0x8b370e,52)
 for(let i=0;i<128;i++){
  const a=i*2.4,d=r(0,1.039)
  f.rock(...p(a,d,r(.167,.331)),.174,.107,.101,i%4?0x292524:0xeb671c,.38)
 }
 for(let i=0;i<23;i++){
  let a=TAU*r(),q=p(a,r(.21,.907),r(.29,.56)),t=p(a+PI+r(-.72,.72),r(.47,1.054),r(.27,.57))
  log(f,q,t,r(.045,.089),true)
 }
 for(let i=0;i<34;i++){
  const a=TAU*r(),b=p(a,r(.04,.52),.31),q=p(a+.38,r(.54,1.18),r(.43,.89))
  f.rod(b,q,.022,0x492d1b,.008)
  f.rod(q,[q[0]-.14,q[1]+r(.024,.22),q[2]-.06],.009,0x3a2519,.003)
 }
 for(let d of [-1,1]){
  const iron=0x665e55,x=d*1.06
  f.rod([d*.68,-.234,0],[d*1.24,-.234,0],.054,0x3c3731)
  f.rod([d*1.039,-.23,0],[d*1.093,-.23,0],.107,0x9a8874,.107,14)
  f.box(x-.041,-1.123,0,.082,.91,.08,iron)
  f.box(x-.041,-1.14,0,.091,.086,1.68,iron)
  f.box(0,-1.145,d*.795,2.11,.085,.09,iron)
  f.rod([x,-.75,0],[x,-1.066,d*.48],.03,iron)
  f.rod([1.22,-.234,0],[1.22,.52,0],.027,iron)
  f.rod([1.22,.52,0],[1.63,.52,0],.035,0x63452f)
 }
 const shell=f.mesh('Kon-Tiki flame curtain kiln')
 for(let j=0;j<10;j++){
  const fire=new Faces(13*j+8),a=j*2.4,x=r(.16,.75)*cos(a),z=r(.16,.76)*sin(a)
  for(let k=0;k<6;k++){
   const h=r(.4,1.17),angle=r(0,TAU),size=r(.067,.154)
   const P=(i,s)=>{let t=i/6;return [cos(angle)*.084+sin(7*t+a+k)*.107*t+s*size*(1-t),t*h,sin(angle)*.123+t*.121+.057*s*sin(t*PI)]}
   for(let i=0;i<6;i++){
    const c=mix(k%2?0xffda68:0xffbd2d,0xe34010,(i/6)**.72)
    fire.quad(P(i,-1),P(i,1),P(i+1,1),P(i+1,-1),c,light(c,.96))
   }
  }
  const o=fire.mesh('Flame');o.position.set(x,.33,z);shell.add(o)
 }
 const sparks=new Faces(162)
 for(let j=0;j<36;j++)sparks.rock(r(-.67,.72),r(.24,1.10),r(-.54,.59),.014,.029,.016,j%2?0xfa8c0d:0xffc237)
 const s=sparks.mesh('Sparks');shell.add(s)
 shell.userData.lightAt=time=>shell.children.forEach((o,j)=>{
  if(o===s){
   s.position.y=.46+.18*sin(time*3.6);s.rotation.y=time*.64
  }else{
   o.scale.y=.74+.21*sin(time*(4+j*.16)+j)+.11*sin(time*10.13+j)
   o.rotation.z=.096*sin(time*4+j*.83)
   o.rotation.y=j*.5+.55*cos(time*2.2+j)
  }
 })
 return shell
}
