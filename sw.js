// Local-first browser edition. Each build has an independent cache, paths stay within its own scope.
'use strict'
const here=self.registration.scope, root=new URL(here), prefix='capy-'+root.pathname+':', version=prefix+'8b037f05b76df89e92'
const staticFiles=["CMU-LICENSE.txt", "book.js", "capy-192.png", "capy-512.png", "cloud.js", "game1.png", "game10.png", "game11.png", "game12.png", "game13.png", "game14.png", "game15.png", "game16.png", "game2.png", "game3.png", "game4.png", "game5.png", "game6.png", "game7.png", "game8.png", "game9.png", "icon.png", "icon.svg", "index.html", "life.png", "manifest.webmanifest", "maskable.png", "reader.js", "study.js", "style.css", "town.png"]
const uri=s=>new URL(s,here).href
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const bag=await caches.open(version)
 await bag.addAll(staticFiles.map(s=>new Request(uri(s),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const n of await caches.keys())if(n.startsWith(prefix)&&n!==version)await caches.delete(n)
 await self.clients.claim()
})()))
async function fromBook(req,s){
 const bag=await caches.open(version),url=uri(s)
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
 const s=u.pathname.slice(root.pathname.length)||'index.html'
 if(!staticFiles.includes(s)&&!/^audio\/[0-9a-f]{2}\/[0-9a-f]{16}\.mp3$/.test(s))return
 e.respondWith(fromBook(e.request,s))
})
