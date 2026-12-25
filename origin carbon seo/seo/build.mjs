import {build} from 'vite'
import {readFileSync,writeFileSync,copyFileSync} from 'node:fs'
import {pages} from '../src/story.js'
import {metadata} from './meta.js'
const out='dist/client/'
let updated=false
// Integrate with the existing React navigation effect without replacing the component.
await build({plugins:[{name:'origin-head',enforce:'pre',transform(code,id){
 if(!id.endsWith('/src/main.jsx'))return
 const title=/document\.title\s*=.*pages\[page\]\.title/
 if(!title.test(code))throw Error('Check title handling in src/main.jsx before building')
 updated=true
 return "import {updateHead} from '../seo/meta.js'\n"+code.replace(title,'updateHead(pages[page].path)')
}}]})
if(!updated)throw Error('Missing navigation integration')
const template=readFileSync(out+'index.html','utf8').replace(/<title>.*?<\/title>|<meta name="description"[^>]*>|<link rel="(?:shortcut )?icon"[^>]*>/g,'')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
for(const {path} of pages){
 const m=metadata(path)
 const tags=[
 '<title>'+esc(m.title)+'</title>',
 '<meta name="description" content="'+esc(m.description)+'">',
 '<link rel="canonical" href="'+m.url+'">',
 '<link rel="icon" href="/favicon.ico">',
 '<link rel="icon" type="image/png" sizes="96x96" href="/icon.png">',
 '<link rel="apple-touch-icon" href="/logo.png">',
 ...Object.entries(m.og).map(([k,v])=>'<meta property="og:'+k+'" content="'+esc(v)+'">'),
 '<script type="application/ld+json" id="oc-schema">'+JSON.stringify(m.graph).replaceAll('<','\\u003c')+'</script>'
 ]
 writeFileSync(out+(path==='/'?'index':path.slice(1))+'.html',template.replace('</head>',()=>tags.join('\n')+'\n</head>'))
}
for(const file of ['logo.png','share.png','icon.png','favicon.ico'])copyFileSync('seo/'+file,out+file)
const urls=pages.map(p=>metadata(p.path).url)
writeFileSync(out+'sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(url=>'<url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n')
writeFileSync(out+'robots.txt','User-agent: *\nAllow: /\nSitemap: '+urls[0]+'sitemap.xml\n')
