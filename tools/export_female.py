"""Bake a small allow-list from the HuBMAP Female v1.5 GLB. See PROFILES.md.
Usage: python tools/export_female.py 3d-vh-f-united.glb
"""
import gzip
import hashlib
import json
from pathlib import Path
import struct
import sys

SOURCE = '472567a56896b9b7890508da6501fbf858e56aaa30745365f7a71ade782b529c'
# No skin, breast, external genital or pregnancy models.
GROUPS = {
    'Left hip bone': [971, 975, 982],
    'Right hip bone': [970, 974, 981],
    'Sacrum': [963],
    'Coccyx': [964],
    'Left ovary': [469],
    'Right ovary': [470],
    'Left uterine tube': [440, 441, 442, 443],
    'Right uterine tube': [435, 436, 437, 438],
    'Uterus': [473, 474, 475, 476],
    'Cervix of uterus': [479, 480, 481],
    'Left ovarian ligament': [459],
    'Right ovarian ligament': [460],
    'Left suspensory ligament of ovary': [457],
    'Right suspensory ligament of ovary': [456],
    'Urinary bladder': [665, 666, 667, 668],
}


def export(path):
    with path.open('rb') as f:
        assert hashlib.file_digest(f, 'sha256').hexdigest() == SOURCE
        f.seek(0)
        magic, ver, total, length, kind = struct.unpack('<4s4I', f.read(20))
        assert magic == b'glTF' and ver == 2 and total == path.stat().st_size
        doc = json.loads(f.read(length))
        base = f.tell() + 8

        def read(index, fmt):
            a = doc['accessors'][index]
            view = doc['bufferViews'][a['bufferView']]
            size = struct.calcsize(fmt)
            assert view.get('byteStride', size) == size
            f.seek(base + view.get('byteOffset', 0) + a.get('byteOffset', 0))
            return struct.iter_unpack(fmt, f.read(a['count'] * size))

        blocks = bytearray()
        for name, ids in GROUPS.items():
            vertices, indices = [], []
            for i in ids:
                n = doc['nodes'][i]
                assert not set(n).intersection(['translation','rotation','scale','matrix'])
                primitive, = doc['meshes'][n['mesh']]['primitives']
                assert doc['accessors'][primitive['indices']]['componentType'] == 5123
                offset = len(vertices)
                indices.extend(offset+k for k, in read(primitive['indices'], '<H'))
                # Align pelvic midline, acetabula and sacrum. Metres -> tenths of a mm.
                vertices.extend((round((x+.010)*10000), round((y+.871)*10000),
                                 round((z*.88+.045)*10000))
                                for x,y,z in read(primitive['attributes']['POSITION'], '<3f'))
            assert len(indices)%3 == 0 and max(indices) < len(vertices) < 32768
            blocks.extend(struct.pack('<BHI', len(name), len(vertices), len(indices)//3))
            blocks.extend(name.encode('ascii'))
            triangles = list(zip(*[iter(indices)]*3))
            for table in [vertices, triangles]:
                for col in zip(*table):
                    diff = [b-a for a,b in zip((0,)+col,col)]
                    blocks.extend(struct.pack('<%dh' % len(col), *diff))
    out = Path(__file__).resolve().parents[1]/'assets'/'hra-female.gz'
    out.write_bytes(gzip.compress(blocks, compresslevel=9, mtime=0))
    print(len(GROUPS), 'structures,', out.stat().st_size, 'bytes')


if __name__ == '__main__':
    export(Path(sys.argv[1]))
