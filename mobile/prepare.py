"""Generate self-contained Web directories for WKWebView and ArkWeb."""
import argparse
import base64
import shutil
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SRC = ROOT / 'build/assets/web'
TARGETS = {
    'ios': ('Web', 'Assets.xcassets/AppIcon.appiconset/icon.png'),
    'harmony': ('entry/src/main/resources/rawfile/web', 'AppScope/resources/base/media/icon.png'),
}


def script():
    js = SRC / 'assets'
    main = (js / 'index-BlBWXim5.js').read_text('utf8')
    prefix = "import {muscleNote} from './notes.js';import {mountStudy,labels} from './study.js';"
    if not main.startswith(prefix):
        raise ValueError('Unexpected entry module')
    main = main[len(prefix):]
    for item in ('a?i.gzip:i.url', chr(96) + '/models/atlas.json' + chr(96)):
        if main.count('fetch(' + item) != 1:
            raise ValueError('Unexpected loader')
        main = main.replace('fetch(' + item, 'atlasData(' + item)
    out = ["(()=>{'use strict';", (HERE / 'local.js').read_text('utf8')]
    for file, names in [('notes', 'muscleNote'), ('workout', 'createWorkout'), ('study', 'mountStudy,labels')]:
        src = (js / (file + '.js')).read_text('utf8')
        src = src.replace("import {createWorkout} from './workout.js';", '').replace('export ', '')
        out.extend(['const {' + names + '}=(()=>{', src, 'return {' + names + '}})();'])
    return '\n'.join([*out, main, '})();\n'])


def prepare(platform):
    rel, icon = TARGETS[platform]
    dest = ROOT / platform / rel
    logo = ROOT / platform / icon
    logo.parent.mkdir(exist_ok=True, parents=True)
    shutil.copyfile(HERE / 'icon.png', logo)
    (dest / 'assets').mkdir(exist_ok=True, parents=True)
    (dest / 'models').mkdir(exist_ok=True)
    for path in [*SRC.glob('*.txt'), SRC / 'ATTRIBUTION.md', SRC / 'favicon.svg', *SRC.glob('assets/*.css')]:
        shutil.copyfile(path, dest / path.relative_to(SRC))
    html = (SRC / 'index.html').read_text('utf8')
    html = html.replace('type="module" crossorigin', 'defer').replace(' crossorigin', '')
    html = html.replace('href="/', 'href="').replace('src="/assets/index-BlBWXim5.js"', 'src="assets/atlas.js"')
    (dest / 'index.html').write_text(html, encoding='utf8', newline='\n')
    (dest / 'assets/atlas.js').write_text(script(), encoding='utf8', newline='\n')
    for path in (SRC / 'models').iterdir():
        encoded = base64.b64encode(path.read_bytes())
        out = dest / 'models' / (path.name + '.js')
        out.write_bytes(b'document.currentScript.decodeAtlas?.("' + encoded + b'");\n')
        if base64.b64decode(out.read_bytes().split(b'"')[1], validate=True) != path.read_bytes():
            raise ValueError(path.name)
    print('Prepared', dest)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('platform', nargs='?', choices=[*TARGETS, 'both'], default='both')
    args = parser.parse_args()
    for name in TARGETS:
        if args.platform in ('both', name):
            prepare(name)
