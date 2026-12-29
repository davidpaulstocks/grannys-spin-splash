/**
 * Dev-only: the Garden's extra sound against the band, rendered offline (`window.__renderGarden()`).
 * The ambience bed alone (a minute, crickets full), each one-shot (whoosh by arc, thump, each creature's
 * pop, each synthesised moment) through the real limiter and the bus's level, a far hit against a near
 * one through the real depth chain, and every big moment fired at once. Everything runs through the
 * master at 0.65 as in the game; the Garden's band and Frenzy peaks come from `__renderBands`. It
 * measures; it cannot hear.
 */

import { audioBus } from '../audio/AudioBus';
import { AmbienceBed } from '../audio/garden/AmbienceBed';
import { gardenSound } from '../audio/garden/gardenSound';
import { BUS_LEVEL, GARDEN_BUS } from '../audio/garden/garden.data';
import { whooshFor } from '../audio/garden/gardenRules';
import { HIT_BUS, HIT_LEVEL } from '../audio/hits/hitVoices.data';
import { makeHitBuffers, scheduleHit } from '../audio/hits/HitVoicePlayer';
import { planHit } from '../scenes/carnival/hitsound/hitPlan';
import { peakOf, rmsOf, seededRandom } from '../audio/hits/hitSynth';
import { momentSound } from '../scenes/carnival/moments/momentSound';

const RATE = 44100;
const MASTER = 0.65;
const round = (v: number): number => Math.round(v * 10000) / 10000;
const dbfs = (v: number): number => round(20 * Math.log10(Math.max(1e-9, v)));

export interface GardenReading {
  readonly name: string;
  readonly peak: number;
  readonly rms: number;
  readonly peakDbfs: number;
  /** Seconds in at which the loudest sample falls. */
  readonly peakAtS: number;
}

interface BusInternals {
  _ctx: BaseAudioContext | null;
  _master: GainNode | null;
  _buses: Map<string, GainNode>;
}

/** Runs `go` (building and scheduling synchronously) with the shared audio bus pointed at a fresh offline context, then renders `seconds` and returns the samples. */
export async function withOffline(
  seconds: number,
  go: (ctx: OfflineAudioContext) => void,
): Promise<Float32Array> {
  const ctx = new OfflineAudioContext(1, Math.ceil(seconds * RATE), RATE);
  const master = ctx.createGain();
  master.gain.value = MASTER;
  master.connect(ctx.destination);
  const bus = audioBus as unknown as BusInternals;
  const was = { c: bus._ctx, m: bus._master, b: bus._buses };
  bus._ctx = ctx;
  bus._master = master;
  bus._buses = new Map();
  try {
    go(ctx);
  } finally {
    // Put the real bus back before the (asynchronous) render: a running game must not write into this context.
    gardenSound.stop();
    bus._ctx = was.c;
    bus._master = was.m;
    bus._buses = was.b;
  }
  const out = await ctx.startRendering();
  return out.getChannelData(0).slice();
}

export const read = (name: string, d: Float32Array): GardenReading => {
  const peak = peakOf(d);
  const at = d.findIndex((v) => Math.abs(v) >= peak);
  return {
    name,
    peak: round(peak),
    rms: round(rmsOf(d)),
    peakDbfs: dbfs(peak),
    peakAtS: round(at / RATE),
  };
};

/** The ambience alone: its peak is the number that must sit 30 dB under the band. */
async function bed(seconds: number, crickets: number): Promise<GardenReading> {
  const d = await withOffline(seconds, (ctx) => {
    const bus = audioBus.bus(GARDEN_BUS);
    if (!bus) return;
    bus.gain.value = BUS_LEVEL;
    const b = new AmbienceBed(ctx, bus, seededRandom(5));
    b.fadeIn(0);
    b.setCrickets(crickets, 0);
    b.scheduleUntil(seconds);
  });
  return read(`bed crickets ${crickets}`, d.slice(Math.floor(RATE * 3)));
}

/** A material hit routed as the game routes it: thrown to depth `u`, then landing. */
function hitAt(u: number): void {
  const ctx = audioBus.context;
  if (!ctx) return;
  gardenSound.thrown('throw', u, 0.8, 0.3);
  const layers = planHit({
    material: 'soft',
    size: 150,
    chain: 1,
    final: true,
    bullseye: false,
    chord: [60, 64, 67, 72],
  });
  const route = gardenSound.route();
  scheduleHit(
    ctx,
    route?.dest ?? audioBus.bus(HIT_BUS) ?? ctx.destination,
    makeHitBuffers(ctx),
    layers,
    0,
    0.1,
    HIT_LEVEL * (route?.level ?? 1),
  );
  route?.done();
}

type Shot = (ctx: OfflineAudioContext) => void;

async function shot(name: string, fire: Shot, seconds = 2): Promise<GardenReading> {
  const d = await withOffline(seconds, (ctx) => {
    gardenSound.start('garden');
    fire(ctx);
  });
  return read(name, d);
}

export type RenderGarden = () => Promise<GardenReading[]>;

export const renderGarden: RenderGarden = async () => {
  const out: GardenReading[] = [];
  out.push(await bed(40, 0), await bed(40, 1));
  for (const band of ['lob', 'throw', 'zinger'] as const) {
    const w = whooshFor(band, band === 'lob' ? 0.45 : 0.3, 1);
    out.push(
      await shot(`whoosh ${band} (full pull)`, () => gardenSound.thrown(band, 0.5, 1, w.lenS)),
    );
  }
  for (const u of [0, 0.5, 1]) out.push(await shot(`hit at depth ${u} (soft)`, () => hitAt(u)));
  for (const id of ['rubber_duck', 'balloons', 'dust_bunny', 'gnome'])
    out.push(await shot(`creature ${id}`, () => gardenSound.creature(id)));
  const moments: [string, () => void][] = [
    ['firstPop', () => momentSound.firstPop()],
    ['boom', () => momentSound.boom()],
    ['rainbow (rush)', () => momentSound.rainbow(0)],
    ['lockFly', () => momentSound.lockFly()],
    ['lockStrain', () => momentSound.lockStrain()],
    ['lockSpring', () => momentSound.lockSpring(0, 0)],
    ['jackpot (synth)', () => momentSound.jackpot()],
    ['landing', () => momentSound.landing()],
    ['firework', () => momentSound.firework(0.5)],
  ];
  for (const [name, f] of moments) out.push(await shot(name, f));
  out.push(
    await shot('all big moments at once', () => {
      for (const [, f] of moments) f();
    }),
  );
  return out;
};

declare global {
  interface Window {
    /** Dev-only: the Garden's extra sound, offline (src/dev/renderGarden.ts). */
    __renderGarden?: RenderGarden;
  }
}
window.__renderGarden = renderGarden;
