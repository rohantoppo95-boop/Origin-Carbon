import * as T from 'three'
import {ranges,flock,flap} from './foothills.js'
import {buildJourney,rail,loadFarmer} from './journey.js'
import {field,road} from './farm.js'
import {loadCart} from './cart.js'
import {lerp,cos,PI,abs} from './geometry.js'
import {Software} from './software.js'

function accelerated(){
 const probe=typeof OffscreenCanvas==='function'?new OffscreenCanvas(1,1):document.createElement('canvas')
 const gl=probe.getContext('webgl2')
 if(!gl)return false
 const dbg=gl.getExtension('WEBGL_debug_renderer_info')
 const cpu=dbg&&/llvmpipe|swiftshader/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
 gl.getExtension('WEBGL_lose_context')?.loseContext()
 return !cpu
}
const schedule=fn=>typeof requestAnimationFrame==='function'?requestAnimationFrame(fn):setTimeout(()=>fn(performance.now()),16)
const stop=id=>typeof cancelAnimationFrame==='function'?cancelAnimationFrame(id):clearTimeout(id)
export async function startScenery(canvas,initial,onFirstFrame,signal){
 const cpu=!accelerated(),lite=initial.lite||cpu
 const binary=async path=>{
  const res=await fetch(path,{signal})
  if(!res.ok)throw Error('Model unavailable')
  return res.arrayBuffer()
 }
 const cartSource=binary('/bullock-cart.glb').then(loadCart).catch(()=>null)
 const personSource=binary('/farmer.glb').then(loadFarmer).catch(()=>null)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.08,240)
 const mountains=new T.Group(),home=new T.Group(),villages=new T.Group()
 scene.add(mountains,home,villages)
 ranges(mountains,lite)
 if(typeof document!=='undefined')await new Promise(resolve=>setTimeout(resolve,0))
 if(signal?.aborted)return
 field(home,lite)
 const birds=flock(),sun=mountains.getObjectByName('Sun')
 mountains.add(birds)
 const paddy=home.getObjectByName('A ripening crop')
 const [cart,farmer]=await Promise.all([cartSource,personSource])
 if(signal?.aborted)return
 if(cart){
  // The cart animation is driven exclusively by the camera distance.
  cart.userData.dynamic=false
  home.add(cart)
 }
 scene.fog=new T.Fog(0xdddcb2,6.3,43)
 scene.fog.color.setRGB(.877,.867,.724)
 scene.traverse(o=>{if(o.isMesh)o.material.fog=false})
 const place=buildJourney(villages,lite,farmer)
 const wind=[]
 scene.traverse(o=>{if(o.material?.userData.time)wind.push(o.material.userData.time)})
 const render=cpu?new Software(canvas):new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
 if(!cpu){render.outputColorSpace=T.LinearSRGBColorSpace;render.setClearColor(0,0)}
 let state={...initial},waiting=0,disposed=false,painted=false
 let w,h,quick=false,changed=true,travelUntil=0,progress=initial.progress
 let previous=0,elapsed=0,px=0,py=0,lastCart=null,revision=0
 function size(){
  const {width,height,dpr}=state
  const ratio=Math.min(cpu?1.12:1.65,Math.max(1,dpr),Math.sqrt((cpu?1860000:3080000)/(width*height)))
  w=Math.round(width*ratio);h=Math.round(height*ratio)
  quick=false;changed=true;revision++
  render.setSize(w,h,false)
 }
 function tick(t){
  waiting=0
  if(disposed||state.hidden||state.freeze)return
  const delta=state.progress-progress
  const dt=Math.min(.15,(t-previous)*.001)
  const {compact,paused}=state
  if(paused&&!changed&&painted)return
  if(!paused)waiting=schedule(tick)
  const fps=cpu?(abs(delta)>.001?26:16):lite?40:60
  if(!changed&&dt<1/fps-.001&&painted)return
  if(cpu){
   if(abs(delta)>.001&&!paused)travelUntil=t+165
   const lighter=t<travelUntil&&w*h>540000&&!paused
   if(lighter!==quick){
    quick=lighter;revision++
    const scale=quick?Math.sqrt(475000/(w*h)):1
    render.setSize(Math.round(w*scale),Math.round(h*scale),false)
   }
  }
  previous=t;changed=false
  if(paused)progress=Math.round(state.progress)
  else if(cpu||abs(delta)<.001)progress=state.progress
  else progress+=delta*(1-Math.exp(-dt*13.2))
  if(!paused)elapsed+=dt
  if(!cpu){
   px=lerp(px,paused||compact?0:state.x,.064)
   py=lerp(py,paused||compact?0:state.y,.064)
  }
  const aspect=w/h
  const [x,y,z,pitch,yaw,fov,cx]=rail(progress,aspect,compact)
  home.visible=z>-17.85
  paddy.visible=z>-10.75
  place(z,elapsed,true)
  const sunset=Math.max(0,Math.min(1,(progress-6.5)/1.5))
  mountains.position.set(x*.72,0,z-13)
  sun.position.set(sunset*1.7,-3.1*sunset,0)
  camera.position.set(x+px*.27,y+py*.14,z)
  camera.rotation.set(pitch+py*.006,yaw+px*.009,0,'YXZ')
  camera.fov=fov
  camera.setViewOffset(w,h,-w*(compact?.028:Math.min(.125,Math.max(-.049,(aspect-1.51)*.147))),0,w,h)
  if(cart){
   cart.visible=progress<1.44
   if(cart.visible&&lastCart!==cx){
    lastCart=cx
    cart.position.set(cx,.006,road(cx));cart.rotation.y=-PI+Math.atan(.55+(cx<1?.75*cos((1-cx)*.82):0))
    const dist=4.16-cx
    cart.userData.mixer.setTime(.21+Math.max(0,dist)*.59)
    cart.userData.wheels.rotation.z=-dist*1.52
   }
  }
  flap(birds,elapsed)
  if(compact)birds.position.x+=.7
  for(const item of wind)item.value=elapsed
  if(cpu)render.render(scene,camera,revision+'-'+progress.toFixed(4),elapsed)
  else render.render(scene,camera)
  if(!painted){painted=true;onFirstFrame()}
 }
 function update(v){
  const resize=state.width!==v.width||state.height!==v.height||state.dpr!==v.dpr||state.compact!==v.compact
  if(state.paused!==v.paused||state.hidden!==v.hidden||state.freeze!==v.freeze||v.paused&&Math.round(v.progress)!==progress)changed=true
  state={...v}
  if(resize)size()
  if(!waiting&&(!state.paused||changed)&&!disposed&&!state.hidden&&!state.freeze)waiting=schedule(tick)
 }
 size()
 update(initial)
 return {update,destroy(){
  disposed=true;stop(waiting)
  scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
  render.dispose()
  if(!cpu)render.forceContextLoss()
 }}
}
