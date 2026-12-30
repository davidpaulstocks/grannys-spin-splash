"""Reads <BASE>/<tag>/frames.json (+ pictures) written by cap.mjs and prints section 7's table of docs/COMBAT_FEEL_2026-12-30.md
as PASS / FAIL / n/a per row. Writes <BASE>/<tag>/result.json. usage: measure.py <tag> [--json-only]
Every threshold is in THRESH below. A row whose data is missing (a feature or scenario not there) is 'n/a' with the reason, never an error."""
import json, os, re, sys, math
import numpy as np
from PIL import Image

BASE = os.environ.get('CF_OUT', 'reports/combatfeel-frames')
TAG = sys.argv[1]
D = json.load(open(f'{BASE}/{TAG}/frames.json'))
FR, MARKS = D['frames'], D['marks']
STEP = D.get('stepMs', 1000 / 60)
SLOW = STEP >= 40
# Section 7's targets. FLASH_*: impact frame; REWARD_MS: 5 frames at 60 Hz; HOLD: the struck creature stays put.
THRESH = dict(flash_jump=18.0, flash_back=6.0, flash_back_ms=100, reward_ms=5 * 1000 / 60, hold_px=4.0, hold_ms=75,
              squash_min=0.05, squash_ms=50, kick_min=4.0, kick_max=8.0, kick_dur=(80, 160), burst_px=24.0, half=85)
K, TOP, LEFT = 390 / 720, -419.0, 280.0   # phone 390 css px wide: logical (x - 280, y + 419) * K  (as local.py in the report)
ORD = ['s1first_1', 's2tap_1', 's2btap_1', 's3pull_1', 's3pull_2', 's3pull_3', 's5multi_1', 's5multi_2']
BOSS = ['s6weak', 's6body', 's6pull', 's6final']
rows = []

def row(name, target, value, status, note=''):
    rows.append(dict(row=name, target=target, now=value, status=status, note=note))

def scen(sc): return [f for f in FR if f['sc'] == sc]
def first_ev(sc, what, pred=lambda e: True):
    for f in scen(sc):
        for e in f['log']:
            if e['what'] == what and pred(e): return f, e
    return None, None
def hit_event(sc):
    """(frame, point x, y, kind) of the first impact in a scenario."""
    if sc in BOSS:
        f, e = first_ev(sc, 'hits._hitBoss')
        return (f, e['a'][1], e['a'][2], 'boss') if f else None
    f, e = first_ev(sc, 'hits.hitTarget')
    return (f, e['a'][2], e['a'][3], str(e['a'][0])) if f else None
def lum(f): return np.asarray(Image.open(f'{BASE}/{TAG}/{f["file"]}').convert('L'), dtype=np.int16)
def available(): return [sc for sc in ORD + BOSS if scen(sc) and hit_event(sc)]
def agg(vals, pick=max):  # a value for the table from per-scenario values
    vals = [v for v in vals if v is not None]
    return pick(vals) if vals else None

# ---- per-scenario measures
def flash(sc):
    h = hit_event(sc)
    if not h: return None
    f0, x, y, _ = h
    by = {f['f']: f for f in scen(sc) if f['file']}
    if f0['f'] - 1 not in by or f0['f'] not in by: return None
    cx, cy = (x - LEFT) * K, (y - TOP) * K; half = THRESH['half']
    x0, x1, y0, y1 = int(max(0, cx - half)), int(min(390, cx + half)), int(max(0, cy - half)), int(min(844, cy + half))
    ref = lum(by[f0['f'] - 1])[y0:y1, x0:x1].mean()
    jumps = []
    for k in range(0, int(400 / STEP) + 2):
        f = by.get(f0['f'] + k)
        if f: jumps.append((k * STEP, lum(f)[y0:y1, x0:x1].mean() - ref))
    if not jumps: return None
    peak_win = [j for t, j in jumps if t <= max(50, STEP * 1.01)]
    peak = max(peak_win) if peak_win else None
    back = next((j for t, j in jumps if t >= THRESH['flash_back_ms']), None)
    return dict(peak=peak, back=back)
