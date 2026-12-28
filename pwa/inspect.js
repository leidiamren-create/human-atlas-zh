import {female} from './profile.js';
export {female,mount,fit,catalog,switcher} from './profile.js';
// Main atlas controls. State is owned by the existing React root.
export const clear=s=>({...s,selected:[],isolate:false,zoomed:false,rotate:false});
export function choose(s,id){
  if(!s.multi&&!s.isolate&&s.selected.length===1&&s.selected[0]===id&&s.explode===0)return {...s,zoomed:!s.zoomed};
  const selected=s.multi&&!s.isolate?
    (s.selected.includes(id)?s.selected.filter(v=>v!==id):[...s.selected,id]):[id];
  return {...s,selected,rotate:false,zoomed:s.zoomed&&selected.length>0};
}
export function search(s){
  const keep=id=>!s.selected.includes(id);
  return {...s,zoomed:true,spread:false,multi:false,explode:0,faded:s.faded.filter(keep),
    steps:s.steps.map(v=>({...v,ids:v.ids.filter(keep)})).filter(v=>v.ids.length)};
}
export function change(s,ids,action,title){
  const key=action==='hide'?'hidden':'faded';
  return {...clear(s),[key]:[...new Set([...s[key],...ids])],steps:[...s.steps,{key,ids,title}]};
}
function undo(s){
  const step=s.steps[s.steps.length-1];
  if(!step)return s;
  return {...s,[step.key]:s[step.key].filter(id=>!step.ids.includes(id)),steps:s.steps.slice(0,-1)};
}
const cn=(label,p)=>p.zh||label(p.name).split(' · ')[0].replace('（暂无中文名）','');
const icons={
  mark:'M4 20l4-1L20 7l-3-3L5 16z M14 7l3 3 M12 20h8',
  multi:'M4 4h11v11H4z M9 19v1h11V9h-1 M7 9l2 2 4-4',
  hide:'M3 3l18 18 M9 5a12 12 0 0 1 13 7l-3 4 M6 6l-4 6q6 10 14 6 M10 10a3 3 0 0 0 4 4',
  undo:'M9 5l-6 6 6 6 M3 11h11q7 0 7 8',
  restore:'M4 5v6h6 M4 11a8 8 0 1 1 2 7',
  split:'M8 5L2 12l6 7 M16 5l6 7-6 7 M12 4v16',
  layers:'M2 8l10-5 10 5-10 5z M2 12l10 5 10-5 M2 16l10 5 10-5',
  zoom:'M3 9V3h6 M15 3h6v6 M3 15v6h6 M15 21h6v-6 M9 12h6 M12 9v6',
  fade:'M12 2a10 10 0 1 1 0 20a10 10 0 0 1 0-20 M12 2v20 M16 6v12 M19 9v6',
  solo:'M2 12Q12-3 22 12Q12 27 2 12 M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0'
};
function kit(Y){
  const el=(tag,props,...children)=>Y.jsxs(tag,{...props,children});
  const btn=(key,name,click,on=false,disabled=false,icon='')=>el('button',{
    type:'button','data-act':key,'aria-pressed':on,onClick:click,disabled
  },icon&&el('svg',{viewBox:'0 0 24 24','aria-hidden':true},el('path',{d:icons[icon]})),name);
  return {el,btn};
}
export function layers(Y,{r,R,B,z,se,l,j}){
  const {el,btn}=kit(Y);
  const presets=['体表','肌肉','内部','骨骼'].map((name,k)=>btn('layer'+k,name,()=>B(k),R===k));
  return el('nav',{className:'atlas-tabs','aria-label':'系统与分层'},
    ...presets.slice(female?1:0),btn('systems','图层',()=>se('layers'),l==='layers',false,'layers'));
}
export function dock(Y,{r,i,y,te,I,b,f,u,K,info,label}){
  const {el,btn}=kit(Y);
  const one=I[I.length-1],many=I.length>1&&(r.multi||!y||y.elements.length<I.length);
  const close=()=>{b(null);f(false);i(clear)};
  const apply=key=>{i(s=>change(s,s.selected,key,cn(label,one)));f(false);b(null)};
  const flip=key=>i(s=>({...s,[key]:!s[key],rotate:false,explode:0,spread:false}));
  const status=[r.hidden.length?'隐藏 '+r.hidden.length:'',r.faded.length?'透明 '+r.faded.length:''].filter(Boolean).join(' · ');
  const showing=r.steps.length>0;
  const last=r.steps[r.steps.length-1];
  const header=one&&el('article',{className:'inspect-card','aria-live':'polite'},
    el('header',{},el('div',{},el('strong',{},many?'已选 '+I.length+' 个结构':(y&&!r.multi?label(y.name).split(' · ')[0]:cn(label,one))),
      el('small',{},many?'点下方名称可移出对照':r.multi?one.name:y?.name||one.name)),
      !many&&el('details',{className:'inspect-info',key:one.id},el('summary',{},'资料'),
        el('div',{className:'more-info'},el('h3',{},cn(label,one)),el('p',{},te?.text||'暂无专属功能说明。'),info)),
      el('button',{'aria-label':'取消选择',onClick:close,className:'cancel-pick'},'×')),
    many&&el('div',{className:'picked-items'},...I.map(p=>btn('remove-'+p.id,cn(label,p)+' ×',()=>i(s=>{
      const selected=s.selected.filter(id=>id!==p.id);
      return selected.length?{...s,selected}:clear(s);
    })))),
    !many&&te?.text&&el('p',{className:'inspect-note'},te.text),
    el('div',{className:'inspect-options'},
      btn('zoom',r.zoomed?'全景':'聚焦',()=>flip('zoomed'),r.zoomed,r.isolate,'zoom'),
      btn('fade','透明',()=>apply('fade'),false,false,'fade'),
      btn('hide','隐藏',()=>apply('hide'),false,false,'hide'),
      btn('solo',r.isolate?'显示周围':'单独显示',()=>flip('isolate'),r.isolate,false,'solo')));
  const tip=r.peel?(last?.key==='hidden'&&last?.title?'已隐藏 '+last.title:'连续隐藏中 · 点按移除结构'):r.multi?'多选中 · 再点一次取消':last?
    (last.key==='hidden'?'已隐藏':'已透明')+' '+(last.ids.length>1?last.ids.length+' 个结构':last.title||'所选结构'):
    '点选查看名称 · 拖动旋转 · 双指缩放';
  return el('section',{className:'atlas-dock'+(r.peel?' peeling':'')},
    header,!one&&el('div',{className:'atlas-tip',role:'status'},el('span',{},tip),status&&el('b',{},status)),
    r.spread&&el('label',{className:'spread-range'},'结构分离',Y.jsx('input',{type:'range',min:0,max:100,
      value:Math.round(r.explode*100),onChange:e=>{const v=+e.target.value/100;i(s=>({...s,explode:v,view:v>.8?'front':s.view,zoomed:false,rotate:false}))}}),
      Math.round(r.explode*100)+'%'),
    el('div',{className:'atlas-tools'},
      btn('mark','标注',()=>{i(s=>({...s,rotate:false,peel:false}));document.dispatchEvent(new Event('atlas-mark'))},false,false,'mark'),
      btn('multi',r.multi?'退出多选':'多选',()=>{if(r.multi&&one)b({id:one.conceptId,name:one.name,elements:[one.id]});i(s=>({...s,selected:r.multi&&one?[one.id]:s.selected,multi:!s.multi,peel:false,isolate:false}))},r.multi,false,'multi'),
      btn('peel',r.peel?'退出隐藏':'连续隐藏',()=>{b(null);f(false);u(null);i(s=>({...clear(s),peel:!s.peel,multi:false,explode:0,spread:false}))},r.peel,false,'hide'),
      btn('undo','撤销',()=>i(undo),false,!showing,'undo'),
      btn('restore','恢复',()=>i(s=>({...s,hidden:[],faded:[],steps:[],peel:false})),false,!showing,'restore'),
      btn('spread',r.spread?'合拢':'分离',()=>i(s=>({...s,spread:!s.spread,explode:0,isolate:false,zoomed:false,peel:false})),r.spread,false,'split')));
}

