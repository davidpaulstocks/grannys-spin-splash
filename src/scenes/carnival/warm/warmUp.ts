/**
 * The carnival's warm-up: shapes that used to be baked the first time they appeared (a marked
 * target, a swooper, the Great Gong's ring, the freed wrap-up's rays) each cost
 * a slow frame in the middle of play; measured on a desk slowed six times, 13 to 56 ms each. They
 * are now baked a few a frame in the second after a world is built, while its opening plays.
 * Textures are shared by every world, so only the first world has anything to do.
 */

import type Phaser from 'phaser';

import { waterSound } from '../../../audio/WaterSound';
import { LOW_POWER } from '../../../config';
import { warmHoldMs } from '../../../slowgear/gearRules';
import { gearNow } from '../../../slowgear/slowGear';
import { bakeGlyphs } from '../../../ui/GlyphRow';
import { TYPE_SCALE } from '../../../utils/typography';
import { audioBus } from '../../../audio/AudioBus';
import { voiceSamples } from '../../../audio/hits/hitSynth';
import { hitSoundOn } from '../../../audio/hits/hitSound.flag';
import { HIT_VOICE_IDS } from '../../../audio/hits/hitVoices.data';
import { primeHitVoices } from '../CarnivalAudio';
import { PEAK_RATE, capVoices } from '../hitsound/hitPlan';
import { ammoArtBakes } from '../ammo/ammoArt';
import { primeAmmoNoise } from '../ammo/ammoSound';
import { bakeFreedArt } from '../freed/freedArt';
import { bakeShockRing } from '../greatgong/greatGongArt';
import { bakeMarkArt } from '../markArt';
import { bakeSwoopArt } from '../rails/swooperArt';
import { bakeWaveArt } from '../waves/waveArt';
import { warmFonts } from './warmFonts';
import { wordGlyphJobs } from './wordWarm';
import type { WarmQueue, WarmJob } from './warmQueue';
import { runWarm } from './warmRun';

/** The rate the hits' voices are drawn at: the audio's own, or the level cap's before sound has started. */
const hitRate = (): number => audioBus.context?.sampleRate ?? PEAK_RATE;

/** Fonts are set up once a page, not once a world (a second pass measured 24 ms on a desk slowed four times). */
let fontsWarm = false;

/** The HUD counter's and the chain's glyphs, a few a job (CarnivalHud.ts: GlyphRow). */
const GLYPH_JOBS: readonly [string, string, string][] = [
  ['displayM', '#FFC93C', '0123'],
  ['displayM', '#FFC93C', '456789,'],
  ['displayL', '#F5F2E8', 'x0123'],
  ['displayL', '#F5F2E8', '456789'],
];

function glyphJobs(scene: Phaser.Scene): WarmJob[] {
  return GLYPH_JOBS.map(([tier, fill, chars]) => ({
    name: `glyphs ${chars}`,
    run: () => bakeGlyphs(scene, tier as 'displayM' | 'displayL', fill, '#1F2138', chars),
  }));
}

function jobs(scene: Phaser.Scene): WarmJob[] {
  return [
    { name: 'marks', run: () => bakeMarkArt(scene) },
    {
      name: 'fonts',
      run: () => {
        if (fontsWarm) return;
        fontsWarm = true;
        warmFonts(TYPE_SCALE);
      },
    },
    ...glyphJobs(scene),
    ...wordGlyphJobs(scene),
    { name: 'wave stamp', run: () => bakeWaveArt(scene) },
    // The first shot otherwise builds the water's noise and spray chain as it fires, and the first hit draws its voices.
    { name: 'water sound', run: () => waterSound.prime() },
    // The hits' voices are drawn one a job (a slow phone takes several ms each), then put in buffers.
    ...HIT_VOICE_IDS.map((id) => ({ name: `hit ${id}`, run: () => voiceSamples(id, hitRate()) })),
    { name: 'hit voices', run: () => primeHitVoices() },
    { name: 'hit cap', run: () => capVoices(hitSoundOn() ? hitRate() : undefined) },
    { name: 'swooper', run: () => bakeSwoopArt(scene) },
    { name: 'gong ring', run: () => bakeShockRing(scene) },
    { name: 'freed', run: () => bakeFreedArt(scene) },
    // The boss's heat frame and missile bits were baked as it came down (66 ms on a desk slowed four times).
    ...ammoArtBakes(scene).map((run, i) => ({ name: `ammo ${i}`, run })),
    { name: 'ammo noise', run: () => primeAmmoNoise() },
  ];
}

/** Starts the warm-up for a world just built; it stops itself when done or when the scene shuts down. */
export function warmCarnival(scene: Phaser.Scene): WarmQueue {
  // The first seconds of a weak phone are for the first throw: the bakes wait for it (or six seconds), then run a few a frame as ever.
  const hold = warmHoldMs(LOW_POWER, gearNow());
  let go = hold === 0;
  if (!go) {
    const start = (): void => void (go = true);
    scene.input.once('pointerdown', start);
    scene.time.delayedCall(hold, start);
  }
  return runWarm(scene, jobs(scene), undefined, () => go);
}
