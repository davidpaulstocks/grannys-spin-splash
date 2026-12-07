/**
 * A taste of the next blaster (2026-12-07). The owner, watching his seven-year-old: "he got super
 * excited about the guns... there was something about the anticipation and the big reveal...
 * he could kind of look forward... You kind of get a preview. We don't want to interrupt the
 * game, but we need to find ways of getting people excited about the blaster that lies ahead."
 *
 * So the preview happens inside play. Part-way through a gig a bubble carrying the next blaster
 * up the ladder drifts across the wall. Touch it with the aim and Granny holds that blaster for
 * a few seconds: its own picture in her hands, its own shots. A copy of the bubble shrinks over
 * her head while it lasts, then flies up to the goal plate that counts toward it, and her own
 * blaster is back. Nothing stops, nothing is added to the save, and the coins a gig pays do not
 * change (the pay clock keeps the blaster she owns).
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../audio/AudioOrchestra';
import { SPRITE_KEYS } from '../../assets/keys';
import { fetchGunArt } from '../../entities/gun/gunArtLoader';
import type { GunDef } from '../../entities/gun/gun.types';
import { blasterTaste } from '../../systems/funnel';
import { spawnFloatingText } from '../../ui/FloatingText';
import { addRewardPicture } from '../../ui/RewardParts';
import { addBaked, BAKED_SCALE, bakeGraphics } from '../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import {
  TASTE_HOLD_MS,
  TASTE_MIN_LEFT_MS,
  tasteCaught,
  tastePoint,
  tasteShouldLaunch,
  type TasteArea,
} from './blasterTasteRules';

const BUBBLE = { radius: 64, outline: 5, rim: 8, glassAlpha: 0.92 } as const;
const PICTURE = { width: 100, height: 68 } as const;
const BUBBLE_KEY = 'blaster_taste_bubble';
const DEPTH = 260;
const PULSE = { scale: 1.1, ms: 420 } as const;
const POP = { scale: 1.9, ms: 220 } as const;
/** The copy over Granny's head: how far above her, and how small it gets as the taste runs out. */
const BADGE = { above: 150, from: 0.8, to: 0.35 } as const;
const FLY_HOME_MS = 480;
const SHAKE = { ms: 160, amount: 0.006 } as const;
const NAME_RISE = 76;

export interface BlasterTasteDeps {
  readonly scene: Phaser.Scene;
  /** The next blaster up the ladder; null when every blaster is owned. */
  readonly next: GunDef | null;
  /** The blaster Granny owns and came on with. */
  readonly held: GunDef;
  readonly gigMs: number;
  readonly area: TasteArea;
  /** Where the player's hand is, in the scene's own coordinates. */
  readonly hand: () => { x: number; y: number };
  readonly granny: () => { x: number; y: number };
  /** Where the blaster's goal plate is, for the flight home. */
  readonly plate: () => { x: number; y: number };
  /** Puts this blaster in Granny's hands. */
  readonly hold: (gun: GunDef) => void;
}

type Stage = 'waiting' | 'drifting' | 'held' | 'done';

export class BlasterTaste {
  private _stage: Stage;
  private _bubble: Phaser.GameObjects.Container | null = null;
  private _launchedAt = 0;
  private _heldUntil = 0;

  constructor(private readonly _d: BlasterTasteDeps) {
    this._stage = _d.next ? 'waiting' : 'done';
    if (!_d.next) return;
    fetchGunArt(_d.scene, [_d.next.id]);
    bakeGraphics(_d.scene, BUBBLE_KEY, BUBBLE.radius + BUBBLE.outline + 1, (g) => {
      g.fillStyle(COLOUR.ink, 1);
      g.fillCircle(0, 0, BUBBLE.radius + BUBBLE.outline);
      g.fillStyle(COLOUR.grannyPink, 1);
      g.fillCircle(0, 0, BUBBLE.radius);
      g.fillStyle(COLOUR.cloud, BUBBLE.glassAlpha);
      g.fillCircle(0, 0, BUBBLE.radius - BUBBLE.rim);
    });
  }

  /** True while Granny holds the blaster she is tasting. */
  get holding(): boolean {
    return this._stage === 'held';
  }

