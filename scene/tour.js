import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {model} from './projects.js'

const stops=[
 ['Welcome','Hi, I’m Yallaling.', 'I’m a software engineer at FSS. Let me show you how I build Java applications, from REST endpoints to cloud deployments.','home','Visit home'],
 ['Project 01','Job Portal API','I built more than 20 REST endpoints. Each request passes through validation before JPA maps the job data to database tables.','job-portal','Explore the API'],
 ['Project 02','Employee Management','I connected an employee directory to a Spring Boot backend and deployed the full application on AWS.','employee-management','Explore the directory'],
 ['Project 03','Student Microservices','I separated marks and student records into two services. Watch the request travel between them as the marks service fetches student details over HTTP.','student-microservices','Explore the services'],
 ['Experience','From ML to Java','I worked on computer vision and machine learning before training in Java full stack development at JSpiders. In March 2026, I joined FSS as a software engineer.','experience','See my timeline'],
 ['About','Cloud & education','I studied computer science at Visvesvaraya Technological University. In a cloud competition, I built a three-tier AWS VPC in under 15 minutes and took first place.','about','More about me'],
 ['Contact','Let’s work together.','I’m interested in Java backend and DevOps opportunities. You can reach me by email or connect on LinkedIn.','contact','Get in touch']
]
const colors=[0xbb9aff,0xb693ff,0x68c7ff,0x51efca,0xffab73,0xffce64,0xc69aff]
const group=(parent,x=0,y=0,z=0)=>{
 const g=new T.Group()
 g.position.set(x,y,z)
 parent.add(g)
 return g
}
function mesh(parent,geometry,material,x=0,y=0,z=0){
 const m=new T.Mesh(geometry,material)
 parent.add(m)
 m.position.set(x,y,z)
 return m
}
const box=(p,m,x,y,z,w,h,d,r=.06)=>mesh(p,new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z)
const metal=color=>new T.MeshPhongMaterial({color,shininess:45,specular:0x877de2})
const lit=color=>new T.MeshBasicMaterial({color})
const white=metal(0xe9edff), dark=metal(0x1b1836), violet=metal(0x8654ff)
const matte=color=>new T.MeshLambertMaterial({color})
const skin=matte(0xbc784f),hair=matte(0x20191a),shirt=matte(0x14131e),pants=matte(0x242535)
const blazer=matte(0x29293b), satin=matte(0x424157)
function guide(world){
 const root=group(world,-1.48,0,.48)
 const body=group(root,0,1)
 const head=group(body,0,1.12)
 const sphere=new T.SphereGeometry(1,18,12)
 function oval(p,m,x,y,z,w,h,d){
   const part=mesh(p,sphere,m,x,y,z)
   part.scale.set(w,h,d)
   return part
 }
 const eyes=[]
 box(head,skin,0,0,0,.83,.92,.76,.31)
 oval(head,hair,0,.28,-.086,.464,.312,.42)
 oval(head,hair,-.045,.399,.139,.43,.18,.31).rotation.z=.16
 oval(head,hair,-.16,.34,.24,.29,.123,.18).rotation.z=.25
 for(const s of [-1,1]){
   oval(head,skin,s*.415,-.028,0,.082,.12,.072)
   oval(head,hair,s*.383,.18,.01,.064,.199,.19)
   const eye=group(head,s*.166,.035,.384)
   eyes.push(eye)
   oval(eye,hair,0,0,0,.038,.057,.021)
   oval(eye,lit(0xffffff),.01,.02,.021,.01,.01,.004)
   oval(head,hair,s*.17,.164,.369,.103,.024,.019).rotation.z=-s*.06
   const frame=new T.Shape()
   frame.moveTo(-.105,-.106)
   frame.lineTo(.105,-.106)
   frame.quadraticCurveTo(.162,-.106,.162,-.043)
   frame.lineTo(.162,.05)
   frame.quadraticCurveTo(.162,.106,.105,.106)
   frame.lineTo(-.105,.106)
   frame.quadraticCurveTo(-.162,.106,-.162,.05)
   frame.lineTo(-.162,-.043)
   frame.quadraticCurveTo(-.162,-.106,-.105,-.106)
   const curve=new T.CatmullRomCurve3(frame.getPoints(5).slice(0,-1).map(v=>new T.Vector3(v.x,v.y,0)),true)
   mesh(head,new T.TubeGeometry(curve,48,.014,6,true),hair,s*.19,.024,.42)
   box(head,hair,s*.37,.08,.21,.025,.027,.44).rotation.y=-s*.113
   oval(head,hair,s*.077,-.191,.38,.094,.029,.024).rotation.z=-s*.25
   // Tailored lapels follow the chest as the guide walks.
   const lapel=new T.Shape()
   lapel.moveTo(s*.105,.62)
   lapel.lineTo(s*.227,.53)
   lapel.lineTo(s*.155,.465)
   lapel.lineTo(s*.211,.443)
   lapel.lineTo(s*.009,.086)
   lapel.closePath()
   mesh(body,new T.ExtrudeGeometry(lapel,{depth:.017,bevelEnabled:false}),satin,0,0,.238)
 }
 box(head,hair,0,.059,.42,.08,.022,.022)
 oval(head,skin,0,-.082,.38,.055,.069,.068)
 oval(head,matte(0xcc3728),0,.205,.377,.022,.022,.012)
 oval(head,hair,0,-.385,.24,.216,.055,.076)
 mesh(head,new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(-.10,-.228,.37),new T.Vector3(0,-.29,.37),new T.Vector3(.10,-.228,.37)),12,.012,6),matte(0x66332b))
 box(body,skin,0,.631,0,.27,.29,.27)
 box(body,blazer,0,.225,0,.693,.815,.45,.112)
 box(body,shirt,0,.405,.219,.178,.405,.034,.016)
 box(body,shirt,0,.011,.226,.012,.33,.012)
 box(body,lit(0xc2abff),.226,.335,.23,.107,.024,.013).rotation.z=.1
 box(body,satin,.225,.313,.23,.136,.022,.025)
 for(let i=0;i<2;i++)oval(body,metal(0x89889c),.021,.08-i*.124,.237,.019,.019,.012)
 const limbs=[-1,1].map(s=>{
   const arm=group(body,s*.406,.45)
   box(arm,blazer,0,-.14,0,.25,.4,.31,.1)
   const elbow=group(arm,0,-.34)
   box(elbow,blazer,0,-.14,0,.21,.34,.25,.09)
   box(elbow,satin,0,-.255,0,.206,.045,.242,.022)
   box(elbow,skin,0,-.34,0,.21,.2,.21,.08)
   const hip=group(body,s*.17,-.08)
   box(hip,pants,0,-.195,0,.246,.41,.265)
   const knee=group(hip,0,-.38)
   box(knee,pants,0,-.18,0,.26,.36,.29)
   box(knee,hair,0,-.425,.056,.34,.204,.49,.08)
   box(knee,dark,0,-.507,.056,.33,.035,.46)
   return {arm,elbow,hip,knee,s}
 })
 return (t,phase,walk,dir,wave)=>{
   const stride=Math.sin(phase)
   root.rotation.y=.29+walk*(dir*1.57-.29)
   body.position.y=1+.038*Math.cos(phase*2)*walk+.014*Math.sin(t*2)
   head.rotation.y=(1-walk)*(-.28+.2*Math.sin(t*1.35))
   head.rotation.z=.065*Math.sin(t*2)
   eyes.forEach(e=>e.scale.y=Math.cos(t*2)>.996 && t>0?.12:1)
   for(const {arm,elbow,hip,knee,s} of limbs){
     const step=s*stride*walk
     hip.rotation.x=-.59*step
     knee.rotation.x=.74*walk*Math.max(0,s*Math.cos(phase))
     arm.rotation.x=.54*step
     arm.rotation.z=s*.12+(s===1?(1-walk)*(wave?1.94+.15*Math.sin(5*t):1.14):0)
     elbow.rotation.z=s===1?(1-walk)*(wave?.66+.33*Math.sin(t*5):.72):0
     elbow.rotation.x=-.19
   }
 }
}

