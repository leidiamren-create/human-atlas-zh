"""Teaching paths in BodyParts3D coordinates, millimetres. No FMA IDs are assigned."""
from math import cos, sin, pi, sqrt
import struct


def paths():
    # Each group may contain multiple joined branches, mirrored to both sides.
    yield 'Spinal cord', '脊髓', 6, [[(0,1547,-43),(0,1500,-36),(0,1440,-49),(0,1360,-71),(0,1280,-79),(0,1180,-53),(0,1110,-32)]], False
    yield 'Cauda equina', '马尾', 1.1, [[(0,1120,-34),(i*2,1060,-29),(i*3,1000,-47),(i*4,944+abs(i)*11,-66)] for i in range(-3,4)], False
    arm = (135,1358,-18)
    yield 'Brachial plexus', '臂丛', 2.2, [[(3,y,-44),(42,y-12,-22),(95,1402+(y-1460)*.3,2),arm] for y in (1480,1468,1456,1444,1432)], True
    yield 'Axillary nerve', '腋神经', 2.3, [[arm,(156,1351,-48),(191,1364,-64),(205,1342,-42)]], True
    yield 'Musculocutaneous nerve', '肌皮神经', 2.1, [[arm,(167,1307,-19),(201,1210,-13),(233,1122,-11)]], True
    yield 'Median nerve', '正中神经', 2.6, [[arm,(171,1260,-21),(198,1120,-14),(228,1020,13),(257,880,34),(267,807,45)]], True
    yield 'Ulnar nerve', '尺神经', 2.5, [[arm,(167,1240,-46),(183,1116,-55),(203,1060,-14),(235,881,30),(236,805,43)]], True
    yield 'Radial nerve', '桡神经', 2.5, [[arm,(169,1300,-56),(207,1210,-57),(237,1126,-27),(248,1030,-5),(280,892,15),(296,841,23)]], True
    yield 'Intercostal nerves', '肋间神经', 1.35, [[(9,1430-i*23,-64),(74,1428-i*23,-85),(110+min(i,5)*7,1400-i*25,-31),(95,1370-i*25,71),(21,1373-i*25,99)] for i in range(1,12)], True
    yield 'Lumbar plexus', '腰丛', 2.1, [[(5,y,-35),(26,y-10,-18),(52,979,1)] for y in (1120,1090,1060,1030)], True
    yield 'Femoral nerve', '股神经', 3, [[(52,979,1),(79,899,29),(73,826,30),(69,705,23)]], True
    yield 'Saphenous nerve', '隐神经', 1.8, [[(69,705,23),(48,561,6),(26,447,-6),(39,273,13),(45,80,-12),(60,45,57)]], True
    yield 'Obturator nerve', '闭孔神经', 2.2, [[(52,979,1),(36,904,1),(47,851,17),(32,720,2)]], True
    yield 'Sacral plexus', '骶丛', 2.4, [[(12,y,-54),(39,y-5,-42),(68,870,-65)] for y in (1000,972,948,925,905)], True
    yield 'Sciatic nerve', '坐骨神经', 4.6, [[(68,870,-65),(87,803,-64),(80,653,-43),(82,505,-51)]], True
    yield 'Common fibular nerve', '腓总神经', 2.8, [[(82,505,-51),(106,457,-59),(121,420,-47),(116,399,-18)]], True
    yield 'Superficial fibular nerve', '腓浅神经', 1.8, [[(116,399,-18),(118,310,-17),(106,177,-1),(94,81,1),(119,49,67)]], True
    yield 'Deep fibular nerve', '腓深神经', 1.9, [[(116,399,-18),(90,355,0),(83,200,14),(78,84,4),(96,53,44),(114,32,97)]], True
    ankle = (60,41,-23)
    yield 'Tibial nerve', '胫神经', 3, [[(82,505,-51),(73,426,-58),(74,312,-34),(65,161,-32),(50,78,-42),ankle]], True
    yield 'Medial plantar nerve', '足底内侧神经', 1.9, [[ankle,(69,28,3),(80,19,52),(98,13,90)],[(80,19,52),(103,15,67),(126,12,98)]], True
    yield 'Lateral plantar nerve', '足底外侧神经', 1.9, [[ankle,(87,24,-4),(119,16,21),(150,13,58)],[(119,16,21),(111,22,44),(96,24,57)]], True


def unit(v):
    length = sqrt(sum(x*x for x in v))
    return [x/length for x in v]


def cross(a,b):
    return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]


def tube(lines, radius, side):
    vertices, normals, faces = [], [], []
    for line in lines:
        pts = [(side*x,y,z) for x,y,z in line]
        centers = []
        # Catmull-Rom segments with parallel transported ring frames.
        for i in range(len(pts)-1):
            a,b,c,d = pts[max(i-1,0)], pts[i], pts[i+1], pts[min(i+2,len(pts)-1)]
            for step in range(6):
                t = step/6
                centers.append([q+.5*t*((r-p)+t*((2*p-5*q+4*r-s)+t*(3*q-p-3*r+s))) for p,q,r,s in zip(a,b,c,d)])
        centers.append(pts[-1])
        u = [1,0,0]
        for i,center in enumerate(centers):
            tangent = unit([b-a for a,b in zip(centers[max(i-1,0)],centers[min(i+1,len(centers)-1)])])
            v = unit(cross(tangent,u))
            u = cross(v,tangent)
            start = len(vertices)//3
            for j in range(10):
                theta = j*pi/5
                n = [cos(theta)*a+sin(theta)*b for a,b in zip(u,v)]
                vertices.extend((a+radius*b)/1000 for a,b in zip(center,n))
                normals.extend(round(a*32767) for a in n)
                if i:
                    a,b = start+j,start+(j+1)%10
                    faces.extend([a-10,b-10,a,b-10,b,a])
    return vertices,normals,faces


def append_nerves(atlas, folder):
    buf = bytearray()
    def write(data, fmt):
        offset = len(buf)
        buf.extend(struct.pack('<%d%s'%(len(data),fmt),*data))
        buf.extend(bytes(-len(buf)%4))
        return offset
    for name,zh,radius,lines,mirror in paths():
        for side in ([1,-1] if mirror else [1]):
            pos,norm,idx = tube(lines,radius,side)
            en = (('Left ' if side==1 else 'Right ')+name.lower() if mirror else name)+' (schematic)'
            title = (('左' if side==1 else '右') if mirror else '')+zh+'（示意）'
            uid = 'ZH-'+en.split(' (')[0].replace(' ','-').lower()
            bounds = [[fn(pos[k::3]) for k in range(3)] for fn in (min,max)]
            atlas['parts'].append(dict(id=uid,name=en,zh=title,conceptId=uid,system='nervous',
                chunk=len(atlas['chunks']),positions=write(pos,'f'),normals=write(norm,'h'),
                indices=write(idx,'I'),vertexCount=len(pos)//3,indexCount=len(idx),bounds=bounds))
            atlas['concepts'].append(dict(id=uid,name=en,elements=[uid]))
            atlas['triangles'] += len(idx)//3
    (folder/'paths.bin').write_bytes(buf)
    atlas['chunks'].append(dict(url='/models/paths.bin',bytes=len(buf)))
