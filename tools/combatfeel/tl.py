# docs/COMBAT_FEEL_2026-12-30.md, appendix A. Prints the event timeline of one scenario, in ms after the release. Kept as text; copy to tools/combatfeel/tl.py to use.
import json, sys, re, collections
import os
BASE = os.environ.get('CF_OUT', 'reports/combatfeel-frames')  # where cap.mjs wrote <tag>/frames.json and the pictures
tag = sys.argv[1]; d = json.load(open(f'{BASE}/{tag}/frames.json')); fr = d['frames']; marks = d['marks']
KEEP = re.compile(r'^(hits\.(hitTarget|_kill|_hitBoss|knock|railHit|shootMissile|missileLanded)|water\.(burst|miss)|impact\.(hit|kill)|fx\.(kick|ring|splash|confetti|coins|coinRain|float)|cam\.|vibrate|input\.|audio\.(shot|hitTarget|bossHit|accent|shield|splashOn|miss|land|whoosh|release|lock|cageHit|burst|rollCall|defeat|bossDown|bossArrive|waveClear)|bossDmg\.(onHit|_pegOff|laugh|menace|setDefeated|deflect))$')
def tl(sc, lo=-200, hi=1600):
    ms_ = [m for m in marks if m['sc'] == sc]; rel = next((m['f'] for m in ms_ if m['what'] == 'release'), None)
    print(f'\n===== {tag}/{sc}: ms after release (f{rel})')
    for m in ms_:
        if m['what'] not in ('touch down', 'release'): print('  mark:', m['what'], json.dumps({k: v for k, v in m.items() if k not in ('sc', 'what')})[:300])
    last = None
    for f in [f for f in fr if f['sc'] == sc]:
        t = round((f['f'] - rel) * 1000 / 60)
        if t < lo or t > hi: continue
        ev = [e for e in f['log'] if KEEP.match(e['what'])]
        others = collections.Counter(e['what'] for e in f['log'] if not KEEP.match(e['what']) and e['what'] != 'audio.node' and not re.search(r'\._(move|stains|off|live|area|launch|glint|crown|stain|puddle|flair)$', e['what']) and not e['what'].startswith('audio.'))
        au = [e for e in f['log'] if e['what'] == 'audio.node']
        b = f['bolts'][0] if f['bolts'] else None; tt = f['t']
        st = (f['freeze'] > 0, f['slow'] > 0, bool(b), (tt or {}).get('state'), f['cam']['shake'], (f['boss'] or {}).get('hp'), (f['boss'] or {}).get('state'))
        if ev or au or st != last or others:
            head = f"{t:6d}ms fz={f['freeze']:3d} slow={f['slow']:3d} bolt={(b['x'], b['y'], b['size']) if b else '-'} tgt={(tt['x'], tt['y'], tt['sq'], tt['state']) if tt else '-'} eye(dolly={f['d3']['dolly'] if f['d3'] else '-'},jolt={f['d3']['jx'] if f['d3'] else '-'}) camShake={f['cam']['shake']} zoom={f['cam']['z']} gold={f['gold']} chain={f['chain']}"
            if f['boss']: head += f" boss(hp={f['boss']['hp']} sq={f['boss']['sq']} {f['boss']['state']})"
            print(head)
            for e in ev: print('          ', e['what'] + '(' + ', '.join(str(x) for x in e['a']) + ')')
            if others: print('           other:', dict(others))
            if au: print(f"           audio nodes started: {len(au)} (delays ms: {sorted(set(a['a'][1] for a in au))}, kinds {dict(collections.Counter(a['a'][0][:6] for a in au))})")
        last = st
if __name__ == '__main__':
    a = sys.argv[2:]; sc = a[0]; lo = int(a[1]) if len(a) > 1 else -200; hi = int(a[2]) if len(a) > 2 else 1600
    tl(sc, lo, hi)
