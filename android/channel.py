"""Publish the signed Android asset first, then advance the isolated update feed."""
import base64, hashlib, json, os, re, subprocess, sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from android.offline import APK, ASSETS, CODE, MANIFEST, ROOT, VERSION

REPO='leidiamren-create/human-atlas-zh'
BRANCH='android-updates'
TAG=f'v{VERSION}-android'
apk=ASSETS.parents[1]/'published'/APK
notes=ROOT/f'android/RELEASE-{VERSION}.md'
digest=json.loads((ROOT/f'android/release-{VERSION}.json').read_bytes())['sha256']


def metadata():
    if hashlib.sha256(apk.read_bytes()).hexdigest()!=digest:
        raise ValueError('APK mismatch')
    summary=next(s.strip() for s in notes.read_text('utf8').splitlines() if s.strip() and not s.startswith('#'))
    if not re.fullmatch(r'[0-9]{1,5}(\.[0-9]{1,5}){2}',VERSION) or len(summary)>600 or not 0<apk.stat().st_size<=256*1024*1024:
        raise ValueError('Invalid update metadata')
    values=dict(packageName=MANIFEST.attrib['package'],versionName=VERSION,versionCode=CODE,
                bytes=apk.stat().st_size,sha256=digest,notes=summary.replace('\\','\\\\'))
    return ''.join(f'{k}={v}\n' for k,v in values.items())


def api(path,body=None,method='POST'):
    cmd=['gh','api',f'repos/{REPO}/{path}']
    data=None
    if body is not None:
        cmd+=['--method',method,'--input','-']
        data=json.dumps(body).encode()
    return json.loads(subprocess.check_output(cmd,input=data))


def publish(content):
    if os.getenv('GITHUB_REPOSITORY')!=REPO or os.getenv('GITHUB_REF')!='refs/heads/web/pwa':
        raise ValueError('Unexpected source')
    ref=f'refs/heads/{BRANCH}'
    parents=[r['object']['sha'] for r in api(f'git/matching-refs/heads/{BRANCH}') if r['ref']==ref]
    if parents:
        old=base64.b64decode(api('contents/latest.properties?ref='+parents[0])['content']).decode()
        if old==content:
            return
        if int(re.search(r'^versionCode=(\d+)$',old,re.M)[1])>=CODE:
            raise ValueError('Increase versionCode')
    releases=api('releases?per_page=100')
    if not any(r['tag_name']==TAG for r in releases):
        subprocess.run(['gh','release','create',TAG,str(apk),'--repo',REPO,'--target',os.environ['GITHUB_SHA'],
                        '--prerelease','--title',f'HumanAtlas 中文版 {VERSION} · 安卓离线安装包',
                        '--notes-file',str(notes)],check=True)
    release=api('releases/tags/'+TAG)
    asset=next(a for a in release['assets'] if a['name']==APK)
    if release['draft'] or asset['state']!='uploaded' or asset['size']!=apk.stat().st_size or asset.get('digest')!='sha256:'+digest:
        raise ValueError('Published asset mismatch')
    tree=api('git/trees',{'tree':[dict(path='latest.properties',mode='100644',type='blob',content=content)]})
    commit=api('git/commits',dict(message='Android '+VERSION,tree=tree['sha'],parents=parents))
    if parents:
        api('git/refs/heads/'+BRANCH,dict(sha=commit['sha'],force=False),'PATCH')
    else:
        api('git/refs',dict(ref=ref,sha=commit['sha']))
    print('Published',BRANCH,VERSION)


if __name__=='__main__':
    content=metadata()
    (apk.parent/'latest.properties').write_text(content,encoding='utf8',newline='\n')
    if sys.argv[1:]==['--publish']:
        publish(content)
