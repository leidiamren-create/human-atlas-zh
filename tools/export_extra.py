"""Blender 4.5, --background --factory-startup --disable-autoexec Startup.blend --python tools/export_extra.py -- assets/za-extra.gz"""
import bpy, sys, struct, gzip, math
from pathlib import Path
from mathutils import Vector

names=['Pyramidalis muscle','Levator anguli oris','Levator nasolabialis','Occipitalis muscle',
       'Temporoparietalis muscle','Depressor septi nasi','Spinalis capitis muscle',
       'Extensor digitorum brevis','Dorsal interossei muscles of foot']
target=Path(sys.argv[-1])
target.parent.mkdir(exist_ok=True)
output=bytearray()
def put(code,values):
    output.extend(struct.pack('<%d%s'%(len(values),code),*values))

for side in 'lr':
    # Align each foot using the five metatarsal centres and the calcaneus (x,z plane).
    anchors=['First metatarsal bone','Second metatarsal bone','Third metatarsal bone',
             'Fourth metatarsal bone','Fifth metatarsal bone','Calcaneus']
    ref=[(.0895,.061),(.106,.0545),(.116,.0495),(.122,.038),(.129,.022),(.073,-.041)]
    pts=[]
    for name in anchors:
        obj=bpy.data.objects[name+'.'+side]
        c=obj.matrix_world @ (sum((Vector(v) for v in obj.bound_box),Vector())/8)
        pts.append(complex(abs(c.x),-c.y))
    x=sum(pts)/len(pts)
    y=sum(complex(*r) for r in ref)/len(ref)
    delta=sum((p-x).conjugate()*(complex(*r)-y) for p,r in zip(pts,ref))
    rotation=delta/abs(delta)
    for name in names:
        obj=bpy.data.objects[name+'.'+side]
        mat=obj.matrix_world
        m=obj.data
        m.calc_loop_triangles()
        print(obj.name,len(m.vertices),len(m.loop_triangles))
        label=obj.name.encode()
        put('I',[len(label),len(m.vertices),len(m.loop_triangles)])
        output.extend(label)
        normalMatrix=mat.to_3x3().inverted().transposed()
        sign=1 if side=='l' else -1
        for v in m.vertices:
            a,b,c=mat@v.co
            u,w,h=(normalMatrix@v.normal).normalized()
            if name in names[-2:]:
                p=(complex(sign*a,-b)-x)*rotation+y
                n=complex(sign*u,-w)*rotation
                a,b=sign*p.real,-p.imag
                u,w=sign*n.real,-n.imag
            else:
                c+=.0033
                b+=.004
            put('h',[round(f*10000) for f in (a,c,-b)])
            put('h',[round(f*32767) for f in (u,h,-w)])
        reverse=mat.to_3x3().determinant()<0
        for t in m.loop_triangles:
            put('H',list(reversed(t.vertices)) if reverse else t.vertices)
target.write_bytes(gzip.compress(output,compresslevel=9,mtime=0))
