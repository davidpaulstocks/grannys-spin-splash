# Restore lane 7 (sound/): checks

Dev server on 5867, fresh save, Garden (8 musicians), AnalyserNode on the master gain, driven by `__restoreDebug`
(no gesture needed: the context was already running in the pane). Sound was not audible to anyone.

| Step | max RMS in 1.5 s | peak so far |
|---|---|---|
| open (bed + hum) | 0.075 | 0.21 |
| 1 back | 0.133 | 0.38 |
| 2 back | 0.166 | 0.38 |
| 3 back | 0.191 | 0.50 |
| 4 back | 0.197 | 0.50 |
| 5 back / padlock / finishStage | 0.14 to 0.19 | 0.50 |
| 6 back | 0.193 | 0.50 |
| 7 back | 0.212 | 0.50 |
| 8 back (whole band) | 0.146 | 0.50 |
| padlock3, leaderBack, bus leaves | 0.13 to 0.155 | 0.50 |
| `audioBus.mute()` | 0.0014 (residual from the sample window) | |

The level rises with each return up to the middle of the band; it dips at some steps because an entrance ducks the
rest of the band while the newcomer calls, and the sample is a one-window maximum, so it is noisy. Peak never above 0.50.
No error thrown from load through the walk (a `window.onerror` hook collected none).
