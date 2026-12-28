// A note belongs to a mesh in the selected anatomy profile, never to a screen pixel.
const colors=['#ffcb47','#ff7099','#50e6dc','#aa9aff'];
const colorNames=['金黄','玫红','青绿','紫色'];
const pointOK=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
const validEnd=p=>p&&typeof p.id==='string'&&pointOK(p.xyz);
const escapeText=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(n*10)/10;
const shape=(name,body)=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+body+'"/></svg>'+name;
const pin=shape('点位','M19 10c0 6-7 11-7 11S5 16 5 10a7 7 0 1 1 14 0M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0');
const arrow=shape('箭头','M4 20 20 4M9 4h11v11');

export function mountMarks({atlas,meshes,camera,controls,canvas,Vector,Raycaster,label,study,ready,getState,canPick,restoreAtlas,redraw}){
  const key='human-atlas:marks:v1:'+atlas.sex;
  const byId=new Map(atlas.parts.map((p,i)=>[p.id,i]));
  const title=id=>{
    const part=atlas.parts[byId.get(id)];
    return part?.zh||label(part?.name||'').split(' · ')[0]||id;
  };
  const ray=new Raycaster(),coords=new Vector();
  const overlay=document.createElementNS('http://www.w3.org/2000/svg','svg');
  overlay.setAttribute('class','mark-surface');
  overlay.setAttribute('aria-hidden','true');
  const panel=document.createElement('aside');
  panel.className='mark-panel';panel.hidden=true;
  panel.setAttribute('aria-label','三维标注');
  document.body.append(overlay,panel);
  let notes=[],history=[],ink=0,tool='point',current=null,active=false,shown=true,listing=false;
  let pending=null,drag=null,targets=null,settle=0,disposed=false,saveError=false,notice='';
  let restoreFrame=0;
  const blocked=new Set();
  const valid=n=>n&&Number.isSafeInteger(n.number)&&validEnd(n.a)&&(!n.b||validEnd(n.b))&&
    pointOK(n.direction)&&pointOK(n.view?.position)&&pointOK(n.view?.target)&&
    [-1,0,1].includes(n.view.mode)&&typeof n.text==='string'&&Number.isInteger(n.ink)&&colors[n.ink]&&
    (n.view.mode!==-1||['selected','visible','hidden','faded','steps'].every(k=>Array.isArray(n.view.atlas?.[k])));
  try{
    const data=JSON.parse(localStorage.getItem(key)||'[]');
    if(!Array.isArray(data))throw Error('Invalid marks');
    notes=data.filter(valid);
  }catch{saveError=true}
  function save(){
    try{localStorage.setItem(key,JSON.stringify(notes));saveError=false}
    catch{saveError=true}
  }
  function checkpoint(){
    history.push(notes);
    if(history.length>30)history.shift();
  }
  function persist(){
    save();paint();project();
  }
  function snapshot(){
    const v={position:camera.position.toArray(),target:controls.target.toArray()};
    if(study.mode>=0)return {...v,...study.markView()};
    const {visible,hidden,faded,steps,layerPreset,selected,isolate,explode,view}=getState();
    return {...v,mode:-1,atlas:{visible,hidden,faded,steps,layerPreset,selected,isolate,explode,view}};
  }
  function locate(n){
    if(!byId.has(n.a.id)){notice='当前模型未收录该结构';paint();return}
    const v=n.view;
    study.recall(v);
    if(v.mode<0){
      const clean=ids=>ids.filter(id=>byId.has(id));
      const a=v.atlas;
      restoreAtlas(s=>({...s,visible:a.visible,hidden:clean(a.hidden),faded:clean(a.faded),steps:a.steps,
        selected:clean(a.selected),layerPreset:a.layerPreset,view:a.view,isolate:a.isolate,explode:a.explode,
        spread:false,multi:false,rotate:false,peel:false,zoomed:false}));
    }
    active=shown=true;listing=false;current=n;ink=n.ink;tool='point';notice='';pending=null;
    paint();
    // Let React and the regular region fitter finish before restoring the orbit.
    cancelAnimationFrame(restoreFrame);
    restoreFrame=requestAnimationFrame(()=>{restoreFrame=requestAnimationFrame(()=>{
      if(disposed||current!==n)return;
      camera.position.fromArray(v.position);controls.target.fromArray(v.target);
      controls.update();camera.updateMatrixWorld();
      redraw();project();
    })});
  }
  function objects(){
    if(targets)return targets;
    targets=new Map();
    if(study.mode<0){
      const eligible=canPick(),faded=new Set(getState().faded);
      atlas.parts.forEach((p,i)=>{
        if(meshes[i]&&eligible(p)&&!faded.has(p.id))targets.set(p.id,meshes[i]);
      });
    }else if(study.mode<2){
      for(const m of study.markMeshes())if(!targets.has(m.part.id))targets.set(m.part.id,m);
    }
    return targets;
  }
  function cast(x,y,far=Infinity){
    const rect=canvas.getBoundingClientRect();
    coords.set(2*(x-rect.left)/rect.width-1,1-2*(y-rect.top)/rect.height,0);
    ray.setFromCamera(coords,camera);ray.far=far;
    const hits=[];
    let best=null;
    for(const [id,obj] of objects()){
      hits.length=0;
      obj.raycast(ray,hits);
      for(const hit of hits){
        if(hit.distance>=ray.far)continue;
        if(far!==Infinity)return true;
        best={id,xyz:obj.worldToLocal(hit.point).toArray()};
        ray.far=hit.distance;
      }
    }
    return best;
  }
  function anchor(x,y){
    let hit=cast(x,y);
    // Small tolerance for real, narrow nerve branches. Never anchor in empty space.
    if(!hit&&study.mode===0){
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[3,0],[-3,0],[0,3],[0,-3],[3,3],[-3,-3],[-3,3],[3,-3],[0,5],[0,-5],[5,0],[-5,0]]){
        hit=cast(x+dx,y+dy);
        if(hit)break;
      }
    }
    return hit;
  }
  function world(p){
    const obj=objects().get(p.id);
    return obj?obj.localToWorld(new Vector().fromArray(p.xyz)):null;
  }
  function screen(p){
    const v=p.clone().project(camera);
    return {x:(1+v.x)*canvas.clientWidth/2,y:(1-v.y)*canvas.clientHeight/2,z:v.z};
  }
  function segment(x,y,u,v,color){
    const d=Math.hypot(u-x,v-y);
    if(d<3)return '';
    const h=Math.min(14,d*.48),k=h*.5,dx=(u-x)/d,dy=(v-y)/d;
    const a=u-h*dx,b=v-h*dy;
    const path='M'+fmt(x)+' '+fmt(y)+'L'+fmt(u)+' '+fmt(v)+'M'+fmt(a-dy*k)+' '+fmt(b+dx*k)+'L'+fmt(u)+' '+fmt(v)+'L'+fmt(a+dy*k)+' '+fmt(b-dx*k);
    return '<path d="'+path+'" stroke="#112334" stroke-width="6"/><path d="'+path+'" stroke="'+color+'" stroke-width="3"/>';
  }
  function render(checkDepth=false){
    if(disposed||!shown||study.mode>1||!ready()||(!notes.length&&!pending&&!drag)){
      overlay.replaceChildren();return;
    }
    const w=canvas.clientWidth,h=canvas.clientHeight,rect=canvas.getBoundingClientRect();
    const used=[];
    let out='';
    const list=notes.slice();
    if(pending||drag)list.push({a:pending||drag.a,ink,number:0,text:''});
    for(const n of list){
      const p=world(n.a),q=n.b&&world(n.b);
      if(!p||(n.b&&!q))continue;
      const delta=camera.position.clone().sub(p);
      if(n.direction&&delta.clone().normalize().dot(new Vector().fromArray(n.direction))<-.04)continue;
      const {x,y,z}=screen(p);
      if(z< -1||z>1||x<0||y<0||x>w||y>h)continue;
      if(checkDepth&&n.number){
        const margin=study.mode===0?.003:.001;
        if(cast(x+rect.left,y+rect.top,delta.length()-margin))blocked.add(n);
        else blocked.delete(n);
      }
      if(blocked.has(n))continue;
      const c=colors[n.ink],end=q?screen(q):!n.number&&drag?{x:drag.x-rect.left,y:drag.y-rect.top}:null;
      out+='<g data-number="'+n.number+'">';
      if(end)out+=segment(x,y,end.x,end.y,c);
      out+='<circle cx="'+fmt(x)+'" cy="'+fmt(y)+'" r="'+(current===n&&active?6:4.5)+'" fill="'+c+'" stroke="#112334" stroke-width="2"/>';
      if(n.number){
        const text=n.number+(n.text?' '+n.text:'');
        const width=12+[...text].reduce((sum,ch)=>sum+(ch.charCodeAt(0)<128?7.6:12.5),0);
        // Keep text on the outer side of the body. Route the leader away
        // from the arrowhead and previously placed labels.
        const right=x>=w/2;
        const left=Math.max(3,Math.min(w-width-3,right?x+23:x-23-width));
        let top=Math.max(3,Math.min(h-25,y-32));
        const rows=end&&end.y<y?[10,-32,36,-58,62,-84]:[-32,10,-58,36,-84,62];
        for(const off of rows){
          const t=y+off;
          if(t>=3&&t<h-23&&!used.some(r=>t<r.t+24&&t+24>r.t&&left<r.x+r.w+3&&left+width+3>r.x)){top=t;break}
        }
        used.push({t:top,x:left,w:width});
        const edge=Math.max(left,Math.min(left+width,x));
        out+='<path d="M'+fmt(x)+' '+fmt(y)+' L'+fmt(edge)+' '+fmt(top+11)+'" stroke="'+c+'" stroke-width="1.5"/>'+
          '<g class="mark-label" transform="translate('+fmt(left)+' '+fmt(top)+')">'+
          '<rect width="'+fmt(width)+'" height="22" rx="7" fill="#102638" stroke="'+c+'"/>'+
          '<text x="'+fmt(width/2)+'" y="15" fill="white" text-anchor="middle">'+escapeText(text)+'</text></g>';
      }
      out+='</g>';
    }
    overlay.innerHTML=out;
  }
  function project(){
    targets=null;
    clearTimeout(settle);
    if(!notes.length&&!pending&&!drag)return overlay.replaceChildren();
    if(!shown||study.mode>1)return overlay.replaceChildren();
    render();
    // Project every moving frame, but test mesh occlusion only after orbit settles.
    settle=setTimeout(()=>render(true),95);
  }
  function place(a,b=null){
    const point=world(a);
    if(!point)return;
    const number=notes.reduce((m,n)=>Math.max(n.number,m),0)+1;
    current={number,a,b,ink,text:'',direction:camera.position.clone().sub(point).normalize().toArray(),view:snapshot()};
    checkpoint();notes=[...notes,current];pending=null;shown=true;notice='';
    persist();
  }
  function miss(){
    notice=study.mode===0?'请点在神经上，可双指放大':'请点在可见的人体结构上';
    paint();project();
  }
  function finishArrow(a,x,y){
    const origin=world(a);
    if(!origin){cancel();return}
    let b=anchor(x,y);
    if(!b){
      // A directional arrow can extend past a nerve or a body silhouette.
      // Project the tip onto the view plane through the start, then store
      // it in that mesh's local frame so it rotates with the body.
      const rect=canvas.getBoundingClientRect();
      ray.setFromCamera({x:2*(x-rect.left)/rect.width-1,y:1-2*(y-rect.top)/rect.height},camera);
      const normal=camera.getWorldDirection(new Vector());
      const t=origin.clone().sub(ray.ray.origin).dot(normal)/ray.ray.direction.dot(normal);
      const tip=ray.ray.at(t,new Vector());
      b={id:a.id,xyz:objects().get(a.id).worldToLocal(tip).toArray(),free:true};
    }
    const u=screen(origin),v=screen(world(b));
    if(Math.hypot(u.x-v.x,u.y-v.y)<6){pending=a;notice='请把终点选得再远一些';paint();project();return}
    place(a,b);
  }
  function pick(e){
    if(!active)return false;
    if(listing){listing=false;paint();return true}
    if(tool==='point'){
      targets=null;
      const a=anchor(e.clientX,e.clientY);
      if(a)place(a);
      else miss();
    }
    return true;
  }
  function cancel(){
    pending=null;notice='';
    if(drag){
      const id=drag.id;drag=null;
      if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
    }
    if(active){paint();project()}
  }
  // Arrow gestures are handled before OrbitControls. Point mode retains normal
  // rotation, pan and pinch, and uses the viewer's existing single-tap filter.
  function pointer(e){
    if(!active||tool!=='arrow'||e.button>0)return;
    if(e.type==='pointerdown'){
      if(!e.isPrimary||drag){cancel();return}
      if(listing){listing=false;paint()}
      targets=null;
      if(pending&&!world(pending))pending=null;
      const a=pending||anchor(e.clientX,e.clientY);
      if(!a){miss();return}
      drag={a,id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY};
      canvas.setPointerCapture(e.pointerId);
    }
    if(!drag||drag.id!==e.pointerId)return;
    e.stopImmediatePropagation();
    if(e.type==='pointercancel'||e.type==='lostpointercapture'){cancel();return}
    drag.x=e.clientX;drag.y=e.clientY;
    if(e.type==='pointerup'){
      const d=drag;drag=null;
      if(pending||Math.hypot(d.x-d.sx,d.y-d.sy)>6)finishArrow(d.a,d.x,d.y);
      else{pending=d.a;notice='';current=null;paint();project()}
    }else render();
  }
  function edit(change){
    if(!current)return;
    const next={...current,...change};
    notes=notes.map(n=>n===current?next:n);
    blocked.delete(current);current=next;save();project();
  }
  function paint(){
    document.body.classList.toggle('marking',active);
    document.querySelector('#study [data-do=marks]')?.classList.toggle('chosen',active);
    panel.hidden=!active;
    if(!active){panel.replaceChildren();return}
    const btn=(id,text,on=false,off=false)=>'<button type="button" data-mark="'+id+'" aria-pressed="'+on+'"'+(off?' disabled':'')+'>'+text+'</button>';
    const items=listing?'<div class="mark-list"><header><strong>我的标注 · '+(atlas.sex==='female'?'女':'男')+'</strong>'+
      btn('visible',shown?'隐藏全部':'显示全部')+btn('close-list','收起')+'</header>'+
      (notes.length?notes.slice().reverse().map(n=>'<div>'+btn('find-'+n.number,
        '<i style="background:'+colors[n.ink]+'"></i><span>'+n.number+' · '+escapeText(n.text||title(n.a.id))+
        '<small>'+['主图','神经','足底'][n.view.mode+1]+' · '+escapeText(title(n.a.id))+(n.b?.free?' · 方向箭头':n.b?' → '+escapeText(title(n.b.id)):'')+'</small></span>')+
        btn('del-'+n.number,'删除')+'</div>').join(''):'<p>还没有标注，点在模型上试试</p>')+'</div>':'';
    const tip=notice||(pending?'再点一下，确定箭头终点':tool==='point'?'点按标记 · 拖动旋转 · 双指缩放':'在模型上拖画，或依次点起点和终点');
    const desc=current&&!notice&&!pending?
      '<label><b>'+current.number+'</b><input type="text" maxlength="16" autocomplete="off" aria-label="标注名称" placeholder="'+
      escapeText(title(current.a.id))+' · 可命名" value="'+escapeText(current.text)+'"></label>'+btn('save','保存'):
      '<span class="mark-hint">'+tip+'</span>';
    panel.innerHTML=items+'<div class="mark-status">'+desc+'</div>'+
      '<div class="mark-row">'+btn('point',pin,tool==='point')+btn('arrow',arrow,tool==='arrow')+
      btn('undo','撤销',false,!history.length&&!pending)+btn('list','列表 '+notes.length,listing)+btn('done','完成')+'</div>'+
      '<div class="mark-colors">'+colors.map((c,i)=>btn('ink-'+i,'<i aria-label="'+colorNames[i]+'" style="background:'+c+'"></i>',i===ink)).join('')+
      '<small role="status">'+(saveError?'保存失败 · 请检查本机空间':!shown?'标注已隐藏':notes.length?'已自动保存到本机':'仅保存在本机')+'</small></div>';
  }
  function leave(){
    active=false;listing=false;current=null;cancel();paint();
    clearTimeout(settle);overlay.replaceChildren();blocked.clear();
  }
  function toggle(){
    if(!ready()||study.mode>1)return;
    if(active){leave();project();return}
    active=true;tool='point';notice='';paint();project();
  }
  function back(){
    if(!active)return false;
    if(listing){listing=false;paint()}
    else if(pending||drag)cancel();
    else toggle();
    return true;
  }
  panel.oninput=e=>{
    if(!current||e.target.tagName!=='INPUT')return;
    edit({text:e.target.value.slice(0,16)});
    if(saveError)panel.querySelector('small[role=status]').textContent='保存失败 · 请检查本机空间';
  };
  panel.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)panel.querySelector('[data-mark=save]')?.click()};
  panel.onclick=e=>{
    const id=e.target.closest('button')?.dataset.mark;
    if(!id)return;
    notice='';
    if(id==='done'){toggle();return}
    if(id==='point'||id==='arrow'){pending=null;current=null;listing=false;tool=id}
    if(id==='undo'){
      if(pending)pending=null;
      else if(history.length){notes=history.pop();current=null;blocked.clear();save()}
    }
    if(id==='save'){save();current=null;notice=saveError?'未保存，请检查存储空间':'已保存，可继续添加标注'}
    if(id==='list'||id==='close-list'){listing=!listing;pending=null}
    if(id==='visible')shown=!shown;
    if(id.startsWith('ink-')){ink=Number(id.slice(4));edit({ink})}
    if(id.startsWith('find-')||id.startsWith('del-')){
      const item=notes.find(n=>n.number===Number(id.split('-')[1]));
      if(!item)return;
      if(id.startsWith('find-')){locate(item);return}
      checkpoint();notes=notes.filter(n=>n!==item);blocked.delete(item);
      if(current===item)current=null;
      save();
    }
    paint();project();
  };
  function outside(e){
    if(!active)return;
    if(e.target.closest('.view-controls,.atlas-tabs'))cancel();
    if(e.target.closest('.top-actions,[data-act=systems]'))toggle();
  }
  function syncStorage(e){
    if(e.key!==key||saveError)return;
    try{
      const incoming=JSON.parse(e.newValue||'[]');
      if(!Array.isArray(incoming))return;
      notes=incoming.filter(valid);
      current=null;history=[];blocked.clear();paint();project();
    }catch{}
  }
  document.addEventListener('click',outside,true);
  window.addEventListener('storage',syncStorage);
  const pointerEvents=['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'];
  for(const name of pointerEvents)canvas.addEventListener(name,pointer,true);
  document.addEventListener('atlas-mark',toggle);
  const api={toggle,cancel,leave,back,project,pick,get active(){return active},
    dispose(){
      disposed=true;leave();cancelAnimationFrame(restoreFrame);
      for(const name of pointerEvents)canvas.removeEventListener(name,pointer,true);
      document.removeEventListener('atlas-mark',toggle);
      document.removeEventListener('click',outside,true);
      window.removeEventListener('storage',syncStorage);
      overlay.remove();panel.remove();
    }};
  study.bindMarks(api);
  return api;
}
