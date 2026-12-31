/**
 * Dev-only: the scripted world `__renderCarnival` renders (docs/CARNIVAL_MUSIC_BUILD_2026-12-23.md), scheduled
 * straight onto an offline graph with the game's own pieces: the world opens on its bed and the hum of its
 * tune; a player splashes at a child's pace, then a cascade, then stops for eight seconds, then plays on, and
 * clears two waves (`carnivalRenderPlayer.ts`: every splash's note and impact); the band is moved on bar by bar
 * by the game's `LiveBand` from those splashes, a layer joining with its shimmer, with the band's level and
 * tone as the game sets them; a heart is lost; then the boss's three phases and drums, the last blow, the cage,
 * the burst and the roll-call (`carnivalRenderClimax.ts`). `pass` says which parts sound.
 */

import { fullBandShare } from '../scenes/carnival/music/fullBand';
import { compileSeats } from '../audio/orchestra/compiledScore';
import type { Conductor } from '../audio/orchestra/Conductor';
import { OPEN } from '../audio/orchestra/duress';
import { HumDirector } from '../audio/orchestra/HumDirector';
import type { InstrumentPlayer } from '../audio/orchestra/instrumentPlayer';
import type { OrchestraGraph } from '../audio/orchestra/OrchestraGraph';
import { playClosingChord } from '../audio/orchestra/setPieces';
import { LiveBand } from '../scenes/carnival/music/LiveBand';
import { BOSS_VOICE, HOLD, HURT } from '../scenes/carnival/music/music.data';
import {
  bandTrim,
  roundProgress,
  seatPlan,
  type MusicMode,
} from '../scenes/carnival/music/musicRules';
import { singerVoice } from '../scenes/carnival/music/singers';
import { playLayerEntrance } from '../scenes/carnival/music/splatPlay';
import { leadOf } from '../scenes/carnival/music/themeRules';
import {
  BOSS_FROM,
  BURST_AT,
  CAGE_FROM,
  LAST_BLOW,
  bossDrums,
  bossShareAt,
  burstAndAfter,
  cadenceTime,
  cageStep,
} from './carnivalRenderClimax';
import {
  IDLE_FROM,
  IDLE_TO,
  OPEN_TO,
  playSplashes,
  splashTimes,
  type Splash,
} from './carnivalRenderPlayer';

export { BURST_AT, CAGE_FROM, LAST_BLOW, cadenceTime } from './carnivalRenderClimax';
export { CHAIN_AT, IDLE_FROM, IDLE_TO, OPEN_TO } from './carnivalRenderPlayer';

/** A heart is lost here; the waves are cleared here. */
export const HURT_AT = 24;
const CLEARS_AT = [11, 38];
/** The hum's voice and its lift, as `CarnivalAudio` sets them on a desktop. */
const HUM_VOICE = 'syn_vox_ooh';

/** Which parts of the world sound in a render. */
export type RenderPass = 'full' | 'band' | 'notes' | 'hits' | 'drums';

/** What the script plays into. */
export interface ScriptStage {
  readonly ctx: BaseAudioContext;
  readonly graph: OrchestraGraph;
  /** A graph that is not heard, for the notes when they are left out (the player still plays them, so the impacts are tuned alike). */
  readonly mutedGraph: OrchestraGraph;
  readonly conductor: Conductor;
  readonly player: InstrumentPlayer;
  readonly hitsOut: AudioNode;
  readonly placeId: string;
}

/** The music's mode and the boss's health at `t`. */
function modeAt(t: number): { mode: MusicMode; share: number } {
  if (t >= BURST_AT) return { mode: 'burst', share: 0 };
  if (t >= BOSS_FROM) return { mode: 'boss', share: bossShareAt(t) };
  return { mode: 'play', share: 1 };
}

