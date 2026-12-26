'use strict'
// Word history is separate from completion, favourites and scheduled practice.
// Times are Unix milliseconds. 1 means a legacy entry whose date is unknown.
// Rows hold [first, last read, last lookup, last correct, last incorrect, manual mark].
// A negative manual time records a reversal. A newer reversal survives merges.
const Study=(()=>{
  const SEEN=1, hot=['done','saves','stars']
  const missing=()=>({done:{},saves:{},stars:{}})
  const init=()=>({study:{},edits:missing(),positionAt:0})
  const ts=t=>Number.isSafeInteger(t)&&t>=0&&t<4102444800000?t:0
  const signed=t=>typeof t==='number'&&ts(Math.abs(t))?t:0
  const latest=(a,b)=>Math.abs(a)===Math.abs(b)?Math.min(a,b):Math.abs(a)>Math.abs(b)?a:b
  function note(s,id,type,now=Date.now()){
    const v=s.study[id]||(s.study[id]=[now,0,0,0,0,0])
    if(type===5)v[5]=(v[5]>0?-1:1)*Math.max(Math.abs(v[5])+1,now)
    else v[type]=Math.max(now,v[type])
    v[0]=Math.min(v[0],now)
  }
  function edit(s,k,i,on){
    if(hot.includes(k))s.edits[k][i]=(on?1:-1)*Math.max(Math.abs(s.edits[k][i]||0)+1,Date.now())
  }
  function read(s,j,t=Date.now()){for(const i of [...L[j].n,...L[j].r])note(s,i,1,t)}
  function hydrate(s,x){
    s.positionAt=ts(x.positionAt)
    for(const [id,entry] of Object.entries(x.study||{})){
      if(!/^(0|[1-9]\d{0,3})$/.test(id)||!C[id]||!Array.isArray(entry)||entry.length!==6||!ts(entry[0]))continue
      s.study[id]=entry.map((t,j)=>j===5?signed(t):ts(t))
    }
    for(const k of hot){
      const edits=x.edits?.[k]||{}
      for(const [id,v] of Object.entries(edits)){
        if(/^(0|[1-9]\d{0,3})$/.test(id)&&(k==='stars'?C[id]:L[id])&&signed(v))s.edits[k][id]=v
      }
      const values=new Set(s[k])
      for(const [id,t]of Object.entries(s.edits[k])){if(t>0)values.add(+id);else values.delete(+id)}
      s[k]=[...values]
    }
    // Migrate v1 without making an old word look like a new one.
    for(const j of s.done)for(const i of [...L[j].n,...L[j].r])if(!s.study[i]?.[1])note(s,i,1,SEEN)
    for(const i of s.seen)if(!s.study[i]?.[2])note(s,i,2,SEEN)
    for(const [i,m]of Object.entries(s.memory)){
      const type=m[0]?3:4
      if(!s.study[i]?.[type])note(s,i,type,ts(m[2])||SEEN)
    }
    return s
  }
  const last=v=>v?Math.max(v[1],v[2],v[3],v[4],Math.abs(v[5])):0
  function combine(a,b,explicit=false){
    // Keep the receiving device's display preferences, permissions and fallback voice.
    const out={...a,study:{...a.study},edits:missing()}
    for(const k of hot){
      const e=out.edits[k],items=new Set([...a[k],...b[k]])
      for(const id of new Set([...Object.keys(a.edits[k]),...Object.keys(b.edits[k])])){
        e[id]=latest(a.edits[k][id]||0,b.edits[k][id]||0)
        if(e[id]>0)items.add(+id);else items.delete(+id)
      }
      out[k]=[...items].sort((a,b)=>a-b)
    }
    out.seen=[...new Set([...a.seen,...b.seen])].sort((a,b)=>a-b)
    out.readDays=[...new Set([...a.readDays,...b.readDays])].sort()
    for(const [i,v]of Object.entries(b.study)){
      const u=a.study[i]
      out.study[i]=u?v.map((t,j)=>j===0?Math.min(u[0],t):j===5?latest(u[j],t):Math.max(u[j],t)):v.slice()
    }
    out.recent=[...new Set([...a.recent,...b.recent])].sort((i,j)=>(out.study[j]?.[2]||0)-(out.study[i]?.[2]||0)||i-j).slice(0,80)
    for(const [k,col]of [['memory',2],['hints',1]]){
      out[k]={...a[k]}
      for(const [i,v]of Object.entries(b[k])){
        const u=a[k][i]
        if(!u||(u[col]||0)<(v[col]||0)||u[col]===v[col]&&JSON.stringify(u)<JSON.stringify(v))out[k][i]=v.slice()
      }
    }
    const identicalClock=a.positionAt===b.positionAt
    if(explicit||a.positionAt<b.positionAt||identicalClock&&b.at>a.at)out.at=b.at
    out.positionAt=explicit?Math.max(Date.now(),a.positionAt+1,b.positionAt+1):Math.max(a.positionAt,b.positionAt)
    return out
  }
  const localDate=t=>{if(!t)return '';if(t===SEEN)return '先前紀錄';const d=new Date(t);return new Date(t-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
  function fits(which,i,s,today){
    const v=s.study[i]
    switch(which){
      case 'learnt':return !!v
      case 'today':return !!v&&localDate(last(v))===today
      case 'readWord':return !!v?.[1]
      case 'passed':return !!v?.[3]
      case 'master':return v?.[5]>0
      case 'learning':return !!v&&v[5]<=0
      case 'weak':return s.memory[i]?.[0]===0
      case 'seen':return !!v?.[2]
      default:return false
    }
  }
  // A word is ready from the morning of its due day, whatever hour it was last answered.
  const ready=(t,now=Date.now())=>t<new Date(now).setHours(24,0,0,0)
  // Today's list holds every word that is ready, then words met on an earlier day and never tested.
  // The second group only fills the day up to a goal, so a long reading streak cannot pile up. Looked-up words go first.
  const dayGoal=20
  function review(s,now=Date.now()){
    const today=new Date(now).setHours(0,0,0,0),rows=Object.entries(s.study)
    const due=Object.keys(s.memory).filter(i=>ready(s.memory[i][1],now))
    const tested=rows.filter(([,v])=>Math.max(v[3],v[4])>=today).length
    const met=v=>Math.max(v[1],v[2])
    const fresh=rows.filter(([i,v])=>!s.memory[i]&&v[5]<=0&&v[0]<today)
      .sort(([,a],[,b])=>!!b[2]-!!a[2]||met(b)-met(a)).map(([i])=>i)
    return [...due,...fresh.slice(0,Math.max(0,dayGoal-tested-due.length))].map(Number)
  }
  return {init,hydrate,note,read,edit,last,combine,localDate,fits,ready,review,dayGoal,ts}
})()


// The portable document carries no account secrets, device identifiers or local paths.
const StudyFile=(()=>{
  const name='水豚學習進度.json', header='{"format":"CapyStudy/2","book":"CEEC111",', limit=5*1024*1024
  const serverKeys=['at','positionAt','done','saves','stars','seen','recent','memory','hints','readDays','study','edits']
  function pack(s){
    const clean={}
    for(const k of serverKeys)clean[k]=s[k]
    const words=Object.keys(s.study).map(Number).sort((a,b)=>Study.last(s.study[b])-Study.last(s.study[a])||a-b)
    const label=i=>'L'+C[i].l+' · '+C[i].w+' · '+C[i].z
    const known=words.filter(i=>s.study[i][5]>0),rest=words.filter(i=>s.study[i][5]<=0)
    const summary={'本書':'水豚打工記','已讀篇數':s.done.length,'正在閱讀':L[s.at].id+' '+L[s.at].h,'學過的字數':words.length,'已學會字數':known.length}
    const json=header+'\n"摘要":'+JSON.stringify(summary)+',\n"已學會":'+JSON.stringify(known.map(label))+
      ',\n"還在學":'+JSON.stringify(rest.map(label))+',\n"progress":'+JSON.stringify(clean)+'\n}'
    if(new TextEncoder().encode(json).byteLength>limit)throw Error('limit')
    return json
  }
  function parse(text){
    if(typeof text!=='string'||text.length>limit||!text.startsWith(header))throw Error('file')
    const data=JSON.parse(text),s=data.progress
    if(data.format!=='CapyStudy/2'||data.book!=='CEEC111'||!s||serverKeys.some(k=>!(k in s)))throw Error('file')
    const out=validated(s)
    for(const k of serverKeys){
      if(typeof s[k]!=='object'){if(out[k]!==s[k])throw Error('file');continue}
      if(!s[k]||Array.isArray(s[k])!==Array.isArray(out[k]))throw Error('file')
      if(JSON.stringify(s[k])!==JSON.stringify(out[k]))throw Error('file')
    }
    return out
  }
  return {name,header,limit,pack,parse}
})()

