import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const palette = [0xa681ff,0x4abbff,0x30edcb]
// Identical parts of the project cards and the tour share immutable geometry.
const boxes=new Map()
export function model(index) {
  const scene = new T.Scene()
  const group = new T.Group()
  scene.add(group,new T.HemisphereLight(0xffffff,0x7270bf,1.6))
  const tint = palette[index]
  for (const [x,y,z,color] of [[-4,6,3,0xffffff],[3,2,-4,tint],[-2,-2,1,tint]]) {
    const light = new T.DirectionalLight(color,2.5)
    light.position.set(x,y,z)
    scene.add(light)
  }
  const metal = new T.MeshPhongMaterial({color:0x2a294a,specular:0xbabdeb,shininess:24})
  const glow = new T.MeshBasicMaterial({color:tint})
  const white = new T.MeshBasicMaterial({color:0xeeffff})
  const enamel = new T.MeshPhongMaterial({color:tint,emissive:tint,emissiveIntensity:.18})
  function add(parent,geometry,material,x=0,y=0,z=0) {
    const m = new T.Mesh(geometry,material)
    parent.add(m)
    m.position.set(x,y,z)
    return m
  }
  function box(parent,material,w,h,d,x,y,z) {
    const key=w+'/'+h+'/'+d
    if(!boxes.has(key))boxes.set(key,new RoundedBoxGeometry(w,h,d,2,.095))
    return add(parent,boxes.get(key),material,x,y,z)
  }
  function ring(radius,angle) {
    const orbit = add(group,new T.TorusGeometry(radius,.008,5,100),new T.MeshBasicMaterial({color:tint,transparent:true,opacity:.52}))
    orbit.rotation.x=Math.PI/2
    orbit.rotation.y=angle
    add(orbit,new T.SphereGeometry(.048,10,8),white,radius)
    return orbit
  }
  let update
  if(index===0) {
    const layers=[-1,0,1].map(i=>{
      const part=new T.Group()
      group.add(part)
      box(part,metal,2.05,.37,1.55,0,0,0)
      box(part,glow,1.94,.055,1.44,0,-.19,0)
      for(let j=0;j<3;j++) box(part,j===0?white:glow,.065,.065,.04,-.79+j*.14,0,.78)
      box(part,glow,.65,.04,.04,.48,0,.78)
      box(part,enamel,1.7,.04,1.22,0,.185,0)
      return part
    })
    const orbit=ring(1.89,.32)
    update=(t,k)=>{
      orbit.rotation.z=t*.65
      layers.forEach((part,i)=>{
        part.position.y=(i-1)*(.63+.09*Math.sin(t*1.8)+.22*k)
        part.rotation.y=(i-1)*k*.32
      })
    }
  } else if(index===1) {
    for(const y of [-.56,0,.56]) {
      add(group,new T.CylinderGeometry(.76,.76,.47,48),metal,0,y)
      add(group,new T.CylinderGeometry(.765,.765,.053,48),glow,0,y-.20)
      add(group,new T.CylinderGeometry(.71,.71,.025,48),enamel,0,y+.24)
    }
    const orbit=ring(1.53,.14)
    const badges=[0,1,2].map(()=>{
      const part=new T.Group()
      group.add(part)
      box(part,metal,.95,.67,.095,0,0,0)
      add(part,new T.SphereGeometry(.103,16,12),white,-.23,.09,.056)
      box(part,enamel,.31,.135,.045,-.23,-.12,.06)
      for(const y of [-.07,.07])box(part,glow,.34,.045,.03,.19,y,.06)
      return part
    })
    update=(t,k)=>{
      orbit.rotation.z=t
      badges.forEach((part,i)=>{
        const a=t*.55+i*2*Math.PI/3
        part.position.set(Math.sin(a)*(1.48+k*.25),.31*Math.sin(a*2)+k*.24,Math.cos(a)*1.25)
        part.rotation.set(-.28,-group.rotation.y+.18*Math.sin(a),.09)
      })
    }
  } else {
    const nodes=[-1,1].map(sign=>{
      const node=new T.Group()
      node.position.x=sign*1.28
      group.add(node)
      box(node,metal,1.12,1.12,1.12,0,0,0)
      node.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.12,1.12,1.12)),new T.LineBasicMaterial({color:tint})))
      for(const side of [-1,1]){
        box(node,enamel,.69,.69,.045,0,0,side*.56)
        box(node,glow,.045,.69,.69,side*.56,0,0)
        box(node,metal,.4,.4,.055,0,0,side*.58)
      }
      return node
    })
    const streams=[-1,1].map(sign=>{
      const curve=new T.QuadraticBezierCurve3(new T.Vector3(-1.28,0,0),new T.Vector3(0,sign*2.15,0),new T.Vector3(1.28,0,0))
      add(group,new T.TubeGeometry(curve,40,.015,6),glow)
      const packet=add(group,new T.SphereGeometry(.091,12,10),white)
      return t=>curve.getPoint(((sign*t*.5+.5)%1+1)%1,packet.position)
    })
    update=(t,k)=>{
      nodes.forEach((node,i)=>node.rotation.set(.26*Math.sin(t+i),.48+t*.32*(i?1:-1)+k,.18))
      streams.forEach(fn=>fn(t))
    }
  }
  return {scene,group,update}
}

