import {createWorkout} from './workout.js';
// The viewer reuses the baseline renderer and geometry. Only crossing muscles
// receive local buffers, so exiting a study restores the original pose.
export const labels = {
  'flexor accessorius':'足底方肌', 'abductor hallucis':'拇展肌',
  'flexor digitorum brevis':'趾短屈肌','flexor hallucis longus':'拇长屈肌',
  'flexor digitorum longus':'趾长屈肌','extensor digitorum longus':'趾长伸肌',
  'extensor hallucis longus':'拇长伸肌','tibialis anterior':'胫骨前肌',
  'tibialis posterior':'胫骨后肌','fibularis longus':'腓骨长肌','fibularis brevis':'腓骨短肌',
  'fibularis tertius':'第三腓骨肌','soleus':'比目鱼肌','anconeus':'肘肌',
  'brachialis':'肱肌','brachioradialis':'肱桡肌','supraspinatus':'冈上肌',
  'psoas major':'腰大肌','iliacus':'髂肌','rectus femoris':'股直肌',
  'vastus intermedius':'股中间肌','vastus medialis':'股内侧肌','vastus lateralis':'股外侧肌',
  'semitendinosus':'半腱肌','semimembranosus':'半膜肌','gluteus maximus':'臀大肌',
  'gluteus medius':'臀中肌','gluteus minimus':'臀小肌','iliotibial tract':'髂胫束',
  'teres major':'大圆肌','latissimus dorsi':'背阔肌'
};
for (const [side,cn] of [['left','左'],['right','右']]) {
  for(const [en,name] of Object.entries({
    'abductor digiti minimi of @ foot':'小趾展肌','flexor digiti minimi brevis of @ foot':'小趾短屈肌',
    'opponens digiti minimi of @ foot':'小趾对趾肌','lateral head of @ flexor hallucis brevis':'拇短屈肌外侧头',
    'medial head of @ flexor hallucis brevis':'拇短屈肌内侧头','oblique head of @ adductor hallucis':'拇收肌斜头',
    'transverse head of @ adductor hallucis':'拇收肌横头','lateral head of @ gastrocnemius':'腓肠肌外侧头',
    'medial head of @ gastrocnemius':'腓肠肌内侧头','long head of @ biceps brachii':'肱二头肌长头',
    'short head of @ biceps brachii':'肱二头肌短头','long head of @ biceps femoris':'股二头肌长头',
    'short head of @ biceps femoris':'股二头肌短头','long head of @ triceps brachii':'肱三头肌长头',
    'medial head of @ triceps brachii':'肱三头肌内侧头','lateral head of @ triceps brachii':'肱三头肌外侧头',
    'acromial part of @ deltoid':'三角肌肩峰部','clavicular part of @ deltoid':'三角肌锁骨部',
    'spinal part of @ deltoid':'三角肌肩胛冈部'
  })) labels[en.replace('@',side)] = cn+name;
  ['first','second','third','fourth'].forEach((ord,i)=>{
    labels[ord+' lumbrical of '+side+' foot']=cn+'足第'+(i+1)+'蚓状肌';
    labels[ord+' plantar interosseous of '+side+' foot']=cn+'足底第'+(i+1)+'骨间肌';
  });
}

