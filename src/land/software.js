// A small z-buffer renderer for the very same Three.js scene on devices without WebGL.
// Opaque vertex-painted triangles only. Camera changes invalidate the static depth pass.
import * as T from 'three'
const frustum=new T.Frustum()
const A=new T.Matrix4(), P=new T.Matrix4(),v=new T.Vector3()
export class Software {
 constructor(canvas){
  this.ctx=canvas?.getContext('2d',{alpha:true})
  this.pos=new Float32Array(0)
 }
 setSize(w,h){
  if(this.width===w&&this.height===h)return
  const ctx=this.ctx
  if(ctx){ctx.canvas.width=w;ctx.canvas.height=h}
  this.width=w;this.height=h
  this.frame=ctx?ctx.createImageData(w,h):{data:new Uint8ClampedArray(w*h*4)}
  this.pixels=new Uint32Array(this.frame.data.buffer)
  this.background=new Uint32Array(w*h)
  this.depth=new Float32Array(w*h);this.zbase=new Float32Array(w*h)
  this.key=''
 }
 render(scene,camera,key='fresh',time=0){
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true)
  P.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  frustum.setFromProjectionMatrix(P)
  const fixed=[],moving=[]
  function collect(o,dynamic){
   if(!o.visible)return
   dynamic=dynamic||o.userData.dynamic
   if(o.isMesh&&(!o.frustumCulled||o.isSkinnedMesh||frustum.intersectsObject(o)))(dynamic?moving:fixed).push(o)
   for(const child of o.children)collect(child,dynamic)
  }
  collect(scene,false)
  if(this.key!==key||key==='fresh'){
   this.pixels.fill(0);this.depth.fill(0)
   for(const o of fixed)this.paint(o,time)
   this.background.set(this.pixels);this.zbase.set(this.depth)
   this.key=key
  }else{
   this.pixels.set(this.background)
   this.depth.set(this.zbase)
  }
  for(const o of moving)this.paint(o,time)
  this.ctx?.putImageData(this.frame,0,0)
 }
 paint(o,time){
  const g=o.geometry,xyz=g.attributes.position.array,col=g.attributes.color.array,index=g.index?.array
  const aerial=o.userData.aerial
  const wind=g.attributes.bend?.array
  const w=this.width,h=this.height
  const e=A.multiplyMatrices(P,o.matrixWorld).elements
  if(this.pos.length<xyz.length)this.pos=new Float32Array(xyz.length)
  const p=this.pos,skinned=o.isSkinnedMesh
  if(skinned)o.skeleton.update()
  for(let i=0;i<xyz.length;i+=3){
   let x=xyz[i],y=xyz[i+1],z=xyz[i+2]
   if(skinned){
    o.applyBoneTransform(i/3,v.set(x,y,z));x=v.x;y=v.y;z=v.z
   }
   if(wind&&wind[i/3])x+=wind[i/3]*Math.sin(1.8*time+x*1.5+z*.85)
   const q=1/(x*e[3]+y*e[7]+z*e[11]+e[15])
   p[i]=(1+(x*e[0]+y*e[4]+z*e[8]+e[12])*q)*(w*.5)
   p[i+1]=(1-(x*e[1]+y*e[5]+z*e[9]+e[13])*q)*(h*.5)
   p[i+2]=q
  }
  const start=g.drawRange.start,n=Math.min(index?index.length:xyz.length/3,start+g.drawRange.count),b=this.pixels,d=this.depth
  for(let j=start;j<n;j+=3){
   const a=index?index[j]*3:j*3,u=index?index[j+1]*3:a+3,c=index?index[j+2]*3:a+6
   let ax=p[a],ay=p[a+1],az=p[a+2],bx=p[u],by=p[u+1],bz=p[u+2],cx=p[c],cy=p[c+1],cz=p[c+2]
   if(az<=0||bz<=0||cz<=0||Math.max(ax,bx,cx)<0||Math.min(ax,bx,cx)>=w||Math.max(ay,by,cy)<0||Math.min(ay,by,cy)>=h)continue
   if(ay>by){let t=ax;ax=bx;bx=t;t=ay;ay=by;by=t;t=az;az=bz;bz=t}
   if(by>cy){let t=bx;bx=cx;cx=t;t=by;by=cy;cy=t;t=bz;bz=cz;cz=t}
   if(ay>by){let t=ax;ax=bx;bx=t;t=ay;ay=by;by=t;t=az;az=bz;bz=t}
   const y0=Math.max(0,Math.ceil(ay-.5)),y1=Math.min(h,Math.ceil(cy-.5))
   if(y0>=y1)continue
   const dx=(cx-ax)/(cy-ay),dz=(cz-az)/(cy-ay)
   const dx1=(bx-ax)/(by-ay),dx2=(cx-bx)/(cy-by)
   const slope=(bz-az-(by-ay)*dz)/(bx-ax-(by-ay)*dx)
   let color=0xff000000|(col[a+2]<<16)|(col[a+1]<<8)|col[a]
   if(index)color=0xff000000|(((col[a+2]+col[u+2]+col[c+2])/3)<<16)|(((col[a+1]+col[u+1]+col[c+1])/3)<<8)|((col[a]+col[u]+col[c])/3)
   if(aerial){
    let haze=Math.min(1,Math.max(0,(3/(az+bz+cz)-6.3)/36.7))
    haze=haze*haze*(3-2*haze)
    const r=color&255,g=color>>8&255,b=color>>16&255
    color=0xff000000|((b+(185-b)*haze)<<16)|((g+(221-g)*haze)<<8)|((r+(224-r)*haze)|0)
   }
   for(let y=y0;y<y1;y++){
    const Y=y+.5,xa=ax+(Y-ay)*dx,xb=Y<by?ax+(Y-ay)*dx1:bx+(Y-by)*dx2
    let x0=Math.max(0,Math.ceil(Math.min(xa,xb)-.5)),x1=Math.min(w,Math.ceil(Math.max(xa,xb)-.5))
    let z=az+(Y-ay)*dz+slope*(x0+.5-xa)
    for(let i=y*w+x0,end=y*w+x1;i<end;i++,z+=slope)if(z>d[i]){d[i]=z;b[i]=color}
   }
  }
 }
 dispose(){}
}