// Only visible previews are drawn. A single offscreen renderer feeds the
// cards and the fullscreen chooser without allocating a context per model.
export function previews() {
  const cards=[...document.querySelectorAll('.cards .art')]
  const models=[],active=new Set()
  const dialog=document.querySelector('#explore')
  const camera=new T.OrthographicCamera(-3,3,1.75,-1.75,.1,24)
  camera.position.z=8
  let renderer,frame,last=0,time=0,lost=false
  const views=new Map()
  const paused=()=>document.documentElement.classList.contains('paused')
  function schedule(){
    if(!frame && active.size && !lost && !document.hidden)frame=requestAnimationFrame(draw)
  }
  function draw(now){
    frame=0
    if(lost || document.hidden || document.querySelector('#arrival[open],#snippet[open],#tour[open]'))return
    const visible=[...active].filter(v=>v.menu===dialog.open)
    if(!visible.length)return
    const still=paused()
    const turning=visible.some(v=>Math.abs(v.turn-v.angle)>.002)
    if(!still && now-last<(turning?15:32))return schedule()
    const dt=Math.min(.07,(now-last)/1000)
    if(!still)time+=dt
    last=now
    if(!renderer){
      const surface=document.createElement('canvas')
      const context=surface.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})
      if(!context){lost=true;return}
      renderer=new T.WebGLRenderer({canvas:surface,context,alpha:true,antialias:true})
      surface.addEventListener('webglcontextlost',()=>{
        lost=true
        views.forEach(v=>v.art.classList.remove('rendered'))
      })
      surface.addEventListener('webglcontextrestored',()=>{lost=false;schedule()})
      // Give the browser a paint opportunity after allocating the GPU context.
      schedule()
      return
    }
    // Size the shared drawing buffer to the largest visible preview, not the
    // full window. Round to buckets to avoid reallocating on every resize.
    const width=Math.min(768,Math.max(320,...visible.map(v=>v.width)))
    const height=width*5/8
    if(renderer.domElement.width!==width)renderer.setSize(width,height,false)
    let firstDraw=false
    for(const v of visible){
      // Avoid compiling three new scenes in one frame on desktop.
      if(!models[v.index]){
        if(firstDraw){schedule();continue}
        firstDraw=true
      }
      const m=models[v.index]??=model(v.index)
      const ease=still?1:1-Math.exp(-dt*(turning?18:7))
      v.hover+=ease*(v.target-v.hover)
      v.angle+=ease*(v.turn-v.angle)
      m.group.rotation.set(.36+Math.sin(time*.7)*.055,(v.index===2?.12:.54)+Math.sin(time*.63)*.23+v.angle,.02)
      m.group.position.y=.08*Math.sin(time*1.6)
      m.update(time,v.hover)
      renderer.render(m.scene,camera)
      if(v.ctx.canvas.width!==width){
        v.ctx.canvas.width=width
        v.ctx.canvas.height=height
        v.ctx.globalCompositeOperation='copy'
      }
      v.ctx.drawImage(renderer.domElement,0,0)
      if(!lost)v.art.classList.add('rendered')
    }
    if(!still)schedule()
  }
  const sizes=new ResizeObserver(entries=>{
    for(const entry of entries){
      const v=views.get(entry.target)
      if(!v)continue
      const {width,height}=entry.contentRect
      const pixels=Math.min(width,height*1.6)*Math.min(1.5,devicePixelRatio)
      v.width=Math.ceil(pixels/64)*64
    }
    schedule()
  })
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const v=views.get(entry.target)
      if(!v)continue
      if(entry.isIntersecting)active.add(v)
      else active.delete(v)
    }
    schedule()
  })
  function attach(art,index,menu){
    const canvas=document.createElement('canvas')
    canvas.width=16;canvas.height=10
    art.append(canvas)
    const v={art,index,menu,width:448,ctx:canvas.getContext('2d'),hover:0,target:0,angle:0,turn:0}
    views.set(art,v)
    observer.observe(art)
    sizes.observe(art)
    let start
    canvas.onpointerenter=()=>{if(!paused())v.target=1}
    canvas.onpointerleave=()=>{v.target=0}
    canvas.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0)return
      start=e.clientX
      canvas.setPointerCapture(e.pointerId)
    }
    canvas.onpointermove=e=>{
      if(!canvas.hasPointerCapture(e.pointerId))return
      v.turn+=(e.clientX-start)*.018
      start=e.clientX
      schedule()
    }
  }
  cards.forEach((art,i)=>attach(art,i,false))
  const showcase=document.querySelector('.showcase')
  function refreshMenu(){
    for(const [art,v] of views)if(v.menu){
      observer.unobserve(art);sizes.unobserve(art);active.delete(v);views.delete(art)
    }
    const art=showcase.querySelector('.art[data-model]')
    if(art)attach(art,Number(art.dataset.model),true)
  }
  refreshMenu()
  new MutationObserver(refreshMenu).observe(showcase,{childList:true})
  for(const event of ['motionchange','visibilitychange','cinemachange'])document.addEventListener(event,schedule)
  document.querySelector('#snippet').addEventListener('close',schedule)
}



