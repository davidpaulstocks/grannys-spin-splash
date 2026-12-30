/**
 * The landing warning (when, and for which missile, is `warnRules.ts`): for a missile that will
 * really hit Granny, a ring on the spot it will hit that closes exactly as it arrives, a short dotted
 * path from the missile to that spot, and, for the one or two most imminent only, a small arrow over
 * the spot that pops in and fades within half a second. With hearts on it is Heat Orange; with them
 * off the old red. A harmless missile, or one coming down outside the launcher zone, gets none.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { BOMB_ART } from '../bossBombArt';
import { ART } from '../carnivalArt';
import { HEART_ART } from '../jeopardy/heartArt';
import { AMMO_PIC, ammoArtOn } from './ammoArt';
import { linePoint } from './ammoRules';
import { ringShare, warningsNow, type WarnInput } from './warnRules';
import type { FlightSpec, Pt } from './ammo.types';

/** What the warnings need to know of a missile in the air. */
export interface WarnedMissile extends WarnInput {
  readonly x: number;
  readonly y: number;
}

const DOTS = 5;
/** The dots are in the air with the missiles; the ring and arrow sit over the launcher (under the vignette, 60). */
const DOT_DEPTH = 21;
const RING_DEPTH = 48;
const PULSE_HZ = 3;
const RING_SCALE = 0.8;
/** An ink ring just outside the coloured one, so it reads over any launcher or backdrop. */
const OUTLINE = { grow: 1.07, alpha: 0.55 } as const;
/** The ring is a little flatter than round: a mark on the spot. */
const RING_FLAT = 0.78;
const DOT_SCALE = 0.45;
/** The arrow: smaller than before, its tip a little over the spot, dropping in as it appears. */
/** The painted landing decal's width at full size (px, as the baked ring's 132 x its scale), and the painted warning sign's. */
const PAINTED = { decalPx: 150, signPx: 64 } as const;
const ARROW = { scale: 0.75, liftPx: 100, dropPx: 16 } as const;

interface Set {
  readonly ring: Phaser.GameObjects.Image;
  readonly ink: Phaser.GameObjects.Image;
  readonly sign: Phaser.GameObjects.Image;
  readonly dots: Phaser.GameObjects.Image[];
}

/** The point `q` (0 to 1) along the rest of a flight from air share `u` to its end (the air curve, then the dive). */
function pathPoint(f: FlightSpec, u: number, q: number): Pt {
  // The air leg's rest takes the first two thirds of the dots, the dive the last third.
  const air = u < 1 ? 2 / 3 : 0;
  if (q < air) return linePoint(f, u + (q / air) * (1 - u));
  const d = air > 0 ? (q - air) / (1 - air) : q;
  return { x: f.entry.x + (f.to.x - f.entry.x) * d, y: f.entry.y + (f.to.y - f.entry.y) * d };
}

export class AmmoWarnings {
  private readonly _sets: Set[];
  /** The painted decal and sign are in (else the baked ring and sign). */
  private readonly _painted: boolean;

  /** `hearts` is whether Granny has hearts to lose (orange) or coins (red); `light`: a slow phone (no dots, no pulse, one arrow). */
  constructor(
    scene: Phaser.Scene,
    hearts: boolean,
    sets: number,
    private readonly _light: () => boolean,
  ) {
    const colour = hearts ? COLOUR.heatOrange : COLOUR.danger;
    this._painted =
      ammoArtOn() && scene.textures.exists(AMMO_PIC.landing) && scene.textures.exists(AMMO_PIC.warn);
    const sign = this._painted ? AMMO_PIC.warn : hearts ? HEART_ART.warn : BOMB_ART.warn;
    const ringKey = this._painted ? AMMO_PIC.landing : ART.ring;
    this._sets = Array.from({ length: sets }, () => ({
      ring: scene.add.image(0, 0, ringKey).setDepth(RING_DEPTH).setVisible(false),
      ink: scene.add
        .image(0, 0, ringKey)
        .setDepth(RING_DEPTH - 0.5)
        .setVisible(false),
      sign: scene.add
        .image(0, 0, sign)
        .setDepth(RING_DEPTH + 1)
        .setVisible(false),
      dots: Array.from({ length: DOTS }, () =>
        scene.add
          .image(0, 0, ART.droplet)
          .setDepth(DOT_DEPTH)
          .setTint(colour)
          .setScale(BAKED_SCALE * DOT_SCALE)
          .setVisible(false),
      ),
    }));
    if (!this._painted)
      for (const set of this._sets) {
        set.ring.setTint(colour);
        set.ink.setTint(COLOUR.ink);
      }
  }

  /** Shows the warnings due now (the rest are put away); `age` is the fight's clock, s. Returns how many arrows are up. */
  update(flying: readonly WarnedMissile[], age: number): number {
    const light = this._light();
    const due = warningsNow(flying, light);
    let arrows = 0;
    this._sets.forEach((set, i) => {
      const w = due[i];
      const m = w ? flying[w.index] : undefined;
      if (!w || !m) {
        this._hide(set);
        return;
      }
      const f = m.flight;
      const pulse = light ? 1 : 1 + 0.08 * Math.sin(age * PULSE_HZ * Math.PI * 2 + i);
      const s = BAKED_SCALE * RING_SCALE * ringShare(w.k) * pulse;
      set.ring
        .setVisible(true)
        .setPosition(f.to.x, f.to.y)
        .setAlpha(0.75 + 0.25 * w.k);
      if (this._painted) {
        // The painted decal is a flat red disc: it closes onto the spot and the ink ring is not needed.
        const wpx = PAINTED.decalPx * ringShare(w.k) * pulse;
        set.ring.setDisplaySize(wpx, (wpx * set.ring.height) / set.ring.width);
        set.ink.setVisible(false);
      } else {
        set.ring.setScale(s, s * RING_FLAT);
        set.ink
          .setVisible(true)
          .setPosition(f.to.x, f.to.y)
          .setAlpha(OUTLINE.alpha * (0.75 + 0.25 * w.k))
          .setScale(s * OUTLINE.grow, s * RING_FLAT * OUTLINE.grow);
      }
      set.sign.setVisible(w.arrow > 0);
      if (w.arrow > 0) {
        arrows++;
        set.sign
          .setPosition(f.to.x, f.to.y - ARROW.liftPx - ARROW.dropPx * w.arrow * (1 - w.k))
          .setAlpha(w.arrow);
        if (this._painted) set.sign.setDisplaySize(PAINTED.signPx, (PAINTED.signPx * set.sign.height) / set.sign.width);
        else set.sign.setScale(BAKED_SCALE * ARROW.scale);
      }
      const u = m.t < f.warnS ? Math.max(0, m.t / f.warnS) : 1;
      set.dots.forEach((d, j) => {
        const q = (j + 1) / (DOTS + 1);
        // Once it is diving the dots run from it to the spot.
        const at =
          u < 1 ? pathPoint(f, u, q) : { x: m.x + (f.to.x - m.x) * q, y: m.y + (f.to.y - m.y) * q };
        d.setVisible(!light).setPosition(at.x, at.y).setAlpha(0.8);
      });
    });
    return arrows;
  }

  private _hide(set: Set): void {
    set.ring.setVisible(false);
    set.ink.setVisible(false);
    set.sign.setVisible(false);
    for (const d of set.dots) d.setVisible(false);
  }

  hide(): void {
    for (const s of this._sets) this._hide(s);
  }

  destroy(): void {
    for (const s of this._sets) {
      s.ring.destroy();
      s.ink.destroy();
      s.sign.destroy();
      for (const d of s.dots) d.destroy();
    }
  }
}
