import React,{useLayoutEffect,useRef} from 'react'

// Layered cut-paper landscapes. Paths are only redrawn on resize.
function random(seed){
 return (a=0,b=1)=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
}
const {sin,cos,PI,abs,min,max}=Math
function draw(canvas,w,h,page,index){
 const scale=Math.min(1.85,devicePixelRatio||1,Math.sqrt(2550000/(w*h)))
 canvas.width=w*scale;canvas.height=h*scale
 const ctx=canvas.getContext('2d'),r=random(8471+page*452+index*25)
 ctx.scale(scale,scale)
 const phone=w/h<.88,unit=min(w/1350,h/790),field=page===2,people=page===5
 const pencil=(coords,c,width=0)=>{
  ctx.beginPath()
  for(const [x,y] of coords)ctx.lineTo(x,y)
  if(width){ctx.lineWidth=width;ctx.strokeStyle=c;ctx.stroke()}else{ctx.closePath();ctx.fillStyle=c;ctx.fill()}
 }
 const gradient=(a,b,start=0,end=h)=>{
  const g=ctx.createLinearGradient(0,start,0,end);g.addColorStop(0,a);g.addColorStop(1,b);return g
 }
 function tree(x,y,h,c){
  let lean=r(-.058,.058)*h
  pencil([[x-h*.024,y+h*.04],[x+lean,y-h*.85],[x+h*.029,y+h*.04]],c)
  for(let k=0;k<4;k++){
   const Y=y-h*(1-k*.18),d=h*(.12+k*.024),tip=x+lean*(1-k*.18)
   pencil([[tip,Y],[tip-d,Y+h*.34],[tip-.36*d,Y+h*.301],[tip+.41*d,Y+h*.34],[tip+d,Y+h*.355]],c)
  }
 }
 function hut(x,y,s){
  ctx.fillStyle='#b98651';ctx.fillRect(x-s*.8,y-s*.61,s*1.63,s*.66)
  ctx.fillStyle='#f3cd8f';ctx.fillRect(x-s*.72,y-s*.64,s*1.23,s*.68)
  pencil([[x-s,y-s*.56],[x-s*.4,y-s*1.08],[x+s*.62,y-s*1.08],[x+s,y-s*.56]],'#794634')
  ctx.fillStyle='#53392c';ctx.fillRect(x-s*.42,y-s*.36,s*.22,s*.4);ctx.fillRect(x+.11*s,y-.37*s,s*.16,s*.16)
 }
 function shape(y,c,trees=0){
  const dots=[]
  for(let x=-2;x<=w+4;x+=3)dots.push([x,y(x/w)+r(-.58,.58)])
  pencil([...dots,[w+5,h+10],[-5,h+10]],c)
  if(trees)for(let j=0;j<w/(trees*.106);j++){
   let x=r(0,w)
   tree(x,y(x/w)+2,r(.16,1.36)*trees,c)
  }
 }
 const shift=phone?.09:0
 if(index===0){
  const cx=w*(phone?.78:people?.24:.764),cy=h*(phone?.586:.533+(field?.009:0)),rad=min(w,h)*(field?.073:.085)
  let glow=ctx.createRadialGradient(cx,cy,rad,cx,cy,rad*3.8)
  glow.addColorStop(0,'#ffd0835c');glow.addColorStop(1,'#ffe2a100')
  ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
  ctx.fillStyle=field?'#e79a45':'#ecac59';ctx.beginPath();ctx.arc(cx,cy,rad,0,2*PI);ctx.fill()
  for(let i=0;i<45;i++){
   let x=r(-.2,1.2)*w,y=r(.44,.72)*h
   pencil([[x,y],[x+w*r(.023,.18),y+r(-3,3)],[x+w*r(.016,.065),y+r(1,3)]],'#fff8e587')
  }
  const colours=field?['#dfc49a','#c3aa83','#9c896e']:people?['#c2c6c3','#9faeb0','#818f94']:['#c4cbce','#9eafb7','#818f9c']
  for(let k=0;k<3;k++){
   const a=(phone?11:19)+k*4,points=[]
   for(let j=0;j<=a+2;j++){
    let u=(j-.55)/a,n=abs(u-.5)*1.92,spike=j%2===0?r(.016,.088):r(-.03,-.005)
    let v=.637+shift+k*.036-(field?.133:.224)*n-spike+.025*sin(j*1.65+page)
    if((j===3||j===a-1)&&k===0&&!field)v-=.068
    if(phone)v=.70+(v-.70)*(field?.65:people?.49:.57)
    points.push([u*w,v*h])
   }
   function ridge(p,q,d){
    if(d<1)return [p]
    const m=[(p[0]+q[0])*.5,(p[1]+q[1])*.5+r(-.14,.14)*(q[0]-p[0])]
    return ridge(p,m,d-1).concat(ridge(m,q,d-1))
   }
   const profile=[]
   for(let j=1;j<points.length;j++)profile.push(...ridge(points[j-1],points[j],5))
   pencil([...profile,[w+6,h],[-5,h]],gradient(colours[k],field?'#fbdfaf':'#f2eadd',h*.41,h*.76))
   if(k<2){
    for(let j=1;j<points.length-1;j++){
     let [x,y]=points[j],diff=points[j+1][0]-x
     if(y>points[j-1][1]||y>points[j+1][1])continue
     for(let n=0;n<13;n++){
      let u=r(-.86,.91)*diff,v=r(.54,1)*min(points[j+1][1]-y,points[j-1][1]-y)
      const X=x+u*.61,Y=y+v*.7
      pencil([[x,y+1],[X,Y],[x+u+r(-.14,.14)*diff,y+v*1.56],[X+diff*.23,Y+v*.22]],u<0?'#fff6df80':'#6d7c8e30')
      if(!field&&k===0)pencil([[x,y+1],[X,Y],[X+diff*.16,Y+r(-.084,.18)*v]],'#fffcf1cd')
     }
    }
   }
  }
 }
 if(index===1){
  const shades=field?['#c4a26b','#b08c55','#876b45']:people?['#bdb6a1','#918b7d','#69635b']:['#a4a193','#848682','#555f66']
  for(let d=0;d<3;d++){
   const ridge=t=>h*(.69+shift*.77+d*.046-.12*abs(2*t-1)+.031*sin(t*12+d*2+page)+.023*cos(t*19+d*4))
   shape(ridge,shades[d],(5+4*d)*unit)
  }
  ctx.fillStyle=gradient('#ffedcd00','#fff3dcb0',.59*h,.83*h)
  ctx.fillRect(0,.5*h,w,h*.38)
 }
 if(index===2){
  const ochre=field?['#d9ad58','#c99039','#af762e','#925a2c','#67402b','#3e322d']:people?['#d2b38f','#b78f73','#96755b','#775947','#583f34','#383639']:['#c7ac7f','#b49569','#9c825d','#806850','#635544','#403831']
  const terrace=(t,j)=>h*(.739+.42*shift+.056*j-.183*abs(t-.5)+.029*sin(9*t+page*.83+j*.66)+.017*sin(t*16-j*.77))
  for(let j=0;j<6;j++){
   const y=t=>terrace(t,j)
   shape(y,ochre[j])
   for(let line=0;line<8;line++){
    const knot=[]
    for(let x=-2;x<w+5;x+=5)knot.push([x,y(x/w)+line*h*.008])
    pencil(knot,line===0?'#ffe3a390':'#ffe7b052',line===0?1.28:.7)
   }
   for(let k=0;k<6;k++){
    let t=r(.03,.97)
    if(abs(t-.5)<.23&&j>1)continue
    for(let i=0;i<r(4,14);i++){
     const x=t*w+r(-.032,.032)*w
     tree(x,y(x/w)+1,r(8,19+8*j)*unit,ochre[min(5,j+2)])
    }
   }
   if(j===1)for(const t of [.284,.309,.326,.673,.688])hut(w*t,y(t)+2,r(9,16)*unit)
  }
  if(!field){
   const line=[],bank=[]
   for(let i=0;i<=115;i++){
    const t=i/115,x=w*(.49+.045*sin(4*PI*t)*(.12+t)+.097*t*t),y=h*(.737+shift*.42+.3*t)
    const wid=(.0004+.024*t*t)*w
    line.push([x-wid,y]);bank.unshift([x+wid,y])
   }
   pencil([...line,...bank],gradient('#fee2a2','#9cacae',h*.76,h))
  }
  for(const dir of [-1,1]){
   for(let i=0;i<80;i++){
    const t=r(0,.25),x=dir<0?w*t:w-w*t,y=h*(1.027-.16*(1-t*4))
    if(!field)tree(x,y,r(34,174)*unit*(1-t*2),i%3?'#41382f':'#4e4337')
    else {
     const H=r(64,231)*unit,lean=r(-.28,.3),a=x+lean*H,c=i%2?'#74401f':'#523622'
     pencil([[x,y+H*.76],[x,y],[a,y-H]],c,1.6)
     for(let j=0;j<6;j++){
      let s=j%2?1:-1,b=y-H*(j*.12),u=x+(a-x)*j*.12
      pencil([[u,b],[u+s*.19*H,b-.25*H],[u+s*.45*H,b-.12*H],[u+s*.23*H,b-.16*H]],c)
     }
     for(let j=-2;j<=2;j++)pencil([[a,y-H],[a+j*H*.04,y-H*1.18]],c,1.6)
    }
   }
  }
 }
}
export function Panorama({page,paused,continuous=false}){
 const root=useRef()
 useLayoutEffect(()=>{
  const el=root.current,canvases=[...el.querySelectorAll('canvas')]
  const article=el.closest('.article')
  let w=0,h=0,start=0,span=1,frame=0
  const move=()=>{
   frame=0
   if(!h)return
   const y=min(span,max(0,scrollY-start))
   if(!continuous){
    for(let i=0;i<2;i++)canvases[i].style.transform=paused?'none':'translate3d(0,'+min(y,h)*[.21,.114][i]+'px,0)'
    return
   }
   const progress=y/span,fade=min(1,y/(h*.59))
   el.style.setProperty('--haze',fade*fade*(3-2*fade))
   // Follow the river through the valley. The near fields move faster than the ridges.
   canvases.forEach((c,i)=>{
    const s=1+progress*[.24,.34,.50][i]
    const dx=-w*(s-1)*(.48+.39*sin(progress*5.22+i*.46))
    const dy=max(-h*(s-1),h*(s-1)*[-.56,-.57,-.68][i]-min(y/h,1)*h*[.116,.092,.106][i])
    c.style.transform=paused?'none':'translate3d('+dx.toFixed(2)+'px,'+dy.toFixed(2)+'px,0) scale('+s.toFixed(5)+')'
   })
  }
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(move)}
  const measure=()=>{
   start=scrollY+article.getBoundingClientRect().top
   span=max(1,article.offsetHeight-el.clientHeight)
   if(w!==el.clientWidth||h!==el.clientHeight){
    w=el.clientWidth;h=el.clientHeight
    if(w&&h)canvases.forEach((c,i)=>draw(c,w,h,page,i))
   }
   schedule()
  }
  const ro=new ResizeObserver(measure)
  ro.observe(el);ro.observe(article)
  window.addEventListener('scroll',schedule,{passive:true})
  return ()=>{ro.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule)}
 },[page,paused,continuous])
 return <div ref={root} className="panorama" aria-hidden="true"><canvas/><canvas/><canvas/>
  <div className="flock">{[.86,1.14,.76,.91,.73,1.07,.68].map((scale,i)=><i key={i} style={{left:i*15+'%',top:[38,20,15,0,18,32,59][i]+'%',transform:'scale('+scale+')',animationDelay:-.43*i+'s'}}/>)}</div>
 </div>
}