  /** One frame. `elapsedMs` and `leftMs` are the gig's clock. */
  update(time: number, elapsedMs: number, leftMs: number): void {
    const next = this._d.next;
    if (!next || this._stage === 'done') return;
    if (this._stage === 'waiting') {
      if (leftMs < TASTE_MIN_LEFT_MS) this._stage = 'done';
      if (!tasteShouldLaunch(elapsedMs, this._d.gigMs, leftMs)) return;
      if (!this._artReady(next)) return;
      this._launch(time, next);
      return;
    }
    if (this._stage === 'drifting' && this._bubble) {
      const at = tastePoint(this._d.area, time - this._launchedAt);
      if (!at) {
        this._bubble.destroy();
        this._bubble = null;
        this._stage = 'done';
        blasterTaste(false);
        return;
      }
      this._bubble.setPosition(at.x, at.y);
      if (tasteCaught(at, this._d.hand())) this._catch(time, next, at);
      return;
    }
    if (this._stage === 'held' && time >= this._heldUntil) this.giveBack();
  }

  /** Ends the taste without touching what she holds: she has just been handed a blaster for keeps. */
  stop(): void {
    this._bubble?.destroy();
    this._bubble = null;
    this._stage = 'done';
  }

  /** Her own blaster is back in her hands: at the end of the taste, and at the whistle if it is still running. */
  giveBack(): void {
    if (this._stage !== 'held') {
      this._bubble?.destroy();
      this._bubble = null;
      if (this._stage === 'drifting') this._stage = 'done';
      return;
    }
    this._stage = 'done';
    this._d.hold(this._d.held);
    const badge = this._bubble;
    this._bubble = null;
    if (!badge) return;
    const scene = this._d.scene;
    scene.tweens.killTweensOf(badge);
    const home = this._d.plate();
    scene.tweens.add({
      targets: badge,
      x: home.x,
      y: home.y,
      scale: BADGE.to,
      duration: FLY_HOME_MS,
      ease: 'Quad.easeIn',
      onComplete: () => badge.destroy(),
    });
  }

  private _artReady(gun: GunDef): boolean {
    const scene = this._d.scene;
    return (
      scene.textures.exists(SPRITE_KEYS.gun(gun.id)) &&
      scene.cache.json.exists(SPRITE_KEYS.gunAnchorKey(gun.id))
    );
  }

  private _makeBubble(gun: GunDef, x: number, y: number): Phaser.GameObjects.Container {
    const scene = this._d.scene;
    const bubble = scene.add.container(x, y).setDepth(DEPTH);
    bubble.add(addBaked(scene, BUBBLE_KEY).setScale(BAKED_SCALE));
    const picture = addRewardPicture(scene, 0, 0, PICTURE.width, PICTURE.height, {
      kind: 'gun',
      id: gun.id,
    });
    if (picture) bubble.add(picture);
    return bubble;
  }

  private _launch(time: number, gun: GunDef): void {
    const at = tastePoint(this._d.area, 0);
    if (!at) return;
    this._stage = 'drifting';
    this._launchedAt = time;
    this._bubble = this._makeBubble(gun, at.x, at.y);
    this._d.scene.tweens.add({
      targets: this._bubble,
      scale: PULSE.scale,
      duration: PULSE.ms,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private _catch(time: number, gun: GunDef, at: { x: number; y: number }): void {
    const scene = this._d.scene;
    const popped = this._bubble;
    if (popped) {
      scene.tweens.killTweensOf(popped);
      scene.tweens.add({
        targets: popped,
        scale: POP.scale,
        alpha: 0,
        duration: POP.ms,
        ease: 'Quad.easeOut',
        onComplete: () => popped.destroy(),
      });
    }
    spawnFloatingText(scene, at.x, at.y - NAME_RISE, gun.name, COLOUR_HEX.sunnyGold);
    audioOrchestra.accent('powerup');
    scene.cameras.main.shake(SHAKE.ms, SHAKE.amount);
    this._stage = 'held';
    this._heldUntil = time + TASTE_HOLD_MS;
    blasterTaste(true);
    this._d.hold(gun);
    const granny = this._d.granny();
    const badge = this._makeBubble(gun, granny.x, granny.y - BADGE.above).setScale(BADGE.from);
    this._bubble = badge;
    scene.tweens.add({ targets: badge, scale: BADGE.to, duration: TASTE_HOLD_MS, ease: 'Linear' });
  }
}
