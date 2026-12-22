/** The story on the stage, wordless: a dancing creature, the boss swoops, the cage drops with three padlocks; locks break and colour returns; the cage bursts. */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { view } from '../../utils/view';
import { CAGE_PICTURES } from '../show/cageArt';
import {
  ARC_CELEBRATE_MS,
  FLASH_MS,
  FLASH_TINT,
  GLIDE_PX,
  LIT_DEPTH,
  PRESENCE_SCALE,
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
import { CAGE } from './carnival.data';
import { dropAway, swellAway } from './arcMotion';
import { ArcWarden } from './ArcWarden';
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
  private readonly _warden: ArcWarden;
  private readonly _cx: number;
  private readonly _cy: number;
  private readonly _h: number;
  private _broken = 0;
  private _free = false;
  private _age = 0;
  private _celebrate = 0;
  private _lit = -1;
  private _pres = 0;
  private _flashMs = 0;
  private _cageSX = 1;
  private _cageSY = 1;
  private _lockDepth: number = D.lock;
  private _shake = 0;
  private _cower = 0;
  private readonly _creatureScale: number;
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
    this._cageSX = this._back?.scaleX ?? 1;
    this._cageSY = this._back?.scaleY ?? 1;
    const ck = leaderKey(placeId);
    this._creature = has(ck) ? _scene.add.image(0, 0, ck).setDepth(D.creature) : null;
    if (this._creature) {
      const s = (this._h * CREATURE_SHARE) / this._creature.height;
      this._creature.setScale(s).setOrigin(0.5, 1);
    }
    this._creatureScale = this._creature?.scaleX ?? 1;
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
    this._warden = new ArcWarden(
      _scene,
      wk && has(wk) ? wk : null,
      this._cx,
      this._h * 0.7,
      D.warden,
    );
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
      dropAway(this._scene, l);
    }
  }

  /** Where lock `i` hangs now (it follows the cage while it shakes). */
  lockPoint(i: number): { x: number; y: number } {
    const l = this._locks[i];
    return l ? { x: l.x, y: l.y } : { x: this._cx, y: this._cy };
  }

  /** The cage's middle and half-size, for the fat hit-box of the final spray. */
  cageCentre(): { x: number; y: number; r: number } {
    return { x: this._cx, y: this._cy + this._pres * GLIDE_PX, r: this._h * 0.55 * this._m };
  }

  /** The cage's size multiplier now (it swells toward the player while a padlock can be sprayed). */
  private get _m(): number {
    return 1 + (PRESENCE_SCALE - 1) * this._pres;
  }

  /** How far forward the cage stands (0 where it hangs, 1 swollen at the front). */
  setPresence(k: number): void {
    this._pres = Math.min(1, Math.max(0, k));
  }

  /** The bars flash for an instant (a hit landed). */
  flash(): void {
    this._flashMs = FLASH_MS;
  }

  /** Puts the cage layers back to their own depths after the spotlight. */
  lower(): void {
    this._back?.setDepth(D.back);
    this._creature?.setDepth(D.creature);
    this._front?.setDepth(D.front);
    this._lockDepth = D.lock;
    this.setLit(this._lit);
  }

  /** Lights lock `i` (pulsing gold, drawn above the minions) or none (-1). */
  setLit(i: number): void {
    this._lit = i;
    this._locks.forEach((l, j) =>
      l?.setDepth(j === i ? Math.max(LIT_DEPTH, this._lockDepth) : this._lockDepth),
    );
  }

  /** Shakes the cage's bars by up to `px` pixels while it is hit (0 to stop). */
  setShake(px: number): void {
    this._shake = px;
  }

  /** The creature cowers and pleads (0 to 1). */
  setCower(k: number): void {
    this._cower = k;
  }

  /** Lifts the cage, its creature and locks above the rest of the world for the final spray. */
  raise(depth: number): void {
    this._back?.setDepth(depth);
    this._creature?.setDepth(depth + 1);
    this._front?.setDepth(depth + 2);
    this._lockDepth = depth + 3;
    for (const l of this._locks) l?.setDepth(this._lockDepth);
  }

  /** The cage's box and layer keys, for the rig's shatter (null with no painted cage). */
  cageBox(): { x: number; footY: number; w: number; h: number; keys: string[] } | null {
    if (!this._back || !this._front) return null;
    return {
      x: this._back.x,
      footY: this._back.y + (this._h * this._m) / 2,
      w: this._h * CAGE_ASPECT * this._m,
      h: this._h * this._m,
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
    this._warden.dismiss();
  }

  /** The boss is beaten: the cage bursts and the creature celebrates. */
  free(burst: (x: number, y: number) => void): void {
    if (this._free) return;
    this._free = true;
    this._celebrate = ARC_CELEBRATE_MS;
    burst(this._cx, this._cy);
    for (const img of [this._back, this._front]) {
      if (!img) continue;
      swellAway(this._scene, img);
    }
    for (const l of this._locks) l?.setVisible(false);
    this._dim.setAlpha(0);
  }

  /** How drained the place still is (0 once freed). */
  update(dt: number, ms: number, locks: number): void {
    this._age += dt;
    const cageK = this._free ? 1 : dropK(ms);
    const m = this._m;
    const hh = this._h * m;
    const cageY =
      this._cy - (1 - cageK) * CAGE_DROP_FROM_PX * (this._free ? 0 : 1) + this._pres * GLIDE_PX;
    const caged = !this._free && cageK > 0;
    const jx = this._shake > 0 ? (Math.random() - 0.5) * 2 * this._shake : 0;
    const jy = this._shake > 0 ? (Math.random() - 0.5) * this._shake : 0;
    for (const img of [this._back, this._front])
      img
        ?.setVisible(caged)
        .setPosition(this._cx + jx, cageY + jy)
        .setScale(this._cageSX * m, this._cageSY * m);
    this._flashMs = Math.max(0, this._flashMs - dt * 1000);
    if (this._flashMs > 0) this._front?.setTint(FLASH_TINT);
    else this._front?.clearTint();
    const floorY = cageY + hh * 0.4;
    const dance = this._free
      ? Math.abs(Math.sin(this._age * 8)) * 40
      : Math.abs(Math.sin(this._age * (caged ? 3 : 6))) * (caged ? 6 : 26);
    const sway = Math.sin(this._age * (caged ? 2 : 5)) * (caged ? 0.03 : 0.14);
    const c = this._cower;
    this._creature
      ?.setPosition(this._cx + jx + Math.sin(this._age * 31) * 3 * c, floorY - dance + jy)
      .setRotation(sway + Math.sin(this._age * 23) * 0.05 * c)
      .setScale(
        this._creatureScale * m * (1 - 0.1 * c),
        this._creatureScale * m * (1 - 0.1 * c + 0.07 * c * Math.sin(this._age * 9)),
      )
      .setVisible(!this._holdCreature || caged);
    this._locks.forEach((l, i) => {
      if (!l || i < this._broken) return;
      l.setVisible(caged);
      l.setPosition(
        this._cx + jx + ((PADLOCK_X_SHARES[i] ?? 0.5) - 0.5) * hh * CAGE_ASPECT,
        cageY + jy - hh / 2 + hh * PADLOCK_Y_SHARE,
      );
      const lit = i === this._lit;
      const base = (hh * PADLOCK_HEIGHT_SHARE) / l.height;
      l.setScale(base * (lit ? 1.12 + 0.14 * Math.sin(this._age * CAGE.pulseHz * 6.28) : 1));
      if (lit) l.setTint(0xffe27a).setAngle(Math.sin(this._age * 40) * 4);
      else l.clearTint().setAngle(0);
    });
    if (!this._free) {
      const drain = drainK(ms) * (1 - locks * 0.3);
      this._dim.setAlpha(DRAIN_ALPHA * Math.max(0, drain));
    }
    if (!this._free) this._warden.update(this._age, swoopK(ms), cageY - hh * 0.62);
    if (this._celebrate > 0) this._celebrate -= dt * 1000;
  }

  destroy(): void {
    for (const o of [this._dim, this._back, this._front, this._creature, ...this._locks])
      o?.destroy();
    this._warden.destroy();
  }
}
