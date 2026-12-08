/**
 * The rescued band: the bandleaders already freed, as a row of small figures along the bottom of
 * the stage (see `rescuedRules`). They are alive but cheap: each is one picture that bobs on the
 * beat (the phase staggered so it ripples), hops when a padlock breaks, leans away and shivers when
 * a Dry-ling or blocker arrives, and dances (bigger bobs and a turn) through the Frenzy and the gold
 * shower. When this place's leader is freed it runs here and takes the spot nearest Granny while
 * the others shuffle along. Purely for show: nothing here touches coins, stars or the clock.
 */

import Phaser from 'phaser';

import { bandleaderFor } from '../../../entities/bandleader/bandleader.data';
import { addBaked, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { widthAtHeight } from '../../../utils/onDemandArt';
import { EASE } from '../../../utils/tween';
import { textStyle } from '../../../utils/typography';
import type { Pt } from '../cageRules';
import { bobLift } from '../leaderRules';
import { ROW, rowLayout, type RowFrame } from './rescuedRules';

const DEPTH = 22;
const PILL = { width: 54, height: 30 } as const;
const PILL_KEY = 'show-rescued-pill';
/** Motion: the bob's share of a leader's own, the beat phase's stagger per figure, the dance's gain, the hop. */
const MOTION = {
  bobShare: 0.7,
  stagger: 0.09,
  danceGain: 3.5,
  danceTurnHz: 0.8,
  hopPx: 20,
  hopMs: 170,
  hopStaggerMs: 45,
  flinchDeg: 12,
  flinchMs: 260,
  shiverPx: 2.5,
  shuffleMs: 320,
  popScale: 1.4,
} as const;

interface Figure {
  readonly id: string;
  readonly image: Phaser.GameObjects.Image;
  readonly width: number;
  /** Tweened values: where the slot is, how high the hop, the lean, the shiver. */
  readonly s: { x: number; hop: number; lean: number; shiver: number };
  index: number;
}

export class ShowRescuedRow {
  private readonly _figures: Figure[] = [];
  private _pill: { box: Phaser.GameObjects.Image; text: Phaser.GameObjects.Text } | null = null;
  private _order: string[];
  private _dancing = false;
  private _menace = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _frame: RowFrame,
    private readonly _footY: number,
    order: readonly string[],
  ) {
    this._order = [...order];
    this._rebuild();
  }

  /** How many figures stand in the row now (the "+N" pill is not one). */
  get shown(): number {
    return this._figures.length;
  }

  /** Where the slot nearest Granny is (feet), so the place's own leader can run to it. */
  entryPoint(): Pt {
    return {
      x: rowLayout(this._frame, this._order.length + 1).slots[0] ?? this._frame.grannyX,
      y: this._footY,
    };
  }

  /** Dance through the Frenzy and the gold shower, or stop. */
  setDancing(on: boolean): void {
    this._dancing = on;
  }

  /** A padlock has broken: each figure hops, a little after its neighbour. */
  cheer(): void {
    this._figures.forEach((f, i) => {
      this._scene.tweens.add({
        targets: f.s,
        hop: MOTION.hopPx,
        duration: MOTION.hopMs,
        delay: i * MOTION.hopStaggerMs,
        yoyo: true,
        ease: EASE.standardOut,
      });
    });
  }

  /** Something harmful arrived: they lean away and shiver for a moment. */
  flinch(): void {
    for (const f of this._figures) {
      this._scene.tweens.add({
        targets: f.s,
        lean: MOTION.flinchDeg,
        shiver: 1,
        duration: MOTION.flinchMs,
        yoyo: true,
      });
    }
  }

  /** `count` harmful creatures are on stage now: a rise is an arrival and they flinch. */
  watchMenace(count: number): void {
    if (count > this._menace) this.flinch();
    this._menace = count;
  }

  /** The place's own leader joins the row at the front; the others shuffle along. */
  join(id: string): void {
    this._order.unshift(id);
    this._rebuild(true);
  }

  /** One frame. */
  update(time: number, beatPhase: number): void {
    const gain = this._dancing ? MOTION.danceGain : 1;
    this._figures.forEach((f, i) => {
      const bob = bobLift(beatPhase + i * MOTION.stagger) * MOTION.bobShare * gain;
      const turn =
        this._dancing && !this._frame.lowPower
          ? Math.cos((time / 1000) * MOTION.danceTurnHz * Math.PI * 2 + i)
          : 1;
      f.image
        .setPosition(
          f.s.x + Math.sin(time * 0.09 + i) * f.s.shiver * MOTION.shiverPx,
          this._footY - bob - f.s.hop,
        )
        .setAngle(f.s.lean + (this._dancing ? Math.sin(beatPhase * Math.PI * 2 + i) * 6 : 0))
        .setScale(turn * f.image.scaleY, f.image.scaleY);
    });
  }

  destroy(): void {
    for (const f of this._figures) {
      this._scene.tweens.killTweensOf(f.s);
      f.image.destroy();
    }
    this._figures.length = 0;
    this._pill?.box.destroy();
    this._pill?.text.destroy();
    this._pill = null;
  }

  /** Lays the figures and the pill out for the current order, moving existing figures to their new slots. */
  private _rebuild(popFirst = false): void {
    const layout = rowLayout(this._frame, this._order.length);
    const wanted = this._order.slice(0, layout.shown);
    for (const f of [...this._figures]) {
      if (wanted.includes(f.id)) continue;
      this._scene.tweens.killTweensOf(f.s);
      f.image.destroy();
      this._figures.splice(this._figures.indexOf(f), 1);
    }
    wanted.forEach((id, i) => {
      const slot = layout.slots[i] ?? 0;
      const existing = this._figures.find((f) => f.id === id);
      if (existing) {
        existing.index = i;
        this._scene.tweens.add({
          targets: existing.s,
          x: slot,
          duration: MOTION.shuffleMs,
          ease: EASE.standardOut,
        });
        return;
      }
      const figure = this._make(id, slot, i);
      if (!figure) return;
      this._figures.push(figure);
      if (popFirst && i === 0) this._pop(figure);
    });
    this._figures.sort((a, b) => a.index - b.index);
    this._placePill(layout.pill, layout.more);
  }

  private _make(id: string, x: number, index: number): Figure | null {
    const def = bandleaderFor(id);
    if (!def || !this._scene.textures.exists(def.spriteKey)) return null;
    const width = widthAtHeight(this._scene, def.spriteKey, ROW.height);
    const image = this._scene.add
      .image(x, this._footY, def.spriteKey)
      .setOrigin(0.5, 1)
      .setDisplaySize(width, ROW.height)
      .setDepth(DEPTH);
    return { id, image, width, s: { x, hop: 0, lean: 0, shiver: 0 }, index };
  }

  /** A newcomer swells in with a bounce. */
  private _pop(f: Figure): void {
    const base = f.image.scaleY;
    f.image.setScale(base * MOTION.popScale);
    this._scene.tweens.add({ targets: f.image, scaleY: base, duration: 260, ease: EASE.bouncy });
  }

  private _placePill(x: number | null, more: number): void {
    if (x === null) {
      this._pill?.box.setVisible(false);
      this._pill?.text.setVisible(false);
      return;
    }
    if (!this._pill) {
      bakeGraphicsRect(this._scene, PILL_KEY, PILL.width / 2, PILL.height / 2, (g) => {
        g.fillStyle(COLOUR.ink, 1);
        g.fillRoundedRect(-PILL.width / 2, -PILL.height / 2, PILL.width, PILL.height, 15);
        g.fillStyle(COLOUR.cloud, 1);
        g.fillRoundedRect(
          -PILL.width / 2 + 3,
          -PILL.height / 2 + 3,
          PILL.width - 6,
          PILL.height - 6,
          12,
        );
      });
      this._pill = {
        box: addBaked(this._scene, PILL_KEY).setDepth(DEPTH),
        text: this._scene.add
          .text(0, 0, '', textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.cloud))
          .setOrigin(0.5)
          .setDepth(DEPTH + 1),
      };
    }
    const y = this._footY - PILL.height / 2 - 4;
    this._pill.box.setPosition(x, y).setVisible(true);
    this._pill.text.setPosition(x, y).setText(`+${more}`).setVisible(true);
  }
}
