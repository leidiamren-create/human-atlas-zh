"""Decode the modifier-evaluated Z-Anatomy meshes exported by tools/export_nerves.py."""
from itertools import accumulate
import gzip
import struct


def read_meshes(path):
    with gzip.open(path, 'rb') as data:
        def rows(count):
            columns=[]
            for _ in range(3):
                delta=struct.unpack('<%dh' % count, data.read(2*count))
                columns.append(accumulate(delta))
            return list(zip(*columns))

        while header := data.read(7):
            length,nv,nt=struct.unpack('<BHI', header)
            name=data.read(length).decode()
            points,triangles=rows(nv),rows(nt)
            assert all(0<=i<nv for t in triangles for i in t)
            yield name,(points,triangles)
