import {startScenery} from './scenery.js'
let renderer,latest
self.onmessage=async({data})=>{
 latest=data.state
 if(data.type==='start'){
  try{
   renderer=await startScenery(data.canvas,latest,()=>self.postMessage('ready'))
   renderer.update(latest)
  }catch{self.postMessage('fallback')}
 }else{
  renderer?.update(latest)
  self.postMessage('received')
 }
}
