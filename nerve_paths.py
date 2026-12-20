"""Decode the modifier-evaluated Z-Anatomy meshes exported by tools/export_nerves.py."""
from itertools import accumulate
import gzip
import struct


def read_meshes(path, coord_type="h"):
    with gzip.open(path, 'rb') as data:
        def rows(count, fmt):
            columns=[]
            for _ in range(3):
                layout=struct.Struct('<%d%s' % (count, fmt))
                delta=layout.unpack(data.read(layout.size))
                columns.append(accumulate(delta))
            return list(zip(*columns))

        while header := data.read(7):
            length,nv,nt=struct.unpack('<BHI', header)
            name=data.read(length).decode()
            points,triangles=rows(nv,coord_type),rows(nt,"h")
            assert all(0<=i<nv for t in triangles for i in t)
            yield name,(points,triangles)


def split_surfaces(points, faces):
    """Separate disconnected surfaces, keeping Blender's duplicated cap rims attached."""
    parent = list(range(len(points)))

    def root(i):
        while i != parent[i]:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    for a, b, c in faces:
        parent[root(b)] = parent[root(c)] = root(a)
    groups = {}
    for f in faces:
        groups.setdefault(root(f[0]), []).append(f)

    bodies = []
    caps = []
    for tris in groups.values():
        (caps if len(tris) == 4 else bodies).append(tris)
    if caps:
        rims = [{points[i] for tri in tris for i in tri} for tris in bodies]
        for cap in caps:
            rim = {points[i] for tri in cap for i in tri}
            match = next(i for i, surface in enumerate(rims) if rim <= surface)
            bodies[match].extend(cap)
    assert sum(map(len, bodies)) == len(faces)
    return bodies
