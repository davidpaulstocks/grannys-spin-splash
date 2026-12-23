/**
 * The listening page's Carnival programme (no Phaser, unit-tested): a world's Carnival music in under a
 * minute, played by a robot child who splashes off the beat on purpose. The hum; eight bars of waves: four
 * of splashing at a child's pace (each splash the next note of Granny's tune, the band a layer bigger each
 * bar), a cascade (a run up the scale), two bars with no splash (the band thins to what the waves kept; a
 * heart lost in the first), then splashing again; the calm; the boss as a drum duet in three phases; the
 * last blow; the cage; the burst into the world's Splash Frenzy, the closing chord, the roll-call; then
 * Granny's theme on into the next world.
 */

import { STAMP_AT_MS, WIN } from '../carnival/win/win.data';
import type { SplatSource } from '../carnival/music/voiceFor';

/** What happens at one moment of the programme. */
export type CarnivalCueKind =
  | 'splat'
  | 'clear'
  | 'hurt'
  | 'calm'
  | 'boss'
  | 'bossHit'
  | 'final'
  | 'cage'
  | 'crack'
  | 'burst'
  | 'rollCall'
  | 'end'
  | 'done';

export interface CarnivalCue {
  /** Seconds after the programme starts. */
  readonly at: number;
  readonly kind: CarnivalCueKind;
  /** A splat's thing, a clear's wave (1 to 5), a boss hit's kind and the boss's health then. */
  readonly source?: SplatSource;
  readonly wave?: number;
  readonly hit?: 'body' | 'weak' | 'muted';
  readonly share?: number;
}

/** The programme's stages, in bars. */
export const CARNIVAL_BARS = { hum: 1, waves: 8, calm: 1, boss: 6, breath: 1, cage: 2 } as const;
/** The bars of the waves at whose end a wave is cleared (1 to 5), and the bar a heart is lost in. */
const CLEAR_AT_BARS: readonly number[] = [2, 4, 5, 6, 8];
const HURT_AT_BAR = 5.5;
/** Splats fall this far after each half beat (off the beat on purpose), as a share of a half beat. */
const OFF_BEAT = 0.37;
/** The robot child's pace in the waves: a splash every this long or more (each one a note of the tune), s. */
const CHILD_EVERY_S = 0.7;
/** The waves' shape, in bars: the cascade (six splashes this far apart, a run up the scale), then the quiet bars. */
const CASCADE_BAR = 4;
const CASCADE_GAP_S = 0.15;
const CASCADE_SPLATS = 6;
const QUIET_BARS: readonly [number, number] = [5, 7];
/** The cage's two padlocks burst off at these shares of its first bar. */
const CRACKS_AT: readonly number[] = [0.15, 0.45];
/** After the burst: the wrap-up's moments (the roll-call at the stamp, the end of the moment), and a few seconds of the theme. */
const ROLL_CALL_MS = WIN.burstHoldMs + STAMP_AT_MS;
const END_MS = WIN.burstHoldMs + WIN.totalMs;
const THEME_SECONDS = 3.5;
const BOSS_HITS: readonly ('body' | 'weak' | 'muted')[] = ['body', 'weak', 'body', 'weak', 'muted'];

/** The thing splashed in bar `bar` of the waves, the `n`-th splat: soft first, then flyers and treats, hard things and thieves, giants. */
export function listenSource(bar: number, n: number): SplatSource {
  const id = `listen_${n}`;
  if (bar < 2) return { id, kind: 'baddie', behaviour: 'bounce', size: 130 };
  if (bar < 4)
    return n % 2 === 0
      ? { id, kind: 'baddie', behaviour: 'arc', size: 110 }
      : { id, kind: 'treat', behaviour: 'drift', size: 120 };
  if (bar < 6)
    return n % 2 === 0
      ? { id, kind: 'baddie', behaviour: 'straight', size: 130 }
      : { id, kind: 'thief', behaviour: 'dash', size: 120 };
  return n % 4 === 0
    ? { id, kind: 'giant', behaviour: 'loom', size: 240 }
    : { id, kind: 'baddie', behaviour: 'bounce', size: 130 };
}

