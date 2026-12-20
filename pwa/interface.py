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
    return "import * as AtlasUI from './inspect.js';"+code
