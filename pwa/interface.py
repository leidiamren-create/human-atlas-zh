"""Small, checked integration points for the pinned React / Three.js bundle."""
def upgrade(code):
    def sub(old,new):
        nonlocal code
        assert code.count(old)==1, old
        code=code.replace(old,new)

    def section(start,end,new):
        nonlocal code
        assert code.count(start)==1 and code.count(end)==1, (start,end)
        a=code.index(start)
        b=code.index(end,a)
        code=code[:a]+new+code[b:]

    # Preserve the existing search, descriptions, provenance, system switches and view controls.
    sub('var bS={layerPreset:', 'var bS={faded:[],steps:[],multi:false,zoomed:false,layerPreset:')
    sub('layerPreset:n,hidden:[],hideHistory:[]','layerPreset:n,zoomed:false,spread:false,multi:false')
    sub('selected:[],isolate:!1,layerPreset:void 0','selected:[],isolate:!1,zoomed:false,peel:false,layerPreset:void 0')
    sub('i(t=>F(t,e.elements))','i(t=>AtlasUI.search(F(t,e.elements)))')
    sub('i(t=>({...t,selected:[e],isolate:!1,rotate:!1}))','i(t=>AtlasUI.choose(t,e))')
    sub('i(t=>M(t,[e]))','i(t=>AtlasUI.change(t,[e],"hide",H(x.get(e)?.name)||x.get(e)?.name))')
    sub('r.peel?ae(e):K(e)','e==null?(f(false),u(null),i(AtlasUI.clear)):r.peel?ae(e):K(e)')
    sub('f(!1),u(t=>t===e?null:e)','u(t=>t===e?null:e)')
    sub('切换预设或单独系统会合拢模型，并清除单件隐藏、撤销记录和隔离；系统开关可继续独立调整。','切换预设会合拢模型并保留手动隐藏与透明记录。可逐步撤销，或点恢复一次还原手动改动。')
    sub('te=y?(muscleNote(y.name)??S(y.name)):null','te=r.multi&&L?(muscleNote(L.name)??S(L.name)):y?(muscleNote(y.name)??S(y.name)):null')
    sub('0.6.2 神经专题','0.7.0 新增随动标注、多选、透明与逐步撤销。神经专题')
    sub('view:`three-quarter`,rotate:!1,reset:0','view:`front`,rotate:!1,reset:0')
    sub('className:`studio`','className:"studio atlas-ui"')
    start='(0,Y.jsxs)(`section`,{className:`whole-layer-browser glass`'
    section(start,'(0,Y.jsxs)(`section`,{className:`layers-panel glass',
        'AtlasUI.layers(Y,{r,i,R,B,z,se,l,j}),')
    section('(0,Y.jsxs)(`details`,{className:`peel-toolbar glass`','a<100&&!s&&','')
    a=code.index('(0,Y.jsxs)(`details`,{className:`technical-details`')
    b=code.index('},`technical-${y?.id}`)',a)+len('},`technical-${y?.id}`)')
    tech=code[a:b]
    section('(0,Y.jsx)(Nd,{open:d&&I.length>0','(0,Y.jsx)(Nd,{open:p,onOpenChange:m',
        'AtlasUI.dock(Y,{r,i,y,te,I,b,f,u,q,K,info:'+tech+',label:U}),')
    sub('onClick:()=>{f(!1),u(null),m(!0)}','onClick:()=>{u(null),m(!0)}')
    sub('onClick:()=>i(t=>({...t,view:e,reset:t.reset+1,rotate:!1}))','onClick:()=>i(t=>({...t,view:e,reset:t.reset+1,rotate:!1,zoomed:false}))')
    sub('let be=new Vx,xe=-1,Se=', 'const inspect=AtlasUI.viewer({parts:e.parts,meshes:V,camera:b,controls:x,scene:y,canvas:v.domElement,Mesh:T_,Material:dx,Vector:Q,Box:Oh,label:U});let be=new Vx,xe=-1,Se=')
    sub('study.dispose(),me.disconnect()', 'inspect.dispose(),study.dispose(),me.disconnect()')
    sub('g?.peel!==i.peel','g?.peel!==i.peel||g?.faded!==i.faded||g?.zoomed!==i.zoomed')
    sub('L.set([o,s,c,+!!r(e)]','L.set([o,s,c,+(!!r(e)&&!gather.has(e.id))]')
    sub('let r=A(i),a=new Set(i.selected)','let gather=new Set(i.faded),r=A(i),a=new Set(i.selected)')
    sub('if(!t||!c(e.parts[n])||','if(!t||o.current.faded.includes(e.parts[n].id)||!c(e.parts[n])||')
    sub('r=a[0].distance,i=n','r=a[0].distance,i=n,inspect.hit(e.parts[n].id,a[0].point,t.position)')
    sub('i>=0&&(q.hidden=!0,s.current(e.parts[i].id))','i>=0?(q.hidden=!0,s.current(e.parts[i].id)):s.current(null)')
    sub('if(!s(e.parts[o.index]))continue','if(!s(e.parts[o.index])||oState().faded.includes(e.parts[o.index].id))continue')
    sub('let se=[],ce=new Q,J=', 'const oState=()=>o.current;let se=[],ce=new Q,J=')
    sub('vec3(0.42, 0.85, 0.78), partSelected * 0.75','vec3(0.002, 0.44, 0.54), partSelected * 0.98')
    sub('v.setClearColor(`#f2f3f3`)', 'v.setClearColor(0x152539,0)')
    sub('antialias:!0,alpha:!1,powerPreference:`high-performance`','antialias:!0,alpha:!0,powerPreference:`high-performance`')
    sub('pe=(e,n=0)=>{b.aspect;', 'pe=(e,n=0)=>{if(n===0){AtlasUI.home(t,b,x,e);l=true;return}b.clearViewOffset();b.aspect;')
    section('let u=i.isolate?i.selected.join(', 'if(x.enableRotate=h<.8',
        'if(inspect.sync(i,h,a||s,l))l=true;')
    sub('if(v.render(y,b),se=[]','if(v.render(y,b),inspect.project(i),se=[]')
    # Select the anatomy profile before search, rendering and all study modes.
    sub('(0,g.createRoot)(document.getElementById(`root`)).render((0,Y.jsx)(xS,{}));',
        'AtlasUI.mount((0,g.createRoot)(document.getElementById(`root`)),Y,xS);')
    sub('.then(e=>n(e)).catch(e=>{e.name!==`AbortError`', '.then(e=>n(AtlasUI.catalog(e,studyNames))).catch(e=>{e.name!==`AbortError`')
    sub('r.boundingBox=W[n].clone(),r.computeBoundingSphere()',
        'AtlasUI.fit(e,r,W[n],H[n]),r.boundingBox=W[n].clone(),r.computeBoundingSphere()')
    sub('AtlasUI.layers(Y,{r,i,R,B,z,se,l,j})','AtlasUI.switcher(Y),AtlasUI.layers(Y,{r,i,R,B,z,se,l,j})')
    sub('systems:[...w,`integumentary`]','systems:[`integumentary`]')
    sub('color:C.find(t=>t.id===e)?.color??`#aebbb8`',
        'color:e===`integumentary`?0xf2f5f7:C.find(t=>t.id===e)?.color??`#aebbb8`')
    sub('r.has(i.system)||n.has(i.id)', '(r.has(i.system)&&!(i.internalOnly&&(e.layerPreset===`muscle`||r.has(`integumentary`))))||n.has(i.id)')
    sub('基于 BodyParts3D 成人男性参考解剖数据的中文浏览器。','男女教学模型共用部分解剖结构。女性模型不提供体表层。')
    sub('男性模型 · BodyParts3D`','`+(AtlasUI.female?"女性教学模型 · HRA 配准":"男性模型 · BodyParts3D")')
    sub('预设分层按整个系统分组：体表 → 肌肉 → 内部系统 → 骨骼。每步整体关闭一组系统，',
        '男性体表使用平滑白模。女性骨盆与部分内部器官采用 HuBMAP 女性参考网格，其余共用结构经过比例调整。分层按系统分组，')
    sub('0.7.0 新增','0.8.0 女性教学模型使用 HuBMAP Human Reference Atlas United Female v1.5（Browne 与 Schlehlein，CC BY 4.0），经坐标配准及分组。完整来源见 ATTRIBUTION.md。0.7.0 新增')
    sub('href:y?.nerveSource||','href:y?.id.startsWith("HRA-F-")?"https://doi.org/10.48539/HBM352.BTSQ.586":y?.nerveSource||')
    sub('children:[y?.nerveSource?','children:[y?.id.startsWith("HRA-F-")?"HuBMAP HRA · CC BY 4.0 ":y?.nerveSource?')
    # One surface annotation store for the atlas, nerve and plantar views.
    sub('function yS({atlas:e,state:t,', 'function yS({atlas:e,state:t,restoreAtlas,')
    sub('(0,Y.jsx)(yS,{atlas:t,state:', '(0,Y.jsx)(yS,{atlas:t,restoreAtlas:next=>{b(null);f(false);u(null);i(next)},state:')
    sub('label:U});let be=new Vx,xe=-1,Se=',
        'label:U});const marks=mountMarks({atlas:e,meshes:V,camera:b,controls:x,canvas:v.domElement,Vector:Q,Raycaster:tS,label:U,study,ready:()=>u,getState:()=>o.current,canPick:()=>j(o.current,e.parts),restoreAtlas,redraw:()=>{l=true}});let be=new Vx,xe=-1,Se=')
    sub('||!u||study.pick(t)', '||!u||marks.pick(t)||study.pick(t)')
    sub('x.autoRotate=i.rotate&&!i.isolate', 'x.autoRotate=i.rotate&&!marks.active&&!i.isolate')
    sub('inspect.project(i),se=[]', 'inspect.project(i),marks.project(),se=[]')
    sub('inspect.dispose(),study.dispose()', 'marks.dispose(),inspect.dispose(),study.dispose()')
    return "import {mountMarks} from './marks.js';import * as AtlasUI from './inspect.js';"+code
