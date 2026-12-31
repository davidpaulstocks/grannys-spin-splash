/** The story on the stage, wordless: a dancing creature, the boss swoops, the cage drops with three padlocks; locks break and colour returns; the cage bursts. */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { view } from '../../utils/view';
import {
  ARC_CELEBRATE_MS,
  FLASH_MS,
  FLASH_TINT,
  LIT_DEPTH,
  CAGE_DROP_FROM_PX,
  CREATURE_SHARE,
  DRAIN_ALPHA,
  DRAIN_TINT,
} from './arc.data';
import { dropAway, swellAway } from './arcMotion';
import { ArcCreature } from './ArcCreature';
import { litBoostFor, placeLocks } from './arcLocks';
import { cageAlpha, cornerShrink } from './hud/cageBadgeRules';
import { buildCagePictures, cageBoxOf, turnLayers } from './arcPictures';
import { ArcWarden } from './ArcWarden';
import { dropK, drainK, swoopK } from './arcRules';
import {
  finalScale,
  LIT_SCALE,
  finalSpot,
  focusEase,
  homeSpot,
  lerp,
  stepFocus,
  type CageFrame,
} from './cageLayout';
import type { Bounds } from './behaviours';
import { ART } from './carnivalArt';
import { targetDef } from './targets.data';

const D = { dim: 1, back: 2, creature: 3, front: 4, lock: 5, warden: 6 } as const;