const joints = {
  '肘': {center:[215,1116,-31],axis:'x',view:[1,.04,.32],blend:65,
    bone:/humerus|radius$|ulna$|carpal|hand|finger|thumb|capitate|hamate|scaphoid|lunate|pisiform|trapezi|triquetral/,
    fixed:/humerus/, muscles:/biceps brachii|triceps brachii|brachialis|brachioradialis|anconeus|carpi radialis longus/},
  '肩': {center:[165,1390,-24],axis:'z',view:[.22,.46,1],blend:95,
    bone:/clavicle|scapula|humerus|radius$|ulna$/,fixed:/clavicle|scapula/,
    muscles:/deltoid|supraspinatus|infraspinatus|teres major|biceps brachii|triceps brachii/},
  '髋': {center:[91,891,-10],axis:'x',view:[1,.08,.45],blend:100,
    bone:/hip bone|sacrum|femur|patella|tibia$|fibula$/,fixed:/hip bone|sacrum/,
    muscles:/iliacus|psoas major|gluteus|rectus femoris|biceps femoris|semitendinosus|semimembranosus/},
  '膝': {center:[78,454,-17],axis:'x',view:[1,.05,.31],blend:70,
    bone:/femur|patella|tibia$|fibula$|talus|calcaneus|metatarsal|toe|cuneiform bone|cuboid|navicular/,
    fixed:/femur/,muscles:/vastus|rectus femoris|biceps femoris|semitendinosus|semimembranosus|gastrocnemius|soleus|tibialis anterior/},
  '踝': {center:[72,72,-23],axis:'x',view:[1,-.1,.22],blend:46,
    bone:/tibia$|fibula$|talus|calcaneus|metatarsal|toe|cuneiform bone|cuboid|navicular|sesamoid bone of left foot/,
    fixed:/tibia$|fibula$/,muscles:/gastrocnemius|soleus|tibialis anterior|extensor hallucis longus|extensor digitorum longus|flexor hallucis longus|fibularis longus/}
};
// start/end rotation from the reference pose. Examples refer to a phase of
// the exercise, not a prescription or a measured joint range.
const actions = [
 ['肘','屈肘',0,-100,/biceps brachii|brachialis/,/brachioradialis/,'肱二头肌、肱肌','肱桡肌','哑铃弯举上提，前臂靠近上臂。','肌皮神经、桡神经'],
 ['肘','伸肘',-100,0,/triceps brachii/,/anconeus/,'肱三头肌','肘肌','绳索下压，肘关节逐渐伸直。','桡神经'],
 ['肩','外展',0,65,/acromial part of left deltoid/,/supraspinatus/,'三角肌中束','冈上肌参与起始外展','侧平举上抬，手臂从身体侧面展开。','腋神经、肩胛上神经'],
 ['髋','屈髋',0,-52,/iliacus|psoas major/,/rectus femoris/,'髂腰肌（髂肌、腰大肌）','股直肌','向前抬腿，大腿靠近躯干。','股神经、腰丛分支'],
 ['髋','伸髋',-45,8,/gluteus maximus/,/long head of left biceps femoris|semimembranosus|semitendinosus/,'臀大肌','腘绳肌中的跨髋肌群','从俯身位起身时，髋关节伸展。','臀下神经、坐骨神经'],
 ['膝','屈膝',0,85,/biceps femoris|semimembranosus|semitendinosus/,/gastrocnemius/,'股二头肌、半腱肌、半膜肌','腓肠肌','腿弯举时，脚跟向大腿后方靠近。','坐骨神经及其分支'],
 ['膝','伸膝',85,0,/vastus|rectus femoris/,null,'股四头肌','股直肌与三块股广肌共同伸膝','坐姿腿屈伸上举，小腿向前伸直。','股神经'],
 ['踝','背屈',0,-18,/tibialis anterior/,/extensor hallucis longus|extensor digitorum longus/,'胫骨前肌','拇长伸肌、趾长伸肌','脚尖上抬，足背靠近小腿前侧。','腓深神经'],
 ['踝','跖屈',0,32,/soleus|gastrocnemius/,/flexor hallucis longus|fibularis longus/,'腓肠肌、比目鱼肌','拇长屈肌、腓骨长肌等','提踵时脚跟抬起。图中固定小腿显示足部方向。','胫神经、腓浅神经']
];
const layers=[/abductor hallucis|flexor digitorum brevis|abductor digiti minimi/,/flexor accessorius|lumbrical/,/flexor hallucis brevis|adductor hallucis|flexor digiti minimi brevis|opponens digiti minimi/,/plantar interosseous|dorsal interossei of foot/];
const layerNames=['浅层','第二层','第三层','深层'];
const notes=['拇展肌、趾短屈肌与小趾展肌覆盖足底浅面。','足底方肌协助屈趾，蚓状肌参与跖趾关节屈曲。','观察拇短屈肌、拇收肌和小趾短屈肌。','足底骨间肌使第 3 至 5 趾向第二趾靠拢，足背骨间肌帮助足趾外展。'];
const icons=[
 '<path d="M4 4h16M7 4v4l5 4 5-4V4m-5 8v4m0 0-4 5m4-5 4 5"/><circle cx="12" cy="8" r="1.8"/>',
 '<path d="M12 3v17m0-12L6 5 3 9m9-1 6-3 3 4M6 5l-2 9m14-9 2 9m-8-2-5 5-1 4m6-9 5 5 1 4"/>',
 '<path d="M8 21c-5-2-2-6-3-9C2 4 10 4 12 8s-1 6 0 9-1 5-4 4Z"/><circle cx="5" cy="4" r="1.8"/><circle cx="10" cy="3" r="1"/><circle cx="14" cy="4" r=".8"/><circle cx="17" cy="6" r=".6"/>',
 '<path d="m4 18 8-3 5-10M4 11a8 8 0 0 1 6-7m-4 0 4 0-1 4"/><circle cx="12" cy="15" r="2"/><circle cx="17" cy="5" r="2"/>'
];
const button=(name,cmd,selected=false)=>'<button type="button" data-do="'+cmd+'" class="'+(selected?'chosen':'')+'">'+name+'</button>';
const group=(items,cmd,idx)=>items.map((name,i)=>button(name,cmd+i,i===idx)).join('');
const rgb={bone:0xe1ceaa,main:0xdb4938,aid:0x148c84,muscle:0xc48171,nerve:0xce830c,selected:0x177f87};

