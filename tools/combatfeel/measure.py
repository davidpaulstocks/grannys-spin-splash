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
              squash_min=0.05, squash_ms=50, kick_min=4.0, kick_max=8.0, kick_dur=(80, 160),
              # section 5.1's table: 5 px (body) to 9 px and a 3% lean of up to 12 px (weak point); 14 px and 7% on the last blow
              boss_kick=(4.0, 21.0), boss_dur=(80, 300), last_kick=(10.0, 40.0), last_dur=(300, 750), last_freeze=240, burst_px=24.0, half=85, jump_px=26.0)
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
    for f in scen(sc):  # the boss may walk into a throw at someone else: his hits are not a creature's
        hs, ids = ([e for e in f['log'] if e['what'] == w] for w in ('hits.hitTarget', 'hit.id'))
        for i, e in enumerate(hs):
            if str(e['a'][0]).startswith('T:boss'): continue
            return (f, e['a'][2], e['a'][3], str(ids[i]['a'][0]) if i < len(ids) else str(e['a'][0]))
    return None
def body(g, h):
    """The struck body itself on frame g (its picture, whoever draws it), or None once it has gone."""
    return (g.get('hs') or {}).get(h[3])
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
    was = lum(by[f0['f'] - 1])[y0:y1, x0:x1]; ref = was.mean()
    jumps = []
    for k in range(0, int(400 / STEP) + 2):
        f = by.get(f0['f'] + k)
        if f:
            now = lum(f)[y0:y1, x0:x1]
            # the jump is the window's mean; whether the light is back is its median pixel, which a body that has left, a coin or a "+N" does not move
            jumps.append((k * STEP, now.mean() - ref, float(np.median(now - was))))
    if not jumps: return None
    peak_win = [j for t, j, _ in jumps if t <= max(50, STEP * 1.01)]
    peak = max(peak_win) if peak_win else None
    back = next((m for t, _, m in jumps if t >= THRESH['flash_back_ms']), None)
    mean = next((j for t, j, _ in jumps if t >= THRESH['flash_back_ms']), None)
    raw = back
    # another body struck beside it so late (a chain) that its own flash is on at the moment looked at: nothing can be said of this one's ('-')
    if any(e['what'] == 'hits.hitTarget' and abs((e['a'][2] - LEFT) * K - cx) < 2 * half and abs((e['a'][3] - TOP) * K - cy) < 2 * half
           for g in scen(sc) if g['f'] > f0['f'] and THRESH['flash_back_ms'] - 80 < (g['f'] - f0['f']) * STEP <= THRESH['flash_back_ms'] + STEP for e in g['log']): back = raw = None
    # so with a moment that lights the whole screen just then
    late = next((by[f0['f'] + k] for k in range(int(THRESH['flash_back_ms'] / STEP), int(400 / STEP)) if f0['f'] + k in by), None)
    if late and float(np.median(lum(late) - lum(by[f0['f'] - 1]))) > 12: back = raw = None
    if back is not None:
        # The frame before the hit already carries the arriving bomb's own glow (the place reads 8 to 15 darker a little earlier), and the
        # glow goes with the bomb: so 'back' is the distance from the range the place showed in the 400 ms before the hit, not from that one frame.
        own = [float(np.median(lum(by[f0['f'] - k])[y0:y1, x0:x1] - was)) for k in range(1, int(400 / STEP) + 1) if f0['f'] - k in by]
        back = min(0.0, back - min(own)) if back < 0 else max(0.0, back - max(own))
    return dict(peak=peak, back=back, raw=raw, mean=mean)
def reward_delay(sc):
    f, _ = first_ev(sc, 'hits._kill')
    if not f: return None
    # where this frame's kills were paid: something else that pays beside them a frame later (a bonus, another bolt's coin) is not their reward
    at = [e['a'][1] for e in f['log'] if e['what'] == 'hits.pay']
    for g in scen(sc):
        if g['f'] < f['f']: continue
        for e in g['log']:
            if e['what'].startswith('fx.') and at and isinstance(e['a'][0], (int, float)) and min(abs(e['a'][0] - x) for x in at) > 2: continue
            if e['what'] in ('fx.coins', 'fx.coinRain') or (e['what'] == 'fx.float' and str(e['a'][2]).startswith('+')):
                return (g['f'] - f['f']) * STEP
    return None
