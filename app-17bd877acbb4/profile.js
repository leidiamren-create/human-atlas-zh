// Profile-specific geometry shares the existing animation and mesh buffers.
// Recreate the scene on switch so selections, caches and poses cannot cross profiles.
export let female=false;
try{female=localStorage.getItem('atlas-profile')==='female'}catch{}
let render;
export function mount(root,Y,App){
  render=()=>root.render(Y.jsx(App,{},female?'female':'male'));
  render();
}
export function switcher(Y){
  const option=(value,title)=>Y.jsx('button',{type:'button','data-profile':value?'female':'male',
    'aria-label':title+'性模型','aria-pressed':value===female,children:title,onClick:()=>{
      if(female===value)return;
      female=value;
      try{localStorage.setItem('atlas-profile',value?'female':'male')}catch{}
      render();
    }},title);
  return Y.jsxs('nav',{className:'profile-tabs','aria-label':'选择人体模型',children:[option(false,'男'),option(true,'女')]});
}
export function catalog(a,names){
  a.sex=female?'female':'male';
  a.parts=a.parts.filter(p=>!p.profile||p.profile===a.sex);
  const valid=new Set(a.parts.map(p=>p.id));
  a.triangles=0;
  for(const p of a.parts){
    a.triangles+=p.indexCount/3;
    if(p.profile==='female')names[p.name.toLowerCase()]=p.zh;
  }
  a.concepts=a.concepts.filter(c=>{
    c.elements=c.elements.filter(id=>valid.has(id));
    return c.elements.length;
  });
  return a;
}

// Shared musculoskeletal teaching model, not a female scan of each tissue.
// Continuous width/depth registration across the hip, waist and shoulder girdle.
// Leave hands, distal legs and feet in their original study coordinates.
const stations=[
  [.43,1,1],[.62,1.028,1],[.775,1.088,1.035],[.89,1.105,1.025],
  [.975,1.119,1.035],[1.009,1.115,1.02],[1.13,.921,.928],[1.22,.91,.928],[1.39,.887,.936],
  [1.475,.892,.932],[1.54,.935,.965],[1.65,.977,.983],[1.75,.98,.988]
];
function factors(y){
  let k=1;
  while(k<stations.length-1&&y>stations[k][0])k++;
  const a=stations[k-1],b=stations[k];
  const u=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));
  const t=u*u*(3-2*u);
  return [a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])];
}
const table=Array.from({length:1801},(_,i)=>factors(i/1000));
export function fit(p,geometry,box,center){
  if(!female||p.profile==='female'||p.bounds[1][1]<.43)return;
  const pos=geometry.attributes.position.array;
  for(let k=0;k<pos.length;k+=3){
    const x=pos[k],y=pos[k+1],mm=Math.max(0,Math.min(1799,y*1000)),j=mm|0;
    const t=mm-j,a=table[j],b=table[j+1];
    const hand=Math.max(0,Math.min(1,(Math.abs(x)-.163)/.04))*Math.max(0,Math.min(1,(1.26-y)/.25));
    const sx=1+(a[0]+(b[0]-a[0])*t-1)*(1-hand);
    const sz=1+(a[1]+(b[1]-a[1])*t-1)*(1-hand);
    pos[k]*=sx;pos[k+2]*=sz;
  }
  geometry.computeBoundingBox();
  box.copy(geometry.boundingBox);
  box.getCenter(center);
  p.bounds=[box.min.toArray(),box.max.toArray()];
  // Transform normals by the local inverse transpose of the smooth deformation.
  const norm=geometry.attributes.normal.array;
  for(let k=0;k<pos.length;k+=3){
    const y=pos[k+1],ix=Math.max(1,Math.min(1799,Math.round(1000*y)));
    const hand=Math.max(0,Math.min(1,(Math.abs(pos[k])-.163)/.04))*Math.max(0,Math.min(1,(1.26-y)/.25));
    const blend=1-hand,scale=table[ix];
    const nx=norm[k]/(1+(scale[0]-1)*blend),nz=norm[k+2]/(1+(scale[1]-1)*blend);
    const ny=norm[k+1]-500*blend*((table[ix+1][0]-table[ix-1][0])*pos[k]*nx+
      (table[ix+1][1]-table[ix-1][1])*pos[k+2]*nz);
    const f=32767/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
    norm[k]=nx*f;norm[k+1]=ny*f;norm[k+2]=nz*f;
  }
}
