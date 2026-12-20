"""Publish identical signed bytes without uploading the private key.

The receipt stores the APK signing block, Android classes and ZIP headers.
Large offline web assets are recreated from the pinned build, and then the
whole result must match the locally signed SHA-256 before it can be used.
"""
import argparse, base64, hashlib, json, struct, zipfile, zlib
from pathlib import Path
from build import OUT, ROOT

receipt = ROOT/'release-0.4.json'
apk = OUT/'HumanAtlas-ZH-0.4-preview.apk'
sha = lambda data: hashlib.sha256(data).hexdigest()

def make():
    data=apk.read_bytes()
    spans=[]
    pos=0
    with zipfile.ZipFile(apk) as z:
        for item in sorted(z.infolist(),key=lambda e:e.header_offset):
            if not item.filename.startswith('assets/web/'): continue
            assert item.compress_type==zipfile.ZIP_DEFLATED
            offset=item.header_offset
            start=offset+30+sum(struct.unpack_from('<HH',data,offset+26))
            spans.append([base64.b64encode(data[pos:start]).decode(),item.filename,sha(z.read(item))])
            pos=start+item.compress_size
    spans.append([base64.b64encode(data[pos:]).decode(),'',''])
    receipt.write_text(json.dumps(dict(sha256=sha(data),spans=spans),indent=2)+'\n',encoding='ascii',newline='\n')

def restore():
    info=json.loads(receipt.read_bytes())
    result=bytearray()
    for segment,name,digest in info['spans']:
        result.extend(base64.b64decode(segment))
        if not name: continue
        assert name.startswith('assets/web/') and '..' not in name
        data=(OUT/name).read_bytes()
        if sha(data)!=digest: raise ValueError('Asset mismatch: '+name)
        compressor=zlib.compressobj(6,zlib.DEFLATED,-15)
        for i in range(0,len(data),8192):
            result.extend(compressor.compress(data[i:i+8192]))
        result.extend(compressor.flush())
    if sha(result)!=info['sha256']:
        raise ValueError('SHA-256 mismatch, check compressor: '+zlib.ZLIB_RUNTIME_VERSION)
    (OUT/'published').mkdir(exist_ok=True)
    (OUT/'published'/apk.name).write_bytes(result)
    print(apk.name,sha(result))

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--record',action='store_true')
    if p.parse_args().record: make()
    restore()
