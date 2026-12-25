import React,{useState} from 'react'
import {pages,email,profiles,founderLink,roles,questions} from './story'
export function Icon({name}){
 const glyphs={
  email:<><rect x="2.5" y="4.8" width="19" height="14.4" rx="2"/><path d="m3 6 9 7 9-7"/></>,
  instagram:<><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.15"/><circle cx="17.65" cy="6.6" r=".48"/></>,
  facebook:<path d="M14.1 22v-9h3.1l.55-3.52H14V7c0-1.16.62-1.88 2.1-1.88H18V2.15c-.71-.1-1.64-.19-2.65-.19-3.11 0-5.04 1.81-5.04 5.03v2.49H7v3.52h3.31v9Z"/>,
  linkedin:<><rect x="2.8" y="2.8" width="18.4" height="18.4" rx="2.6"/><path d="M7.4 10.4v6.7m4.1 0v-6.7m0 2.7c0-3.7 5.45-4.2 5.45.1v3.9"/><circle cx="7.4" cy="7.1" r=".56"/></>,
  pin:<><path d="M20 10c0 5.1-8 12-8 12S4 15.1 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/></>
 }
 return <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden="true">{glyphs[name]}</svg>
}
export function Brand({go}){
 return <a className="brand" href="/" aria-label="Origin Carbon home" onClick={e=>go(e,0)}><span aria-hidden="true">&#xe000;</span></a>
}
export function Social({founder=false}){
 const items=founder?[['linkedin','Rohan Toppo on LinkedIn',founderLink],['email','Email Rohan Toppo','mailto:'+email+'?subject=For%20Rohan%20Toppo']]:
  [['email','Email Origin Carbon','mailto:'+email],['linkedin',profiles.linkedin?'Origin Carbon on LinkedIn':'Founder Rohan Toppo on LinkedIn',profiles.linkedin||founderLink],['facebook','Facebook',profiles.facebook],['instagram','Instagram',profiles.instagram]]
 return <div className="social">{items.map(([icon,label,url])=>url?
  <a key={icon} href={url} target={icon==='email'?undefined:'_blank'} rel="noreferrer" title={label} aria-label={label}><Icon name={icon}/>{!founder&&icon==='email'&&<span className="addressText">{email}</span>}</a>:
  <span key={icon} role="img" aria-disabled="true" aria-label={label+' profile not linked'} title={label+' profile not linked'}><Icon name={icon}/></span>)}</div>
}
function Credits(){
 return <div className="credits"><span>3D model credits</span><p>
  <a href="https://sketchfab.com/3d-models/farmer-riding-bullock-cart-2127d7061b0f47fab3643c1ca7896d04">Farmer Riding Bullock Cart</a> by bhagathgoud, simplified and recoloured. <a href="https://sketchfab.com/3d-models/farmer-876557b9b42c4803b968b7a6f1bb23f0">Farmer</a> by svgmishra95, reposed and recoloured. Both under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p></div>
}
export function Footer({go}){
 return <footer>
  <div className="footerInner">
   <div className="footerIdentity"><Brand go={go}/></div>
   <div className="footerContact">
    <p>Origin Carbon is exploring how small farms in the Terai can store carbon in soil. After listening to farmers, we’re designing a trial to turn surplus crop residues into biochar and measure what changes in the field.</p>
    <Social/>
   </div>
  </div>
  <Credits/>
 </footer>
}
export function Link({to,go,anchor='',children,className='textLink'}){
 return <a className={className} href={pages[to].path+(anchor?'#'+anchor:'')} onClick={e=>go(e,to,anchor)}>{children}</a>
}
export function Contact({privacy,interest}){
 const [status,setStatus]=useState('')
 const send=async event=>{
  event.preventDefault()
  if(status==='busy')return
  const form=event.currentTarget,fields=Object.fromEntries(new FormData(form))
  fields.consent=fields.consent==='on'
  setStatus('busy')
  try{
   const response=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(fields)})
   const data=await response.json()
   if(!response.ok||!data.received)throw Error()
   form.reset();setStatus('sent')
  }catch{setStatus('failed')}
 }
 return <section className="contact wrap" id="contact">
  <div className="letter">
   <p className="kicker">Contact</p><h2>Let’s start a conversation.</h2>
   {status==='sent'?<div role="status" className="success"><h3>Thank you for reaching out.</h3><p>Origin Carbon has received your message.</p><button className="textLink" onClick={()=>setStatus('')}>Write another message</button></div>:
    <form onSubmit={send}>
     <label>Your name<input required name="name" autoComplete="name" maxLength="100" minLength="2"/></label>
     <label>Email address<input required type="email" autoComplete="email" name="email" maxLength="254"/></label>
     <fieldset><legend>I am writing as</legend><div className="choiceRow">{roles.map(([role,label])=><label key={role}><input type="radio" required name="role" value={role}/><span>{label}</span></label>)}</div></fieldset>
     <label>Message<textarea required rows="4" name="message" minLength="8" maxLength="3000" defaultValue={interest?'I’m interested in the proposed Terai pilot. Please keep me informed about next steps.':''}/></label>
     <div className="check"><input type="checkbox" id="consent" name="consent" required/><div><label htmlFor="consent">Origin Carbon may use these details to respond to my enquiry.</label> <button type="button" onClick={privacy}>Privacy</button></div></div>
     <button className="send" disabled={status==='busy'}>{status==='busy'?'Sending…':'Send message'}</button>
     {status==='failed'&&<p role="alert">We couldn’t save your enquiry. Try again or email <a href={'mailto:'+email}>{email}</a>.</p>}
    </form>}
  </div>
  <aside>
   <div><span><Icon name="email"/></span><div><p className="addressHeading">General enquiries</p><a href={'mailto:'+email}>{email}</a></div></div>
   <div><span><Icon name="pin"/></span><div><p className="addressHeading">Main office</p><address>Inhub Co-working Space, 3rd floor<br/>Inspiria Knowledge Campus, Phase II<br/>Himachal Vihar, Matigara, Siliguri<br/>District Darjeeling, West Bengal 734010</address></div></div>
  </aside>
 </section>
}

export function Faq({go}){
 return <section className="wrap qa" id="questions"><div><p className="kicker">Growth</p><h2>Common questions.</h2><Link to={5} go={go} anchor="contact">Ask a question</Link></div>
  <div className="faqs">{questions.map(([q,a,to,anchor])=><details key={q} name="questions"><summary>{q}</summary><p>{a} {to&&<Link to={to} go={go} className="inText" anchor={anchor||'founder'}>{anchor?'Write to us.':'Meet the founder.'}</Link>}</p></details>)}</div></section>
}