// Keep the anatomy centred between the actual controls, including on rotated phones.
function area(canvas){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  const top=document.querySelector('.atlas-tabs')?.getBoundingClientRect().bottom||96;
  const dock=document.querySelector('.atlas-dock')?.getBoundingClientRect();
  const bottom=dock?.top||h-92;
  const right=dock?.left>w*.48?dock.left-12:w;
  const end=right<w?h-10:bottom;
  return {w,h,top:top+6,end:end-5,width:right,mid:(top+end)/2,space:Math.max(100,end-top-12)};
}
function offset(camera,a){
  camera.setViewOffset(a.w,a.h,(a.w-a.width)/2,a.h/2-a.mid,a.w,a.h);
}
export function home(canvas,camera,controls,view){
  const a=area(canvas),s=Math.tan(camera.fov*Math.PI/360);
  const distance=Math.max(1.84*a.h/a.space,.80*a.h/Math.max(160,a.width-94))/(2*s);
  const dir=camera.position.clone().set(...(view==='side'?[1,0,0]:view==='back'?[0,0,-1]:view==='front'?[0,0,1]:[.34,.035,1])).normalize();
  controls.target.set(0,.855,0);
  camera.position.copy(controls.target).addScaledVector(dir,distance);
  offset(camera,a);controls.update();
}
export function viewer({parts,meshes,camera,controls,scene,canvas,Mesh,Material,Vector,Box,label}){
  const root=document.createElement('div');
  root.className='atlas-pins';root.setAttribute('aria-hidden','true');
  canvas.parentElement.append(root);
  const byId=new Map(parts.map((p,k)=>[p.id,k])),anchors=new Map(),overlays=[],pins=[];
  const ghost=new Material({color:0xc1e3f1,transparent:true,opacity:.22,depthWrite:false,roughness:.75});
  // GreaterDepth shows only the parts obscured by nearer tissues.
  const glow=new Material({color:0x00e7ff,emissive:0x00b7ce,transparent:true,opacity:.69,depthWrite:false,depthTest:true,depthFunc:6});
  let historyLength=0,hit,framed='',saved,reset=-1,oldSize='',measure=true,box;
  const observer=new ResizeObserver(()=>{measure=true});
  observer.observe(canvas);
  for(const node of document.querySelectorAll('.atlas-tabs,.atlas-dock'))observer.observe(node);
  function empty(){
    for(const m of overlays)scene.remove(m);
    overlays.length=0;
    pins.length=0;root.replaceChildren();
  }
  function build(s){
    empty();
    for(const id of anchors.keys())if(!s.selected.includes(id))anchors.delete(id);
    box=new Box();
    for(const id of [...s.faded,...s.selected]){
      const k=byId.get(id),p=parts[k],src=meshes[k],active=s.selected.includes(id);
      if(!src||!active&&(s.isolate||!s.visible.includes(p.system)||s.hidden.includes(id)))continue;
      const copy=new Mesh(src.geometry,active?glow:ghost);
      copy.position.copy(src.position);
      copy.renderOrder=active?12:8;
      overlays.push(copy);scene.add(copy);
      if(!active)continue;
      box.union(src.geometry.boundingBox.clone().translate(src.position));
      if(pins.length>=10)continue;
      if(hit?.id===id)anchors.set(id,hit.point);
      if(!anchors.has(id)){
        const target=src.geometry.boundingBox.getCenter(new Vector());
        const attr=src.geometry.attributes.position,v=new Vector(),point=new Vector();
        let score=Infinity;
        for(let j=0;j<attr.count;j+=Math.max(1,Math.floor(attr.count/800))){
          v.fromBufferAttribute(attr,j);
          const d=v.distanceToSquared(target);
          if(d<score){score=d;point.copy(v)}
        }
        anchors.set(id,point);
      }
      const pin=document.createElement('div');
      pin.innerHTML='<i></i><span></span>';
      pin.lastChild.textContent=cn(label,p);
      pin.dataset.target=id;
      root.append(pin);
      pins.push({node:pin,point:anchors.get(id).clone().add(src.position)});
    }
    hit=null;
  }
  function sync(s,spread,changed,dirty){
    if(changed)build(s);
    const resized=measure;
    if(measure||changed){measure=false;bounds=area(canvas)}
    const a=bounds;
    const rotated=a.w!==prevW||a.h!==prevH;
    prevW=a.w;prevH=a.h;
    const size=[a.w,a.h,a.width,a.top,a.end].join(',');
    const key=(s.isolate||s.zoomed)&&!box.isEmpty()?(s.isolate?'solo':'focus')+s.selected.join(','):'';
    const moved=reset!==s.reset;
    if(moved||rotated){reset=s.reset;saved=null}
    if(key&&(framed!==key||moved||size!==oldSize)){
      if(!saved)saved={position:camera.position.clone(),target:controls.target.clone()};
      const target=box.getCenter(new Vector()),span=box.getSize(new Vector());
      const dir=camera.position.clone().sub(controls.target).normalize();
      const d=Math.max(.075,span.length()*.53*a.h/Math.max(90,Math.min(a.space,a.width-100))/Math.tan(camera.fov*Math.PI/360));
      controls.target.copy(target);camera.position.copy(target).addScaledVector(dir,d);
      offset(camera,a);controls.update();dirty=true;
    }else if(!key&&framed&&saved){
      // Keep a local working view when removing a superficial structure.
      if(!framed.startsWith('focus')||s.steps.length<=historyLength){
        camera.position.copy(saved.position);controls.target.copy(saved.target);
      }
      saved=null;offset(camera,a);controls.update();dirty=true;
    }else if(!key&&spread<.001&&(size!==oldSize||moved)){
      if(!rotated&&!moved&&oldSize&&size!==oldSize&&controls.target.distanceTo(new Vector(0,.855,0))<.01){
        const ratio=previousSpace/a.space;
        camera.position.sub(controls.target).multiplyScalar(ratio).add(controls.target);
      }
      offset(camera,a);controls.update();dirty=true;
    }
    historyLength=s.steps.length;previousSpace=a.space;framed=key;oldSize=size;
    return dirty||resized;
  }
  let bounds=area(canvas),previousSpace=bounds.space,prevW=bounds.w,prevH=bounds.h;
  function project(){
    const a=bounds,used=[];
    for(const {node,point} of pins){
      const v=point.clone().project(camera);
      const x=(1+v.x)*a.w/2,y=(1-v.y)*a.h/2;
      node.hidden=v.z>1||v.z< -1||x<0||x>a.width||y<a.top||y>a.end;
      if(node.hidden)continue;
      const text=node.lastChild;
      const width=text.offsetWidth;
      // Route each label outwards on its own side. Avoid controls and existing labels.
      const toRight=x>=a.width/2;
      const railTop=document.querySelector('.view-controls').getBoundingClientRect();
      let tx=0,ty=0,best=Infinity;
      for(const right of [toRight,!toRight]){
        for(const off of [-36,36,-70,70,-104,104,-138,138,-172,172]){
          const row=Math.max(a.top+16,Math.min(a.end-16,y+off));
          const edge=row>railTop.top-16&&row<railTop.bottom+16?62:8;
          const col=Math.max(edge,Math.min(a.width-edge-width,right?x+32:x-32-width));
          const cost=(right!==toRight?85:0)+Math.abs(off)+Math.abs(col+(right?0:width)-x)*.2+
            used.filter(u=>Math.abs(row-u.y)<32&&col<u.x+u.w+6&&col+width+6>u.x).length*1000+
            (x>col-8&&x<col+width+8&&Math.abs(row-y)<23?500:0);
          if(cost<best){best=cost;tx=col;ty=row}
        }
      }
      used.push({x:tx,y:ty,w:width});
      const dx=tx+(tx+width/2>x?0:width)-x,dy=ty-y;
      node.style.transform='translate('+x+'px,'+y+'px)';
      text.style.transform='translate('+(tx-x)+'px,calc(-50% + '+dy+'px))';
      node.firstChild.style.cssText='width:'+Math.hypot(dx,dy)+'px;transform:rotate('+Math.atan2(dy,dx)+'rad)';
    }
  }
  return {sync,project,hit(id,p,delta){hit={id,point:p.clone().sub(delta)}},
    dispose(){observer.disconnect();empty();glow.dispose();ghost.dispose();root.remove()}};
}
