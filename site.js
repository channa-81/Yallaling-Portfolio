const root = document.documentElement
const motionButton = document.getElementById('motion')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function setMotion(paused) {
  root.classList.toggle('paused',paused)
  root.classList.toggle('moving',!paused)
  motionButton.setAttribute('aria-pressed', String(paused))
  motionButton.title = paused ? 'Play animations' : 'Pause animations'
  motionButton.setAttribute('aria-label',motionButton.title)
  motionButton.querySelector('img').src = paused ? 'assets/play.svg' : 'assets/pause.svg'
  document.dispatchEvent(new Event('motionchange'))
}
function revealHome(animate=true) {
  window.scrollTo({top:0,behavior:'instant'})
  document.querySelector('#content').focus({preventScroll:true})
  if (animate)animateHome()
}
function animateHome() {
  if (root.classList.contains('paused')) return
  const bio = document.querySelector('.bio')
  bio.classList.add('arriving')
  const finish = event => {
    if (event.target !== bio.querySelector('.social')) return
    bio.classList.remove('arriving')
    bio.removeEventListener('animationend',finish)
    bio.removeEventListener('animationcancel',finish)
  }
  bio.addEventListener('animationend',finish)
  bio.addEventListener('animationcancel',finish)
  document.querySelector('.avatar').animate(
    [{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'none'}],
    {duration:650,easing:'ease-out'}
  )
}
setMotion(reduced.matches)
// Preserve content width when a modal hides a desktop scrollbar. Overlay
// scrollbars, including those on phones, do not need a reserved gutter.
function measureGutter() {
  if (!document.querySelector('dialog[open]')) {
    root.style.setProperty('--gutter',Math.max(0,innerWidth-root.clientWidth)+'px')
  }
}
measureGutter()
window.addEventListener('resize',measureGutter)
motionButton.hidden = false
motionButton.onclick = () => setMotion(!root.classList.contains('paused'))
reduced.addEventListener('change', () => setMotion(reduced.matches))

const menu = document.querySelector('nav')
const toggle = document.querySelector('#toggle')
toggle.hidden = false
function showMenu(open) {
  menu.classList.toggle('open', open)
  toggle.setAttribute('aria-expanded', open)
  toggle.querySelector('img').src = open ? 'assets/x.svg' : 'assets/menu.svg'
}
toggle.onclick = () => {
  showMenu(!menu.classList.contains('open'))
  if (menu.classList.contains('open')) menu.querySelector('a').focus({preventScroll:true})
}
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target) && event.target !== toggle && menu.classList.contains('open')) showMenu(false)
})
matchMedia('(max-width:780px)').addEventListener('change', () => showMenu(false))
document.addEventListener('click', event => {
  if (menu.classList.contains('open') && !toggle.contains(event.target)) showMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    showMenu(false)
    toggle.focus()
  }
})
const links = [...menu.querySelectorAll('a')]
const sections = links.map(link=>document.querySelector(link.hash))
const historyPanel = document.querySelector('.history')
let current = links[0]
let pending = false
function updateNav() {
  pending = false
  const bounds = historyPanel.getBoundingClientRect()
  const progress = Math.min(1,Math.max(0,(innerHeight * .64 - bounds.top) / bounds.height))
  const active = links[sections.findLastIndex(section => section.getBoundingClientRect().top <= 135)]
  historyPanel.style.setProperty('--progress', progress)
  if (active !== current) {
    current?.removeAttribute('aria-current')
    active?.setAttribute('aria-current','location')
    current = active
  }
}
function scheduleNav() {
  if (pending) return
  pending = true
  requestAnimationFrame(updateNav)
}
window.addEventListener('resize',scheduleNav)
window.addEventListener('scroll',scheduleNav,{passive:true})
updateNav()
const copy = document.querySelector('.email button')
copy.hidden = false
let copiedTimer
copy.onclick = async () => {
  const status = document.querySelector('.email span')
  const email = document.querySelector('.email a')
  try {
    await navigator.clipboard.writeText(email.textContent)
    status.textContent = 'Copied!'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(email)
    getSelection().removeAllRanges()
    getSelection().addRange(range)
    status.textContent = 'Email selected. Use Copy.'
  }
  clearTimeout(copiedTimer)
  copiedTimer = setTimeout(() => status.textContent = '', 3000)
}
if ('IntersectionObserver' in window) {
  const cards = document.querySelector('.cards')
  const previewObserver = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('in-view',entry.isIntersecting)
  })
  previewObserver.observe(cards)
  previewObserver.observe(document.querySelector('.hero'))
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      if (!root.classList.contains('paused')) entry.target.classList.add('enter')
      observer.unobserve(entry.target)
    }
  },{threshold:.12})
  document.querySelectorAll('.reveal,article').forEach(el => observer.observe(el))
}

