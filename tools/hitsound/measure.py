"""Reads measure.mjs's samples: peak, RMS, length to -20 dB, the noise above 2 kHz's own length, and energy by band."""
import json
import sys

import numpy as np

d = json.load(open(sys.argv[1]))
R = 44100
BANDS = [(0, 250), (250, 700), (700, 2000), (2000, 8000), (8000, 22050)]


def env_ms(x, db=-20):
    e = np.convolve(np.abs(x), np.ones(176) / 176, "same")
    i = np.where(e > e.max() * 10 ** (db / 20))[0]
    return i[-1] / R * 1000 if len(i) else 0


def high(x, hz):
    s = np.fft.rfft(x)
    s[np.fft.rfftfreq(len(x), 1 / R) < hz] = 0
    return np.fft.irfft(s, len(x))


for voice in ("old", "new", "cry"):
    print(f"\n{voice:32s} peak  rms200 T-20  T-20>2k  <250 250-700 700-2k 2-8k >8k")
    for name, v in d[voice].items():
        x = np.array(v["samples"], float) / 32767
        y = x[int(0.05 * R):]
        s = np.abs(np.fft.rfft(y)) ** 2
        f = np.fft.rfftfreq(len(y), 1 / R)
        sh = [s[(f >= a) & (f < b)].sum() / s.sum() * 100 for a, b in BANDS]
        rms = np.sqrt(np.mean(y[: int(0.2 * R)] ** 2))
        print(f"{name:32s} {np.abs(y).max():.3f} {rms:.3f} {env_ms(y):5.0f} {env_ms(high(y, 2000)):6.0f}   " + " ".join(f"{q:5.1f}" for q in sh) + "  " + " ".join(f"{a}x{b}@{c}" for a, b, c in v["layers"]))
for voice in ("old", "new"):
    for r in d["band"][voice]:
        print(voice, r)
