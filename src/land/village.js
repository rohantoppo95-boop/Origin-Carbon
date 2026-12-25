import {Faces,PI,TAU,sin,cos,mix,light,abs} from './geometry.js'
import {tree,palm,house,river,sheaf} from './farm.js'

const bark=0x67412a,bamboo=0xd09950,post=0x815330
export function reeds(f,x,z,s=1){
 const r=f.r
 for(let i=0;i<11;i++){
  const a=i*2.4,h=s*r(.18,.66),w=s*r(.07,.27),dx=cos(a)*w,dz=sin(a)*w
  const c=mix(0x365721,0x8ca232,r()),b=[x+dx*.42,h*.79,z+dz*.42],d=[b[0]-.04,h*.76,b[2]+.021]
  f.tri([x,.02,z],b,d,c,0,.012,.012);f.tri(d,b,[x+dx,h,z+dz],light(c,1.2),.012,.012,.04)
 }
}
const mx=1.19,mz=-13.38,my=1.31
export function waterwheel(){
 const f=new Faces(700),N=18
 const p=(k,r,z)=>[r*cos(k*TAU/N),r*sin(k*TAU/N),z]
 for(let s of [-1,1]){
  for(let i=0;i<N;i++){
   let z=.33*s
   for(let r of [1.14,1.32]){
    const a=p(i,r,z),b=p(i+1,r,z)
    f.rod(a,b,.048,i%2?0x8e562a:0x9d5e2a,.048,6)
    f.rod(p(i,r,z),p(i,r,z+.043*s),.024,0x494441)
   }
   if(i%2===0){
    f.rod(p(i,.11,z),p(i,1.32,z),.065,0xb57942,.042,6)
    f.rod(p(i,.72,z),p(i+1,1.12,z),.033,0x9d6737)
    f.rod(p(i,.72,z),p(i-1,1.12,z),.033,0x976333)
   }
   f.quad(p(i,1.32,z),p(i+1,1.32,z),p(i+1,1.14,z),p(i,1.14,z),light(bamboo,.8+.27*sin(i*TAU/N)))
   if(s===1)f.quad(p(i,1.13,.37),p(i,1.34,.37),p(i,1.34,-.37),p(i,1.13,-.37),light(0xa66730,.86+.14*sin(i*TAU/N)))
  }
  f.rod([0,0,0],[0,0,s*.46],.212,post,.17,12)
 }
 const rot=f.mesh('Waterwheel')
 rot.userData.dynamic=true;rot.position.set(mx,my,mz)
 return rot
}
export function crossing(f,lite){
 const r=f.r
 // A short bamboo footbridge, pegged handrails and timber abutments.
 const x=-1.04,z=-15.52
 for(let i=-10;i<=10;i++){
  const Z=z+.24*i,Y=.19+.124*cos(i/7)
  f.box(x,Y,Z,1.77,.085,.23,light(0xb97c43,r(.8,1.26)),r(-.016,.016))
  for(const k of [-1,1]){
   let X=x+.80*k
   f.rod([X,0,Z],[X,Y+.103,Z],.045,post)
   if(i%4===2||i%4===-2){
    f.rod([X,-.15,Z],[X,Y+.92,Z],.05,bark,.043)
    if(i!==10)for(let h of [.46,.81]){
     const next=.19+.124*cos((i+4)/7)
     f.rod([X,Y+h,Z],[X,next+h,Z+.96],.035,bamboo,.035,7)
     f.rod([X,Y+h-.055,Z],[X,Y+h+.055,Z],.064,0xd7b371)
    }
   }
  }
 }
 for(let j of [-1,1]){
  let Z=mz+j*.59
  for(let s of [-1,1]){
   f.rod([mx+.6*s,-.07,Z],[mx,my+.04,Z],.084,post,.06)
   f.rock(mx+.57*s,.065,Z,.26,.18,.22,0x8a826e)
  }
  f.rod([mx-.41,.68,Z],[mx+.41,.68,Z],.046,bamboo)
 }
 f.rod([mx,my,mz-.88],[mx,my,mz+.79],.091,0x432c20,.083,9)
 f.rod([mx,my,mz+.79],[mx,my,mz+.82],.057,0xcfa363,.05,10)
 for(let j=-27;j<37;j++){
  const X=j*.28,Z=river(X),d=1.29+.5*sin(X*.54)
  if(abs(X+1)<1.1)continue
  for(let s of [-1,1]){
   if(s===1&&abs(X-1.3)<1.46)continue
   reeds(f,X,Z+s*d*1.24,r(.6,1.52))
   f.rock(X,.051,Z+s*d*1.08,r(.09,.26),r(.064,.166),r(.11,.31),mix(0x6a6855,0xb6b19b,r()))
  }
 }
 for(let j=0;j<64;j++){
  let a=r(-1,1),X=mx+a,Z=mz+r(-.5,.51)
  f.tri([X,.058,Z],[X+.166,.058,Z+.038],[X,.096,Z-.014],0xfdf8ca)
 }
 // A low wooden fishing boat moored on the bend.
 const bank=river(6.1)
 const pt=(t,s,k)=>[6.1+1.7*t, .06+.36*k+.29*t*t,bank-.41*t+s*(1-Math.pow(t,4))*(.32+.18*k)]
 for(let i=-9;i<9;i++){
  let a=i/9,b=(i+1)/9
  for(let k of [-1,1]){
   f.quad(pt(a,k,0),pt(b,k,0),pt(b,k,1),pt(a,k,1),k===1?post:0x563421)
   f.rod(pt(a,k,1),pt(b,k,1),.036,bamboo)
  }
  f.quad(pt(a,-1,0),pt(a,1,0),pt(b,1,0),pt(b,-1,0),bark)
  if(i%5===0)f.rod(pt(a,-1,.82),pt(a,1,.82),.065,bamboo)
 }
 f.rod(pt(-.65,.45,1),pt(.53,-1.65,1),.03,0xc39149)
 f.rod(pt(.53,-1.65,1),pt(.68,-2.38,.67),.085,0x976231)
 for(let i=0;i<18;i++){
  const X=r(-8,9),Z=r(-18.36,-16.7)
  if(abs(X+1)<1.32||abs(Z-river(X))<1.87)continue
  f.rock(X,.25,Z,r(.35,.74),r(.26,.65),r(.31,.77),mix(0x446e2c,0x97a141,r()),.21,1)
 }
}
export function corn(f,x,z,s,lite){
 const r=f.r,h=s*r(1.33,1.73),c=mix(0x43701e,0x96ab30,r()),rot=r(0,6.28)
 f.tri([x-.042,0,z],[x+.043,0,z],[x+.03,h,z],light(c,.8),0,0,.043)
 const count=lite?6:9
 for(let j=0;j<count;j++){
  const a=rot+j*2.45,t=.135+j*.73/count,w=s*r(.34,.59)
  const P=(u,v,k)=>[x+.03*t+w*(u*cos(a)-v*sin(a)),h*(t+k),z+w*(u*sin(a)+v*cos(a))]
  const base=P(0,0,0),l=P(.48,-.12,.151),m=P(.46,0,.18),p=P(.48,.12,.151),tip=P(1,0,r(.018,.18)),col=light(c,.65+t*.57+r(-.14,.22))
  f.tri(base,l,m,col,0,.02,.02);f.tri(base,m,p,light(col,1.12),0,.02,.02)
  f.tri(l,tip,m,light(col,1.13),.02,.065,.02);f.tri(m,tip,p,light(col,.89),.02,.065,.02)
 }
 for(let i=-1;i<=1;i++)f.tri([x,h*.92,z],[x+.031,h*.92,z],[x+i*.13,h*(1.12-.06*abs(i)),z+i*.065],0xd9b550,.035,.035,.068)
 if(r()<.6)f.tri([x,h*.49,z+.035],[x+.105,h*.64,z+.045],[x+.081,h*.72,z+.03],0xeab334,.024,.044,.053)
}
export function scarecrow(f,x,z){
 const r=f.r,crimson=0xb54c27
 f.rod([x,0,z],[x,2.6,z],.049,bark)
 f.rod([x-1.16,1.81,z],[x+1.13,2.03,z],.032,bark)
 const pt=(s,w,h,k)=>[x+s*w,h+s*w*.105,z+k]
 for(let s of [-1,1]){
  for(let k of [-1,1]){
   f.quad(pt(s,.01,2.02,k*.13),pt(s,.28,2.01,k*.09),pt(s,.38,1.16,k*.16),pt(s,.01,1.23,k*.18),crimson,0xbd5b32)
   f.quad(pt(s,.24,2.01,k*.095),pt(s,.92,2.06,k*.07),pt(s,.91,1.72,k*.09),pt(s,.22,1.63,k*.11),crimson,0x91381d)
   for(let j=0;j<4;j++){
    let w=.09*j
    f.rod(pt(s,w,2.01,.14),pt(s,w*1.28,1.2,.18),.009,0xe18e50)
    f.rod(pt(s,.29+.16*j,2.03,.097),pt(s,.27+.16*j,1.69,.125),.009,0xec9557)
   }
  }
  for(let j=0;j<16;j++)f.tri(pt(s,.91,1.88,0),pt(s,.9,1.78,.018),pt(s,r(1,1.2),r(1.69,1.94),r(-.09,.11)),light(bamboo,r(.86,1.27)))
 }
 f.rock(x,2.21,z,.233,.26,.235,0xe8c47a,.04,1)
 f.rod([x,2.35,z],[x,2.58,z],.51,0xd4a547,.14,24)
 f.rod([x,2.34,z],[x,2.37,z],.50,0x855223,.51,24)
 for(let s of [-1,1])f.rock(x+s*.073,2.22,z+.211,.022,.026,.018,0x281a15)
 f.rod([x,1.97,z],[x,2.06,z],.168,0x397269,.147,11)
 f.tri([x,2.04,z+.16],[x+.11,1.97,z+.18],[x+.56,1.49,z+.27],0x2c685a,0,0,.081)
}
export function baskets(f,x,z,s,charcoal){
 const r=f.r,p=(a,t,w=0)=>[x+s*cos(a)*(.25+.185*t+w),.023+s*t,z+s*sin(a)*(.25+.185*t+w)]
 f.disc(x+.093,.025,z,.41*s,.29*s,0x714623)
 for(let j=0;j<12;j++){
  let a=j*.039
  f.rod([x,.021+a*s,z],[x,.021+(a+.04)*s,z],s*(.246+.185*a),j%2?0xc48840:0xb57632,s*(.245+.185*(a+.047)),20)
 }
 f.disc(x,.021+.474*s,z,.317*s,.317*s,0x624322,20)
 for(let j=0;j<20;j++){
  let a=j*PI/10
  f.rod(p(a,0),p(a,.47),s*.012,0xe8b664)
  f.rod(p(a,.47),p(a+PI/10,.47),s*.026,0xf7bd69)
 }
 for(let j=0;j<94;j++){
  let a=j*2.4,d=r(0,.287),h=.479+.174*(1-d/.287)+r(-.022,.024)
  f.rock(x+cos(a)*s*d,.023+h*s,z+sin(a)*s*d,.055*s,.047*s,.063*s,light(charcoal?0x38362f:0xffce49,r(.68,1.35)),.32)
 }
}
export function haystack(f,x,z,s){
 const r=f.r,P=(a,t,k)=>[x+cos(a)*k*s,.03+t*s,z+sin(a)*k*s]
 f.disc(x+.19,.024,z,1.05*s,.91*s,0x876638)
 for(let j=0;j<4;j++){
  const h=[0,.52,1,1.4,1.86],width=[.79,.88,.76,.44,.071]
  f.rod(P(0,h[j],0),P(0,h[j+1],0),s*width[j],0xc8892e,s*width[j+1],19)
  for(let k=0;k<144;k++){
   const a=k*2.4,w=width[j]+r(.003,.113),u=width[j+1]+r(-.01,.043),Y=h[j]+r(-.09,.09)
   const b=P(a,Y,w),c=P(a+.072,Y+r(-.12,.04),w+.024),d=P(a+.022,h[j+1],u)
   f.tri(b,c,d,light(mix(0x9e591d,0xffce53,r()),.94-.26*cos(a)),.021,.02,0)
  }
 }
 f.rod(P(0,1.7,0),P(0,2.04,0),s*.04,bark)
}
export function cow(f,x,z,s,col){
 const p=(a,b,c)=>[x+a*s,b*s,z+c*s],q=(a,b,c,u,v,w,C,detail=1)=>f.rock(...p(a,b,c),u*s,v*s,w*s,C,.04,detail)
 const hoof=0x463426
 f.disc(x+.25,.031,z,1.31*s,.52*s,0x836136,20,-.13)
 q(0,.97,0,.93,.48,.432,col,2)
 q(-.49,1.26,0,.31,.32,.297,col)
 q(.57,1.04,0,.44,.435,.39,col)
 for(let k of [-1,1])for(let j of [-1,1]){
  const a=k*.635+j*.057,b=k*.63-j*.064,c=j*.226
  q(a,.759,c,.178,.34,.162,col)
  f.rod(p(a,.86,c),p(b,.37,c),.139*s,col,.071*s,8)
  f.rod(p(b,.38,c),p(a,.12,c),.078*s,col,.064*s,8)
  q(a-.025,.078,c,.112,.079,.085,hoof)
 }
 f.rod(p(-.47,1.19,0),p(-.994,1.01,.119),.355*s,col,.249*s,13)
 q(-1.079,1.112,.2,.245,.31,.255,col)
 q(-1.199,.941,.31,.198,.25,.203,col)
 q(-1.31,.809,.424,.168,.113,.176,hoof)
 for(let j of [-1,1]){
  q(-1.18+.099*j,1.123,.357+.06*j,.04,.037,.04,0x271912)
  q(-1.04+.124*j,1.184,.21+.279*j,.145,.062,.153,light(col,.73))
  let b=p(-.976+.183*j,1.5,.18+.25*j)
  f.rod(p(-1.064+.086*j,1.29,.18+.134*j),b,.062*s,hoof,.036*s)
  f.rod(b,p(-1.002+.156*j,1.67,.145+.27*j),.036*s,0x8f7952,.004*s)
  f.rod(p(-1.31+.103*j,.887,.362+j*.1),p(-1+.146*j,1.247,.21+j*.199),.017*s,0xae391e)
 }
 f.rod(p(-.872,1.25,.012),p(-.834,.82,.01),.293*s,0x9c331c,.24*s,12)
 q(-.86,.749,.164,.078,.103,.082,0xe6a836)
 f.rod(p(.871,1.19,.06),p(1.14,.42,.18),.033*s,col,.023*s)
 q(1.14,.414,.19,.065,.131,.038,hoof)
}
export function barn(f,x,z){
 f.disc(x,.025,z,3.66,2.38,0x825b34)
 for(let j=-1;j<=1;j++)for(let k of [-1,1]){
  const a=x+2.52*j,b=z+1.57*k
  f.rod([a,0,b],[a,2.37,b],.097,post,.08)
  f.rod([a,2.31,b],[a,3.22,z],.092,post)
  if(j<1)f.rod([a,2.28,b],[a+2.52,2.28,b],.065,bamboo)
  if(j!==0)for(let h of [.48,.91])f.rod([a,h,z-1.57],[a,h,z+1.57],.044,bamboo)
 }
 for(let k of [-1,1]){
  for(let i=0;i<44;i++){
   let a=x-2.94+i*.134,b=a+.136,y=2.19+f.r(-.04,.04)
   f.quad([a,y,z+1.86*k],[b,y,z+1.86*k],[b,3.25,z],[a,3.25,z],light(0xa0552a,f.r(.73,1.28)))
  }
 }
 for(let i=0;i<31;i++)f.box(x-2.5+i/6,.1,z-1.62,.152,2.16,.055,light(post,f.r(.67,1.22)))
 f.rod([x-2.97,3.245,z],[x+2.97,3.245,z],.088,bark)
}
export function workshop(f,lite){
 const r=f.r
 f.rod([2.09,.06,-54.7],[2.09,.081,-54.7],1.68,0x89725c,1.66,21)
 for(let i=0;i<10;i++){
  const a=i*PI/5
  let x=2.09+1.65*cos(a),z=-54.7+1.65*sin(a)
  f.box(x,.078,z,1.01,.077,.17,light(0xbb9375,r(.82,1.15)),-a-PI/2)
 }
 f.rod([2.09,.021,-54.7],[2.09,.063,-54.7],1.76,0x997e64,1.74,21)
 f.disc(2.29,.086,-54.72,1.03,.69,0x574531)
 for(let j=0;j<6;j++){
  sheaf(f,-2.51+j*.37,.023,-55.96+sin(j*2.46)*.51,r(.89,1.36))
  sheaf(f,4.79+j*.41,.023,-57.13+sin(j*2.4)*.38,r(.94,1.36))
 }
 for(let j=0;j<13;j++){
  let x=4.64+(j%5)*.15,y=.11+Math.floor(j/5)*.14
  f.rod([x,y,-53.44],[x+.65,y,-55.87],.083,0x905e32,.057)
  f.rod([x,y,-53.44],[x,y,-53.422],.081,0xe0af68,.078)
 }
 // A galvanised quenching tub, hoop handles, a shovel and a tray of finished char.
 const dark=0x43534a
 f.rod([-.44,.02,-55.71],[-.44,.97,-55.71],.46,0x7e9689,.49,20)
 f.disc(-.44,.982,-55.71,.473,.473,0x80c9bf,20)
 for(let h of [.086,.37,.74,.942])f.rod([-.44,h,-55.71],[-.44,h+.043,-55.71],.501,dark,.501,20)
 f.rod([4.347,.18,-54.4],[4.61,1.71,-54.32],.027,bamboo,.029,8)
 f.box(4.32,.022,-54.4,.265,.34,.057,dark)
 baskets(f,.292,-53.15,.98,true)
 for(let i=0;i<26;i++)f.rock(r(.5,.94),.059,r(-53.37,-52.91),.081,.048,.068,0x37372e,.39)
 tree(f,7.1,.02,-55.66,5.63,1,lite?1:2)
 tree(f,-5.83,0,-54.27,4.78,4,1)
 house(f,7.7,.02,-59.13,4.63,-.31,0x957554)
 palm(f,5.4,-62.22,5.47)
}
function tomato(f,x,z,h,fruit){
 const r=f.r
 f.rod([x,.16,z],[x,h,z],.024,0x447220,.011)
 for(let i=0;i<10;i++){
  let a=i*2.4,t=.23+(h-.18)*i/11,w=.19+.16*r(),v=r(.15,.31)
  const b=[x+cos(a)*w,t+v,z+sin(a)*w],m=[x+cos(a)*.17,t+v*.57,z+sin(a)*.17]
  let c=mix(0x235524,0x93b02d,r())
  for(let s of [-1,1]){
   const l=[m[0]+.11*sin(a)*s,m[1]-.037,m[2]-.11*cos(a)*s]
   f.tri([x,t,z],m,l,c,0,.018,.011);f.tri(l,m,b,light(c,1+.16*s),.011,.018,.038)
  }
  if(fruit&&i%3===1)f.rock(m[0],m[1]-.103,m[2],.085,.086,.081,i===1?0xd0491e:i===4?0xed6324:0xa9b531,.08,1)
 }
}
export function trial(f,lite){
 const r=f.r
 for(let k of [-1,1,2,3,4]){
  const x=k===-1?-4.13:-.57+k*1.47,z=-64.54
  f.box(x,.018,z,1.27,.176,7.74,k%2?0x67432c:0x473324)
  for(let s of [-1,1]){
   f.box(x+s*.627,.024,z,.055,.191,7.84,0xb07c43)
   f.box(x,.024,z+s*3.87,1.32,.191,.054,0xca985a)
  }
  for(let j=0;j<12;j++){
   let Z=z-3.44+j*.617
   for(let s of [-1,1])tomato(f,x+s*.28,Z,r(.49,.88)*(k===1?.7:1.3),k!==1)
   if(j%3===0&&k!==1){
    f.rod([x,.174,Z],[x,1.65,Z],.022,0x9c6c33,.019)
    f.rod([x,1.23,Z],[x,1.23,Z-1.79],.013,0xe2c276)
   }
  }
  for(let j=0;j<96;j++)f.rock(x+r(-.57,.57),.195,z+r(-3.78,3.78),.055,.031,.046,k%2?0x875b36:0x322c24)
  f.box(x,.184,-62.75,.058,.97,.05,bamboo)
  f.box(x,.91,-62.75,.41,.28,.04,0xf2d799)
  for(let i=0;i<(k===1?1:2);i++)f.box(x-.046*(k===1?0:1)+i*.093,.956,-62.722,.036,.179,.02,0x414635)
 }
 // Seedling nursery with an open bamboo tunnel frame.
 const x=5.39,z=-70.1
 for(let j=0;j<8;j++)for(let i=0;i<13;i++){
  const p=(i,j)=>[x+2.16*cos(PI*i/13),.024+2.9*sin(PI*i/13),z-.71*j]
  f.rod(p(i,j),p(i+1,j),.043,0xefdfb5,.045)
  if(j<7&&i%4===0)f.rod(p(i,j),p(i,j+1),.034,0xcdba93)
 }
 for(let j=0;j<15;j++){
  let x=-4.2+j*.87
  f.rod([x,.025,-69],[x,.71,-69],.037,post)
  f.rod([x,.46,-69],[x+.87,.46,-69],.021,bamboo)
 }
 tree(f,7.8,0,-65.8,5.1,0,lite?1:2)
 tree(f,-5.8,0,-67.24,4.5,3)
 palm(f,7.8,-69.32,6.18)
}
