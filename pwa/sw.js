// The build prepends VERSION and a same-origin file list with sizes and digests.
const PREFIX='atlas-zh:'+self.registration.scope+':';
const CACHE=PREFIX+VERSION;
const url=path=>new URL(path,self.registration.scope).href;
const shell=url('index.html');
const files=new Map(FILES.map(([path,size,hash])=>[url(path),{size,hash}]));
const total=FILES.reduce((s,f)=>s+f[1],0);

async function tell(data){
  const tabs=await clients.matchAll({type:'window',includeUncontrolled:true});
  for(const tab of tabs)if(tab.url.startsWith(self.registration.scope))
    tab.postMessage({app:'atlas',version:VERSION,...data});
}
async function download(key,{size,hash}){
  let error;
  for(let i=0;i<3;i++){
    try{
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),90000);
      try{
        const res=await fetch(key+'?rev='+hash.slice(0,12),{cache:'no-store',signal:controller.signal});
        if(!res.ok||res.redirected)throw Error('HTTP '+res.status);
        const bytes=await res.arrayBuffer();
        if(bytes.byteLength!==size)throw Error('资源长度不符');
        const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
        if(Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('')!==hash)
          throw Error('文件校验失败');
        return new Response(bytes,{headers:{'Content-Type':res.headers.get('content-type')||'application/octet-stream'}});
      }finally{clearTimeout(timer)}
    }catch(e){error=e;await new Promise(r=>setTimeout(r,650*(i+1)))}
  }
  throw error;
}
async function fill(){
  const cache=await caches.open(CACHE);
  const keys=new Set((await cache.keys()).map(k=>k.url));
  const queue=Array.from(files.entries());
  let done=0,stopped=false;
  async function next(){
    while(queue.length&&!stopped){
      const [key,info]=queue.shift();
      if(!keys.has(key)){
        // Only reuse immutable, content-addressed files from previous versions.
        const existing=key.includes(info.hash.slice(0,12))?await caches.match(key):null;
        await cache.put(key,existing||await download(key,info));
      }
      done+=info.size;
      await tell({kind:'progress',done,total});
    }
  }
  try{await Promise.all([next(),next(),next(),next()])}
  catch(error){
    stopped=true;
    await tell({kind:'failed',reason:error.name});
    throw error;
  }
}
self.addEventListener('install',event=>event.waitUntil(fill()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
  await clients.claim();
})()));
self.addEventListener('message',event=>{
  if(event.data==='activate')event.waitUntil(self.skipWaiting());
  if(event.data==='status')event.waitUntil((async()=>{
    const entries=await (await caches.open(CACHE)).keys();
    event.source.postMessage({app:'atlas',version:VERSION,kind:'status',complete:entries.length===files.size});
  })());
  if(event.data==='repair')event.waitUntil(fill().then(()=>tell({kind:'repaired'})));
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const target=new URL(event.request.url);
  target.search='';
  const key=target.href===self.registration.scope?shell:target.href;
  if(!files.has(key))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const hit=await cache.match(key);
    if(hit)return hit;
    const response=await download(key,files.get(key));
    await cache.put(key,response.clone());
    return response;
  })());
});