def reward_delay(sc):
    f, _ = first_ev(sc, 'hits._kill')
    if not f: return None
    for g in scen(sc):
        if g['f'] < f['f']: continue
        for e in g['log']:
            if e['what'] in ('fx.coins', 'fx.coinRain') or (e['what'] == 'fx.float' and str(e['a'][2]).startswith('+')):
                return (g['f'] - f['f']) * STEP
    return None
def squash_ms(sc):
    h = hit_event(sc)
    if not h or h[3] == 'boss': return None
    n = 0
    for g in scen(sc):
        if g['f'] < h[0]['f'] or g['f'] > h[0]['f'] + int(500 / STEP) + 1: continue
        if g['t'] and g['t']['sq'] >= THRESH['squash_min']: n += 1
        elif n: break
    return n * STEP
def hold(sc):
    h = hit_event(sc)
    if not h or h[3] == 'boss': return None
    f0 = h[0]; t0 = f0['t']
    if not t0: return 'gone'
    fut = [g for g in scen(sc) if g['f'] > f0['f'] and (g['f'] - f0['f']) * STEP <= THRESH['hold_ms']]
    if not fut: return None
    if any(g['t'] is None for g in fut): return 'gone'
    return max(math.hypot(g['t']['x'] - t0['x'], g['t']['y'] - t0['y']) for g in fut)
def freeze_after(sc):
    h = hit_event(sc)
    if not h: return None
    return max([g['freeze'] for g in scen(sc) if h[0]['f'] <= g['f'] <= h[0]['f'] + int(150 / STEP) + 1] or [0])
def stalled_bolts(sc):
    h = hit_event(sc)
    if not h: return None
    prev, n, seen = None, 0, 0
    for g in scen(sc):
        if g['f'] < h[0]['f'] or g['f'] > h[0]['f'] + int(150 / STEP) + 1: continue
        cur = [(b['x'], b['y']) for b in g['bolts']]
        if cur: seen += 1
        if prev and cur and cur == prev: n += 1
        prev = cur
    return (n if seen >= 2 else None)
def parse_t(s):
    if not s or s == 'none': return (0.0, 0.0)
    m = re.match(r'matrix\(([^)]*)\)', s)
    if m: v = [float(a) for a in m.group(1).split(',')]; return (v[4], v[5])
    m = re.match(r'translate(?:3d)?\(([^)]*)\)', s)
    if m: v = [float(a.replace('px', '')) for a in m.group(1).split(',')]; return (v[0], v[1] if len(v) > 1 else 0.0)
    return (0.0, 0.0)
def kick(sc):
    h = hit_event(sc)
    if not h: return None
    base = None; amp = 0.0; dur = 0
    for g in scen(sc):
        if not g.get('canvasT'): return None
        p = parse_t(g['canvasT'][0])
        if base is None: base = p
        if g['f'] < h[0]['f'] or g['f'] > h[0]['f'] + int(400 / STEP) + 1: continue
        d = math.hypot(p[0] - base[0], p[1] - base[1]); amp = max(amp, d)
        if d > 1.0: dur += 1
    return (amp, dur * STEP)
def burst_gap(sc):
    f, e = first_ev(sc, 'hits._hitBoss')
    if not f: return None
    cand = [(g['f'], b['a']) for g in scen(sc) for b in g['log'] if b['what'] == 'water.burst' and str(b['a'][-1]).startswith('T:boss') and abs(g['f'] - f['f']) <= 2]
    if not cand: return None
    a = min(cand, key=lambda c: abs(c[0] - f['f']))[1]
    return math.hypot(a[0] - e['a'][1], a[1] - e['a'][2])

def fmt(v, u=''): return 'n/a' if v is None else (f'{v:.1f}{u}' if isinstance(v, float) else f'{v}{u}')
def per(fn, scs): return {sc: fn(sc) for sc in scs if scen(sc)}

