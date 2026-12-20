"""Read only the named, CC BY-SA 4.0 Z-Anatomy meshes from BodyExplorer."""
import hashlib
import json
import struct
import urllib.request
from pathlib import Path

BASE='https://raw.githubusercontent.com/JohanBellander/BodyExplorer/cd2a6391d31cf4da663304d671fae138adfd6b2d/public/anatomy.glb'
DIGEST='6e84529b60b64cc8f8d5cef665fda932e359e828b66d0c2dd44ec1bd9d0bd01f'
LABELS={
    'latissimus dorsi':'背阔肌','rectus abdominis':'腹直肌','internal oblique':'腹内斜肌',
    'transversus abdominis':'腹横肌','quadratus lumborum':'腰方肌',
    'superficial part of masseter':'咬肌浅部','deep part of masseter':'咬肌深部',
    'temporalis':'颞肌','medial pterygoid':'翼内肌',
    'inferior head of lateral pterygoid':'翼外肌下头','superior head of lateral pterygoid':'翼外肌上头',
    'frontalis':'枕额肌额腹','orbital part of orbicularis oculi':'眼轮匝肌眶部',
    'palpebral part of orbicularis oculi':'眼轮匝肌睑部','orbicularis oris':'口轮匝肌',
    'zygomaticus major':'颧大肌','zygomaticus minor':'颧小肌','levator labii superioris':'提上唇肌',
    'depressor labii inferioris':'降下唇肌','depressor anguli oris':'降口角肌',
    'risorius':'笑肌','mentalis':'颏肌','procerus':'降眉间肌','nasalis':'鼻肌',
    'corrugator supercilii':'皱眉肌','multifidus cervicis':'颈多裂肌','multifidus thoracis':'胸多裂肌','multifidus lumborum':'腰多裂肌',
}


def read_glb(path):
    if not path.exists():
        urllib.request.urlretrieve(BASE,path)
    buf=path.read_bytes()
    if hashlib.sha256(buf).hexdigest()!=DIGEST:
        raise ValueError('Unexpected anatomy.glb checksum')
    length=struct.unpack_from('<I',buf,12)[0]
    glb=json.loads(buf[20:20+length])
    def data(index):
        acc=glb['accessors'][index]
        view=glb['bufferViews'][acc['bufferView']]
        offset=length+28+view.get('byteOffset',0)+acc.get('byteOffset',0)
        code={5123:'H',5125:'I',5126:'f'}[acc['componentType']]
        width={'VEC3':3,'SCALAR':1}[acc['type']]
        size=width*struct.calcsize('<'+code)
        stride=view.get('byteStride',size)
        if stride!=size:
            return tuple(v for i in range(acc['count']) for v in struct.unpack_from('<'+code*width,buf,offset+i*stride))
        return struct.unpack_from('<%d%s'%(acc['count']*width,code),buf,offset)
    for mesh in glb['meshes'][401:457]:
        name=mesh['name']
        side,key=name.split(' ',1)
        label=('左' if side=='left' else '右')+LABELS[key]
        tri=mesh['primitives'][0]
        pos=data(tri['attributes']['POSITION'])
        normals=data(tri['attributes']['NORMAL'])
        idx=data(tri['indices'])
        # Source mm/Z-up to atlas metres/Y-up. Translation follows original
        # BodyParts3D registration, measured against the soleus and gluteus.
        points=[];vectors=[]
        for i in range(0,len(pos),3):
            x,y,z=pos[i:i+3]
            points.extend((x/1000,(z+78.1112)/1000,(-y-100)/1000))
            a,b,c=normals[i:i+3]
            vectors.extend(round(max(-1,min(1,v))*32767) for v in (a,c,-b))
        yield name.capitalize(),label,points,vectors,idx


