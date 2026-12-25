import {mkdirSync,readFileSync,writeFileSync,copyFileSync} from 'node:fs'
import {pages} from '../src/story.js'
mkdirSync('dist/server',{recursive:true})
mkdirSync('dist/.openai',{recursive:true})
copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
const code=readFileSync('worker/handler.js','utf8').replace('export async function','async function')
const html=readFileSync('dist/client/index.html','utf8')
const paths=Object.fromEntries(pages.flatMap(p=>[p.path,p.alias].filter(Boolean).map(path=>[path,p.title])))
writeFileSync('dist/server/index.js',code+`
const paths=${JSON.stringify(paths)}
const html=${JSON.stringify(html)}
export default {
 async fetch(req,env){
  const url=new URL(req.url)
  const path=url.pathname.replace(/\\/$/,'')||'/'
  if(path==='/api/enquiries')return enquiry(req,env)
  if(Object.hasOwn(paths,path)){
   const body=html.replace('<title>Origin Carbon — Cultivate Value</title>','<title>Origin Carbon — '+paths[path]+'</title>')
   return new Response(req.method==='HEAD'?null:body,{headers:{'content-type':'text/html; charset=UTF-8','cache-control':'no-cache'}})
  }
  if(env.ASSETS)return env.ASSETS.fetch(req)
  return new Response('Not found',{status:404})
 }
}
`)
