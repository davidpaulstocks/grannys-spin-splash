# docs/COMBAT_FEEL_2026-12-30.md, appendix A. The mean-luminance jump and changed share in a window round the hit point: the acceptance number for an impact frame. Kept as text; copy to tools/combatfeel/local.py to use.
"""Local read of an impact: in a window round the hit point, the mean-luminance jump and the changed share on the impact frame and after,
against the frame before. A white hit flash or an impact frame would show as a jump of tens; none shows as about zero."""
import json, sys, numpy as np
import os
BASE = os.environ.get('CF_OUT', 'reports/combatfeel-frames')  # where cap.mjs wrote <tag>/frames.json and the pictures
from PIL import Image
tag = sys.argv[1]; d = json.load(open(f'{BASE}/{tag}/frames.json')); fr = d['frames']
K = 390 / 720; TOP = -419.0
def css(lx, ly): return ((lx - 280) * K, (ly - TOP) * K)
def lum(file): return np.asarray(Image.open(f'{BASE}/{tag}/{file}').convert('L'), dtype=np.int16)
def run(sc, what, label, half=85):
    hit = None
    for f in fr:
        if f['sc'] != sc: continue
        for e in f['log']:
            if e['what'] == what: hit = (f['f'], e['a']); break
        if hit: break
    if not hit: print(label, '-'); return
    fi, a = hit
    px, py = (a[0], a[1]) if what == 'water.miss' else (a[1], a[2]) if what == 'hits._hitBoss' else (a[2], a[3])
    cx, cy = css(px, py)
    by = {f['f']: f for f in fr if f['sc'] == sc and f['file']}
    x0, x1 = int(max(0, cx - half)), int(min(390, cx + half)); y0, y1 = int(max(0, cy - half)), int(min(844, cy + half))
    ref = lum(by[fi - 1]['file'])[y0:y1, x0:x1]
    row = []
    for k in (0, 1, 2, 3, 5, 8):
        if fi + k not in by: continue
        cur = lum(by[fi + k]['file'])[y0:y1, x0:x1]
        row.append(f"{cur.mean() - ref.mean():+5.1f}/{(np.abs(cur - ref) > 40).mean() * 100:4.1f}%")
    pre = lum(by[fi - 2]['file'])[y0:y1, x0:x1] if fi - 2 in by else ref
    print(f"{label:44s} at css ({cx:3.0f},{cy:3.0f})  luma jump / changed share at +0,+1,+2,+3,+5,+8 frames: " + '  '.join(row) + f"   | frame before: {ref.mean() - pre.mean():+.1f}/{(np.abs(ref - pre) > 40).mean() * 100:.1f}%")
if tag == 'phone':
    run('s1first_1', 'hits.hitTarget', 'first throw: kill (first-pop special)')
    run('s2tap_1', 'hits.hitTarget', 'ordinary tap: kill')
    run('s3pull_3', 'hits.hitTarget', 'pulled throw: kill')
    run('s4miss_1', 'water.miss', 'miss on empty lawn')
    run('s5multi_1', 'hits.hitTarget', '3-hit creature: first hit')
    run('s5more_1', 'hits.hitTarget', '3-hit creature: the kill (bullseye)')
    run('s6weak', 'hits._hitBoss', 'boss: tapped weak-point hit', 110)
    run('s6pull', 'hits._hitBoss', 'boss: pulled hit', 110)
    run('s6final', 'hits._hitBoss', 'boss: the final blow', 110)