// Botanical fragments drawn at full scale before being reduced to the size of a grain.
function Stubble({kind}){
 if(kind===0)return <g>
   <path d="M1 7 79 9 77 13 2 12Z" fill="#bd802d"/><path d="M2 7 78 9 77 10.6 2 9Z" fill="#f1cb7b"/>
   <path d="m21 7 1 6m33-5 1 5" stroke="#865122" strokeWidth="2.5"/>
   <path d="M22 9 9 1l7 7M56 12 38 21l9-7" fill="#9b6628"/>
  </g>
 if(kind===1)return <g>
  <path d="M4 15 13 6 22 3 56 4 65 9 79 8 66 12 56 19 20 20Z" fill="#ba7227"/>
  <path d="M4 15 27 7 59 6 66 11 49 11 32 16Z" fill="#efc77d"/>
  <path d="M7 15 56 12 64 10 54 15 20 18Z" fill="#764017"/>
  <path d="M10 14 32 8l22 1" stroke="#ffe3ab" fill="none" strokeWidth="1.9"/>
  </g>
 if(kind===2)return <g>
  <path d="m5 6 11-2 56-3 3 17-60 2L4 15Z" fill="#794224"/>
  <path d="M5 6 71 1 70 8 6 12M29 5 36 0 44 0 38 5" fill="#ac7142"/>
  <path stroke="#512f1a" d="M22 12 52 10M45 15 74 12M11 8l32-2" strokeWidth="1.6"/>
  <ellipse cx="71" cy="9.6" ry="8.8" rx="6.25" fill="#e6b378" stroke="#6c3e21" strokeWidth="1.9"/>
  <ellipse cx="71" cy="9.6" ry="5" rx="3" fill="none" stroke="#9a5929" strokeWidth="1.6"/>
  </g>
 if(kind===3)return <g>
  <path d="M2 12 9 5 61 1 73 5 74 16 62 20 11 18Z" fill="#965121"/>
  {Array.from({length:9},(_,j)=><g key={j} transform={'translate('+(9+j*7)+' 0)'}>
    <rect width="6" height="4" rx="1.8" y={5-j*.35} fill="#ffd08a"/>
    <rect width="6.2" height="5" rx="2" x="1" y={9-j*.24} fill="#d89132"/>
    <rect width="5.6" height="4" rx="1" y={14-j*.13} fill="#c67825"/>
   </g>)}
  <path d="M58 14 80 13 71 20 45 19Z" fill="#eebc6b"/>
  </g>
 return <g>
  <path d="M1 11 29 5 54 7 73 1 61 8 78 5 68 13 49 16 22 13Z" fill="#c98236"/>
  <path d="M2 12 30 10 56 13 75 12 63 19 49 20 26 17Z" fill="#e4bb75"/>
  <path d="m7 12 37 1 26-6-24 9Z" fill="#996533"/>
  </g>
}
export function Air({page}){
 const r=random(page+72)
 return <div className="air" aria-hidden="true">{Array.from({length:16},(_,i)=>{
  const kind=i%5
  const w=r(.78,1.18)*[49,32,37,38,46][kind]
  const speed=r(21,38)
  const css={
   '--lane':r(.16,.8),'--sway':'calc(var(--margin) * '+r(-.26,.26)+')',
   '--angle':r(-165,165)+'deg',width:w+'px',opacity:r(.48,.79),
   animationDuration:speed+'s',animationDelay:-((i*.381+page*.14)%1)*speed+'s'
  }
  return <svg key={i} viewBox="0 0 80 22" style={css} focusable="false"><Stubble kind={kind}/></svg>
 })}</div>
}