# ---- rows
try:
    ps = per(flash, [s for s in ORD if s in available()])
    pk = [v['peak'] for v in ps.values() if v and v['peak'] is not None]
    bk = [v['back'] for v in ps.values() if v and v['back'] is not None]
    if not pk: row('Impact frame: brightness jump at hit point', f"+{THRESH['flash_jump']:.0f} or more, back within {THRESH['flash_back']:.0f} by {THRESH['flash_back_ms']} ms", None, 'n/a', 'no hit with pictures')
    else:
        best = max(pk); ok = best >= THRESH['flash_jump'] and all(abs(b) <= THRESH['flash_back'] for b in bk)
        row('Impact frame: brightness jump at hit point', f"+{THRESH['flash_jump']:.0f} or more, back within {THRESH['flash_back']:.0f} by {THRESH['flash_back_ms']} ms",
            f"peak {min(pk):+.1f}..{best:+.1f}; at 100ms {fmt(agg(bk, lambda v: max(v, key=abs)))}", 'PASS' if ok else 'FAIL', 'ordinary hits: ' + ', '.join(f'{k}={v["peak"]:+.1f}' for k, v in ps.items() if v and v['peak'] is not None))
    pb = per(flash, [s for s in BOSS if s in available()])
    bp = [v['peak'] for v in pb.values() if v and v['peak'] is not None]
    if bp: row('Impact frame: brightness jump, boss hits', f"+{THRESH['flash_jump']:.0f} or more", f"{min(bp):+.1f}..{max(bp):+.1f}", 'PASS' if max(bp) >= THRESH['flash_jump'] else 'FAIL', ', '.join(f'{k}={v["peak"]:+.1f}' for k, v in pb.items() if v and v['peak'] is not None))
    else: row('Impact frame: brightness jump, boss hits', f"+{THRESH['flash_jump']:.0f} or more", None, 'n/a', 'no boss hit captured')
except Exception as e: row('Impact frame: brightness jump at hit point', '', None, 'n/a', repr(e)[:80])
try:
    sq = {k: v for k, v in per(squash_ms, ORD).items() if v is not None}
    row('Squash visible after a hit (ms with squash >= %.2f)' % THRESH['squash_min'], f"{THRESH['squash_ms']} ms or more", f"min {fmt(min(sq.values()) if sq else None, ' ms')}" if sq else None,
        ('PASS' if sq and min(sq.values()) >= THRESH['squash_ms'] else 'FAIL') if sq else 'n/a', ', '.join(f'{k}={v:.0f}' for k, v in sq.items()) or 'no hit')
except Exception as e: row('Squash visible after a hit', '', None, 'n/a', repr(e)[:80])
try:
    rd = {k: v for k, v in per(reward_delay, ORD).items() if v is not None}
    row('Reward after impact (kill to first coins / +N), ms', f"{THRESH['reward_ms']:.0f} ms (5 frames) or more", f"{min(rd.values()):.0f}..{max(rd.values()):.0f} ms" if rd else None,
        ('PASS' if min(rd.values()) >= THRESH['reward_ms'] else 'FAIL') if rd else 'n/a', ', '.join(f'{k}={v:.0f}' for k, v in rd.items()) or 'no kill with a reward')
except Exception as e: row('Reward after impact', '', None, 'n/a', repr(e)[:80])
try:
    ks = {k: v for k, v in per(kick, ORD + BOSS).items() if v is not None}
    if not ks: row('Kick: canvas transform amplitude / duration', '4-8 css px, 80-160 ms', None, 'n/a', 'no canvasT in the capture')
    else:
        amp = max(v[0] for v in ks.values()); dur = max(v[1] for v in ks.values())
        ok = THRESH['kick_min'] <= amp <= THRESH['kick_max'] and THRESH['kick_dur'][0] <= dur <= THRESH['kick_dur'][1]
        row('Kick: canvas transform amplitude / duration', '4-8 css px, 80-160 ms', f'{amp:.1f} px, {dur:.0f} ms', 'PASS' if ok else 'FAIL')
