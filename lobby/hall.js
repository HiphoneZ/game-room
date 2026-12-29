const get=id=>document.getElementById(id)
const copyOf=id=>get(id).content.firstElementChild.cloneNode(true)
const el=(name,text)=>{
  const node=document.createElement(name)
  if(text!==undefined)node.textContent=text
  return node
}
const host=get('games'),theater=get('theater'),moves=get('moves')
const mainVideo=theater.querySelector('video'),lesson=moves.querySelector('video')
const startLesson=moves.querySelector('.play-move')

function stopMovie(video) {
  video.pause()
  video.removeAttribute('src')
  video.removeAttribute('poster')
  video.load()
}
function play(video){
  if(video.ended)video.currentTime=0
  video.play().catch(error=>{
    if(error.name==='AbortError')return
    console.warn('请使用播放器的播放按钮',error.message)
    if(video===lesson)startLesson.hidden=false
  })
}
function setMovie(video,url,poster,label){
  video.pause()
  video.setAttribute('aria-label',label)
  video.poster=poster
  video.src=url
  video.load()
}
for(const dialog of document.querySelectorAll('dialog')){
  dialog.querySelector('.close').onclick=()=>dialog.close()
  let outside=false
  dialog.addEventListener('pointerdown',e=>{outside=e.target===dialog})
  dialog.addEventListener('click',e=>{
    if(e.target===dialog&&outside)dialog.close()
    outside=false
  })
  dialog.addEventListener('close',()=>{
    const video=dialog.querySelector('video')
    if(video)stopMovie(video)
  })
}
function chosen(container,index) {
  Array.from(container.children).forEach((item,i)=>item.setAttribute('aria-pressed',String(index===i)))
}
function screenFilm(game,initial) {
  const options=theater.querySelector('.pickers')
  options.replaceChildren()
  options.hidden=game.trailers.length===1
  function select(i) {
    const film=game.trailers[i]
    chosen(options,i)
    get('film-heading').textContent=film.name
    get('film-note').textContent=film.note||''
    setMovie(mainVideo,film.video,film.poster||film.cover,game.name+' · '+film.name)
    play(mainVideo)
  }
  for(const [i,film] of game.trailers.entries()){
    const btn=el('button',film.type+'  '+film.duration)
    btn.setAttribute('aria-label','播放《'+film.name+'》')
    btn.onclick=()=>select(i)
    options.append(btn)
  }
  theater.showModal()
  select(initial)
}
function installTrailers(game,launch){
  const films=game.trailers
  if(!films.length){launch.remove();return}
  const trigger=launch.querySelector('.trailer')
  if(films.length===1){
    trigger.setAttribute('aria-haspopup','dialog')
    trigger.title='播放《'+films[0].name+'》'
    trigger.onclick=()=>screenFilm(game,0)
    return
  }

  const list=el('div')
  list.id='films-'+game.id
  list.className='film-options'
  list.setAttribute('role','group')
  list.setAttribute('aria-label','选择预告片')
  list.hidden=true
  trigger.setAttribute('aria-controls',list.id)
  trigger.setAttribute('aria-expanded','false')
  launch.append(list)

  let closeTimer
  function hide(){
    clearTimeout(closeTimer)
    list.hidden=true
    trigger.setAttribute('aria-expanded','false')
    document.removeEventListener('pointerdown',outside)
    document.removeEventListener('keydown',escape)
  }
  function outside(e){if(!launch.contains(e.target))hide()}
  function escape(e){
    if(e.key!=='Escape')return
    if(list.contains(document.activeElement))trigger.focus()
    hide()
  }
  function open(){
    clearTimeout(closeTimer)
    if(!list.hidden)return
    trigger.setAttribute('aria-expanded','true')
    list.hidden=false
    const {top,bottom}=trigger.getBoundingClientRect()
    const below=window.innerHeight-bottom
    const up=below<list.scrollHeight+16 && top>below
    list.classList.toggle('above',up)
    list.style.maxHeight=Math.max(90,(up?top:below)-16)+'px'
    document.addEventListener('pointerdown',outside)
    document.addEventListener('keydown',escape)
  }
  for(const [i,film]of films.entries()){
    const pick=el('button')
    pick.type='button'
    pick.setAttribute('aria-haspopup','dialog')
    const label=el('span')
    label.append(el('strong',film.name),el('small',film.type))
    pick.append(label,el('time',film.duration))
    pick.onclick=()=>{
      trigger.focus({preventScroll:true})
      hide()
      screenFilm(game,i)
    }
    list.append(pick)
  }
  launch.onpointerenter=e=>{if(e.pointerType==='mouse')open()}
  launch.onpointerleave=e=>{
    if(e.pointerType==='mouse'&&!list.contains(document.activeElement))closeTimer=setTimeout(hide,160)
  }
  launch.onfocusout=e=>{if(!launch.contains(e.relatedTarget))hide()}
  trigger.onclick=e=>{
    if(!list.hidden&&e.detail && e.pointerType!=='mouse'){hide();return}
    open()
    if(!e.detail)list.firstElementChild.focus()
  }
  launch.onkeydown=e=>{
    if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return
    e.preventDefault()
    open()
    const i=Array.from(list.children).indexOf(e.target)
    const end=films.length-1
    const next=e.key==='Home'?0:e.key==='End'?end:e.key==='ArrowDown'?(i+1)%films.length:i<=0?end:i-1
    list.children[next].focus()
  }
}

