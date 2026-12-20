// Whole-body kinematics. Metres, +Y cranial, +Z anterior, +X anatomical left.
// Roles are qualitative. The colour envelope illustrates phases, not EMG.
const core=/rectus abdominis|abdominal oblique|external oblique|internal oblique|transversus abdominis/;
const quad=/rectus femoris|vastus/;
const back=/iliocostalis|longissimus thoracis|spinalis thoracis|multifid/;
const plans=[
 {name:'深蹲',view:[1,.18,.52],stages:['站立','下蹲','蹲底','起身'],
  cues:['腹肌与竖脊肌共同稳定躯干。','股四头肌和臀大肌离心控制屈膝、屈髋。','膝髋短暂停留，伸肌维持张力。','股四头肌伸膝，臀大肌伸髋，身体回到站姿。'],
  groups:[['股四头肌、臀大肌',[quad,/gluteus maximus/]],['大收肌、比目鱼肌',[/adductor magnus|soleus/]],['腹肌、竖脊肌、臀中肌',[core,back,/gluteus medius/]]]},
 {name:'俯卧撑',view:[1,.18,.45],stages:['支撑','下放','低位','推起'],
  cues:['前锯肌稳定肩胛，腹肌与臀肌保持躯干平直。','胸大肌与肱三头肌离心控制胸部下降。','胸部接近支撑面，肩带和腰腹继续稳定身体。','胸大肌使上臂水平内收，肱三头肌伸肘。'],
  groups:[['胸大肌、肱三头肌',[/pectoralis major|triceps brachii/]],['三角肌前束、前锯肌',[/clavicular part of .*deltoid|serratus anterior/]],['腹肌、臀大肌、股四头肌',[core,/gluteus maximus/,quad]]]},
 {name:'引体向上',view:[.52,.09,-1],stages:['悬垂','上拉','高位','回落'],
  cues:['手指屈肌维持握力，肩胛周围肌群参与稳定。','背阔肌带动上臂内收，肘屈肌协同上拉。','屈肘肌与背阔肌维持张力，肩胛向脊柱靠拢。','背阔肌和肘屈肌离心控制身体回落。'],
  groups:[['背阔肌、肱二头肌、肱肌',[/latissimus dorsi|biceps brachii|\bbrachialis\b/]],['大圆肌、肱桡肌、斜方肌中下束',[/teres major|brachioradialis|(?:transverse|ascending) part of .*trapezius/]],['指屈肌、腹肌、冈下肌',[/flexor digitorum (profundus|superficialis)|infraspinatus/,core]]]}
];
const roleNames=['主力','协同','稳定'];
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>x*x*(3-2*x);
export function phaseAt(t){
  const k=t<.08||t>=.94?0:t<.46?1:t<.56?2:3;
  return [k,k===0?0:k===2?1:ease(k===1?(t-.08)/.38:(.94-t)/.38)];
}

