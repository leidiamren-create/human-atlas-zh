"""Build a standalone HTTPS site. Run the repository build.py first."""
import base64
import gzip
import hashlib
import io
import json
import tarfile
import urllib.request
from pathlib import Path
from PIL import Image
from interface import upgrade
from profiles import prepare

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SRC = ROOT / 'build/assets/web'
OUT = ROOT / 'build/pwa'
files = {}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def emit(path, content, hashed=False):
    if isinstance(content, str):
        content = content.encode('utf-8')
    sha = digest(content)
    if hashed:
        name, ext = path.rsplit('.', 1)
        path = name + '-' + sha[:12] + '.' + ext
    target = OUT / path
    target.parent.mkdir(exist_ok=True, parents=True)
    target.write_bytes(content)
    files[path] = [len(content), sha]
    return path


def fallback():
    # Safari before 16.4 lacks DecompressionStream. Ship a local MIT decoder.
    archive = ROOT / 'build/fflate-0.8.2.tgz'
    if not archive.exists():
        urllib.request.urlretrieve('https://registry.npmjs.org/fflate/-/fflate-0.8.2.tgz', archive)
    data = archive.read_bytes()
    if base64.b64encode(hashlib.sha512(data).digest()).decode() != 'cPJU47OaAoCbg0pBvzsgpTPhmhqI5eJjh/JIu8tPj5q+T7iLvW/JAYUqmE7KOB4R1ZyEhzBaIQpQpardBF5z8A==':
        raise ValueError('fflate checksum mismatch')
    with tarfile.open(fileobj=io.BytesIO(data), mode='r:gz') as package:
        emit('fflate-LICENSE.txt', package.extractfile('package/LICENSE').read())
        return package.extractfile('package/umd/index.js').read().decode()


def models():
    atlas = json.loads((SRC / 'models/atlas.json').read_bytes())
    overrides = prepare(atlas, SRC/'models')
    for index,chunk in enumerate(atlas['chunks']):
        name = Path(chunk['url']).name
        raw = overrides[index] if index in overrides else (SRC / 'models' / name).read_bytes()
        assert len(raw) == chunk['bytes'] and len(raw) % 4 == 0
        # Reversible byte planes reduce the download without quantizing coordinates.
        packed = b''.join(raw[i::4] for i in range(4))
        blob = gzip.compress(packed, compresslevel=6, mtime=0)
        chunk['url'] = emit('models/' + name, blob, True)
        chunk.pop('gzip', None)
        chunk['gzipBytes'] = len(blob)
    return emit('models/atlas.json', json.dumps(atlas, ensure_ascii=False, separators=(',', ':')), True)


def main():
    atlas = models()
    assets = SRC / 'assets'
    code = (assets / 'index-BlBWXim5.js').read_text('utf8')
    start, end = code.index('async function _S('), code.index('var vS=class')
    code = code[:start] + (HERE / 'unpack.js').read_text('utf8') + code[end:]
    if code.count('/models/atlas.json') != 1 or code.count('className:`top-actions`') != 1:
        raise ValueError('Unexpected app version')
    code = code.replace('/models/atlas.json', atlas)
    marker = '"aria-label":`浏览面板`,children:['
    assert code.count(marker) == 1
    code = code.replace(marker, marker + '(0,Y.jsx)(Lr,{id:"atlas-access",variant:"ghost",onClick:()=>window.openAtlasMenu(),"aria-label":"离线与桌面",children:"离线"}),')
    modules = {'atlas.js': upgrade(code), 'inspect.js': (HERE/'inspect.js').read_text('utf8')}
    modules['marks.js']=(HERE/'marks.js').read_text('utf8')
    modules['profile.js']=(HERE/'profile.js').read_text('utf8')
    for name in ['notes.js', 'workout.js', 'study.js']:
        modules[name] = (assets / name).read_text('utf8')
    folder = 'app-' + digest(''.join(modules.values()).encode())[:12] + '/'
    for name, source in modules.items():
        emit(folder + name, source)
    css = '\n'.join((assets / f).read_text('utf8') for f in ['index-De57iVFb.css', 'study.css'])
    style = emit('atlas.css', css+'\n'+(HERE/'inspect.css').read_text('utf8')+'\n'+(HERE/'marks.css').read_text('utf8'), True)
    for name in ['LICENSE.txt', 'THIRD_PARTY_NOTICES.txt', 'ATTRIBUTION.md']:
        content=(SRC / name).read_bytes()
        if name=='ATTRIBUTION.md':
            content+=b'\n'+(ROOT/'PROFILES.md').read_bytes()
        emit(name, content)
    with Image.open(ROOT / 'mobile/icon.png') as icon:
        for size in [180, 192, 512]:
            buf = io.BytesIO()
            icon.convert('RGB').resize((size, size), Image.Resampling.LANCZOS).save(buf, 'PNG')
            emit(f'icon-{size}.png', buf.getvalue())
    emit('manifest.webmanifest', (HERE / 'manifest.webmanifest').read_bytes())
    decoder = emit('fflate.js', fallback(), True)
    html = (HERE / 'index.html').read_text('utf8')
    for key, value in {'BOOT': (HERE / 'boot.js').read_text('utf8'),
                       'STYLE': style, 'APP': folder + 'atlas.js', 'FALLBACK': decoder,
                       'CSS': (HERE / 'pwa.css').read_text('utf8'),
                       'MB': str(round(sum(x[0] for x in files.values()) / 1000000))}.items():
        html = html.replace('@@' + key + '@@', value)
    assert '@@' not in html
    emit('index.html', html)
    entries = json.dumps([[k, *v] for k, v in sorted(files.items())], separators=(',', ':'))
    worker = (HERE / 'sw.js').read_text('utf8')
    version = digest((entries + worker).encode())[:16]
    emit('sw.js', 'const VERSION="' + version + '",FILES=' + entries + ';\n' + worker)
    emit('.nojekyll', b'')
    # A deployment must contain exactly this build, including when rebuilt locally.
    for path in OUT.rglob('*'):
        if path.is_file() and path.relative_to(OUT).as_posix() not in files:
            if path.parent == OUT / 'models' or path.parent.name.startswith('app-') or path.name.startswith(('fflate-', 'atlas-')):
                path.unlink()
    print(version, len(files), 'files,', sum(v[0] for v in files.values()), 'bytes')


if __name__ == '__main__':
    main()
