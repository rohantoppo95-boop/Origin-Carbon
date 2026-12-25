import React,{useState,useEffect,useRef,useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {animate,stagger} from 'animejs'
import {pages,email} from './story'
import {Brand,Footer,Link} from './Shared'
import {Article} from './Article'
import {Exhibition} from './Exhibition'
import './style.css'
import './editorial.css'

const findPage=()=>Math.max(0,pages.findIndex(p=>[p.path,p.alias].includes(location.pathname.replace(/\/$/,'')||'/')))


function Home({go,paused,footer}){
 const steps=pages[0].steps
 const [step,setStep]=useState(0),[failed,setFailed]=useState(false)
 const host=useRef(),world=useRef(),stage=useRef(),ride=useRef(),label=useRef(),prev=useRef(0),still=useRef(paused)
 const item=steps[step]
 const distance=()=>Math.max(1,ride.current.offsetHeight-stage.current.offsetHeight)
 const jump=i=>window.scrollTo({top:i>=steps.length?ride.current.offsetHeight:i*distance()/(steps.length-1),behavior:paused?'instant':'smooth'})
 // The shared footer is a later sibling. Measure it only after React has attached both refs.
 useEffect(()=>{
  const sync=()=>{
   if(!ride.current||!stage.current)return
   const height=ride.current.offsetHeight,h=stage.current.offsetHeight
   const progress=Math.max(0,Math.min(scrollY/Math.max(1,height-h),1))*(steps.length-1)
   const i=Math.round(progress)
   if(i!==Math.round(prev.current))setStep(i)
   prev.current=progress
   world.current?.move(progress);world.current?.hold(scrollY>=height)
   label.current?.style.setProperty('--drift',still.current?'0px':(i-progress)*32+'px')
  }
  const resize=()=>{
   if(!ride.current||!footer.current)return
   ride.current.style.setProperty('--closing',footer.current.getBoundingClientRect().height+'px')
   sync()
  }
  const observer=new ResizeObserver(resize);observer.observe(footer.current);observer.observe(stage.current)
  resize()
  window.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',resize)
  return ()=>{observer.disconnect();window.removeEventListener('scroll',sync);window.removeEventListener('resize',resize)}
 },[])
 useEffect(()=>{
  let killed=false,el=host.current
  const controller=new AbortController()
  const unavailable=error=>{if(!killed){console.error(error);setFailed(true)}}
  import('./land/world').then(m=>!killed&&m.createWorld(el,controller.signal,unavailable)).then(view=>{
   if(!view)return
   if(killed){view.destroy();return}
   world.current=view
   view.move(prev.current);view.pause(still.current)
  }).catch(unavailable)
  return ()=>{killed=true;controller.abort();world.current?.destroy()}
 },[])
 useEffect(()=>{still.current=paused;world.current?.pause(paused)},[paused])
 useEffect(()=>{
  const key=e=>{
   if(!ride.current||e.altKey||e.ctrlKey||e.metaKey||ride.current.closest('[inert]')||scrollY>distance()+innerHeight*.3)return
   if(e.key==='ArrowRight'){e.preventDefault();jump(step+1)}
   if(e.key==='ArrowLeft'){e.preventDefault();jump(Math.max(step-1,0))}
  }
  window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)
 },[step,paused])
 useLayoutEffect(()=>{
  if(paused){label.current.querySelectorAll('.reveal').forEach(e=>{e.style.opacity=1;e.style.transform='none'});return}
  const tween=animate(label.current.querySelectorAll('.reveal'),{opacity:[0,1],translateY:[15,0],delay:stagger(26),duration:335,ease:'out(3)'})
  return ()=>tween.cancel()
 },[step,paused])
 const Heading=step===0?'h1':'h2'
 return <div>
  <div className="world" data-journey="true" data-view={item.scene} aria-hidden="true">
   <div className="sky"/><div className="stage3d" ref={host}/><div className="veil"/><div className="sunset"/>
  </div>
  <div ref={ride} className="ride journey">
   <div className="screen" ref={stage}>
    {failed&&<p role="alert" className="retry homeRetry">The landscape couldn’t load. <button onClick={()=>location.reload()}>Try again</button></p>}
    <section className={'writing '+(step===0?'opening home':'')} ref={label} aria-live="polite" aria-atomic="true" key={step}>
     <div className="kicker reveal">{item.kicker}</div>
     <Heading className="reveal">{item.title.map((str,i)=><span key={str}>{str}{i<item.title.length-1?' ':null}</span>)}</Heading>
     <p className="body reveal">{item.body}</p>
     {item.link&&<div className="reveal"><Link to={item.link[0]} go={go} anchor={step===steps.length-1?'founder':''}>{item.link[1]}</Link></div>}
    </section>
   </div>
  </div>
 </div>
}
function App(){
 const [route,setRoute]=useState(()=>({page:findPage(),hash:location.hash})),{page,hash}=route
 const [menu,setMenu]=useState(false),[paused,setPaused]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 useEffect(()=>{
  const preference=matchMedia('(prefers-reduced-motion: reduce)')
  const apply=()=>setPaused(preference.matches)
  preference.addEventListener('change',apply)
  return ()=>preference.removeEventListener('change',apply)
 },[])
 const dialog=useRef(),hamburger=useRef(),main=useRef(),footer=useRef(),header=useRef()
 useLayoutEffect(()=>{
  document.title='Origin Carbon — '+pages[page].title
  history.scrollRestoration='manual'
  const target=hash==='#pilot'?'contact':hash.slice(1)
  if(target&&document.getElementById(target))document.getElementById(target).scrollIntoView({behavior:'instant'})
  else window.scrollTo({top:0,behavior:'instant'})
  if(main.current)main.current.focus({preventScroll:true})
  const sync=()=>header.current.classList.toggle('scrolled',scrollY>32)
  sync();window.addEventListener('scroll',sync,{passive:true})
  return ()=>window.removeEventListener('scroll',sync)
 },[route])
 useEffect(()=>{
  const pop=()=>{setMenu(false);setRoute({page:findPage(),hash:location.hash})}
  const close=e=>{if(e.key==='Escape'){setMenu(false);hamburger.current?.focus()}}
  window.addEventListener('popstate',pop);window.addEventListener('keydown',close)
  return ()=>{window.removeEventListener('popstate',pop);window.removeEventListener('keydown',close)}
 },[])
 useEffect(()=>{document.body.style.overflow=menu?'hidden':''},[menu])
 useLayoutEffect(()=>{
  if(paused||hash)return
  const tween=animate(main.current,{opacity:[.4,1],duration:395,ease:'out(3)'})
  return ()=>{tween.cancel();if(main.current)main.current.style.opacity=''}
 },[page])
 function go(e,n,anchor=''){
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button>0)return
  e.preventDefault()
  const hash=anchor?'#'+anchor:'',url=pages[n].path+hash
  if(location.pathname+location.hash!==url)history.pushState(null,'',url)
  setMenu(false);setRoute({page:n,hash})
 }
 const props={page,go,paused,privacy:()=>dialog.current.showModal(),interest:hash==='#pilot'}
 return <div className={'app page'+page+(paused?' paused':'')+(menu?' menuOpen':'')}>
  <header ref={header}>
   <Brand go={go}/>
   <nav aria-label="Main" id="site-menu">{pages.map((p,n)=><a href={p.path} key={p.path} aria-current={page===n?'page':undefined} onClick={e=>go(e,n)}>{p.name}</a>)}</nav>
   <button type="button" ref={hamburger} className="menuButton" aria-label={menu?'Close menu':'Open menu'} aria-controls="site-menu" aria-expanded={menu} onClick={()=>setMenu(!menu)}><i/><i/></button>
  </header>
  <main key={page} tabIndex="-1" ref={main} inert={menu}>
   {page===0?<Home {...props} footer={footer}/>:page===3||page===4?<Exhibition {...props}/>:<Article {...props}/>}
  </main>
  <div className="paper" ref={footer} inert={menu}><Footer go={go}/></div>
  <dialog ref={dialog} aria-label="Privacy"><button className="close" onClick={()=>dialog.current.close()} aria-label="Close privacy">×</button><h2>Privacy</h2><p>Origin Carbon stores the name, email, role, message and submission time that you send in our private enquiry database. We use these details to reply to your enquiry.</p><p>For corrections or deletion, email <a href={'mailto:'+email}>{email}</a>.</p></dialog>
 </div>
}
createRoot(document.getElementById('root')).render(<App/>)