/** Schedules the world for `pass`; returns every splash and what it played. */
export function scheduleWorld(s: ScriptStage, pass: RenderPass): Splash[] {
  const { ctx, graph, conductor } = s;
  const plan = seatPlan(conductor.score.lineup.length, false);
  const { index: leadIndex, voice: lead } = leadOf(
    compileSeats(conductor.score, plan.total, conductor.metre),
  );
  const notesGraph = pass === 'full' || pass === 'notes' ? graph : s.mutedGraph;
  const splashes = playSplashes({
    ctx,
    graph: notesGraph,
    conductor,
    lead,
    hitsOut: s.hitsOut,
    hits: pass === 'full' || pass === 'hits',
  });
  const cadence = cadenceTime(conductor);
  if (pass === 'notes' || pass === 'hits') return splashes;
  const climax = { ctx, graph, conductor, placeId: s.placeId };
  const voice = singerVoice(s.placeId);
  const spb = conductor.metre.stepsPerBar;
  const bar = spb * conductor.stepSeconds;
  const times = splashTimes();
  const band = new LiveBand(plan, leadIndex, fullBandShare(false));
  const hum = new HumDirector(s.player);
  Object.assign(hum, { enabled: true, voice: HUM_VOICE, holdNotes: true });
  hum.reset(graph, conductor, ctx);
  let next = 0;
  let clears = 0;
  let plea = 2;
  let lastTrim = -1;
  let lastArc = -1;
  band.reach(0);
  for (let step = 0; step < cadence.step; step++) {
    const t = conductor.timeOfStep(step, 0);
    const caged = t >= CAGE_FROM && t < BURST_AT;
    const pleads = pass !== 'drums' && t >= CAGE_FROM + bar && step % spb === 0;
    if (caged) cageStep(climax, step, t, pleads ? voice : null, plea);
    if (caged && pleads) plea++;
    if (pass === 'drums') continue;
    while (next < times.length && (times[next] ?? Infinity) < t) {
      band.hit();
      next++;
    }
    while (clears < CLEARS_AT.length && (CLEARS_AT[clears] ?? Infinity) <= t) {
      band.cleared();
      clears++;
    }
    if (step % spb === 0) {
      const change = band.reach(step / spb);
      if (change && change.after > change.before && t < BOSS_FROM)
        playLayerEntrance(conductor, ctx, graph, { step, time: t });
    }
    const { mode, share } = modeAt(t);
    const mask = t >= LAST_BLOW && t < LAST_BLOW + 0.65 ? [] : band.mask(mode, share);
    const playing = mask.filter(Boolean).length;
    const charges = Array.from({ length: conductor.seatCount }, (_, i) =>
      mask[i] ? (caged ? 0.3 : mode === 'burst' ? 1 : 0.8) : 0,
    );
    const trim = bandTrim(playing, plan.cap, mode);
    if (Math.abs(trim - lastTrim) > 0.01) graph.duress.trim(trim, 0.3, t);
    lastTrim = trim;
    const arc = roundProgress(mode, mask, plan.total, share);
    if (arc !== lastArc) graph.setArc(arc, t);
    lastArc = arc;
    const finale = mode === 'boss' && share <= 1 / 3;
    conductor.scheduleStep(ctx, graph, step, t, { charges, frenzy: mode === 'burst', finale });
    if (t < (times[0] ?? 0) + 0.05) hum.schedule(ctx, conductor, step, t);
  }
  bossDrums(climax);
  if (pass === 'drums') return splashes;
  graph.duress.plunge(HURT.plunge, HURT_AT);
  graph.duress.hold(HOLD.hush.depth, HOLD.hush.inS, CAGE_FROM);
  graph.duress.hold(OPEN, 0.04, BURST_AT);
  const blowStep = Math.floor(LAST_BLOW / conductor.stepSeconds) + 4;
  playClosingChord(conductor, ctx, graph, blowStep, LAST_BLOW + BOSS_VOICE.breathMs / 1000);
  burstAndAfter(climax, cadence);
  return splashes;
}

/** The windows the readings are taken over (seconds), from the script's own times and the splashes. */
export function windowsOf(splashes: readonly Splash[]): Record<string, readonly [number, number]> {
  const at = (n: number): number => splashes[n - 1]?.at ?? OPEN_TO;
  return {
    open: [0.5, OPEN_TO],
    first5: [at(1), at(5) + 0.4],
    after5: [at(5) + 0.4, at(5) + 3.4],
    after15: [at(15) + 0.4, at(15) + 3.4],
    chain: [18, 19.6],
    beforeIdle: [IDLE_FROM - 3, IDLE_FROM],
    idle1: [IDLE_FROM + 0.8, IDLE_FROM + 3.5],
    idle2: [IDLE_TO - 3.5, IDLE_TO],
    full: [IDLE_TO + 4, BOSS_FROM - 0.5],
    boss1: [BOSS_FROM + 0.5, 46.5],
    boss2: [47, 51],
    boss3: [51.5, LAST_BLOW],
  };
}
