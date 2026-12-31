/**
 * The uplifted wheel: a very big wheel of which only the top arc shows on a phone, so each of its
 * world pictures is large, with the world's name on a plate beneath it. The card under the pointer
 * (the painted bus) swells and its name pops big at the top; as the wheel spins, other worlds pass
 * by out of sight so the player sees many different worlds go past, then the ring's own eight settle
 * and the winner lands enlarged with a burst. Every shape is baked; cards ride the rim upright so
 * their names always read.
 */

import Phaser from 'phaser';

import { WORLD_DEFS } from '../../../entities/world/world.data';
import { worldThumbKey } from '../../../entities/world/worldBackgrounds';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR_HEX } from '../../../utils/colour';
import { textStyle, TYPE_SCALE } from '../../../utils/typography';
import type { WheelNext } from '../../../types/save';
import { ALL_WORLDS } from './chooser';
import { WHEEL_PICTURES } from './wheel.data';
import { bakeGlow, bakePointer, painted, pictureOr } from './wheelArt';
import { bakeDisc, bakePlateKey, bakeSpoke, bakeWhite } from './upliftArt';
import {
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
  placeholderColour,
  type WheelLayout,
} from './upliftRules';
import { pegsPassed, pointerFlick } from './wheelFrame';

/** A world's name as the wheel shows it. */
export const worldLabel = (id: string): string => WORLD_DEFS.find((w) => w.id === id)?.name ?? id;

/** Painted frame borders (source px) for the nine-slice. */
const FRAME_EDGE = 84;
const GOLD_EDGE = 108;
const FRAME_SCALE = 0.36;

interface Card {
  readonly cont: Phaser.GameObjects.Container;
  readonly pic: Phaser.GameObjects.Image;
  readonly name: Phaser.GameObjects.Text;
  readonly gold: boolean;
  shown: string;
  swaps: number;
}

