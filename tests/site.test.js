import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import * as THREE from 'three'
import {pages,roles,sources} from '../src/story.js'
import {enquiry} from '../worker/handler.js'
import {loadCart} from '../src/land/cart.js'
import {study} from '../src/land/studies.js'
import {assemble,readChar} from '../src/land/stage.js'
import {Software} from '../src/land/software.js'
import {field} from '../src/land/farm.js'
import {buildJourney,loadFarmer,rail,route} from '../src/land/journey.js'
import {ranges} from '../src/land/foothills.js'

test('Every chapter and next-page link has a destination',()=>{
 assert.equal(pages.length,6)
 assert.equal(new Set(pages.map(x=>x.path)).size,pages.length)
 assert.deepEqual(pages.map(x=>x.name),['Home','About Us','Fieldwork','Our Approach','Growth','People'])
 for(const page of pages){
  if(!page.steps){assert.ok(['/about','/fieldwork','/people'].includes(page.path)); continue}
  assert.ok(page.steps.length>=2)
  for(const chapter of page.steps){
   assert.ok(chapter.title && (chapter.quote||chapter.body))
   assert.ok(page===pages[0]?chapter.scene in route:!!chapter.label)
   if(chapter.link)assert.ok(pages[chapter.link[0]])
  }
 }
})
test('The only raster files are the InHUB logo and portrait and the cart retains its attribution and animation',async()=>{
 const files=fs.readdirSync('public',{recursive:true})
 assert.deepEqual(files.sort().filter(name=>/\.(png|jpe?g|gif|svg|webp|apng|avif|hdr|exr|tiff?)$/i.test(name)),['inhub.webp','rohan-toppo.png'])
 const data=fs.readFileSync('public/bullock-cart.glb')
 const doc=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)))
 assert.equal(doc.images,undefined);assert.equal(doc.textures,undefined)
 assert.ok(doc.animations[0].channels.length>0)
 assert.ok(doc.asset.extras.author.startsWith('bhagathgoud'))
 assert.ok(data.length<2300000)
 const model=await loadCart(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength))
 for(const time of [0,.21,.6]){
  model.userData.mixer.setTime(time)
  model.updateMatrixWorld(true)
  model.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update()})
  const box=new THREE.Box3().setFromObject(model,true)
  assert.ok(box.min.y>=-.09 && box.max.y>2.15 && box.max.y<3.2)
  assert.ok(box.min.z>-3&&box.max.z<3)
 }
})
test('All six study models render at three viewing angles',()=>{
 const cam=new THREE.PerspectiveCamera(39,1,.08,220)
 cam.position.z=6
 for(const scene of ['straw','kiln','char','soil','plot','cluster']){
  let obj=study(scene)
  const raster=new Software()
  raster.setSize(280,280)
  for(const y of [0,1.3,3.8]){
   obj.rotation.y=y
   raster.render(obj,cam)
   assert.ok(raster.pixels.reduce((n,v)=>n+(v!==0),0)>700,scene)
  }
 }
})
test('Terrain draws on desktop and on reduced-detail devices',()=>{
 for(const lite of [false,true]){
  const group=new THREE.Group()
  ranges(group,lite);field(group,lite)
  const camera=new THREE.PerspectiveCamera(46,1.5,.08,240)
  camera.position.set(0,3.36,13)
  const raster=new Software()
  raster.setSize(480,320);raster.render(group,camera)
  assert.ok(raster.pixels.filter(v=>v!==0).length>70000)
 }
})
const body={name:'Preview Check',email:'sample@example.com',role:'Other',message:'Local form check.',consent:true}
const request=(fields={})=>new Request('https://local.test/api/enquiries',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...body,...fields})})
test('Valid enquiry persists exactly once. Invalid entries are rejected and backend failure is visible.',async()=>{
 const db=new DatabaseSync(':memory:')
 for(const f of fs.readdirSync('drizzle').filter(f=>f.endsWith('.sql')))db.exec(fs.readFileSync('drizzle/'+f,'utf8'))
 const DB={prepare:s=>({bind:(...args)=>({run:async()=>({success:true,meta:db.prepare(s).run(...args)})})})}
 assert.equal((await enquiry(request(),{DB})).status,201)
 for(const diff of [{consent:false},{email:'bad'},{message:'  '},{role:'no'},{name:' '}])assert.equal((await enquiry(request(diff),{DB})).status,400)
 assert.equal((await enquiry(request(),{})).status,503)
 const rows=db.prepare('SELECT * FROM enquiries').all()
 assert.equal(rows.length,1);assert.equal(rows[0].email,body.email)
 db.close()
})
test('Production requests serve all page routes and preserve the form API',async()=>{
 const {default:worker}=await import('../dist/server/index.js')
 for(const p of pages){
  const response=await worker.fetch(new Request('https://test.local'+p.path),{})
  assert.equal(response.status,200)
  const html=await response.text()
  if(p.alias){const old=await worker.fetch(new Request('https://test.local'+p.alias),{});assert.equal(await old.text(),html)}
  assert.ok(html.includes('Origin Carbon — '+p.title))
  for(const [,path] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g))assert.ok(fs.existsSync('dist/client'+path))
 }
 assert.equal((await worker.fetch(request({consent:false}),{})).status,400)
 const files=fs.readdirSync('dist/client',{recursive:true})
 assert.deepEqual(files.sort().filter(name=>/\.(png|jpe?g|gif|svg|webp|avif|hdr|exr|tiff?)$/i.test(name)),['inhub.webp','rohan-toppo.png'])
 assert.ok(!fs.readFileSync('src/main.jsx','utf8').includes('<img'))
})

