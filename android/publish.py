"""Reconstruct the locally signed Android release using only public data."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import release
from build import ROOT, OUT, WEB
from android.offline import VERSION, APK, ASSETS, package

release.receipt=ROOT/f'android/release-{VERSION}.json'
release.apk=OUT/APK
release.OUT=ASSETS.parents[1]
if __name__=='__main__':
    if '--record' in sys.argv:
        release.make()
    else:
        package(WEB)
    release.restore()
