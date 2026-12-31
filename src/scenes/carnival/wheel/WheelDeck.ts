/**
 * The uplifted wheel: a very big wheel of which only the top arc shows on a phone, so each of its
 * world pictures is large, with the world's name on a plate beneath it. The card under the pointer
 * (the painted bus) swells and its name pops big at the top; as the wheel spins, other worlds pass
 * by out of sight so the player sees many different worlds go past, then the ring's own eight settle
 * and the winner lands enlarged with a burst. Every shape is baked; cards ride the rim upright so
 * their names always read.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import type { WheelNext } from '../../../types/save';
import { ALL_WORLDS } from './chooser';
import { bakeGlow, bakePointer, painted, pictureOr } from './wheelArt';
import { bakeDisc, bakeSpoke } from './upliftArt';
import { DeckParts, type DeckCard } from './spin/DeckParts';
import { pointerBend } from './spin/finishRules';
import { SPIN } from './spin/spin.data';
import {
  SETTLE_AT,
  TAU,
  cardPos,
  cardScale,
  isHidden,
  landPop,
  nearest,
  nextShown,
  relAngle,
  wheelLayout,
  type Screen,
  type WheelLayout,
} from './upliftRules';
import { pegsPassed, pointerFlick } from './wheelFrame';

export { worldLabel } from './spin/DeckParts';

/** The dimming of the cards not under the pointer: as it was, and the earned wheel's (about 70%). */
const REST_TINT = 0xb9bccf;
const EARNED_TINT = 0xb3b3b3;
/** The rim's tint when a streak has made the result gold. */
const GOLD_RIM = 0xffd968;

/** What the earned wheel asks of it: the pointer larger and hung from its top, whole cards dimmed, names only when they can be read. */
export interface DeckLook {
  readonly earned: boolean;
  readonly goldRim: boolean;
}

export type DeckPhase = 'idle' | 'spin' | 'land' | 'fly';

/** What drives either wheel (`WheelDeck`, `spin/LiteWheel`). */
export interface DeckLike {
  readonly root: Phaser.GameObjects.Container;
  readonly layout: WheelLayout;
  readonly pointer: Phaser.GameObjects.Image;
  warm(max?: number): void;
  update(angle: number, spinK: number, phase: DeckPhase, landK: number, nowMs?: number, speed?: number): void;
  /** Takes the winner's card and name away (the reveal draws them from here on). */
  handOver(): void;
  destroy(): void;
}

