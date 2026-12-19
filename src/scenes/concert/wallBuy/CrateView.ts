/** What the blaster crate looks like on the wall: a bobbing gold crate with the blaster's picture, a price pill, a charge ring and a mint lock ring; dimmed in the pause after a purchase. */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { LOW_POWER } from '../../../config';
import { COLOUR } from '../../../utils/colour';
import { formatCount } from '../../../utils/formatCount';
import { uiKey } from '../uiArt';
import { arc, crateBody, lockRing, rim, sparkle } from './crateArt';
import { glow } from './wallBuyArt';
import { CratePill } from './CratePill';
import { chargeStep } from './ghostCharge';
import {
  CRATE_BOB_MS,
  CRATE_BOB_PX,
  CRATE_BODY_SHARE,
  CRATE_DEPTH,
  CRATE_GLOW_SPAN,
  CRATE_GUN_LIFT,
  CRATE_GUN_SHARE,
  CRATE_GUN_TILT_DEG,
  CRATE_PAUSED_ALPHA,
  CRATE_PILL_OVERLAP,
  CRATE_RING_STEPS,
  CRATE_SHORT_ALPHA,
  CRATE_SHORT_GAP_MS,
  CRATE_SPARKLES,
  CRATE_SPARKLE_MS,
  CRATE_SPARKLE_REACH,
  CRATE_SPLASH_GAP_MS,
  CRATE_WOBBLE_DEG,
  CRATE_WOBBLE_MS,
} from './crate.data';
import type { CrateSpot } from './crateRules';
import { spawnSplash } from '../../../entities/waterParticle/splashVFX';

/** What the crate shows. */
export interface CrateLook {
  readonly gunId: string | null;
  readonly price: number;
  /** The share of the price the bank holds. */
  readonly held: number;
  /** In the pause after a purchase: how far through it (0 to 1). */
  readonly pauseShare: number;
  readonly paused: boolean;
  /** The blaster can be bought now: glow, sparkles and a mint lock. */
  readonly ready: boolean;
}

export class CrateView {
  private _root: Phaser.GameObjects.Container | null = null;
  /** The rings stand over the crate at full strength (the crate itself is dimmed in the pause). */
  private _rings: Phaser.GameObjects.Container | null = null;
  private _bob: Phaser.GameObjects.Container | null = null;
  private _spot: { x: number; y: number; radius: number; room?: number } | null = null;
  private _picture: Phaser.GameObjects.Image | null = null;
  private _pictureKey = '';
  private _pill: CratePill | null = null;
  private _priceText = '';
  private _glow: Phaser.GameObjects.Image | null = null;
  private _rim: Phaser.GameObjects.Image | null = null;
  private _lock: Phaser.GameObjects.Image | null = null;
  private _arc: Phaser.GameObjects.Image | null = null;
  private _arcKey = '';
  private _sparkles: Phaser.GameObjects.Image[] = [];
  private _shortAt = 0;
  private _splashAt = 0;
  private _look: CrateLook | null = null;

  constructor(private readonly _scene: Phaser.Scene) {}

  /** The crate's container (null before it is placed). */
  get container(): Phaser.GameObjects.Container | null {
    return this._root;
  }

  /** The crate's centre and ring (null before it is placed). */
  get spot(): CrateSpot | null {
    return this._spot;
  }

  /** Moves the crate and its rings to (x, y); the spot the water and the aim read is the same object, so it follows. */
  moveTo(x: number, y: number): void {
    if (!this._spot) return;
    Object.assign(this._spot, { x, y });
    this._root?.setPosition(x, y);
    this._rings?.setPosition(x, y);
  }

