"""Prepare the white surface and sex-specific mesh records for the web build."""
from pathlib import Path
import math
import struct
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from nerve_paths import read_meshes

HRA = {
    'Left hip bone':'左髋骨', 'Right hip bone':'右髋骨', 'Sacrum':'骶骨', 'Coccyx':'尾骨',
    'Left ovary':'左卵巢', 'Right ovary':'右卵巢', 'Left uterine tube':'左输卵管',
    'Right uterine tube':'右输卵管', 'Uterus':'子宫', 'Cervix of uterus':'子宫颈',
    'Left ovarian ligament':'左卵巢固有韧带','Right ovarian ligament':'右卵巢固有韧带',
    'Left suspensory ligament of ovary':'左卵巢悬韧带',
    'Right suspensory ligament of ovary':'右卵巢悬韧带','Urinary bladder':'膀胱',
}


def normals(vertices, triangles):
    accum = [[0.,0.,0.] for _ in vertices]
    for tri in triangles:
        a,b,c = (vertices[i] for i in tri)
        x,y,z = (b[i]-a[i] for i in range(3))
        u,v,w = (c[i]-a[i] for i in range(3))
        for i in tri:
            n = accum[i]
            n[0] += y*w-z*v
            n[1] += z*u-x*w
            n[2] += x*v-y*u
    return [round(x*32767/(math.hypot(*n) or 1)) for n in accum for x in n]


def mannequin(buf, p):
    # Weld seam duplicates for the relaxation pass only. Keep original indexing.
    src = list(struct.iter_unpack('<3f',buf[p['positions']:p['positions']+12*p['vertexCount']]))
    faces = list(struct.iter_unpack('<3I',buf[p['indices']:p['indices']+4*p['indexCount']]))
    weld = {}
    remap = [weld.setdefault(v,i) for i,v in enumerate(src)]
    neighbours = {i:set() for (x,y,z),i in weld.items()
                  if abs(x)<.046 and .731<y<.899 and z>-.033}
    tris = [tuple(remap[i] for i in face) for face in faces]
    for tri in tris:
        for i in tri:
            if i in neighbours:
                neighbours[i].update(tri)
    # Solve a smooth patch constrained by the lower abdomen and inner thighs.
    # No overlay or separate garment is added.
    for _ in range(420):
        for i,ring in neighbours.items():
            x=y=z=0.
            for k in ring:
                a,b,c=src[k]
                x+=a
                y+=b
                z+=c
            n=len(ring)
            src[i]=(x/n,y/n,z/n)
    assert max(src[i][2] for i in neighbours)<.090
    ns=normals(src,tris)
    for i,k in enumerate(remap):
        struct.pack_into('<3f',buf,p['positions']+12*i,*src[k])
        struct.pack_into('<3h',buf,p['normals']+6*i,*ns[3*k:3*k+3])


def prepare(atlas, folder):
    # Keep male internal organs available through the internal/system controls.
    # The ordinary muscle preset should not expose reproductive or associated surfaces.
    common=[]
    buffers={}
    for p in atlas['parts']:
        if p['name']=='Pubic hair':
            continue
        if p['name']=='Skin':
            index=p['chunk']
            buffers[index]=bytearray((folder/Path(atlas['chunks'][index]['url']).name).read_bytes())
            mannequin(buffers[index],p)
        name=p['name'].lower()
        if p['system']=='reproductive' or any(word in name for word in ('penis','testicular','urethra')):
            p['profile']='male'
            p['internalOnly']=True
        if p['system']=='integumentary' or p['name'] in ('Left hip bone','Right hip bone','Sacrum','Urinary bladder'):
            p['profile']='male'
        common.append(p)

    extra=bytearray()
    def store(values,fmt):
        pos=len(extra)
        extra.extend(struct.pack('<%d%s'%(len(values),fmt),*values))
        extra.extend(bytes(-len(extra)%4))
        return pos

    seen=set()
    for name,(pts,tris) in read_meshes(ROOT/'assets/hra-female.gz'):
        assert name in HRA and name not in seen
        seen.add(name)
        vertices=[tuple(x/10000 for x in row) for row in pts]
        uid='HRA-F-'+name.lower().replace(' ','-')
        system='skeletal' if name in ('Left hip bone','Right hip bone','Sacrum','Coccyx') else (
            'urinary' if name=='Urinary bladder' else 'reproductive')
        bounds=[[fn(col) for col in zip(*vertices)] for fn in (min,max)]
        if name.startswith(('Left','Right')):
            assert (sum(b[0] for b in bounds)>0)==name.startswith('Left')
        part=dict(id=uid,conceptId=uid,name=name,zh=HRA[name],system=system,profile='female',
                  chunk=len(atlas['chunks']),positions=store([x for v in vertices for x in v],'f'),
                  normals=store(normals(vertices,tris),'h'),indices=store([i for t in tris for i in t],'I'),
                  vertexCount=len(vertices),indexCount=3*len(tris),bounds=bounds)
        common.append(part)
        atlas['concepts'].append(dict(id=uid,name=name,elements=[uid]))
    assert seen==set(HRA)
    atlas['parts']=common
    atlas['sex']='profiles'
    atlas['scope']='BodyParts3D / Z-Anatomy shared anatomy and HRA female pelvic structures'
    buffers[len(atlas['chunks'])]=extra
    atlas['chunks'].append(dict(url='/models/hra-female.bin',bytes=len(extra)))
    for sex in ('male','female'):
        parts=[p for p in common if p.get('profile',sex)==sex]
        assert len(parts)==len({p['id'] for p in parts})
        if sex=='female':
            assert not any(p['system']=='integumentary' or p.get('internalOnly') for p in parts)
            assert sum(p.get('profile')=='female' for p in parts)==len(HRA)
        print(sex,len(parts),'parts')
    return buffers
