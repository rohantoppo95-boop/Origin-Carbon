import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Faces,PI,TAU,sin,cos,mix,light,ease,lerp,clamp,abs,noise} from './geometry.js'
import {tree,house,palm,sheaf} from './farm.js'
import {study} from './studies.js'
import {crossing,waterwheel,baskets,haystack,cow,barn,corn,scarecrow,reeds,trial,workshop} from './village.js'

// x, eye height, z, pitch, yaw, lens, cart travel, portrait framing (x and lens).
// The lens pulls back on a phone to retain the models without changing the rail's depth.
export const route={
 origin:  [0,3.36,13,.027,0,46,4.16,4.2,61],
 crossing:[-2.55,6.36,.25,-.243,-.028,48,-2.35,3.35,55],
 wheel:   [-.98,2.09,-8.48,-.127,-.149,48,-4.8,2.06,57],
 maize:   [-1.6,2.39,-18.65,-.073,-.017,46,-6.5,2.76,54],
 listening:[-2.23,1.62,-29.38,-.133,-.156,43,-7,1.84,51],
 cattle:  [-1.18,2.27,-39.14,-.144,-.084,46,-7,2.38,57],
 hearth:  [.015,2.53,-49.45,-.236,-.124,46,-7,1.87,55],
 beds:    [-1.27,2.69,-59.64,-.238,-.1,47,-7,2.16,56],
 evening: [-2.88,6.69,-68.93,-.166,-.035,49,-7,3.85,54]
}
const stops=Object.values(route)
// Hermite segments share derivatives at every story marker. Depth is always decreasing.
export function rail(progress,aspect,portrait){
 const i=Math.min(stops.length-2,Math.floor(progress)),along=progress-i
 // Gently slow down where a story and its subject meet, without stopping.
 const t=lerp(along,ease(along),.29)
 const [a,b,c,d]=[-1,0,1,2].map(k=>stops[clamp(i+k,0,stops.length-1)])
 let [x,y,z,pitch,yaw,lens,cart,shift,mobileLens]=b.map((v,j)=>{
  const start=(c[j]-a[j])*.5,end=(d[j]-v)*.5
  return v+(c[j]-v)*t*t*(3-2*t)+t*(1-t)*((1-t)*start-t*end)
 })
 if(portrait){
  // Offset the sightline at each stop, keeping the camera itself over the path.
  const near=ease((progress-.86)/1.13)*ease((8.1-progress)/.89)
  const pan=1-.56*Math.pow(Math.sin(Math.PI*progress),2)
  const move=lerp(shift,.19,near)
  const correction=[0,0,.252,.288,.241,.291,.225,.26,0]
  x+=move
  yaw-=pan*lerp(correction[i],correction[i+1],ease(t))
  lens=mobileLens+clamp((.75-aspect)*21,-5,11)
  pitch+=.006-.031*near
 }else{
  const trim=clamp((1.51-aspect)*1.3)
  x+=shift*.39*trim
  lens+=trim*3.7
 }
 return [x,y,z,pitch,yaw,lens,cart]
}
export async function loadFarmer(bin){
 const farmer=(await new GLTFLoader().parseAsync(bin,'')).scene
 const body=new T.Group()
 farmer.traverse(o=>{
  if(o.isMesh)o.material=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 })
 farmer.scale.setScalar(.051);farmer.position.y=36.42*.051
 body.add(farmer)
 const tool=new Faces()
 tool.rod([.47,.015,.28],[.37,1.58,.215],.021,0xce934f,.019,9)
 tool.rod([.468,.16,.28],[.47,.05,.28],.03,0x433329,.03,9)
 for(let k=-2;k<3;k++)
  tool.rod([.47+k*.038,.12,.28],[.47+k*.065,.048,.39],.017,0x434447,.006)
 tool.rod([.383,.12,.28],[.557,.12,.28],.019,0x55524a)
 body.add(tool.mesh('Hand rake'))
 body.position.set(-.25,.032,-33.78);body.rotation.y=-.39
 body.name='At the farm gate'
 return body
}
export const track=z=>-1.38+.72*sin((z+18)*.27)+1.02*ease((-z-38)/7)*ease((z+62)/7)
function stretch(f,start,end,lite){
 const r=f.r
 // Multiple field boundaries run beside one continuous double-rutted path.
 for(let j=start;j>end;j--){
  const z=j-1, yard=j<=-30&&j>=-57, soil=j<=-58&&j>-69
  const wet=j<=-69&&j>=-79
  for(let i=-10;i<10;i++){
   const x=i*3.8,c=yard&&abs(x)<7?0xc1975b:soil&&abs(x)<7?0x996641:
    wet?0x92ae81:[0xb5ab48,0x799638,0xaeb04a,0x879435,0xd7b445,0x989e32,0xa9b55a][Math.abs(i*7+Math.floor(j/5)*3+i)%7]
   const strip=(z0,z1,h,C)=>f.quad([x,h,z0],[x+3.8,h,z0],[x+3.8,h,z1],[x,h,z1],C)
   strip(z,z+1,.001,light(c,1+r(-.052,.052)))
   if(abs(x)>7||j< -68){
    strip(z+.08,z+.12,.005,light(c,.73))
    strip(z+.56,z+.62,.005,light(c,.77))
   }
  }
  const W=yard?1.68:soil?.73:.99
  const p=(offset,Z,h)=>[track(Z)+offset*W,h,Z]
  for(let [l,u,h,c] of [[-1.14,1.14,.007,0xb48b42],[-1,1,.011,0xe2b972],[-.64,-.43,.015,0xca9f53],[.43,.64,.015,0xc89854],[-.17,.14,.016,0xe8c481]]){
   f.quad(p(l,j,h),p(u,j,h),p(u,z,h),p(l,z,h),light(c,r(.979,1.026)))
  }
  for(let k=0;k<64;k++){
   const Z=r(z,j),x=track(Z)+r(-W*1.21,W*(yard?3.8:1.22)),w=r(.015,.12)
   f.tri([x-w,.019,Z],[x+w,.019,Z-.014],[x+w*.27,.019,Z+w*.71],light(0xd9ae69,r(.59,1.24)))
   if(k<4)f.rock(x,.014,Z,.72*w,w*.28,w*.58,0xba8d54)
  }
  if(j%2===0)for(const dir of [-1,1]){
   if(r()<.22)continue
   let X=dir*r(10,16)
   tree(f,X,0,z,r(2.1,5.4),r(0,5)|0,0)
   if(r()<.38)house(f,X+1,0,z-1.32,r(2.3,3.7),r(-.6,.5),r()<.5?0x967145:0xb14f28)
  }
  if(j< -89)continue
  // The far patches have fewer blades, the near border has discrete flower heads.
  for(let k=0;k<(lite?248:468);k++){
   let x=r(-12,12),Z=r(z,j)
   const gap=abs(x-track(Z)),border=gap-W
   if(border<.08||Z<-30&&Z>-69&&x>-5.23&&x<6.8&&(border>.35||Z< -50&&Z> -58||Z< -31&&Z> -35)||Z<-18&&Z>-29&&x>-5&&x<6.6||Z< -69&&Z> -79&&x>-.3&&x<7.6)continue
   const lush=Z> -26||Z< -57&&Z>-84||x< -4,green=clamp(noise(x*.5,Z*.83)+r(-.26,.26))
   const col=mix(lush?0x36511b:0x85651b,lush?0x93ab39:0xe0ad37,green)
   const h=r(.14,.43)+green*.23,bend=r(-.096,.18),w=r(.035,.081)
   f.tri([x-w,.003,Z],[x+w,.003,Z],[x+bend,h,Z+.02],col,0,0,.049)
   f.tri([x-w,.018,Z],[x+w,.018,Z],[x-bend*.91,h*.91,Z+.075],light(col,1.17),0,0,.042)
   if(k%2)f.tri([x+bend-.032,h-.11,Z],[x+bend+.035,h+.023,Z],[x+bend+.16,h,Z+.06],light(lush?0xcbca4d:0xfbc44a,r(.84,1.19)),.03,.046,.05)
  }
 }
}
function meadow(f,lite){
 const r=f.r
 for(let i=0;i<5;i++)palm(f,-6.3-i*.78,-23.3+r(-2,2),r(3,5.2))
 for(let i=0;i<67;i++){let z=-22-i*.106;reeds(f,track(z)-1.03+r(-.14,.11),z,.54)}
 for(let j=0;j<20;j++){
  const z=-18.38-j*.54
  for(let k=-11;k<15;k++){
   const x=.47*k+track(z)
   if(abs(k)<3||x>-.75&&x<3&&z<-24.2&&z>-26.8)continue
   const size=(k<0?.96:.71)+r(-.21,.19)+(j*.02)
   corn(f,x+r(-.07,.07),z+r(-.08,.08),size,lite)
  }
 }
 scarecrow(f,1.01,-25.43)
 tree(f,7.9,0,-26.1,4.83,1,lite?1:2)
 tree(f,-7.25,0,-29.6,5.6,2)
 house(f,4.34,.019,-29.12,3.58,.4,0xa34d27)
 palm(f,5.52,-27.54,5.18)
}
function homestead(f,lite){
 const r=f.r
 house(f,3.92,.028,-38.44,5.22,-.16,0xa44d27)
 house(f,-6,.03,-36.22,3.86,-.42,0x996436)
 tree(f,5.5,0,-34.31,6.32,0,lite?1:2)
 tree(f,-5.3,0,-32.1,4.9,1)
 palm(f,2.07,-39.84,5.38)
 palm(f,3.33,-39.19,6.25)
 f.disc(.18,.027,-33.86,.78,.21,0x856334,24,-.26)
 f.disc(-.23,.028,-33.78,.38,.166,0x664629,16)
 for(let i=0;i<26;i++)reeds(f,r(2.8,3.86),r(-35.4,-32.1),r(.82,1.31))
 for(let i=0;i<5;i++){
  let x=1.91+.19*i,z=-34-.51*i
  sheaf(f,x,.02,z,r(.92,1.4))
  f.disc(x,.024,z,.54,.36,0x896234)
 }
 baskets(f,.82,-33.27,.98,false)
 baskets(f,1.53,-33.7,.69,false)
 baskets(f,-1.17,-33.55,.79,false)
 for(let i=0;i<140;i++){
  let a=r(0,TAU),d=r(.12,1.24)
  const x=1.35+cos(a)*d,Z=-33.4+sin(a)*d
  f.tri([x,.033,Z],[x+.09,.035,Z+.025],[x+.29,.038,Z+r(-.13,.13)],light(0xf6b334,r(.75,1.27)))
 }
}
function courtyard(f,lite){
 barn(f,4.42,-48.84)
 tree(f,7,0,-46.81,6.26,1,lite?1:2)
 tree(f,-6.3,0,-46.8,4.86,2,1)
 palm(f,4.93,-51.2,5.64)
 haystack(f,4.43,-44.86,1.48)
 haystack(f,-3.48,-44.5,1.3)
 haystack(f,-4.49,-45.89,.91)
 cow(f,1.64,-44.91,1.04,0xe1c8a5)
 cow(f,3.05,-47.69,.71,0xb77741)
 for(let j=0;j<6;j++)sheaf(f,3.87+j*.55,.021,-43.17+sin(j*1.21)*.3,f.r(.68,1.17))
 for(let j=0;j<6;j++){
  const X=1.57+j*1.26
  f.rod([X,0,-46.4],[X,.95,-46.4],.049,0x854f28)
  if(j<5)for(let y of [.33,.73])f.rod([X,y,-46.4],[X+1.26,y,-46.4],.028,0xc88946)
 }
}
function overlook(f,lite){
 const r=f.r
 for(let i=0;i<67;i++){
  const x=r(-20,20),z=r(-97,-93.8)
  tree(f,x,0,z,r(1.26,4.01),i,0)
 }
 for(let j=0;j<15;j++)for(let i=0;i<10;i++){
  let x=.66+i*.67,z=-69.5-j*.68,q=r(.31,.49)
  f.rock(x,.29,z,q,.37,q,mix(0x476a26,0x92a437,r(.05,.99)),.18,lite?0:1)
 }
 for(let i=0;i<27;i++){
  let x=r(-15,15),z=-83.2+r(-5,2.85)
  if(x>-.5&&x<5.18)continue
  if(i%4===2)palm(f,x,z,r(3.28,5.9))
  else tree(f,x,0,z,r(1.58,4.49),i,1)
 }
 house(f,5.51,.02,-81,4.45,.32,0xba4b25)
 house(f,-1.14,.02,-81,3.92,-.18,0x96532e)
 house(f,1.52,.02,-83.82,3.21,-.42,0xd57231)
 palm(f,4.04,-81.1,5.4);palm(f,5.31,-80.2,4.66)
 for(let j=0;j<28;j++){
  let x=j-14
  const P=(i,k)=>[i,.065,-91.5+1.7*sin(.31*i)+k]
  f.quad(P(x,-1.8),P(x+1,-1.8),P(x+1,1.8),P(x,1.8),0xb8d7bf)
  for(let i=0;i<14;i++){
   let u=r(0,.94),v=r(-1.62,1.62)
   f.tri(P(x+u,v),P(x+u+.39,v-.02),[x+u+.06,.079,P(x+u,v)[2]+.074],0xffde8f)
  }
 }
}
export function buildJourney(scene,lite,farmer){
 const chunks=[]
 function put(mesh,near,far){
  mesh.traverse(o=>{if(o.isMesh)o.userData.aerial=true})
  scene.add(mesh);chunks.push({mesh,near,far})
  return mesh
 }
 function add(title,near,far,build){
  const f=new Faces(3041+near*31)
  build(f,lite)
  put(f.mesh(title),near,far)
 }
 for(let k=0;k<10;k++){
  const z=-18-k*9
  add('Field '+(k+1),z,z-9,(f,lite)=>stretch(f,z,z-9,lite))
 }
 add('Bridge and riverbank',-9,-18,crossing)
 const mill=put(waterwheel(),-11,-15)
 add('Maize field',-18,-30,meadow)
 add('Farm gate',-30,-40,homestead)
 if(farmer)put(farmer,-33,-35)
 add('Cattle and fodder',-40,-51,courtyard)
 add('Village kiln yard',-51,-59,workshop)
 const kiln=put(study('kiln'),-53,-57)
 kiln.rotation.set(0,0,0);kiln.position.set(2.08,.884,-54.7);kiln.scale.setScalar(.89)
 kiln.userData.dynamic=false
 const flame=kiln.children[0];flame.userData.dynamic=true
 add('Vegetable beds',-58,-70,trial)
 add('Tea garden and village',-68,-94,overlook)
 return (depth,time,enabled)=>{
  scene.visible=enabled
  if(!enabled)return
  // Each stretch exits the draw list once it passes the lens.
  for(let {mesh,near,far} of chunks)mesh.visible=depth<near+43&&depth>far-1
  mill.rotation.z=-time*.34
  flame.rotation.y=sin(time*2.52)*.27
  flame.scale.y=.83+.106*sin(time*5.3)+.09*sin(time*12.4)
 }
}
