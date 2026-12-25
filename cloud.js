'use strict'
// The system file provider owns Google sign-in, transfer and revocation.
// Only the single user-picked document crosses the native boundary.
const CapyDrive=(()=>{
  const win=location.hostname==='app.capy.invalid'&&window.chrome?.webview
  const droid=location.protocol==='file:'&&location.pathname==='/android_asset/web/index.html'&&window.CapyStorage
  const pad=location.protocol==='file:'&&window.webkit?.messageHandlers?.CapyStorage
  const native=!!(win||droid||pad)
  const webHandle=!native&&window.isSecureContext&&'showOpenFilePicker'in window&&'indexedDB'in window
  const manual=!native&&!webHandle
  const accountFolder='https://drive.google.com/drive/my-drive'
  const doc=StudyFile.name, pending=new Map()
  const storage='capy.drive.info.v2'
  let seq=0,linked=false,busy=false,waiting=false,lastTime=0,problem='',op='',timer,entry=null,mode=''
  let changed=false,sessionStarted=false,checked=false,bootstrapped=false
  const label={cancel:'已取消，未變更連結。',read:'無法讀取進度檔。請確認已登入正確的帳戶，檔案仍在原處且已下載。',permission:'目前無法存取進度檔。請重新選取檔案。',write:'無法更新檔案。請確認檔案可以編輯，並檢查 Drive 的連線。',conflict:'其他裝置正在更新進度，請稍後再合併。',bad:'請選擇「水豚學習進度.json」。其他檔案不會被修改。',file:'內容不完整，或檔案來自較新的版本。請先更新這台裝置的 App。已保留兩邊原有的紀錄。',limit:'超過單檔保護上限。請先複製進度碼備份。',busy:'還有檔案操作正在進行，請稍後再試。',network:'檔案服務未回應，稍後可再試。',local:'本機沒有足夠的儲存空間。請先從設定備份進度碼。',folder:'無法開啟 Google Drive。請在雲端硬碟搜尋「水豚打工記」。'}
  const active=()=>modal.open&&!!$('#drivePage')
  const message=e=>label[e?.message]||(e instanceof SyntaxError?'進度檔損毀，已保留這台裝置的紀錄。':label.read)
  const preview=s=>{const c=studySummary(s);return '讀完 '+s.done.length+' 篇 · 學過 '+c.learnt+' 字 · 已學會 '+c.master+' 字'}
  function persist(){
    try{localStorage.setItem(storage,JSON.stringify({lastTime,changed}))}catch{}
  }
  function reply(raw){
    let r
    try{r=typeof raw==='string'?JSON.parse(raw):raw}catch{return}
    if(r?.channel!=='capy-drive'||!pending.has(r.id))return
    const {resolve,reject,timer}=pending.get(r.id)
    clearTimeout(timer);pending.delete(r.id)
    if(r.error)reject(Error(r.error));else resolve(r)
  }
  window.CapyCloudReply=reply
  if(win)win.addEventListener('message',e=>reply(e.data))
  function nativeCall(action,data){
    return new Promise((resolve,reject)=>{
      const id=++seq
      const timer=setTimeout(()=>{pending.delete(id);reject(Error('network'))},action==='pick'?420000:60000)
      pending.set(id,{resolve,reject,timer})
      try{
        const request=JSON.stringify({channel:'capy-drive',op:action,id,data})
        if(win)win.postMessage(request)
        else if(droid)droid.postMessage(request)
        else if(pad)pad.postMessage(request)
        else throw Error('permission')
      }catch(e){pending.delete(id);clearTimeout(timer);reject(Error('permission'))}
    })
  }
  function keepHandle(fn){
    return new Promise((resolve,reject)=>{
      const open=indexedDB.open('capy-study-file',1)
      open.onupgradeneeded=()=>open.result.createObjectStore('local')
      open.onerror=()=>reject(Error('permission'))
      open.onsuccess=()=>{
        const db=open.result,t=db.transaction('local','readwrite')
        const request=fn(t.objectStore('local'))
        t.oncomplete=()=>{db.close();resolve(request.result)}
        t.onabort=()=>{db.close();reject(Error('permission'))}
      }
    })
  }
  let file=null,selection=null,base=null
  async function readFile(f){
    if(f.size>StudyFile.limit)throw Error('limit')
    if(!f.size)throw Error('file')
    const text=await f.text()
    StudyFile.parse(text)
    return text
  }
  async function call(action,data){
    if(native)return nativeCall(action,data)
    if(!webHandle)return {linked:false}
    if(action==='status'){
      file=await keepHandle(s=>s.get('selected'))
      return {linked:!!file}
    }
    if(action==='pick'){
      try{[selection]=await window.showOpenFilePicker({multiple:false,types:[{description:doc,accept:{'application/json':['.json']}}]})}
      catch(e){throw Error(e.name==='AbortError'?'cancel':'permission')}
      if(selection.name!==doc)throw Error('bad')
      return {data:await readFile(await selection.getFile())}
    }
    if(action==='confirm'){
      if(!selection||await selection.requestPermission({mode:'readwrite'})!=='granted')throw Error('permission')
      await keepHandle(s=>s.put(selection,'selected'))
      file=selection;selection=null;return {linked:true}
    }
    if(action==='cancel'){selection=null;return {}}
    if(action==='unlink'){await keepHandle(s=>s.delete('selected'));file=selection=base=null;return {linked:false}}
    if(!file||file.name!==doc)throw Error('permission')
    if(await file.queryPermission({mode:'readwrite'})!=='granted'&&(!navigator.userActivation?.isActive||await file.requestPermission({mode:'readwrite'})!=='granted'))throw Error('permission')
    if(action==='read'){base=await readFile(await file.getFile());return {data:base}}
    if(action==='put'){
      StudyFile.parse(data)
      if(base===null||await readFile(await file.getFile())!==base)throw Error('conflict')
      let w
      try{w=await file.createWritable();await w.write(data);await w.close()}catch{try{await w?.abort()}catch{}throw Error('write')}
      if(await readFile(await file.getFile())!==data)throw Error('write')
      base=data
      return {}
    }
    throw Error('permission')
  }
  function refresh(){
    const dot=$('#cloudDot')
    if(dot){
      dot.textContent=problem?'請檢查':linked?(busy?'比對中':changed?'待合併':lastTime?'已連結':'準備中'):(manual?'手動備份':'選擇進度檔')
      dot.classList.toggle('again',!!problem)
    }
    if(!active())return
    const el=$('#driveStatus')
    el.classList.toggle('again',!!problem)
    el.textContent=busy?op:problem||(!linked?'尚未連結進度檔':changed?'已連結 · 本機有待合併的紀錄':lastTime?'已比對進度檔 · '+new Date(lastTime).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}):'已連結 · 等待比對進度')
    $$('#drivePage button').forEach(b=>b.disabled=busy)
    $('#driveLocal').textContent=preview(state)
  }
  function controls(){
    if(mode==='pick'||mode==='manual'){
      const upload=mode==='pick'
      return '<section class="mergereview"><b>'+(upload?'連結前確認':'匯入前確認')+'</b><p>檔案裡有 '+preview(entry)+'</p><p>合併後 '+preview(Study.combine(state,entry))+'</p><small>'+(upload?'按下連結後，App 會在學習及重新開啟時合併這一份檔案。':'只合併到這台裝置。')+'已讀、收藏、學會與測驗狀態依最新操作決定。</small><div class="flex top">'+btn('drive:cancel','取消','outline')+btn('drive:confirm',upload?'連結並合併':'確認匯入','pri fill')+'</div></section>'
    }
    if(mode==='off')return '<section class="mergereview"><b>要停止同步嗎？</b><p>裝置紀錄和雲端檔案都會保留。未合併的變更會留在這台裝置。</p><div class="flex top">'+btn('drive:cancel','返回','outline fill')+btn('drive:unlink','停止連結','pri fill')+'</div></section>'
    return (linked?btn('drive:sync',icon('refresh')+'立即合併進度','pri')+btn('drive:off','中斷連結','outline'):
        manual?'':btn('drive:pick',icon('cloud')+'選擇進度檔','pri'))+
      btn('drive:folder','開啟我的 Google 雲端硬碟'+icon('next'),'outline')
  }
  function show(reset=false){
    if(reset){mode='';entry=null}
    const tip=win?'先登入 Google 雲端硬碟電腦版，再從檔案總管的 Google Drive 選檔。':droid?'在系統選檔畫面展開左上方選單，選 Google 雲端硬碟及你的帳戶。':pad?'先在「檔案」的瀏覽位置啟用 Google 雲端硬碟，再從 Drive 選檔。':manual?'此瀏覽器使用手動備份。請先下載進度檔，再匯入。':'請選 Google Drive 已同步的檔案，並允許讀寫。'
    const instructions=manual?'選「匯入進度檔」合併兩邊紀錄。讀完後把新備份放回自己的雲端資料夾。':'選「我的雲端硬碟 → 水豚打工記 → 水豚學習進度.json」。若選下載副本，更新只留在副本。'
    const extra=!native&&!mode&&!linked?'<div class="studygo">'+btn('drive:manual','匯入進度檔','pri')+btn('drive:export','下載進度檔','outline')+'</div><input hidden type="file" id="driveImport" accept=".json,application/json">':''
    dialog('Google 雲端硬碟','<div id="drivePage" class="stack"><div class="cloudinfo"><div class="eyebrow">這台裝置</div><b id="driveLocal"></b><small id="driveStatus" role="status"></small></div>'+
     (mode?'':'<p class="sub">'+(linked?'已連結「水豚學習進度.json」。每次開啟和學習後會自動合併。若需要改選檔案，請先中斷連結。':tip+instructions)+'</p>')+controls()+extra+
     '<small>進度檔含單字清單、閱讀位置、收藏、測驗與自訂記法。Google 登入和傳輸由系統處理。換裝置前，等 Drive 完成上傳，再在另一台合併。請避免兩台同時編輯。</small>'+
     (mode?'':btn('sync','用進度碼備份或移轉','quiet'))+'</div>')
    refresh()
    const input=$('#driveImport')
    if(input)input.onchange=()=>work('匯入中',async()=>{if(input.files.length){entry=StudyFile.parse(await readFile(input.files[0]));mode='manual';show()}})
  }
  function updateScreens(shift){
    if(shift)lv=L[state.at].l
    toolbar()
    if(view==='home'&&!playingAll)reader()
    // Rebuilding the search box would interrupt typing and Chinese input.
    if(view==='words'||view==='library'){if(document.activeElement?.id==='query')results();else browse()}
    if(view==='quiz'&&!quiz)practice()
    if(shift&&view==='home')scrollTo(0,0)
  }
  async function work(title,fn){
    if(busy)return
    busy=true;op=title;problem='';refresh()
    try{await fn()}catch(e){problem=message(e);if(!linked&&mode==='pick'&&e.message!=='permission'){entry=null;mode='';if(active())show()}}
    finally{busy=false;refresh();if(waiting&&linked&&!mode){waiting=false;schedule()}}
  }
  function schedule(ms=3000){
    if(!linked||mode)return
    if(busy){waiting=true;return}
    clearTimeout(timer)
    timer=setTimeout(()=>syncNow(false),ms)
  }
  function change(){
    changed=true;persist()
    if(linked)schedule()
  }
  function syncNow(explicit=false,cold=false){
    if(!linked||busy||mode)return
    clearTimeout(timer)
    return work('正在比對進度檔…',async()=>{
      for(let n=0;n<3;n++){
        const r=await call('read')
        const remote=StudyFile.parse(r.data)
        const mixed=Study.combine(state,remote)
        const nextText=StudyFile.pack(mixed)
        const move=explicit||cold&&!sessionStarted&&view==='home'&&!modal.open
        const shift=move&&mixed.at!==state.at
        const value=move?mixed:{...mixed,at:state.at,positionAt:state.positionAt}
        if(JSON.stringify(state)!==JSON.stringify(value)){
          state=value;save(false);updateScreens(shift)
        }
        if(!persistent)throw Error('local')
        if(r.data!==nextText){
          try{await call('put',nextText)}
          catch(e){if(e.message==='conflict'&&n<2)continue;throw e}
        }
        changed=waiting;lastTime=Date.now();persist()
        if(explicit)toast(shift?'進度已合併，接著讀〈'+L[state.at].h+'〉':'進度檔已合併')
        return
      }
    })
  }
  async function button(action){
    if(busy)return
    if(action==='folder'){
      if(native)return work('正在開啟資料夾…',()=>call('folder'))
      window.open(accountFolder,'_blank','noopener,noreferrer');return
    }
    if(action==='manual'){$('#driveImport').click();return}
    if(action==='export'){
      const a=document.createElement('a')
      const link=URL.createObjectURL(new Blob([StudyFile.pack(state)],{type:'application/json'}))
      a.href=link;a.download=doc;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(link),60000)
      return
    }
    if(action==='sync')return syncNow(true)
    if(action==='off'){mode='off';show();return}
    if(action==='unlink'){
      clearTimeout(timer)
      return work('中斷連結中…',async()=>{
        await call('unlink');lastTime=0;linked=changed=waiting=false;persist();show(true)
      })
    }
    if(action==='pick'){
      clearTimeout(timer)
      return work('請在系統畫面選擇進度檔…',async()=>{
        const r=await call('pick')
        const v=StudyFile.parse(r.data)
        if(!active()){await call('cancel');return}
        entry=v;mode='pick';show()
      })
    }
    if(action==='cancel'){
      if(mode==='pick')await work('取消中…',()=>call('cancel'))
      show(true);if(linked)schedule();return
    }
    if(action==='confirm'&&entry){
      if(mode==='manual'){
        state=Study.combine(state,entry);save();updateScreens(true)
        show(true);if(persistent)toast('已合併到這台裝置');return
      }
      if(mode==='pick'){
        await work('正在連結進度檔…',async()=>{
          const r=await call('confirm')
          if(!r.linked)throw Error('permission')
          linked=true;lastTime=0;mode='';entry=null;persist()
          if(active())show()
        })
        if(linked&&!problem)return syncNow(true)
      }
    }
  }
  async function setup(){
    try{
      const p=JSON.parse(localStorage.getItem(storage)||'{}')
      lastTime=Study.ts(p.lastTime);changed=p.changed===true
    }catch{}
    capySaveHook=change
    if(!manual)try{linked=!!(await call('status')).linked}catch(e){problem=message(e)}
    checked=true
    if(active())show();else refresh()
    if(linked)await syncNow(false,true)
    bootstrapped=true
  }
  document.addEventListener('click',e=>{
    sessionStarted=true
    const b=e.target.closest('[data-do^="drive:"]')
    if(b&&!b.disabled)button(b.dataset.do.split(':')[1]).catch(e=>{problem=message(e);refresh()})
  })
  document.addEventListener('keydown',()=>{sessionStarted=true},{once:true})
  modal.addEventListener('close',()=>{
    if(modal.open)return
    if(mode==='pick'&&!busy)call('cancel').catch(()=>{})
    mode='';entry=null
  })
  document.addEventListener('visibilitychange',()=>{
    if(!bootstrapped||!linked||mode||busy)return
    if(document.hidden&&changed)syncNow(false)
    if(!document.hidden)schedule(500)
  })
  setup()
  return {open:()=>{if(checked)show(true);else{show();$('#driveStatus').textContent='正在檢查連結…'}},linked:()=>linked,sync:syncNow,refresh}
})()
function drivePanel(){CapyDrive.open()}

