/**
 * A world's first lap as a driven player meets it (pure, unit-tested): when each wave begins and
 * clears, when each padlock lights and breaks, when the set piece and the big moment come, and when
 * the boss starts. It reads the same tables the game plays from (the cold open, the wave slots and
 * their themes, shapes and formations, the features, the beats between waves), with the player's
 * speed from `DRIVEN`. It is a model: the padlock's prize show runs over the next beats, and only the
 * world time it slows is counted as lost (`DRIVEN.lockLostMs`).
 */

import { spectacleFlow, spectacleFor } from '../spectacle/spectacleRules';
import { OPENING_BURST } from '../carnival.data';
import { OPEN_TIMES } from '../coldopen/coldOpen.data';
import { openKind, wavesFromMs } from '../coldopen/coldOpenRules';
import { featureFor, journeyIndex } from '../setpiece/setPieceRules';
import { flowBeats } from '../verb/simpleRules';
import { groupedQuota, groupSchedule } from './formationRules';
import { DRIVEN } from './placePace.data';
import { paceFor, waveAt } from './placePace';
import { swarmFlow } from './openingSwarm';
import { isParadeWave, paceQuota, paceTimeoutMs } from './paceSetup';
import { calmFlow, calmFor } from '../calm/calmRules';
import { themeFor } from './waveRules';
import { shapeSchedule } from './waveShapes';
import { waveSpec } from './waveSpec';
import { BOSS_APPROACH, WAVE_BEATS } from './waveThemes.data';

/** The timeline is a phone's. */
const CALM_UPRIGHT = true;

/** Something new on the stage: a wave, a padlock, a feature, the boss. */
export interface PaceBeat {
  readonly ms: number;
  readonly what: 'wave' | 'padlock' | 'piece' | 'moment' | 'boss';
}

export interface PaceTimeline {
  /** Ms from the world's first frame: the first wave (its opening burst is thrown at once). */
  readonly firstWaveMs: number;
  readonly firstPadlockMs: number;
  readonly bossStartMs: number;
  /** Every beat in order (waves, padlocks broken, features entering, the boss). */
  readonly beats: readonly PaceBeat[];
}

/**
 * The first lap of `placeId` for a driven player whose launcher brings creatures in groups of `group`;
 * `lagMs` is how long after a wave's last throw its last creature is splashed (a slower player's is longer).
 */
export function paceTimeline(
  placeId: string,
  group: number,
  lagMs: number = DRIVEN.clearLagMs,
): PaceTimeline {
  const pace = paceFor(placeId);
  const beats: PaceBeat[] = [];
  const between = flowBeats(true);
  let t = wavesFromMs(OPEN_TIMES[openKind(journeyIndex(placeId), false)]);
  const firstWaveMs = t;
  let firstPadlockMs = Infinity;
  pace.slots.forEach((slot, i) => {
    if (i > 0) t += between.introHoldMs;
    beats.push({ ms: t, what: 'wave' });
    const spec = waveSpec(waveAt(0, slot));
    const theme = themeFor(placeId, slot, 0);
    // The swarm's worlds bring their own bunches and count (`openingSwarm.ts`); the rest follow the launcher's group.
    const sw = swarmFlow(placeId, slot, 0);
    const size = sw?.group ?? group;
    const quota = sw?.quota ?? groupedQuota(paceQuota(placeId, slot, 0, theme), group);
    const burst = sw ? sw.openBurst : slot === 1 ? OPENING_BURST : 0;
    // The calm Garden's own even trickle (`calm/`), upright.
    const parade = isParadeWave(placeId, slot, 0);
    const calm = calmFor(placeId)
      ? {
          ...calmFlow(slot, parade, CALM_UPRIGHT),
          ...(spectacleFor(placeId) ? spectacleFlow(slot, parade, CALM_UPRIGHT, false) : null),
        }
      : null;
    const times = calm
      ? Array.from(
          { length: Math.ceil(calm.quota / calm.group) },
          (_, k) => k * calm.gapMs * calm.group,
        )
      : groupSchedule(shapeSchedule(theme.shape, quota, spec.spawnGapMs, burst), size);
    let run = (times[times.length - 1] ?? 0) + lagMs;
    const f = featureFor(placeId, slot, 0);
    if (f) {
      beats.push({ ms: t + f.atMs, what: f.kind === 'moment' ? 'moment' : 'piece' });
      run = Math.max(
        run,
        f.atMs + (f.kind === 'moment' ? DRIVEN.momentSoakMs : DRIVEN.pieceSoakMs),
      );
    }
    // The wave's clock ends it whatever is left (the wash takes the rest).
    t += Math.min(run + WAVE_BEATS.settleMs, calm?.timeoutMs ?? paceTimeoutMs(placeId, slot, 0));
    if (pace.lockAfter.includes(slot)) {
      const broken = t + DRIVEN.lockBreakMs;
      beats.push({ ms: broken, what: 'padlock' });
      firstPadlockMs = Math.min(firstPadlockMs, broken);
      // The break and the prize's flight play over the beats between the waves; only its slow motion costs time.
      t += DRIVEN.lockLostMs;
    }
    const last = i === pace.slots.length - 1;
    // After the last wave there is no breather: the boss lands over the wash (`WaveFlow`).
    t += between.clearMs + (last ? 0 : between.breatherMs + between.teaseMs);
  });
  const bossStartMs = t + BOSS_APPROACH.calmMs;
  beats.push({ ms: bossStartMs, what: 'boss' });
  beats.sort((a, b) => a.ms - b.ms);
  return { firstWaveMs, firstPadlockMs, bossStartMs, beats };
}

/** The longest stretch of the timeline with nothing new, ms (waves count, so this is the quietest gap between any two beats). */
export function longestQuiet(
  beats: readonly PaceBeat[],
  what: readonly PaceBeat['what'][],
): number {
  const ms = beats.filter((b) => what.includes(b.what)).map((b) => b.ms);
  let g = ms[0] ?? 0;
  for (let i = 1; i < ms.length; i++) g = Math.max(g, (ms[i] ?? 0) - (ms[i - 1] ?? 0));
  return g;
}