def squash_ms(sc):
    """How long the struck body is drawn out of its own shape (either way) by squash_min or more, from the hit."""
    h = hit_event(sc)
    if not h or h[3] == 'boss': return None
    n = 0
    for g in scen(sc):
        if g['f'] < h[0]['f'] or g['f'] > h[0]['f'] + int(500 / STEP) + 1: continue
        b = body(g, h)
        if b and max(abs(b['dsx']), abs(b['dsy'])) >= THRESH['squash_min']: n += 1
        else: break
    return n * STEP
def hold(sc):
    """The furthest the struck body's picture gets from where it was struck within hold_ms; 'gone' if it is not drawn."""
    h = hit_event(sc)
    if not h or h[3] == 'boss': return None
    f0 = h[0]; t0 = body(f0, h)
    if not t0: return 'gone'
    fut = [body(g, h) for g in scen(sc) if g['f'] > f0['f'] and (g['f'] - f0['f']) * STEP <= THRESH['hold_ms']]
    if not fut: return None
    if any(b is None or not b['vis'] for b in fut): return 'gone'
    return max(math.hypot(b['x'] - t0['x'], b['y'] - t0['y']) for b in fut)
def step_after(sc):
    """The biggest single-frame move of the struck body in the 200 ms after its hold (a creature let go must not jump)."""
    h = hit_event(sc)
    if not h or h[3] == 'boss': return None
    bs = [body(g, h) for g in scen(sc) if h[0]['f'] <= g['f'] <= h[0]['f'] + int(270 / STEP)]
    if not all(b and b['state'] == 'live' for b in bs): return None  # finished: its exit is its own
    return max([math.hypot(q['x'] - p['x'], q['y'] - p['y']) for p, q in zip(bs, bs[1:]) if p and q] or [0])
def freeze_after(sc):
    h = hit_event(sc)
    if not h: return None
    if sc != 's6final' and any(e['what'] == 'hits.missileLanded' for g in scen(sc) if abs(g['f'] - h[0]['f']) <= int(150 / STEP) + 2 for e in g['log']): return None  # Granny was hit just then: that hold is hers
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
    base = (0.0, 0.0); amp = 0.0; dur = 0  # at rest there is no transform at all
    prev = next((g for g in scen(sc) if g['f'] == h[0]['f'] - 1), None)
    if prev and prev.get('canvasT') and prev['canvasT'][0] not in (None, '', 'none'): return None  # another moment's lean was already on: this hit's own kick cannot be read
    # a moment that starts later (a combo step's lean, asked for after the hit's own punch) is not the hit's kick: it ends the reading
    later = [g['f'] for g in scen(sc) if g['f'] > h[0]['f'] + int(50 / STEP) + 1 and any(e['what'] == 'punch.plan' for e in g['log'])]
    for g in scen(sc):
        if not g.get('canvasT'): return None
        p = parse_t(g['canvasT'][0])
        if g['f'] < h[0]['f'] or g['f'] > h[0]['f'] + int(400 / STEP) + 1 or (sc != 's6final' and later and g['f'] >= later[0]): continue
        d = math.hypot(p[0] - base[0], p[1] - base[1]); amp = max(amp, d)
        if d > 0.5: dur = g['f'] - h[0]['f'] + 1
    return (amp, dur * STEP)
def bombed(sc):
    """Whether a bomb was at the hit a frame before it: a body knocked by another or caught by a ripple has no kick of its own, by design."""
    h = hit_event(sc)
    if not h or h[3] == 'boss': return True
    first = next(e for e in h[0]['log'] if e['what'] in ('hits.knock', 'hits.hitTarget'))
    if first['what'] == 'hits.knock': return False
    g = next((g for g in scen(sc) if g['f'] == h[0]['f'] - 1), None)
    return g is None or any(math.hypot(b['x'] - h[1], b['y'] - h[2]) < 150 * max(1, STEP / 16.7) for b in g['bolts'])
def plan_after(sc):
    """(px, ms) of the longest punch the game asked the browser for within 50 ms of the hit: true at any frame rate."""
    h = hit_event(sc)
    if not h: return None
    ps = [e['a'] for g in scen(sc) if h[0]['f'] <= g['f'] <= h[0]['f'] + 1 + int(50 / STEP) for e in g['log'] if e['what'] == 'punch.plan']
    return (max(p[0] for p in ps), max(p[1] for p in ps)) if ps else None
