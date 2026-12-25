/**
 * The pick on screen: a dim wash over the slowed world, turning rays in each launcher's rarity colour,
 * the two cards (`PickCard`), sparkles, a draining bar toward the automatic pick and, on a session's
 * first pick, a pointing hand. One zone over the whole screen catches every press while the cards are up
 * (so no press throws or reaches the HUD), and hands it to `PickPresses`, which chooses only on a
 * deliberate tap on a card after the grace (`pickRules.ts`).
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH, view } from '../../../utils/view';
import { claim, unclaim } from '../controls/schemeTypes';
import { LAUNCHER_RAYS, bakeLauncherRays } from '../prize/prizeArt';
import { PICK } from './pick.data';
import { PickCard } from './PickCard';
import { cardAt, pickLayout, type PickLayout } from './pickLayout';
import { PickPresses, timeLeftShare, type Side } from './pickRules';
import { addSparkles, addTapHand, popNew, shatterCard } from './pickFx';

export class PickCards {
  readonly layout: PickLayout;
  readonly cards: readonly [PickCard, PickCard];
  private readonly _root: Phaser.GameObjects.Container;
  private readonly _wash: Phaser.GameObjects.Rectangle;
  private readonly _rays: Phaser.GameObjects.Image[] = [];
  private readonly _bar: Phaser.GameObjects.Rectangle;
  private readonly _barBack: Phaser.GameObjects.Rectangle;
  private readonly _hand: Phaser.GameObjects.Image | null;
  private readonly _presses = new PickPresses();
  private readonly _mine = new Set<number>();
  private _open = true;
  /** A deliberate tap chose this side (read by the run each frame). */
  chosen: Side | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    ids: readonly [string, string],
    heldPower: number,
    withHand: boolean,
    private readonly _elapsed: () => number,
  ) {
    const s = _scene;
    this.layout = pickLayout(view);
    this._root = s.add.container(0, 0).setDepth(PICK.depth);
    this._wash = s.add
      .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.ink, PICK.washAlpha)
      .setOrigin(0, 0)
      .setAlpha(0);
    this._root.add(this._wash);
    bakeLauncherRays(s);
    const [l, r] = this.layout.cards;
    this.cards = [
      new PickCard(s, ids[0], l, 0, heldPower),
      new PickCard(s, ids[1], r, 1, heldPower),
    ];
    for (const c of this.cards) {
      const ray = s.add.image(c.cx, c.cy, LAUNCHER_RAYS).setTint(c.shine).setAlpha(0);
      ray.setScale((BAKED_SCALE * Math.max(l.w, l.h) * 1.7) / 440);
      this._rays.push(ray);
      this._root.add(ray);
    }
    addSparkles(s, this._root, this.cards);
    this._root.add(this.cards.map((c) => c.root));
    const t = this.layout.timer;
    this._barBack = s.add
      .rectangle(t.x - 3, t.y - 3, t.w + 6, t.h + 6, COLOUR.ink, 0.75)
      .setOrigin(0, 0);
    this._bar = s.add.rectangle(t.x, t.y, t.w, t.h, COLOUR.sunnyGold, 1).setOrigin(0, 0);
    this._barBack.setAlpha(0);
    this._bar.setAlpha(0);
    this._root.add([this._barBack, this._bar]);
    this._hand = withHand ? addTapHand(s, this._root, this.cards) : null;
    s.tweens.add({ targets: this._wash, alpha: 1, duration: PICK.washMs });
    s.tweens.add({
      targets: [...this._rays, this._bar, this._barBack],
      alpha: 1,
      duration: PICK.washMs,
      delay: 120,
    });
    this._zone();
  }

  /** The zone over everything: every press is claimed; only a deliberate tap on a card chooses. */
  private _zone(): void {
    const z = this._scene.add
      .zone(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT)
      .setOrigin(0, 0);
    z.setInteractive();
    this._root.add(z);
    const hit = (p: Phaser.Input.Pointer): 0 | 1 | null =>
      cardAt(this.layout.cards, p.worldX, p.worldY);
    z.on('pointerdown', (p: Phaser.Input.Pointer) => {
      claim(p.id);
      this._mine.add(p.id);
      if (!this._open) return;
      const on = this._presses.down(p.id, this._elapsed(), hit(p));
      if (on !== null) this.cards[on].press(true);
    });
    const up = (p: Phaser.Input.Pointer): void => {
      if (this._mine.delete(p.id)) unclaim(p.id);
      if (!this._open) return;
      const side = this._presses.up(p.id, hit(p));
      for (const c of this.cards) c.press(false);
      const held = this._presses.held();
      if (held !== null) this.cards[held].press(true);
      if (side) this.chosen = side;
    };
    z.on('pointerup', up);
    z.on('pointerupoutside', up);
  }

  /** Each frame while open: the bob, the rays' turn and the draining bar. */
  update(tMs: number): void {
    for (const c of this.cards) c.idle(tMs);
    for (let i = 0; i < this._rays.length; i++)
      this._rays[i].setRotation((tMs / 1000) * (i ? -0.25 : 0.25));
    const share = timeLeftShare(tMs);
    this._bar.setScale(share, 1);
    if (share < 0.25) this._bar.setFillStyle(COLOUR.heatOrange, 1);
  }

  /**
   * The pick is made: the chosen card swells and flies to `hands`, the other breaks, the rest fades.
   * `onFly` runs as it leaves the stage, `onLand` as it reaches her hands (the purchase then).
   */
  settle(
    side: Side,
    hands: () => { x: number; y: number },
    onFly: () => void,
    onLand: () => void,
  ): void {
    this._open = false;
    const i = side === 'left' ? 0 : 1;
    const card = this.cards[i];
    shatterCard(this._scene, this._root, this.cards[1 - i]);
    this._root.bringToTop(card.root);
    this._hand?.setVisible(false);
    if (this._hand) this._scene.tweens.killTweensOf(this._hand);
    const fade = [this._wash, this._bar, this._barBack, ...this._rays];
    this._scene.tweens.add({
      targets: fade,
      alpha: 0,
      duration: PICK.swellMs + PICK.flyMs,
      delay: PICK.swellMs,
    });
    this._scene.tweens.add({ targets: this._rays[1 - i], scale: 0, duration: 200 });
    card.choose(hands, onFly, (at) => {
      popNew(this._scene, at, card.colour);
      onLand();
      this.destroy();
    });
  }

  destroy(): void {
    for (const id of this._mine) unclaim(id);
    this._mine.clear();
    this._open = false;
    for (const c of this.cards) c.destroy();
    this._root.destroy();
  }
}