function skeleton(V,Q,M,female){
  const hipWidth=female?.101:.091,shoulderWidth=female?.147:.166;
  const vec=(...p)=>new V(...p), rot=(axis,a)=>new Q().setFromAxisAngle(axis,a);
  const X=vec(1,0,0),Z=vec(0,0,1),up=vec(0,1,0);
  const bones=Array.from({length:22},()=>new M());
  function place(i,from,to,q){
    bones[i].makeRotationFromQuaternion(q).setPosition(to.clone().sub(from.clone().applyQuaternion(q)));
  }
  function align(start,end,a,b,initial=new Q()){
    const rest=end.clone().sub(start).applyQuaternion(initial).normalize();
    return new Q().setFromUnitVectors(rest,b.clone().sub(a).normalize()).multiply(initial);
  }
  // Solve the elbow circle for a pinned palm or fixed bar.
  function elbowAt(a,b,pole,len1,len2){
    const n=b.clone().sub(a),d=n.length();n.normalize();
    const x=(d*d+len1*len1-len2*len2)/(2*d);
    const h=Math.sqrt(Math.max(0,len1*len1-x*x));
    return a.clone().addScaledVector(n,x).addScaledVector(pole.addScaledVector(n,-n.dot(pole)).normalize(),h);
  }
  function pose(id,t){
    const squat=id===0,push=id===1,pull=id===2;
    const tilt=squat?.035+.59*t:push?1.261+.27*t:-.08*t;
    const torso=rot(X,tilt),hip=vec(0,.89,-.017),neck=vec(0,1.485,-.035);
    let root;
    for(const s of [1,-1]){
      const j=s===1?2:12;
      const A=vec(s*.074,.072,-.023),K=vec(s*.077,.454,-.017),H=vec(s*hipWidth,.89,-.017);
      const S=vec(s*shoulderWidth,1.39,-.025),E=vec(s*.215,1.116,-.031),W=vec(s*.254,.887,.024);
      let a,k,h,foot=new Q();
      if(squat){
        a=vec(s*.152,.072,-.023);
        const shin=.045+.51*t,thigh=.055+1.37*t;
        k=a.clone().add(vec(s*.006,.382*Math.cos(shin),.382*Math.sin(shin)));
        h=k.clone().add(vec(s*(hipWidth-.158),.431*Math.cos(thigh),-.431*Math.sin(thigh)));
      }else if(push){
        a=vec(s*.105,.151,0);
        k=a.clone().add(K.clone().sub(A).applyQuaternion(torso));
        h=k.clone().add(H.clone().sub(K).applyQuaternion(torso));
        foot=rot(X,1.43);
      }else{
        h=vec(s*hipWidth,.946+.457*t,-.035-.018*t);
        k=h.clone().add(K.clone().sub(H).applyQuaternion(rot(X,.09)));
        a=k.clone().add(A.clone().sub(K).applyQuaternion(rot(X,.23)));
        foot=rot(X,.18);
      }
      root=h.clone().sub(vec(s*hipWidth,0,0));
      place(0,hip,root,torso);
      const trunk=p=>p.clone().applyMatrix4(bones[0]);
      place(1,neck,trunk(neck),rot(X,squat?tilt*.35:push?tilt-.09:tilt));
      const femur=align(H,K,h,k),tibia=align(K,A,k,a);
      place(j,H,h,femur);place(j+1,K,k,tibia);place(j+2,A,a,foot);
      place(j+3,K,k,femur.clone().slerp(tibia,.45));
      const sh=trunk(S);
      let el,wr,hand;
      if(squat){
        el=sh.clone().add(vec(s*.034,-.035,.274));
        wr=el.clone().add(vec(-s*.068,.047,.224));
      }else{
        wr=push?vec(s*.267,.043,1.251):vec(s*.347,1.928,.094);
        el=elbowAt(sh,wr,push?vec(s*.66,0,-1):vec(s*(1-.54*t),-1.2*t,-.48),S.distanceTo(E),E.distanceTo(W));
      }
      const arm=align(S,E,sh,el,pull?rot(Z,s*1.65):squat?rot(X,-1.35):new Q());
      const fore=align(E,W,el,wr,pull?rot(Z,s*2.65):arm);
      if(push)hand=rot(X,-1.78).multiply(rot(up,Math.PI));
      else if(pull)hand=rot(Z,Math.PI);
      else hand=fore.clone();
      place(j+4,S,sh,arm);place(j+5,E,el,fore);place(j+6,W,wr,hand);
      const knuckle=vec(s*.26,.806,.04);
      place(j+7,knuckle,knuckle.clone().applyMatrix4(bones[j+6]),pull?rot(X,-1.65).multiply(hand):hand);
      const tip=vec(s*.26,.765,.059);
      place(j+8,tip,tip.clone().applyMatrix4(bones[j+7]),pull?rot(X,-2.82).multiply(hand):hand);
      const shoulderBlade=vec(s*.06,1.35,-.078);
      place(j+9,shoulderBlade,trunk(shoulderBlade),torso.clone().multiply(rot(Z,s*(pull?.46-.44*t:push?.10*(1-t):.12))));
    }
    return bones;
  }
  return {pose,bones};
}