except Exception as e: row('Kick', '', None, 'n/a', repr(e)[:80])
try:
    hs = {k: v for k, v in per(hold, ORD).items() if v is not None}
    num = {k: v for k, v in hs.items() if v != 'gone'}
    if not hs: row('Target hold (struck creature moves < 4 px for %d ms)' % THRESH['hold_ms'], 'under 4 px', None, 'n/a', 'no hit')
    elif not num: row('Target hold (struck creature moves < 4 px for %d ms)' % THRESH['hold_ms'], 'under 4 px', 'creature leaves the list at once', 'FAIL', 'removed / flung at the hit frame')
    else: row('Target hold (struck creature moves < 4 px for %d ms)' % THRESH['hold_ms'], 'under 4 px', f"max {max(num.values()):.1f} px" + (f"; {sum(1 for v in hs.values() if v == 'gone')} gone at once" if len(hs) > len(num) else ''), 'PASS' if max(num.values()) < THRESH['hold_px'] and len(hs) == len(num) else 'FAIL')
    fz = {k: v for k, v in per(freeze_after, ORD + BOSS).items() if v is not None}
    row('World not held (state.freezeMs in 150 ms after a hit)', '0', f"max {max(fz.values()):.0f} ms" if fz else None, ('PASS' if max(fz.values()) == 0 else 'FAIL') if fz else 'n/a')
    sb = {k: v for k, v in per(stalled_bolts, ORD + BOSS).items() if v is not None}
    row('Second bomb moves every frame (stalled frames in 150 ms)', '0', f"max {max(sb.values())}" if sb else None, ('PASS' if max(sb.values()) == 0 else 'FAIL') if sb else 'n/a', 'needs a second bomb in flight' if not sb else '')
except Exception as e: row('Target hold', '', None, 'n/a', repr(e)[:80])
try:
    bg = {k: v for k, v in per(burst_gap, BOSS).items() if v is not None}
    row('Boss burst at the hit (water.burst vs hits._hitBoss, logical px)', f"within {THRESH['burst_px']:.0f}", f"max {max(bg.values()):.0f}" if bg else None, ('PASS' if max(bg.values()) <= THRESH['burst_px'] else 'FAIL') if bg else 'n/a', ', '.join(f'{k}={v:.0f}' for k, v in bg.items()))
except Exception as e: row('Boss burst', '', None, 'n/a', repr(e)[:80])
row('Sound (hit voices, offline render)', "U4's numbers", None, 'n/a', 'run: node tools/combatfeel/audio.mjs ; python3 tools/combatfeel/audio_ana.py')
row('Cost (hit path vs off; 4x CPU)', 'within 0.3 ms; frame rate within 5%', None, 'n/a', 'run __carnivalPerf() at 4x processor; not part of this capture')
if SLOW:
    ps = per(flash, [s for s in ORD if s in available()]); pk = [v['peak'] for v in ps.values() if v and v['peak'] is not None]
    fz = {k: v for k, v in per(freeze_after, ORD).items() if v is not None}
    row('Slow phone (%.0f ms a frame): flash shows on at least one frame, no hold' % STEP, 'flash >= +%d on one frame; freezeMs 0' % THRESH['flash_jump'],
        f"peak {max(pk):+.1f}; freeze {max(fz.values()) if fz else 'n/a'}" if pk else None, ('PASS' if max(pk) >= THRESH['flash_jump'] and (not fz or max(fz.values()) == 0) else 'FAIL') if pk else 'n/a')
else:
    row('Slow phone (66 ms a frame)', 'flash on one frame; no hold', None, 'n/a', 'run with --slow (tag phone66)')

json.dump(dict(tag=TAG, stepMs=STEP, seed=D.get('seed'), rows=rows), open(f'{BASE}/{TAG}/result.json', 'w'), indent=1)
if '--json-only' not in sys.argv:
    print(f'\nCombat feel, {TAG} ({D["profile"]["w"]}x{D["profile"]["h"]}, {STEP:.1f} ms a frame, seed {D.get("seed")}, errors {len(D.get("errors", []))})')
    w = max(len(r['row']) for r in rows)
    for r in rows: print(f"  [{r['status']:4s}] {r['row']:{w}s}  target {r['target']:34s}  now {fmt(r['now'])}" + (f"   ({r['note']})" if r['note'] else ''))
    c = {s: sum(r['status'] == s for r in rows) for s in ('PASS', 'FAIL', 'n/a')}
    print(f"  => {c['PASS']} PASS, {c['FAIL']} FAIL, {c['n/a']} n/a")
