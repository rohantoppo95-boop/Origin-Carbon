import * as T from 'three'
import {Faces,PI,TAU,clamp,cos,sin,light,mix,abs,ease,lerp} from './geometry.js'
import {tree,palm,house,sheaf} from './farm.js'
import {corn,baskets} from './village.js'

const point=(x,y,z)=>[x,y,z]
const twig=0x744225,soil=0x724125,ochre=0xd49035
function farmerFor(model,x,z,size,rotation){
 if(!model)return new T.Group()
 const body=model.clone()
 body.position.set(x,.02,z);body.scale.setScalar(size)
 body.rotation.y=rotation
 return body
}
function fieldBlock(f,w,d){
 for(const [y,h,c] of [[-.72,.12,0x62351f],[-.602,.188,0x965732],[-.414,.178,0x814320],[-.237,.24,0x5c331e]]){
  f.box(0,y,0,w,h,d,c)
  for(let j=0;j<104;j++){
   let p=f.r(-.495,.495),s=f.r(.007,.028),Y=f.r(y,y+h)
   f.rock(w*p,Y,d*.5,s*1.6,s,s*.47,light(c,f.r(.64,1.63)))
   for(let k of [-1,1])f.rock(k*w*.5,Y,d*p,s*.47,s,s*1.6,light(c,f.r(.6,1.38)))
  }
 }
}
function sprout(f,x,z,h,c){
 f.rod([x,0,z],[x,h,z],.011,0x546623,.006)
 for(let j=0;j<9;j++){
  let a=j*2.4,d=(1-j/12)*.30
  const pt=(k,s)=>[x+d*(cos(a)*k-sin(a)*s),h*(.15+j*.071+.22*k+.14*sin(k*PI)-abs(s)*.24),z+d*(sin(a)*k+cos(a)*s)]
  for(let k=0;k<4;k++)for(const dir of [-1,1]){
   const l=k/4,r=(k+1)/4
   f.quad(pt(l,0),pt(l,dir*.26*sin(l*PI)),pt(r,dir*.26*sin(r*PI)),pt(r,0),light(c,.87+dir*.14+k*.062))
  }
 }
}
function board(){
 const f=new Faces(76)
 f.box(0,0,0,1.15,1.57,.09,0x9b683b)
 f.box(0,.078,.049,1.01,1.414,.014,0xfff8db)
 f.box(0,1.409,.071,.42,.15,.04,0x5b5c57)
 f.box(0,1.235,.073,.74,.054,.015,0x38342d)
 for(let j=0;j<4;j++){
  const y=1.03-j*.237
  f.box(-.302,y-.046,.069,.114,.111,.012,0xcaa96a)
  f.box(.117,y+.024,.071,.503,.021,.014,0x58483a)
  f.box(.04,y-.039,.071,.349,.014,.014,0x8b7965)
  f.rod([-.356,y,.09],[-.316,y-.038,.09],.013,0x383a32)
  f.rod([-.316,y-.038,.09],[-.232,y+.063,.09],.013,0x383a32)
 }
 return f.mesh('Batch checklist')
}
export function trialDisplay(person){
 const group=new T.Group(),base=new Faces(731),r=base.r
 fieldBlock(base,3.76,2.61)
 for(let j=0;j<7;j++)base.box(.41,-.004,(j-3)*.368,2.64,.064,.267,j%2?0x7d4729:0x8a522b)
 for(let j=0;j<719;j++){
  const x=r(-1.87,1.86),z=r(-1.25,1.25),s=r(.008,.035)
  base.rock(x,x>-.92?.054:.014,z,s,.72*s,s,light(soil,r(.6,1.48)))
 }
 base.disc(-1.21,.019,.09,.49,.24,0x3c261b)
 group.add(base.mesh('Topsoil and subsoil'))
 const personModel=farmerFor(person,-1.29,-.12,.826,.62)
 const tool=personModel.getObjectByName('Hand rake')
 if(tool)tool.visible=false
 // A shallow woven scoop rests in the raised hand. Its lip faces the row.
 const scoop=new Faces(89)
 for(let j=0;j<7;j++)scoop.rod([0,j*.028,0],[0,(j+1)*.028,0],.174+j*.018,j%2?0xd08d3f:0x8b5529,.196+j*.018,18)
 scoop.disc(0,.199,0,.285,.285,0x272220)
 for(let i=0;i<52;i++)scoop.rock(r(-.172,.172),r(.199,.249),r(-.159,.173),.061,.036,.046,0x241f1c)
 const pan=scoop.mesh('Scoop of biochar')
 pan.position.set(.483,1.012,.311);personModel.add(pan)
 group.add(personModel)
 const spread=new Faces(121)
 for(let j=0;j<234;j++){
  const x=r(-.86,1.62),z=r(.022,1.18),s=r(.014,.049)
  spread.rock(x,.072,z,s,s*.55,s*.77,light(0x29282a,r(.53,1.94)))
 }
 const char=spread.mesh('Applied biochar');group.add(char)
 // Front face of the section exposes the amended topsoil and growing roots.
 const section=new Faces(377)
 for(let i=0;i<96;i++){
  const d=section.r(.01,.027)
  section.rock(section.r(-.91,1.69),section.r(-.22,-.011),1.313,d*1.23,d,d*.64,i%2?0x211e1c:0x393230)
 }
 for(let j=0;j<5;j++){
  const x=-.61+j*.525
  for(let k=-1;k<=1;k++){
   let p=[x,0,1.32]
   for(let i=1;i<=7;i++){
    const pt=[p[0]+section.r(-.039,.039)+k*.022,-i*(k?.045:.069),1.323]
    section.rod(p,pt,.012-i*.001,0xeab876,.01-i*.001,5)
    if(i%2===0)section.rod(pt,[pt[0]+.065*(k||1),pt[1]-.075,1.325],.006,0xc2986f,.001,4)
    p=pt
   }
  }
 }
 const roots=section.mesh('Roots and char in the topsoil');group.add(roots)
 const plants=new Faces(117)
 for(let j=0;j<6;j++)for(let i=0;i<5;i++)sprout(plants,-.61+i*.525,-.98+j*.391,r(.34,.61),mix(0x3d7225,0x91ad36,r()))
 const crops=plants.mesh('Crop observation');group.add(crops);crops.position.y=.063
 const drops=[]
 for(let j=0;j<44;j++){
  const f=new Faces(j+5)
  f.rock(0,0,0,r(.014,.043),r(.014,.034),.026,0x312b24,.3)
  const o=f.mesh('Fragment');group.add(o);drops.push(o)
 }
 const kit=new Faces(91)
 for(let j=0;j<2;j++){
  const x=1.43,z=-.86+j*1.62
  kit.rod([x,0,z],[x,1.15,z],.019,twig)
  kit.box(x,.884,z,.44,.27,.048,0xe4c282)
  for(let i=0;i<=j;i++)kit.box(x-j*.044+i*.091,.931,z+.029,.043,.178,.012,0x30291d)
 }
 for(let j=0;j<3;j++){
  let x=.002+j*.205,z=1.233
  kit.rod([x,.04,z],[x,.38,z],.084,0xe6debd,.084,11)
  kit.rod([x,.055,z],[x,.17,z],.089,j===1?0x312a26:0x88552c,.089,11)
  kit.rod([x,.38,z],[x,.446,z],.089,0x353638,.089,11)
  kit.box(x,.24,z+.083,.089,.023,.008,0x38332c)
 }
 const stand=kit.mesh('Plots and samples');group.add(stand)
 const file=board();group.add(file)
 const glass=new Faces(8)
 for(let j=0;j<48;j++){
  const p=i=>[cos(i*TAU/48)*.35,sin(i*TAU/48)*.35,0]
  glass.rod(p(j),p(j+1),.025,0x383a3d)
 }
 glass.rod([.23,-.25,0],[.58,-.616,0],.049,twig)
 const lens=glass.mesh('Independent checks');file.add(lens);lens.position.set(.33,.88,.14)
 group.add(file)
 group.userData.set=(v,time)=>{
  const grow=ease(v),review=ease(v-1)
  roots.visible=grow>.012
  roots.scale.y=.006+.994*grow
  crops.visible=grow>.022
  crops.scale.y=.006+.994*grow

  char.scale.x=.58+.42*grow
  char.position.x=-.331*(1-grow)
  stand.scale.setScalar(.001+.999*ease((v-.24)/.62))
  file.scale.setScalar(.001+.96*review)
  file.rotation.set(-.18,-.42,-.061)
  file.position.set(.76,.4+.14*review,.37)
  lens.position.x=.33+.092*sin(time)
  personModel.rotation.y=.62-.38*grow
  pan.rotation.z=-.92*(1-grow)-.29+.074*sin(time*2)
  drops.forEach((o,j)=>{
   const a=(j*.063+time*.74)%1
   o.visible=grow<.87
   o.position.set(-.498+a*(.42+sin(j*.71)*.49),.075+(.864-.864*a*a)*(1-grow),-.123+a*.54+sin(j*1.45)*(.069+.39*a))
   o.rotation.x=j+a*TAU
   o.scale.setScalar(1-grow)
  })
 }
 return group
}
function pin(){
 const f=new Faces(34)
 let p=(i,rad,d)=>[cos(i*PI/21)*rad,.69+sin(i*PI/21)*rad,d]
 for(let i=0;i<42;i++){
  for(let k of [-1,1])f.quad(p(i,.343,k*.068),p(i+1,.343,k*.068),p(i+1,.146,k*.068),p(i,.146,k*.068),0xe5941f)
  f.quad(p(i,.343,.068),p(i+1,.343,.068),p(i+1,.343,-.068),p(i,.343,-.068),0xb75519)
  f.quad(p(i,.146,.068),p(i+1,.146,.068),p(i+1,.146,-.068),p(i,.146,-.068),0x6c391d)
 }
 for(let k of [-1,1]){
  f.tri([-.297,.538,k*.067],[.297,.538,k*.067],[0,0,0],0xdf7619)
 }
 return f.mesh('Illustrative village location')
}
function outskirts(f,x,z,scale){
 f.rod([x,-.49,z],[x,0,z],scale*.92,0x875533,scale,10)
 f.rod([x,-.014,z],[x,.101,z],scale,0x849239,scale,10)
 for(let j=0;j<7;j++){
  const X=x+(j-3)*.20*scale,h=scale*(.788-.066*abs(j-3))
  f.box(X,.098,z,.171*scale,.036,h*2,j%2?0xb9b435:0x769536)
 }
 for(let j=0;j<3;j++){
  const X=x+scale*(j-1)*.48,Z=z+scale*(j%2?.28:-.035)
  house(f,X,.143,Z,scale*f.r(.29,.412),f.r(-.71,.7),j===1?0x89452b:0xc75926)
  tree(f,X+.26*scale,0,Z-.55*scale,f.r(.27,.55)*scale,j,0)
  tree(f,X-.23*scale,.08,Z+.35*scale,.23*scale,j+2,0)
 }
}
function harvest(person){
 const subject=new T.Group()
 const material=new Faces(12531)
 const r=material.r
 // The choice belongs to the grower. Show the two uses for the harvest at his feet.
 material.disc(-.16,.008,.02,.65,.3,0xb89a6c,24)
 for(let i=0;i<2;i++){
  const x=-.86+i*.22,z=-.07-i*.41
  material.disc(x,.007,z,.307,.34,0xbf9959,12)
  sheaf(material,x,.01,z,.89+i*.28)
 }
 baskets(material,.71,.18,.87,true)
 baskets(material,.78,-.36,.68,false)
 for(let i=0;i<63;i++){
  const x=r(-1.19,-.51),z=r(.067,.382)
  material.rod([x,.016,z],[x+r(.044,.26),.016,z+r(-.16,.14)],.008,i%2?0xc48737:0xeab857,.003,4)
 }
 for(let i=0;i<21;i++){
  const x=r(.28,1.03)
  material.rock(x,.028,r(.37,.52),r(.018,.045),r(.013,.035),.024,0x39312e)
 }
 subject.add(material.mesh('Fodder, grain and a sample of char'))
 subject.add(farmerFor(person,-.04,-.08,1,.17))
 return subject
}
export function landscape(person){
 const group=new T.Group(),f=new Faces(45)
 fieldBlock(f,5.2,4.46)
 f.box(0,0,0,5.19,.044,4.46,0x87932f)
 f.box(-.23,.051,0,1.06,.021,4.46,0xe3b269)
 house(f,.79,.071,-1.39,1.67,-.36,0xb95226)
 tree(f,-1.8,0,-1.3,1.67,0,1);tree(f,2.04,0,-.68,1.44,2)
 palm(f,-.57,-1.89,1.68)
 for(let i=0;i<10;i++){
  const x=i<5?-2.39+i*.342:.54+(i-5)*.419
  f.box(x,.043,.69,i<5?.315:.369,.038,2.88,i<5?0x986430:0x71501e)
  for(let j=0;j<11;j++){
   if(i<5)corn(f,x,-.57+j*.26,f.r(.19,.34),true)
   else sprout(f,x,-.58+j*.26,f.r(.18,.38),mix(0x477b23,0xb1b52c,f.r()))
  }
 }
 group.add(f.mesh('Terai pilot field'))
 const farmer=farmerFor(person,-.28,.345,.70,.08)
 farmer.position.y=.084;group.add(farmer)
 const field=group.clone()
 const pins=[],lines=[],locations=[[-6.87,-3.44,2.39],[5.93,-4.58,2.36],[-5.72,4.13,1.99],[6.86,2.7,2.43],[.56,-6.08,1.67]]
 for(const [x,z,r] of locations){
  const v=new Faces(Math.floor(100+x*57))
  outskirts(v,x,z,r)
  const outer=v.mesh('Potential neighbouring village')
  group.add(outer)
  const marker=pin();marker.userData.dynamic=true
  marker.position.set(x,1.07,z);group.add(marker);pins.push(marker)
  const path=new Faces(7),N=38
  for(let i=0;i<N;i++){
   let t=i/N
   path.rock(x*t,.66+1.87*sin(t*PI),z*t,.066,.066,.066,0xd68026,.05)
  }
  const line=path.mesh('Link between villages')
  group.add(line);lines.push({outer,line,N})
 }
 group.userData.set=(value,time)=>{
  const sweep=ease((value-1.44)/.51)
  for(const [j,m] of pins.entries()){
   const t=ease((sweep-.05-j*.105)/.47)
   m.visible=t>.001
   m.scale.setScalar(t*1.67)
   m.position.y=1.05+.156*sin(time*1.74+j)
   m.rotation.set(-.78,-.035,0)
   const {line,outer,N}=lines[j]
   line.geometry.setDrawRange(0,Math.floor(N*t)*60)
   outer.visible=true
   outer.scale.y=.82+.18*sweep
   line.visible=t>.001
  }

 }
 return [field,harvest(person),group]
}