test('The home route covers nine connected scenes and travels forward on both layouts',()=>{
 assert.deepEqual(pages[0].steps.map(s=>s.scene),Object.keys(route))
 assert.equal(Object.keys(route).length,9)
 for(const aspect of [.69,.82,1.23,1.76,2.26]){
  let last=100
  for(let step=0;step<=800;step++){
   const pose=rail(step/100,aspect,aspect<1)
   assert.ok(pose.every(Number.isFinite)&&pose[1]>1.3)
   assert.ok(pose[2]<last)
   if(step)assert.ok(last-pose[2]<.19)
   last=pose[2]
  }
  assert.ok(last< -68)
 }
})
test('Both local typefaces and a texture-free, attributed farmer ship with the site',async()=>{
 const assets=fs.readdirSync('dist/client/assets')
 assert.ok(assets.some(name=>name.startsWith('poppins-latin-400-')))
 assert.ok(fs.existsSync('dist/client/FlechaTestL-Medium.otf'))
 const file=fs.readFileSync('dist/client/farmer.glb')
 const spec=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)))
 assert.equal(spec.images,undefined)
 assert.equal(spec.textures,undefined)
 assert.ok(spec.asset.extras.author.includes('svgmishra95'))
 assert.ok(spec.meshes.every(m=>m.primitives.every(p=>p.attributes.COLOR_0!==undefined)))
 const farmer=await loadFarmer(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength))
 const size=new THREE.Box3().setFromObject(farmer).getSize(new THREE.Vector3())
 assert.ok(size.y>1.9&&size.y<2.2)
 assert.ok(size.x<1.5)
 const group=new THREE.Group()
 const show=buildJourney(group,true,farmer)
 const raster=new Software(),camera=new THREE.PerspectiveCamera(46,1.65,.08,240)
 raster.setSize(264,160)
 for(let i=2;i<=8;i++){
  const [x,y,z,pitch,yaw,lens]=rail(i,1.65,false)
  camera.position.set(x,y,z);camera.rotation.set(pitch,yaw,0,'YXZ')
  camera.fov=lens;camera.updateProjectionMatrix()
  show(z,2,true);raster.render(group,camera)
  assert.ok(raster.pixels.filter(v=>v!==0).length>11500,'coverage at stop '+i)
 }
 show(-21,1,false)
 assert.equal(group.visible,false)
})

test('Every material, plot, and connected village renders in the alternate renderer',async()=>{
 const arrayBuffer=path=>{const f=fs.readFileSync('public/'+path+'.glb');return f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength)}
 const farmer=await loadFarmer(arrayBuffer('farmer'))
 const shape=arrayBuffer('biochar')
 const spec=JSON.parse(Buffer.from(shape).subarray(20,20+new DataView(shape).getUint32(12,true)))
 assert.equal(spec.images,undefined);assert.equal(spec.textures,undefined)
 assert.ok(spec.accessors[0].count>90000)
 const pile=await readChar(shape)
 assert.equal(sources[0][0],'Rice husks')
 for(const growth of [true,false]){
  const {scene,camera,position}=assemble(growth,farmer,pile)
  const steps=pages[growth?4:3].steps
  const raster=new Software()
  for(const width of [191,300]){
   raster.setSize(width,230)
   for(let s=0;s<=steps.length-1;s+=.5){
    for(let choice=-1;choice<(!growth&&s===0?sources.length:0);choice++){
     position(s,2.8,width/230,choice,.04,0)
     raster.render(scene,camera)
     assert.ok(raster.pixels.filter(x=>x!==0).length>950,steps[Math.round(s)].title+' selection '+choice)
    }
   }
  }
 }
})
test('Shared navigation, footer and enquiry choices stay consistent',async()=>{
 const main=fs.readFileSync('src/main.jsx','utf8'),shared=fs.readFileSync('src/Shared.jsx','utf8')
 assert.equal((main.match(/<Footer /g)||[]).length,1)
 const footer=shared.split('export function Footer')[1].split('export function Link')[0]
 assert.ok(footer.includes('<Social/>')&&footer.includes('<Brand '))
 assert.doesNotMatch(footer,/Continue to|Get in touch|Back to top|Privacy|Cultivate Value/i)
 assert.equal(fs.existsSync('src/sound.js'),false)
 const app=fs.readdirSync('src').filter(n=>n.endsWith('.jsx')).map(n=>fs.readFileSync('src/'+n,'utf8')).join(' ')
 assert.doesNotMatch(app,/sound off|audiocontext|mentors?|September 2025/i)
 assert.equal((app.match(/<img /g)||[]).length,2)
 for(const [role] of roles){
  const DB={prepare:()=>({bind:()=>({run:async()=>({success:true,meta:{changes:1}})})})}
  assert.equal((await enquiry(request({role}),{DB})).status,201)
 }
})

