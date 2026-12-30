// Isolate the cinematic layer from the normal anchor navigation.
;(() => {
  const arrival = document.getElementById('arrival')
  const explore = document.getElementById('explore')
  if (typeof arrival.showModal !== 'function') return
  const enter = document.getElementById('enter')
  const replay = document.getElementById('replay')
  const replayLaptop = document.getElementById('replay-laptop')
  const camera = arrival.querySelector('.camera')
  const machine = arrival.querySelector('.machine')
  const hinge = arrival.querySelector('.hinge')
  const skip = document.getElementById('skip-intro')
  const reducedMotion = () => document.documentElement.classList.contains('paused')
  const ease = 'cubic-bezier(.22,.73,.24,1)'
  const signal = () => document.dispatchEvent(new Event('cinemachange'))
  const visitKey = 'yc.portfolio.introSeen'
  function firstVisit() {
    // If persistent storage is unavailable, remember the visit within this tab.
    for (const name of ['localStorage','sessionStorage']) {
      try {
        const storage = window[name]
        if (storage.getItem(visitKey)) return false
        storage.setItem(visitKey,'1')
        return true
      } catch { /* Storage may be blocked by browser privacy settings. */ }
    }
    // Keep the homepage accessible when the browser cannot remember visits.
    return false
  }

  // The two star fields move at slightly different speeds.
  function prepareSky(dialog) {
    const sky = dialog.querySelector('.sky')
    if (sky.childElementCount) return
    for (const count of (innerWidth<780?[82,24]:[178,45])) {
      const stars = document.createElement('i')
      const dots = Array.from({length:count},()=>{
        const x = Math.round(Math.random()*104), y = Math.round(Math.random()*105)
        return x+'vw '+y+'vh 0 '+(count>50?'-.4px':'0')+' rgba(197,185,255,'+(.15+Math.random()*.55).toFixed(2)+')'
      })
      stars.style.setProperty('--stars',dots.join(','))
      sky.append(stars)
    }
  }

  // Stack the bevels in local coordinates so the back and front stay
  // attached to the same physical hinge throughout the camera move.
  function bevel(parent, heights, type) {
    for (const z of heights) {
      const layer = document.createElement('div')
      layer.className = 'skin '+type
      layer.style.transform = 'translateZ('+z+'em)'
      parent.prepend(layer)
    }
  }
  function prepareLaptop() {
    const keys = arrival.querySelector('.keys')
    if (keys.childElementCount) return
    prepareSky(arrival)
    bevel(machine,[-2.3,-2.1,-1.9,-1.7,-1.5,-1.3,-1.1,-.9,-.7,-.5,-.3,-.1],'base-edge')
    bevel(machine,[.1,.28,.4],'seam')
    bevel(hinge,[.12,.3,.5,.7,.9,1.04],'lid-edge')
    for (const key of '1234567890-=←↵⇥QWERTYUIOP[]\\⇪ASDFGHJKL;\'↵↵⇧ZXCVBNM,./↑←→ ') {
      const cap = document.createElement('i')
      cap.textContent = key
      keys.append(cap)
    }
  }

  function showIntro() {
    prepareLaptop()
    enter.dataset.initial = ''
    arrival.showModal()
    signal()
  }
  let endTimer, replayTimer
  function dismissIntro(animate=true) {
    if (!arrival.open) return
    clearTimeout(replayTimer)
    clearTimeout(endTimer)
    arrival.close()
    arrival.classList.remove('opening','manual-replay')
    enter.removeAttribute('aria-busy')
    signal()
    revealHome(animate)
  }
  function openLaptop() {
    clearTimeout(replayTimer)
    if (!arrival.open || arrival.classList.contains('opening')) return
    if (reducedMotion() && !arrival.classList.contains('manual-replay')) return dismissIntro()
    const zoom = Math.min(2.15,innerWidth/camera.offsetWidth*1.15)
    camera.style.setProperty('--zoom',zoom)
    arrival.classList.add('opening')
    enter.setAttribute('aria-busy','true')
    // A missing animation event must never leave the homepage blocked.
    endTimer = setTimeout(dismissIntro,2200)
  }
  arrival.addEventListener('animationstart',event=>{
    if (event.target===arrival && event.animationName==='dim-out') animateHome()
  })
  arrival.addEventListener('animationend',event=>{
    if (event.target===arrival && event.animationName==='dim-out' && arrival.classList.contains('opening')) dismissIntro(false)
  })
  document.addEventListener('motionchange',()=>{
    if(reducedMotion() && arrival.classList.contains('opening')) dismissIntro()
  })
  enter.onclick = openLaptop
  skip.onclick = () => dismissIntro()
  arrival.addEventListener('keydown',event=>{
    delete enter.dataset.initial
    if (event.key==='Enter' && event.target!==skip) {
      event.preventDefault()
      openLaptop()
    }
  })
  arrival.oncancel = event => {
    event.preventDefault()
    dismissIntro()
  }
  function restartIntro() {
    if(location.hash!=='#home')history.pushState(null,'','#home')
    window.scrollTo({top:0,behavior:'instant'})
    showIntro()
  }
  replay.hidden = replayLaptop.hidden = false
  replay.onclick = restartIntro
  replayLaptop.onclick = () => {
    // Only this explicit play request can run the laptop while motion is paused.
    // The homepage, tour and global motion preference remain untouched.
    arrival.classList.add('manual-replay')
    restartIntro()
    // Give the closed laptop a beat before playing the requested replay.
    replayTimer = setTimeout(openLaptop,550)
  }
  if (firstVisit() && !location.hash && !scrollY) showIntro()

  const find = selector => document.querySelector(selector)
  const options=find('#options'), overview=find('.overview'), cut=find('.cut')
  const chapters={
    projects:['Projects','Selected work','job-portal employee-management student-microservices','View all projects'],
    experience:['Experience','Career timeline','fss jspiders rooman take-it-smart parvam','Full timeline'],
    about:['About','Beyond the API','engineering workspace cloud-competition education','Full profile'],
    contact:['Get in touch','Contact','Email LinkedIn GitHub','Contact details']
  }
  const icons={workspace:'rotate-3d',engineering:'code-xml','cloud-competition':'trophy',education:'graduation-cap',Email:'mail',LinkedIn:'linkedin-light',GitHub:'github'}
  const labels={workspace:'Explore my stack and code',engineering:'Java, testing and deployment','cloud-competition':'AWS architecture',education:'Computer science',Email:'yallalingchnna8@gmail.com',LinkedIn:'View profile',GitHub:'Explore repositories'}
  function fade(el,frames,duration){
    for(const animation of el.getAnimations())animation.cancel()
    if(reducedMotion())return Promise.resolve()
    return el.animate(frames,{duration,easing:ease}).finished.catch(()=>{})
  }
  function showChoices(key){
    prepareSky(explore)
    const [title,label,ids,all]=chapters[key]
    find('#explore-title').textContent=title
    find('#chapter').textContent=label
    overview.href='#'+key
    overview.firstChild.textContent=all
    options.replaceChildren()
    ids.split(' ').forEach((id,i)=>{
      const target=document.getElementById(id)
      const item=document.createElement('a')
      item.className='option'
      item.style.setProperty('--rank',i+1)
      item.href=target?'#'+id:find(id==='Email'?'.email a':'.social [aria-label="'+id+'"]').href
      const name=id==='workspace'?'3D workspace':id==='engineering'?'How I work':target?.querySelector('h3')?.textContent||id
      const sub=labels[id]||target.querySelector('strong')?.textContent||[...target.querySelectorAll('.tags span')].map(s=>s.textContent).join(' · ')
      item.innerHTML='<span>0'+(i+1)+'</span><b></b><img src="assets/arrow-right.svg" alt="">'
      const meta=document.createElement('em')
      meta.textContent=sub
      item.querySelector('b').append(name,meta)
      function preview(){
        if(item.classList.contains('active'))return
        options.querySelector('.active')?.classList.remove('active')
        item.classList.add('active')
        explore.style.setProperty('--rgb',['177,145,255','104,182,255','83,222,198','255,167,130','190,159,255'][i])
        const card=document.createElement('div')
        card.className='preview'
        const art=target?.querySelector('.art')?.cloneNode(true)||document.createElement('div')
        if(key==='projects'){
          art.dataset.model=i
          art.querySelector('canvas')?.remove()
          art.classList.remove('rendered')
        }
        if(!art.className){
          art.className='art detail-art'
          art.innerHTML='<span class="halo"></span><span class="emblem"><img alt="" src="assets/'+(icons[id]||'server')+'.svg"></span>'
        }
        const copy=document.createElement('div')
        copy.className='preview-copy'
        copy.innerHTML='<strong></strong><p></p>'
        copy.firstChild.textContent=target?.querySelector('time')?.textContent||name
        copy.lastChild.textContent=target?.querySelector('p')?.textContent||sub
        card.append(art,copy)
        find('.showcase').replaceChildren(card)
      }
      item.onpointerenter=item.onfocus=preview
      if(!target)item.onclick=cancel
      options.append(item)
      if(!i)preview()
    })
    explore.showModal()
    explore.scrollTop=0
    signal()
    fade(explore,[{opacity:0},{opacity:1}],300)
  }
  let navigation=0,busy=false
  function interrupt(){
    navigation++
    busy=false
    for(const el of [cut,explore])for(const animation of el.getAnimations())animation.cancel()
    cut.classList.remove('active')
  }
  function cancel(){
    interrupt()
    explore.close()
    signal()
  }
  find('#close-explore').onclick=cancel
  explore.oncancel=e=>{e.preventDefault();cancel()}
  explore.onkeydown=e=>{
    if(!['ArrowDown','ArrowUp'].includes(e.key))return
    e.preventDefault()
    const rows=[...options.children,overview]
    const n=rows.indexOf(document.activeElement)
    rows[(n+(e.key==='ArrowDown'?1:rows.length-1))%rows.length].focus()
  }
  async function land(hash){
    busy=true
    const ticket=++navigation
    const target=find(hash)
    if(explore.open){
      await fade(explore,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.09)'}],260)
      if(ticket!==navigation)return
      explore.close()
    }else{
      cut.classList.add('active')
      await fade(cut,[{opacity:0},{opacity:1}],150)
      if(ticket!==navigation)return
    }
    cut.classList.add('active')
    find('.chosen')?.classList.remove('chosen')
    const detail=target.matches('article,.role,.detail,.about-copy')
    if(detail)target.classList.add('chosen')
    if(location.hash!==hash)history.pushState(null,'',hash)
    target.scrollIntoView({behavior:'instant',block:detail?'center':'start'})
    const focus=hash==='#home'?find('#content'):target
    focus.tabIndex=-1
    focus.focus({preventScroll:true})
    signal()
    await fade(cut,[{opacity:1},{opacity:0}],260)
    if(ticket!==navigation)return
    cut.classList.remove('active')
    busy=false
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]')
    if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.classList.contains('skip'))return
    const key=a.hash.slice(1)
    if(!document.getElementById(key))return
    e.preventDefault()
    if(busy)return
    if(chapters[key]&&!explore.contains(a)&&!a.classList.contains("primary"))showChoices(key)
    else land(a.hash)
  })
  window.addEventListener('popstate',()=>{
    if(explore.open)cancel()
    else interrupt()
    if(arrival.open)dismissIntro()
    find('.chosen')?.classList.remove('chosen')
  })
})()