for (const card of document.querySelectorAll('article')) {
  const model = card.querySelector('.miniature')
  card.onpointermove = event => {
    if (event.pointerType !== 'mouse' || root.classList.contains('paused') || model.parentElement.classList.contains('rendered')) return
    const box = card.getBoundingClientRect()
    const x = (event.clientX - box.x) / box.width - .5
    const y = (event.clientY - box.y) / box.height - .5
    model.style.setProperty('--tilt-x', x*30 + 'deg')
    model.style.setProperty('--tilt-y', y*-26 + 'deg')
  }
  card.onpointerleave = () => {
    model.style.removeProperty('--tilt-x')
    model.style.removeProperty('--tilt-y')
  }
}

// Keep the 3D bundle off the homepage's initial request path.
const stage = document.querySelector('.studio')
const loadButton = document.getElementById('load-scene')
const tourButton = document.getElementById('tour-start')
const tourDialog = document.getElementById('tour')
let sceneReady
let onScreen
function unavailable() {
  tourButton.hidden = true
  loadButton.hidden = true
  stage.classList.remove('opt-in')
  if (tourButton.hasAttribute('aria-busy')) {
    const status = document.createElement('span')
    status.setAttribute('role','status')
    status.textContent = '3D unavailable'
    tourButton.after(status)
  }
}
function loadScene() {
  if (!sceneReady) sceneReady = requestScene().catch(() => {
    unavailable()
    return false
  })
  return sceneReady
}
async function requestScene() {
  onScreen?.disconnect()
  document.removeEventListener('cinemachange',checkChooser)
  loadButton.hidden = true
  stage.classList.remove('opt-in')
  if (!window.WebGL2RenderingContext) throw new Error('WebGL 2 unavailable')
  return new Promise((resolve,reject) => {
    const script = document.createElement('script')
    script.src = 'assets/studio.js'
    script.onerror = reject
    script.onload = () => resolve(true)
    document.head.append(script)
  })
}
function showTour() {
  tourDialog.dispatchEvent(new Event('starttour'))
  if (!tourDialog.open) unavailable()
  return tourDialog.open
}

function checkChooser() {
  if (document.querySelector('#explore[open] .art[data-model]')?.getClientRects().length) loadScene()
}
if (window.WebGL2RenderingContext && document.getElementById('tour').showModal) {
  tourButton.hidden = false
  tourButton.onclick = async () => {
    if (tourButton.hasAttribute('aria-busy')) return
    tourButton.setAttribute('aria-busy','true')
    const ready = await loadScene()
    if (ready && tourButton.hasAttribute('aria-busy') && !document.querySelector('dialog[open]')) showTour()
    tourButton.removeAttribute('aria-busy')
  }
  tourButton.onblur = () => tourButton.removeAttribute('aria-busy')
}
tourDialog.addEventListener('close', () => {
  if (tourDialog.returnValue !== 'link' && !tourDialog.open) revealHome()
})
if (navigator.connection?.saveData || ['slow-2g','2g'].includes(navigator.connection?.effectiveType)) {
  stage.classList.add('opt-in')
  loadButton.hidden = false
  loadButton.onclick = loadScene
} else if ('IntersectionObserver' in window) {
  document.addEventListener('cinemachange',checkChooser)
  onScreen = new IntersectionObserver(entries => {
    if (entries.some(entry=>entry.isIntersecting)) loadScene()
  })
  onScreen.observe(stage)
  onScreen.observe(document.querySelector(".cards"))
} else {
  loadScene()
}