export class ArcStage {
  private readonly _dim: Phaser.GameObjects.Image;
  private readonly _back: Phaser.GameObjects.Image | null;
  private readonly _front: Phaser.GameObjects.Image | null;
  private readonly _creature: ArcCreature;
  private readonly _locks: (Phaser.GameObjects.Image | null)[] = [];
  private readonly _warden: ArcWarden;
  private _cx: number;
  private _cy: number;
  private readonly _home: { x: number; y: number };
  private readonly _final: { x: number; y: number };
  private _focus = false;
  private _caged = false;
  private _focusK = 0;
  private readonly _h: number;
  private _broken = 0;
  private _free = false;
  private _age = 0;
  private _celebrate = 0;
  private _lit = -1;
  private _pres = 0;
  private _flashMs = 0;
  private readonly _cageS: { x: number; y: number };
  private _lockDepth: number = D.lock;
  private _shake = 0;
  private _cower = 0;
  private _holdCreature = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    readonly placeId: string,
    bounds: Bounds,
    bossDef = 'boss_bloomers',
  ) {
    const frame: CageFrame = {
      left: view.left,
      centreX: view.centreX,
      top: bounds.top,
      bottom: bounds.bottom,
      portrait: view.portrait,
    };
    const home = homeSpot(frame);
    const fin = finalSpot(frame);
    this._h = home.h;
    this._home = { x: home.x, y: home.y };
    this._final = { x: fin.x, y: fin.y };
    this._cx = home.x;
    this._cy = home.y;
    this._dim = _scene.add
      .image(view.centreX, view.centreY, ART.dim)
      .setDepth(D.dim)
      .setTint(DRAIN_TINT)
      .setAlpha(0);
    this._dim.setDisplaySize(view.width * 1.2, view.height * 1.2);
    const parts = buildCagePictures(_scene, this._h, D);
    this._back = parts.back;
    this._front = parts.front;
    this._cageS = { x: this._back?.scaleX ?? 1, y: this._back?.scaleY ?? 1 };
    this._creature = new ArcCreature(_scene, placeId, this._h, CREATURE_SHARE, D.creature);
    this._locks.push(...parts.locks);
    const art = targetDef(bossDef).art;
    const wk = art.type === 'visitor' ? SPRITE_KEYS.visitor(art.id) : '';
    this._warden = new ArcWarden(
      _scene,
      wk || null,
      this._cx,
      Math.max(this._h * 1.1, 150),
      D.warden,
    );
  }

  /** The cage is on stage (dropped in, not yet burst). */
  get isCaged(): boolean {
    return this._caged;
  }

  get broken(): number {
    return this._broken;
  }

  /** Breaks padlocks until `n` are gone, with a fall and a burst each. */
  setBroken(n: number, burst: (x: number, y: number) => void): void {
    for (; this._broken < Math.min(3, n); this._broken++) {
      const l = this._locks[this._broken];
      if (!l) continue;
      burst(l.x, l.y);
      dropAway(this._scene, l);
      this._creature.cheer();
    }
  }

  /** Where lock `i` hangs now (it follows the cage while it shakes); the picture itself when drawn (`goal/LockFill`). */
  lockPoint(i: number): { x: number; y: number } {
    return this._locks[i] ?? { x: this._cx, y: this._cy };
  }

  /** The cage's middle and half-size, for the fat hit-box of the final spray. */
  cageCentre(): { x: number; y: number; r: number } {
    return { x: this._cx, y: this._cy, r: this._h * 0.55 * this._m };
  }

  private get _m(): number {
    const lit = 1 + (LIT_SCALE - 1) * this._pres;
    return lerp(lit * cornerShrink(), finalScale(view.portrait), focusEase(this._focusK));
  }

  /** How far forward the cage stands (0 to 1). */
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
    this._creature.setDepth(D.creature);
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

  /** Lifts the cage, its creature and locks above the world for the final spray. */
  raise(depth: number): void {
    this._back?.setDepth(depth);
    this._creature.setDepth(depth + 1);
    this._front?.setDepth(depth + 2);
    this._lockDepth = depth + 3;
    for (const l of this._locks) l?.setDepth(this._lockDepth);
  }

  /** The cage's box and layer keys, for the rig's shatter (null with no painted cage). */
  cageBox(): { x: number; footY: number; w: number; h: number; keys: string[] } | null {
    return cageBoxOf(this._back, this._front, this._h, this._m);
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

  get creaturePoint(): { x: number; y: number } {
    return { x: this._cx, y: this._cy };
  }

  /** The climax: the cage travels from its corner to the upper-middle (false sends it home). */
  setFocus(on: boolean): void {
    this._focus = on;
  }

  /** Keeps the creature off the stage until the cage is down. */
  holdCreature(hold: boolean): void {
    this._holdCreature = hold;
  }

  /** The warden leaves the stage (the real boss takes over). */
  dismissWarden(): void {
    this._warden.dismiss();
  }

  /** The boss is beaten: the cage bursts and the creature celebrates (`gone`: something else draws the cage from here). */
  free(burst: (x: number, y: number) => void, gone = false): void {
    if (this._free) return;
    this._free = true;
    this._celebrate = ARC_CELEBRATE_MS;
    burst(this._cx, this._cy);
    for (const img of [this._back, this._front]) {
      if (gone) img?.setVisible(false);
      else if (img) swellAway(this._scene, img);
    }
    for (const l of this._locks) l?.setVisible(false);
    this._dim.setAlpha(0);
  }

  /** How drained the place still is (0 once freed). */
  update(dt: number, ms: number, locks: number): void {
    this._age += dt;
    this._focusK = stepFocus(this._focusK, this._focus, dt);
    const e = focusEase(this._focusK);
    this._cx = lerp(this._home.x, this._final.x, e);
    this._cy = lerp(this._home.y, this._final.y, e);
    const cageK = this._free ? 1 : dropK(ms);
    const m = this._m;
    const hh = this._h * m;
    const cageY = this._cy - (1 - cageK) * CAGE_DROP_FROM_PX * (this._free ? 0 : 1);
    const caged = !this._free && cageK > 0;
    this._caged = caged;
    const jx = this._shake > 0 ? (Math.random() - 0.5) * 2 * this._shake : 0;
    const jy = this._shake > 0 ? (Math.random() - 0.5) * this._shake : 0;
    for (const img of [this._back, this._front])
      img
        ?.setVisible(caged)
        .setPosition(this._cx + jx, cageY + jy)
        .setScale(this._cageS.x * m, this._cageS.y * m)
        .setAlpha(this._broken >= 3 ? 0 : cageAlpha(this._focusK));
    this._flashMs = Math.max(0, this._flashMs - dt * 1000);
    if (this._flashMs > 0) this._front?.setTint(FLASH_TINT);
    else this._front?.clearTint();
    turnLayers(this._back, this._front, this._age, this._shake, this._pres);
    const floorY = cageY + hh * 0.4;
    if (this._free) this._creature.celebrate(this._age, this._cx, floorY, m);
    else
      this._creature.update(
        dt,
        this._age,
        this._cx + jx,
        floorY + jy,
        m,
        this._cower,
        this._holdCreature && !caged,
      );
    placeLocks(this._locks, {
      broken: this._broken,
      lit: this._lit,
      caged,
      x: this._cx + jx,
      y: cageY + jy,
      hh,
      age: this._age,
      litBoost: litBoostFor(this._focusK),
    });
    if (!this._free) {
      const drain = drainK(ms) * (1 - locks * 0.3);
      this._dim.setAlpha(DRAIN_ALPHA * Math.max(0, drain));
      this._warden.update(this._age, swoopK(ms), cageY - hh * 0.62);
    }
    if (this._celebrate > 0) this._celebrate -= dt * 1000;
  }

  destroy(): void {
    for (const o of [this._dim, this._back, this._front, ...this._locks]) o?.destroy();
    for (const o of [this._creature, this._warden]) o.destroy();
  }
}
