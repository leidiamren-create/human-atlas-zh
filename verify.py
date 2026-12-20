"""Check every vertex and index in the assembled atlas, including the Z-Anatomy layer."""
import json, math, struct
from build import WEB

def verify():
    atlas=json.loads((WEB/'models/atlas.json').read_bytes())
    parts=atlas['parts']
    assert len(set(p['id'] for p in parts))==len(parts)==2603
    muscles=[p for p in parts if p['system']=='muscular']
    assert len(muscles)==520 and all(p.get('zh') for p in muscles)
    assert sum(p['id'].startswith('ZA-') for p in muscles)==74
    assert sum(p.get('source','').startswith('FJ15') for p in muscles)==22
    assert sum(p['indexCount']//3 for p in parts)==atlas['triangles']
    by_id={p['id']:p for p in parts}
    assert all(i in by_id for c in atlas['concepts'] for i in c['elements'])
    for c in atlas['concepts']:
        if c['id'] in ('FMA37388','FMA37389'):
            p=by_id[c['elements'][0]]
            assert p['name'].lower()==c['name'].lower() and p['conceptId']==c['id']
    for side,direction in [('Left',1),('Right',-1)]:
        for name in ('flexor pollicis brevis','latissimus dorsi','rectus abdominis','dorsal interossei of foot',
                     'gluteus maximus','tensor fasciae latae','internal oblique','transversus abdominis',
                     'superficial part of masseter','deep part of masseter','extensor digitorum brevis'):
            hits=[p for p in muscles if p['name']==side+' '+name]
            assert len(hits)==1 and sum(b[0] for b in hits[0]['bounds'])*direction>0,(side,name)
    assert sum(p['system']=='nervous' for p in parts)==418
    assert not any(p['id'].startswith('ZH-') or 'schematic' in p['name'].lower() for p in parts)
    paths=[p for p in parts if p.get('nerveSource')]
    assert len({p['zh'] for p in paths})==len(paths)==279
    assert all(p['nerveSource']=='mesh' for p in paths)
    grouped=[p for p in paths if 'segmentEnds' in p]
    assert len(grouped)==246 and sum(len(p['segmentEnds']) for p in grouped)==885
    for p in grouped:
        ends=p['segmentEnds']
        assert ends[-1]==p['indexCount']
        assert all(a<b and b%3==0 for a,b in zip([0]+ends,ends))
    for side in ('left','right'):
        for name,count in [('ophthalmic-nerve',5),('facial-nerve-vii',12),
                           ('proper-palmar-digital-branches-of-median-nerve',7),
                           ('proper-plantar-digital-branches-of-medial-plantar-nerve',5)]:
            assert len(by_id[f'ZA-N-{side}-{name}']['segmentEnds'])==count
    spinal=[p for p in paths if p['nerveRegion']==6]
    assert len(spinal)==28 and all(p['nerveSource']=='mesh' for p in spinal)
    assert all(p['bounds'][1][1]-p['bounds'][0][1]>.09 for p in spinal)
    for p in paths:
        assert p['id'].startswith('ZA-N-') and p['system']=='nervous' and p['nerveRegion'] in (1,2,4,5,6)
        if p['name'].lower().startswith(('left ','right ')):
            left=p['name'].lower().startswith('left ')
            if 'vagus nerve' not in p['name'].lower():
                assert left==(sum(b[0] for b in p['bounds'])>0),p['id']
            assert p['zh'][0]==('左' if left else '右')
            assert any(q['zh']==('右' if left else '左')+p['zh'][1:] for q in paths),p['zh']
    for side in '左右':
        for key in ['腓肠神经','坐骨神经','臀上神经','股后皮神经','足底内侧神经','足底外侧神经',
                    '肩胛背神经','胸背神经','桡神经','面神经','脊神经后根','肋间神经','三叉神经运动根']:
            assert any(p['zh'].startswith(side+key) for p in paths),key
    for i,c in enumerate(atlas['chunks']):
        buf=(WEB/c['url'][1:]).read_bytes()
        assert len(buf)==c['bytes']
        for p in parts:
            if p['chunk']!=i: continue
            pos=struct.unpack_from('<%df'%(p['vertexCount']*3),buf,p['positions'])
            if 'vagus nerve' in p['name'].lower():
                origin=[x for x,y in zip(pos[0::3],pos[1::3]) if y>1.54]
                assert origin and (sum(origin)>0)==p['name'].startswith('Left ')
            for k in range(3):
                coords=pos[k::3]
                assert all(map(math.isfinite,coords)),p['id']
                assert min(coords)>=p['bounds'][0][k]-.002 and max(coords)<=p['bounds'][1][k]+.002,p['id']
            idx=struct.unpack_from('<%dI'%p['indexCount'],buf,p['indices'])
            assert len(idx)%3==0 and max(idx)<p['vertexCount'],p['id']
    script=(WEB/'assets/index-BlBWXim5.js').read_text('utf8')
    assert 'new cx(30,96)' not in script and 'new lx(.68,.7,.028,100)' not in script
    print('Atlas OK:',len(parts),'meshes,',sum(p['indexCount']//3 for p in parts),'triangles')

if __name__=='__main__':
    verify()
