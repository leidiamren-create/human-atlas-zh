"""Build the self-contained Android web assets without a network or service worker."""
import json
from xml.etree import ElementTree
from pathlib import Path
from pwa.interface import upgrade
from pwa.profiles import prepare

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/'build/android08/assets/web'
MANIFEST=ElementTree.parse(ROOT/'android/AndroidManifest.xml').getroot()
NS='{http://schemas.android.com/apk/res/android}'
VERSION=MANIFEST.attrib[NS+'versionName']
CODE=int(MANIFEST.attrib[NS+'versionCode'])
APK=f'HumanAtlas-ZH-{VERSION}.apk'


def package(src):
    (ASSETS/'models').mkdir(parents=True,exist_ok=True)
    (ASSETS/'assets').mkdir(exist_ok=True)
    atlas=json.loads((src/'models/atlas.json').read_bytes())
    overrides=prepare(atlas,src/'models')
    for k,chunk in enumerate(atlas['chunks']):
        name=Path(chunk['url']).name
        raw=overrides[k] if k in overrides else (src/'models'/name).read_bytes()
        assert len(raw)==chunk['bytes'] and len(raw)%4==0
        # Deflate in the signed APK handles compression. Restore byte planes on read.
        (ASSETS/'models'/name).write_bytes(b''.join(raw[i::4] for i in range(4)))
        chunk['url']='/models/'+name
        chunk.pop('gzip',None)
        chunk.pop('gzipBytes',None)
    (ASSETS/'models/atlas.json').write_text(json.dumps(atlas,ensure_ascii=False,separators=(',',':')),encoding='utf8',newline='\n')
    assets=src/'assets'
    code=(assets/'index-BlBWXim5.js').read_text('utf8')
    start,end=code.index('async function _S('),code.index('var vS=class')
    unpack="""async function _S(response,size){
      if(!response.ok)throw Error('无法读取本地模型');
      const input=new Uint8Array(await response.arrayBuffer()),out=new Uint8Array(size),n=size/4;
      if(input.length!==size)throw Error('本地模型文件不完整');
      for(let i=0;i<n;i++){
        out[4*i]=input[i];out[4*i+1]=input[i+n];
        out[4*i+2]=input[i+2*n];out[4*i+3]=input[i+3*n];
      }
      return out.buffer;
    }"""
    code=upgrade(code[:start]+unpack+code[end:])
    marker='className:`about-copy`,children:['
    assert code.count(marker)==1
    link='(0,Y.jsx)(`a`,{href:"/check-update",style:{display:"block",padding:"12px",borderRadius:"10px",background:"#006761",color:"white",textAlign:"center",textDecoration:"none"},children:"检查更新 · 当前版本 '+VERSION+'"}),'
    code=code.replace(marker,marker+link)
    (ASSETS/'assets/atlas.js').write_text(code,encoding='utf8',newline='\n')
    for path in [assets/'notes.js',assets/'workout.js',assets/'study.js',ROOT/'pwa/inspect.js',ROOT/'pwa/profile.js',ROOT/'pwa/marks.js']:
        script=path.read_text('utf8')
        if path.name=='study.js':
            marker="if(document.querySelector('[role=dialog],.detail-sheet,.search-panel'))"
            assert marker in script
            script=script.replace(marker,"""const dismiss=document.querySelector('.inspect-info[open] summary,.layers-panel.mobile-open .panel-heading button,.search-panel .panel-heading button');
    if(dismiss){dismiss.click();return true}
    const cancel=document.querySelector('.cancel-pick');
    if(cancel&&!document.querySelector('[role=dialog]')){cancel.click();return true}
    """+marker)
        (ASSETS/'assets'/path.name).write_text(script,encoding='utf8',newline='\n')
    style='\n'.join(path.read_text('utf8') for path in [assets/'index-De57iVFb.css',assets/'study.css',ROOT/'pwa/inspect.css',ROOT/'pwa/marks.css'])
    (ASSETS/'assets/atlas.css').write_text(style,encoding='utf8',newline='\n')
    (ASSETS/'index.html').write_text("""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>人体图谱·研习</title><link rel="stylesheet" href="/assets/atlas.css">
<script type="module" src="/assets/atlas.js"></script></head>
<body><div id="root"></div></body></html>""",encoding='utf8',newline='\n')
    for name in ['ATTRIBUTION.md','LICENSE.txt','THIRD_PARTY_NOTICES.txt']:
        content=(src/name).read_text('utf8')
        if name=='ATTRIBUTION.md':
            content+='\n'+(ROOT/'PROFILES.md').read_text('utf8')
        (ASSETS/name).write_text(content,encoding='utf8',newline='\n')
    assert len(atlas['chunks'])==19
    assert sum(p.get('profile')=='female' for p in atlas['parts'])==15
    return ASSETS