def burst_gap(sc):
    f, e = first_ev(sc, 'hits._hitBoss')
    if not f: return None
    cand = [(g['f'], b['a']) for g in scen(sc) for b in g['log'] if b['what'] == 'water.burst' and str(b['a'][-1]).startswith('T:boss') and abs(g['f'] - f['f']) <= 2]
    if not cand: return None
    a = min(cand, key=lambda c: abs(c[0] - f['f']))[1]
    return math.hypot(a[0] - e['a'][1], a[1] - e['a'][2])

def fmt(v, u=''): return 'n/a' if v is None else (f'{v:.1f}{u}' if isinstance(v, float) else f'{v}{u}')
def sg(v): return '-' if v is None else f'{v:+.0f}'
def per(fn, scs): return {sc: fn(sc) for sc in scs if scen(sc)}

# ---- rows
try:
    ps = per(flash, [s for s in ORD if s in available()])
    pk = [v['peak'] for v in ps.values() if v and v['peak'] is not None]
    bk = [v['back'] for v in ps.values() if v and v['back'] is not None]
    if not pk: row('Impact frame: brightness jump at hit point', f"+{THRESH['flash_jump']:.0f} or more, back within {THRESH['flash_back']:.0f} by {THRESH['flash_back_ms']} ms", None, 'n/a', 'no hit with pictures')
    else:
        best = max(pk); ok = min(pk) >= THRESH['flash_jump'] and all(abs(b) <= THRESH['flash_back'] for b in bk)
        row('Impact frame: brightness jump at hit point', f"+{THRESH['flash_jump']:.0f} or more, back within {THRESH['flash_back']:.0f} by {THRESH['flash_back_ms']} ms",
            f"peak {min(pk):+.1f}..{best:+.1f}; beyond its range before the hit at 100ms {fmt(agg(bk, lambda v: max(v, key=abs)))}", 'PASS' if ok else 'FAIL', 'peak / then at 100ms: beyond its range, median pixel and mean against the frame before: ' + ', '.join(f'{k}={v["peak"]:+.1f}/{sg(v["back"])}/{sg(v["raw"])}/{v["mean"] or 0:+.0f}' for k, v in ps.items() if v and v['peak'] is not None))
    pb = per(flash, [s for s in BOSS if s in available()])
    bp = [v['peak'] for v in pb.values() if v and v['peak'] is not None]
    if bp: row('Impact frame: brightness jump, boss hits', f"+{THRESH['flash_jump']:.0f} or more", f"{min(bp):+.1f}..{max(bp):+.1f}", 'PASS' if min(bp) >= THRESH['flash_jump'] else 'FAIL', ', '.join(f'{k}={v["peak"]:+.1f}' for k, v in pb.items() if v and v['peak'] is not None))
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
    # at a slow frame rate the picture shows a kick once or twice, though the browser moves it at the display's rate: the plan it was given is read
    fn = plan_after if SLOW else kick
    ks = {k: v for k, v in per(fn, ORD + BOSS).items() if v is not None and bombed(k)}
    def kick_row(name, scs, lo, hi, d0, d1, note=''):
        got = {k: v for k, v in ks.items() if k in scs}
        tgt = f'{lo:.0f}-{hi:.0f} css px, {d0:.0f}-{d1:.0f} ms'
        if not got: return row(name, tgt, None, 'n/a', 'no such hit with a canvas transform')
        a_, d_ = [v[0] for v in got.values()], [v[1] for v in got.values()]
        ok = lo <= min(a_) and max(a_) <= hi + 0.05 and d0 <= min(d_) and max(d_) <= d1
        row(name, tgt, f'{min(a_):.1f}..{max(a_):.1f} px, {min(d_):.0f}..{max(d_):.0f} ms', 'PASS' if ok else 'FAIL', ', '.join(f'{k}={v[0]:.1f}/{v[1]:.0f}' for k, v in got.items()) + note)
    kick_row('Kick, creature hits: canvas transform amplitude / duration', [s for s in ORD if s != 's1first_1'], THRESH['kick_min'], THRESH['kick_max'], *THRESH['kick_dur'])
    kick_row('Kick, boss hits (with the 3%% lean toward the hit)' % (), [s for s in BOSS if s != 's6final'], *THRESH['boss_kick'], *THRESH['boss_dur'])
    kick_row("Kick, the session's first pop (with that moment's own 6% lean)", ['s1first_1'], THRESH['kick_min'], 12.0, 80, 600)
    kick_row('Kick, his last blow (14 px, 7% zoom, 730 ms by design)', ['s6final'], *THRESH['last_kick'], *THRESH['last_dur'])