// Build one indexed draw for all visible parts. Two transforms per vertex
// keep long muscles continuous where they cross a moving joint.
function bindPart(p){
  const n=p.name.toLowerCase(), [lo,hi]=p.bounds;
  const j=(lo[0]+hi[0]>=0)?2:12;
  const fixed=k=>()=>[k,k,0];
  const mix=(a,b,t)=>[a,b,ease(clamp(t))];
  if(/patella$/.test(n))return fixed(j+3);
  if(/femur$/.test(n))return fixed(j);
  if(/ (tibia|fibula)$/.test(n))return fixed(j+1);
  if(hi[1]<.14)return fixed(j+2);
  if(/humerus$/.test(n))return fixed(j+4);
  if(/ (ulna|radius)$/.test(n))return fixed(j+5);
  if(/scapula$/.test(n))return fixed(j+9);
  if(hi[1]<.91&&Math.max(Math.abs(lo[0]),Math.abs(hi[0]))>.19){
    if(/finger/.test(n))return (x,y)=>y>.78?mix(j+6,j+7,(.818-y)/.034):mix(j+7,j+8,(.781-y)/.035);
    if(/thumb/.test(n))return fixed(j+6);
    return fixed(j+6);
  }
  if(/latissimus/.test(n))return (x,y)=>mix(0,j+4,(y-1.224)/.14*clamp((Math.abs(x)-.09)/.057));
  if(/pectoralis major|teres major|teres minor|infraspinatus|subscapularis|supraspinatus|deltoid/.test(n))
    return (x,y)=>mix(/spinatus|deltoid|teres |subscapularis/.test(n)?j+9:0,j+4,
       /deltoid/.test(n)?(1.425-y)/.125:(Math.abs(x)-.092)/.084);
  if(/trapezius|rhomboid|serratus anterior|pectoralis minor|clavicle/.test(n))
    return (x,y)=>mix(0,j+9,(Math.abs(x)-.04)/.12*clamp((y-1.2)/.14));
  if(/brachii|brachialis|coracobrachialis|brachioradialis|carpi|pronator|supinator|palmaris|pollicis|anconeus|extensor indicis|extensor digiti minimi|extensor digitorum$|digitorum (profundus|superficialis)|of .*hand/.test(n))
    return (x,y)=>y>1.24?mix(j+4,j+9,(y-1.29)/.112):y>.978?mix(j+4,j+5,(1.17-y)/.11):mix(j+5,j+6,(.91-y)/.06);
  if(/gluteus/.test(n))return (x,y)=>mix(0,j,(.885-y)/.145);
  if(/iliacus|psoas|adductor (magnus|brevis|longus|minimus)|femoris|vastus|sartorius|pectineus|obturator|gemell|piriformis|gracilis|semitendinosus|semimembranosus|tensor fascia|iliotibial|quadratus femoris/.test(n)||hi[1]<.80)
    return (x,y)=>y>.67?mix(0,j,(.923-y)/.143):y>.27?mix(j,j+1,(.523-y)/.13):mix(j+1,j+2,(.111-y)/.072);
  if(lo[1]>1.465||/masseter|pterygoid|mentalis|risorius|zygomatic|labii|anguli oris|orbicularis|buccinator/.test(n))return fixed(1);
  if(hi[1]>1.48)return (x,y)=>mix(0,1,(y-1.435)/.087);
  return fixed(0);
}

