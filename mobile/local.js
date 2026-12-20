// Classic scripts load relative to the application resource in both web engines.
// Only one chunk is retained at a time. No file-origin fetch or server required.
function atlasData(path,{signal}){
  const name=path.split('/').pop();
  if(!/^(atlas\.json|(?:body-\d+|muscles|paths|spine)\.bin)$/.test(name))
    return Promise.reject(Error('未知模型文件'));
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    const clear=()=>{
      signal.removeEventListener('abort',abort);
      script.remove();
      script.decodeAtlas=null;
    };
    const fail=error=>{clear();reject(error)};
    const abort=()=>fail(new DOMException('已取消','AbortError'));
    if(signal.aborted)return abort();
    signal.addEventListener('abort',abort,{once:true});
    script.decodeAtlas=data=>{
      try{
        const raw=atob(data), bytes=new Uint8Array(raw.length);
        for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
        resolve(new Response(bytes));
      }catch(err){reject(err)}
      clear();
    };
    script.onerror=()=>fail(Error('本地资源缺失 '+name));
    script.src='models/'+name+'.js';
    document.head.appendChild(script);
  });
}