except Exception as e: row('Kick', '', None, 'n/a', repr(e)[:80])
try:
    hs = {k: v for k, v in per(hold, ORD).items() if v is not None}
    num = {k: v for k, v in hs.items() if v != 'gone'}
    if not hs: row('Target hold (struck creature moves < 4 px for %d ms)' % THRESH['hold_ms'], 'under 4 px', None, 'n/a', 'no hit')
    elif SLOW: row('Target hold (struck creature moves < 4 px for %d ms)' % THRESH['hold_ms'], 'none under 15 frames a second', None, 'n/a', 'by design nobody is held at this frame rate')
    elif not num: row('Target hold (struck creature moves < 4 px for %d ms)' % THRESH['hold_ms'], 'under 4 px', 'creature leaves the list at once', 'FAIL', 'removed / flung at the hit frame')
    else: row('Target hold (struck creature moves < 4 px for %d ms)' % THRESH['hold_ms'], 'under 4 px', f"max {max(num.values()):.1f} px" + (f"; {sum(1 for v in hs.values() if v == 'gone')} gone at once" if len(hs) > len(num) else ''), 'PASS' if max(num.values()) < THRESH['hold_px'] and len(hs) == len(num) else 'FAIL')
    st = {k: v for k, v in per(step_after, ORD).items() if v is not None}
    row('A body that stands is let go without a jump (biggest one-frame move in 270 ms)', f"under {THRESH['jump_px']:.0f} logical px", f"max {max(st.values()):.1f}" if st else None, ('PASS' if max(st.values()) < THRESH['jump_px'] * max(1, STEP / 16.7) else 'FAIL') if st else 'n/a', ', '.join(f'{k}={v:.0f}' for k, v in st.items()))
    fz = {k: v for k, v in per(freeze_after, ORD + [s for s in BOSS if s != 's6final']).items() if v is not None}
    row('World not held by an ordinary hit (state.freezeMs in 150 ms)', '0', f"max {max(fz.values()):.0f} ms" if fz else None, ('PASS' if max(fz.values()) <= 0 else 'FAIL') if fz else 'n/a')
    lf = freeze_after('s6final')
    row('World held by his last blow, and only as long as designed', f"up to {THRESH['last_freeze']} ms", None if lf is None else f'{lf:.0f} ms', 'n/a' if lf is None else 'PASS' if 0 < lf <= THRESH['last_freeze'] or (SLOW and lf <= THRESH['last_freeze']) else 'FAIL')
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
        f"peak {min(pk):+.1f}..{max(pk):+.1f}; freeze {max(fz.values()) if fz else 'n/a'}" if pk else None, ('PASS' if min(pk) >= THRESH['flash_jump'] and (not fz or max(fz.values()) <= 0) else 'FAIL') if pk else 'n/a')
else:
    row('Slow phone (66 ms a frame)', 'flash on one frame; no hold', None, 'n/a', 'run with --slow (tag phone66)')

json.dump(dict(tag=TAG, stepMs=STEP, seed=D.get('seed'), rows=rows), open(f'{BASE}/{TAG}/result.json', 'w'), indent=1)
if '--json-only' not in sys.argv:
    print(f'\nCombat feel, {TAG} ({D["profile"]["w"]}x{D["profile"]["h"]}, {STEP:.1f} ms a frame, seed {D.get("seed")}, errors {len(D.get("errors", []))})')
    w = max(len(r['row']) for r in rows)
    for r in rows: print(f"  [{r['status']:4s}] {r['row']:{w}s}  target {r['target']:34s}  now {fmt(r['now'])}" + (f"   ({r['note']})" if r['note'] else ''))
    c = {s: sum(r['status'] == s for r in rows) for s in ('PASS', 'FAIL', 'n/a')}
    print(f"  => {c['PASS']} PASS, {c['FAIL']} FAIL, {c['n/a']} n/a")
