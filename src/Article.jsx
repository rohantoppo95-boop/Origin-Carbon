import React,{useLayoutEffect,useRef} from 'react'
import {animate} from 'animejs'
import {Contact,Link,Social} from './Shared'
import {Panorama,Air} from './Panorama'

const titles={
 1:['About us','A question after harvest.','What if the last part of one harvest could become the first part of the next?'],
 2:['Fieldwork  ·  The Terai','Before we build, we listen.','We spoke with farmers in the Terai region about what they grow, what they keep and what makes a season difficult.'],
 5:['People','The next chapter is built together.','A farmer knows when the soil needs water. A researcher can help explain why. Origin Carbon began with the belief that both should shape what happens next.']
}
const field=[
 ['The growing season','A good season takes work.','We heard about the price of fertiliser, the struggle to irrigate a field on time and the pests that can undo months of care. Farmers wanted to know what a change in practice would mean for their next crop.'],
 ['After harvest','Straw already has a job.','Some farmers store paddy straw for cattle. Others sell a portion of the harvest residues or return material to the soil. Where cattle eat the straw, their manure can find its way back to the field.'],
 ['The next question','How much is truly spare?','A farmer may have stalks to spare one season and need every bundle the next. We would record how much a household keeps, what it sells and when the remainder is available. Only then can we talk about a pilot.']
]
const materials=[
 ['Rice husks and straw','Husks come from milling rice. Straw stays in the field after harvest. We need to ask millers and farmers separately what they use, sell or store.'],
 ['Maize stalks, husks and cobs','Shelling maize leaves a cob, and the dry stalk and husk may be useful for feed or bedding. We would check what already has a use at home.'],
 ['Prunings, branches and waste wood','Clean prunings and untreated log offcuts may suit a trial if we can trace their origin. We would leave wood in place where it is needed for fuel, fencing or soil protection.'],
 ['Manure as a later possibility','Manure already returns nutrients to many fields. Its moisture and composition make it a separate question for future research. It is outside the first proposed trial.']
]
function About({go}){
 return <>
  <section className="wrap prose storyText">
   <div data-in><p className="kicker">Where we began</p><h2>At the foot of the Himalayas.</h2></div>
   <div data-in><p>In the Terai, rivers carry water from the Eastern Himalayas onto the plains. Rice, maize and vegetables grow side by side. When the grain leaves the field, the rest of the plant begins a different journey.</p>
   <p>Some straw ends up under a roof, ready for the cattle. Some material goes back into the soil. Our first conversations changed how we thought about the word “waste”.</p></div>
  </section>
  <section className="wideQuote" data-in><p className="kicker">Our purpose</p><h2>Global impact begins<br/>on the ground.</h2><p>We’re exploring whether farmers can turn genuinely spare residues into biochar, keep carbon in the soil and share in the value of the work.</p></section>
  <section className="wrap compass"><div data-in><p className="kicker">The journey so far</p><h2>From an idea to the field.</h2></div>
   <div className="moments">
    <article data-in><span>2025</span><h3>The first question</h3><p>In Siliguri, a student began looking into a way for small farms to take part in carbon removal.</p></article>
    <article data-in><span>2026</span><h3>Learning from farmers</h3><p>In the Terai, farmers showed us why any proposal has to account for household needs, crop cycles and the cost of getting through a season.</p></article>
    <article data-in><span>Next</span><h3>Designing a local trial</h3><p>We’re looking for farmers and researchers to choose suitable materials and design a fair comparison between plots with and without biochar.</p></article>
   </div>
  </section>
  <section className="wrap ecosystem" data-in>
   <div className="roots"><p className="kicker">Our beginnings</p><h2>The community behind our first steps.</h2></div>
   <div className="incubator">
    <div className="inhubMark"><img src="/inhub.webp" width="2048" height="2048" alt="InHUB Entrepreneurship Cell" loading="lazy" decoding="async"/></div>
    <div><p>An Ecosystem that has been a pillar of support since the very beginnings of Origin Carbon. Through learning, guidance and encouragement, it has helped shape what began as a spark of curiosity into the venture we are building today.</p>
    <Link to={2} go={go}>Explore our fieldwork</Link></div>
   </div>
  </section>
 </>
}
function Field({go}){
 return <>
  <section className="wrap observations">
   {field.map(([tag,title,body])=><article className="prose" data-in key={tag}><div><p className="kicker">{tag}</p><h2>{title}</h2></div><p>{body}</p></article>)}
  </section>
  <section className="wrap inventory"><div data-in><p className="kicker">Beyond paddy</p><h2>What else could we use?</h2><p>These are materials to investigate. Their suitability and local availability are still open questions.</p></div>
   <div className="faqs" data-in>{materials.map(([title,body],i)=><details key={title} name="materials" open={i===0}><summary>{title}</summary><p>{body}</p></details>)}</div>
  </section>
  <section className="wideQuote closing" data-in><p className="kicker">From fieldwork to a pilot</p><h2>What happens to<br/>the surplus?</h2><Link to={3} go={go} className="solid">Explore our approach</Link></section>
 </>
}
function People(props){
 return <>
  <section className="wrap founder" id="founder" aria-labelledby="founder-name">
   <div className="portrait" data-in><img src="/rohan-toppo.png" alt="Rohan Toppo" width="350" height="450" decoding="async"/></div>
   <div className="bio" data-in>
    <p className="kicker">Founder</p><h2 id="founder-name">Rohan Toppo</h2>
    <p>Rohan started Origin Carbon with a question about the farms of North Bengal. What could farmers do with the part of a harvest they no longer need?</p>
    <p>Across the Terai, farmers told him how much of that harvest already feeds cattle or goes back to the soil. Their answers are shaping the biochar trial he’s designing, from the materials a family can spare to the changes they want to see in their fields.</p>
    <Social founder/>
   </div>
  </section>
  <section className="wrap voices" data-in><p className="kicker">Work with us</p><h2>Who can help shape the trial?</h2><div>
   <article><h3>Farmers</h3><p>Tell us what you grow, how you use the harvest and what you want a trial to answer.</p></article>
   <article><h3>Researchers</h3><p>Help us choose soil tests, compare plots and check the quality of the biochar.</p></article>
   <article><h3>Project partners</h3><p>Work with us on field equipment, local training and transparent carbon accounting.</p></article></div></section>
  <Contact {...props}/>
 </>
}
export function Article(props){
 const {page,paused}=props
 const [label,title,intro]=titles[page]
 const box=useRef()
 useLayoutEffect(()=>{
  if(paused)return
  const observer=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting){
    animate(e.target,{opacity:[.35,1],translateY:[14,0],duration:525,ease:'out(3)'})
    observer.unobserve(e.target)
   }
  },{threshold:.035})
  box.current.querySelectorAll('[data-in]').forEach(el=>observer.observe(el))
  return ()=>observer.disconnect()
 },[paused])
 return <div ref={box} className={'article variant'+page}>
  <div className="landTrack"><div className="movingLand"><Panorama page={page} paused={paused} continuous/></div></div>
  <Air page={page}/>
  <section className="artCover">
   <div className="coverWords"><p className="kicker">{label}</p><h1>{title}</h1><p>{intro}</p></div>
  </section>
  <div className="articleBody">{page===1?<About {...props}/>:page===2?<Field {...props}/>:<People {...props}/>}</div>
 </div>
}
