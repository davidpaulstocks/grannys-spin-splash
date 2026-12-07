/**
 * The light show: the music made visible, so a gig reads with the sound off and looks better with
 * it on (the owner, 2026-12-05: "enhance visuals and visual feedback so this game is engaging even
 * with sound off"). Everything here follows the band and the beat, nothing is scripted:
 *
 * - an instrument at full speed stands in a turning halo of light that swells on every beat;
 * - Granny bobs to the beat, harder the more of the band is playing;
 * - the edges of the screen glow in the venue's colour with the band's energy, and pulse on the beat;
 * - an instrument reaching full speed throws a ring, and when the band is nearly full the
 *   instruments still missing are ringed, so the eye is led to what the lean-in in the music means.
 *
 * It draws under the instruments (the halos) and over the wall (the glow); it never touches the
 * score, the coins or the instruments themselves. Rules in lightShowRules.ts.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../audio/AudioOrchestra';
import { resolveScore } from '../../audio/scores';
import type { Granny } from '../../entities/granny/Granny';
import type { Spinner } from '../../entities/spinner/Spinner';
import { SpinnerState } from '../../entities/spinner/spinner.types';
import { WORLD_EASTER_EGG } from '../../entities/world/world.data';
import { COLOUR } from '../../utils/colour';
import { EASE } from '../../utils/tween';
import { view } from '../../utils/view';
import { bandEnergy, beatKick, beatLanded, clockBeatPhase, edgeGlow } from './lightShowRules';
import { fillDisc } from '../../utils/cheapShapes';

export interface LightShowConfig {
  readonly scene: Phaser.Scene;
  readonly spinners: () => readonly Spinner[];
  readonly granny: Granny;
  /** The band's tempo, to keep the beat by the clock when no sound is running. */
  readonly bpm: number;
  /** The venue's colour, for the glow at the edges of the screen. */
  readonly colour: number;
}

/** Under the instruments (they sit at depth 0) and over the backdrop. */
const HALO_DEPTH = -1;
/** Over the wall and the water, under the aim reticle and the big messages. */
const GLOW_DEPTH = 150;
const RING_DEPTH = 140;
const HALO_RAYS = 10;
/** A ray's half-width, radians, and how fast the halo turns, radians per ms. */
const RAY_HALF_ANGLE = 0.19;
const HALO_TURN_SPEED = 0.0007;
/** The halo starts at the rim of the instrument's mount and reaches this far out, in instrument radii. */
const HALO_FROM = 1.18;
const HALO_REACH = 1.78;
const HALO_KICK_REACH = 0.16;
const HALO_DISC = 1.4;
const RAY_ALPHAS = [0.5, 0.3] as const;
const DISC_ALPHA = 0.2;
const DISC_KICK_ALPHA = 0.18;
/** The edge glow is three bands, each fainter than the one outside it. */
const GLOW_BAND_PX = 16;
const GLOW_BAND_SHARES = [1, 0.55, 0.25] as const;
const FRENZY_COLOURS = [
  COLOUR.sunnyGold,
  COLOUR.grannyPink,
  COLOUR.waterBlue,
  COLOUR.mintGreen,
  COLOUR.heatOrange,
] as const;
/** The ring an instrument throws on reaching full speed. */
const POP_RING_PX = 5;
const POP_GROWTH = 1.7;
const POP_MS = 340;
/** The rings round the instruments still missing when the band is nearly full. */
const HINT_RING_PX = 6;
const HINT_GROWTH = 1.3;
const HINT_MS = 520;
const HINT_REPEATS = 2;
const HINT_GAP = 1.24;

export class LightShow {
  private readonly _halos: Phaser.GameObjects.Graphics;
  private readonly _glow: Phaser.GameObjects.Graphics;
  private _startedAt = -1;
  private _lastPhase = 0;
  private _lastBeatAt = -Infinity;

  constructor(private readonly _config: LightShowConfig) {
    this._halos = _config.scene.add.graphics().setDepth(HALO_DEPTH);
    this._glow = _config.scene.add.graphics().setDepth(GLOW_DEPTH);
  }

  /** Call once per frame while the gig runs. */
  update(time: number, frenzy: boolean): void {
    if (this._startedAt < 0) this._startedAt = time;
    const spinners = this._config.spinners();
    const energy = frenzy ? 1 : bandEnergy(spinners.map((spinner) => spinner.playingState));
    // The orchestra reports no phase (exactly 0) when no sound is running: keep time by the clock then.
    const heard = audioOrchestra.beatPhase();
    const phase = heard > 0 ? heard : clockBeatPhase(time - this._startedAt, this._config.bpm);
    if (beatLanded(this._lastPhase, phase)) this._lastBeatAt = time;
    this._lastPhase = phase;
    const kick = beatKick(time - this._lastBeatAt);

    this._config.granny.setBeatBob(kick * energy);
    this._drawHalos(spinners, time, kick, frenzy);
    this._drawGlow(edgeGlow(energy, kick, frenzy), frenzy);
  }

