# docs/COMBAT_FEEL_2026-12-30.md, appendix A. Reads those samples: peak, length to -20 dB and -40 dB, and the share of energy by band. Kept as text; copy to tools/combatfeel/audio_ana.py to use.
import json, numpy as np
d = json.load(open('hits-audio.json'))
R = 44100
bands = [(0, 250), (250, 700), (700, 2000), (2000, 8000), (8000, 22050)]
print(f"{'case':38s} peak   rms50  T-20dB T-40dB  centroid  <250  250-700 700-2k 2k-8k >8k  layers")
for name, v in d.items():
    x = np.array(v['samples'], dtype=float) / 32767
    on = int(0.05 * R)
    y = x[on:]
    peak = np.abs(y).max()
    env = np.abs(y); win = int(0.004 * R); e = np.convolve(env, np.ones(win) / win, 'same')
    pk = e.max(); 
    def tdb(db):
        thr = pk * 10 ** (db / 20); idx = np.where(e > thr)[0]; return (idx[-1] / R * 1000) if len(idx) else 0
    rms50 = np.sqrt(np.mean(y[:int(0.05 * R)] ** 2))
    n = int(0.4 * R); seg = y[:n] * np.hanning(n) if False else y[:n]
    S = np.abs(np.fft.rfft(seg)) ** 2; f = np.fft.rfftfreq(n, 1 / R); tot = S.sum()
    cen = (S * f).sum() / tot
    shares = [S[(f >= a) & (f < b)].sum() / tot * 100 for a, b in bands]
    print(f"{name:38s} {peak:.3f}  {rms50:.3f}  {tdb(-20):5.0f}  {tdb(-40):5.0f}  {cen:7.0f}  " + '  '.join(f'{s:5.1f}' for s in shares) + '  ' + ' '.join(f"{l['voice']}x{l['gain']}@{l['rate']}" for l in v['layers']))
