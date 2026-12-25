// Keep input, text transitions and the scroll position on the browser thread.
// The landscape owns its rendering context and can be removed mid-load.
export async function createWorld(host,signal,onError){
 const media=matchMedia('(max-width:760px) and (orientation:portrait), (max-aspect-ratio:4/5)')
 const state={width:0,height:0,dpr:1,compact:false,hidden:document.hidden,
  lite:matchMedia('(max-width:850px), (pointer:coarse)').matches,
  progress:0,paused:false,freeze:false,x:0,y:0}
 let worker,renderer,scheduled=0,closed=false,canvas,started=false,awaiting=false,changed=false
 const frame=()=>{
  cancelAnimationFrame(scheduled);scheduled=0
  if(closed)return
  if(worker&&!awaiting){
   awaiting=true;changed=false
   worker.postMessage({type:'state',state})
  }else if(renderer)renderer.update(state)
 }
 const change=()=>{
  changed=true
  if(!scheduled&&!awaiting)scheduled=requestAnimationFrame(frame)
 }
 function resize(){
  state.width=Math.max(1,host.clientWidth);state.height=Math.max(1,host.clientHeight)
  state.dpr=devicePixelRatio||1;state.compact=media.matches
  change()
 }
 function point(e){
  if(e.pointerType!=='mouse'||state.compact||state.paused||state.freeze||state.hidden)return
  state.x=e.clientX/innerWidth-.5;state.y=e.clientY/innerHeight-.5
  change()
 }
 function visibility(){
  state.hidden=document.hidden
  if(state.hidden)frame()
  else change()
 }
 function painted(){
  if(!closed)host.classList.add('painted')
 }
 function surface(){
  const c=document.createElement('canvas')
  c.setAttribute('aria-hidden','true');host.replaceChildren(c);return c
 }
 async function local(){
  if(closed||started||signal.aborted)return
  started=true
  worker?.terminate();worker=null;awaiting=false
  canvas=surface()
  try{
   const mod=await import('./scenery.js')
   if(closed||signal.aborted)return
   renderer=await mod.startScenery(canvas,state,painted,signal)
   if(closed)renderer?.destroy()
   else renderer?.update(state)
  }catch(error){
   if(!closed&&!signal.aborted)onError?.(error)
  }
 }
 const observer=new ResizeObserver(resize)
 observer.observe(host);resize()
 window.addEventListener('pointermove',point,{passive:true})
 document.addEventListener('visibilitychange',visibility)
 canvas=surface()
 if(typeof Worker!=='undefined'&&canvas.transferControlToOffscreen){
  try{
   worker=new Worker(new URL('./scenery.worker.js',import.meta.url),{type:'module'})
   worker.onmessage=({data})=>{
    if(data==='ready')painted()
    if(data==='fallback')local()
    if(data==='received'){awaiting=false;if(changed)change()}
   }
   worker.onerror=e=>{e.preventDefault();local()}
   const offscreen=canvas.transferControlToOffscreen()
   worker.postMessage({type:'start',canvas:offscreen,state},[offscreen])
  }catch{local()}
 }else local()
 return {
  move(n){if(state.progress!==n){
   state.progress=n;change()
   host.parentElement?.style.setProperty('--day-end',Math.min(1,Math.max(0,(n-6.5)/1.5)))
  }},
  pause(v){state.paused=v;change()},
  hold(v){if(state.freeze!==v){state.freeze=v;change()}},
  destroy(){
   closed=true
   cancelAnimationFrame(scheduled);observer.disconnect()
   window.removeEventListener('pointermove',point)
   document.removeEventListener('visibilitychange',visibility)
   worker?.terminate();worker=null;renderer?.destroy()
  }
 }
}
