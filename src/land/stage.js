import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Software} from './software.js'
import {loadFarmer} from './journey.js'
import {ease,lerp,clamp,sin,cos} from './geometry.js'
import {feedstock,konTiki} from './materials.js'
import {trialDisplay,landscape} from './plots.js'

export async function readChar(bin){
 const o=(await new GLTFLoader().parseAsync(bin,'')).scene
 o.traverse(m=>{if(m.isMesh)m.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})})
 return o
}
export function assemble(growth,farmer,biochar){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.03,155)
 const objects=growth?landscape(farmer):[feedstock(),konTiki(),biochar,trialDisplay(farmer)]
 // A shared hand-off keeps the outgoing and incoming pieces visible together.
 const slide=(o,d)=>{
  o.visible=Math.abs(d)<.735
  const exit=ease((Math.abs(d)-.265)/.47)
  return [1-exit,exit*Math.sign(d)]
 }
 const displays=growth?objects.map((subject,i)=>{
  const root=new T.Group()
  subject.position.y=[-.61,-.91,-.22][i]
  subject.position.z=i===2?.59:0
  root.add(subject)
  return root
 }):objects
 scene.add(...displays)
 function position(p,t,aspect,choice=-1,turn=0,tilt=0){
  camera.aspect=aspect
  if(growth){
   for(let i=0;i<displays.length;i++){
    const o=displays[i],[amount,offset]=slide(o,p-i)
    if(!o.visible)continue
    o.position.set(-1.79*offset,offset*1.76,0)
    o.rotation.order='XYZ'
    o.rotation.x=[.565,.149,.978][i]+tilt
    o.rotation.y=[-.53,-.24,-.062][i]+turn+offset*.76
    o.scale.setScalar(amount*[.545,1.42,.205][i])
    if(i===2)objects[i].userData.set(p,t)
   }
   camera.position.set(0,0,7.22/Math.min(1,aspect*.97))
   camera.lookAt(0,0,0)
  }else{
   const v=Math.min(p,3)
   objects[0].userData.choose(choice)
   for(let i=0;i<4;i++){
    const o=objects[i],[amount,offset]=slide(o,v-i)
    if(!o.visible)continue
    const rotation=i===3?lerp(-.18,.37,ease(p-3))-.46*ease(p-4):i===1?-.43+.14*sin(t*.39):i===2?t*.086+.05:-.26+.42*sin(t*.242)
    o.rotation.y=rotation+turn+offset*.76
    o.rotation.x=tilt
    o.position.set(-1.79*offset,[.07,-.114,.02,-.27][i]*amount+offset*1.76,0)
    let size=[choice<0?1.15:1.19,1.17,1.05,.85][i]
    if(i===3){
     o.userData.set(p-3,t)
     size+=.105*sin(ease(p-3)*Math.PI)-.058*ease(p-4)
    }
    if(i===1)o.userData.lightAt(t)
    o.scale.setScalar(size*amount)
   }
   const d=7.22/Math.min(1,aspect*.97)
   const angle=lerp(.245,.45,ease((p-1)/1.06))-.193*ease(p-2)+.292*ease(p-3)-.31*ease(p-4)
   camera.position.set(0,sin(angle)*d,cos(angle)*d);camera.lookAt(0,0,0)
  }
  camera.updateProjectionMatrix()
 }
 return {scene,camera,position}
}

export async function mountStage(host,growth,values,signal){
 const fetchModel=async(path,read)=>{
  const res=await fetch(path,{signal})
  if(!res.ok)throw Error('Unavailable model '+path)
  return read(await res.arrayBuffer())
 }
 const [farmer,pile]=await Promise.all([fetchModel('/farmer.glb',loadFarmer),growth?null:fetchModel('/biochar.glb',readChar)])
 if(signal?.aborted||!host.isConnected)return
 const {scene,camera,position}=assemble(growth,farmer,pile)
 const probe=document.createElement('canvas')
 const options={alpha:true,antialias:true,powerPreference:'high-performance'}
 let gl=probe.getContext('webgl2',options)
 const dbg=gl?.getExtension('WEBGL_debug_renderer_info')
 if(dbg&&/swiftshader|llvmpipe/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))){
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  gl=null
 }
 const canvas=gl?probe:document.createElement('canvas')
 const renderer=gl?new T.WebGLRenderer({...options,canvas,context:gl}):new Software(canvas)
 if(gl){renderer.outputColorSpace=T.LinearSRGBColorSpace;renderer.setClearColor(0,0)}
 host.replaceChildren(canvas)
 let raf,ratio,aspect,previous=0,time=0,visible=true,dirty=true,moving=null,x0,y0,turn=0,tilt=0,dragX,dragY,progress=values.progress
 const measure=new ResizeObserver(()=>{
  const w=Math.max(host.clientWidth,1),h=Math.max(host.clientHeight,1)
  aspect=w/h;ratio=Math.min(gl?2:1.26,Math.max(1.18,devicePixelRatio),Math.sqrt((gl?1900000:720000)/(w*h)))
  renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false)
  dirty=true
 })
 measure.observe(host)
 const watch=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;dirty=true})
 watch.observe(host)
 function grab(e){
  if(!e.isPrimary||e.button!==0)return
  moving=e.pointerId;host.setPointerCapture(moving);dragX=turn;dragY=tilt;x0=e.clientX;y0=e.clientY
 }
 function move(e){
  if(moving!==e.pointerId)return
  turn=dragX+(e.clientX-x0)*.012;tilt=clamp(dragY+(e.clientY-y0)*.004,-.32,.36)
  dirty=true
 }
 function release(){moving=null}
 host.addEventListener('pointerdown',grab);host.addEventListener('pointermove',move)
 host.addEventListener('lostpointercapture',release)
 let lastChoice,lastPause,lastTurn=0
 function tick(now){
  raf=requestAnimationFrame(tick)
  if(!visible||!aspect||document.hidden)return
  const {paused,choice}=values
  const dt=Math.min(.11,(now-previous)*.001)
  if(dt<1/(gl?60:26)-.001)return
  const delta=values.progress-progress
  dirty=dirty||lastPause!==paused||lastChoice!==choice||Math.abs(delta)>.00002||lastTurn!==values.turn
  if(!dirty&&(paused||growth&&progress<1.44))return
  previous=now
  if(Math.abs(delta)>.001&&moving===null){
   turn=lerp(turn,0,.24);tilt=lerp(tilt,0,.24)
   if(Math.abs(delta)>.54){turn=0;tilt=0}
  }
  progress=paused||!gl||Math.abs(delta)<.0003?values.progress:lerp(progress,values.progress,1-Math.exp(-dt*15))
  if(!paused&&moving===null)time+=dt
  position(progress,time,aspect,choice,turn+values.turn,tilt)
  if(!gl&&growth){
   // Only the markers need repainting once the village view has settled.
   renderer.render(scene,camera,progress===2?('map:'+aspect+':'+(turn+values.turn)+':'+tilt):'fresh')
  }else renderer.render(scene,camera)
  host.classList.add('ready')
  dirty=false;lastPause=paused;lastChoice=choice;lastTurn=values.turn
 }
 raf=requestAnimationFrame(tick)
 return ()=>{
  cancelAnimationFrame(raf);watch.disconnect();measure.disconnect()
  host.removeEventListener('pointerdown',grab);host.removeEventListener('pointermove',move);host.removeEventListener('lostpointercapture',release)
  scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});renderer.dispose();if(gl)renderer.forceContextLoss()
 }
}
