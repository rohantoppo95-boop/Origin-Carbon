import {Faces,TAU,PI,light,mix,max,min,sin,cos,clamp,abs,noise,ease,exp,sqrt,lerp} from './geometry.js'
export function air(x,y,z,c){
 const q=clamp((-z-1)/26)
 return mix(c,0xffedd1,q*.59)
}
export const road=x=>-.55*(x-4.55)+.92*sin(max(0,-x+1)*.82)-.083*max(0,x-8)**2
export const river=x=>-14+1.7*sin(.41*x-.3)+1.9*sin(x*.19)
export function house(f,x,y,z,w,angle=.3,roof=0xbb6735){
 const h=w*.43,d=.71*w
 const p=(i,j,k)=>[x+(i*cos(angle)+k*sin(angle))*w,y+h*j,z+(-i*sin(angle)+k*cos(angle))*w]
 f.box(x,y-.01,z,w+.12,.12,d+.12,0x987b50,angle)
 f.box(x,y+.10,z,w,h-.1,d,0xf8dfa2,angle)
 const wood=0x72472d
 for(let i of [-.4,-.13,.13,.4]){
  f.box(...p(i,.12,.36),.025*w,h*.89,w*.026,wood,angle)
  f.rod(p(i,.03,.53),p(i,1,.53),.009*w,wood)
 }
 for(let i of [-.26,0,.26]){
  f.box(...p(i,i===0?.08:.39,.36),w*(i===0?.148:.124),h*(i===0?.74:.35),.025*w,0x412c1f,angle)
 }
 f.box(...p(-.506,.36,0),.026*w,h*.39,.16*w,0x62452e,angle)
 f.box(...p(.506,.36,0),.026*w,h*.39,.16*w,0x51311b,angle)
 f.box(...p(0,.055,.45),1.08*w,.055,d*.38,0xb58048,angle)
 for(const s of [1,-1]){
  const a=p(-.61,.97,.53*s),b=p(.61,.97,.53*s),c=p(.43,1.53,0),e=p(-.43,1.53,0)
  f.quad(a,b,c,e,light(roof,s===1?1.13:.78))
  f.tri(p(.61*s,.97,.53),p(.61*s,.97,-.53),p(.43*s,1.53,0),light(roof,s===1?.65:1.32))
  f.rod(a,b,w*.015,wood)
  for(let i=-10;i<=10;i++)
   f.rod(p(i*.042,.99,.53*s),p(i*.042,1.54,0),.006*w,light(roof,f.r(.74,1.2)),.005*w,3)
 }
 f.rod(p(-.45,1.53,0),p(.45,1.53,0),w*.022,wood)
 f.disc(x+w*.18,y+.015,z,w*.87,w*.54,0x756027)
}
export function tree(f,x,y,z,h,mode=0,detail=1){
 const r=f.r, bark=0x59412a,leaves=[0x608038,0x365d39,0x54772c,0x8b9033,0x446638][mode%5]
 const P=(u,v,w)=>[x+u*h,y+v*h,z+w*h],lean=r(-.068,.068)
 let fork=P(lean*.4,.34,0),top=P(lean,.78,.03)
 f.rod(P(0,0,0),fork,h*.044,bark,h*.029)
 f.rod(fork,top,h*.035,bark,h*.015)
 if(detail)f.disc(x+.16*h,y+.011,z,h*.41,h*.19,0x555326,13,-.11*h)
 for(let i=0;i<(detail===2?13:detail?8:4);i++){
  const ang=i*2.399+lean*5,wide=i===0?0:r(.16,.36),u=wide*cos(ang)+lean,v=1-wide*.8+r(-.085,.04),w=wide*sin(ang)
  const size=r(.18,.29),pt=P(u,v,w)
  if(detail&&i){
   const knuckle=P(u*.58,.47+r(-.09,.08),w*.64)
   f.rod(fork,knuckle,h*.022,bark,h*.016)
   f.rod(knuckle,pt,h*.015,bark,h*.006)
  }
  const base=mix(leaves,0xe4ca4a,clamp(.04-u*.33+(v-.68)*.27+r(-.09,.09)))
  f.rock(...pt,size*h,size*h*r(.73,1.06),size*h,base,.24,detail===2?1:0)
  if(detail===2)for(let j=0;j<15;j++){
   let a=j*2.4,b=r(-.84,.83),k=sqrt(1-b*b),s=r(.067,.122)
   const q=P(u+size*cos(a)*k,v+size*b*.86,w+size*sin(a)*k)
   let c=light(base,(1+b*.3)*r(.78,1.25))
   f.rock(...q,s*h,s*h*.83,s*h,c,.31)
   for(let l=0;l<9;l++){
    let [xx,yy,zz]=q,dx=r(-.66,.66)*s*h,dy=r(-.66,.66)*s*h,dz=r(.24,.65)*s*h
    let p=[xx+dx,yy+dy,zz+dz],l1=r(.012,.028)*h
    f.tri(p,[p[0]-l1,p[1]+l1*r(-.77,.84),p[2]],[p[0]+l1,p[1]+l1*r(-.77,.84),p[2]+.06],light(c,r(.66,1.4)))
   }
  }
 }
}
export function palm(f,x,z,h){
 const p=[x+.12*h,h,z-.14]
 f.rod([x,0,z],[x+.035*h,.5*h,z],.043*h,0x5d482f,h*.031)
 f.rod([x+.035*h,.5*h,z],p,h*.031,0x705336,h*.02)
 for(let i=0;i<12;i++){
  const a=i*2.4,up=f.r(.04,.29),w=f.r(.32,.53)
  const q=(t,b)=>[p[0]+h*(w*cos(a)*t-b*sin(a)),p[1]+h*(up*1.85*t-(up+.17)*t*t-abs(b)*.55),p[2]+h*(w*sin(a)*t+b*cos(a))]
  let c=i%2?0x617732:0x376236
  for(let j=0;j<8;j++)for(let s of [-1,1]){
   let t=j/8,k=s*.046*sin((t+.04)*PI)
   f.tri(q(t,0),q(t+.125,0),q(t+.22,k),light(c,.67+f.r(.18,.59)))
   f.tri(q(t,0),q(t+.22,k),q(t+.08,k),light(c,f.r(.65,1.3)))
  }
 }
}
export function sheaf(f,x,y,z,s){
 let r=f.r
 const p=(t,a,rad)=>[x+rad*s*cos(a),y+s*t,z+rad*s*sin(a)]
 for(let j=0;j<55;j++){
  const a=j*2.4,k=r(.2,.36),c=mix(0xba6424,0xfcd46a,r())
  const b=p(.58,a,.13)
  f.tri(p(0,a,k),p(0,a+.36,k),b,light(c,.75));f.tri(p(0,a+.36,k),p(.58,a+.36,.13),b,c)
  const t=r(.84,1.17)
  f.tri(p(t,a,k*.46),p(t-.05,a+.36,k*.45),b,c)
  f.tri(b,p(.58,a+.36,.13),p(t-.05,a+.36,k*.45),light(c,1.11))
 }
 f.rod([x,y+s*.51,z],[x,y+s*.59,z],s*.17,0x966231,s*.165,9)
}
function fences(f,x1,x2,d){
 const post=x=>[x,0,road(x)+d]
 let p
 for(let x=x1;x<x2;x+=1.43){
  const a=post(x),b=[x+f.r(-.07,.08),f.r(.65,.95),a[2]]
  f.rod(a,b,.054,0x86613a,.041)
  if(p)for(let t of [.34,.7]) f.rod([p[0],t*p[1],p[2]],[x,t*b[1],a[2]],.029,0xb68042,.022,4)
  p=b
 }
}
function farmland(scene,lite){
 const f=new Faces(362),r=f.r
 for(let x=-50;x<50;x+=2)for(let z=-36;z<15;z+=2)
  f.quad([x,-.023,z],[x+2,-.023,z],[x+2,-.023,z+2],[x,-.023,z+2],0xb4a63e)
 for(let i=0;i<11;i++)for(let j=0;j<23;j++){
  let x=j*4.2-44,z=-34+i*4.2
  let col=[0xb3b743,0x929735,0xa7ac3e,0xe4b543,0xc09727,0xa4a63e,0x959035][floorRand(r,7)]
  f.box(x,-.17,z,4.19,.148,4.13,col)
  for(let k=-3;k<=3;k++)f.quad([x-1.98,-.016,z+.51*k],[x+1.94,-.016,z+.51*k],[x+1.94,-.016,z+.51*k+.09],[x-1.98,-.016,z+.51*k+.09],light(col,.8))
 }
 // Fields following a wide meander, bordered by earth embankments.
 for(let i=-80;i<80;i++){
  let x=i*.5,x2=x+.5
  const edge=(x,m,b=0)=>[x,.014+b,river(x)+m*(1.29+.5*sin(x*.54))]
  f.quad(edge(x,-1.22),edge(x2,-1.22),edge(x2,1.22),edge(x,1.22),0xd2ba69)
  f.quad(edge(x,-1,.01),edge(x2,-1,.01),edge(x2,1,.01),edge(x,1,.01),mix(0x559ea0,0x98cdc0,(1+sin(x*.41))*.5))
  for(let j=0;j<5;j++){
   const z=river(x)+r(-.8,.8),len=r(.03,.72)
   f.tri([x,.039,z],[x+len,.039,z+.046],[x+.17,.039,z+.085],r()<.5?0xfff6b9:0xd8e9c2)
  }
 }
 // Irregular clustered groves leave the river visible.
 for(let i=0;i<96;i++){
  const x=r(-36,40),z=r(-27,-17)
  if(abs(z-river(x))<2||abs(x)<11)continue
  tree(f,x,0,z,r(.85,3.4),i,0)
 }
 for(let i=0;i<7;i++)house(f,10+i*2.43,0,-18+r(-.41,.43),r(1.94,3.2),r(-.39,.39),i%2?0xc95c32:0x786045)
 for(let i=0;i<16;i++){
  let x=-15+i*.74,z=-8+r(-1,1)
  tree(f,x,0,z,r(1,2.5),i,0)
 }
 house(f,10.83,.01,-9.6,3.15,.37,0xbc6031)
 house(f,12.4,.01,-8.9,2.57,-.24,0x875039)
 house(f,-6.6,.01,-6.4,3.4,-.32,0xb2622c)
 tree(f,7.47,0,-10.8,2.32,4)
 tree(f,9.47,0,-10,4.68,1)
 tree(f,-9.42,0,-6.48,4.26,0)
 tree(f,-4.19,0,-6.58,2.08,2)
 for(const [x,z,h] of [[4.31,-11.11,3.23],[5.1,-11.25,4.18],[9.6,-12.3,4.27],[-5,-7.7,3.93],[-5.8,-8,4.21]])palm(f,x,z,h)
 tree(f,10.63,0,-3.74,5.38,4,lite?1:2)
 tree(f,13.28,0,-3,6.69,2,1)
 tree(f,-13.78,0,-3.6,5,2,1)
 tree(f,-12,0,1.29,6.16,1,lite?1:2)
 for(let i=0;i<15;i++){
  let x=r(5.7,11.4),z=r(-6,-5.3)
  f.rock(x,.2,z,r(.19,.45),r(.35,.76),.48,i%3?0x657b1d:0x3c6629)
 }
 // A travelled earthen road, with a pair of sunken wheel ruts.
 for(let x=-25;x<=13.5;x+=.22){
  const p=(x,z,h)=>[x,h,road(x)+z]
  for(const [a,b,h,c] of [[-2.54,2.46,.007,0xb59442],[-2.06,2.10,.014,0xc7954d],[-1.72,1.83,.016,0xe3b972],[-1.08,-.76,.018,0xd4a35e],[.84,1.21,.018,0xcf9b52],[-.18,.26,.019,0xe0af5e]]){
   let k=v=>v+r(-.085,.085)
   f.quad(p(x,k(a),h),p(x+.22,k(a),h),p(x+.22,k(b),h),p(x,k(b),h),light(c,r(.977,1.022)),light(c,r(.977,1.022)))
  }
  if(x>-12&&x<15){
   for(let i=0;i<8;i++){
    const z=r(-2.38,2.38),len=r(.014,.23),c=light(0xe0ac5f,r(.78,1.22))
    f.tri(p(x,z,.023),p(x+len,z-.55*len+.03,.023),p(x,z+r(.024,.14),.023),c)
   }
   if(r()>.45)f.rock(...p(x,r()>.5?r(1.5,2.3):r(-2.36,-1.54),.02),r(.04,.15),r(.025,.074),.079,0xb59261)
  }
 }
 fences(f,6.7,15,-2.45);fences(f,-13,-2,-2.3)
 for(const [x,z,s] of [[-3.24,.95,1.13],[-2.6,.8,1.06],[-3.99,1.1,.96],[8.39,-4.15,1.18],[9,-4.36,1.04]])sheaf(f,x,0,z,s)
 scene.add(f.mesh('The Dooars',air))
}
const floorRand=(r,n)=>(r()*n)|0
export function field(scene,lite){
 farmland(scene,lite)
 const f=new Faces(30),r=f.r
 // Rows of grain lean in the same wind. Each ear and blade has a real tip in space.
 for(let i=0;i<(lite?13500:26500);i++){
  const x=r(-14,16),z=r(-10.6,10.4),d=abs(z-road(x))
  if(d<(z>road(x)?2.59:2.18)+r(-.16,.22)||abs(z-river(x))<1.83||(z< -5.7&&x>6.32&&x<12.5))continue
  const near=z>1.73,mid=z>-4.65,green=(x+z*.7>5.2&&z<-4.7)||(z<-7.6&&x<1.93)
  let n=noise(x*.6,z*.8),v=r()
  let H=(.35+.21*n+r(-.11,.14))*clamp((d-1.69)*1.2,.19,1.2)
  const lit=clamp(noise(x*1.8,z*2)*.64+n*.42+.28*(v-.41))
  const stem=mix(green?0x364b16:0x79600c,green?0x83a43a:0xd39c1f,lit)
  const straw=mix(green?0x758527:0xb57814,green?0xc5cc58:0xffdc63,clamp(lit+r(-.06,.39)))
  const lean=.03+.16*(n-.33)+r(-.11,.11),W=mid?.018:.069,bend=mid?.048:0
  f.tri([x-W,0,z],[x+W,0,z],[x+lean,H,z+.02],stem,0,0,bend)
  if(near||mid&&v<.54){
   for(let j=0;j<(near?3:2);j++){
    let t=(j%2?1:-1)*r(.14,.34)*H
    f.tri([x,.07,z],[x+t*.42,.42*H,z+.025],[x+t,H*r(.52,1.08),z+r(-.16,.16)],light(stem,r(.82,1.25)),0,bend*.5,bend)
   }
  }
  const k=r(.045,.14),h=r(.03,.12),w=near?.023:.052
  const a=[x+lean,H-.16,z],b=[x+lean+k*.29,H+w,z],c=[x+lean+k,H+h*.28,z],p=[x+lean+k*.21-w,H,z-.012]
  f.tri(a,b,p,straw,bend*.71,bend,bend);f.tri(b,p,c,light(straw,1.053),bend,bend,bend)
  if(near&&v<.55){
   for(let j=0;j<4;j++){
    const dx=x+lean+k*j*.21,dy=H+h*(.42-.05*j*j)
    f.tri([dx,dy,z],[dx+.031,dy+.025,z],[dx+.026,dy-.067,z+.018],light(straw,r(.83,1.19)),bend,bend,bend)
   }
  }
 }
 scene.add(f.mesh('A ripening crop',(x,y,z,c)=>{
  let top=mix(0x493f0e,c,clamp(.40+y*1.25))
  const shadow=ease((z-3)/4.3)
  return air(x,y,z,mix(top,mix(0x303808,c,.37),shadow))
 }))
}
