import {defineConfig} from 'vite'
import {readFileSync,mkdirSync,readdirSync} from 'node:fs'
import {enquiry} from './worker/handler.js'
import {DatabaseSync} from 'node:sqlite'
export default defineConfig({
 server:{allowedHosts:['terminal.local']},
 build:{outDir:'dist/client',chunkSizeWarningLimit:750},
 plugins:[{name:'enquiries',configureServer(server){
  mkdirSync('.sites-runtime',{recursive:true})
  const db=new DatabaseSync('.sites-runtime/development.sqlite')
  if(!db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='enquiries'").get()){
   for(const sql of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+sql,'utf8'))
  }
  const DB={prepare:sql=>({bind:(...args)=>({run:async()=>({success:true,meta:db.prepare(sql).run(...args)})})})}
  server.middlewares.use('/api/enquiries',async(req,res)=>{
   const payload=[];for await(const a of req)payload.push(a)
   const request=new Request('https://local.test/api/enquiries',{method:req.method,headers:req.headers,body:req.method==='POST'?Buffer.concat(payload):undefined})
   const result=await enquiry(request,{DB});res.writeHead(result.status,Object.fromEntries(result.headers.entries()));res.end(await result.text())
  })
 }}]
})
