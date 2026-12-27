'use strict';
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q)), root=$('#app'), modal=$('#modal'), bar=$('#bar')
const themes=['','保險奇遇','餐廳日常','辦公室','遊樂園','旅行誌','電玩世界','校園生活','一家人','運動場','偵探社','演藝圈','實驗室']
const pos={n:'名詞',v:'動詞',adj:'形容詞',adv:'副詞',art:'冠詞',conj:'連接詞',pron:'代名詞',aux:'助動詞',prep:'介系詞',int:'感嘆詞',marker:'不定詞標記'}
const paths={
  home:'M3 5q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1ZM12 6v15',
  library:'M4 4v16M8 4v16M12 4v16M16 5l5 14M4 8h4m-4 9h4',
  words:'M6 3h13v18H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm-3 15a3 3 0 0 1 3-3h13M9 3v8l3-2 3 2V3',
  quiz:'M12 2l2.5 6.5L21 11l-6.5 2.5L12 20l-2.5-6.5L3 11l6.5-2.5ZM20 2v4m-2-2h4M5 17v5m-2.5-2.5h5',
  volume:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q7 7 0 14',
  slow:'M4 16a7 7 0 0 1 14 0H4ZM2 16h2m2 0v3m9-3v3m3-5q4 1 4-2a2 2 0 0 0-4 0v4M10 10v6m0-3 4-3',
  prev:'m15 5-7 7 7 7',next:'m9 5 7 7-7 7',down:'m5 9 7 7 7-7',
  close:'M6 6l12 12M18 6 6 18',check:'m4 12 5 5L20 6',plus:'M12 5v14M5 12h14',minus:'M5 12h14',
  star:'m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9Z',
  save:'M6 3h12v18l-6-4-6 4Z',
  search:'M18 10a7.5 7.5 0 1 0-15 0 7.5 7.5 0 1 0 15 0ZM16 16l5 5',
  goal:'M3 19v-5h4v5Zm7 0V9h4v10Zm7 0V4h4v15Z',
  settings:'M3 6h3m4 0h11M3 12h10m4 0h4M3 18h5m4 0h9M10 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm7 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm-5 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',tap:'M8 12V6a1.7 1.7 0 1 1 3.4 0v6-2a1.6 1.6 0 0 1 3.2 0v2-1a1.6 1.6 0 0 1 3.2 0v2-1a1.55 1.55 0 0 1 3.1 0v3q0 4-3 7H10l-6-7q-1-2 1-2l3 2v-3M4 9q-3-7 5-8m5 2 1 2',
  stop:'M6 6h12v12H6Z',play:'M6 4v16l13-8Z',list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
  back:'M20 12H4m7-7-7 7 7 7',refresh:'M20 10a8 8 0 1 0-1 7M20 4v6h-6',
  moon:'M19 16A9 9 0 0 1 9 4a9 9 0 1 0 10 12Z',text:'M3 19 9 5l6 14M5 15h8M17 10h5m-2.5 0v9',
  cloud:'M6 18a4.5 4.5 0 0 1-1-8.9A7 7 0 0 1 18.4 8a5 5 0 1 1 .6 10H6Zm3-4 3-3 3 3m-3-3v9',
  copy:'M9 9h12v12H9ZM5 15H3V3h12v2'
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=(k,fill=false)=>`<svg class="ico" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const btn=(act,txt,cls='',attr='')=>`<button type="button" data-do="${act}" class="${cls}" ${attr}>${txt}</button>`
const ib=(act,k,title,cls='',fill=false)=>btn(act,icon(k,fill),'icon '+cls,`title="${esc(title)}" aria-label="${esc(title)}"`)
const meta=(s,cls='')=>`<span class="badge ${cls}">${s}</span>`
const cardIds=Object.keys(C).map(Number), levels=[...new Set(L.map(l=>l.l))], groups=[[],...levels.map(k=>L.map((l,i)=>l.l===k?i:-1).filter(i=>i>=0))]
// Phrase stories are appended to the data so saved story numbers stay valid. Reading order puts them after their own level.
const order=groups.flat(),rankOf=[];order.forEach((n,k)=>{rankOf[n]=k})
const neighbour=(i,step)=>order[rankOf[i]+step]??-1
const phrasesOf={};for(const i of cardIds)if(C[i].x)(phrasesOf[C[i].of]||=[]).push(i)
const wordsIn=k=>groups[k].flatMap(j=>L[j].n).filter(i=>!C[i].x),phrasesIn=k=>groups[k].flatMap(j=>L[j].n).filter(i=>C[i].x)
const sorted=cardIds.slice().sort((a,b)=>C[a].o.localeCompare(C[b].o,'en')),key='capy.school.v1'
const blank=()=>({...Study.init(),at:0,size:21,night:false,speak:false,done:[],saves:[],stars:[],seen:[],recent:[],memory:{},hints:{},readDays:[]})
const valid=(x,n)=>Number.isInteger(x)&&x>=0&&x<n
function validated(x){
  if(!x||!Array.isArray(x.done)||!Array.isArray(x.stars)||!valid(x.at,L.length))throw Error('進度格式不符')
  const r=blank()
  r.at=x.at
  if(valid(x.size,32)&&x.size>=16)r.size=x.size
  r.night=x.night===true;r.speak=x.speak===true
  for(const k of ['done','saves','stars','seen','recent'])r[k]=[...new Set((x[k]||[]).filter(i=>Number.isInteger(i)&&(['done','saves'].includes(k)?L[i]:C[i])))]
  r.readDays=Array.from(new Set((x.readDays||[]).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x))))
  for(const [id,m] of Object.entries(x.memory||{}))if(/^\d+$/.test(id)&&C[id]&&Array.isArray(m)&&valid(m[0],7)&&Study.ts(m[1]))r.memory[id]=[m[0],m[1],Study.ts(m[2])]
  for(const [id,h] of Object.entries(x.hints||{})){
    if(!/^(0|[1-9]\d{0,3})$/.test(id)||!C[id]||!Array.isArray(h)||typeof h[0]!=='string'||h[0].length>48||!Study.ts(h[1]))continue
    r.hints[id]=[h[0],h[1]]
  }
  return Study.hydrate(r,x)
}
let state=blank(),persistent=true,unreadable=false
try{
  const d=localStorage.getItem(key)
  if(d)try{state=validated(JSON.parse(d))}catch{
    // Keep an untouched copy, because the next save replaces the main record.
    unreadable=true;localStorage.setItem(key+'.unreadable',d)
  }
}catch{persistent=false}
// Another window saved first. Merge its record here so the next save cannot erase it.
window.addEventListener('storage',e=>{
  if(e.key!==key||!e.newValue)return
  try{state={...Study.combine(state,validated(JSON.parse(e.newValue))),at:state.at,positionAt:state.positionAt}}catch{return}
  toolbar()
  if(modal.open)return
  if(view==='home'&&!playingAll)reader()
  if(view==='words'||view==='library')results()
})
let view='home',lv=L[state.at].l,filter='',theme=0,query='',initial='',page=0,quiz=null,focusId=-1,focusWhich=0,toastTimer,allLevels=false
let capySaveHook=()=>{}
function save(notify=true){
  try{localStorage.setItem(key,JSON.stringify(state));persistent=true}catch{persistent=false;toast('此瀏覽器無法儲存，請從設定複製進度。')}
  if(notify&&persistent)capySaveHook()
}
const mark=(k,id,on=!state[k].includes(id))=>{Study.edit(state,k,id,on);state[k]=state[k].filter(x=>x!==id);if(on)state[k].push(id);save()}
const has=(k,id)=>state[k].includes(id)
const stamp=()=>{const t=new Date();return new Date(t-t.getTimezoneOffset()*60000).toISOString().slice(0,10)}
function toast(msg){
  const t=$('#toast')
  ;(modal.open?modal:document.body).append(t)
  t.textContent=msg;t.classList.add('visible');clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>{t.classList.remove('visible');document.body.append(t)},2500)
}
function clearToast(){const t=$('#toast');if(t){clearTimeout(toastTimer);t.classList.remove('visible');document.body.append(t)}}
function paint(){
  document.documentElement.classList.toggle('dark',state.night)
  document.documentElement.style.setProperty('--font',state.size+'px')
  $('meta[name=theme-color]').content=state.night?'#15201e':'#f7f4e9'
}
function toolbar(){
  bar.innerHTML=btn('home','<img src="icon.svg" alt=""><span>水豚打工記<i>CAPY ENGLISH</i></span>','brand')+
  '<nav aria-label="主選單">'+[['home','閱讀'],['library','故事庫'],['words','單字本'],['quiz','小測驗']].map(([k,t])=>btn(k,icon(k)+t,'',view===k?'aria-current="page"':'')).join('')+'</nav>'+
  `<div class="tools">${btn('stats',icon('goal')+`<span>已讀</span>${state.done.length} 篇`,'goal outline','aria-label="學習進度"')}${ib('settings','settings','閱讀設定','outline')}</div>`
}
function dialog(title,body,wide=false){
  clearToast()
  modal.className=wide?'wide':''
  modal.innerHTML=`<div class="flex dhead between"><h2 id="dlgtitle">${title}</h2>${ib('dismiss','close','關閉','quiet')}</div>${body}`
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
}
function dismiss(){if(modal.open){clearToast();modal.close()}stop();focusId=-1;$$('.active').forEach(e=>e.classList.remove('active'))}
modal.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
modal.addEventListener('click',e=>{if(e.target===modal){let b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss()}})
function art(lesson,action='',label=''){
  const n=lesson.c, k=lesson.art?lesson.art[1]:(n-1)%6, cls='art map'+(n>6?2:1), image=lesson.art?`background-image:url('${lesson.art[0]}.webp');--ratio:${lesson.art[2]||1.5};aspect-ratio:var(--ratio);`:'', attr=`style="${image}background-position:${k%2?99.6:.4}% ${[.22,50,99.78][Math.floor(k/2)]}%" aria-label="${esc(label||themes[n])}"`
  return action?btn(action,`<span class="expand">${icon('expand')}</span>`,cls,attr):`<span class="${cls}" role="img" ${attr}></span>`
}
// Keep one playback element so mobile browsers can play a sequence after a single tap.
const player=new Audio()
player.preload='auto';player.setAttribute('playsinline','')
let ticket=0,playingAll=false
const audioPath=key=>'audio/'+key.slice(0,2)+'/'+key+'.mp3'
function clearSound(){$$('.audible').forEach(e=>{e.classList.remove('audible');e.removeAttribute('aria-busy')})}
function stop(){
  ticket++;clearSound();player.onended=player.onerror=null;player.pause()
  if(window.speechSynthesis)window.speechSynthesis.cancel()
  $$('.playing').forEach(e=>e.classList.remove('playing'));playingAll=false;playLabel()
}
function playLabel(){let b=$('[data-do="readall"]');if(b){b.innerHTML=playingAll?icon('stop',true)+'停止':icon('volume')+'聽單字';b.setAttribute('aria-pressed',String(playingAll))}}
function nativeSay(text,speed,done,run){
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){toast('這個環境未能播放，請確認離線音檔已隨程式安裝。');stop();return}
  const voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith('en'))
  if(!voice){toast('找不到可播放的音檔，請確認裝置或檔案。');stop();return}
  const u=new SpeechSynthesisUtterance(text);u.voice=voice
  u.lang='en-US';u.rate=.9*speed;u.onend=done;u.onerror=e=>{if(run===ticket&&!['canceled','interrupted'].includes(e.error)){toast('無法播放，請檢查裝置的媒體設定。');stop()}}
  window.speechSynthesis.speak(u)
}
// Keep the same card ID for progress. Definitions and example audio can vary by story.
function reading(i,at){
  const base=C[i],sense=base.senses?.[at]
  return sense?{...base,...sense,k:[base.k[0],base.k[1],sense.audio]}:base
}
function cardAt(){
  return view==='home'?state.at:view==='quiz'?quiz?.lesson:undefined
}
function otherReadings(i,c){
  const base=C[i]
  if(!base.senses)return ''
  const readings=[base,...Object.values(base.senses)].filter(x=>x.s!==c.s)
  return '<div class="variants"><div class="eyebrow">其他篇章的用法</div>'+readings.map(x=>
    btn('open:'+x.s,'L'+L[x.s].id+' · '+esc(L[x.s].h)+icon('next'),'mini cardlink')+
    '<p>'+pos[x.p]+' · '+esc(x.z)+'</p><small>'+esc(x.e)+'　'+esc(x.t)+'</small>').join('')+'</div>'
}
async function say(i,which=0,speed=1,run=null,after=()=>{}){
  if(run===null){stop();run=ticket}
  const c=reading(i,cardAt())
  if(run!==ticket)return
  const speechKey=(speed<1?'slow:':'speak:')+i+(which?':'+which:'')
  $$('[data-do="'+speechKey+'"]').forEach(b=>{b.classList.add('audible');b.setAttribute('aria-busy','true')})
  const done=()=>{if(run===ticket){clearSound();$$('.playing').forEach(e=>e.classList.remove('playing'));after()}}
  const alt=which>=3?c.forms?.[Math.floor((which-3)/2)]:null
  const file=alt?alt.k[(which-3)%2]:c.k[which]
  const label=alt?((which-3)%2?alt.e:alt.w):[c.w,c.focus||c.b,c.e][which]
  const src=file?audioPath(file):''
  let tried=false
  const fallback=()=>{if(tried||run!==ticket)return;tried=true;nativeSay(label,speed,done,run)}
  if(!src)return fallback()
  player.onended=done;player.onerror=fallback
  player.defaultPlaybackRate=speed;player.src=src;player.playbackRate=speed;player.preservesPitch=true;player.webkitPreservesPitch=true
  try{await player.play()}catch{fallback()}
}
function readall(){
  const was=playingAll;stop();if(was)return
  const run=ticket, ids=[...new Set(L[state.at].b.filter(x=>typeof x==='number'))]
  playingAll=true;playLabel()
  function next(){
    if(ticket!==run)return
    if(!ids.length){stop();return}
    const i=ids.shift()
    const elem=$('.article [data-id="'+i+'"]');if(elem){const {top,bottom}=elem.getBoundingClientRect();if(top<8||bottom>innerHeight-82)elem.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
    $$('[data-id="'+i+'"]').forEach(e=>e.classList.add('playing'))
    say(i,0,1,run,()=>setTimeout(next,390))
  }next()
}
function paragraphs(l){
  // Split after complete sentences, keeping multi-sentence dialogue and its punctuation together.
  let sentences=[],s='',quoted=0,end=false,adjacent=false
  function flush(){if(s)sentences.push(s);s='';end=adjacent=false}
  for(const x of l.b){
    if(typeof x==='number'){
      if(end&&!quoted)flush()
      if(adjacent)s+=' '
      const c=C[x],old=l.r.includes(x)
      s+=btn('card:'+x,esc(c.w),'token'+(old?' old':''),`lang="en" data-id="${x}" title="查看字卡"`)
      adjacent=true;end=false
    }else for(const a of x){
      if(end&&!quoted&&!/[」』，。！？、；）]/.test(a))flush()
      if(a==='「'||a==='『')quoted++
      if(a==='」'||a==='』')quoted=Math.max(0,quoted-1)
      else end=/[。！？]/.test(a)
      s+=esc(a);adjacent=false
    }
  }
  flush()
  const out=[],k=Math.max(1,Math.round(sentences.length/3.25))
  for(let i=0;i<k;i++)out.push(sentences.slice(Math.round(i*sentences.length/k),Math.round((i+1)*sentences.length/k)).join(''))
  // Browsers may break the line on either side of a button, so hold a word and its punctuation together.
  return ('<p>'+out.join('</p><p>')+'</p>').replace(/([「『（《]*)(<button.*?<\/button>)([」』）》，。！？、；：…]*)/g,(all,open,word,close)=>open||close?'<span class="keep">'+all+'</span>':all)
}
function reviewBar(){
  const n=Study.review(state).length
  return n?btn('start:due',icon('quiz')+`<b class="fill">今天有 ${n} 個字要複習</b>開始`+icon('next'),'reviewbar tint'):''
}
function reader(){
  const idx=state.at,l=L[idx], ids=l.n.concat(l.r),number=Number(l.id.split('.')[1]),done=has('done',idx),saved=has('saves',idx)
  const cover=`<section class="cover panel">
  ${art(l,'enlarge','放大《'+l.h+'》情境插圖')}
  <div class="caption"><div class="flex between"><span class="eyebrow">${l.x?'片語篇 · ':''}${themes[l.c]} · EP. ${String(number).padStart(3,'0')}</span></div>
  <h1>${esc(l.h)}</h1><div class="flex wrap">${meta(l.n.length+(l.x?' 新片語':' 新字'))+(l.r.length?meta(l.r.length+' 複習','rev'):'')+(done?meta('已讀','neutral'):'')}</div></div></section>`
  const deck=`<section class="panel deck"><div class="flex between"><h3>${l.x?'本篇片語':'本篇單字'}</h3>${btn('lessonquiz',icon('quiz')+'練一下','mini tint')}</div>
  <div class="words">${ids.map(i=>btn('card:'+i,esc(C[i].w),(l.r.includes(i)?'old ':'')+(has('seen',i)?'checked':''),'data-id="'+i+'" lang="en"')).join('')}</div></section>`
  root.innerHTML=`<div class="readwrap"><div id="review">${reviewBar()}</div><div class="reader"><aside class="aside">${cover}${deck}</aside>
  <div class="sheet"><div class="barline"><div class="flex">
  ${btn('levels','Level '+l.l+icon('down'),'tint levelpick')}
  ${btn('library',number+' / '+groups[l.l].length,'readcount','title="切換篇章"')}
  </div><div class="flex">${btn('readall',icon('volume')+'聽單字','quiet')+ib('bookmark','save',saved?'取消收藏這篇':'收藏這篇',saved?'faved':'quiet',saved)}</div></div>
  <div class="hint">${icon('tap')}點英文看意思、用法和發音${l.r.length?' · 紫色是複習字':''}</div>
  <article class="article">${paragraphs(l)}</article><div class="readfoot">
  ${btn('prev',icon('prev')+'上一篇','quiet',neighbour(idx,-1)<0?'disabled':'')}
  ${btn('done',icon('check')+(done?'已讀完':'標為已讀'),done?'tint':'outline')}
  ${btn('next',neighbour(idx,1)<0?(state.done.length+(done?0:1)===L.length?'完成全書':'讀完這篇')+icon('quiz'):`${done?'':'<span class="fold">讀完，</span>'}下一篇`+icon('next'),'pri')}
  </div></div></div></div>`
}
function showCard(i){
  stop();focusId=i
  state.recent=[i,...state.recent.filter(n=>n!==i)].slice(0,80)
  if(!has('seen',i))state.seen.push(i)
  Study.note(state,i,2)
  save()
  if(view==='words')results()
  $$('[data-id="'+i+'"]').forEach(el=>el.classList.add('active','checked'))
  drawCard(i)
  if(state.speak)say(i)
}
function editHint(i){
  const c=C[i]
  dialog('我的音近記法',`<div class="stack">
    <div class="flex between"><h3 class="cardword" lang="en">${esc(c.w)}</h3>${ib('speak:'+i,'volume','聽英文發音','tint')}</div>
    <p class="sub">原本的提示為「${esc(c.hint)}」。可以寫下你覺得更像的讀音，空白則恢復預設。</p>
    <input id="ownHint" type="text" aria-label="自訂音近記法" maxlength="48" value="${esc(state.hints[i]?.[0]||'')}" placeholder="例如 A婆" autocomplete="off">
    <div class="flex">${btn('restoreHint:'+i,'恢復預設','outline fill')+btn('saveHint:'+i,'儲存記法','pri fill')}</div>
    ${btn('returnCard:'+i,'回到字卡','quiet')}</div>`)
  $('#ownHint').focus()
  $('#ownHint').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)action('saveHint:'+i)})
}
// Build the index once. All snippets use the same story text as the reader.
const appearances=Array.from({length:cardIds.length},()=>[])
L.forEach((l,n)=>{for(const i of [...l.n,...l.r])appearances[i].push(n)})
function sentenceAround(l,id,shown=esc(C[id].w)){
  const seq=l.b,mid=seq.indexOf(id)
  let start='',end=''
  for(let i=mid-1;i>=0;i--){
    const part=seq[i]
    if(typeof part==='number'){start=' '+C[part].w+' '+start;continue}
    let at=part.search(/[。！？][^。！？]*$/)
    if(at<0){start=part+start;continue}
    start=part.slice(at+1).replace(/^[」』]+/,'')+start;break
  }
  for(let i=mid+1;i<seq.length;i++){
    const part=seq[i]
    if(typeof part==='number'){end+=' '+C[part].w+' ';continue}
    const last=part.match(/^[^。！？]*[。！？][」』]*/)
    if(last){end+=last[0];break}
    end+=part
  }
  // English words get a space on each side, but not next to punctuation.
  const tidy=s=>s.replace(/ *([「」『』《》（），。！？、；：…]) */g,'$1').replace(/ +/g,' ')
  return esc(tidy(start).trimStart())+'<mark lang="en">'+shown+'</mark>'+esc(tidy(end).trimEnd())
}
function storyLines(id){
  const indices=appearances[id]
  return '<details class="concordance"><summary>故事裡的用法'+(indices.length>1?' · '+indices.length+' 篇':'')+'</summary>'+indices.map((n,k)=>{
    const l=L[n],here=view==='home'&&n===state.at
    const heading='L'+l.id+'　'+esc(l.h)
    return '<div>'+btn(here?'dismiss':'open:'+n,'<span>'+(here?'本篇':k?'複習':'初見')+' · '+heading+'</span>'+icon('next'),'mini cardlink')+
      '<p>'+sentenceAround(l,id)+'</p></div>'
  }).join('')+'</details>'
}
function formIndex(i,q){
  const c=C[i]
  return q&&norm(c.b)!==q&&c.forms?c.forms.findIndex(f=>norm(f.w)===q):-1
}
function wordForms(i){
  const c=C[i]
  if(!c.forms)return ''
  return '<div class="variants"><div class="eyebrow">同組詞形與寫法</div><div class="flex wrap">'+c.forms.map((f,j)=>btn('form:'+i+':'+j,esc(f.w)+icon('next'),'tint mini','lang="en"')).join('')+'</div></div>'
}
function morePhrases(i){
  const root=C[i].x?C[i].of:i,list=(phrasesOf[root]||[]).filter(n=>n!==i)
  if(!list.length)return ''
  return '<div class="variants"><div class="eyebrow">'+esc(C[root].b)+' 的'+(C[i].x?'其他':'延伸')+'片語 · '+list.length+' 個</div><div class="flex wrap">'+list.map(n=>btn('card:'+n,esc(C[n].w)+icon('next'),'tint mini','lang="en"')).join('')+'</div></div>'
}
function showForm(i,j){
  const c=C[i],f=c.forms?.[j]
  if(!f)return
  stop();focusId=i;focusWhich=3+2*j
  state.recent=[i,...state.recent.filter(n=>n!==i)].slice(0,80)
  if(!has('seen',i))state.seen.push(i)
  Study.note(state,i,2)
  save()
  if(view==='words')results()
  dialog('<span class="eyebrow">Level '+c.l+' · 同組詞形</span>',
    '<div class="stack"><div><h3 class="cardword" lang="en">'+esc(f.w)+'</h3>'+
    '<div class="sound">/'+esc(f.ipa)+'/</div><div class="hints">'+meta('音近','neutral')+' <b>'+esc(f.hint)+'</b></div>'+
    '<small>諧音幫助記憶，發音請跟著英文聽。</small></div>'+
    '<div class="flex">'+btn('speak:'+i+':'+focusWhich,icon('volume')+'正常發音','pri fill')+btn('slow:'+i+':'+focusWhich,icon('slow')+'慢速聽','tint fill')+'</div>'+
    '<div class="definition">'+meta(pos[f.p]+' '+f.p+'.')+esc(f.z)+'</div>'+
    '<div class="example flex between"><div><div class="eyebrow">用法</div><p lang="en">'+esc(f.e)+'</p><div>'+esc(f.t)+'</div></div>'+
    ib('speak:'+i+':'+(focusWhich+1),'volume','播放用法','outline')+'</div>'+
    studyControl(i)+'<small>同一詞條　'+esc(c.o)+'　｜　PDF 第 '+c.page+' 頁<br>這個詞形和故事中的 '+esc(c.b)+' 合計為一條，收藏與複習進度共用。</small>'+
    btn('parent:'+i,icon('back')+'回到字卡 · '+esc(c.w),'backreader cardlink')+'</div>')
  if(state.speak)say(i,focusWhich)
}
function drawCard(i){
  focusWhich=0
  const c=reading(i,cardAt()),phrase=c.w.includes(' '),l=L[c.s],fav=has('stars',i),core=c.x?C[c.of]:c
  const form=c.x?core.forms?.findIndex(f=>f.w===c.b):-1
  const link=form>=0?'form:'+c.of+':'+form:'card:'+c.of
  const focus=c.focus||c.b
  const base=phrase?`<div class="example flex between"><div><div class="eyebrow">${c.focus?'片語中的用法':'核心單字'} · Level ${core.l}</div><p>${esc(focus)} <span class="sound">${c.bipa}</span></p><div class="sub">${pos[c.p]} · ${esc(c.bz)}　音近 ${esc(c.bh)}</div>${c.x?btn(link,(form>=0?'看同組詞形':c.focus?'查看原單字卡 · '+esc(c.b):'看核心單字卡')+icon('next'),'mini tint top'):''}</div>${ib('speak:'+i+':1','volume','聽核心單字','tint')}</div>`:''
  dialog(`<span class="eyebrow">Level ${c.l} · ${phrase?'片語與搭配':'單字卡'}</span>`,
  `<div class="stack">
  <div><div class="flex between"><h3 class="cardword" lang="en">${esc(c.w)}</h3>${ib('star:'+i,'star',fav?'移出收藏':'加入收藏',fav?'faved':'quiet',fav)}</div>
  <div class="sound">/${c.ipa}/</div>
  <div class="hints">${meta(state.hints[i]?.[0]?'我的音近':'音近','neutral')} <b>${esc(state.hints[i]?.[0]||c.hint)}</b> ${btn('editHint:'+i,'改記法','changeHint')}</div><small>諧音幫助記憶，發音請跟著英文聽。</small></div>
  <div class="flex">${btn('speak:'+i,icon('volume')+'正常發音','pri fill')+btn('slow:'+i,icon('slow')+'慢速聽','tint fill')}</div>
  <div class="definition">${meta(phrase?'文中意思':pos[c.p]+(c.p==='marker'?'':c.p==='int'?' interj.':' '+c.p+'.'))}${esc(c.z)}</div>
  ${base}
  <div class="example flex between"><div><div class="eyebrow">用法</div><p lang="en">${esc(c.e)}</p><div>${esc(c.t)}</div></div>${ib('speak:'+i+':2','volume','播放用法','outline')}</div>
  ${otherReadings(i,c)}${studyControl(i)}${wordForms(i)}${morePhrases(i)}${storyLines(i)}
  <small>${c.x?'延伸片語，原表核心字':'原表'}　${esc(c.x?core.o:c.o)} · ${esc(c.ps)}　｜　PDF 第 ${c.page} 頁${c.w==='underlying'?'<br>這裡修飾 reason，作形容詞，意思是「根本的」。':!c.x&&!c.ps.includes(c.p+'.')?'<br>上方字卡依本篇用法標示詞性，這裡保留原詞表的分類。':''}</small>
  ${view==='home'||view==='quiz'?btn('dismiss',icon('back')+'<span>'+(view==='home'?'回到故事 · '+esc(L[state.at].h):'回到測驗')+'</span>','cardlink backreader'):btn('open:'+c.s,'<span>首次出場 · '+esc(l.h)+'</span>'+icon('next'),'cardlink')}
  </div>`)
}
function head(title,sub='',right=''){return `<div class="headrow"><div><h1>${title}</h1><p class="sub">${sub}</p></div>${right}</div>`}
function levelBox(){
  const words=view==='words'
  return `<div class="levels${words?' wordlevels':''}">${levels.map(k=>{
    const list=words?wordsIn(k):groups[k], done=list.filter(i=>words?!!state.study[i]:has('done',i)).length
    return btn('level:'+k,`<b>L${words?'<em>evel </em>':'evel '}${k}</b><span>${done} / ${list.length} ${words?'字':'篇'}</span><div class="progress"><i style="width:${100*done/list.length}%"></i></div>`,(lv===k&&(view==='home'||!allLevels))?'selected':'')
  }).join('')}</div>`
}
function select(id,label,list,v){return `<select id="${id}" aria-label="${label}">${list.map(([value,t])=>`<option value="${value}" ${String(value)===String(v)?'selected':''}>${t}</option>`).join('')}</select>`}
function browse(){
  const w=view==='words'
  const sel=w?[['','全部詞條'],...Object.entries(studyLabels),['stars','已收藏'],['chunk','片語與搭配'],['recent','最近查詢']]:[['','全部篇章'],['todo','還沒讀'],['done','已讀完'],['saves','收藏故事'],['phrase','片語篇'],['art','專屬插圖']]
  root.innerHTML=head(w?'單字本':'故事庫',w?'字母、中文、片語都能查。':'阿栗和皮蛋的 '+L.length+' 篇短故事，含 '+L.filter(l=>l.x).length+' 篇片語篇',w?btn('quiz',icon('quiz')+'小測驗','pri'):btn('home',icon('home')+'繼續閱讀','pri'))+levelBox()+
  (w?'<div class="tracks" aria-label="依學習狀態篩選"></div>':'')+`<div class="filters flex wrap">
    <label class="search">${icon('search')}<input id="query" type="search" value="${esc(query)}" autocomplete="off" aria-label="搜尋" placeholder="${w?'查英文、中文或用法':'搜尋篇名、內容或單字'}"></label>
    ${select('scope','搜尋範圍',[...levels.map(n=>[n,'Level '+n]),[0,'全部級別']],allLevels?0:lv)}
    ${w?'':select('theme','情境',themes.map((t,n)=>[n,t||'全部情境']),theme)}
    ${select('filter','篩選',sel,filter)}
  </div>
  ${w?'<div class="alphabet">'+['全部',...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(a=>btn('alpha:'+(a==='全部'?'':a),a,(a==='全部'?'':a)===initial?'selected':'')).join('')+'</div>':''}
  <div id="results"></div>`
  $('#query').oninput=e=>{query=e.target.value;page=0;results()}
  $('#filter').onchange=e=>{filter=e.target.value;page=0;results()}
  $('#scope').onchange=e=>{allLevels=e.target.value==='0';if(!allLevels)lv=+e.target.value;$('.levels .selected')?.classList.remove('selected');if(!allLevels)$('[data-do="level:'+lv+'"]').classList.add('selected');page=0;results()}
  if(!w)$('#theme').onchange=e=>{theme=+e.target.value;page=0;results()}
  results()
}
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('’',"'")
const wordSearch=C&&Object.fromEntries(cardIds.map(i=>[i,norm([C[i].o,C[i].w,C[i].b,C[i].z,C[i].bz,C[i].focus||'',C[i].e,C[i].t,...Object.values(C[i].senses||{}).flatMap(x=>[x.z,x.e,x.t]),...(C[i].forms||[]).flatMap(x=>[x.w,x.z,x.e,x.t])].join(' '))]))
const storySearch=L.map((l,lIndex)=>norm([l.id,l.h,...l.b.map(x=>typeof x==='number'?C[x].w+' '+reading(x,lIndex).z:x)].join(' ')))
function empty(t){return `<div class="panel empty">${icon('search')}<h3 class="top">${t}</h3></div>`}
function tile(i){
  const l=L[i]
  return btn('open:'+i,art(l).replace('</span>',(has('done',i)?'<span class="doneflag">已讀</span>':'')+'</span>')+
  `<span class="meta">L${l.l} · ${l.id.split('.')[1]}　${l.x?'片語篇 · ':''}${themes[l.c]}</span><b>${esc(l.h)}</b><span class="meta">${l.n.length} ${l.x?'新片語':'新字'}${l.r.length?'　'+l.r.length+' 複習':''}${has('saves',i)?' · 已收藏':''}</span>`,'tile')
}
function wordrow(i){
  const c=C[i],fav=has('stars',i),j=formIndex(i,norm(query.trim())),f=c.forms?.[j]
  if(f)return `<div class="wordrow">${ib('speak:'+i+':'+(3+j*2),'volume','聽 '+f.w,'tint')}
    ${btn('form:'+i+':'+j,`<b>${esc(f.w)}</b><small>L${c.l} · ${pos[f.p]} · ${esc(f.z)}　同組 ${esc(c.b)}</small>${studyTags(i)}`,'text fill')}
    ${ib('star:'+i,'star',fav?'移出收藏':'加入收藏',fav?'faved':'quiet',fav)}</div>`
  if(c.x)return `<div class="wordrow">${ib('speak:'+i,'volume','聽 '+c.w,'tint')}
    ${btn('card:'+i,`<b>${esc(c.w)}</b><small>L${c.l} · 片語 · ${esc(c.z)}　核心字 ${esc(c.b)}</small>${studyTags(i)}`,'text fill')}
    ${ib('star:'+i,'star',fav?'移出收藏':'加入收藏',fav?'faved':'quiet',fav)}</div>`
  return `<div class="wordrow">${ib('speak:'+i+':1','volume','聽 '+c.b,'tint')}
  ${btn('card:'+i,`<b>${esc(c.o)}</b><small>L${c.l} · ${pos[c.p]} · ${esc(c.bz)}${Object.values(c.senses||{}).map(x=>'、'+esc(x.z)).join('')}${c.w!==c.b?'　'+esc(c.w):''}</small>${studyTags(i)}`,'text fill')}
  ${ib('star:'+i,'star',fav?'移出收藏':'加入收藏',fav?'faved':'quiet',fav)}</div>`
}
function results(){
  const w=view==='words', k=+$('#scope').value, q=norm(query.trim())
  const today=stamp()
  if(w){
    $('.tracks').innerHTML=studyFilters(k)
    $$('.wordlevels button').forEach((b,j)=>{
      const n=wordsIn(j+1),done=n.filter(id=>state.study[id]).length
      b.querySelector('span').textContent=done+' / '+n.length+' 字'
      b.querySelector('i').style.width=(100*done/n.length)+'%'
      b.setAttribute('aria-label','Level '+(j+1)+'，學過 '+done+' 字')
    })
  }
  const found=w?(filter==='recent'?state.recent:sorted).filter(i=>{
    const c=C[i];return (!k||c.l===k)&&(!initial||c.o[0].toUpperCase()===initial||q&&q[0].toUpperCase()===initial&&formIndex(i,q)>=0)&&(!q||wordSearch[i].includes(q))&&
    (!filter||filter==='recent'||filter==='chunk'&&c.w.includes(' ')||Study.fits(filter,i,state,today)||filter==='stars'&&has('stars',i))
  }):order.filter(i=>{
    const l=L[i];return (!k||l.l===k)&&(!theme||l.c===theme)&&(!q||storySearch[i].includes(q))&&
    (!filter||(filter==='todo'?!has('done',i):filter==='art'?!!l.art:filter==='phrase'?!!l.x:has(filter,i)))
  })
  if(w&&filter in studyLabels)found.sort((a,b)=>Study.last(state.study[b])-Study.last(state.study[a]))
  if(q&&w){
    const rank=i=>norm(C[i].b)===q?(C[i].x?norm(C[i].w).startsWith(q)?6.5:6:8):formIndex(i,q)>=0||norm(C[i].w)===q?7:norm(C[i].b).startsWith(q)?5:norm(C[i].w).startsWith(q)?3:C[i].z.includes(q)?2:0
    const scores=new Map(found.map(i=>[i,rank(i)]))
    found.sort((a,b)=>scores.get(b)-scores.get(a))
  }
  const total=found.length, batch=w?32:16, pages=Math.ceil(total/batch)
  page=Math.max(0,Math.min(page,pages-1))
  const list=found.slice(page*batch,(page+1)*batch)
  const header=`<div class="flex between"><span class="sub">${k?'Level '+k:'全部級別'} · ${total} ${w?'個詞條':'篇'}</span>${(q||filter||theme||initial)?btn('reset','清除篩選','mini quiet'):''}</div>`
  const cards=w?`<div class="panel wordlist top">${list.map(wordrow).join('')}</div>`:`<div class="catalog">${list.map(tile).join('')}</div>`
  $('#results').innerHTML=header+(total?cards:empty(w&&!initial&&!q&&filter==='master'?'打開字卡，按「我學會了」就能加入這裡。':w&&!initial&&!q&&filter==='learnt'?'先讀完一篇故事，或點開一個字。':w&&initial==='X'?'原詞表沒有 X 開頭的詞目。選「全部」可搜尋含 x 的單字。':w&&initial&&k&&!q&&!filter?'Level '+k+' 沒有 '+initial+' 開頭的詞目，可切換到全部級別。':'沒有符合的結果'))+(pages>1?`<div class="pager">${btn('page:'+(page-1),icon('prev')+'上一頁','outline',page===0?'disabled':'')}<span>${page+1} / ${pages}</span>${btn('page:'+(page+1),'下一頁'+icon('next'),'outline',page+1>=pages?'disabled':'')}</div>`:'')
}
function stat(){
  const counts=studySummary(), d=state.readDays.length,first=order.find(n=>!has('done',n))??-1
  dialog('學習進度',`<div class="scoregrid">${[[state.done.length,'篇已讀'],[counts.learnt,'個學過的字詞'],[d,'天閱讀']].map(([n,s])=>`<div><b>${n}</b><small>${s}</small></div>`).join('')}</div>
  <div class="studygo top">${btn('track:learnt','學過的字 '+counts.learnt+icon('next'),'tint fill')+btn('track:master','已學會 '+counts.master+icon('next'),'pri fill')}</div>
  <p class="sub top">讀過、查過或答題都會記錄。學會的字可在字卡上勾選。</p>
  <div class="line"></div><div class="stack">${levels.map(k=>{
    const num=groups[k].filter(i=>has('done',i)).length,known=a=>a.filter(id=>state.study[id]?.[5]>0).length,words=known(wordsIn(k)),chunks=phrasesIn(k)
    return `<div><div class="flex between"><b>Level ${k}</b><small>${num} / ${groups[k].length} 篇 · 學會 ${words} 字${chunks.length?'、'+known(chunks)+' 片語':''}</small></div><div class="progress" style="margin-top:7px"><i style="width:${num*100/groups[k].length}%"></i></div></div>`
  }).join('')}</div><p class="sub top">讀過 ${counts.readWord} 字 · 查過 ${counts.seen} 字 · 答對過 ${counts.passed} 字</p>
  ${first<0?'<div class="badge top">全書讀完，'+cardIds.length.toLocaleString('en')+' 個單字和片語都見過了！</div>':(rankOf[state.at]>rankOf[first]?btn('open:'+first,'補讀 L'+L[first].id+' · '+esc(L[first].h)+icon('next'),'tint top firstUnread'):'')}
  <div class="flex top">${btn('saved','收藏故事','outline fill')+btn('starred','收藏單字','pri fill')}</div>`)
}
function prefs(){
  queueMicrotask(()=>CapyDrive.refresh())
  dialog('閱讀設定',`<div class="stack"><div class="flex between"><b>字體大小</b><div class="flex">${ib('size:-1','minus','縮小字體','outline')}<span style="font-size:${state.size}px">${state.size}</span>${ib('size:1','plus','放大字體','outline')}</div></div>
  <div class="flex between"><b>打開字卡時自動發音</b>${btn('autosay',state.speak?'開啟':'關閉',state.speak?'tint':'outline')}</div>
  <div class="flex between"><b>深色模式</b>${btn('night',icon('moon')+(state.night?'開啟':'關閉'),state.night?'tint':'outline')}</div>
  ${location.hostname==='app.capy.invalid'&&window.chrome?.webview?btn('connect','連接手機與 iPad'+icon('next'),'tint'):''}
  ${btn('cloud',icon('cloud')+'Google 雲端硬碟<small id="cloudDot"></small>'+icon('next'),'tint cloudPref')}
  ${btn('sync','備份與移轉進度'+icon('next'),'outline')}
  <small>${persistent?'進度保存在這台裝置。更換裝置或移除 App 前請先備份。':'目前無法寫入本機，關閉前請先備份進度。'}</small>
  <details><summary>詞表來源與發音</summary><p>財團法人大學入學考試中心基金會《高中英文參考詞彙表》（111 學年度起適用），109 年 7 月。原表著作權屬基金會，僅供非營利學習使用。合併詞形依原表計為一條，故事選用一種，字卡的「同組詞形與寫法」收錄其餘形式，能查用法與聽發音。片語篇的延伸片語由此 App 另外編寫，不計入原表的 6,012 條。字卡保留原表詞形、詞性及 PDF 頁次。</p>
  <p>故事、記音與例句為此 App 編寫。記音採國語近似音或英文字母，只作提示。音標參考 CMUdict 美式讀音，依情境選音。錄音由 Kokoro 合成，裝置無法播放時，嘗試使用裝置的本機英文語音。</p>
  <p>不同詞性或語境會改變意思和發音。小測驗以故事中的用法為準。閱讀天數按完成篇章的本機日期計算。</p><details><summary>CMUdict 授權</summary><pre>${esc(typeof LICENSE==='string'?LICENSE:'CMU-LICENSE.txt')}</pre></details></details>
  </div>`)
}
function encodeProgress(s){
  let data=new TextEncoder().encode(JSON.stringify(s)),str=''
  for(let n=0;n<data.length;n+=8192)str+=String.fromCharCode(...data.subarray(n,n+8192))
  return 'CAPY1-'+btoa(str)
}
function decodeProgress(s){
  return validated(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s.slice(6)),c=>c.charCodeAt(0)))))
}
function sync(){
  importData=null
  dialog('進度備份',`<div class="stack"><p class="sub">按「複製進度碼」，用你選擇的方式傳到另一台裝置。再開啟同一頁，貼上代碼並預覽。學習紀錄會合併。已讀、收藏、學會標記、測驗和自訂記法採用較新的更新。進度碼含個人紀錄，請妥善保管。</p>
  <textarea id="backup" aria-label="進度碼" rows="4" spellcheck="false" autocorrect="off" autocapitalize="none" placeholder="貼上另一台裝置的進度碼"></textarea>
  <div class="flex">${btn('copy',icon('copy')+'複製進度碼','pri fill')+btn('preview','預覽匯入','outline fill')}</div><div id="status" role="status"></div></div>`)
}
let importData=null
document.addEventListener('input',e=>{if(e.target.id==='backup'){importData=null;$('#status').textContent=''}})
function preview(){
  try{
    let code=$('#backup').value.replace(/\s/g,'')
    if(!code.startsWith('CAPY1-')||code.length>6400000)throw Error()
    importData=decodeProgress(code)
    $('#status').innerHTML=`<p>已讀 ${importData.done.length} 篇、學過 ${Object.keys(importData.study).length} 個詞、已學會 ${Object.values(importData.study).filter(x=>x[5]>0).length} 個、收藏 ${importData.stars.length} 個詞，合併後會接著讀〈${esc(L[importData.at].h)}〉。</p>${btn('merge','確認合併','pri top')}`
  }catch{importData=null;$('#status').textContent='讀不到這組進度碼，請確認有完整複製。'}
}
const studyLabels={learnt:'學過的字',today:'今天學過',readWord:'故事讀過',seen:'查過的字',passed:'答對過',master:'已學會',learning:'還在學',weak:'需要加強'}
function studySummary(s=state){
  const rows=Object.values(s.study)
  return {learnt:rows.length,master:rows.filter(v=>v[5]>0).length,readWord:rows.filter(v=>v[1]).length,passed:rows.filter(v=>v[3]).length,seen:rows.filter(v=>v[2]).length}
}
function studyTags(i){
  const v=state.study[i]
  if(!v)return ''
  const weak=state.memory[i]?.[0]===0
  const text=[v[5]>0?'已學會':'',weak?'需要加強':v[3]?'答對過':'',v[2]?'查過':'',v[1]?'讀過':''].filter(Boolean).join(' · ')||'還在學'
  const dt=Study.localDate(Study.last(v))
  return '<span class="wordstate'+(weak?' again':v[5]>0?' known':'')+'">'+text+'　'+(dt===stamp()?'今天':dt)+'</span>'
}
function studyControl(i){
  const v=state.study[i], known=v?.[5]>0, dt=Study.localDate
  const lines=[['初次學習',v?.[0]],['最近讀過',v?.[1]],['最近查過',v?.[2]],['最近答對',v?.[3]],['最近答錯',v?.[4]],[known?'標為學會':'改回練習',Math.abs(v?.[5]||0)],['下次複習',state.memory[i]?.[1]]]
  const history=lines.filter(a=>a[1]).map(([name,t])=>'<div class="flex between"><span>'+name+'</span><b>'+(name==='下次複習'&&Study.ready(t)?'現在可複習':dt(t))+'</b></div>').join('')
  return '<div class="studybar"><div class="flex between"><div><b>'+(known?'已學會':'還在學')+'</b><small>'+(v?.[0]===1?'先前紀錄':v?.[0]?'初次學習 '+dt(v[0]):'')+'</small></div>'+
    btn('master:'+i,icon(known?'refresh':'check')+(known?'再練習':'我學會了'),known?'outline':'tint','aria-pressed="'+known+'"')+'</div>'+
    '<details><summary>學習紀錄</summary><div class="studylog">'+history+'</div><small>讀過、查過或答題都會留下紀錄。「我學會了」由你自己勾選。遇到忘記的字，按「再練習」即可取消。</small></details></div>'
}
function studyFilters(k){
  const n={learnt:0,today:0,master:0,learning:0},today=stamp()
  for(const i in state.study){
    if(k&&C[i].l!==k)continue
    n.learnt++
    if(state.study[i][5]>0)n.master++;else n.learning++
    if(Study.localDate(Study.last(state.study[i]))===today)n.today++
  }
  return Object.keys(n).map(key=>btn('track:'+key,'<b>'+n[key]+'</b><span>'+studyLabels[key]+'</span>',filter===key?'selected':'outline','aria-pressed="'+(filter===key)+'"')).join('')
}
function studyTargets(mode){
  if(view!=='words'||modal.open){
    nav('words');allLevels=true;filter=mode;browse()
  }else{
    filter=filter===mode?'':mode
    $('#filter').value=filter
    page=0;results()
  }
}
function toggleMaster(i){
  if(!C[i])return
  Study.note(state,i,5);save()
  const e=modal.querySelector('.studybar')
  if(e){
    const top=modal.scrollTop,expanded=e.querySelector('details').open
    e.outerHTML=studyControl(i)
    modal.querySelector('.studybar details').open=expanded
    modal.scrollTop=top
  }
  if(view==='words')results()
  toast(state.study[i][5]>0?'已加入「已學會」':'已放回「還在學」')
}
function merge(){
  if(!importData)return
  state=Study.combine(state,importData,true)
  importData=null;save();nav('home');if(persistent)toast('進度已合併')
}

const shuffle=list=>{let r=list.slice();for(let i=r.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r}
function practice(){
  const due=Study.review(state).length
  const l=L[state.at]
  root.innerHTML=`<section class="panel qpanel stack">${head('單字小測驗','選出文中的意思，或自己把英文拼出來。')}
  <div class="chip">${btn('kind:0','看字選義','selected fill')+btn('kind:1','聽音選義','outline fill')+btn('kind:2','聽音拼字','outline fill')}</div>
  ${[['lesson','目前這篇',l.h],['due','今天複習',due+' 個'],['learnt','學過的字',Object.keys(state.study).length+' 個'],['master','已學會',studySummary().master+' 個'],['star','星號收藏',state.stars.length+' 個'],['seen','查過的字',state.seen.length+' 個'],['done','已讀故事','讀過的新字'],['level','Level '+lv,'隨機 10 題'],['phrase','Level '+lv+' 片語','隨機 10 題']].map(([k,t,d])=>btn('start:'+k,`<span class="fill">${t}</span><small>${esc(d)}</small>`+icon('next'),'choice')).join('')}
  <small>讀過或查過的字，隔天起會排進「今天複習」，一天補到 ${Study.dayGoal} 個。答錯的字會留在「需要加強」並可立即重練。到期後答對，會依熟悉度隔 1、3、7、14、30、60 天再複習。提早多練不會把日期往後推。</small></section>`
}
// The kinds are 0 for reading a word, 1 for hearing it and 2 for spelling it.
let kind=0
const letters=t=>t.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'')
// Spelling leaves one gap in the story sentence. In a phrase only the core word is missing, in the form used there.
function missing(c){
  const core=letters(c.focus||c.b),words=c.w.split(' ')
  const near=w=>{
    const t=letters(w)
    let n=0
    while(n<t.length&&t[n]===core[n])n++
    return t===core?99:t.includes(core)?50:n
  }
  return words.length>1?words.reduce((a,b)=>near(b)>near(a)?b:a):c.w
}
function gapped(c){
  const word=letters(missing(c))
  return c.w.split(' ').map(w=>{
    if(letters(w)!==word)return esc(w)
    // The first letter stays, except in words too short for a clue.
    let clue=word.length>2
    return '<span class="gap">'+esc(w.replace(/[\p{L}\p{N}]/gu,ch=>clue?(clue=false,ch):'_'))+'</span>'
  }).join(' ')
}
function spelled(c,typed){
  const word=missing(c),same=letters(word)===letters(c.b)
  // Another spelling of the same word, such as disc for disk, is right as well.
  return [word,c.w,...(c.forms||[]).filter(f=>same&&f.ipa===c.bipa).map(f=>f.w)].some(w=>letters(w)===letters(typed))
}
function startQuiz(src){
  const l=L[state.at]
  let pool=({lesson:[...l.n,...l.r],learnt:cardIds.filter(i=>state.study[i]),master:cardIds.filter(i=>state.study[i]?.[5]>0),star:state.stars,due:Study.review(state),seen:state.seen,done:state.done.flatMap(i=>L[i].n),level:cardIds.filter(i=>C[i].l===lv&&!C[i].x),phrase:cardIds.filter(i=>C[i].l===lv&&C[i].x),wrong:quiz?.wrong})[src]||[]
  if(!pool.length){toast(src==='due'?'今天沒有要複習的字，先讀篇故事吧。':'這組還沒有單字，先到故事裡看看。');return}
  stop()
  const ids=shuffle(pool).slice(0,['lesson','wrong'].includes(src)?pool.length:10)
  const lesson=src==='lesson'?state.at:src==='wrong'?quiz?.lesson:undefined
  quiz={ids,src,idx:0,wrong:[],lock:false,kind,lesson};view='quiz';toolbar();question();scrollTo(0,0)
}
function question(){
  let q=quiz, i=q.ids[q.idx]
  const lookup=id=>reading(id,q.lesson)
  q.lock=false
  if(q.idx===q.ids.length){
    const left=Study.review(state).length
    root.innerHTML=`<section class="panel qpanel stack center">${art(L[C[q.ids[0]].s])}
    <div class="eyebrow">這一輪完成了</div><h1>${q.ids.length-q.wrong.length} / ${q.ids.length} 答對</h1>
    ${q.wrong.length?`<div class="words flex wrap">${q.wrong.map(id=>btn('card:'+id,C[id].w,'tint')).join('')}</div>${btn('start:wrong','再練答錯的字','pri')}`:'<p>全部答對，今天的默契滿分！</p>'}
    ${left?btn('start:due',`今天還有 ${left} 個字要複習`+icon('next'),q.wrong.length?'tint':'pri'):''}
    ${btn('home','回到故事','outline')+btn('quiz','選其他測驗','quiet')}</section>`
    return
  }
  // A random quiz takes wrong choices from the whole level, so answers cannot be guessed from the other questions.
  const c=lookup(i)
  const near=cardIds.filter(t=>C[t].l===c.l&&!C[t].x===!c.x)
  const bad=[...shuffle(['lesson','wrong'].includes(q.src)?q.ids:near.filter(t=>C[t].p===c.p)),...shuffle(near)]
  let options=[i]
  for(const id of bad){
    const d=lookup(id)
    if(!options.some(x=>{
      const t=lookup(x)
      return t.w.toLowerCase()===d.w.toLowerCase()||t.b===d.b||t.ipa===d.ipa||t.z.includes(d.z)||d.z.includes(t.z)||t.z.split(/[，、]/).some(z=>d.z.split(/[，、]/).includes(z))
    }))options.push(id)
    if(options.length===4)break
  }
  q.opts=kind===2?[]:shuffle(options)
  root.innerHTML=`<section class="panel qpanel stack"><div class="flex between"><b>第 ${q.idx+1} / ${q.ids.length} 題</b>${btn('quiz','結束練習','mini quiet')}</div>
  <div class="progress"><i style="width:${100*(q.idx+1)/q.ids.length}%"></i></div>
  <div class="center stack"><small>〈${esc(L[c.s].h)}〉中，${kind===2?'空格要填哪個英文？':(kind?'聽到的':'這個')+'英文是什麼意思？'}</small>
  ${kind===2?`<p class="cloze">${sentenceAround(L[c.s],i,gapped(c))}</p><div class="definition">${meta(c.w.includes(' ')?'片語':pos[c.p])}${esc(c.z)}</div>`:kind?'':`<h2 class="qitem" lang="en">${esc(c.w)}</h2>`}
  <div class="flex" style="justify-content:center">${btn('speak:'+i,icon('volume')+'聽發音','tint')+btn('slow:'+i,icon('slow')+'慢速','outline')}</div></div>
  ${kind===2?`<div class="flex"><input id="spell" type="text" lang="en" class="fill" aria-label="拼出空格裡的英文" placeholder="拼出英文" maxlength="48" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done">${btn('spell','確認','pri')}</div>${btn('forgot','想不起來','mini quiet')}`:
  `<div class="stack sm">${q.opts.map((x,j)=>btn('answer:'+x,`<span class="badge neutral">${'ABCD'[j]}</span>${esc(lookup(x).z)}`,'choice')).join('')}</div>`}<div id="feedback" aria-live="polite"></div></section>`
  if(kind)say(i)
  const e=$('#spell')
  if(e){
    // Cancelling the key press keeps the same Enter from also pressing the next button.
    e.addEventListener('keydown',k=>{if(k.key==='Enter'&&!k.isComposing&&k.keyCode!==229){k.preventDefault();spell()}})
    e.focus({preventScroll:true})
  }
}
function answer(x){
  const q=quiz;if(!q||q.lock||!q.opts.includes(x))return
  const i=q.ids[q.idx]
  for(const b of $$('.choice')){b.disabled=true;const id=+b.dataset.do.split(':')[1];if(id===i)b.classList.add('good');else if(id===x)b.classList.add('bad')}
  grade(x===i)
}
function spell(){
  const q=quiz,e=$('#spell');if(!q||q.lock||!e)return
  if(!letters(e.value)){toast('先拼出英文。忘記了就按「想不起來」。');e.focus();return}
  grade(spelled(reading(q.ids[q.idx],q.lesson),e.value))
}
function grade(correct){
  const q=quiz;if(!q||q.lock)return
  stop()
  q.lock=true;const i=q.ids[q.idx],c=reading(i,q.lesson),e=$('#spell')
  if(!correct)q.wrong.push(i)
  const past=state.memory[i],answered=Math.max(Date.now(),(past?.[2]||0)+1)
  // Extra practice before the due date keeps the current interval. Only a due review moves it on.
  const early=correct&&past?.[0]>0&&!Study.ready(past[1],answered)
  const streak=correct?early?past[0]:Math.min(6,(past?.[0]||0)+1):0
  Study.note(state,i,correct?3:4,answered)
  state.memory[i]=[streak,early?past[1]:answered+[0,1,3,7,14,30,60][streak]*86400000,answered];save()
  if(e){
    e.classList.add(correct?'good':'bad')
    for(const b of [e,$('[data-do=spell]'),$('[data-do=forgot]')])b.disabled=true
    $('.cloze mark').textContent=c.w
  }
  $('#feedback').innerHTML=`<div class="example stack sm"><b>${correct?'答對了':'再記一次'} · ${esc(c.w)}　${esc(c.z)}</b><div>${esc(c.e)}　${esc(c.t)}</div>
  <div class="flex">${btn('card:'+i,'查看字卡','outline')+btn('advance',q.idx+1===q.ids.length?'看結果':'下一題','pri fill')}</div></div>`
  if(e)$('[data-do=advance]').focus({preventScroll:true})
  $('#feedback').scrollIntoView({block:'nearest'})
}
function resetFilters(){allLevels=false;filter='';query='';theme=0;page=0;initial=''}
function nav(dest){
  dismiss();view=dest;quiz=null;resetFilters();kind=0
  if(dest==='home'||dest==='library')lv=L[state.at].l
  render();scrollTo(0,0)
}
function render(){
  paint();toolbar()
  if(view==='home')reader()
  if(view==='library'||view==='words')browse()
  if(view==='quiz')practice()
}
function openLesson(i){
  if(!valid(i,L.length))return
  if(state.at===i&&view==='home'&&modal.open){dismiss();return}
  state.at=i;state.positionAt=Math.max(Date.now(),state.positionAt+1);save();nav('home')
}
function complete(on=true){
  if(on&&!has('readDays',stamp()))state.readDays.push(stamp())
  if(on){Study.read(state,state.at);state.positionAt=Math.max(Date.now(),state.positionAt+1)}
  mark('done',state.at,on);toolbar()
}
function next(){
  complete()
  const to=neighbour(state.at,1)
  if(to>=0){openLesson(to);return}
  reader();stat()
}
function switchLevel(k){
  if(!groups[k]?.length)return
  if(modal.open){
    dismiss()
    const n=groups[k].find(n=>!has('done',n))
    openLesson(n??groups[k][0])
  }else if(view==='words'||view==='library'){
    lv=k;allLevels=false;page=0;browse()
  }else{lv=k;resetFilters();browse()}
}
function settingsChanged(){save();paint();if(view==='home')reader();prefs()}
async function action(code){
  let [act,arg,part]=code.split(':'),i=Number(arg)
  switch(act){
    case 'home':case 'words':case 'quiz':case 'library':nav(act);break
    case 'open':openLesson(i);break
    case 'dismiss':dismiss();break
    case 'enlarge':stop();dialog(esc(L[state.at].h),art(L[state.at],'dismiss','關閉圖片'),true);break
    case 'prev':openLesson(neighbour(state.at,-1));break
    case 'next':stop();next();break
    case 'done':stop();complete(!has('done',state.at));reader();toast(has('done',state.at)?'這篇已讀完':'已改為未讀');break
    case 'bookmark':stop();mark('saves',state.at);reader();toast(has('saves',state.at)?'已收藏故事':'已取消收藏');break
    case 'readall':readall();break
    case 'track':studyTargets(arg);break
    case 'master':toggleMaster(i);break
    case 'cloud':stop();drivePanel();break
    case 'card':showCard(i);break
    case 'form':showForm(i,Number(part));break
    case 'parent':stop();drawCard(i);break
    case 'slow':case 'speak':say(i,Number(part)||0,act==='slow'?.7:1);break
    case 'editHint':stop();editHint(i);break
    case 'restoreHint':case 'saveHint':{
      const h=act==='saveHint'?$('#ownHint').value.trim().slice(0,48):''
      state.hints[i]=[h,Date.now()];save();drawCard(i);toast(h?'已儲存你的記法':'已恢復預設記法');break
    }
    case 'returnCard':drawCard(i);break
    case 'star':stop();mark('stars',i);if(view==='words')results();if(modal.open)drawCard(i);break
    case 'level':switchLevel(i);break
    case 'levels':stop();dialog('選擇級別',`<div class="selectlevels">${levelBox()}</div><p class="sub top">選擇級別後，從該級第一篇未讀故事開始。也能在故事庫自由挑選。</p><div class="flex wrap top">${btn('library',icon('library')+'打開故事庫','outline')+btn('phrases',icon('list')+'只看片語篇','tint')}</div>`);break
    case 'alpha':initial=arg;page=0;$$('.alphabet button').forEach(b=>b.classList.toggle('selected',b.dataset.do===code));results();break
    case 'page':page=i;results();$('.filters').scrollIntoView({block:'start'});break
    case 'reset':resetFilters();browse();break
    case 'stats':stop();stat();break
    case 'starred':case 'saved':nav(act==='saved'?'library':'words');filter=act==='saved'?'saves':'stars';allLevels=true;browse();break
    case 'phrases':nav('library');filter='phrase';allLevels=true;browse();break
    case 'settings':stop();prefs();break
    case 'size':state.size=Math.max(16,Math.min(30,state.size+i));settingsChanged();break
    case 'night':state.night=!state.night;settingsChanged();break
    case 'autosay':state.speak=!state.speak;settingsChanged();break
    case 'connect':if(location.hostname==='app.capy.invalid')window.chrome?.webview?.postMessage('connect');break
    case 'sync':sync();break
    case 'copy':{
      const t=$('#backup');importData=null;$('#status').textContent='';t.value=encodeProgress(state);t.focus();t.select()
      try{await navigator.clipboard.writeText(t.value);toast('進度碼已複製')}
      catch{let ok=false;try{ok=document.execCommand('copy')}catch{}toast(ok?'進度碼已複製':'請長按已選取的文字，選擇複製。')}
      break}
    case 'preview':preview();break
    case 'merge':merge();break
    case 'lessonquiz':kind=0;startQuiz('lesson');break
    case 'kind':kind=i;$$('[data-do^="kind:"]').forEach(b=>{b.classList.toggle('selected',b.dataset.do===code);b.classList.toggle('outline',b.dataset.do!==code)});break
    case 'start':startQuiz(arg);break
    case 'answer':answer(i);break
    case 'spell':spell();break
    case 'forgot':grade(false);break
    case 'advance':if(quiz?.lock){stop();quiz.idx++;question();scrollTo(0,0)}break
  }
}
document.addEventListener('click',e=>{const target=e.target.closest('[data-do]');if(target&&!target.disabled)action(target.dataset.do)})
document.addEventListener('keydown',e=>{
  if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return
  if(modal.open){if(e.key===' '&&focusId>=0&&e.target.tagName!=='BUTTON'){e.preventDefault();say(focusId,focusWhich)}return}
  if(view==='home'){
    if(e.key==='ArrowRight'){e.preventDefault();openLesson(neighbour(state.at,1))}
    if(e.key==='ArrowLeft'){e.preventDefault();openLesson(neighbour(state.at,-1))}
    if(e.key==='Escape')stop()
  }
  if(quiz&&!quiz.lock&&quiz.idx<quiz.ids.length&&/^[1-4]$/.test(e.key))answer(quiz.opts[+e.key-1])
})
window.capyBack=()=>{if(modal.open)dismiss();else if(view!=='home')nav('home');else return false;return true}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){stop();return}
  // An app left open overnight has a new list in the morning.
  const e=$('#review');if(e)e.innerHTML=reviewBar()
})
if(location.protocol!=='file:'){
  const webLink=document.createElement('link');webLink.rel='manifest';webLink.href='./manifest.webmanifest';document.head.append(webLink)
}
if(['localhost','127.0.0.1'].includes(location.hostname)||location.protocol==='https:'&&!['app.capy.invalid','appassets.androidplatform.net'].includes(location.hostname)){
  if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
}
render()
if(!persistent)toast('沒有可用的本機儲存，請手動備份進度。')
else if(unreadable)toast('舊進度讀不出來，已另外保留一份。請從雲端進度檔或進度碼還原。')