function showLog(game){
  const dialog=get('changelog')
  get('log-heading').querySelector('span').textContent=game.name
  const updates=dialog.querySelector('.updates')
  updates.replaceChildren()
  for(const [i,release] of game.releases.entries()){
    const block=el('details'), summary=el('summary'), date=el('time',release.date)
    date.dateTime=release.date
    summary.append(el('b','V'+release.version),el('strong',release.title),date)
    block.open=i===0
    block.append(summary)
    const notes=el('dl')
    for(const [label,note] of release.notes) notes.append(el('dt',label),el('dd',note))
    block.append(notes)
    updates.append(block)
  }
  dialog.showModal()
  dialog.scrollTop=0
}

function release(game){
  const card=copyOf('release')
  card.id=game.id
  const find=s=>card.querySelector(s)
  find('.keyart').src=game.hero
  find('.keyart').fetchPriority=game.first?'high':'auto'
  find('.players').textContent=game.players
  find('.genre').textContent=game.genre
  if(game.titleArt){
    const logo=new Image()
    logo.src=game.titleArt
    logo.alt=game.name
    find('h2').append(logo)
  } else find('h2').textContent=game.name
  find('.english').textContent=game.english||''
  find('.pitch').textContent=game.pitch
  const log=find('.log-link')
  if(game.releases && game.releases.length){
    log.querySelector('b').textContent='V'+game.releases[0].version
    log.onclick=()=>showLog(game)
  } else log.remove()
  find('.primary').href=game.entry
  find('.primary').setAttribute('aria-label','开始游戏 · '+game.name)
  if(game.guide==='soul-fight') {
    const button=find('.guide')
    button.onclick=async()=>{
      if(button.getAttribute('aria-busy')==='true')return
      button.setAttribute('aria-busy','true')
      find('.guide-error').textContent=''
      try {
        const data=await import(new URL('lobby/techniques.js?v='+game.releases[0].version,game.base).href)
        const open=installGuide(game,data)
        button.onclick=open
        open()
      } catch(error) {
        console.error(error)
        find('.guide-error').textContent='出招表暂时无法加载，请刷新后再试。'
      } finally {
        button.removeAttribute('aria-busy')
      }
    }
  } else find('.guide').remove()
  installTrailers(game,find('.film-launch'))
  return card
}

