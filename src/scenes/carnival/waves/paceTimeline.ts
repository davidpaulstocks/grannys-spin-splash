/**
 * A world's first lap as a driven player meets it (pure, unit-tested): when each wave begins and
 * clears, when each padlock lights and breaks, when the set piece and the big moment come, and when
 * the boss starts. It reads the same tables the game plays from (the cold open, the wave slots and
 * their themes, shapes and formations, the features, the beats between waves), with the player's
 * speed from `DRIVEN`. It is a model, conservative where it guesses: the padlock's prize show is
 * counted as time lost although the next wave runs on behind it.
 */

import { OPENING_BURST } from '../carnival.data';
import { OPEN_TIMES } from '../coldopen/coldOpen.data';
import { beatStarts, openKind } from '../coldopen/coldOpenRules';
import { PADLOCK_SHOW } from '../prize/prizeRules';
import { featureFor, journeyIndex } from '../setpiece/setPieceRules';
import { flowBeats } from '../verb/simpleRules';
import { groupedQuota, groupSchedule } from './formationRules';
import { DRIVEN } from './placePace.data';
import { paceFor, waveAt } from './placePace';
import { quotaFor, themeFor } from './waveRules';
import { shapeSchedule } from './waveShapes';
import { waveSpec } from './waveSpec';
import { BOSS_APPROACH, WAVE_BEATS } from './waveThemes.data';

/** Something new on the stage: a wave, a padlock, a feature, the boss. */
export interface PaceBeat {
  readonly ms: number;
  readonly what: 'wave' | 'padlock' | 'piece' | 'moment' | 'boss';
}

export interface PaceTimeline {
  /** Ms from the world's first frame. */
  readonly firstPadlockMs: number;
  readonly bossStartMs: number;
  /** Every beat in order (waves, padlocks broken, features entering, the boss). */
  readonly beats: readonly PaceBeat[];
}

/** The first lap of `placeId` for a driven player whose launcher brings creatures in groups of `group`. */
export function paceTimeline(placeId: string, group: number): PaceTimeline {
  const pace = paceFor(placeId);
  const beats: PaceBeat[] = [];
  const between = flowBeats(true);
  let t = beatStarts(OPEN_TIMES[openKind(journeyIndex(placeId), false)]).retreat;
  let firstPadlockMs = Infinity;
  pace.slots.forEach((slot, i) => {
    if (i > 0) t += between.introHoldMs;
    beats.push({ ms: t, what: 'wave' });
    const spec = waveSpec(waveAt(0, slot));
    const theme = themeFor(placeId, slot, 0);
    const quota = groupedQuota(quotaFor(slot, 0, theme, pace.quotaScale), group);
    const times = groupSchedule(
      shapeSchedule(theme.shape, quota, spec.spawnGapMs, slot === 1 ? OPENING_BURST : 0),
      group,
    );
    let run = (times[times.length - 1] ?? 0) + DRIVEN.clearLagMs;
    const f = featureFor(placeId, slot, 0);
    if (f) {
      beats.push({ ms: t + f.atMs, what: f.kind === 'moment' ? 'moment' : 'piece' });
      run = Math.max(
        run,
        f.atMs + (f.kind === 'moment' ? DRIVEN.momentSoakMs : DRIVEN.pieceSoakMs),
      );
    }
    t += run + WAVE_BEATS.settleMs;
    if (pace.lockAfter.includes(slot)) {
      const broken = t + DRIVEN.lockBreakMs;
      beats.push({ ms: broken, what: 'padlock' });
      firstPadlockMs = Math.min(firstPadlockMs, broken);
      t += DRIVEN.lockBreakMs + PADLOCK_SHOW.flyAtMs + PADLOCK_SHOW.flyMs;
    }
    t += between.clearMs + between.breatherMs;
    if (i < pace.slots.length - 1) t += between.teaseMs;
  });
  const bossStartMs = t + BOSS_APPROACH.calmMs;
  beats.push({ ms: bossStartMs, what: 'boss' });
  beats.sort((a, b) => a.ms - b.ms);
  return { firstPadlockMs, bossStartMs, beats };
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
