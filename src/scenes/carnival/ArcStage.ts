/** The story on the stage, wordless: a dancing creature, the boss swoops, the cage drops with three padlocks; locks break and colour returns; the cage bursts. */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { view } from '../../utils/view';
import { CAGE_PICTURES } from '../show/cageArt';
import {
  ARC,
  CAGE_ASPECT,
  CAGE_DROP_FROM_PX,
  CAGE_HEIGHT_SHARE,
  CREATURE_SHARE,
  DRAIN_ALPHA,
  DRAIN_TINT,
  PADLOCK_ASPECT,
  PADLOCK_HEIGHT_SHARE,
  PADLOCK_X_SHARES,
  PADLOCK_Y_SHARE,
} from './arc.data';
import { dropK, drainK, swoopK } from './arcRules';
import type { Bounds } from './behaviours';
import { ART } from './carnivalArt';
import { leaderKey } from './carnivalLoad';
import { targetDef } from './targets.data';

const D = { dim: 1, back: 2, creature: 3, front: 4, lock: 5, warden: 6 } as const;

export class ArcStage {
  private readonly _dim: Phaser.GameObjects.Image;
  private readonly _back: Phaser.GameObjects.Image | null;
  private readonly _front: Phaser.GameObjects.Image | null;
  private readonly _creature: Phaser.GameObjects.Image | null;
  private readonly _locks: (Phaser.GameObjects.Image | null)[] = [];
  private readonly _warden: Phaser.GameObjects.Image | null;
  private readonly _cx: number;
  private readonly _cy: number;
  private readonly _h: number;
  private _broken = 0;
  private _free = false;
  private _age = 0;
  private _celebrate = 0;
  private _wardenOn = true;
  private _holdCreature = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    placeId: string,
    bounds: Bounds,
    bossDef = 'boss_bloomers',
  ) {
    const has = (k: string): boolean => _scene.textures.exists(k);
    this._h = Math.min(420, (bounds.bottom - bounds.top) * CAGE_HEIGHT_SHARE);
    this._cx = view.centreX;
    this._cy = bounds.top + (bounds.bottom - bounds.top) * 0.5;
    this._dim = _scene.add
      .image(view.centreX, view.centreY, ART.dim)
      .setDepth(D.dim)
      .setTint(DRAIN_TINT)
      .setAlpha(0);
    this._dim.setDisplaySize(view.width * 1.2, view.height * 1.2);
    const cageOk = CAGE_PICTURES.every((p) => has(p.key));
    const back = CAGE_PICTURES[0];
    const front = CAGE_PICTURES[1];
    const lock = CAGE_PICTURES[2];
    const cw = this._h * CAGE_ASPECT;
    this._back = cageOk && back ? _scene.add.image(0, 0, back.key).setDepth(D.back) : null;
    this._front = cageOk && front ? _scene.add.image(0, 0, front.key).setDepth(D.front) : null;
    for (const img of [this._back, this._front]) img?.setDisplaySize(cw, this._h).setVisible(false);
    const ck = leaderKey(placeId);
    this._creature = has(ck) ? _scene.add.image(0, 0, ck).setDepth(D.creature) : null;
    if (this._creature) {
      const s = (this._h * CREATURE_SHARE) / this._creature.height;
      this._creature.setScale(s).setOrigin(0.5, 1);
    }
    PADLOCK_X_SHARES.forEach(() => {
      const l =
        cageOk && lock ? _scene.add.image(0, 0, lock.key).setDepth(D.lock).setVisible(false) : null;
      l?.setDisplaySize(
        this._h * PADLOCK_HEIGHT_SHARE * PADLOCK_ASPECT,
        this._h * PADLOCK_HEIGHT_SHARE,
      );
      this._locks.push(l);
    });
    const art = targetDef(bossDef).art;
    const wk = art.type === 'visitor' ? SPRITE_KEYS.visitor(art.id) : '';
    this._warden =
      wk && has(wk) ? _scene.add.image(0, -400, wk).setDepth(D.warden).setVisible(false) : null;
    if (this._warden) this._warden.setScale((this._h * 0.7) / this._warden.height);
  }

  /** Padlocks broken so far. */
  get broken(): number {
    return this._broken;
  }

  /** Breaks padlocks until `n` are gone, with a fall and a burst each. */
  setBroken(n: number, burst: (x: number, y: number) => void): void {
    while (this._broken < Math.min(3, n)) {
      const l = this._locks[this._broken];
      this._broken++;
      if (!l) continue;
      burst(l.x, l.y);
      this._scene.tweens.add({
        targets: l,
        y: l.y + 120,
        alpha: 0,
        angle: 40,
        duration: 520,
        onComplete: () => l.setVisible(false),
      });
    }
  }

  /** The cage's box and layer keys, for the rig's shatter (null with no painted cage). */
  cageBox(): { x: number; footY: number; w: number; h: number; keys: string[] } | null {
    if (!this._back || !this._front) return null;
    return {
      x: this._back.x,
      footY: this._back.y + this._h / 2,
      w: this._h * CAGE_ASPECT,
      h: this._h,
      keys: [this._back.texture.key, this._front.texture.key],
    };
  }

  /** Hides the cage layers and locks at once (the rig replaces them with flying pieces). */
  hideCage(): void {
    for (const o of [this._back, this._front, ...this._locks]) o?.setVisible(false).setAlpha(0);
    this._broken = 3;
  }

  /** The grey over the place, for the rig to tween. */
  get dim(): Phaser.GameObjects.Image {
    return this._dim;
  }

  /** The creature, for the rig's light. */
  get creaturePoint(): { x: number; y: number } {
    return { x: this._cx, y: this._cy };
  }

  /** Keeps the creature off the stage until the cage is down (the cold open carries it away first). */
  holdCreature(hold: boolean): void {
    this._holdCreature = hold;
  }

  /** The warden leaves the stage (the real boss takes over). */
  dismissWarden(): void {
    this._wardenOn = false;
    this._warden?.setVisible(false);
  }

  /** The boss is beaten: the cage bursts and the creature celebrates. */
  free(burst: (x: number, y: number) => void): void {
    if (this._free) return;
    this._free = true;
    this._celebrate = ARC_CELEBRATE;
    burst(this._cx, this._cy);
    for (const img of [this._back, this._front]) {
      if (!img) continue;
      this._scene.tweens.add({
        targets: img,
        alpha: 0,
        scale: img.scale * 1.4,
        duration: 600,
        onComplete: () => img.setVisible(false),
      });
    }
    for (const l of this._locks) l?.setVisible(false);
    this._dim.setAlpha(0);
  }

  /** How drained the place still is (0 once freed). */
  update(dt: number, ms: number, locks: number): void {
    this._age += dt;
    const cageK = this._free ? 1 : dropK(ms);
    const cageY = this._cy - (1 - cageK) * CAGE_DROP_FROM_PX * (this._free ? 0 : 1);
    const caged = !this._free && cageK > 0;
    for (const img of [this._back, this._front])
      img?.setVisible(caged).setPosition(this._cx, cageY);
    const floorY = cageY + this._h * 0.4;
    const dance = this._free
      ? Math.abs(Math.sin(this._age * 8)) * 40
      : Math.abs(Math.sin(this._age * (caged ? 3 : 6))) * (caged ? 6 : 26);
    const sway = Math.sin(this._age * (caged ? 2 : 5)) * (caged ? 0.03 : 0.14);
    this._creature
      ?.setPosition(this._cx, floorY - dance)
      .setRotation(sway)
      .setVisible(!this._holdCreature || caged);
    this._locks.forEach((l, i) => {
      if (!l || i < this._broken) return;
      l.setVisible(caged);
      l.setPosition(
        this._cx + ((PADLOCK_X_SHARES[i] ?? 0.5) - 0.5) * this._h * CAGE_ASPECT,
        cageY - this._h / 2 + this._h * PADLOCK_Y_SHARE,
      );
    });
    if (!this._free) {
      const drain = drainK(ms) * (1 - locks * 0.3);
      this._dim.setAlpha(DRAIN_ALPHA * Math.max(0, drain));
    }
    if (this._warden && this._wardenOn && !this._free) {
      const k = swoopK(ms);
      const hoverY = cageY - this._h * 0.62;
      const y = -300 + (hoverY + 300) * (1 - (1 - k) * (1 - k));
      this._warden
        .setVisible(k > 0)
        .setPosition(
          this._cx + Math.sin(this._age * 1.6) * 90 * k + (1 - k) * -400,
          y + Math.sin(this._age * 3) * 10,
        )
        .setRotation(Math.sin(this._age * 1.6) * 0.08)
        .setScale(((this._h * 0.7) / this._warden.height) * (1 + 0.03 * Math.sin(this._age * 5)));
    }
    if (this._celebrate > 0) this._celebrate -= dt * 1000;
  }

  destroy(): void {
    for (const o of [
      this._dim,
      this._back,
      this._front,
      this._creature,
      this._warden,
      ...this._locks,
    ])
      o?.destroy();
  }
}

const ARC_CELEBRATE = ARC.dropMs * 10;