// Keep the guide and its media out of the initial request path.
function installGuide(game,{secrets,airCombos=[],groups,printable}){
  const list=moves.querySelector('.moves-list')
  const tabs={ordinary:[],air:airCombos,secrets}
  const pdf=get('print-guide')
  pdf.hidden=!printable
  if(printable)pdf.href=new URL(printable,game.base).href
  get('air').hidden=!airCombos.length
  const media=(m,ext)=>new URL('lobby/moves/'+m.file+'.'+ext+'?v='+game.releases[0].version,game.base).href
  let currentMove
  function playMove(){
    const m=currentMove
    lesson.controls=true
    startLesson.hidden=true
    setMovie(lesson,media(m,'mp4'),media(m,'webp'),m.name+' · 招式演示')
    play(lesson)
  }
  function selectMove(m,index,autoplay) {
    chosen(list,index)
    const combo=moves.querySelector('.key-display')
    combo.replaceChildren()
    const steps=m.steps||[m.keys]
    for(const [i,chord] of steps.entries()){
      const group=el('span')
      if(i)group.append(el('span','→'))
      for(const [n,key] of chord.entries()){
        if(n)group.append(el('span','+'))
        group.append(el('kbd',key))
      }
      combo.append(group)
    }
    if(steps.length===1)combo.append(el('small','贴身同时按住'))
    get('technique').textContent=m.note
    get('reward').textContent=m.award?'解锁成就「'+m.award+'」':m.tip
    currentMove=m
    startLesson.setAttribute('aria-label','播放'+m.name+'演示')
    if(autoplay)playMove()
    else {
      lesson.controls=false
      lesson.poster=media(m,'webp')
      lesson.setAttribute('aria-label',m.name+' · 招式演示')
      startLesson.hidden=false
    }
  }
  startLesson.onclick=playMove
  lesson.onplay=()=>{startLesson.hidden=true}
  lesson.onended=()=>{
    lesson.controls=false
    startLesson.hidden=false
    startLesson.setAttribute('aria-label','重播'+currentMove.name+'演示')
  }
  function showTab(name){
    for(const key of Object.keys(tabs))get(key).setAttribute('aria-pressed',String(key===name))
    const items=tabs[name]
    get('normal').hidden=items.length>0
    get('special').hidden=!items.length
    moves.scrollTop=0
    stopMovie(lesson)
    list.replaceChildren()
    if(!items.length)return
    for(const [i,m]of items.entries()){
      const button=el('button')
      const label=el('span')
      label.append(el('strong',m.name),el('small',m.hero))
      const thumb=el('img')
      thumb.alt=''
      thumb.src=media(m,'webp')
      button.append(thumb,label)
      button.onclick=()=>selectMove(m,i,true)
      list.append(button)
    }
    selectMove(items[0],0,false)
  }
  for(const key of Object.keys(tabs))get(key).onclick=()=>showTab(key)
  function openGuide(){
    get('move-heading').querySelector('span').textContent=game.name
    renderTable(0)
    showTab('ordinary')
    moves.showModal()
  }
  function renderTable(index){
    const normal=get('normal')
    const navigation=el('div')
    navigation.className='categories'
    groups.forEach(([section],i)=>{
      const b=el('button',section)
      b.setAttribute('aria-pressed',String(i===index))
      b.onclick=()=>{renderTable(i);normal.querySelector('[aria-pressed="true"]').focus({preventScroll:true})}
      navigation.append(b)
    })
    const legend=el('small','+ 同时按住　　→ 依次输入　　/ 二选一')
    const table=el('table')
    table.setAttribute('aria-label',groups[index][0])
    const header=table.createTHead().insertRow()
    for(const label of ['按键','陆骁','林汐']){
      const th=el('th',label)
      th.scope='col'
      header.append(th)
    }
    const body=table.createTBody()
    for(const [command,lu,lin]of groups[index][1]){
      const tr=body.insertRow()
      const th=el('th')
      th.scope='row'
      for(const token of command.split(/(Tab|前|后|[A-Z]|空格)/).filter(Boolean)){
        if(/^(Tab|前|后|[A-Z]|空格)$/.test(token))th.append(el('kbd',token))
        else th.append(document.createTextNode(token))
      }
      tr.append(th)
      tr.insertCell().textContent=lu
      if(lin)tr.insertCell().textContent=lin
      else tr.lastElementChild.colSpan=2
    }
    normal.replaceChildren(navigation,legend,table)
  }
  return openGuide
}

// A game's files stay with its Pages project. Relative asset paths are
// resolved against that project, even when the lobby has a different URL.
async function loadGame(link,index) {
  const base=new URL(link.href)
  const id=base.pathname.split('/').filter(Boolean).at(-1)
  const url=path=>new URL(path,base).href
  const {games}=await import(url('lobby/games.js?v=1.1.1-r2'))
  const game=games.find(item=>item.id===id)
  if (!game) throw new Error('未找到游戏资料 '+id)
  const trailers=(game.trailers||[]).map(film=>({
    ...film,video:url(film.video),cover:url(film.cover),poster:url(film.poster||film.cover)
  }))
  const card=release({
    ...game,base,first:index===0,entry:url(game.entry),hero:url(game.hero),
    titleArt:game.titleArt && url(game.titleArt),trailers
  })
  link.replaceWith(card)
}

const links=[...host.querySelectorAll('.game-entry')]
host.classList.toggle('multiple',links.length>1)
links.forEach((link,index)=>{
  loadGame(link,index).catch(error=>{
    console.error(error)
    link.append(' · 直接进入游戏')
  })
})

let copyTimer
get('share').onclick=async()=>{
  const url=new URL('./',location.href).href
  const btn=get('share'),text=btn.querySelector('span')
  try {
    await navigator.clipboard.writeText(url)
    text.textContent='已复制'
    get('copied').textContent='大厅链接已复制'
    btn.querySelector('use').setAttribute('href','#check')
    clearTimeout(copyTimer)
    copyTimer=setTimeout(()=>{
      text.textContent='复制链接'
      btn.querySelector('use').setAttribute('href','#copy')
      get('copied').textContent=''
    },2000)
  } catch {
    const dialog=get('clipboard'),input=dialog.querySelector('input')
    input.value=url;dialog.showModal();input.select()
  }
}
