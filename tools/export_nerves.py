"""Blender 4.5, -b --factory-startup --disable-autoexec Startup.blend -P tools/export_nerves.py -- assets/za-nerve-curves.gz
Z-Anatomy / BodyParts3D, modified under CC BY-SA 4.0. See NERVES.md.
"""
import bpy
import json
import gzip
import sys
from pathlib import Path

def point(p):
    return [round(v * 10000) for v in p]

curves = {}
meshes = {}
for o in bpy.data.objects:
    name = o.name
    if o.type == 'CURVE' and (any(c.name == 'Peripheral nervous system' for c in o.users_collection)
                              or o.active_material and o.active_material.name.startswith('Nerve')):
        # This particular right-foot object has no suffix in the source.
        if name == 'Common plantar digital branches of medial plantar nerve':
            name += '.r'
        assert name not in curves
        splines = []
        for spline in o.data.splines:
            assert spline.type == 'BEZIER'
            line = []
            for p in spline.bezier_points:
                coords = point(o.matrix_world @ p.co)
                for h in [p.handle_left, p.handle_right]:
                    coords += point(o.matrix_world @ h)
                line.append(coords + [round(p.radius * 100)])
            if spline.use_cyclic_u:
                line.append(line[0])
            splines.append(line)
        curves[name] = splines
    if o.type == 'MESH' and name[:-2] in ['Spinal ganglion', 'Ganglia of sympathetic trunk'] and name[-2:] in ('.l','.r'):
        reverse = o.matrix_world.to_3x3().determinant() < 0
        meshes[name] = [[point(o.matrix_world @ v.co) for v in o.data.vertices],
                        [list(t.vertices)[::-1 if reverse else 1] for t in o.data.loop_triangles]]
assert len(curves) == 246 and len(meshes) == 4
assert curves['Common plantar digital branches of medial plantar nerve.r'][0][0][0] < 0
content = json.dumps([curves, meshes], sort_keys=True, separators=(',', ':')).encode()
target = Path(sys.argv[-1])
target.write_bytes(gzip.compress(content, compresslevel=9, mtime=0))
print('Exported', target.stat().st_size, 'bytes')

# Capture the modifier-evaluated meshes, not just the 5 mm spinal cross sections.
import struct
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
    assert len(positions)<32768 and faces
    label = name.encode()
    blocks.extend(struct.pack('<BHI',len(label),len(positions),len(faces)))
    blocks.extend(label)
    for rows in [positions,faces]:
        for col in zip(*rows):
            diff = [v-u for u,v in zip((0,)+col,col)]
            blocks.extend(struct.pack('<%dh'%len(col),*diff))
    print('BAKED',name,len(positions))
output=target.with_name('za-neural-meshes.gz')
output.write_bytes(gzip.compress(blocks,compresslevel=9,mtime=0))
print('Exported',output.stat().st_size,'bytes')
