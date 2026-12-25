/**
 * The band's helping hands: on the beat, the musician whose turn it is (`HelperClock`) tosses a water drop
 * at the weakest, nearest creature (`pickTarget`), playing a note of its instrument and throwing a little
 * note into the air. The drop arcs to the creature and follows it, so it lands; it then hits like one of
 * Granny's, at a modest pay (`HELPER.payShare`) and a smaller impact. Never the boss, never a shielded one,
 * never a heart; nothing is thrown while the stage is held, the world is frozen or a round is over.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { BAND_INSTRUMENT } from '../band/band.data';
import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import type { Bounds } from '../behaviours';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalHits } from '../CarnivalHits';
import type { CarnivalTarget } from '../CarnivalTarget';
import type { CarnivalState } from '../carnivalState';
import type { TargetField } from '../TargetField';
import { HELPER, STAGE, TOSS_NOTE, TOSS_NOTE_GAIN } from './bandpower.data';
import type { BandStage } from './BandStage';
import { HelperClock, pickTarget } from './helperRules';
import { DROP_KEY, NOTE_KEY } from './perkArt';

export interface HelperHost {
  readonly scene: Phaser.Scene;
  readonly state: CarnivalState;
  readonly field: TargetField;
  readonly hits: CarnivalHits;
  readonly fx: CarnivalFx;
  bounds(): Bounds;
  /** True while nothing should be thrown (the cold open, the cage's finale, the win moment). */
  held(): boolean;
}

interface Drop {
  readonly img: Phaser.GameObjects.Image;
  readonly from: { x: number; y: number };
  target: CarnivalTarget;
  last: { x: number; y: number };
  ms: number;
}

export class BandHelpers {
  private readonly _clock: HelperClock;
  private readonly _drops: Drop[] = [];
  private readonly _pool: Phaser.GameObjects.Image[] = [];
  private _ms = 0;
  private _beat = -1;
  private _tone = 0;
  /** Throws and pops made (the debug read-out). */
  thrown = 0;
  popped = 0;

  constructor(
    private readonly _h: HelperHost,
    private readonly _stage: BandStage,
    private readonly _beatMs: number,
    private readonly _light: boolean,
  ) {
    this._clock = new HelperClock(_stage.count, HELPER.firstMs);
  }

  update(dtMs: number): void {
    const s = this._h.state;
    if (s.freezeMs > 0) return;
    this._fly(dtMs);
    const playing = s.live && s.mode === 'play' && !this._h.held();
    if (!playing) return;
    this._ms += dtMs;
    // Throws are only made on a beat, so the band keeps time.
    const beat = Math.floor(this._ms / this._beatMs);
    if (beat === this._beat) return;
    this._beat = beat;
    const i = this._clock.due(this._ms);
    if (i >= 0) this._throw(i);
  }

  /** Musician `i` throws now (if anything can be aimed at). Public for the debug read-out. */
  throwFrom(i: number): boolean {
    return this._throw(i);
  }

  private _throw(i: number): boolean {
    const hand = this._stage.hand(i);
    if (!hand) return false;
    const b = this._h.bounds();
    const inset = HELPER.insetPx;
    const box = [view.left + inset, b.top + inset, view.right - inset, b.bottom] as const;
    const claimed = new Set(this._drops.map((d) => d.target.id));
    const t = pickTarget(this._h.field.list.map(asPick), hand.x, hand.y, box, claimed);
    if (!t) {
      this._clock.idle(i, this._ms);
      return false;
    }
    this._clock.threw(i, this._ms);
    this.thrown++;
    this._stage.toss(i);
    this._note(i, hand);
    const img = this._pool.pop() ?? this._h.scene.add.image(0, 0, DROP_KEY);
    img
      .setTexture(DROP_KEY)
      .setVisible(true)
      .setPosition(hand.x, hand.y)
      .setScale(BAKED_SCALE * 1.9)
      .setDepth(STAGE.depth + 2);
    this._drops.push({ img, from: hand, target: t.t, last: { x: t.t.x, y: t.t.y }, ms: 0 });
    return true;
  }

  /** The drops fly: a rising arc that bends onto the creature wherever it has gone. */
  private _fly(dtMs: number): void {
    for (let k = this._drops.length - 1; k >= 0; k--) {
      const d = this._drops[k] as Drop;
      d.ms += dtMs;
      if (d.target.state === 'live') d.last = { x: d.target.x, y: d.target.y };
      const p = Math.min(1, d.ms / HELPER.flightMs);
      const cx = (d.from.x + d.last.x) / 2;
      const cy = Math.min(d.from.y, d.last.y) - HELPER.arcPx;
      const u = 1 - p;
      const x = u * u * d.from.x + 2 * u * p * cx + p * p * d.last.x;
      const y = u * u * d.from.y + 2 * u * p * cy + p * p * d.last.y;
      const turn = Math.atan2(y - d.img.y, x - d.img.x) + Math.PI / 2;
      d.img.setPosition(x, y).setRotation(turn);
      if (!this._light && Math.floor(d.ms / 45) !== Math.floor((d.ms - dtMs) / 45))
        this._h.fx.trail(x, y);
      if (p < 1) continue;
      this._land(d);
      d.img.setVisible(false);
      this._pool.push(d.img);
      this._drops.splice(k, 1);
    }
  }

  private _land(d: Drop): void {
    const t = d.target;
    if (t.state !== 'live' || t.isBoss || t.shield > 0) {
      this._h.fx.splash(d.last.x, d.last.y, 4, 0.5);
      return;
    }
    const hits = this._h.hits;
    const before = hits.payScale;
    hits.payScale = before * HELPER.payShare;
    const dx = d.last.x - d.from.x;
    const dy = d.last.y - d.from.y;
    const n = Math.hypot(dx, dy) || 1;
    hits.hitTarget(t, t.hitRadius * 0.4, t.x, t.y, dx / n, dy / n, false, HELPER.impact);
    hits.payScale = before;
    if (t.state !== 'live') this.popped++;
  }

  /** The musician's instrument plays one note of the chord as it throws, and a note floats up from it. */
  private _note(i: number, hand: { x: number; y: number }): void {
    const icon = BAND_INSTRUMENT[this._stage.idAt(i)];
    const n = icon ? TOSS_NOTE[icon] : undefined;
    if (n) {
      this._tone = (this._tone + 1) % 3;
      audioOrchestra.guestNote(n.id, n.pitched ? this._tone : null, TOSS_NOTE_GAIN);
    }
    const sc = this._h.scene;
    const note = sc.add
      .image(hand.x - 8, hand.y - 6, NOTE_KEY)
      .setDepth(STAGE.depth + 1)
      .setScale(BAKED_SCALE * 0.8);
    sc.tweens.add({
      targets: note,
      y: hand.y - 52,
      x: hand.x - 22,
      alpha: 0,
      duration: 700,
      ease: 'Quad.Out',
      onComplete: () => note.destroy(),
    });
  }

  destroy(): void {
    for (const d of this._drops) d.img.destroy();
    for (const img of this._pool) img.destroy();
    this._drops.length = 0;
    this._pool.length = 0;
  }
}

function asPick(t: CarnivalTarget) {
  return {
    t,
    id: t.id,
    x: t.x,
    y: t.y,
    hp: t.hp,
    isBoss: t.isBoss,
    shield: t.shield,
    kind: t.def.kind,
    live: t.state === 'live',
    leaving: t.m.leaving,
  };
}