function assemble(atlas,meshes,Geometry,Attr){
  const entries=[];let vertices=0,indices=0;
  for(const [i,p] of atlas.parts.entries()){
    if(/papillary muscle/i.test(p.name))continue;
    if(!['skeletal','muscular'].includes(p.system)&&!/calcaneal tendon|iliotibial tract/i.test(p.name))continue;
    entries.push({p,i,offset:vertices});
    vertices+=p.vertexCount;indices+=p.indexCount;
  }
  const geo=new Geometry(),xyz=new Float32Array(vertices*3),norm=new Int16Array(vertices*3);
  const skin=new Float32Array(vertices*4),roles=new Float32Array(vertices),idx=new Uint32Array(indices);
  let first=0;
  for(const [id,{p,i,offset}] of entries.entries()){
    const src=meshes[i].geometry;
    xyz.set(src.attributes.position.array,offset*3);norm.set(src.attributes.normal.array,offset*3);
    const link=bindPart(p);
    for(let k=offset;k<offset+p.vertexCount;k++){
      const [a,b,w]=link(xyz[3*k],xyz[3*k+1]);
      skin[k*4]=a;skin[k*4+1]=b;skin[k*4+2]=w;skin[k*4+3]=id+1;
    }
    for(const v of src.index.array)idx[first++]=offset+v;
  }
  geo.setAttribute('position',new Attr(xyz,3));geo.setAttribute('normal',new Attr(norm,3,true));
  geo.setAttribute('links',new Attr(skin,4));geo.setAttribute('effort',new Attr(roles,1));
  geo.setIndex(new Attr(idx,1));
  function assign(plan){
    for(const item of entries){
      const {p,offset}=item;
      const group=plan.groups.findIndex(([,rx])=>rx.some(r=>r.test(p.name.toLowerCase())));
      item.role=p.system==='muscular'?group+1:-1;
      roles.fill(item.role,offset,offset+p.vertexCount);
    }
    geo.attributes.effort.needsUpdate=true;
  }
  return {geo,entries,assign};
}

