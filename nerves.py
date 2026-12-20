"""Register the baked Z-Anatomy nerve, ganglion and spinal cord surfaces."""
from math import sqrt
from pathlib import Path
import re, struct
from nerve_paths import read_meshes, split_surfaces

ROOT = Path(__file__).resolve().parent

def clamp(t):
    return min(1, max(0, t))


def register(x, h, back):
    # Landmark offsets in mm. Blend continuously at wrist/ankle and pelvis.
    side = -1 if x < 0 else 1
    x, z = abs(x), -back
    arm = clamp((x - 138) / 62) * clamp((h-590)/90)
    foot = clamp((145-h)/75)
    leg = clamp((980-h)/140) * (1-arm)
    height = h + 8 + arm*10 + leg*(12*clamp(h/400)-8*foot)
    base = complex(x*.98-3*arm, z-4+5*arm+14*leg)
    # Horizontal rotation from metatarsals 1-5 and calcaneus.
    aligned = (complex(x,z)-complex(94.913,26.053))*complex(.973,-.23)+complex(105.916,30.666)
    p = base*(1-foot)+aligned*foot
    # Capitate and distal phalanx centres in the two atlases differ by
    # 28 and 32 mm in height, respectively. Blend back into the forearm.
    hand = arm * clamp((1020-h)/160)
    height += hand * (10 + 4*clamp((844-h)/138))
    return (side*p.real,height,p.imag - 2*hand*clamp((844-h)/138))


def norm(v):
    mag=sqrt(sum(x*x for x in v))
    return [x/mag for x in v] if mag else [0,1,0]


def cross(a,b):
    return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]


def surface(data, scale=10):
    points,faces=data
    vertices=[register(x/scale,z/scale,y/scale) for x,y,z in points]
    normals=[[0,0,0] for v in points]
    for tri in faces:
        a,b,c=[vertices[i] for i in tri]
        n=cross([t-u for t,u in zip(b,a)],[t-u for t,u in zip(c,a)])
        for i in tri:
            for k in range(3):normals[i][k]+=n[k]
    return ([f/1000 for p in vertices for f in p],
            [round(f*32767) for n in normals for f in norm(n)],
            [i for face in faces for i in face])


def append_nerves(atlas,folder):
    buf=bytearray()
    def write(data,fmt):
        offset=len(buf)
        buf.extend(struct.pack('<%d%s'%(len(data),fmt),*data))
        buf.extend(bytes(-len(buf)%4))
        return offset

    def add(raw,zh,region,geometry,segments=None):
        pos,normal,idx=geometry
        side=raw[-1] if raw.endswith(('.l','.r')) else None
        name=raw[:-2] if side else raw
        en=({'l':'Left ','r':'Right '}.get(side,'')+name.lower()).capitalize() if side else name
        label={'l':'左','r':'右'}.get(side,'')+zh
        uid='ZA-N-'+re.sub('[^a-z0-9]+','-',en.lower()).strip('-')
        assert idx and len(normal)==len(pos),raw
        bounds=[[fn(pos[k::3]) for k in range(3)] for fn in (min,max)]
        atlas['parts'].append(dict(id=uid,name=en,zh=label,conceptId=uid,system='nervous',
            nerveRegion=region,nerveSource='mesh',chunk=len(atlas['chunks']),
            positions=write(pos,'f'),normals=write(normal,'h'),indices=write(idx,'I'),
            vertexCount=len(pos)//3,indexCount=len(idx),bounds=bounds))
        if segments:
            atlas['parts'][-1]['segmentEnds']=segments
        atlas['concepts'].append(dict(id=uid,name=en,elements=[uid]))
        atlas['triangles']+=len(idx)//3

    names={}
    for row in (ROOT/'nerve_names.txt').read_text('utf8').splitlines():
        key,zh,region=row.split('|')
        names[key]=(zh,int(region))
    for raw,(points,faces) in read_meshes(ROOT/'assets/za-nerve-curves.gz','i'):
        key=raw if raw=='Cauda equina' else raw[:-2]
        if key in ('Optic nerve (II)','Trochlear nerve (IV)'):
            continue  # Single surfaces already represented by BodyParts3D.
        groups=split_surfaces(points,faces)
        ends=[]
        ordered=[]
        for group in groups:
            ordered.extend(group)
            ends.append(3*len(ordered))
        add(raw,*names[key],surface((points,ordered),50),ends)
    (folder/'paths.bin').write_bytes(buf)
    atlas['chunks'].append(dict(url='/models/paths.bin',bytes=len(buf)))
    buf.clear()
    for raw,data in read_meshes(ROOT/'assets/za-neural-meshes.gz'):
        key=raw[:-2] if raw.endswith(('.l','.r')) else raw
        add(raw,*names[key],surface(data))
    (folder/'spine.bin').write_bytes(buf)
    atlas['chunks'].append(dict(url='/models/spine.bin',bytes=len(buf)))