export function mountStudy({atlas,renderer,scene,camera,controls,meshes,Mesh,Material,Scene,Light,Raycaster,Vector,Attr,Geometry,Cylinder,title,refresh,ready}){
  const ui=document.createElement('div'), canvas=renderer.domElement;
  ui.id='study'; document.body.append(ui);
  const stage=new Scene(),ray=new Raycaster(),items=[],materials=new Map();
  stage.environment=scene.environment;
  for(const [x,y,z,intensity] of [[2,3,4,1.9],[-3,-4,1,1.55],[1,1,-3,1.1]]){
    const light=new Light(0xfff9ee,intensity);light.position.set(x,y,z);stage.add(light);
  }
  let mode=-1,action=0,layer=0,side=0,region=0,all=false,context=true,nerve=false;
  let playing=false,phase=0,cycle=0,speed=1,last=0,dirty=true,saved,fit=true,shown=false;
  let workout=null;const names=['神经','足底','关节','运动'];
  const current=()=>actions[action],joint=()=>joints[current()[0]];
  const show=()=>{dirty=true};
  controls.addEventListener('change',show);
  function home(){
    ui.innerHTML='<nav id="study-tools" aria-label="专题浏览">'+names.map((name,i)=>button('<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[(i+1)%4]+'</svg>'+name,'mode'+i)).join('')+'</nav>';
    shown=true;
  }
  function panel(){
    const [jointName,move,,, , ,main,aid,example,supply]=current();
    let top='',bottom='';
    if(mode===2){
      top='<div class="row">'+group(Object.keys(joints),'joint',Object.keys(joints).indexOf(jointName))+'</div><div class="row">'+
        actions.map(([key,label],i)=>key===jointName?button(label,'move'+i,i===action):'').join('')+button('仅看发力肌','context',!context)+'</div>';
      bottom='<div class="playrow">'+button(playing?'暂停':'播放','play')+'<input aria-label="动作进度" type="range" min="0" max="1000" value="'+Math.round(phase*1000)+'"><output></output>'+button(speed+'×','speed')+'</div>'+
        '<p class="force"><b>主力</b>'+main+'</p><p class="assist"><b>'+(current()[5]?'协同':'组成')+'</b>'+aid+'</p><p><b>神经</b>'+supply+'</p><p class="example">'+example+'</p>';
    } else if(mode===1){
      top='<div class="row">'+group(['左足','右足','双足'],'side',side)+button('神经走行','nerve',nerve)+'</div>';
      bottom='<div class="row">'+group(layerNames,'layer',layer)+button('全部','all',all)+'</div><p class="example">'+(all?'显示四层足底肌。选择层次可分别观察。':notes[layer])+'</p>';
    }else{
      top='<div class="row">'+group(['全身','上肢','下肢','足底'],'region',region)+button('骨骼','context',context)+'</div>';
      bottom='<p class="example">'+['观察脊髓、臂丛与腰骶丛，点按金色走行查看名称。','从臂丛向远端追踪肌皮、正中、尺、桡和腋神经。','沿坐骨神经向下，观察胫神经与腓总神经分支。','胫神经绕过内踝后方，分为足底内侧与外侧神经。'][region]+'</p>';
    }
    ui.innerHTML='<section id="study-head"><header>'+button('‹ 返回','back')+'<strong>'+['神经走行','足底肌群','关节动作'][mode]+'</strong>'+button('回正','fit')+'</header>'+top+'</section>'+
      '<section id="study-card"><div id="study-tip" aria-live="polite">'+(mode===2?'左侧 · '+jointName+'关节'+move:mode===1?'从足底向上看':'金色 · 神经系统')+'　/　点按查看结构</div>'+bottom+
      '<small>'+(mode===2?'自动回位仅供重播 · 角度为相对参考姿势的变化量':mode===0||nerve?'新增神经为简化走行示意，位置与粗细非实测':'拖动旋转 · 双指缩放 · 仅显示模型收录的足底肌')+'</small></section>';
    dirty=true;
  }

  function clear(){
    for(const obj of items){
      stage.remove(obj);
      if(obj.dynamic)obj.geometry.dispose();
    }
    items.length=0;
  }
  function material(key){
    if(!materials.has(key)){
      const ghost=key==='ghost';
      materials.set(key,new Material({color:ghost?0x94a4a8:key==='overlay'?0xf9b40d:rgb[key],roughness:.68,side:2,
        transparent:ghost,opacity:ghost?.18:1,depthTest:key!=='overlay',depthWrite:!ghost}));
    }
    return materials.get(key);
  }
  function role(p){
    const name=p.name.toLowerCase(),bone=p.system==='skeletal',muscle=p.system==='muscular';
    const [lo,hi]=p.bounds;
    if(mode===0){
      if(region===3&&!(lo[1]<.09&&hi[1]<.15))return;
      if(region===1&&!/plexus|axillary|musculocutaneous|median nerve|ulnar nerve|radial nerve|clavicle|humerus|scapula|ulna$|radius$|hand|finger|thumb|metacarpal/.test(name))return;
      if(region===1&&/lumbar|sacral|choroid/.test(name))return;
      if(region===2&&(hi[1]>1.14||/hand|thumb|finger|carpal|ulna|radius|intercostal|median nerve|radial nerve|ulnar nerve/.test(name)))return;
      if(p.system==='nervous')return 'nerve';
      if(context&&bone)return 'ghost';
    }else if(mode===1){
      if(hi[1]>.115||(side===0&&lo[0]<0)||(side===1&&hi[0]>0))return;
      if(muscle&&(all?layers.some(r=>r.test(name)):layers[layer].test(name)))return 'muscle';
      if(nerve&&name.includes('plantar nerve'))return 'overlay';
      if(bone)return 'bone';
    }else{
      if(!/left|sacrum/.test(name))return;
      
      if(bone&&joint().bone.test(name))return 'bone';
      if(muscle&&joint().muscles.test(name)){
        if(current()[4].test(name))return 'main';
        if(current()[5]?.test(name))return 'aid';
        if(context)return 'muscle';
      }
    }
  }
  function rebuild(){
    clear();
    atlas.parts.forEach((p,i)=>{
      const key=role(p);
      if(!key)return;
      const geo=meshes[i].geometry, obj=new Mesh(geo,material(key));
      obj.part=p;obj.key=key;if(key==='overlay')obj.renderOrder=5;obj.frustumCulled=false;
      if(mode===2){
        const j=joint(),y=j.center[1]/1000;
        const rigid=key==='bone';
        const fixed=rigid?j.fixed.test(p.name.toLowerCase()):p.bounds[0][1]>y+j.blend/1000;
        if(!fixed){
          obj.pivot=new Vector(...j.center).multiplyScalar(.001);
          if(!rigid&&p.bounds[1][1]>y-j.blend/1000){
            obj.dynamic=geo.attributes.position.array;
            obj.rest=geo.attributes.normal.array;
            obj.geometry=geo.clone();
            obj.weights=Float32Array.from({length:obj.dynamic.length/3},(_,k)=>{
              let t=Math.min(1,Math.max(0,.5+(y-obj.dynamic[3*k+1])*500/j.blend));
              if(current()[0]==='肩'&&/supraspinatus/i.test(p.name))t=Math.min(1,Math.max(0,(obj.dynamic[3*k]-.12)/.07));
              return t*t*(3-2*t);
            });
          }
        }
      }
      items.push(obj);stage.add(obj);
    });
    panel();fit=true;
  }
  function pose(deg){
    const axis=joint().axis,rad=deg*Math.PI/180;
    for(const obj of items){
      if(!obj.pivot)continue;
      const angle=current()[0]==='膝'&&/patella/i.test(obj.part.name)?rad*.48:rad;
      if(!obj.dynamic){
        obj.rotation[axis]=angle;
        obj.position.copy(obj.pivot).applyQuaternion(obj.quaternion).negate().add(obj.pivot);
        continue;
      }
      const {position,normal}=obj.geometry.attributes,src=obj.dynamic,n=obj.rest;
      const u=axis==='x'?1:0,v=u+1;
      const a=obj.pivot.getComponent(u),b=obj.pivot.getComponent(v);
      for(let i=0;i<src.length;i+=3){
        const t=angle*obj.weights[i/3],s=Math.sin(t),c=Math.cos(t);
        const x=src[i+u]-a,y=src[i+v]-b;
        position.array[i+u]=a+x*c-y*s;
        position.array[i+v]=b+x*s+y*c;
        normal.array[i+u]=Math.round(n[i+u]*c-n[i+v]*s);
        normal.array[i+v]=Math.round(n[i+u]*s+n[i+v]*c);
      }
      position.needsUpdate=normal.needsUpdate=true;
      obj.geometry.boundingBox=null;obj.geometry.boundingSphere=null;
    }
  }
  function frameView(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const head=ui.querySelector('#study-head').getBoundingClientRect(),card=ui.querySelector('#study-card').getBoundingClientRect();
    const wide=matchMedia('(orientation:landscape) and (max-height:620px)').matches;
    const width=wide?card.left-8:w,height=wide?h:card.top-head.bottom;
    const dir=new Vector(...(mode===2?joint().view:mode===1||region===3?[0,-1,.0001]:[0,.01,1])).normalize();
    const right=new Vector().crossVectors(new Vector(0,1,0),dir).normalize();
    const up=new Vector().crossVectors(dir,right);
    const limits=[[Infinity,-Infinity],[Infinity,-Infinity],[Infinity,-Infinity]];
    const axes=[right,up,dir];
    for(const deg of (mode===2?[current()[2],(current()[2]+current()[3])/2,current()[3]]:[0])){
      if(mode===2)pose(deg);
      for(const obj of items){
        obj.updateMatrix();
        if(obj.dynamic)obj.geometry.computeBoundingBox();
        const box=obj.geometry.boundingBox;
        for(let i=0;i<8;i++){
          const p=new Vector((i&1?box.max:box.min).x,(i&2?box.max:box.min).y,(i&4?box.max:box.min).z).applyMatrix4(obj.matrix);
          axes.forEach((axis,k)=>{
            const q=p.dot(axis),l=limits[k];l[0]=Math.min(l[0],q);l[1]=Math.max(l[1],q);
          });
        }
      }
    }
    controls.target.set(0,0,0);
    axes.forEach((axis,k)=>controls.target.addScaledVector(axis,(limits[k][0]+limits[k][1])/2));
    const [dx,dy,dz]=limits.map(([a,b])=>b-a);
    const distance=1.07*h*Math.max(dx/Math.max(100,width),dy/Math.max(100,height))/(2*Math.tan(camera.fov*Math.PI/360))+dz*.32;
    camera.position.copy(controls.target).addScaledVector(dir,distance);
    camera.setViewOffset(w,h,(w-width)/2,wide?0:h/2-(head.bottom+card.top)/2,w,h);
    controls.update();fit=false;dirty=true;
  }
  function close(){
    workout?.dispose();workout=null;
    clear();mode=-1;playing=false;
    document.body.classList.remove('studying');
    camera.clearViewOffset();
    if(saved.view?.enabled){
      const v=saved.view;camera.setViewOffset(v.fullWidth,v.fullHeight,v.offsetX,v.offsetY,v.width,v.height);
    }
    camera.position.copy(saved.position);controls.target.copy(saved.target);
    controls.autoRotate=saved.auto;controls.update();refresh();home();
  }
  function resetMotion(){
    phase=cycle=0;playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  ui.onclick=e=>{
    const cmd=e.target.closest('button')?.dataset.do;if(!cmd)return;
    if(workout)return workout.click(cmd);
    const i=Number(cmd.slice(-1));
    if(cmd.startsWith('mode')){
      saved={position:camera.position.clone(),target:controls.target.clone(),auto:controls.autoRotate,view:camera.view&&{...camera.view}};
      controls.autoRotate=false;document.body.classList.add('studying');mode=i;context=true;
      if(mode===3){
        workout=createWorkout({ui,atlas,meshes,Mesh,Material,Vector,Attr,Geometry,Cylinder,stage,renderer,camera,controls,title,close,button});
        return;
      }
      if(mode===2)resetMotion();
    }else if(cmd==='back')return close();
    else if(cmd==='fit'){fit=true;return}
    else if(cmd==='play'){playing=!playing;if(playing)cycle=phase*.68;panel();return}
    else if(cmd==='speed'){speed=speed===1?.5:speed===.5?.25:1;panel();return}
    else if(cmd==='nerve')nerve=!nerve;
    else if(cmd==='all')all=true;
    else if(cmd==='context')context=!context;
    else if(cmd.startsWith('side'))side=i;
    else if(cmd.startsWith('region'))region=i;
    else if(cmd.startsWith('layer')){all=false;layer=i}
    else if(cmd.startsWith('joint')){action=actions.findIndex(a=>a[0]===Object.keys(joints)[i]);resetMotion()}
    else if(cmd.startsWith('move')){action=i;resetMotion()}
    rebuild();
  };
  ui.oninput=e=>{
    if(workout)return workout.input(e.target.value);
    playing=false;phase=Number(e.target.value)/1000;dirty=true;
    ui.querySelector('[data-do=play]').textContent='播放';
  };
  const resize=()=>{fit=true};
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  window.studyBack=()=>{
    if(mode>=0){close();return true}
    if(document.querySelector('[role=dialog],.detail-sheet,.search-panel')){
      document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return true;
    }
    return false;
  };
  const keydown=e=>{if(e.key==='Escape'&&mode>=0)close()};
  window.addEventListener('keydown',keydown);
  return {
    frame(){
      if(!shown&&ready())home();
      if(mode<0)return false;
      if(workout){workout.frame();return true}
      const now=performance.now(),dt=Math.min(.08,(now-last)/1000);last=now;
      if(fit)frameView();
      controls.update();
      if(playing){cycle=(cycle+dt*speed/3.6)%1;phase=cycle<.68?cycle/.68:cycle<.76?1:(1-cycle)/.24;dirty=true}
      if(!dirty)return true;
      if(mode===2){
        const t=phase;
        const deg=current()[2]+(current()[3]-current()[2])*(1-Math.cos(Math.PI*t))/2;
        pose(deg);
        ui.querySelector('input').value=Math.round(phase*1000);
        ui.querySelector('output').textContent=playing&&cycle>.76?'回位':Math.round(Math.abs(deg))+'°';
      }
      renderer.render(stage,camera);dirty=false;return true;
    },
    pick(e){
      if(workout)return workout.pick(e);
      if(mode<0)return false;
      const box=canvas.getBoundingClientRect();
      ray.setFromCamera({x:2*(e.clientX-box.left)/box.width-1,y:1-2*(e.clientY-box.top)/box.height},camera);
      const hits=ray.intersectObjects(items.filter(m=>m.key!=='ghost'),false);
      const hit=(mode===1&&nerve&&hits.find(h=>h.object.key==='overlay')||hits[0])?.object;
      items.forEach(m=>m.material=material(m===hit?'selected':m.key));
      if(hit){
        if(playing){playing=false;ui.querySelector('[data-do=play]').textContent='播放'}
        ui.querySelector('#study-tip').textContent=(title(hit.part.name)||hit.part.name)+(hit.key==='main'?' · 主力肌':hit.key==='aid'?' · 协同肌':'');
      }
      dirty=true;return true;
    },
    dispose(){
      workout?.dispose();clear();materials.forEach(m=>m.dispose());observer.disconnect();ui.remove();
      controls.removeEventListener('change',show);window.removeEventListener('keydown',keydown);delete window.studyBack;
    }
  };
}
