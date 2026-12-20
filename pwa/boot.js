(()=>{
  'use strict';
  const el=id=>document.getElementById(id);
  const menu=el('pwa-menu'), sw=navigator.serviceWorker, site=new URL('./',location.href).href;
  let reg,installEvent,started=false,updating=false,broken=false,first=true;
  const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  const inChat=/MicroMessenger|QQ\//i.test(navigator.userAgent);
  function guide(){
    const ua=navigator.userAgent;
    el('guide').textContent=standalone()?'已从桌面打开。':inChat?
      '请用右上角菜单在系统浏览器打开此链接，再添加到桌面。':
      /iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)?
      '用 Safari 打开，点分享 → 添加到主屏幕 → 添加。首次从桌面启动时请保持联网，确认离线可用。':
      /HarmonyOS|HuaweiBrowser/i.test(ua)?
      '用华为浏览器打开，点菜单 → 添加至桌面。部分版本提供网站快捷方式，离线支持以本页状态为准。':
      '打开浏览器菜单，选择「安装应用」或「添加到主屏幕」。如果看不到选项，请用系统浏览器或 Chrome 打开。';
    el('install').hidden=!installEvent||!!standalone();
  }
  window.openAtlasMenu=()=>{guide();menu.showModal();sw?.controller?.postMessage('status')};
  el('dismiss').onclick=()=>menu.close();
  menu.onclick=e=>{if(e.target===menu&&e.clientX!==0){
    const r=menu.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)menu.close();
  }};
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;guide()});
  addEventListener('appinstalled',()=>{installEvent=null;guide()});
  el('install').onclick=async()=>{
    if(!installEvent)return;
    try{await installEvent.prompt();await installEvent.userChoice}
    finally{installEvent=null;guide()}
  };
  el('share').onclick=async()=>{
    try{
      if(navigator.share)await navigator.share({title:document.title,url:site});
      else{await navigator.clipboard.writeText(site);el('share-info').textContent='链接已复制'}
    }catch(e){if(e.name!=='AbortError')el('share-info').textContent=site}
  };
  function status(saved,title,detail){
    document.documentElement.toggleAttribute('data-saved',saved);
    el('offline-state').textContent=title;
    el('offline-info').textContent=detail;
  }
  function ready(){
    el('repair').hidden=true;
    status(true,'已保存 · 可离线使用','全身模型、中文搜索和所有运动演示已保存到此浏览器。');
  }
  function showFailure(message){
    el('phase').textContent='下载未完成';
    el('notice').textContent=message;
    el('online').hidden=false;
    el('retry').hidden=false;
  }
  function load(src,module=false){
    return new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      if(module)s.type='module';
      s.src=src;s.onload=resolve;s.onerror=reject;document.head.appendChild(s);
    });
  }
  async function launch(){
    if(started)return;
    started=true;
    el('phase').textContent='正在打开图谱';
    const link=document.createElement('link');
    link.rel='stylesheet';link.href='@@STYLE@@';
    const style=new Promise((ok,fail)=>{link.onload=ok;link.onerror=fail});
    document.head.appendChild(link);
    try{
      await Promise.all([style,typeof DecompressionStream!=='function'?load('@@FALLBACK@@'):null]);
      await load('@@APP@@',true);
      el('launch').remove();
    }catch{
      showFailure('图谱资源无法打开，请检查网络后重新载入。');
      el('online').hidden=true;
    }
  }
  function online(){
    status(false,'当前仅在线使用','请用支持离线存储的系统浏览器打开，或联网后重新载入。');
    launch();
  }
  el('online').onclick=online;
  el('retry').onclick=()=>location.reload();
  el('repair').onclick=()=>{sw.controller?.postMessage('repair');el('repair').hidden=true};
  el('upgrade').onclick=()=>{
    if(!reg?.waiting){location.reload();return}
    updating=true;
    reg.waiting.postMessage('activate');
  };
  function updateReady(){
    el('upgrade').hidden=false;
    document.documentElement.dataset.update='';
  }
  function monitor(worker){
    if(!worker)return;
    function changed(){
      if(worker.state==='installed'&&!first)updateReady();
      if(worker.state==='redundant'&&!started&&!broken)showFailure('暂时无法保存，请检查网络或剩余空间再试。');
    }
    worker.addEventListener('statechange',changed);
    changed();
  }
  async function boot(){
    if(!sw||!window.isSecureContext||!window.caches)return online();
    first=!sw.controller;
    sw.addEventListener('controllerchange',()=>{
      if(updating||(!first&&started)){location.reload();return}
      if(sw.controller){first=false;sw.controller.postMessage('status');launch()}
    });
    sw.addEventListener('message',({data})=>{
      if(data?.app!=='atlas')return;
      if(data.kind==='progress'){
        const percent=Math.floor(100*data.done/data.total);
        if(!started){
          el('phase').textContent='保存离线图谱';
          el('bar').value=percent;el('percent').textContent=percent+'%';
          el('notice').textContent=(data.done/1e6).toFixed(1)+' / '+(data.total/1e6).toFixed(1)+' MB　请保持页面打开';
        }
      }else if(data.kind==='failed'){
        broken=true;
        if(!started)showFailure(data.reason==='QuotaExceededError'?'设备空间不足，请释放空间或选择在线打开。':'网络中断或文件校验失败，已下载的部分会保留。');
        else if(!document.documentElement.hasAttribute('data-saved'))el('repair').hidden=false;
      }else if(data.kind==='status'||data.kind==='repaired'){
        if(data.complete||data.kind==='repaired')ready();
        else{status(false,'离线文件不完整','请联网补全文件。');el('repair').hidden=false}
      }
    });
    if(sw.controller){sw.controller.postMessage('status');launch()}
    reg=await sw.register('./sw.js',{scope:'./',updateViaCache:'none'});
    // A desktop shortcut may resume an existing tab rather than navigating.
    let checked=Date.now();
    function checkUpdate(){
      if(document.hidden||!navigator.onLine||Date.now()-checked<60000||reg.installing||reg.waiting)return;
      checked=Date.now();
      reg.update().catch(()=>{});
    }
    document.addEventListener('visibilitychange',checkUpdate);
    window.addEventListener('online',checkUpdate);
    if(reg.waiting)updateReady();
    reg.addEventListener('updatefound',()=>monitor(reg.installing));
    monitor(reg.installing);
    if(!started&&reg.active&&!sw.controller){
      // A newly installed home-screen window can start outside an existing worker.
      await navigator.serviceWorker.ready;
      if(!sw.controller&&!sessionStorage.getItem('atlas-reload')){
        sessionStorage.setItem('atlas-reload','1');location.reload();
      }else if(!sw.controller)online();
    }
  }
  setTimeout(()=>{if(!started)el('online').hidden=false},12000);
  boot().catch(()=>{if(!started)online()});
})();
