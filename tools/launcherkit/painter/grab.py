"""grab.py target: wait up to 45 s for a Gemini/Flow download in ~/Downloads under 120 s old, move it to target."""
import sys, os, time, glob, shutil
from PIL import Image
target = sys.argv[1]
dl = os.path.expanduser('~/Downloads')
t0 = time.time()
while time.time() - t0 < 45:
    now = time.time()
    c = [f for f in glob.glob(os.path.join(dl, '*')) if (os.path.basename(f).startswith('Gemini_Generated_Image') or f.endswith('.jpg') or f.endswith('.png') or f.endswith('.jpeg')) and not f.endswith('.crdownload') and now - os.path.getmtime(f) < 120]
    if c:
        c.sort(key=os.path.getmtime)
        f = c[-1]
        s1 = os.path.getsize(f); time.sleep(1.0)
        if os.path.getsize(f) == s1 and s1 > 0:
            if os.path.exists(target):
                print('TARGET EXISTS, not overwriting:', target); sys.exit(2)
            shutil.move(f, target)
            im = Image.open(target)
            print('moved', os.path.basename(f), '->', target, im.size, os.path.getsize(target)); sys.exit(0)
    time.sleep(1)
print('no new download found'); sys.exit(1)