export class WheelDeck implements DeckLike {
  readonly root: Phaser.GameObjects.Container;
  readonly layout: WheelLayout;
  private readonly _spin: Phaser.GameObjects.Container;
  private readonly _cards: DeckCard[] = [];
  private readonly _parts: DeckParts;
  private readonly _layer: Phaser.GameObjects.Container;
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _burst: Phaser.GameObjects.Image;
  /** The painted pointer. */
  readonly pointer: Phaser.GameObjects.Image;
  private readonly _n: number;
  private readonly _winner: number;
  private _near = -1;
  private _shownBanner = '';
  private _pop = 0;
  private _pegs = 0;
  private _lastTickAt = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _screen: Screen,
    private readonly _choice: WheelNext,
    private readonly _tick: (n: number) => void,
    private readonly _look: DeckLook = { earned: false, goldRim: false },
  ) {
    const scene = _scene;
    this._n = _choice.ring.length;
    this._winner = Math.max(0, _choice.ring.findIndex((s) => s.id === _choice.id));
    const l = (this.layout = wheelLayout(_screen, this._n, _look.earned));
    this.root = scene.add.container(0, 0);
    this._parts = new DeckParts(scene, _screen, l, this.root);
    const seg = TAU / this._n;
    // The wheel's body, turning: disc, spokes, painted rim and pegs, hub.
    this._spin = scene.add.container(l.cx, l.cy);
    const disc = scene.add.image(0, 0, bakeDisc(scene)).setDisplaySize(l.rc * 2.05, l.rc * 2.05).setAlpha(0.94);
    this._spin.add(disc);
    const spokeLen = l.rc * 0.95;
    for (let i = 0; i < this._n; i++) {
      const a = i * seg + seg / 2;
      const sp = scene.add
        .image(Math.sin(a) * spokeLen * 0.5, -Math.cos(a) * spokeLen * 0.5, bakeSpoke(scene, spokeLen, l.rc * 0.045))
        .setScale(BAKED_SCALE)
        .setRotation(a);
      this._spin.add(sp);
    }
    const rimD = (l.rc * 2) / 0.9;
    const rim = scene.add.image(0, 0, pictureOr(scene, 'rim', () => bakeGlow(scene, l.rc))).setDisplaySize(rimD, rimD);
    if (_look.goldRim) rim.setTint(GOLD_RIM);
    this._spin.add(rim);
    const pegR = l.rc * 0.045;
    for (let i = 0; i < this._n; i++) {
      const a = i * seg + seg / 2;
      const peg = scene.add.image(Math.sin(a) * l.rc, -Math.cos(a) * l.rc, pictureOr(scene, 'peg', () => bakeGlow(scene, pegR)));
      peg.setDisplaySize(pegR * 2.6, pegR * 2.6);
      this._spin.add(peg);
    }
    const hubD = l.hubR * 2.4;
    this._spin.add(scene.add.image(0, 0, pictureOr(scene, 'hub', () => bakeGlow(scene, l.hubR))).setDisplaySize(hubD, hubD));
    this.root.add(this._spin);
    this._glow = scene.add.image(0, 0, pictureOr(scene, 'glow', () => bakeGlow(scene, l.cardW))).setAlpha(0);
    this._layer = scene.add.container(0, 0);
    this._burst = scene.add.image(0, 0, pictureOr(scene, 'burst', () => bakeGlow(scene, l.cardW))).setAlpha(0);
    this.root.add([this._glow, this._layer, this._burst]);
    for (const seg of _choice.ring) {
      const c = this._parts.card(seg.id, seg.gold);
      this._layer.add(c.cont);
      this._cards.push(c);
    }
    this.pointer = scene.add.image(l.cx, l.busY, pictureOr(scene, 'pointer', () => bakePointer(scene, l.busSize)));
    if (painted(scene, 'pointer')) this.pointer.setDisplaySize(l.busSize, l.busSize).setRotation(Math.PI);
    else this.pointer.setScale(BAKED_SCALE);
    if (_look.earned) this.pointer.setOrigin(0.5, 0.88).setY(l.busY - l.busSize * 0.38); // hung from its top, so it swings on a peg
    this.root.add(this.pointer);
    this._parts.names(_choice.ring.map((c) => c.id));
    this.update(0, 0, 'idle', 0);
  }

  /** Makes a few of the names not yet made (so the spin never stalls on text). */
  warm(max = 3): void {
    this._parts.warm(max);
  }

  /**
   * One frame. `angle` is the wheel's turn, `spinK` how far through the spin (0 before, 1 after),
   * `phase` the beat's phase, `landK` how far through the landing, `speed` the cards passing a second.
   */
  update(angle: number, spinK: number, phase: DeckPhase, landK: number, nowMs = 0, speed = 0): void {
    const l = this.layout;
    const n = this._n;
    const landed = phase === 'land' || phase === 'fly';
    const earned = this._look.earned;
    this._spin.setRotation(angle);
    const near = nearest(n, angle);
    const flying = phase === 'fly';
    this._cards.forEach((c, i) => {
      const p = cardPos(i, n, angle, l);
      const rel = relAngle(i, n, angle);
      const hidden = isHidden(p.x, p.y, l, this._screen);
      const next = nextShown({
        card: i,
        ringId: this._choice.ring[i]?.id ?? c.shown,
        shown: c.shown,
        swaps: c.swaps,
        // The earned wheel changes a card once as it goes out of sight, not on every frame there.
        hidden: hidden && (!earned || !c.out || spinK >= SETTLE_AT),
        spinK: phase === 'spin' ? spinK : landed ? 1 : 0,
        pool: ALL_WORLDS,
      });
      c.out = hidden;
      if (next.id !== c.shown) this._parts.show(c, next.id);
      c.swaps = next.swaps;
      let s = cardScale(rel, n);
      if (landed && i === this._winner) s = cardScale(0, n) * landPop(phase === 'land' ? landK : 1);
      c.cont.setPosition(p.x, p.y).setScale(s).setVisible(!hidden);
      const lit = i === near || (landed && i === this._winner);
      this._parts.light(c, lit, earned ? EARNED_TINT : REST_TINT, earned);
      c.cont.setDepth(lit ? 5 : 1 + (1 - Math.min(1, Math.abs(rel))));
      c.cont.setAlpha(flying ? Math.max(0, 1 - landK) : 1);
    });
    this._layer.sort('depth');
    // The pointer's name: the card under it, popping as it changes.
    const shown = this._cards[near]?.shown ?? '';
    if (near !== this._near || shown !== this._shownBanner) {
      this._near = near;
      this._shownBanner = shown;
      this._pop = 1;
    }
    this._pop = Math.max(0, this._pop - 0.07);
    const label = landed ? (this._choice.ring[this._winner]?.id ?? shown) : shown;
    const swell = 1 + 0.18 * this._pop + (landed ? 0.25 * landPop(phase === 'land' ? landK : 1) - 0.25 : 0);
    // Names that fly past cannot be read: the earned wheel keeps the place empty until they can.
    const blur = earned && !landed && speed > SPIN.readablePerS;
    this._parts.title(blur ? null : label, swell, flying ? Math.max(0, 1 - landK) : 1);
    // The bus flicks as a peg goes by.
    if (earned) this.pointer.setRotation((painted(this._scene, 'pointer') ? Math.PI : 0) - 0.42 * pointerBend(angle, n));
    else if (phase === 'spin') this.pointer.setRotation((painted(this._scene, 'pointer') ? Math.PI : 0) + pointerFlick(angle, n) * -0.3);
    // Pegs tick (the band's scale).
    const pegs = pegsPassed(angle, n);
    if (phase === 'spin' && pegs > this._pegs && nowMs - this._lastTickAt >= 0) {
      this._tick(pegs);
      this._lastTickAt = nowMs;
    }
    this._pegs = Math.max(this._pegs, pegs);
    // The glow and burst behind the winner.
    const wp = cardPos(this._winner, n, angle, l);
    const g = landed ? Math.min(1, landK + 0.25) * (flying ? Math.max(0, 1 - landK) : 1) : 0;
    this._glow.setPosition(wp.x, wp.y - l.plateH / 2).setDisplaySize(l.cardW * 2.1, l.cardW * 2.1).setAlpha(0.9 * g);
    const burst = phase === 'land' ? 1 - landK : 0;
    this._burst
      .setPosition(wp.x, wp.y - l.plateH / 2)
      .setDisplaySize(l.cardW * (1.5 + 0.9 * landK) * (this._choice.gold ? 1.3 : 1), l.cardW * (1.5 + 0.9 * landK) * (this._choice.gold ? 1.3 : 1))
      .setRotation(landK * 0.6)
      .setAlpha(burst);
  }

  handOver(): void {
    this._cards[this._winner]?.cont.setVisible(false);
    this._parts.title(null, 1, 1);
    this._glow.setAlpha(0);
    this._burst.setAlpha(0);
  }

  destroy(): void {
    this.root.destroy();
  }
}