test('Growth hands off from the trial field to a farmer and then five neighbouring villages',async()=>{
 const src=fs.readFileSync('public/farmer.glb')
 const actor=await loadFarmer(src.buffer.slice(src.byteOffset,src.byteOffset+src.byteLength))
 const {scene,position}=assemble(true,actor,null)
 const [field,choice,map]=scene.children
 assert.equal(scene.children.length,3)
 assert.ok(field.getObjectByName('Terai pilot field'))
 assert.ok(choice.getObjectByName('Fodder, grain and a sample of char'))
 assert.equal(map.getObjectsByProperty('name','Potential neighbouring village').length,5)
 assert.equal(map.getObjectsByProperty('name','Link between villages').length,5)
 for(const [value,visible] of [[0,[field]],[.5,[field,choice]],[1,[choice]],[1.5,[choice,map]],[2,[map]],[1.5,[choice,map]],[0,[field]]]){
  position(value,0,1)
  assert.deepEqual(scene.children.filter(o=>o.visible).map(o=>o.id),visible.map(o=>o.id))
  for(const part of visible)assert.ok(part.scale.x>.01)
  if(visible.length===2){
   assert.ok(visible[0].position.x<0&&visible[1].position.x>0)
   assert.ok(visible[0].position.y>0&&visible[1].position.y<0)
  }
 }
})

test('Pages share the new typography, credits and motion preferences without floating scroll controls',()=>{
 const read=path=>fs.readFileSync('src/'+path,'utf8')
 const app=['main','Shared','Exhibition','Article','Panorama'].map(x=>read(x+'.jsx')).join('\n')
 assert.doesNotMatch(app,/rideHint|ridebar|modelNav|[Pp]ause motion|Story chapters|campus connection|Read our story|The mind behind Origin Carbon/i)
 assert.match(app,/prefers-reduced-motion: reduce/)
 assert.match(app,/3D model credits/)
 assert.match(app,/InHUB Entrepreneurship Cell/)
 assert.match(app,/paused=\{paused\} continuous/)
 assert.doesNotMatch(read('Article.jsx'),/Inspiria Knowledge Campus/)
 assert.match(read('style.css'),/h1,h2,h3,h4,h5,h6,b,strong,summary\{font:500 [^}]*"Flecha"/)
 assert.match(read('editorial.css'),/\.movingLand\{position:sticky/)
 assert.ok(fs.readdirSync('dist/client/assets').some(name=>/^scenery\.worker-.+\.js$/.test(name)))
})

test('Static rendering can reuse the cart until the camera moves',async()=>{
 const data=fs.readFileSync('public/bullock-cart.glb')
 const cart=await loadCart(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength))
 cart.userData.dynamic=false
 const camera=new THREE.PerspectiveCamera(38,1,.1,42)
 camera.position.set(0,1.5,10)
 const raster=new Software()
 raster.setSize(180,180)
 const calls=raster.paint.bind(raster)
 let draws=0
 raster.paint=(...args)=>{draws++;return calls(...args)}
 raster.render(cart,camera,'still',.2)
 const initial=draws
 const snapshot=raster.pixels.slice()
 assert.ok(initial>0&&snapshot.some(v=>v!==0))
 raster.render(cart,camera,'still',.6)
 assert.equal(draws,initial)
 assert.deepEqual(raster.pixels,snapshot)
 camera.position.x=1
 raster.render(cart,camera,'moved',.7)
 assert.ok(draws>initial)
 assert.notDeepEqual(raster.pixels,snapshot)
})