function lighting(mat,uniforms){
  mat.customProgramCacheKey=()=>'workout-v1';
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader='attribute vec4 links; attribute float effort; uniform mat4 rig[22]; varying vec2 partInfo;\n'+shader.vertexShader
      .replace('#include <beginnormal_vertex>',
       '#include <beginnormal_vertex>\nmat4 poseMat = rig[int(links.x)]*(1.0-links.z)+rig[int(links.y)]*links.z; objectNormal=normalize(mat3(poseMat)*objectNormal); partInfo=vec2(effort,links.w);')
      .replace('#include <begin_vertex>','vec3 transformed=(poseMat*vec4(position,1.0)).xyz;');
    shader.fragmentShader='varying vec2 partInfo;uniform vec3 loadLevel;uniform float focusRole, picking, marked;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',[
       '#include <color_fragment>',
       'float role=partInfo.x;',
       'if(focusRole>0.5 && role> -0.5 && abs(focusRole-role)>.4)discard;',
       'if(picking>1.5){float z=floor(gl_FragCoord.z*16777215.0);gl_FragColor=vec4(mod(z,256.),mod(floor(z/256.),256.),floor(z/65536.),255.)/255.;return;}',
       'if(picking>.5){gl_FragColor=vec4(mod(partInfo.y,256.),floor(partInfo.y/256.),0.,255.)/255.;return;}',
       'vec3 base=role<-.5 ? vec3(.72,.63,.48) : vec3(.395,.274,.255);',
       'if(role>.5 && role<1.5)base=mix(base,vec3(.96,.043,.022),loadLevel.r);',
       'if(role>1.5 && role<2.5)base=mix(base,vec3(1.,.405,.018),loadLevel.g);',
       'if(role>2.5)base=mix(base,vec3(.008,.46,.415),loadLevel.b);',
       'diffuseColor.rgb=abs(marked-partInfo.y)<.4?vec3(.12,.39,.94):base;'
      ].join('\n'));
  };
}
export function createWorkout({ui,atlas,meshes,Mesh,Material,Vector,Attr,Geometry,Cylinder,stage,renderer,camera,controls,title,close,button,mark,projectMark}){
  const surface=assemble(atlas,meshes,Geometry,Attr);
  const {pose,bones}=skeleton(Vector,camera.quaternion.constructor,camera.matrix.constructor,atlas.sex==='female');
  const uniforms={rig:{value:bones},loadLevel:{value:new Vector()},focusRole:{value:0},marked:{value:0},picking:{value:0}};
  const mat=new Material({side:2,roughness:.69});
  lighting(mat,uniforms);
  const body=new Mesh(surface.geo,mat);
  body.frustumCulled=false;
  const bar=new Mesh(new Cylinder(.017,.017,1.04,24),new Material({color:0x3b545b,metalness:.54,roughness:.38}));
  bar.rotation.z=Math.PI/2;bar.position.set(0,2.012,.069);
  stage.add(body,bar);
  const canvas=renderer.domElement;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let id=0,time=0,speed=1,playing=!reduced,last=0,dirty=true,fit=true,view=0,step=-1;
  const $=s=>ui.querySelector(s),draw=()=>{dirty=true},resize=()=>{fit=true;dirty=true};
  controls.addEventListener('change',draw);
  const observe=new ResizeObserver(resize);observe.observe(canvas);
  const control=(c)=>$('[data-do="'+c+'"]');
  function panel(){
    ui.classList.add('workout');
    ui.innerHTML='<section id="study-head"><header>'+button('‹ 返回','exit')+'<strong>全身运动</strong>'+button('换视角','angle')+'</header><div class="row">'+
      plans.map((plan,i)=>button(plan.name,'plan'+i,i===id)).join('')+'</div></section>'+
      '<section id="study-card"><div class="row steps">'+plans[id].stages.map((s,i)=>button(s,'step'+i)).join('')+'</div>'+
      '<div class="playrow">'+button(playing?'暂停':'播放','go')+'<input aria-label="整组动作进度" type="range" min="0" max="1000" value="0">'+button(speed+'×','rate')+'</div>'+
      '<div class="cue"></div><div class="efforts">'+plans[id].groups.map(([name],i)=>button('<i></i><b>'+roleNames[i]+'</b><span>'+name+'</span>','role'+(i+1))).join('')+'</div>'+
      '<small>点按肌群筛选 · 点模型查名称 · 颜色示意分工，非肌电测量</small></section>';
    observe.observe($('#study-card'));observe.observe($('#study-head'));
    step=-1;bar.visible=id===2;surface.assign(plans[id]);resize();
  }
  function focus(r){
    uniforms.focusRole.value=r;
    for(let n=1;n<=3;n++)control('role'+n).setAttribute('aria-pressed',n===r?'true':'false');
    clearPick();draw();
  }
  function clearPick(){mark();uniforms.marked.value=0;step=-1}
  function play(v){playing=v;control('go').textContent=v?'暂停':'播放';draw()}
  function click(cmd){
    const n=Number(cmd.slice(-1));
    if(cmd==='exit'){close();return}
    if(cmd.startsWith('plan')){
      id=n;view=0;time=0;playing=!reduced;panel();focus(0);
    }else if(cmd.startsWith('step')){
      clearPick();time=[.02,.29,.51,.76][n];play(false);
    }else if(cmd.startsWith('role'))focus(uniforms.focusRole.value===n?0:n);
    else if(cmd==='rate'){speed=speed===1?.5:speed===.5?.25:1;control('rate').textContent=speed+'×'}
    else if(cmd==='go'){clearPick();play(!playing)}
    else if(cmd==='angle'){view=(view+1)%4;resize()}
  }
  function frameView(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const head=$('#study-head').getBoundingClientRect(),card=$('#study-card').getBoundingClientRect();
    const wide=matchMedia('(orientation:landscape) and (max-height:620px)').matches;
    const width=wide?card.left-10:w,height=wide?h:card.top-head.bottom;
    const directions=[plans[id].view,[0,.09,1],[1,.1,.01],[0,.09,-1]];
    const dir=new Vector(...directions[view]).normalize();
    const targets=[[0,.85,.09],[0,.36,.735],[0,1.045,0]];
    const right=new Vector().crossVectors(new Vector(0,1,0),dir).normalize();
    const up=new Vector().crossVectors(dir,right);
    controls.target.set(...targets[id]);
    // Fit the whole cycle, so motion never drives the camera zoom.
    let distance=0;
    const locations=surface.geo.attributes.position.array,links=surface.geo.attributes.links.array;
    const point=new Vector(),other=new Vector();
    const measure=p=>{
      p.sub(controls.target);
      const ratio=Math.max(Math.abs(p.dot(right))/width,Math.abs(p.dot(up))/Math.max(90,height));
      distance=Math.max(distance,p.dot(dir)+ratio*h*1.065/Math.tan(camera.fov*Math.PI/360));
    };
    for(const t of [0,.5,1]){
      pose(id,t);
      for(let k=0;k<links.length/4;k+=35){
        point.fromArray(locations,k*3);
        other.copy(point).applyMatrix4(bones[links[4*k+1]]);
        point.applyMatrix4(bones[links[4*k]]).lerp(other,links[4*k+2]);
        measure(point);
      }
    }
    if(id===2)for(const x of [-.52,.52])measure(new Vector(x,2.03,.07));
    camera.position.copy(controls.target).addScaledVector(dir,distance);
    camera.setViewOffset(w,h,(w-width)/2,wide?0:h/2-(head.bottom+card.top)/2,w,h);
    controls.update();dirty=true;fit=false;
  }
  function frame(){
    const now=performance.now(),dt=Math.min(.12,(now-last)/1000);last=now;
    if(fit)frameView();
    controls.update();
    if(playing){time=(time+dt*speed/5.6)%1;dirty=true}
    if(!dirty)return;
    const [k,t]=phaseAt(time);
    pose(id,t);
    if(step!==k){
      step=k;
      for(let i=0;i<4;i++)control('step'+i).classList.toggle('chosen',i===k);
      if(!uniforms.marked.value)$('.cue').textContent=plans[id].cues[k];
    }
    $('input').value=Math.round(time*1000);
    const effort=Math.sqrt(t);
    uniforms.loadLevel.value.set(.32+.68*effort,.38+.57*effort,id===1?.86:.68+.17*effort);
    renderer.render(stage,camera);projectMark();dirty=false;
  }
  // Pick the actual deformed surface, not its original standing-pose bounds.
  function pick(e){
    const gl=renderer.getContext(),rect=canvas.getBoundingClientRect(),pixel=new Uint8Array(4);
    const x=Math.floor((e.clientX-rect.left)*canvas.width/rect.width),y=Math.floor((e.clientY-rect.top)*canvas.height/rect.height);
    uniforms.picking.value=1;
    try{
      renderer.render(stage,camera);
      gl.readPixels(x,canvas.height-y-1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
    }finally{uniforms.picking.value=0;dirty=true}
    const code=pixel[0]+256*pixel[1];
    const item=surface.entries[code-1];
    if(!item||pixel[2]){clearPick();return true}
    // Reconstruct the tapped world point from the same deformed pose, once per tap.
    uniforms.picking.value=2;
    try{
      renderer.render(stage,camera);
      gl.readPixels(x,canvas.height-y-1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
    }finally{uniforms.picking.value=0}
    const z=(pixel[0]+256*pixel[1]+65536*pixel[2])/16777215;
    mark(new Vector(2*(x+.5)/canvas.width-1,1-2*(y+.5)/canvas.height,2*z-1).unproject(camera),
      item.p.zh||title(item.p.name)||item.p.name);
    uniforms.marked.value=code;play(false);
    $('.cue').textContent=(item.p.zh||title(item.p.name)||item.p.name)+' · '+(roleNames[item.role-1]|| (item.role<0?'支撑结构':'其他肌肉'));
    return true;
  }
  panel();
  return {frame,pick,click,input:v=>{clearPick();time=Number(v)/1000;play(false)},dispose(){
    observe.disconnect();controls.removeEventListener('change',draw);
    stage.remove(body,bar);surface.geo.dispose();mat.dispose();bar.geometry.dispose();bar.material.dispose();
    ui.classList.remove('workout');
  }};
}
