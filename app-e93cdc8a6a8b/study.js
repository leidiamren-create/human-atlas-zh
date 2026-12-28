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
  let marks,workout=null;const names=['神经','足底','关节','运动'];
  const rig=atlas.sex==='female'?{...joints,
    '肩':{...joints['肩'],center:[147,1390,-23]},
    '髋':{...joints['髋'],center:[101,891,-10]}}:joints;
  const current=()=>actions[action],joint=()=>rig[current()[0]];
  const show=()=>{dirty=true};
  controls.addEventListener('change',show);
  // The anchor is on the paused surface and follows camera rotation.
  let marker;
  function mark(point,name){
    marker?.node.remove();marker=null;
    if(!point)return;
    const node=document.createElement('div');
    node.className='study-pin';node.innerHTML='<i></i><span></span>';
    node.lastChild.textContent=name;
    ui.append(node);
    marker={node,point:point.clone()};
    projectMark();
  }
  function projectMark(){
    if(!marker)return;
    const {node,point}=marker;
    const p=point.clone().project(camera),w=canvas.clientWidth,h=canvas.clientHeight;
    const x=(1+p.x)*w/2,y=(1-p.y)*h/2;
    const card=ui.querySelector('#study-card').getBoundingClientRect();
    const head=ui.querySelector('#study-head').getBoundingClientRect();
    const wide=card.left>w*.45,end=wide?card.left-8:w,top=wide?0:head.bottom,bottom=wide?h:card.top;
    node.hidden=x<0||x>end||y<top||y>bottom||p.z>1||p.z< -1;
    if(node.hidden)return;
    const width=node.lastChild.offsetWidth;
    const right=x<end/2,dx=right?Math.min(45,end-x-width-6):Math.max(-45,6+width-x);
    const dy=y-top>54?-34:34;
    node.style.transform='translate('+x+'px,'+y+'px)';
    node.firstChild.style.cssText='width:'+Math.hypot(dx,dy)+'px;transform:rotate('+Math.atan2(dy,dx)+'rad)';
    node.lastChild.style.transform='translate('+(right?dx:dx-width)+'px,calc(-50% + '+dy+'px))';
  }
  function home(){
    ui.classList.remove('neural');
    ui.innerHTML='<nav id="study-tools" aria-label="专题浏览">'+names.map((name,i)=>button('<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[(i+1)%4]+'</svg>'+name,'mode'+i)).join('')+'</nav>';
    shown=true;
  }
  // Region IDs are shared with nerve_names.txt. Keep label anchors on real vertices.
  let labelTimer,view=1, annotations=true,selected=null,focus=false;
  const focusWidth={value:0};
  const regionNames=['全身','上肢','下肢','足趾','躯背','头颈','脊髓','手指','面部','前臂','小腿'];
  const nerveTitle=p=>p.zh||title(p.name)||p.name;
  const nerveKey=p=>nerveTitle(p).replace(/^[左右]/,'').replace(/（.*$/,'');
  const brain=p=>!p.nerveSource&&!/nerve|ganglion/i.test(p.name);
  const labelSets=[
    '面神经 副神经 臂丛根 肩胛背神经 肩胛上神经 腋神经 脊神经后根 肋间神经 胸背神经 桡神经 脊髓白质 马尾 正中神经 臀上神经 尺神经 坐骨神经 股后皮神经 腓总神经 胫神经 腓肠神经 腓浅神经',
    '臂丛根 肩胛上神经 腋神经 肩胛背神经 胸背神经 肌皮神经 桡神经 尺神经 正中神经 前臂后皮神经 前臂骨间后神经 尺神经手背支 桡神经指背支 尺神经深支',
    '臀上神经 股外侧皮神经 坐骨神经 股神经 股后皮神经 隐神经 腓总神经 胫神经 腓肠内侧皮神经 腓肠神经 腓深神经 腓浅神经',
    '足底内侧神经 足底外侧神经 足背内侧皮神经 足背中间皮神经 腓浅神经趾背支 腓深神经趾背支 足底内侧神经趾底固有支 足底外侧神经趾底固有支',
    '臂丛根 肩胛背神经 肩胛上神经 脊神经节 交感干 胸背神经 肋间神经 脊髓白质 脊神经后根 马尾 臀上神经',
    '面神经 三叉神经 前庭蜗神经 蜗神经 舌咽神经 舌下神经 颏神经 副神经 迷走神经',
    '脊髓·楔束 脊髓·薄束 脊髓后角 脊髓前角 脊髓白质 脊髓小脑后束 脊髓丘脑侧束 脊髓·皮质脊髓侧束',
    '正中神经掌支 尺神经手背支 尺神经深支 桡神经指背支 尺神经指背支 正中神经指掌侧总神经 尺神经指掌侧总神经 正中神经指掌侧固有支 尺神经指掌侧固有支',
    '面神经 眼神经 颏神经 颊神经 舌神经 上颌神经 下牙槽神经 舌下神经',
    '正中神经 尺神经 桡神经浅支 尺神经肌支 正中神经肌支 前臂骨间前神经 前臂骨间后神经 前臂后皮神经',
    '胫神经 隐神经 隐神经小腿内侧皮支 腓浅神经 腓深神经 腓肠神经 腓肠内侧皮神经'
  ];
  function neuralRole(p,context){
    const [lo,hi]=p.bounds;
    if(detail()){
      if((lo[0]+hi[0]>0)!==leftSide&&region!==8)return;
      const r=p.nerveRegion;
      const bone=p.system==='skeletal'&&context;
      let include=false;
      if(region===7)include=bone?lo[1]>.67&&hi[1]<.92&&Math.abs(lo[0]+hi[0])>.38:r===1&&lo[1]<.906;
      if(region===3)include=bone?hi[1]<.145:r===2&&lo[1]<.104;
      if(region===9)include=(bone?/radius$|ulna$/i.test(p.name):r===1)&&hi[1]>.90&&lo[1]<1.13;
      if(region===10)include=(bone?/tibia$|fibula$/i.test(p.name):r===2)&&hi[1]>.12&&lo[1]<.47;
      if(region===8)include=bone?lo[1]>1.45:r===5&&p.zh.startsWith(leftSide?'左':'右')&&/面神经|眼神经|颏神经|颊神经|舌神经|上颌神经|下牙槽神经|舌下神经|下颌|嗅神经/.test(p.zh);
      if(!include)return;
      if(bone)return 'ghost';
      return isBack(p)?'dorsal':/肌支|交通支|皮支/.test(nerveKey(p))?'branch':'nerve';
    }
    if(p.id==='FJ1312'||p.id==='FJ1363')return; // Use the branched ophthalmic meshes in this study.
    if(p.system==='skeletal'&&context){
      if(!region||region===6&&/vertebra/.test(p.name.toLowerCase())&&lo[1]>1.01||region===1&&/clavicle|humerus|scapula|ulna$|radius$|hand|finger|thumb|metacarpal|carpal/i.test(p.name)||
         region===2&&hi[1]<1.05&&Math.max(Math.abs(lo[0]),Math.abs(hi[0]))<.21||
         region===4&&lo[1]>.76&&hi[1]<1.56&&Math.max(Math.abs(lo[0]),Math.abs(hi[0]))<.185||
         region===5&&lo[1]>1.395)return 'ghost';
      return;
    }
    if(p.system!=='nervous')return;
    const k=nerveKey(p),r=p.nerveRegion??5;
    if(region===1&&r!==1)return;
    if(region===2&&r!==2)return;
    if(region===4&&r!==4&&r!==6&&!/肩胛|胸背|胸长|臀上|臂丛|肋间/.test(k))return;
    if(region===5&&(r!==5||lo[1]<1.31))return;
    if(region===6&&r!==6)return;
    if(brain(p))return 'brain';
    if(r===6)return 'cord';
    if(p.segmentEnds&&isBack(p))return 'dorsal';
    if(p.segmentEnds&&/支|皮神经|指掌侧|趾底/.test(k))return 'branch';
    return 'nerve';
  }
  let piece=null,partIndex=-1,leftSide=true;
  const detail=()=>region===3||region>=7;
  const isBack=p=>/指背|手背|趾背|足背|前臂后|骨间后|小腿外侧|腓肠/.test(nerveKey(p));
  const segmentCount=p=>p?.segmentEnds?.length||1;
  function neuralPanel(){
    const list=items.filter(m=>m.key!=='ghost'&&m.key!=='brain').sort((a,b)=>nerveKey(a.part).localeCompare(nerveKey(b.part),'zh-CN'));
    const labels=region===3?['足背','足底','侧面']:region===7?['手掌','手背','侧面']:['正面','背面','侧面'];
    const areas=ids=>ids.map(i=>button(regionNames[i],'region'+i,i===region)).join('');
    const top='<div class="row">'+areas([0,5,4,6,1,2])+'</div>'+
      '<div class="row zooms"><b>细分支</b>'+areas([8,9,7,10,3])+'</div>'+
      '<div class="row">'+group(labels,'orient',view)+(detail()?button(leftSide?'左侧 ⇄':'右侧 ⇄','flip'):'')+
      button('名称','annotate',annotations)+button('骨骼','context',context)+'</div>';
    const bottom='<div class="row"><select id="nerve-list" aria-label="查找当前区域神经"><option value="">查找神经 · '+list.length+' 项</option>'+
      list.map(m=>'<option value="'+m.part.id+'">'+nerveTitle(m.part)+(segmentCount(m.part)>1?' · '+segmentCount(m.part)+' 段':'')+'</option>').join('')+
      '</select>'+button('聚焦','focus')+button('清除','unpick')+'</div><div id="segments"></div>';
    return [top,bottom];
  }
  function removePiece(){
    if(!piece)return;
    stage.remove(piece);piece.geometry.dispose();piece=null;
  }
  function selectNerve(hit,index=-1,keepFocus=false){
    const reset=focus,ends=hit?.part.segmentEnds;
    removePiece();
    selected=hit||null;focus=keepFocus&&reset&&!!hit;
    partIndex=ends?.length>1?index:-1;
    if(partIndex>=0){
      // Copy just the chosen triangles. Never mutate the atlas mesh or its picking indices.
      const src=hit.geometry,geo=new Geometry();
      const ids=src.index.array.subarray(ends[index-1]||0,ends[index]);
      for(const name of ['position','normal']){
        const attr=src.attributes[name],arr=new attr.array.constructor(ids.length*3);
        ids.forEach((id,i)=>arr.set(attr.array.subarray(id*3,id*3+3),i*3));
        geo.setAttribute(name,new Attr(arr,3,attr.normalized));
      }
      geo.computeBoundingBox();
      piece=new Mesh(geo,material('highlight'));
      piece.renderOrder=9;stage.add(piece);
    }
    for(const obj of items){
      const active=obj===selected&&!piece;
      obj.visible=!focus||active;
      obj.material=material(active?'highlight':obj.key);
      obj.renderOrder=active?8:0;
    }
    const tip=ui.querySelector('#study-tip'),list=ui.querySelector('#nerve-list');
    if(!list)return;
    list.value=hit?.part.id||'';
    const steps=ui.querySelector('#segments');
    const count=segmentCount(hit?.part);
    steps.innerHTML=count>1?'<div class="row">'+button('整组','entire',!piece)+button('上一段','prev')+
      '<select id="segment-list" aria-label="选择模型分段"><option value="-1">逐段查看</option>'+
      ends.map((_,i)=>'<option value="'+i+'">第 '+(i+1)+' / '+count+' 段</option>').join('')+
      '</select>'+button('下一段','next')+'</div>':'';
    if(count>1)steps.querySelector('select').value=String(partIndex);
    tip.textContent=hit?nerveTitle(hit.part)+(hit.part.nerveSource?' · Z-Anatomy':' · BodyParts3D'):
      region===6?'脊髓 · 选择传导束或灰质结构查看':detail()?(leftSide?'左':'右')+regionNames[region]+' · 点选分支查看独立网格':'点选神经可逐段查看 · 细分支可直接放大';
    const focusButton=ui.querySelector('[data-do=focus]');
    focusButton.disabled=!hit;
    focusButton.textContent=focus?'全景':'聚焦';
    ui.querySelector('[data-do=unpick]').disabled=!hit;
    if(reset)fit=true;
    dirty=true;
  }
  function makeLabels(){
    const container=ui.querySelector('#atlas-labels');
    if(!container||!annotations||focus)return;
    let names=labelSets[region].split(' ');

    const box=ui.querySelector('#study-head').getBoundingClientRect(),card=ui.querySelector('#study-card').getBoundingClientRect();
    const w=canvas.clientWidth,h=canvas.clientHeight,wide=card.left>w*.45;
    const y0=wide?10:box.bottom+9,y1=wide?h-10:card.top-9,end=wide?card.left-5:w;
    const count=Math.min(Math.floor((y1-y0)/32),end<430?6:10);
    const labels=[[],[]];
    camera.updateMatrixWorld();
    for(const name of names){
      const group=items.filter(m=>nerveKey(m.part)===name);
      if(!group.length)continue;
      const wantRight=labels[0].length>labels[1].length;
      const obj=group.find(m=>(m.geometry.boundingBox.getCenter(new Vector()).project(camera).x>2*(end/2)/w-1)===wantRight)||group[0];
      const geo=obj.geometry,attr=geo.attributes.position;
      const target=geo.boundingBox.getCenter(new Vector());
      let anchor=new Vector(),best=Infinity;
      for(let i=0;i<attr.count;i+=7){
        const p=new Vector().fromBufferAttribute(attr,i),d=p.distanceToSquared(target);
        if(d<best){anchor=p;best=d}
      }
      anchor.project(camera);
      const x=(1+anchor.x)*w/2,y=(1-anchor.y)*h/2;
      const right=x>end/2?1:0;
      if(x<40||x>end-40||y<y0||y>y1||anchor.z>1)continue;
      labels[right].push({x,y,name,id:obj.part.id});
    }
    let html='';
    for(const [side,rows] of labels.entries()){
      rows.sort((a,b)=>a.y-b.y);
      let last=y0-18;
      const n=Math.min(count,rows.length);
      for(let i=0;i<n;i++){
        const {x,y,name,id}=rows[n===1?0:Math.round(i*(rows.length-1)/(n-1))];
        const top=Math.min(y1-10-30*(n-i-1),Math.max(last+30,y,y0+10));
        last=top;
        const short=name.replace('脊髓·','');
        const width=Math.max(42,Math.min(region===3?78:160,short.length*11+12));
        const left=side?end-width-3:3;
        const edge=side?left:left+width;
        if((side?edge-x:x-edge)<4)continue;
        html+='<svg class="lead" width="'+w+'" height="'+h+'" aria-hidden="true"><path d="M'+x+' '+y+' L'+edge+' '+top+'"/><circle cx="'+x+'" cy="'+y+'" r="2.3"/></svg>'+
          '<button data-nerve="'+id+'" style="top:'+(top-13)+'px;left:'+left+'px;width:'+width+'px">'+short+'</button>';
      }
    }
    container.innerHTML=html;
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
      [top,bottom]=neuralPanel();
    }
    ui.classList.toggle('neural',mode===0);
    ui.innerHTML=(mode===0?'<div id="atlas-labels"></div>':'')+'<section id="study-head"><header>'+button('‹ 返回','back')+'<strong>'+['神经走行','足底肌群','关节动作'][mode]+'</strong>'+(marks&&mode<2?button('标注','marks',marks.active):'')+button('回正','fit')+'</header>'+top+'</section>'+
      '<section id="study-card"><div id="study-tip" aria-live="polite">'+(mode===2?'左侧 · '+jointName+'关节'+move:mode===1?'从足底向上看':'金色 · 神经系统')+'　/　点按查看结构</div>'+bottom+
      '<small>'+(mode===2?'自动回位仅供重播 · 角度为相对参考姿势的变化量':mode===0?'按原模型分段，编号仅供浏览 · 粗细已增强':nerve?'神经叠加显示 · 粗细已增强':'拖动旋转 · 双指缩放 · 仅显示模型收录的足底肌')+'</small></section>';
    if(mode===0)selectNerve(null);
    dirty=true;
  }

  function clear(){
    mark();
    removePiece();
    for(const obj of items){
      stage.remove(obj);
      if(obj.dynamic)obj.geometry.dispose();
    }
    items.length=0;selected=null;focus=false;
  }
  function material(key){
    if(!materials.has(key)){
      const ghost=key==='ghost';
      const marked=key==='highlight';
      const data=new Material({color:ghost?0x94a4a8:key==='overlay'?0xf9b40d:marked?0x008987:key==='branch'?0xd94714:key==='dorsal'?0x8754af:key==='nerve'?0xc47b06:
        key==='brain'?0xc8ab8c:key==='cord'?0xd8c4a0:rgb[key],roughness:.74,side:2,
        transparent:ghost||marked,opacity:ghost?.18:1,depthTest:key!=='overlay'&&!marked,depthWrite:!ghost&&!marked});
      if(key==='nerve'||key==='branch'||key==='dorsal'||marked){
        data.onBeforeCompile=shader=>{
          shader.uniforms.atlasStroke=focusWidth;
          shader.vertexShader='uniform float atlasStroke;\n'+shader.vertexShader.replace('#include <begin_vertex>',
            'vec3 transformed = position + normal * (atlasStroke * '+(marked?'1.5 + 0.00012':'1.0')+');');
        };
        data.customProgramCacheKey=()=>key;
      }
      materials.set(key,data);
    }
    return materials.get(key);
  }
  function role(p){
    const name=p.name.toLowerCase(),bone=p.system==='skeletal',muscle=p.system==='muscular';
    const [lo,hi]=p.bounds;
    if(mode===0){
      return neuralRole(p,context);
    }else if(mode===1){
      if(hi[1]>.115||(side===0&&lo[0]<0)||(side===1&&hi[0]>0))return;
      if(muscle&&(all?layers.some(r=>r.test(name)):layers[layer].test(name)))return 'muscle';
      if(nerve&&/plantar nerve|calcaneal branches/.test(name))return 'overlay';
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
    const dir=new Vector(...(mode===2?joint().view:mode===1?[0,-1,.0001]:view===2?[detail()&&!leftSide?-1:1,.01,0]:region===3?[0,view===1?-1:1,.0001]:[0,.001,view===1?-1:1])).normalize();
    const right=new Vector().crossVectors(new Vector(0,1,0),dir).normalize();
    const up=new Vector().crossVectors(dir,right);
    const limits=[[Infinity,-Infinity],[Infinity,-Infinity],[Infinity,-Infinity]];
    const axes=[right,up,dir];
    for(const deg of (mode===2?[current()[2],(current()[2]+current()[3])/2,current()[3]]:[0])){
      if(mode===2)pose(deg);
      for(const obj of (mode===0&&focus&&selected?[piece||selected]:items)){
        obj.updateMatrix();
        if(obj.dynamic)obj.geometry.computeBoundingBox();
        let box=obj.geometry.boundingBox;
        if(mode===0&&detail()&&!focus){
          // A long trunk entering a local view must not pull the camera back to the shoulder or pelvis.
          const [x,y,z,dx,dy,dz]=({
            7:[.269,.824,.05,.06,.104,.052],3:[.108,.056,.022,.069,.065,.12],
            8:[.033,1.583,.031,.048,.092,.076],9:[.23,1.027,.001,.062,.15,.065],
            10:[.087,.292,-.04,.067,.206,.075]
          })[region];
          const cx=leftSide?x:-x;
          box={min:new Vector(cx-dx,y-dy,z-dz),max:new Vector(cx+dx,y+dy,z+dz)};
        }
        for(let i=0;i<8;i++){
          const p=new Vector((i&1?box.max:box.min).x,(i&2?box.max:box.min).y,(i&4?box.max:box.min).z).applyMatrix4(obj.matrix);
          axes.forEach((axis,k)=>{
            const q=p.dot(axis),l=limits[k];l[0]=Math.min(l[0],q);l[1]=Math.max(l[1],q);
          });
        }
        if(mode===0&&detail()&&!focus)break;
      }
    }
    controls.target.set(0,0,0);
    axes.forEach((axis,k)=>controls.target.addScaledVector(axis,(limits[k][0]+limits[k][1])/2));
    const [dx,dy,dz]=limits.map(([a,b])=>b-a);
    const distance=(mode===0&&focus?(region===6?.22:1.32):1.07)*h*Math.max(dx/Math.max(100,width),dy/Math.max(100,height))/(2*Math.tan(camera.fov*Math.PI/360))+dz*.32;
    camera.position.copy(controls.target).addScaledVector(dir,distance);
    camera.setViewOffset(w,h,(w-width)/2,wide?0:h/2-(head.bottom+card.top)/2,w,h);
    controls.update();fit=false;dirty=true;
  }
  function close(){
    marks?.leave();
    workout?.dispose();workout=null;
    if(mode===0)controls.minDistance=saved.min;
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
    const choice=e.target.closest('button')?.dataset;
    if(choice?.nerve)return selectNerve(items.find(m=>m.part.id===choice.nerve));
    const cmd=choice?.do;if(!cmd)return;
    if(workout)return workout.click(cmd);
    const i=Number(cmd.slice(-1));
    if(cmd==='marks'){marks?.toggle();return}
    if(cmd!=='annotate')marks?.cancel();
    if(cmd.startsWith('mode')){
      marks?.leave();
      saved={position:camera.position.clone(),target:controls.target.clone(),auto:controls.autoRotate,view:camera.view&&{...camera.view}};
      if(i===0){saved.min=controls.minDistance;controls.minDistance=.015}
      controls.autoRotate=false;document.body.classList.add('studying');mode=i;context=true;
      if(mode===3){
        workout=createWorkout({ui,atlas,meshes,Mesh,Material,Vector,Attr,Geometry,Cylinder,stage,renderer,camera,controls,title,close,button,mark,projectMark});
        return;
      }
      if(mode===2)resetMotion();
    }else if(cmd==='back')return close();
    else if(cmd==='fit'){fit=true;return}
    else if(cmd==='play'){mark();for(const m of items)m.material=material(m.key);playing=!playing;if(playing)cycle=phase*.68;panel();return}
    else if(cmd==='speed'){speed=speed===1?.5:speed===.5?.25:1;panel();return}
    else if(cmd==='flip'){leftSide=!leftSide}
    else if(['entire','prev','next'].includes(cmd)){
      const n=segmentCount(selected.part);
      const index=cmd==='entire'?-1:cmd==='next'?(partIndex+1)%n:(Math.max(0,partIndex)-1+n)%n;
      selectNerve(selected,index,true);return;
    }
    else if(cmd==='focus'){
      focus=!focus;fit=true;e.target.textContent=focus?'全景':'聚焦';
      for(const obj of items)obj.visible=!focus||(!piece&&obj===selected);
      return;
    }else if(cmd==='unpick'){selectNerve(null);return}
    else if(cmd.startsWith('orient')){
      view=i;fit=true;ui.querySelectorAll('[data-do^=orient]').forEach(b=>b.classList.toggle('chosen',b.dataset.do===cmd));return;
    }else if(cmd==='annotate'){
      annotations=!annotations;e.target.classList.toggle('chosen',annotations);dirty=true;return;
    }
    else if(cmd==='nerve')nerve=!nerve;
    else if(cmd==='all')all=true;
    else if(cmd==='context')context=!context;
    else if(cmd.startsWith('side'))side=i;
    else if(cmd.startsWith('region')){region=Number(cmd.slice(6));view=region===8?2:region===7||region===9?0:1}
    else if(cmd.startsWith('layer')){all=false;layer=i}
    else if(cmd.startsWith('joint')){action=actions.findIndex(a=>a[0]===Object.keys(joints)[i]);resetMotion()}
    else if(cmd.startsWith('move')){action=i;resetMotion()}
    rebuild();
  };
  ui.oninput=e=>{
    if(mode===0)return;
    if(workout)return workout.input(e.target.value);
    mark();for(const m of items)m.material=material(m.key);
    ui.querySelector("#study-tip").textContent="左侧 · "+current()[0]+"关节"+current()[1];
    playing=false;phase=Number(e.target.value)/1000;dirty=true;
    ui.querySelector('[data-do=play]').textContent='播放';
  };
  ui.onchange=e=>{if(e.target.id==='segment-list')return selectNerve(selected,Number(e.target.value),true);if(e.target.id==='nerve-list')selectNerve(items.find(m=>m.part.id===e.target.value))};
  const resize=()=>{fit=true};
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  window.studyBack=()=>{
    if(marks?.back())return true;
    if(mode>=0){close();return true}
    if(document.querySelector('[role=dialog],.detail-sheet,.search-panel')){
      document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return true;
    }
    return false;
  };
  const keydown=e=>{if(e.key==='Escape'&&!marks?.back()&&mode>=0)close()};
  window.addEventListener('keydown',keydown);
  return {
    bindMarks(tool){marks=tool},
    get mode(){return mode},
    markMeshes(){
      const active=items.filter(m=>m.visible&&m.key!=='ghost');
      if(piece){piece.part=selected.part;piece.key='nerve';active.unshift(piece)}
      return active;
    },
    markView(){
      return {mode,region,leftSide,view,context,layer,side,all,nerve,focus,id:selected?.part.id,partIndex};
    },
    // Rebuild the original region before the annotation camera is restored.
    recall(v){
      if(mode>=0)close();
      if(v.mode<0)return;
      ui.querySelector('[data-do=mode'+v.mode+']').click();
      ({region,leftSide,view,context,layer,side,all,nerve}=v);
      rebuild();
      if(mode===0&&v.id){
        const item=items.find(m=>m.part.id===v.id);
        if(item){focus=!!v.focus;selectNerve(item,v.partIndex,true)}
      }
      frameView();
    },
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
      if(mode===0){
        focusWidth.value=Math.min(.0026,camera.position.distanceTo(controls.target)*(detail()?.75:.62)/canvas.clientHeight);
        const labels=ui.querySelector('#atlas-labels');
        if(!annotations||focus)labels.replaceChildren();
        else if(!labelTimer)labelTimer=setTimeout(()=>{
          labelTimer=null;
          if(mode===0)makeLabels();
        },80);
      }
      renderer.render(stage,camera);projectMark();if(mode<2)marks?.project();dirty=false;return true;
    },
    pick(e){
      if(workout)return workout.pick(e);
      if(mode<0)return false;
      const box=canvas.getBoundingClientRect();
      ray.setFromCamera({x:2*(e.clientX-box.left)/box.width-1,y:1-2*(e.clientY-box.top)/box.height},camera);
      const hits=ray.intersectObjects(items.filter(m=>m.visible&&m.key!=='ghost'),false);
      if(mode===0){
        let picked=hits.find(h=>['nerve','branch','dorsal','cord'].includes(h.object.key));
        if(!picked){
          for(const [x,y] of [[3,0],[-3,0],[0,3],[0,-3],[5,4],[-5,-4],[5,-4],[-5,4]]){
            ray.setFromCamera({x:2*(e.clientX+x-box.left)/box.width-1,y:1-2*(e.clientY+y-box.top)/box.height},camera);
            picked=ray.intersectObjects(items.filter(m=>m.visible&&['nerve','branch','dorsal'].includes(m.key)),false)[0];
            if(picked)break;
          }
        }
        if(focus)return true;
        const hit=picked||hits[0];
        const segment=hit?.object.part.segmentEnds?.findIndex(end=>hit.faceIndex*3<end);
        selectNerve(hit?.object,segment);return true;
      }
      const surface=mode===1&&nerve&&hits.find(h=>h.object.key==='overlay')||hits[0];
      const hit=surface?.object;
      mark(surface?.point,hit&&(hit.part.zh||title(hit.part.name)||hit.part.name));
      if(!hit)ui.querySelector('#study-tip').textContent=mode===1?'从足底向上看':'左侧 · '+current()[0]+'关节'+current()[1];
      items.forEach(m=>m.material=material(m===hit?'selected':m.key));
      if(hit){
        if(playing){playing=false;ui.querySelector('[data-do=play]').textContent='播放'}
        ui.querySelector('#study-tip').textContent=(title(hit.part.name)||hit.part.name)+(hit.key==='main'?' · 主力肌':hit.key==='aid'?' · 协同肌':'');
      }
      dirty=true;return true;
    },
    dispose(){
      clearTimeout(labelTimer);workout?.dispose();clear();materials.forEach(m=>m.dispose());observer.disconnect();ui.remove();
      controls.removeEventListener('change',show);window.removeEventListener('keydown',keydown);delete window.studyBack;
    }
  };
}