  /** Stands the crate in its spot (rebuilt: every piece is sized to the ring). */
  place(spot: CrateSpot): void {
    this._clear();
    this._spot = { ...spot };
    const scene = this._scene;
    const r = spot.radius;
    const root = scene.add.container(spot.x, spot.y).setDepth(CRATE_DEPTH).setVisible(false);
    const bob = scene.add.container(0, 0);
    this._glow = glow(scene, r * CRATE_GLOW_SPAN).setAlpha(0.9);
    this._rim = rim(scene, r);
    const key = uiKey(scene, 'chest_prize');
    const body: Phaser.GameObjects.Image = key
      ? scene.add.image(0, r * 0.1, key)
      : crateBody(scene, r * CRATE_BODY_SHARE * 2);
    if (key) body.setScale((r * CRATE_BODY_SHARE * 2) / body.width);
    this._lock = lockRing(scene, r + 12).setVisible(false);
    bob.add([this._glow, this._rim, body]);
    root.add([bob]);
    const rings = scene.add
      .container(spot.x, spot.y)
      .setDepth(CRATE_DEPTH + 1)
      .setVisible(false);
    rings.add(this._lock);
    this._rings = rings;
    this._root = root;
    this._bob = bob;
    this._sparkles = this._addSparkles(root, r);
    this._bobTween(bob);
    this._pictureKey = '';
    this._priceText = '';
    this._arcKey = '';
    if (this._look) this.show(this._look);
  }

  /** One refresh of what the crate says (a few times a second). */
  show(look: CrateLook): void {
    this._look = look;
    const root = this._root;
    const spot = this._spot;
    if (!root || !spot) return;
    this._setPicture(look.gunId, spot.radius);
    this._setPill(look.price, spot.radius);
    this._pill?.setHeld(look.held);
    root.setAlpha(look.paused ? CRATE_PAUSED_ALPHA : look.ready ? 1 : CRATE_SHORT_ALPHA);
    this._glow?.setVisible(look.ready && !look.paused);
    this._rim?.setVisible(!look.paused);
    for (const s of this._sparkles) s.setVisible(look.ready && !look.paused);
    this._pill?.setVisible(!look.paused);
    if (look.paused) this._setArc(look.pauseShare, true);
    root.setVisible(true);
    this._rings?.setVisible(true);
  }

  /** The crate is not on the wall now (no blaster on offer yet). */
  hide(): void {
    this._root?.setVisible(false);
    this._rings?.setVisible(false);
  }

  /** One frame: the charge ring and the lock ring. */
  update(share: number, locked: boolean): void {
    if (!this._root?.visible || this._look?.paused) {
      this._lock?.setVisible(false);
      return;
    }
    this._setArc(share, false);
    this._lock?.setVisible(locked);
  }

  /** Water landed at (x, y): a few droplets. */
  splash(x: number, y: number): void {
    const now = this._scene.time.now;
    if (now - this._splashAt < CRATE_SPLASH_GAP_MS) return;
    this._splashAt = now;
    spawnSplash(this._scene, x, y, COLOUR.sunnyGold, CRATE_DEPTH + 1);
  }

  /** Touched short of coins: the crate wobbles and its price flashes red. */
  wobble(): void {
    const now = this._scene.time.now;
    if (now - this._shortAt < CRATE_SHORT_GAP_MS || !this._bob) return;
    this._shortAt = now;
    const bob = this._bob;
    this._scene.tweens.add({
      targets: bob,
      angle: { from: -CRATE_WOBBLE_DEG, to: CRATE_WOBBLE_DEG },
      duration: CRATE_WOBBLE_MS,
      yoyo: true,
      repeat: 2,
      onComplete: () => bob.setAngle(0),
    });
    this._pill?.flashShort();
  }

  /** The blaster picture's texture key, when loaded (the burst flies it to Granny's hands). */
  get pictureKey(): string | null {
    return this._pictureKey && this._scene.textures.exists(this._pictureKey)
      ? this._pictureKey
      : null;
  }

  /** Takes it all away. */
  destroy(): void {
    this._clear();
    this._look = null;
  }