  /** An instrument has just reached full speed: it throws a ring of gold. */
  fullPop(spinner: Spinner): void {
    this._ring(spinner, COLOUR.sunnyGold, POP_RING_PX, POP_GROWTH, POP_MS, 0);
  }

  /** The band is nearly full: ring the instruments still to go, so the eye finds them. */
  hintMissing(): void {
    for (const spinner of this._config.spinners()) {
      if (spinner.playingState === SpinnerState.FULL) continue;
      this._ring(spinner, COLOUR.mintGreen, HINT_RING_PX, HINT_GROWTH, HINT_MS, HINT_REPEATS);
    }
  }

  /** Puts everything back to rest (the final whistle, a restart). */
  rest(): void {
    this._halos.clear();
    this._glow.clear();
    this._config.granny.setBeatBob(0);
    this._startedAt = -1;
  }

  private _drawHalos(
    spinners: readonly Spinner[],
    time: number,
    kick: number,
    frenzy: boolean,
  ): void {
    const g = this._halos;
    g.clear();
    const turn = time * HALO_TURN_SPEED;
    for (const [index, spinner] of spinners.entries()) {
      if (spinner.playingState !== SpinnerState.FULL) continue;
      const r = spinner.def.r;
      const from = r * HALO_FROM;
      const reach = r * (HALO_REACH + HALO_KICK_REACH * kick);
      g.fillStyle(COLOUR.sunnyGold, DISC_ALPHA + DISC_KICK_ALPHA * kick);
      fillDisc(g, spinner.x, spinner.y, r * HALO_DISC);
      for (let k = 0; k < HALO_RAYS; k++) {
        // Each halo turns its own way, so a full wall does not look like one stamped pattern.
        const angle = (index % 2 === 0 ? turn : -turn) + (k / HALO_RAYS) * Math.PI * 2;
        const colour = frenzy
          ? (FRENZY_COLOURS[(k + index) % FRENZY_COLOURS.length] as number)
          : COLOUR.sunnyGold;
        g.fillStyle(colour, RAY_ALPHAS[k % RAY_ALPHAS.length] as number);
        g.fillTriangle(
          spinner.x + Math.cos(angle - RAY_HALF_ANGLE) * from,
          spinner.y + Math.sin(angle - RAY_HALF_ANGLE) * from,
          spinner.x + Math.cos(angle + RAY_HALF_ANGLE) * from,
          spinner.y + Math.sin(angle + RAY_HALF_ANGLE) * from,
          spinner.x + Math.cos(angle) * reach,
          spinner.y + Math.sin(angle) * reach,
        );
      }
    }
  }

  private _drawGlow(alpha: number, frenzy: boolean): void {
    const g = this._glow;
    g.clear();
    if (alpha <= 0) return;
    const colour = frenzy ? COLOUR.sunnyGold : this._config.colour;
    GLOW_BAND_SHARES.forEach((share, band) => {
      const inset = band * GLOW_BAND_PX;
      const left = view.left + inset;
      const top = view.top + inset;
      const width = view.width - inset * 2;
      const height = view.height - inset * 2;
      g.fillStyle(colour, alpha * share);
      g.fillRect(left, top, width, GLOW_BAND_PX);
      g.fillRect(left, top + height - GLOW_BAND_PX, width, GLOW_BAND_PX);
      g.fillRect(left, top + GLOW_BAND_PX, GLOW_BAND_PX, height - GLOW_BAND_PX * 2);
      g.fillRect(
        left + width - GLOW_BAND_PX,
        top + GLOW_BAND_PX,
        GLOW_BAND_PX,
        height - GLOW_BAND_PX * 2,
      );
    });
  }

  /** A ring that grows from an instrument's rim and fades; it follows nothing and cleans itself up. */
  private _ring(
    spinner: Spinner,
    colour: number,
    stroke: number,
    growth: number,
    duration: number,
    repeat: number,
  ): void {
    const ring = this._config.scene.add.graphics({ x: spinner.x, y: spinner.y });
    ring.setDepth(RING_DEPTH);
    ring.lineStyle(stroke, colour, 1);
    ring.strokeCircle(0, 0, spinner.def.r * HINT_GAP);
    this._config.scene.tweens.add({
      targets: ring,
      scale: growth,
      alpha: 0,
      duration,
      repeat,
      ease: EASE.standardOut,
      onComplete: () => ring.destroy(),
    });
  }
}

/** The light show for a venue: its band's tempo and the venue's own colour. */
/** A light show that does nothing: for a phone or tablet (`LOW_POWER`). */
export const NO_LIGHT_SHOW = {
  update: (): void => undefined,
  hintMissing: (): void => undefined,
  fullPop: (): void => undefined,
  rest: (): void => undefined,
};

export function lightShowFor(
  scene: Phaser.Scene,
  venueId: string,
  spinners: () => readonly Spinner[],
  granny: Granny,
): LightShow {
  return new LightShow({
    scene,
    spinners,
    granny,
    bpm: resolveScore(venueId).bpm,
    colour: WORLD_EASTER_EGG[venueId]?.confetti[0] ?? COLOUR.waterBlue,
  });
}
