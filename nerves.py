"""Register Z-Anatomy nerve curves, source ganglia and authored reference paths."""
from math import cos, sin, pi, sqrt, dist, ceil
from pathlib import Path
import gzip, json, re, struct
from nerve_paths import courses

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
    return (side*p.real,height,p.imag)


def norm(v):
    mag=sqrt(sum(x*x for x in v))
    return [x/mag for x in v] if mag else [0,1,0]


def cross(a,b):
    return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]


def smooth(points):
    # Catmull-Rom to cubic Bezier in source coordinates.
    for i,b in enumerate(points):
        a,c=points[max(0,i-1)],points[min(i+1,len(points)-1)]
        yield [b, *[tuple(q+s*(r-p)/6 for p,q,r in zip(a,b,c)) for s in (-1,1)]]


def tube(lines):
    pos, normals, faces = [], [], []
    count=7
    ring=[(cos(i*2*pi/count),sin(i*2*pi/count)) for i in range(count)]
    for line in lines:
        pts=[]
        for a,b in zip(line,line[1:]):
            segments=min(9,max(2,ceil(dist(a[0][:3],b[0][:3])/7)))
            for j in range(segments):
                t=j/segments
                u=1-t
                pts.append(tuple(u**3*p+3*u*u*t*q+3*u*t*t*r+t**3*s for p,q,r,s in zip(a[0],a[2],b[1],b[0])))
        pts.append(line[-1][0])
        centers=[]
        for x,h,z,r in pts:
            p=register(x,h,z)
            if not centers or dist(p,centers[-1][0])>.06:
                centers.append((p,r))
        if len(centers)<2:continue
        u=[1,0,0]
        for i,(p,radius) in enumerate(centers):
            left,right=centers[max(i-1,0)][0],centers[min(i+1,len(centers)-1)][0]
            tangent=norm([b-a for a,b in zip(left,right)])
            if abs(sum(a*b for a,b in zip(tangent,u)))>.98:
                u=[0,1,0] if abs(tangent[1])<.9 else [0,0,1]
            v=norm(cross(tangent,u))
            u=cross(v,tangent)
            start=len(pos)//3
            for j,(co,si) in enumerate(ring):
                n=[co*a+si*b for a,b in zip(u,v)]
                pos.extend((a+radius*b)/1000 for a,b in zip(p,n))
                normals.extend(round(a*32767) for a in n)
                if i:
                    a,b=start+j,start+(j+1)%count
                    faces.extend([a-count,b-count,a,b-count,b,a])
    return pos,normals,faces


def curves(lines,mirror=False):
    for raw in lines:
        if len(raw)<2:continue
        points=[]
        for row in raw:
            radius=min(5,.5+row[9]*.005)
            points.append([((-1 if mirror else 1)*row[k]/10,row[k+2]/10,row[k+1]/10,radius) for k in (0,3,6)])
        yield points


def ganglia(data):
    points,faces=data
    vertices=[register(x/10,z/10,y/10) for x,y,z in points]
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

    def add(raw,zh,region,geometry,kind):
        pos,normal,idx=geometry
        side=raw[-1] if raw.endswith(('.l','.r')) else None
        name=raw[:-2] if side else raw
        en=({'l':'Left ','r':'Right '}.get(side,'')+name.lower()).capitalize() if side else name
        label={'l':'左','r':'右'}.get(side,'')+zh
        schematic=kind!='source'
        uid=('ZH-' if schematic else 'ZA-N-')+re.sub('[^a-z0-9]+','-',en.lower()).strip('-')
        if schematic:
            en+=' (schematic)'
            label+='（示意）'
        assert idx and len(normal)==len(pos),raw
        bounds=[[fn(pos[k::3]) for k in range(3)] for fn in (min,max)]
        atlas['parts'].append(dict(id=uid,name=en,zh=label,conceptId=uid,system='nervous',
            nerveRegion=region,nerveSource=kind,chunk=len(atlas['chunks']),
            positions=write(pos,'f'),normals=write(normal,'h'),indices=write(idx,'I'),
            vertexCount=len(pos)//3,indexCount=len(idx),bounds=bounds))
        atlas['concepts'].append(dict(id=uid,name=en,elements=[uid]))
        atlas['triangles']+=len(idx)//3

    names={}
    for row in (ROOT/'nerve_names.txt').read_text('utf8').splitlines():
        key,zh,region=row.split('|')
        names[key]=(zh,int(region))
    source,mesh=json.loads(gzip.decompress((ROOT/'assets/za-nerve-curves.gz').read_bytes()))
    for raw,lines in source.items():
        key=raw if raw=='Cauda equina' else raw[:-2]
        if key in ('Ophthalmic nerve','Optic nerve (II)','Trochlear nerve (IV)'):
            continue  # Already present in BodyParts3D.
        runs=list(curves(lines))
        if raw=='Cauda equina':
            runs.extend(curves(lines,True))
        add(raw,*names[key],tube(runs),'source')
        if raw=='Cochlear nerve.l':
            add('Cochlear nerve.r',*names[key],tube(curves(lines,True)),'mirror')
    for raw,data in mesh.items():
        add(raw,*names[raw[:-2]],ganglia(data),'source')
    for name,zh,region,radius,lines in courses():
        for side,suffix in ([(1,'')] if name in ('Spinal cord','Filum terminale') else [(1,'.l'),(-1,'.r')]):
            runs=[list(smooth([(side*x,y,z,radius) for x,y,z in line])) for line in lines]
            add(name+suffix,zh,region,tube(runs),'diagram')
    (folder/'paths.bin').write_bytes(buf)
    atlas['chunks'].append(dict(url='/models/paths.bin',bytes=len(buf)))
