import React,{useRef,useEffect,useState,useLayoutEffect} from 'react'
import {Faq,Link} from './Shared'
import {pages,sources} from './story'
const phases=[
 ['Field conversations','First round complete','Farmers in the Terai told us about their crops, household needs and existing uses for residues.'],
 ['Pilot design','In progress','Choose trial partners, document current uses and agree on the questions the first plots should answer.'],
 ['Production and testing','Planned','Assess the kiln, test batches in a laboratory and check that the material is suitable for the trial.'],
 ['Field comparison','Planned','Compare plots with and without biochar. Record soil, crop, labour and cost data across the season.'],
 ['Independent review','Planned','Submit records and calculations for an independent check before making any claim about carbon removal.']
]
function Status({go}){
 return <>
  <section className="wrap processStatus"><div><p className="kicker">Where we stand</p><h2>Five stages.<br/>One complete.</h2><p>Our first conversations are behind us. We’re now working out what the pilot should test.</p></div>
   <ol>{phases.map(([h,status,p],i)=><li key={h} className={'phase'+i}><span>{status}</span><h3>{h}</h3><p>{p}</p></li>)}</ol>
  </section>
  <section className="invite"><p className="kicker">Early interest</p><h2>Help shape the pilot.</h2>
   <p>Have a field in the Terai, a lab question or experience with biochar? Tell us how you’d like to be involved.</p>
   <Link go={go} to={5} anchor="pilot" className="solid">Register interest</Link>
  </section>
 </>
}
export function Exhibition({page,go,paused}){
 const {steps}=pages[page],growth=page===4
 const host=useRef(),text=useRef(),stage=useRef()
 const settings=useRef({paused,progress:0,turn:0,choice:-1})
 const [choice,setChoice]=useState(-1),[active,setActive]=useState(0),[failed,setFailed]=useState(false)
 const caption=growth?['A single trial plot','The farmer and the field','Illustrative locations'][active]:[choice<0?'Surplus crop residues':sources[choice][0],'Kon-Tiki kiln','Biochar fragments','Applying biochar','Comparing plots','Reviewing records'][active]
 useEffect(()=>{settings.current.paused=paused;settings.current.choice=choice},[choice,paused])
 useEffect(()=>{
  let closed=false,clean
  const controller=new AbortController()
  const el=host.current
  import('./land/stage').then(m=>!closed&&m.mountStage(el,growth,settings.current,controller.signal)).then(d=>{if(closed)d?.();else clean=d}).catch(e=>{if(!closed){console.error(e);setFailed(true)}})
  return ()=>{closed=true;controller.abort();clean?.()}
 },[growth])
 const centers=useRef([])
 useLayoutEffect(()=>{
  let scroll
  function measure(){
   if(!text.current||!stage.current)return
   const tight=matchMedia('(max-width:760px) and (orientation:portrait), (max-aspect-ratio:4/5)').matches
   const marker=tight?innerHeight*.744:innerHeight*.52
   centers.current=[...text.current.children].map(el=>scrollY+el.getBoundingClientRect().top+el.offsetHeight*.5-marker)
   centers.current[0]=0
   scroll()
  }
  scroll=()=>{
   const y=Math.max(0,scrollY),points=centers.current
   let n=points.findIndex(x=>x>y)
   const p=n<0?steps.length-1:n===0?0:n-1+(y-points[n-1])/(points[n]-points[n-1])
   if(Math.round(p)!==Math.round(settings.current.progress)){
    settings.current.turn=0
    setActive(Math.round(p))
   }
   settings.current.progress=p
  }
  const ro=new ResizeObserver(measure);ro.observe(text.current);ro.observe(stage.current)
  measure()
  window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',measure)
  return ()=>{ro.disconnect();window.removeEventListener('scroll',scroll);window.removeEventListener('resize',measure)}
 },[steps])
 return <div className={growth?'show growth':'show approach'}>
  <div className="exhibition">
   <div ref={stage} className="display">
    <div ref={host} className="model" role="img" tabIndex="0" aria-label={caption+'. Drag or use the left and right arrow keys to rotate.'} onKeyDown={e=>{
     if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();settings.current.turn+=e.key==='ArrowLeft'?-.24:.24}
    }}/>
    <div className="groundShadow"/>
    {failed?<p className="retry">The model couldn’t load. <button onClick={()=>location.reload()}>Try again</button></p>:
    <div className="modelCaption"><span>{caption}</span><span>Drag to rotate</span></div>}

   </div>
   <div ref={text} className="walk">
    {steps.map((s,i)=>{
     const Title=i?'h2':'h1'
     return <section key={s.scene} className={active===i?'reading':''}><div>
      <p className="kicker">{s.kicker}</p><Title>{s.title}</Title>
      <p className="copy">{s.body}</p>
      {i===0&&!growth&&<div className="samples"><div role="group" aria-label="Inspect residues">{sources.map(([name],j)=><button key={name} aria-pressed={choice===j} onClick={()=>setChoice(c=>c===j?-1:j)}>{name}</button>)}</div>
       {choice>=0?<div aria-live="polite"><p>{sources[choice][1]}</p><button className="reset" onClick={()=>setChoice(-1)}>Show all materials</button></div>:null}
      </div>}

      {!growth&&i===4&&<p className="disclaimer">Illustration of a trial design. Crop benefits are still to be tested.</p>}
      {i===steps.length-1&&<button className="textLink" onClick={()=>document.querySelector(growth?'.qa':'.processStatus').scrollIntoView({behavior:paused?'instant':'smooth'})}>{growth?'Common questions':'Where we stand'}</button>}
     </div></section>
    })}
   </div>
  </div>
  {growth?<Faq go={go}/>:<Status go={go}/>}
 </div>
}
