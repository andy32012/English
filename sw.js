// Local-first browser edition. Paths stay within this edition's own scope.
// Each file is stored under a tag made from its content, so an update downloads only the files that changed.
// After changing any file of the site, run: python tools/update_sw.py
'use strict'
const here=self.registration.scope, root=new URL(here), prefix='capy-'+root.pathname+':', store=prefix+'files'
const files=new Map([
 ["CMU-LICENSE.txt","bd4ce8e44170"],
 ["book.js","e2e32b4aad77"],
 ["capy-192.png","210d738adba2"],
 ["capy-512.png","d3f71a6f7dd4"],
 ["cloud.js","cf06adc346a6"],
 ["game1.webp","d45eb5c7ff7d"],
 ["game10.webp","a7bfe70ab6fb"],
 ["game11.webp","fd7c2dfc3800"],
 ["game12.webp","972cc54fac90"],
 ["game13.webp","5d9e62652d9b"],
 ["game14.webp","4895d6a53c62"],
 ["game15.webp","d94ce4b3e24b"],
 ["game16.webp","88c924543c68"],
 ["game2.webp","c7883731c812"],
 ["game3.webp","dfb9bf7da983"],
 ["game4.webp","f4d40cf7706c"],
 ["game5.webp","99aeb4e4b978"],
 ["game6.webp","19ebf3876454"],
 ["game7.webp","1d182f3eac6c"],
 ["game8.webp","131a8d81fb5f"],
 ["game9.webp","45240dcec091"],
 ["icon.png","ea5d2c23825e"],
 ["icon.svg","569967613b6f"],
 ["index.html","64717c8ba107"],
 ["life.webp","853cd3049c26"],
 ["manifest.webmanifest","813da0e18105"],
 ["maskable.png","fcd8c3f71127"],
 ["reader.js","a655f9a5d6d9"],
 ["study.js","4f8a57030ff6"],
 ["style.css","57d21fc045df"],
 ["town.webp","b23682dcbeec"]
])
// An audio file gets a new name whenever its sound changes, so a stored one stays valid across updates.
const sound=/^audio\/[0-9a-f]{2}\/[0-9a-f]{16}\.mp3$/
const nameOf=url=>new URL(url).pathname.slice(root.pathname.length)
const keyOf=s=>new URL(s,here).href+(files.has(s)?'?'+files.get(s):'')
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const bag=await caches.open(store)
 await Promise.all([...files.keys()].map(async s=>{
   const url=keyOf(s)
   if(await bag.match(url))return
   // The app needs all of its code. A picture that fails here is fetched again when it is shown.
   try{
     const ans=await fetch(url)
     if(ans.status!==200)throw Error(s)
     await bag.put(url,ans)
   }catch(err){if(!s.endsWith('.webp'))throw err}
 }))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 // Earlier editions kept one complete cache per build.
 for(const n of await caches.keys())if(n.startsWith(prefix)&&n!==store)await caches.delete(n)
 const bag=await caches.open(store),current=new Set([...files.keys()].map(keyOf))
 for(const r of await bag.keys())if(!current.has(r.url)&&!sound.test(nameOf(r.url)))await bag.delete(r)
 await self.clients.claim()
})()))
async function fromBook(req,s){
 const bag=await caches.open(store),url=keyOf(s)
 let ans=await bag.match(url)
 if(!ans){
   ans=await fetch(url,{credentials:'same-origin'})
   if(ans.status===200)try{await bag.put(url,ans.clone())}catch{}
 }
 const test=/^bytes=(\d+)-(\d*)$/.exec(req.headers.get('Range')||'')
 if(!test||!ans.ok||!s.endsWith('.mp3'))return ans
 const data=await ans.arrayBuffer(),a=+test[1],size=data.byteLength,b=test[2]?Math.min(+test[2],size-1):size-1
 if(b<a||a>=size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
 return new Response(data.slice(a,b+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Length':String(b+1-a),'Content-Range':'bytes '+a+'-'+b+'/'+size,'Accept-Ranges':'bytes'}})
}
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(u.origin!==root.origin||!u.href.startsWith(here)||e.request.method!=='GET')return
 let s=nameOf(u.href)||'index.html'
 // A page opened before the artwork became WebP still asks for the .png names.
 const drawn=s.replace(/\.png$/,'.webp')
 if(!files.has(s)&&files.has(drawn))s=drawn
 if(!files.has(s)&&!sound.test(s))return
 e.respondWith(fromBook(e.request,s))
})
