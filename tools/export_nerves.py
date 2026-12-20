"""Blender 4.5, -b --factory-startup --disable-autoexec Startup.blend -P tools/export_nerves.py -- assets/za-nerve-curves.gz
Z-Anatomy / BodyParts3D, modified under CC BY-SA 4.0. See NERVES.md.
"""
import bpy
import gzip
import sys
import struct
from pathlib import Path


def point(p):
    return [round(v * 10000) for v in p]


def write_block(buf, name, positions, faces, coord_type):
    assert 0 < len(positions) < 32768 and faces, name
    label = name.encode()
    buf.extend(struct.pack('<BHI', len(label), len(positions), len(faces)))
    buf.extend(label)
    for rows, fmt in [(positions, coord_type), (faces, 'h')]:
        for col in zip(*rows):
            diff = [v-u for u, v in zip((0,) + col, col)]
            buf.extend(struct.pack('<%d%s' % (len(col), fmt), *diff))


# Tessellate in Blender, including bevels, end caps and the cauda equina mirror.
# Only change tessellation density in this unsaved export session.
target = Path(sys.argv[-1])
objects = []
for o in bpy.data.objects:
    if o.type == 'CURVE' and (any(c.name == 'Peripheral nervous system' for c in o.users_collection)
                              or o.active_material and o.active_material.name.startswith('Nerve')):
        o.data.resolution_u = 4
        o.data.bevel_resolution = 1
        objects.append(o)
    if o.type == 'MESH' and o.name[:-2] in ('Spinal ganglion', 'Ganglia of sympathetic trunk') and o.name[-2:] in ('.l','.r'):
        objects.append(o)
assert len(objects) == 250
graph = bpy.context.evaluated_depsgraph_get()
blocks = bytearray()
for o in sorted(objects, key=lambda item: item.name):
    name = o.name
    if name == 'Common plantar digital branches of medial plantar nerve':
        name += '.r'
    obj = o.evaluated_get(graph)
    mesh = obj.to_mesh()
    try:
        reverse = obj.matrix_world.to_3x3().determinant() < 0
        positions = [[round(t * 50000) for t in obj.matrix_world @ v.co] for v in mesh.vertices]
        faces = [list(f.vertices)[::-1 if reverse else 1] for f in mesh.loop_triangles]
        if name == 'Common plantar digital branches of medial plantar nerve.r':
            assert positions[0][0] < 0
        write_block(blocks, name, positions, faces, 'i')
    finally:
        obj.to_mesh_clear()
target.write_bytes(gzip.compress(blocks, compresslevel=9, mtime=0))
print('Exported', target.stat().st_size, 'bytes')

# Capture the modifier-evaluated meshes, not just the 5 mm spinal cross sections.
graph = bpy.context.evaluated_depsgraph_get()
blocks = bytearray()
for o in sorted(bpy.data.objects, key=lambda x:x.name):
    if o.type != 'MESH':
        continue
    name = o.name
    if name == 'Cochlear nerve':
        name = 'Cochlear nerve.r'
    elif name[:-2] in ('Sensory root of trigeminal nerve', 'Motor root of trigeminal nerve') and name[-2:] in ('.l','.r'):
        pass
    elif not any(m.type=='CURVE' and m.object and m.object.name=='Medulla-path' for m in o.modifiers):
        continue
    obj = o.evaluated_get(graph)
    mesh = obj.data
    reverse = obj.matrix_world.to_3x3().determinant() < 0
    positions = [point(obj.matrix_world @ v.co) for v in mesh.vertices]
    faces = [list(f.vertices)[::-1 if reverse else 1] for f in mesh.loop_triangles]
    write_block(blocks, name, positions, faces, 'h')
output=target.with_name('za-neural-meshes.gz')
output.write_bytes(gzip.compress(blocks,compresslevel=9,mtime=0))
print('Exported',output.stat().st_size,'bytes')