def split_hands(atlas,folder,add):
    # Only split groups with a clear set of anatomically ordered components.
    # Weld coincident positions for connectivity only. Do not alter any triangle.
    sets={'FJ1509':(4,'dorsal interosseous','骨间背侧肌'),
          'FJ1510':(4,'lumbrical','蚓状肌'),'FJ1511':(3,'palmar interosseous','骨间掌侧肌')}
    repl={}
    for p in list(atlas['parts']):
        uid=p['id']
        if uid.rstrip('M') not in sets: continue
        n,label,zh=sets[uid.rstrip('M')]
        b=(folder/Path(atlas['chunks'][p['chunk']]['url']).name).read_bytes()
        pos=struct.unpack_from('<%df'%(3*p['vertexCount']),b,p['positions'])
        norm=struct.unpack_from('<%dh'%(3*p['vertexCount']),b,p['normals'])
        ix=struct.unpack_from('<%dI'%p['indexCount'],b,p['indices'])
        seen={}
        parent=[seen.setdefault(pos[i:i+3],i//3) for i in range(0,len(pos),3)]
        def root(i):
            while parent[i]!=i: i=parent[i]
            return i
        for i in range(0,len(ix),3):
            a,c,d=map(root,ix[i:i+3])
            parent[c]=parent[d]=a
        islands={}
        for i in sorted(set(ix)):islands.setdefault(root(i),[]).append(i)
        groups=sorted(islands.values(),key=len,reverse=True)
        # The thumb is lateral, so the first muscle has the largest |X|.
        main=sorted(groups[:n],key=lambda g:-abs(sum(pos[i*3] for i in g)/len(g)))
        def distance(k,i):
            return sum((pos[3*k+d]-pos[3*i+d])**2 for d in range(3))
        for fragment in groups[n:]:
            target=min(main,key=lambda g:min(distance(k,i) for k in fragment for i in g))
            target.extend(fragment)
        children=[]
        for number,indices in enumerate(main,1):
            lookup={v:i for i,v in enumerate(indices)}
            faces=[lookup[v] for v in ix if v in lookup]
            assert len(faces)%3==0
            name=('First','Second','Third','Fourth')[number-1]+' '+label+' of '+('left' if uid.endswith('M') else 'right')+' hand'
            title=('左' if uid.endswith('M') else '右')+'手第'+str(number)+zh
            child=uid+'-'+str(number)
            children.append(child)
            data=lambda src:[x for k in indices for x in src[k*3:k*3+3]]
            add(name,title,data(pos),data(norm),faces,uid,child)
        repl[uid]=children
        atlas['parts'].remove(p)
        atlas['triangles']-=len(ix)//3
    for concept in atlas['concepts']:
        concept['elements']=[x for uid in concept['elements'] for x in repl.get(uid,[uid])]

def extend(atlas,folder):
    buf=bytearray()
    def pack(items,code):
        start=len(buf)
        buf.extend(struct.pack('<%d%s'%(len(items),code),*items))
        buf.extend(bytes(-len(buf)%4))
        return start
    def add(name,label,points,normals,indices,source,uid):
        bounds=[[fn(points[k::3]) for k in range(3)] for fn in (min,max)]
        part=dict(id=uid,conceptId=uid,name=name,zh=label,system='muscular',source=source,
            chunk=len(atlas['chunks']),bounds=bounds,vertexCount=len(points)//3,indexCount=len(indices),
            positions=pack(points,'f'),normals=pack(normals,'h'),indices=pack(indices,'I'))
        atlas['parts'].append(part)
        atlas['concepts'].append(dict(id=uid,name=name,elements=[uid]))
        atlas['triangles']+=len(indices)//3
    for name,label,pos,normal,idx in read_glb(folder.parents[2]/'anatomy.glb'):
        add(name,label,pos,normal,idx,'Z-Anatomy / BodyExplorer','ZA-'+name.lower().replace(' ','-'))
    for p in atlas['parts']:
        if 'tensor fasciae latae' in p['name'].lower():
            p['system']='muscular'
        if 'flexor retinaculum of' in p['name'].lower():
            p['system']='connective'
    split_hands(atlas,folder,add)
    read_extra(add)
    (folder/'muscles.bin').write_bytes(buf)
    atlas['chunks'].append(dict(url='/models/muscles.bin',bytes=len(buf)))

def read_extra(add):
    import gzip
    names={
        'Pyramidalis muscle':('pyramidalis','锥状肌'),
        'Levator anguli oris':('levator anguli oris','提口角肌'),
        'Levator nasolabialis':('levator nasolabialis','提上唇鼻翼肌'),
        'Occipitalis muscle':('occipitalis','枕额肌枕腹'),
        'Temporoparietalis muscle':('temporoparietalis','颞顶肌'),
        'Depressor septi nasi':('depressor septi nasi','降鼻中隔肌'),
        'Spinalis capitis muscle':('spinalis capitis','头棘肌'),
        'Extensor digitorum brevis':('extensor digitorum brevis','趾短伸肌'),
        'Dorsal interossei muscles of foot':('dorsal interossei of foot','足骨间背侧肌群')
    }
    with gzip.open(Path(__file__).parent/'assets/za-extra.gz','rb') as stream:
        for i in range(18):
            length,count,faces=struct.unpack('<III',stream.read(12))
            name,side=stream.read(length).decode().rsplit('.',1)
            key,zh=names[name]
            en=('Left ' if side=='l' else 'Right ')+key
            label=('左' if side=='l' else '右')+zh
            points=[];normals=[]
            for row in struct.iter_unpack('<6h',stream.read(count*12)):
                points.extend(v/10000 for v in row[:3])
                normals.extend(row[3:])
            idx=struct.unpack('<%dH'%(faces*3),stream.read(faces*6))
            add(en,label,points,normals,idx,'Z-Anatomy','ZA-'+en.lower().replace(' ','-'))
        assert not stream.read()
