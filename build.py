"""Build the offline web app or a signed Android APK from the pinned preview."""
from pathlib import Path
import argparse, hashlib, json, os, shutil, subprocess, urllib.request, zipfile
from muscle_names import name_muscles, translate
from supplement import extend
from nerves import append_nerves

ROOT = Path(__file__).resolve().parent
OUT = ROOT/'build'
WEB = OUT/'assets/web'
URL = 'https://github.com/leidiamren-create/human-atlas-zh/releases/download/v0.3-preview/HumanAtlas-ZH-0.3-preview.apk'
SHA = '5d5ccd69009b2f47f6067448146cb6e52c34865db7a8079d9c0b30c6eecd6e62'


def adapt(code):
    # This adapter is pinned to one verified 0.3 bundle. Fail on changed anchors.
    def replace(old,new):
        nonlocal code
        if code.count(old)!=1:
            raise RuntimeError('Unexpected baseline: '+old)
        code = code.replace(old,new)
    start = code.index('let O=new T_(new cx(30,96)')
    stop = code.index('let F=Zm.ceilPowerOfTwo',start)
    code = code[:start]+code[stop:]
    replace('x.maxPolarAngle=Math.PI*.96','x.maxPolarAngle=Math.PI')
    replace('function H(e){let t=e.toLowerCase().trim();','function H(e){let t=e.toLowerCase().trim();if(studyNames[t])return studyNames[t];')
    replace('1.8*t.clientHeight/Math.max(160,t.clientHeight-350)','1.87*t.clientHeight/Math.max(140,t.clientHeight-425)')
    replace('n>.1||r?.85:.68,0),b.position','n>.1?.85:r?.85-.021*(c-1):.68,0),b.position')
    replace('let be=new Vx,xe=-1,Se=', 'const study=mountStudy({atlas:e,renderer:v,scene:y,camera:b,controls:x,meshes:V,Mesh:T_,Material:dx,Scene:$b,Light:Bx,Raycaster:tS,Vector:Q,Attr:Xg,Geometry:s_,Cylinder:lx,title:studyTitle,refresh:()=>{l=!0},ready:()=>u});let be=new Vx,xe=-1,Se=')
    replace('c=requestAnimationFrame(Se);let r=', 'c=requestAnimationFrame(Se);if(study.frame())return;let r=')
    replace('if(!_e.up(t.pointerId,t.clientX,t.clientY)||!u)return;', 'if(!_e.up(t.pointerId,t.clientX,t.clientY)||!u||study.pick(t))return;')
    replace('me.disconnect(),x.dispose()', 'study.dispose(),me.disconnect(),x.dispose()')
    replace('个模型部件 ', '个解剖部件 ')
    replace('数据模型未作医学修订。','0.6.2 神经专题直接使用 Z-Anatomy 神经分支、神经节和脊髓传导束的三维表面网格（CC BY-SA 4.0）。经过配准与显示增强，非临床定位数据。0.5 新增全身运动与肌肉细分，新增肌肉网格来自 Z-Anatomy 及 Johan Bellander 的 BodyExplorer（CC BY-SA 4.0，已做坐标转换与配准）。颜色仅示意肌群分工，非肌电测量。足底分层与关节运动为教学演示。')
    replace('te=y?S(y.name):null','te=y?(muscleNote(y.name)??S(y.name)):null')
    replace('href:`https://lifesciencedb.jp/bp3d/`,target:`_blank`,rel:`noreferrer`,children:[`解剖模型来源：BodyParts3D `',
            'href:y?.nerveSource||y?.id.startsWith("ZA-")?"https://github.com/Z-Anatomy/Models-of-human-anatomy":"https://lifesciencedb.jp/bp3d/",target:`_blank`,rel:`noreferrer`,children:[y?.nerveSource?"神经走行 · CC BY-SA 4.0 ":y?.id.startsWith("ZA-")?"Z-Anatomy · CC BY-SA 4.0 ":"BodyParts3D · CC BY 4.0 "')
    return code


