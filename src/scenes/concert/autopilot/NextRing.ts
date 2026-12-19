/**
 * A bold NEXT ring on the quietest instrument of a newcomer's new place, for its first 12 s (Poki
 * playtest, 2026-12-19: three of four players who reached the Kitchen sat idle 7 to 10 s with a few
 * instruments, flat coins and nothing obvious to do). One baked ring that pulses, one small word;
 * it moves to the next quietest as an instrument fills. When the place's first padlock breaks
 * while it shows, a small cheer and confetti land over the band.
 */

import type Phaser from 'phaser';

import { MAX_SPINNER_SPEED } from '../../../entities/spinner/spinner.data';
import { spawnConfetti } from '../../../entities/waterParticle/splashVFX';
import { addBaked, bakeGraphics, BAKED_SCALE } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import type { ConcertKit } from '../concertKit.types';
import { popText } from '../motion/wave/waveFx';
import { NEXT_RING } from './autopilot.data';
import { quietestId, type SweepCandidate } from './autopilotRules';

const KEY = 'concert-next-ring';
const CONFETTI = [COLOUR.sunnyGold, COLOUR.grannyPink, COLOUR.waterBlue, COLOUR.mintGreen] as const;

export class NextRing {
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _label: Phaser.GameObjects.Text;
  private _padlocksSeen: number;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _ctx: { readonly padlocks: () => number },
  ) {
    const scene = _kit.scene;
    this._padlocksSeen = _ctx.padlocks();
    bakeGraphics(scene, KEY, NEXT_RING.radius + NEXT_RING.stroke, (g) => {
      g.lineStyle(NEXT_RING.stroke, COLOUR.heatOrange, 1);
      g.strokeCircle(0, 0, NEXT_RING.radius);
    });
    this._ring = addBaked(scene, KEY).setDepth(NEXT_RING.depth).setVisible(false);
    this._label = scene.add
      .text(0, 0, NEXT_RING.label, textStyle('displayM', COLOUR_HEX.heatOrange, COLOUR_HEX.ink))
      .setOrigin(0.5)
      .setDepth(NEXT_RING.depth)
      .setVisible(false);
  }

  /** One frame: `openMs` since the place was shown; `shows` says whether the rules allow the ring. */
  update(openMs: number, shows: boolean): void {
    const now = this._ctx.padlocks();
    if (now > this._padlocksSeen) {
      if (this._padlocksSeen === 0 && shows) this._pop();
      this._padlocksSeen = now;
    }
    const band: SweepCandidate[] = this._kit.wall.spinners.map((s) => ({
      id: s.id,
      x: s.x,
      y: s.y,
      charge: s.playingSpeed / MAX_SPINNER_SPEED,
    }));
    const id = shows ? quietestId(band) : null;
    const target = id === null ? undefined : this._kit.wall.spinners.find((s) => s.id === id);
    if (!target) {
      this._ring.setVisible(false);
      this._label.setVisible(false);
      return;
    }
    const swing = 1 + NEXT_RING.pulse * Math.sin((openMs / NEXT_RING.pulseMs) * Math.PI * 2);
    const fit = target.def.r * target.scaleX + NEXT_RING.pad;
    this._ring
      .setPosition(target.x, target.y)
      .setScale((BAKED_SCALE * fit * swing) / NEXT_RING.radius)
      .setVisible(true);
    this._label.setPosition(target.x, target.y - fit - NEXT_RING.labelRise).setVisible(true);
  }

  /** The first padlock broke inside the window: a cheer and confetti over the band. */
  private _pop(): void {
    const spinners = this._kit.wall.spinners;
    if (spinners.length === 0) return;
    const x = spinners.reduce((a, s) => a + s.x, 0) / spinners.length;
    const y = spinners.reduce((a, s) => a + s.y, 0) / spinners.length;
    popText(this._kit.scene, x, y, NEXT_RING.popWords, COLOUR_HEX.sunnyGold, true);
    spawnConfetti(this._kit.scene, x, y, CONFETTI, NEXT_RING.depth + 1);
  }

  destroy(): void {
    this._ring.destroy();
    this._label.destroy();
  }
}
