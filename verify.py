"""Check every vertex and index in the assembled atlas, including the schematic layer."""
import json, math, struct
from build import WEB

def verify():
    atlas=json.loads((WEB/'models/atlas.json').read_bytes())
    parts=atlas['parts']
    assert len(set(p['id'] for p in parts))==len(parts)==2274
    assert sum(p['system']=='nervous' for p in parts)==179
    assert sum(p['id'].startswith('ZH-') for p in parts)==40
    assert sum('plantar nerve' in p['name'] for p in parts)==4
    assert all(p['system']=='muscular' for p in parts if 'tibialis ' in p['name'].lower() and 'artery' not in p['name'].lower())
    for i,c in enumerate(atlas['chunks']):
        buf=(WEB/c['url'][1:]).read_bytes()
        assert len(buf)==c['bytes']
        for p in parts:
            if p['chunk']!=i: continue
            pos=struct.unpack_from('<%df'%(p['vertexCount']*3),buf,p['positions'])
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