  private _bobTween(bob: Phaser.GameObjects.Container): void {
    this._scene.tweens.add({
      targets: bob,
      y: -CRATE_BOB_PX,
      duration: CRATE_BOB_MS,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    const glow = this._glow;
    if (!glow) return;
    const to = { targets: glow, scale: glow.scale * 1.12, duration: CRATE_BOB_MS * 0.8 };
    this._scene.tweens.add({ ...to, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  private _addSparkles(root: Phaser.GameObjects.Container, r: number): Phaser.GameObjects.Image[] {
    const list: Phaser.GameObjects.Image[] = [];
    if (LOW_POWER) return list;
    for (let i = 0; i < CRATE_SPARKLES; i++) {
      const a = (Math.PI * 2 * i) / CRATE_SPARKLES + 0.4;
      const reach = r * CRATE_SPARKLE_REACH * (i % 2 === 0 ? 1 : 0.85);
      const s = sparkle(this._scene, 9 + (i % 3) * 3, i % 2 === 0 ? COLOUR.sunnyGold : 0xffffff);
      s.setPosition(Math.cos(a) * reach, Math.sin(a) * reach * 0.85)
        .setAlpha(0)
        .setScale(0.3);
      root.add(s);
      this._scene.tweens.add({
        targets: s,
        alpha: 1,
        scale: s.scale * 3.4,
        duration: CRATE_SPARKLE_MS / 2,
        yoyo: true,
        repeat: -1,
        delay: (CRATE_SPARKLE_MS / CRATE_SPARKLES) * i,
        repeatDelay: CRATE_SPARKLE_MS / 3,
      });
      list.push(s);
    }
    return list;
  }

  private _setPicture(gunId: string | null, r: number): void {
    const key = gunId ? SPRITE_KEYS.gun(gunId) : '';
    const usable = key && this._scene.textures.exists(key) ? key : '';
    if (usable === this._pictureKey && (this._picture || !usable)) return;
    this._pictureKey = usable;
    this._picture?.destroy();
    this._picture = null;
    if (!usable || !this._bob) return;
    const image = this._scene.add.image(0, -r * CRATE_GUN_LIFT, usable);
    const box = r * CRATE_GUN_SHARE;
    image.setScale(Math.min(box / image.width, box / image.height)).setAngle(CRATE_GUN_TILT_DEG);
    this._bob.add(image);
    this._picture = image;
  }

  private _setPill(price: number, r: number): void {
    const text = formatCount(price, 7);
    if (text === this._priceText && this._pill) return;
    this._priceText = text;
    this._pill?.destroy();
    const pill = new CratePill(this._scene, text);
    pill.setPosition(0, r * (1 - CRATE_PILL_OVERLAP) + 8);
    this._bob?.add(pill);
    this._pill = pill;
  }

  private _setArc(share: number, pause: boolean): void {
    const spot = this._spot;
    if (!spot || !this._root) return;
    const step = chargeStep(share, CRATE_RING_STEPS);
    const key = `${pause ? 'p' : 'c'}${step}`;
    if (key === this._arcKey) return;
    this._arcKey = key;
    this._arc?.destroy();
    this._arc = null;
    if (step <= 0) return;
    const radius = Math.round(spot.radius + (pause ? 6 : 0));
    this._arc = arc(this._scene, radius, step, CRATE_RING_STEPS, COLOUR.sunnyGold);
    this._rings?.add(this._arc);
  }

  private _clear(): void {
    if (this._bob) this._scene.tweens.killTweensOf(this._bob);
    for (const s of this._sparkles) this._scene.tweens.killTweensOf(s);
    if (this._glow) this._scene.tweens.killTweensOf(this._glow);
    this._root?.destroy();
    this._rings?.destroy();
    this._root = null;
    this._rings = null;
    this._bob = null;
    this._picture = null;
    this._pill = null;
    this._glow = null;
    this._rim = null;
    this._lock = null;
    this._arc = null;
    this._sparkles = [];
    this._pictureKey = '';
    this._priceText = '';
    this._arcKey = '';
  }
}
