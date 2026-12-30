import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { tools, examples, editor, keyboard, highlight } from './display.js'

const stage = document.querySelector('.studio')
const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
async function initWorkspace() {
const canvas = stage.querySelector('canvas')
const poster = stage.querySelector('.poster')
const buttons = [...stage.querySelectorAll('[data-tool]')]
const motion = document.getElementById('motion')
const twoPi = Math.PI * 2
const ratio = 1.18
const width = 10.5
const height = width / ratio
const distance = 15
const snippet = document.getElementById('snippet')
const readCode = document.getElementById('read-code')
const reset = document.querySelector('#reset')
const hint = document.querySelector('.hint')
const mix = T.MathUtils.lerp
const pointer = new T.Vector2()

const scene = new T.Scene()
const camera = new T.PerspectiveCamera(360 / Math.PI * Math.atan(height / (2*distance)), ratio, 3, 36)
camera.position.z = distance
const violet = 0x966aff

function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x,y,z)
  return g
}

function mesh(parent, geometry, material, x, y, z) {
  const m = new T.Mesh(geometry, material)
  m.position.set(x, y, z)
  parent.add(m)
  return m
}

const metal = (color, specular = 0x988dc5, shininess = 38) =>
  new T.MeshPhongMaterial({color, specular, shininess})
const solid = color => new T.MeshBasicMaterial({color})
function box(parent,w,h,d,r,material,x,y,z) {
  // The narrow edge lights and ports only need a single bevel segment.
  const segments = r < .03 ? 1 : r < .1 ? 2 : 3
  return mesh(parent,new RoundedBoxGeometry(w,h,d,segments,r),material,x,y,z)
}

// Merge parts sharing a material within each rigid assembly. The display
// hinge, keyboard texture and orbiting controls remain independent.
function batchParts(parent) {
  const sets = new Map()
  for (const part of parent.children) {
    if (!part.isMesh || part.material.map || part.geometry.index) continue
    if (!sets.has(part.material)) sets.set(part.material,[])
    sets.get(part.material).push(part)
  }
  for (const [material,parts] of sets) {
    if (parts.length < 2) continue
    const geometry = mergeGeometries(parts.map(part => {
      part.updateMatrix()
      return part.geometry.applyMatrix4(part.matrix)
    }))
    mesh(parent,geometry,material,0,0,0)
    for (const part of parts) {
      parent.remove(part)
      part.geometry.dispose()
    }
  }
}
const face = (parent,w,h,mat,x,y,z) => mesh(parent,new T.PlaneGeometry(w,h),mat,x,y,z)