def web(apk):
    if not apk.exists():
        apk.parent.mkdir(parents=True,exist_ok=True)
        urllib.request.urlretrieve(URL,apk)
    if hashlib.sha256(apk.read_bytes()).hexdigest()!=SHA:
        raise ValueError('Unexpected 0.3 APK checksum')
    with zipfile.ZipFile(apk) as z:
        for f in z.namelist():
            if f.startswith('assets/web/'):
                z.extract(f,OUT)
    folder = WEB/'models'
    atlas = json.loads((folder/'atlas.json').read_bytes())
    # Undo the Android byte-plane packing to serve ordinary typed arrays.
    for c in atlas['chunks']:
        path = folder/Path(c['url']).name
        raw = path.read_bytes()
        assert len(raw)==c['bytes'] and len(raw)%4==0
        data = bytearray(len(raw))
        n = len(raw)//4
        for i in range(4):
            data[i::4] = raw[n*i:n*(i+1)]
        path.write_bytes(data)
    names = {}
    for part in atlas['parts']:
        name = part['name'].lower()
        if name.startswith(('left tibialis ','right tibialis ','left fibularis ','right fibularis ')):
            part['system']='muscular'
        if name.endswith(('subscapularis','levator scapulae')):
            part['system']='muscular'
        if name.endswith('iliotibial tract'):
            part['system']='connective'
    append_nerves(atlas,folder)
    extend(atlas,folder)
    name_muscles(atlas)
    for c in atlas['concepts']:
        label=translate(c['name'])
        if label: names[c['name'].lower()]=label
    for part in atlas['parts']:
        if 'zh' in part:
            names[part['name'].lower()]=part['zh']
    (folder/'atlas.json').write_text(json.dumps(atlas,ensure_ascii=False,separators=(',',':')),encoding='utf8')
    js = WEB/'assets/index-BlBWXim5.js'
    prefix = "import {muscleNote} from './notes.js';import {mountStudy,labels} from './study.js';const studyTitle=H;const studyNames=Object.assign(Object.create(null),labels,"+json.dumps(names,ensure_ascii=False)+");\n"
    js.write_text(prefix+adapt(js.read_text('utf8')),encoding='utf8',newline='\n')
    shutil.copyfile(ROOT/'notes.js',js.with_name('notes.js'))
    shutil.copyfile(ROOT/'workout.js',js.with_name('workout.js'))
    shutil.copyfile(ROOT/'study.js',js.with_name('study.js'))
    shutil.copyfile(ROOT/'study.css',js.with_name('study.css'))
    html = WEB/'index.html'
    html.write_text(html.read_text('utf8').replace('</head>','<link rel="stylesheet" href="/assets/study.css"></head>'),encoding='utf8',newline='\n')
    with (WEB/'ATTRIBUTION.md').open('a',encoding='utf8',newline='\n') as f:
        f.write('\nZ-Anatomy nerve data replaces the former ZH- diagrams. Includes layer corrections, foot studies and illustrative joint motion. No clinical validation.\n')
        f.write((ROOT/'MUSCLES.md').read_text('utf8'))
        f.write('\n'+(ROOT/'NERVES.md').read_text('utf8'))
    print(len(atlas['parts']),'meshes',len(names),'additional labels')


def android():
    from android.offline import APK,package
    packaged=package(WEB)
    sdk = Path(os.environ['ANDROID_HOME'])
    bt = sdk/'build-tools'/os.environ.get('BUILD_TOOLS','35.0.1')
    jar = sdk/'platforms/android-35/android.jar'
    key = Path(os.environ['ATLAS_KEY']).resolve()
    if not key.exists() or not os.environ.get('ATLAS_PASS'):
        raise ValueError('Provide ATLAS_KEY and ATLAS_PASS')
    def run(*args):
        subprocess.run([str(x) for x in args],check=True,cwd=OUT)
    src = ROOT/'android'
    ext = '.exe' if os.name=='nt' else ''
    cmd = '.bat' if os.name=='nt' else ''
    run(bt/('aapt'+ext),'package','-f','-M',src/'AndroidManifest.xml','-S',src/'res','-I',jar,'-F','base.apk')
    (OUT/'classes').mkdir(exist_ok=True)
    run('javac','-encoding','UTF-8','--release','8','-classpath',jar,'-d','classes',*sorted(src.glob('*.java')))
    run(bt/('d8'+cmd),'--min-api','26','--lib',jar,'--output','.',*sorted((OUT/'classes').rglob('*.class')))
    with zipfile.ZipFile(OUT/'base.apk','a',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        z.write(OUT/'classes.dex','classes.dex')
        for path in sorted(packaged.rglob('*')):
            if path.is_file():
                z.write(path,'assets/web/'+path.relative_to(packaged).as_posix())
    run(bt/('zipalign'+ext),'-f','-p','4','base.apk','aligned.apk')
    result = APK
    run(bt/('apksigner'+cmd),'sign','--ks',key,'--ks-pass','env:ATLAS_PASS','--out',result,'aligned.apk')
    run(bt/('apksigner'+cmd),'verify','--verbose','--print-certs',result)
    run(bt/('zipalign'+ext),'-c','-p','4',result)
    print(result,hashlib.sha256((OUT/result).read_bytes()).hexdigest())


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--base',type=Path,default=OUT/'original.apk')
    parser.add_argument('--apk',action='store_true')
    args=parser.parse_args()
    web(args.base)
    if args.apk:
        android()