/** Where each stage begins, seconds, for a bar of `barSeconds`. */
export function stageStarts(
  barSeconds: number,
): Record<keyof typeof CARNIVAL_BARS | 'burst', number> {
  const b = CARNIVAL_BARS;
  const waves = b.hum * barSeconds;
  const calm = waves + b.waves * barSeconds;
  const boss = calm + b.calm * barSeconds;
  const breath = boss + b.boss * barSeconds;
  const cage = breath + b.breath * barSeconds;
  return { hum: 0, waves, calm, boss, breath, cage, burst: cage + b.cage * barSeconds };
}

/** Every cue of a world's programme, in time order, for a bar of `barSeconds` and a beat of `beatSeconds`. */
export function carnivalProgramme(barSeconds: number, beatSeconds: number): CarnivalCue[] {
  const s = stageStarts(barSeconds);
  const half = beatSeconds / 2;
  const out: CarnivalCue[] = [];
  let n = 0;
  const step = half * Math.max(1, Math.ceil(CHILD_EVERY_S / half - 1e-9));
  const splat = (t: number): void => {
    const bar = Math.floor((t - s.waves) / barSeconds);
    out.push({ at: t, kind: 'splat', source: listenSource(bar, n++) });
  };
  for (let t = s.waves + half * OFF_BEAT; t < s.calm; t += step) {
    const bar = (t - s.waves) / barSeconds;
    if (bar >= CASCADE_BAR && bar < QUIET_BARS[1]) continue;
    splat(t);
  }
  const cascade = s.waves + CASCADE_BAR * barSeconds + half * OFF_BEAT;
  for (let i = 0; i < CASCADE_SPLATS; i++) splat(cascade + i * CASCADE_GAP_S);
  CLEAR_AT_BARS.forEach((bar, i) =>
    out.push({ at: s.waves + bar * barSeconds - 0.01, kind: 'clear', wave: i + 1 }),
  );
  out.push({ at: s.waves + HURT_AT_BAR * barSeconds, kind: 'hurt' });
  out.push({ at: s.calm, kind: 'calm' }, { at: s.boss, kind: 'boss', share: 1 });
  let h = 0;
  for (let t = s.boss + half * (1 + OFF_BEAT); t < s.breath; t += half) {
    const share = Math.max(0, 1 - (t - s.boss) / (s.breath - s.boss));
    out.push({ at: t, kind: 'bossHit', hit: BOSS_HITS[h++ % BOSS_HITS.length], share });
  }
  out.push({ at: s.breath, kind: 'final', share: 0 }, { at: s.cage, kind: 'cage' });
  for (const k of CRACKS_AT) out.push({ at: s.cage + k * barSeconds, kind: 'crack' });
  out.push(
    { at: s.burst, kind: 'burst' },
    { at: s.burst + ROLL_CALL_MS / 1000, kind: 'rollCall' },
    { at: s.burst + END_MS / 1000, kind: 'end' },
    { at: s.burst + END_MS / 1000 + THEME_SECONDS, kind: 'done' },
  );
  return out.sort((a, b) => a.at - b.at);
}

/** The stage a moment is in, for the card. */
export type CarnivalStage =
  | 'hum'
  | 'waves'
  | 'calm'
  | 'boss'
  | 'breath'
  | 'cage'
  | 'burst'
  | 'seam';

export function carnivalStageAt(seconds: number, barSeconds: number): CarnivalStage {
  const s = stageStarts(barSeconds);
  if (seconds < s.waves) return 'hum';
  if (seconds < s.calm) return 'waves';
  if (seconds < s.boss) return 'calm';
  if (seconds < s.breath) return 'boss';
  if (seconds < s.cage) return 'breath';
  if (seconds < s.burst) return 'cage';
  return seconds < s.burst + END_MS / 1000 ? 'burst' : 'seam';
}

/** How the cage's urgency runs from calm to racing over its two bars. */
export function cageUrgency(seconds: number, barSeconds: number): number {
  const s = stageStarts(barSeconds);
  return Math.min(1, Math.max(0, (seconds - s.cage) / (s.burst - s.cage)));
}

/** What the card calls each stage. */
export const CARNIVAL_STAGE_LABEL: Readonly<Record<CarnivalStage, string>> = {
  hum: 'The hum',
  waves: 'The waves: the band grows',
  calm: 'The calm before the boss',
  boss: 'The boss: a drum duet',
  breath: 'The last blow',
  cage: 'The cage: a heartbeat',
  burst: 'FREE! The whole band',
  seam: 'On to the next world',
};
