/**
 * Test builds: `window.__gardenAudioDebug`. `trigger(name)` plays one of the Garden's new sounds live (for a
 * reviewer with ears), `names` lists them, `levels()` renders each offline through the real limiter and bus
 * level and returns peak / RMS / dBFS. `pull(level)`, `charge(share)` and `release()` feed the sling's voice
 * by hand. It measures; it cannot hear.
 */

import { audioBus } from '../audio/AudioBus';
import { AmbienceBed } from '../audio/garden/AmbienceBed';
import { AmbienceExtras } from '../audio/garden/ambience/AmbienceExtras';
import {
  birdPhrase,
  chainPipHz,
  snapFor,
  vocalFor,
  type VocalKind,
} from '../audio/garden/ambience/ambienceRules';
import { CHAIN } from '../audio/garden/ambience/ambience.data';
import { pullSound } from '../audio/garden/ambience/PullSound';
import {
  playBird,
  playBoom,
  playFlourish,
  playInsect,
  playLeaves,
  playPip,
  playSnap,
  playVocal,
} from '../audio/garden/ambience/voices';
import { BUS_LEVEL, GARDEN_BUS, LIMITER } from '../audio/garden/garden.data';
import { gardenSound } from '../audio/garden/gardenSound';
import { seededRandom } from '../audio/hits/hitSynth';
import { read, withOffline, type GardenReading } from './renderGarden';

type Play = (ctx: BaseAudioContext, dest: AudioNode, at: number) => void;

const VOCALS: VocalKind[] = ['giggle', 'boing', 'hoot', 'squeal'];
const SOUNDS: Record<string, Play> = {
  snap: (c, d, t) => playSnap(c, d, t, snapFor(1) ?? { hz0: 800, hz1: 200, gain: 0.1 }),
  'chain pip 2': (c, d, t) => playPip(c, d, t, chainPipHz(2) ?? 440, CHAIN.gain, CHAIN.lenS),
  'chain pip 9': (c, d, t) => playPip(c, d, t, chainPipHz(9) ?? 440, CHAIN.gain, CHAIN.lenS),
  flourish: (c, d, t) => playFlourish(c, d, t),
  'charge boom': (c, d, t) => playBoom(c, d, t),
  'bird robin': (c, d, t) =>
    playBird(c, d, t, { ...birdPhrase(seededRandom(3), 'dove'), kind: 'robin' }, 0.55),
  leaves: (c, d, t) => playLeaves(c, d, t, 1.4, 0, 2800, 1),
  gnat: (c, d, t) => playInsect(c, d, t, 400, 1),
  ...Object.fromEntries(
    VOCALS.map((k): [string, Play] => [
      `vocal ${k}`,
      (c, d, t) => playVocal(c, d, t, k, vocalFor(k).pitch),
    ]),
  ),
};

/** The limiter and bus every one-shot passes in the game, built in `ctx`. */
function chain(ctx: BaseAudioContext): AudioNode {
  const bus = audioBus.bus(GARDEN_BUS);
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = LIMITER.threshold;
  comp.knee.value = LIMITER.knee;
  comp.ratio.value = LIMITER.ratio;
  comp.attack.value = LIMITER.attackS;
  comp.release.value = LIMITER.releaseS;
  if (bus) {
    bus.gain.value = BUS_LEVEL;
    comp.connect(bus);
  } else comp.connect(ctx.destination);
  return comp;
}

async function levels(): Promise<GardenReading[]> {
  const out: GardenReading[] = [];
  for (const [name, f] of Object.entries(SOUNDS))
    out.push(read(name, await withOffline(2, (ctx) => f(ctx, chain(ctx), 0.05))));
  for (const crickets of [0, 1]) {
    const d = await withOffline(60, (ctx) => {
      const bus = audioBus.bus(GARDEN_BUS);
      if (!bus) return;
      bus.gain.value = BUS_LEVEL;
      const rnd = seededRandom(11);
      const bed = new AmbienceBed(ctx, bus, rnd);
      bed.fadeIn(0);
      bed.setCrickets(crickets, 0);
      bed.scheduleUntil(60);
      new AmbienceExtras(ctx, bed.out, '', rnd).scheduleUntil(60);
    });
    out.push(read(`bed + extras 60 s, crickets ${crickets}`, d.slice(44100 * 3)));
  }
  return out;
}

const api = {
  names: Object.keys(SOUNDS),
  /** Plays one live (needs a press first so the audio context runs). */
  trigger(name: string): boolean {
    const f = SOUNDS[name];
    const out = gardenSound.momentOut();
    if (!f || !out) return false;
    f(out.context, out, out.context.currentTime + 0.02);
    return true;
  },
  pull: (level: number): void => pullSound.update(level, level > 0, 0),
  charge: (share: number): void => pullSound.update(1, true, share),
  release: (): void => pullSound.release(),
  levels,
};

declare global {
  interface Window {
    /** Test builds: the Garden's new sounds, for review and level reads. */
    __gardenAudioDebug?: typeof api;
  }
}
window.__gardenAudioDebug = api;