function symbol(i){
 const root=new T.Group(),accent=lit(colors[i])
 if(i===5){
   mesh(root,new T.CylinderGeometry(.57,.22,.83,32),metal(0xffb631),0,.28)
   for(const s of [-1,1])mesh(root,new T.TorusGeometry(.3,.065,10,32),accent,s*.47,.34)
   box(root,accent,0,-.36,0,.15,.52,.15)
   box(root,dark,0,-.68,0,1,.26,.64)
 }else if(i===4){
   for(let j=0;j<4;j++){
     const h=.44+j*.39
     box(root,j===3?accent:white,j*.46-.69,h/2-.8,0,.32,h,.45)
   }
 }else if(i===6){
   box(root,white,0,0,0,2,1.25,.23,.11)
   for(const s of [-1,1])box(root,violet,s*.46,.24,.13,1.15,.095,.065).rotation.z=s*.61
 }else{
   for(const s of [-1,1])for(const a of [-1,1])box(root,accent,s*.83,a*.31,0,.79,.15,.19).rotation.z=-s*a*.99
   box(root,white,0,0,0,.15,1.73,.17).rotation.z=-.33
 }
 return {group:root,update:()=>{}}
}

export function guidedTour(){
 const dialog=document.querySelector('#tour')
 if(!dialog?.showModal)return
 const canvas=dialog.querySelector('canvas')
 const next=dialog.querySelector('#tour-next')
 const prev=dialog.querySelector('#tour-prev')
 const story=dialog.querySelector('.tour-story')
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,2,-2,.1,40)
 camera.position.set(0,3,11)
 camera.lookAt(0,1.46,0)
 let renderer,pose,world,index=0,position=-1,time=0,frame=0,last=0,stepAnimation,trip,lost=false
 const paused=()=>document.documentElement.classList.contains('paused')
 const exhibits=[]
 function setup(){
   const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
   if(!context)throw new Error('WebGL 2 unavailable')
   renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
   canvas.addEventListener('webglcontextlost',()=>{
     lost=true
     if(dialog.open)dialog.close()
   })
   canvas.addEventListener('webglcontextrestored',()=>{lost=false;resize()})
   scene.add(new T.HemisphereLight(0xfffaff,0x9490ff,1.6))
   for(const x of [-3,4]){
     const l=new T.DirectionalLight(x<0?0xffffff:0x9587ff,2)
     l.position.set(x,5,x<0?5:-2)
     scene.add(l)
   }
   world=group(scene)
   pose=guide(scene)
   const grid=new T.GridHelper(70,100,0x7150a2,0x584282)
   grid.position.set(19,-.025,0)
   grid.material.transparent=true
   grid.material.opacity=.37
   world.add(grid)
   const base=new T.CylinderGeometry(1.25,1.31,.18,48)
   const trim=new T.TorusGeometry(1.24,.024,8,64)
   const halos=[0,1,2].map(j=>new T.TorusGeometry(1.38+j*.18,.009,5,64))
   for(let i=0;i<stops.length;i++){
     const stand=group(world,i*6+1.08,0,-1.15)
     const m=i>0&&i<4?model(i-1):symbol(i)
     stand.add(m.group)
     m.group.scale.setScalar(i>0&&i<4?.68:.92)
     mesh(stand,base,dark,0,.11)
     mesh(stand,trim,lit(colors[i]),0,.205).rotation.x=Math.PI/2
     for(let j=0;j<3;j++){
       const ring=mesh(stand,halos[j],lit(colors[i]),0,1.54,-1)
       ring.material.transparent=true;ring.material.opacity=.46-j*.12
     }
     exhibits.push({stand,m})
   }
   resize()
 }
 function resize(){
   if(!renderer||!dialog.open)return
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   const span=Math.max(3.65,5.85*h/w)
   camera.top=span/2;camera.bottom=-span/2
   camera.right=span*w/h/2;camera.left=-camera.right
   camera.updateProjectionMatrix()
   const scale=Math.min(1.5,devicePixelRatio,Math.sqrt(800000/(w*h)))
   if(canvas.width!==Math.floor(w*scale)||canvas.height!==Math.floor(h*scale)){
     renderer.setDrawingBufferSize(w,h,scale)
   }
   wake()
 }
 function wake(){if(dialog.open&&!frame&&!document.hidden&&!lost)frame=requestAnimationFrame(draw)}
 function draw(now){
   frame=0
   if(!dialog.open||document.hidden||lost)return
   const dt=Math.min(.065,(now-last)/1000)
   const still=paused()
   if(dt<(trip ? .015 : .032)&&!still){wake();return}
   last=now
   if(!still)time+=dt
   let walk=0,dir=1
   if(trip){
     trip.age+=dt
     const t=still?1:Math.min(1,trip.age/trip.duration)
     dir=Math.sign(index-trip.start)
     position=T.MathUtils.lerp(trip.start,index,t*t*(3-2*t))
     walk=T.MathUtils.smoothstep(Math.min(t,1-t),0,.18)
     if(t===1)trip=null
   }
   world.position.x=-position*6

   pose(time,position*6*Math.PI,walk,dir,index===0||index===6)
   exhibits.forEach(({stand,m},i)=>{
     // Crossing several chapter dots takes one step, never a high-speed flyby.
     const slot=trip?.from===i?trip.slot:i
     stand.position.x=slot*6+1.08
     stand.visible=(i===index||i===trip?.from)&&Math.abs(slot-position)<1.1
     if(!stand.visible)return
     m.group.position.y=1.58+.09*Math.sin(time*1.8)
     m.group.rotation.set(.2,.29*Math.cos(time),.03)
     m.update(time,.22)
   })
   renderer.render(scene,camera)
   if(!still)wake()
 }
 const dots=stops.map(([label],i)=>{
   const btn=document.createElement('button')
   btn.title=label;btn.setAttribute('aria-label',label)
   btn.onclick=()=>go(i)
   dialog.querySelector('#tour-stops').append(btn)
   return btn
 })
 function go(i){
   if(trip && index===i && position>=0)return
   const dir=Math.sign(i-position)
   const slot=i-dir
   if(Math.abs(i-position)>1)position=slot
   const gap=Math.abs(i-position)
   trip=!paused()&&gap>.001?{from:index,slot,start:position,age:0,duration:.38+gap*1.04}:null
   if(!trip)position=i
   index=i
   const [label,title,copy,id,action]=stops[i]
   dialog.style.setProperty('--light',new T.Color(colors[i]).getStyle().slice(4,-1))
   story.querySelector('small').textContent='0'+(i+1)+' / 07 · '+label
   story.querySelector('h2').textContent=title
   story.querySelector('p').textContent=copy
   const link=story.querySelector('a')
   link.href='#'+id;link.textContent=action+' ↗'
   link.onclick=e=>{
     e.stopPropagation()
     dialog.close('link')
   }
   dots.forEach((d,n)=>n===i?d.setAttribute('aria-current','step'):d.removeAttribute('aria-current'))
   prev.disabled=i===0;prev.style.opacity=i===0?.35:1
   next.textContent=i===6?'Enter portfolio →':'Next →'
   stepAnimation?.cancel()
   if(!paused())stepAnimation=story.animate([{opacity:.3,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})
   wake()
 }
 prev.onclick=()=>go(Math.max(0,index-1))
 next.onclick=()=>index===6?dialog.close():go(index+1)
 dialog.querySelector('#tour-close').onclick=()=>dialog.close()
 dialog.onkeydown=e=>{
   if(e.key==='ArrowRight')next.click()
   if(e.key==='ArrowLeft')prev.click()
 }
 const notify=()=>document.dispatchEvent(new Event('cinemachange'))
 dialog.onclose=()=>{
   if(dialog.open)return
   stepAnimation?.cancel()
   cancelAnimationFrame(frame)
   frame=0
   notify()
 }
 new ResizeObserver(resize).observe(canvas.parentElement)
 document.addEventListener('visibilitychange',wake)
 document.addEventListener('motionchange',()=>{if(paused())stepAnimation?.cancel();wake()})
 dialog.addEventListener('starttour',()=>{
   if(dialog.open||lost)return
   try {
     if(!renderer)setup()
   } catch(error) {
     console.warn('Unable to initialize the 3D tour.',error)
     return
   }
   dialog.returnValue=''
   dialog.showModal()
   dialog.scrollTop=0
   notify()
   position=-.55;index=0;last=0;trip=null
   go(0);resize()
   if(!paused())dialog.animate([{opacity:0},{opacity:1}],{duration:420,easing:'ease-out'})
 })
}