function texture(w,h,paint) {
  const element = document.createElement('canvas')
  element.width = w
  element.height = h
  paint(element.getContext('2d'))
  const map = new T.CanvasTexture(element)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

function directional(color, power, x,y,z) {
  const light = new T.DirectionalLight(color, power)
  light.position.set(x,y,z)
  scene.add(light)
}

scene.add(new T.HemisphereLight(0xb2a6ff,0x5320fd,1.25))
directional(0xffeeff, 1.6, -3,6,4)
directional(0x9976ff, 3, -2,3,-4)
directional(0x3399ff, 3.5, 5,1,0)
directional(0xad69ff, 3, -4,0,1)
directional(0xac6aff, 2, 0,-4,2)

const aura = texture(128,128,c => {
  const gradient = c.createRadialGradient(64,64,0,64,64,64)
  for (const [t, alpha] of [[0,1],[.14,.7],[.35,.32],[.65,.08],[1,0]])
    gradient.addColorStop(t,'rgba(255,255,255,' + alpha + ')')
  c.fillStyle = gradient
  c.fillRect(0,0,128,128)
})
function glow(parent,color,w,h,x,y,z,opacity) {
  const sprite = new T.Sprite(new T.SpriteMaterial({
    color, map:aura, transparent:true, opacity, blending:T.AdditiveBlending, depthWrite:false
  }))
  sprite.position.set(x,y,z)
  sprite.scale.set(w,h,1)
  parent.add(sprite)
  return sprite
}

const laptop = group(scene)
const base = group(laptop,0,-1.22,0)
const aluminum = metal(0x575273)
const midnight = metal(0x161526,0x44366f)
const glass = metal(0x0b0a1a,0x2f2450)
const bevel = metal(0xafa5d1,0xf2deff,24)
const groove = solid(0x060510)
const neon = solid(0xc4a7ff)
const bright = solid(0xf5eeff)

// Bevels, lid, keyboard tray and independent hinge.
box(base,6.2,.225,3.92,.11,aluminum,0,0,0)
box(base,6.12,.06,3.84,.03,midnight,0,-.102,0)
box(base,6.05,.024,3.76,.012,solid(0x8652ff),0,-.13,0)
box(base,5.65,.06,.06,.026,midnight,0,.12,-1.7)
box(base,5.72,.03,2.02,.015,midnight,0,.115,-.565)
box(base,2.35,.024,1.21,.012,glass,0,.11,1.137)
box(base,2.31,.025,1.17,.012,metal(0x4b4868),0,.116,1.137)
box(base,1.15,.045,.05,.018,midnight,0,.072,1.936)
for(const edge of [-1,1]) {
  for(const z of [-1.35,-.93,-.47]) {
    box(base,.032,.098,.29,.016,bevel,edge*3.096,0,z)
    box(base,.034,.074,.25,.017,groove,edge*3.099,0,z)
  }
  box(base,.024,.036,.16,.012,neon,edge*3.1,0,-.1)
}
box(base,.27,.036,.026,.013,bright,2.55,0,1.96)
glow(base,violet,1.4,.55,2.55,0,1.99,.92)
glow(base,0x8533ff,6,1.15,0,-.2,1.7,.57)
glow(base,0x7040ff,7,2,0,-.4,.4,.44)
const keyboardMap = texture(1200,480,c=>{c.scale(2/3,2/3); keyboard(c)})
const keyboardPanel = face(base,5.6,1.936,new T.MeshBasicMaterial({map:keyboardMap}),0,.169,-.565)
await nextFrame()
keyboardPanel.rotation.x = -Math.PI/2
box(base,5.61,.048,1.95,.024,midnight,0,.144,-.565)

const lid = group(base,0,.12,-1.82)
box(lid,6.18,3.99,.165,.081,aluminum,0,2,0)
box(lid,6.104,3.92,.061,.030,glass,0,2,.062)
box(lid,5.93,3.71,.02,.01,midnight,0,2,.092)
const display = texture(1440,900,c=>editor(c,0))
display.userData.index = 0
face(lid,5.88,3.675,new T.MeshBasicMaterial({map:display}),0,2,.104)
mesh(lid,new T.SphereGeometry(.029,12,8),solid(0x7772a3),0,3.906,.096)
const mark = texture(512,200,c=>{
  c.font = 'bold 158px monospace'
  c.textAlign = 'center'
  c.fillStyle = '#eadfff'
  c.fillText('<YC/>',256,150)
})
face(lid,1.8,.7,new T.MeshBasicMaterial({map:mark,transparent:true}),0,2,-.084).rotation.y = Math.PI
box(lid,.022,3.8,.03,.01,neon,-3.083,2,0)
box(lid,5.98,.02,.032,.01,neon,0,3.99,0)

batchParts(base)
batchParts(lid)
await nextFrame()
glow(scene,0x582aff,12,10,-.7,.1,-4,.4)

// Orbits are sampled in world space so trails correctly pass behind the laptop.
function orbit(slope,radius,offset,color,phase) {
  function at(t, point = new T.Vector3()) {
    const x = Math.cos(t) * radius
    const z = Math.sin(t) * 3.9
    return point.set(x,slope*x - z*.39 + offset,z)
  }
  const points = Array.from({length:193},(_,i)=>at(i*twoPi/192))
  const path = new T.Line(new T.BufferGeometry().setFromPoints(points),
    new T.LineBasicMaterial({color,transparent:true,opacity:.52,depthWrite:false}))
  const trail = group(scene)
  trail.add(path)
  const comet = group(trail)
  mesh(comet,new T.SphereGeometry(.036,12,8),bright,0,0,0)
  glow(comet,color,.55,.55,0,0,.04,1)
  // One points buffer per trail keeps the tail to one draw per frame.
  const count = 14
  const sparks = new T.BufferGeometry()
  const positions = new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
  const colors = new Float32Array(count*3)
  const rgb = new T.Color(color)
  for (let i=0;i<count;i++) rgb.clone().multiplyScalar((1-i/count)**2).toArray(colors,i*3)
  sparks.setAttribute('position',positions)
  sparks.setAttribute('color',new T.BufferAttribute(colors,3))
  const tail = new T.Points(sparks,new T.PointsMaterial({
    size:.13,map:aura,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false
  }))
  tail.frustumCulled = false
  trail.add(tail)
  const point = new T.Vector3()
  return (t, focus) => {
    trail.position.z = -7*focus
    const a = phase + t*.31
    at(a,comet.position)
    for (let i=0;i<count;i++) {
      at(a-.009*(i+1),point)
      positions.setXYZ(i,point.x,point.y,point.z)
    }
    positions.needsUpdate = true
  }
}
const paths = [
  orbit(.41,4.38,-.24,0xb688ff,3.53),
  orbit(-.36,4.52,.12,0x6795ff,5.62)
]

let seed = 839
function rand() {
  seed = (seed*16807) % 2147483647
  return seed/2147483647
}
const dust = group(scene)
const stars = [], colors = []
for(let i=0; i<520; i++) {
  const a = rand()*twoPi
  const r = 1.8+rand()*3.65
  stars.push(r*Math.cos(a),r*Math.sin(a)*.85,-3+rand()*4)
  const f = rand()**3
  colors.push(f*.68,f*.57,f)
}
const starField = new T.BufferGeometry()
starField.setAttribute('position',new T.Float32BufferAttribute(stars,3))
starField.setAttribute('color',new T.Float32BufferAttribute(colors,3))
dust.add(new T.Points(starField,new T.PointsMaterial({
  size:.036,vertexColors:true,transparent:true,opacity:.83,depthWrite:false,blending:T.AdditiveBlending
})))

const chips = []
const locations = [
  [-3.56,2.61,1.7,.2,.39,-.22,0xf78565],
  [-3.35,-1.15,2.03,-.12,.37,.18,0x7beb62],
  [3.22,2.0,1.7,-.19,-.38,.18,0xffad53],
  [2.68,-2.54,2.04,.18,-.4,-.2,0x288aff]
]
async function badge(svg, i) {
  const image = new Image()
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ','<svg width="512" height="512" '))
  await image.decode()
  const [x,y,z,rx,ry,rz,tint] = locations[i]
  const chip = group(scene,x,y,z)
  chip.rotation.set(rx,ry,rz)
  box(chip,1.18,1.18,.33,.159,metal(0x463971),0,0,0)
  box(chip,1.17,1.17,.31,.152,metal(0x121126),0,0,.031)
  const icon = texture(256,256,c=>{
    c.scale(.5,.5)
    const bg = c.createLinearGradient(0,0,420,512)
    bg.addColorStop(0,'#392e5a')
    bg.addColorStop(.5,'#18162c')
    bg.addColorStop(1,'#100e25')
    c.beginPath()
    c.roundRect(4,4,504,504,58)
    c.fillStyle = bg
    c.fill()
    c.strokeStyle = '#baadff8c'
    c.lineWidth = 5
    c.stroke()
    const pad = [52,79,52,54][i]
    c.shadowBlur = 30
    c.shadowColor = '#' + tint.toString(16) + '55'
    c.drawImage(image,pad,pad,512-2*pad,512-2*pad)
  })
  face(chip,1.08,1.08,new T.MeshBasicMaterial({map:icon,transparent:true}),0,0,.19)
  glow(chip,0x8345ff,2.75,2.75,0,0,-.28,.48)
  chip.scale.setScalar(.9*(distance-4.6)/(distance-z))
  chips[i] = chip
}

let renderer, frame = 0, lastTime = 0, time = 0
let paused = motion.getAttribute('aria-pressed') === 'true'
let visible = true, ready = false
let yaw = 0, pitch = 0, targetYaw = 0, targetPitch = 0
let focus = 0, drag = null, hover = -1, selected = -1, pulse = 0
const requested = new T.Vector2()
const projection = new T.Vector3()
function placeButtons() {
  locations.forEach(([x,y,z],i) => {
    projection.set(x,y,z).project(camera)
    buttons[i].style.left = (50 + projection.x*50) + '%'
    buttons[i].style.top = (50 - projection.y*50) + '%'
  })
}

function draw(dt) {
  const ease = paused ? 1 : 1 - Math.exp(-dt*10)
  yaw += (targetYaw-yaw)*ease
  pitch += (targetPitch-pitch)*ease
  pointer.lerp(requested,ease)
  focus = mix(focus,selected < 0 ? 0 : 1,ease)
  // Begin at the poster angle to avoid an abrupt cut as WebGL starts.
  const bob = Math.sin(time*1.04)
  const tilt = .4 + pitch + pointer.y*.065 + .026*bob
  const angle = .65 + yaw + pointer.x*.14 + .063*Math.sin(time*.64)
  laptop.rotation.set(mix(tilt,.248,focus), angle*(1-focus), (.072 + pointer.x*.025)*(1-focus))
  // Pull the laptop back when the lid rotates toward the viewer.
  const turn = Math.max(0, -Math.cos(angle))
  laptop.scale.setScalar(mix(1 - turn*.15,1.32,focus))
  laptop.position.x = .47*(1-focus)
  laptop.position.y = mix(-.09 + bob*.1,-.75,focus)
  lid.rotation.x = -.16
  dust.rotation.z = time*.012
  paths.forEach(path=>path(time,focus))
  chips.forEach((chip,i) => {
    const [x,y,z,rx,ry,rz] = locations[i]
    const wave = paused ? 0 : Math.sin(time*1.35+i*1.8)
    // Keep the floating controls in front of the chassis during close-ups.
    const depth = 4.6
    const k = (distance-depth)/(distance-z)
    chip.position.set(k*mix(x + pointer.x*.13, Math.sign(x)*3.68,focus),
      k*(y + wave*.139 + pointer.y*.11), depth)
    chip.rotation.set(rx+wave*.095,ry+pointer.x*.15,rz+wave*.065)
    const size = .9 - focus*.18 + (hover===i ? .09 : 0) + (selected===i ? .16+pulse*.09 : 0)
    chip.scale.setScalar(mix(chip.scale.x,size*k,ease))
    // Stable hit targets while the logos bob. Move them only during a view change.
    if ((focus > .001 && focus < .9999) || paused) {
      projection.set(mix(x,Math.sign(x)*3.68,focus),y,z).project(camera)
      buttons[i].style.left = (50 + projection.x*50) + '%'
    }
  })
  pulse *= 1-ease*.5
  renderer.render(scene,camera)
}

function tick(now) {
  frame = 0
  if (!ready || !visible || document.hidden || snippet.open || document.querySelector('#tour[open],#explore[open],#arrival[open]')) return
  // Use full cadence for active input and a lower cadence for idle drift.
  const active = drag || Math.abs(yaw-targetYaw) > .002 || Math.abs(pitch-targetPitch) > .002 ||
    Math.abs(focus-(selected < 0 ? 0 : 1)) > .002 || pointer.distanceToSquared(requested) > .001
  const interval = 1000 / (active ? 60 : 30)
  const dt = Math.min((now-lastTime)/1000,.095)
  if (paused || now-lastTime >= interval-1) {
    lastTime = now
    if (!paused) time += dt
    draw(dt)
  }
  if (!paused) wake()
}
function wake() {
  if (!frame && ready && visible && !document.hidden) frame = requestAnimationFrame(tick)
}
function resize() {
  const density = T.MathUtils.clamp(devicePixelRatio,1,1.6)
  const w = Math.min(960,Math.round(stage.clientWidth * density))
  if (!w || w === canvas.width && canvas.height === Math.round(w/ratio)) return
  renderer.setSize(w,Math.round(w/ratio),false)
  wake()
}

function choose(i) {
  selected = i
  const index = Math.max(0,i)
  if (display.userData.index !== index) {
    editor(display.image.getContext('2d'),index)
    display.userData.index = index
    display.needsUpdate = true
  }
  readCode.hidden = i < 0
  pulse = paused ? 0 : 1
  yaw -= Math.round(yaw/twoPi)*twoPi
  targetYaw = targetPitch = 0
  reset.hidden = i < 0
  hint.hidden = i >= 0
  buttons.forEach((btn,k) => btn.setAttribute('aria-pressed',i===k))
  stage.querySelector('output').textContent = i < 0 ? 'Default view' : tools[i] + ' example. ' + examples[i][1].join(' ')
  wake()
}

function controls() {
  readCode.onclick = () => {
    const [filename,lines] = examples[selected]
    snippet.querySelector('h3').textContent = filename
    const code = snippet.querySelector('code')
    code.replaceChildren()
    for (const line of lines) {
      for (const [text, color] of highlight(line)) {
        const token = document.createElement('span')
        token.textContent = text
        token.style.color = color
        code.append(token)
      }
      code.append('\n')
    }
    snippet.showModal()
  }
  snippet.addEventListener('close',wake)
  reset.onclick = () => {
    choose(-1)
    canvas.focus({preventScroll:true})
  }
  stage.parentElement.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !snippet.open) reset.click()
  })
  buttons.forEach((button,i)=>{
    button.onclick = () => choose(i === selected ? -1 : i)
    button.onpointerenter = () => {hover = i}
    button.onpointerleave = () => {hover = -1}
  })
  canvas.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    drag = {x:e.clientX,y:e.clientY,yaw:targetYaw,pitch:targetPitch}
  }
  canvas.onlostpointercapture = canvas.onpointercancel = () => {drag = null}
  canvas.onpointermove = e => {
    if (!e.isPrimary) return
    if (!drag && (paused || e.pointerType !== 'mouse')) return
    const rect = canvas.getBoundingClientRect()
    if (drag) {
      if (selected >= 0) choose(-1)
      targetYaw = drag.yaw + (e.clientX-drag.x)/rect.width*twoPi
      targetPitch = T.MathUtils.clamp(drag.pitch+(e.clientY-drag.y)/rect.height,-.4,.46)
      wake()
    } else {
      requested.set(2*(e.clientX-rect.left)/rect.width-1, 2*(e.clientY-rect.top)/rect.height-1)
    }
  }
  canvas.onpointerleave = () => requested.set(0,0)
  canvas.onkeydown = e => {
    if (selected >= 0 && ['ArrowLeft','ArrowRight','Home'].includes(e.key)) choose(-1)
    if (e.key === 'ArrowLeft') targetYaw -= Math.PI/8
    else if (e.key === 'ArrowRight') targetYaw += Math.PI/8
    else if (e.key === 'Home') targetPitch = targetYaw = 0
    else return
    e.preventDefault()
    wake()
  }
  canvas.ondblclick = () => choose(-1)
  document.addEventListener('motionchange',()=>{
    paused = motion.getAttribute('aria-pressed') === 'true'
    requested.set(0,0)
    wake()
  })
  document.addEventListener('visibilitychange',wake)
  document.addEventListener('cinemachange',wake)
  new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting
    wake()
  }).observe(stage)
  new ResizeObserver(resize).observe(stage)
}
function fallback() {
  ready = false
  drag = null
  stage.classList.remove('live')
  poster.hidden = false
  canvas.tabIndex = -1
}
async function start() {
  // Only reserve a context for the laptop when the workspace is nearby.
  const gl = canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})
  if(!gl) return
  renderer = new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true})
  canvas.addEventListener('webglcontextlost',fallback)
  canvas.addEventListener('webglcontextrestored',reveal)
  await nextFrame()
  await Promise.all(LOGOS.map(badge))
  camera.updateMatrixWorld()
  await renderer.compileAsync(scene,camera)
  await nextFrame()
  paused = motion.getAttribute('aria-pressed') === 'true'
  placeButtons()
  controls()
  reveal()
}
function reveal() {
  ready = true
  resize()
  draw(0)
  canvas.tabIndex = 0
  stage.classList.add('live')
  poster.hidden = true
  wake()
}
start().catch(error=>{fallback(); console.warn('Using static portfolio artwork.',error)})
}
const nearby = new IntersectionObserver(entries=>{
  if (!entries.some(entry=>entry.isIntersecting)) return
  nearby.disconnect()
  initWorkspace().catch(error=>console.warn('Using the laptop poster.',error))
},{rootMargin:'380px'})
nearby.observe(stage)
import { previews } from './projects.js'
previews()

import { guidedTour } from './tour.js'
guidedTour()
