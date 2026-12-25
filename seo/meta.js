const base='https://www.origincarbon.in'
const pages={
 '/':['Origin Carbon | Carbon Dioxide Removal in North Bengal','Origin Carbon is an Indian climate-tech startup focused on carbon dioxide removal through biochar, connecting agricultural residues, soil health and long-term carbon storage.'],
 '/about':['About Origin Carbon | Our beginnings in Siliguri','Learn how Origin Carbon began in Siliguri and why the farms of the Eastern Himalayan foothills shaped our plans for a biochar trial.'],
 '/fieldwork':['Fieldwork in the Terai | Origin Carbon','Farmers in the Terai explain how they use straw after harvest and which rice husks, maize stalks and other residues a farm might spare.'],
 '/our-approach':['Our proposed biochar pilot | Origin Carbon','Follow the proposed journey from surplus crop residues through a Kon-Tiki kiln to soil trials, batch tracking and independent review.'],
 '/growth':['Growing from one field | Origin Carbon','Explore how a first field trial, farmer choice and local evidence could guide expansion to other villages. Read common questions about our plans.'],
 '/people':['Rohan Toppo, founder | Origin Carbon','Meet Rohan Toppo, founder of Origin Carbon, and contact the team about field trials, research or collaboration in North Bengal.']
}
export function metadata(path){
 const [title,description]=pages[path]
 const url=base+path
 const org={'@type':'Organization','@id':base+'/#organization',name:'Origin Carbon',url:base+'/',logo:base+'/logo.png',description:'Origin Carbon is an Indian climate-tech startup based in Siliguri, North Bengal, focused on developing biochar-based carbon dioxide removal solutions. Rooted in the Eastern Himalayan foothills, the venture brings together agricultural residue management, soil regeneration, farmer livelihoods and scientifically measurable carbon removal.',slogan:'Cultivate Value',address:{'@type':'PostalAddress',addressLocality:'Siliguri',addressRegion:'West Bengal',addressCountry:'IN'},knowsAbout:['Biochar carbon removal','Agricultural residue management','Soil carbon storage'],email:'contact@origincarbon.in',founder:{'@type':'Person',name:'Rohan Toppo',url:base+'/people'}}
 const site={'@type':'WebSite','@id':base+'/#website',name:'Origin Carbon',url:base+'/',publisher:{'@id':org['@id']}}
 const page={'@type':'WebPage',url,name:title,description,inLanguage:'en-IN',isPartOf:{'@id':site['@id']}}
 const graph={'@context':'https://schema.org','@graph':[org,site,page]}
 const og={type:'website',site_name:'Origin Carbon',title,description,url,locale:'en_IN',image:base+'/share.png','image:width':'1200','image:height':'630','image:alt':'Origin Carbon logo'}
 return {title,description,url,graph,og}
}
export function updateHead(path){
 const m=metadata(path)
 document.title=m.title
 document.querySelector('meta[name="description"]').content=m.description
 document.querySelector('link[rel="canonical"]').href=m.url
 for(const [key,value] of Object.entries(m.og))document.querySelector('meta[property="og:'+key+'"]').content=value
 document.getElementById('oc-schema').textContent=JSON.stringify(m.graph)
}
