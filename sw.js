const VERSION="fa5a5a21ed03da28",FILES=[["ATTRIBUTION.md",10118,"3312e51ffe2cf6d0864fb4ba9a39d40d1d7efd7858a12fdfcf16279bc9865ebd"],["LICENSE.txt",1064,"db7a953239922e6e6460885afcbd47834fcb89f069b0b8c30f338cd76b322ded"],["THIRD_PARTY_NOTICES.txt",1003213,"b1a4e157aa9841ed4069e21baf8c32961225aa5c98a5d1599c2631cc8da37362"],["app-be54182c8867/atlas.js",1025679,"8b27da6391dd54ce8e8ca2cdc17d748a3a8529d08559c930bd7072a55389bf9f"],["app-be54182c8867/notes.js",4521,"164d550e81f01a374ee21ad792f3b0afec1a6b3aa04882ee6a7549f57a25f7e9"],["app-be54182c8867/study.js",30118,"a7733828670788c6b7f98c7e5fecd32c59969ec6d1e4bfa45f11f22e0b0a9068"],["app-be54182c8867/workout.js",18244,"e52214302d39fbdf108c7ba9b0bfada8411f30e165fcc6bb1a141d638a510df5"],["atlas-7d69445a15a8.css",213214,"7d69445a15a8129007c78e52c069dc85e5e1c702d0c889d0dfc703fbbbc09f26"],["fflate-LICENSE.txt",1069,"805f6cb28bb8b6d3a0badd83c93bccd9671fa01a3b4b92b7042b0743325ac243"],["fflate-c3b34f2e9f5e.js",32665,"c3b34f2e9f5e74d4d7d64e01cac7a0c01954c6c406414d42185c7b53d6875ddf"],["icon-180.png",8357,"ca6c83b07f2ec324ed2afb2b717394667e0bbfcde542399514b5f56195fc689f"],["icon-192.png",8900,"54941c61e4fa10ad77e91336fdc8f7364bbfe04948628e82ba1a1539b624f540"],["icon-512.png",18792,"070f308b08d4239db7305dc73366536d1f49781aab73346d3663b2a9836208f9"],["index.html",12400,"0e77880315aa9b830fe6863fba2f6b6316be1dd847f22bb9599a8712bebc140c"],["manifest.webmanifest",712,"59a972a797f5f75ac4a5fd3ebdbce55ac629ef3de13d5140f7c1a2166c61e9cc"],["models/atlas-cc4f4bf3af04.json",1621985,"cc4f4bf3af048626aec2cd76fc304a939141a6fd8b246d1da729fb32145e75c5"],["models/body-0-e2dbc39899d6.bin",2045502,"e2dbc39899d6f29f38754392918f936482fa60d4c9977ce6fd2826281d1c5f38"],["models/body-1-ca9ef603e739.bin",2271412,"ca9ef603e73954054a730f0f5737f53274b934f6822bb478c781231cce7eee47"],["models/body-10-7539607dde21.bin",2144776,"7539607dde218657e46d466600ef16f5012a5ceb03c097d242efbfbd39cb20cc"],["models/body-11-73243089412c.bin",2099779,"73243089412c98033d332d3970a6e0d3eb96b9752743f6b5b66546f23cc6b77c"],["models/body-12-faa0c0767ecd.bin",2105988,"faa0c0767ecdd58ecb001c7112203e8c5997d5454d3cddf0dfdb9c3025ee7218"],["models/body-13-499e476af148.bin",2071991,"499e476af1483c40b26b3011ad6f3423bccd46d903b410f6dcb27f44e0aba113"],["models/body-14-a566b3067fa2.bin",1193756,"a566b3067fa2348e79b24cd75b25d653e3386ac2be61ec3874f0e236a2ceb5a6"],["models/body-2-2e281264bf1a.bin",2397624,"2e281264bf1a486e19f38508eb862256cbb6c79df123bf99af80eed279e0d5ec"],["models/body-3-abb95038019e.bin",2052723,"abb95038019e2afa7bc24872ad69f2703cd7dd5ad5ff625c2821e4c5f1819190"],["models/body-4-707ca0ae7fe2.bin",2021651,"707ca0ae7fe2ebc660f88cb14ae855c61b2584885e84f66abf69b1e97b90f40c"],["models/body-5-c1e4a5cb54c0.bin",2023760,"c1e4a5cb54c055cd3fcfbbcf624d66bed084e932365c39aebf3d430054808412"],["models/body-6-44441e6b880f.bin",2151588,"44441e6b880f097847d1560cc4770207d1b04dcde1978c5dd814afb8ba85079e"],["models/body-7-386b0ba5f1fe.bin",2092957,"386b0ba5f1fefdf1a30045ada6609f282b01bda6e84b17cb7d7daeb5419bbdf2"],["models/body-8-2f97e53c9bfa.bin",2081925,"2f97e53c9bfabd9466d028b21415768c3ca521d47a23ae17b62def6a03aecda7"],["models/body-9-abe0f82cca1e.bin",2092337,"abe0f82cca1ed302743e8928c7513cd215e018453d7994f2a52e18f3980a9154"],["models/muscles-ad4865f18299.bin",1455103,"ad4865f1829970f57533039fe03024c11cbde5bfac47e37c8604fb9b3880b584"],["models/paths-18117c3c7e40.bin",1795202,"18117c3c7e40a7396db0baea6db8aa5eeecf5f7eb7176ade69869d3dd08bfbad"]];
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
