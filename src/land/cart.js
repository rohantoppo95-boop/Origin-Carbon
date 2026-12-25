import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Faces,cos,sin,PI,light,mix,clamp,max,abs} from './geometry.js'
const palette=[0x995330,0x483722,0xeadac9,0xfff7db,0x23180d,0x23180d,0x130c07,0xfff7da,0xa75830,0x281710,0x9b4433,0xffffdd,0xe77025,0xc53b13,0x38291b,0x4c3124,0x322222,0xfff2d9,0x563624,0x1e120f,0x9f4b20]
export async function loadCart(data){
 const gltf=await new GLTFLoader().parseAsync(data,'')
 const model=gltf.scene,mixer=new T.AnimationMixer(model),clip=gltf.animations[0]
 mixer.clipAction(clip).play();mixer.setTime(.16)
 const group=new T.Group(),body=new T.Group(),stuff=new Faces()
 group.add(body);body.add(model)
 model.position.sub(new T.Vector3(-2.04,.363,86.71))
 model.updateMatrixWorld(true)
 const a=new T.Vector3(),p=new T.Vector3(),normal=new T.Vector3(),lightDir=new T.Vector3(.64,.74,-.29).normalize()
 model.traverse(o=>{
  if(!o.isMesh)return
  if(o.name.includes("254")){o.visible=false;return}
  if(o.isSkinnedMesh)o.skeleton.update()
  const g=o.geometry,n=g.attributes.normal,cols=new Uint8Array(n.count*3),index=o.userData.name||o.name
  const names=['Body.001','Material.021','Material.022','Material.023','Moustache.002','Asset_14x.002','Iris.001','Eye.001','Face_.002','Hair.001','Material.025','Material.026','Material.024','Material.020','horns','tail_hair','nose','Skin','hoofs','eyes','indian_bull_cart']
  const material=names.indexOf(o.material.name)
  for(let i=0;i<n.count;i++){
   p.fromBufferAttribute(g.attributes.position,i)
   a.fromBufferAttribute(n,i).add(p)
   if(o.isSkinnedMesh){o.applyBoneTransform(i,p);o.applyBoneTransform(i,a)}
   a.applyMatrix4(o.matrixWorld);p.applyMatrix4(o.matrixWorld);normal.subVectors(a,p).normalize()
   const lit=normal.dot(lightDir)
   let base=palette[material]??0x915634
   if(material===17){
    base=mix(0xb59975,base,clamp(.35+p.y*.47))
    if(p.x>2.4&&p.y<1.16)base=mix(base,0x4b3c37,clamp((p.x-2.41)*4))
    if(p.z>0)base=light(base,.87)
   }
   if(material===14) base=mix(0xd28a32,0x27190c,clamp((p.y-1.68)*3.6))
   if(material===20){
    base=index.includes('254')?0x8d3818:p.y>1.61?0xcb862d:0x88522a
   }
   const shade=clamp(.80+lit*.32+normal.y*.09,.45,1.14)
   const c=light(base,shade)
   cols[3*i]=c>>16;cols[3*i+1]=(c>>8)&255;cols[3*i+2]=c&255
  }
  g.setAttribute('color',new T.Uint8BufferAttribute(cols,3,true))
  o.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  o.frustumCulled=false
 })
 // The cargo, ties and wheel rims are modelled separately from the supplied rig.
 const r=stuff.r
 for(let i=0;i<4;i++){
  let x=-2.01+.61*(i%2),z=i<2?-.42:.42
  stuff.rock(x,1.36,z,.52,.46,.55,0xe5a836,.17,1)
  for(let j=0;j<84;j++){
   const t=j*2.4,dx=x+.48*cos(t),dz=z+.51*sin(t)
   stuff.tri([dx,1.2,dz],[dx+.072,1.27,dz+.057],[dx+r(-.22,.19),r(1.48,1.95),dz+r(-.1,.12)],mix(0x995112,0xffd562,r()))
  }
 }
 const spokes=new Faces()
 for(const s of [-1,1]){
  stuff.rod([-.48,1.65,0],[1.75,1.22,1.12*s],.012,0x682d14,.014,4)
  for(let j=0;j<16;j++){
   const a=t=>[1.89+cos(t)*.17,1.21+cos(t)*.407,1.11*s+sin(t)*.31]
   stuff.rod(a(PI*j/8),a(PI*(j+1)/8),.032,j%2?0xdf5f14:0xc83d0a,.031,4)
  }
  stuff.rock(1.91,.783,1.11*s,.065,.084,.079,0xd59127)
  stuff.rod([2.26,1.18,1.13*s],[2.63,1.06,1.10*s],.029,0x8f2c14,.01,5)
  stuff.rod([-2.58,1.14,.98*s],[-.61,1.14,.98*s],.048,0xbc7029)
  for(let i=0;i<6;i++)stuff.rod([-2.53+.36*i,.87,s*.99],[-2.53+.36*i,1.55,s*1.03],.03,0xac5923,.027)
  const wheel=(t,rad=.723)=>[-1.415+cos(t)*rad,.744+sin(t)*rad,.92*s]
  for(let i=0;i<12;i++)spokes.rod(wheel(i*PI/6,.08),wheel(i*PI/6,.67),.043,0x8f4119,.036,5)
  for(let i=0;i<32;i++){
   const t=i*PI/16
   spokes.rod(wheel(t,.67),wheel(t+PI/16,.67),.058,0xa24715,.059,6)
   spokes.rod(wheel(t),wheel(t+PI/16),.039,0x4b2c19,.039,5)
  }
  stuff.rod([-1.415,.744,s*.87],[-1.415,.744,1.04*s],.132,0xd28a31,.102,10)
 }
 const wheels=spokes.mesh('Spoked wheels')
 wheels.geometry.translate(1.415,-.744,0);wheels.position.set(-1.415,.744,0)
 group.userData.wheels=wheels
 body.add(wheels,stuff.mesh('Harvest and cart fittings'))
 const shadow=new Faces()
 for(const s of [-1,1]){
  shadow.disc(1.35,.027,s*1.10,1.56,.46,0xb07b40,19,.18)
  shadow.disc(1.29,.03,s*1.11,1.13,.29,0x946335)
  for(const x of [.46,1.97])for(const d of [-.14,.14])shadow.disc(x,.034,s*1.12+d,.27,.11,0x714325)
  shadow.disc(-1.47,.035,s*.89,.57,.16,0x59381e)
 }
 shadow.disc(-1.59,.026,0,1.96,1.10,0xa76e34,18,.16)
 shadow.disc(-1.44,.029,0,1.27,.78,0x855026)
 const shades=shadow.mesh('Cast shadow')
 group.add(shades);group.name='Bullock cart';group.userData.dynamic=true
 group.userData.mixer=mixer
 return group
}
