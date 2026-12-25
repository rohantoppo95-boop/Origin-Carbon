import * as T from 'three'
import {Faces,light,mix,PI,TAU,sin,cos,abs,max,clamp} from './geometry.js'
import {tree,house,sheaf} from './farm.js'
// Study models use their own scale, independent from the valley camera.
function straw(f){
 const r=f.r
 for(let i=0;i<240;i++){
  let a=i*2.4,s=r(.04,.43)
  const q=(h,k)=>[cos(a)*s*k,h,sin(a)*s*k]
  const base=q(r(-1.25,-1),1.48),neck=q(-.35,.62),top=q(r(.68,1.31),1.24)
  const c=mix(0x9e5b13,0xfcd878,r())
  f.rod(base,neck,.022,c,.016,3)
  f.rod(neck,top,.016,c,.011,3)
  if(i%2===0){
   const p=[top[0]*1.3,top[1]+.16,top[2]*1.3],b=[top[0]*1.55,top[1]+.08,top[2]*1.55]
   f.rod(top,p,.018,c,.028,4)
   f.rod(p,b,.028,light(c,1.1),.006,4)
  }
 }
 for(let j=0;j<8;j++)f.rod([0,-.5+.034*j,0],[0,-.466+.034*j,0],.315,j%2?0xb07b42:0x966131,.313,18)
}
function kiln(f){
 const p=(a,s,h)=>[cos(a)*s,h,sin(a)*s]
 for(let i=0;i<36;i++){
  const a=TAU*i/36,b=a+TAU/36
  const col=light(0x485153,.83-sin(a)*.08-cos(a)*.39+f.r(-.06,.06))
  f.quad(p(a,.63,-.76),p(b,.63,-.76),p(b,1.43,.47),p(a,1.43,.47),col)
  f.rod(p(a,1.43,.47),p(b,1.43,.47),.055,0x8a8b7b)
  f.rod(p(a,.66,-.76),p(b,.66,-.76),.052,0x505255)
  if(i%6===0)f.rod(p(a,.61,-.75),p(a,1.44,.478),.035,0x70726d)
  if(i%12===0)f.rod(p(a,.81,-.95),p(a,.83,-.4),.077,0x44453f)
 }
 f.disc(0,.24,0,1.285,1.285,0x221d18,36)
 for(let i=0;i<175;i++){
  let a=i*2.4,s=f.r(.03,1.14),c=i%5?0x3d3026:0xe16018
  f.rock(...p(a,s,f.r(.26,.38)),.19,.104,.17,c,.43)
 }
 const flame=new Faces(84)
 for(let i=0;i<38;i++){
  const a=i*2.4,s=f.r(.08,.99),h=f.r(.55,1.34)-s*.16
  flame.rod(p(a,s,.36),p(a+.34,s*.83,h),f.r(.055,.16),i%3?0xf18124:0xffca3a,.003,5)
 }
 return flame.mesh("Kiln light")
}
function char(f){
 const r=f.r
 // A magnified broken stalk. Long, ridged walls and hollow channels at the ends.
 function chip(x,y,z,angle,lean,size,N=12){
  const u=cos(angle),v=sin(angle),c=cos(lean),s=sin(lean)
  function p(a,b,d){
   const i=a*c+d*s,k=d*c-a*s
   return [x+size*(i*u-b*v),y+size*(b*u+i*v),z+size*k]
  }
  let line=[]
  for(let i=0;i<N;i++){
   let a=i*TAU/N,d=r(.95,1.12)
   line.push([cos(a)*.395*d,sin(a)*.35*d])
  }
  const ends=[r(.73,.86),r(.72,.89)]
  for(let index=0;index<2;index++){
   const sign=1-index*2
   for(let i=0;i<N;i++){
    let j=(i+1)%N
    const piece=(i,rad,b)=>p(line[i][0]*rad,b,line[i][1]*rad)
    const end=sign*ends[index],w=sign*.03
    f.quad(piece(i,1,end),piece(j,1,end),piece(j,.73,end-w),piece(i,.73,end-w),index?0x232323:0x676665)
    f.quad(piece(i,.73,end-w),piece(j,.73,end-w),piece(j,.7,0),piece(i,.7,0),i%2?0x121313:0x242526)
    f.tri(piece(i,.7,0),piece(j,.7,0),p(0,0,0),0x181514)
   }
  }
  for(let i=0;i<N;i++){
   let j=(i+1)%N
   const face=(t,d,b)=>p((line[i][0]+(line[j][0]-line[i][0])*t)*d,b,(line[i][1]+(line[j][1]-line[i][1])*t)*d)
   for(let k=0;k<5;k++){
    const start=k/5,end=(k+.975)/5,h=r(.80,1.06),l=-ends[1]-r(.044,.22),u=ends[0]+r(.01,.21)
    let base=light(0x47494a,r(.48,1.28)*(.79-.34*cos(i*TAU/N)))
    let t=l
    while(t<u){
     const L=Math.min(u,t+r(.24,.75))
     const middle=(start+end)*.5
     for(let side of [start,end]){
      const a=face(side,.98,t),b=face(middle,h+.072,t+.006),c=face(middle,h+.072,L-.01),d=face(side,.98,L)
      f.quad(a,b,c,d,light(base,side===start?.8:1.13),base)
      f.quad(a,b,face(middle,.84,t+.03),face(side,.86,t+.03),0x181819)
     }
     f.quad(face(start,.98,L),face(end,.98,L),face(end,.76,L-.03),face(start,.76,L-.03),light(base,1.41))
     t=L+.009
    }
   }
  }
 }
 chip(0,0,0,-.49,.21,1.11,22)
 chip(-.69,.32,-.25,.46,-.37,.62)
 chip(.6,-.34,.16,-.92,-.12,.47)
 chip(-.56,-.69,.47,-.28,-.42,.35)
 for(let i=0;i<62;i++){
  let a=i*2.4,x=cos(a)*r(.88,1.47),y=r(-1.18,1.22),z=sin(a)*r(.68,1.31),k=r(.017,.082)*(i%6?1:1.93)
  f.rock(x,y,z,k*.62,k*1.26,k*.64,i%3?0x343737:0x262729,.36)
 }
}
function soil(f){
 const r=f.r
 for(let i=0;i<4;i++){
  f.box(0,-1+i*.41,0,2.28,.415,2.21,[0xc68a52,0x99552c,0x78472b,0x51321b][i])
  for(let j=0;j<235;j++){
   const x=r(-1.095,1.095),z=r(-1.05,1.06),s=r(.025,.088),y=-.9+i*.41+r(-.05,.257)
   const c=light([0xe7a659,0xaf6128,0x9a632d,j%2?0x1a1d1d:0x724021][i],r(.76,1.29))
   f.rock(...(j%2?[x,y,j%4===1?1.097:-1.097]:[j%4===2?-1.136:1.136,y,z]),s,s*.78,s,c)
  }
 }
 for(let i=0;i<440;i++){
  const x=r(-1.13,1.13),z=r(-1.07,1.07),s=r(.016,.097)
  f.rock(x,.643,z,s,.042,s,i%2?0x292723:0x714629)
 }
 for(let a of [-.72,0,.72])for(let b of [-.64,.02,.68]){
  let c=f.r(.46,.79)
  f.rod([a,.64,b],[a,1.12,b],.014,0x62831b,.009)
  for(let j=0;j<11;j++){
   const t=j*2.4,lean=r(.20,.5),ht=c*(1-lean)+.03*j,clr=mix(0x40631b,0xb0bc39,r())
   const tip=(k,w)=>[a+cos(t)*lean*k*k-w*sin(t),.64+ht*k+.17*sin(k*PI)-.17*Math.abs(w),b+sin(t)*lean*k*k+w*cos(t)]
   for(let d=0;d<6;d++){
    let k=d/6,l=(d+1)/6
    for(const side of [-1,1]){
     let width=k=>side*.048*sin(k*PI)
     f.quad(tip(k,0),tip(k,width(k)),tip(l,width(l)),tip(l,0),light(clr,.8+d*.062+side*.119))
    }
   }
  }
 }
}
function clusters(f,count){
 const positions=[[0,0],[-1.54,-.23],[-.37,-1.38],[1.47,.35],[.47,1.42]]
 for(let i=0;i<count;i++){
  const [x,z]=positions[i],y=-.38
  const w=1.09
  f.box(x,y-.24,z,w,.26,w,0x895329)
  f.box(x,y,z,w,.06,w,0x899921)
  for(let j=0;j<7;j++)f.box(x-.47+j*.146,y+.06,z,.124,.063,.98,j%3?0xd8ac32:0xa9b532)
  house(f,x+.16,y+.111,z-.27,.49,.12)
  tree(f,x-.29,y+.14,z-.22,.427,1,0)
  tree(f,x-.13,y+.14,z-.32,.575,0,0)
  for(let j=0;j<12;j++)f.box(x-.46+f.r(0,.84),y+.12,z+f.r(.03,.45),.046,.11,.059,0xffde69)
  if(i)for(let j=0;j<12;j++){
   const t=j/12
   f.rock(x*t,.16+.59*sin(PI*t),z*t,.029,.029,.029,0xdc8723,.05)
  }
  f.rod([x+.39,y+.09,z+.24],[x+.39,.44,z+.24],.011,0x473827)
  f.tri([x+.39,.46,z+.24],[x+.59,.39,z+.24],[x+.39,.33,z+.24],0xe96a1b)
 }
}
export function study(name){
 const f=new Faces(926)
 if(name==='straw')straw(f)
 const fire=name==='kiln'?kiln(f):null
 if(name==='char')char(f)
 if(name==='soil')soil(f)
 if(name==='plot'||name==='cluster')clusters(f,name==='plot'?1:5)
 const obj=f.mesh(name)
 if(fire){
  obj.add(fire)
  fire.geometry.translate(0,-.36,0)
  fire.position.y=.36
 }
 obj.rotation.set(.31,.47,.03);obj.userData.dynamic=true
 return obj
}