export class WheelDeck {
  readonly root: Phaser.GameObjects.Container;
  readonly layout: WheelLayout;
  private readonly _spin: Phaser.GameObjects.Container;
  private readonly _cards: Card[] = [];
  private readonly _layer: Phaser.GameObjects.Container;
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _burst: Phaser.GameObjects.Image;
  private readonly _bus: Phaser.GameObjects.Image;
  private readonly _banners = new Map<string, Phaser.GameObjects.Text>();
  private readonly _n: number;
  private readonly _winner: number;
  private readonly _white: string;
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
  ) {
    const scene = _scene;
    this._n = _choice.ring.length;
    this._winner = Math.max(0, _choice.ring.findIndex((s) => s.id === _choice.id));
    this._white = bakeWhite(scene);
    const l = (this.layout = wheelLayout(_screen, this._n));
    this.root = scene.add.container(0, 0);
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
    _choice.ring.forEach((s) => this._cards.push(this._makeCard(s.id, s.gold)));
    this._bus = scene.add.image(l.cx, l.busY, pictureOr(scene, 'pointer', () => bakePointer(scene, l.busSize)));
    if (painted(scene, 'pointer')) this._bus.setDisplaySize(l.busSize, l.busSize).setRotation(Math.PI);
    else this._bus.setScale(BAKED_SCALE);
    this._bus.setOrigin(0.5, 0.5);
    this.root.add(this._bus);
    for (const c of _choice.ring) this._banner(c.id);
    this.update(0, 0, 'idle', 0);
  }

  /** Picture `id` on card image `pic` (a plain tint when the small picture is not in yet). */
  private _setPic(pic: Phaser.GameObjects.Image, id: string): void {
    const l = this.layout;
    const key = worldThumbKey(this._scene, id);
    if (key) pic.setTexture(key).clearTint();
    else pic.setTexture(this._white).setTint(placeholderColour(id));
    pic.setDisplaySize(l.cardW, l.cardH);
  }

  private _makeCard(id: string, gold: boolean): Card {
    const scene = this._scene;
    const l = this.layout;
    const cont = scene.add.container(0, 0);
    const pic = scene.add.image(0, -l.plateH / 2, this._white);
    this._setPic(pic, id);
    pic.y = -l.plateH / 2;
    const fw = painted(scene, gold ? 'segGold' : 'segFrame');
    const edge = gold ? GOLD_EDGE : FRAME_EDGE;
    const f = gold ? FRAME_SCALE * 1.25 : FRAME_SCALE;
    const frame = fw
      ? scene.add.nineslice(
          0,
          -l.plateH / 2,
          gold ? WHEEL_PICTURES.segGold.key : WHEEL_PICTURES.segFrame.key,
          undefined,
          l.cardW / f + 2 * edge,
          l.cardH / f + 2 * edge,
          edge,
          edge,
          edge,
          edge,
        )
      : null;
    frame?.setScale(f);
    const plate = scene.add
      .image(0, l.cardH / 2 + 4, bakePlateKey(scene, l.cardW * 0.94, l.plateH, gold))
      .setScale(BAKED_SCALE);
    const name = scene.add
      .text(0, plate.y, worldLabel(id), this._style('displayM', COLOUR_HEX.ink, COLOUR_HEX.cloud, l.plateH * 0.6))
      .setOrigin(0.5);
    this._fit(name, l.cardW * 0.88);
    cont.add(frame ? [pic, frame, plate, name] : [pic, plate, name]);
    this._layer.add(cont);
    return { cont, pic, name, gold, shown: id, swaps: 0 };
  }

  private _style(
    tier: keyof typeof TYPE_SCALE,
    fill: string,
    stroke: string,
    size: number,
  ): Phaser.Types.GameObjects.Text.TextStyle {
    const s = textStyle(tier, fill, stroke);
    const k = size / parseFloat(TYPE_SCALE[tier].fontSize);
    return { ...s, fontSize: `${Math.round(size)}px`, strokeThickness: Math.max(2, (s.strokeThickness ?? 3) * k) };
  }

  private _fit(t: Phaser.GameObjects.Text, maxW: number): void {
    t.setScale(1);
    if (t.width > maxW) t.setScale(maxW / t.width);
  }

  /** The big name for world `id` (made once, at the top). */
  private _banner(id: string): Phaser.GameObjects.Text {
    let t = this._banners.get(id);
    if (t) return t;
    const l = this.layout;
    t = this._scene.add
      .text(l.cx, l.bannerY, worldLabel(id), this._style('displayXL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink, l.bannerSize))
      .setOrigin(0.5)
      .setVisible(false);
    this._fit(t, (this._screen.right - this._screen.left) * 0.92);
    t.setData('fit', t.scaleX);
    this.root.add(t);
    this._banners.set(id, t);
    return t;
  }

  /** Makes a few of the names not yet made (so the spin never stalls on text). */
  warm(max = 3): void {
    let made = 0;
    for (const id of ALL_WORLDS) {
      if (this._banners.has(id)) continue;
      this._banner(id);
      if (++made >= max) return;
    }
  }

  /**
   * One frame. `angle` is the wheel's turn, `spinK` how far through the spin (0 before, 1 after),
   * `phase` the beat's phase and `landK` how far through the landing.
   */
  update(angle: number, spinK: number, phase: 'idle' | 'spin' | 'land' | 'fly', landK: number, nowMs = 0): void {
    const l = this.layout;
    const n = this._n;
    const landed = phase === 'land' || phase === 'fly';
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
        hidden,
        spinK: phase === 'spin' ? spinK : landed ? 1 : 0,
        pool: ALL_WORLDS,
      });
      if (next.id !== c.shown) {
        c.shown = next.id;
        this._setPic(c.pic, next.id);
        c.name.setText(worldLabel(next.id));
        this._fit(c.name, l.cardW * 0.88);
      }
      c.swaps = next.swaps;
      let s = cardScale(rel, n);
      if (landed && i === this._winner) s = cardScale(0, n) * landPop(phase === 'land' ? landK : 1);
      c.cont.setPosition(p.x, p.y).setScale(s).setVisible(!hidden);
      const lit = i === near || (landed && i === this._winner);
      const has = !!worldThumbKey(this._scene, c.shown);
      c.pic.setTint(has ? (lit ? 0xffffff : 0xb9bccf) : placeholderColour(c.shown));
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
    for (const [id, t] of this._banners) t.setVisible(id === label);
    const b = this._banner(label);
    const bs = (b.getData('fit') as number) * (1 + 0.18 * this._pop + (landed ? 0.25 * landPop(phase === 'land' ? landK : 1) - 0.25 : 0));
    b.setScale(bs).setVisible(true).setAlpha(flying ? Math.max(0, 1 - landK) : 1);
    // The bus flicks as a peg goes by.
    if (phase === 'spin') this._bus.setRotation((painted(this._scene, 'pointer') ? Math.PI : 0) + pointerFlick(angle, n) * -0.3);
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

  setAlpha(a: number): void {
    this.root.setAlpha(a);
  }

  destroy(): void {
    this.root.destroy();
  }
}
