/** Aim and fire: a press or tap shoots at once, holding streams, one thumb is enough; bolts curve toward near targets. */

import Phaser from 'phaser';

import { shade } from '../../utils/colour';
import { WATER_ART } from './water/waterTextures';
import { BOLT_CAP, BOLT_OVERSHOOT, BOLT_RADIUS, BOLT_SPEED } from './carnival.data';
import { FIRE_INTERVAL_MS, TOUCH_HIT_SCALE } from './carnival.data';
import { assistStrength, tierSpec } from './powerRules';
import { insideAny, prizeAt, resolveTapAim } from './controls/aimRules';
import { boltSkips } from './controls/boltFilter';
import { lockHooks } from './controls/lock/lockRegistry';
import { createControls, type ControlScheme } from './controls/ControlScheme';
import type { Bolt, FireHost, Hittable, ShotOptions } from './controls/fire.types';
import type { WaterFx } from './water/WaterFx';
import { applyLauncher } from './launchers/boltSetup';
import { homedAngle, hopToNext } from './launchers/flightSteer';
import { setBandLauncher } from './rig/band/bandLauncher';
import { LauncherFx } from './launchers/LauncherFx';
import { launcherInPlay } from './launchers/launcherInPlay';
import { setHitCapStage } from './hitcap/hitCapRules';
import type { LauncherSpec } from './launchers/launcher.types';
import { BoltLook } from './projlook/BoltLook';
import { takePouch } from './projlook/pouchRecord';
import { flushHeld, holdBolt, stepHeldShots } from './controls/heldShot';
import { eachFrameAfterUpdate } from './controls/afterUpdate';
import { RARITY_ORDER } from '../../entities/gun/gun.types';
import { launcherDef } from './launchers/launcherDefs';
import { setCurrentShot, skillOn } from './skill/currentShot';
import { SHOT } from './skill/skill.data';
import { ReloadGate } from './skill/ReloadGate';
import { LOB, type Shot } from './skill/shotRules';
import { placeOf, withShot } from './impact/hitFreeze';

export type { Bolt, FireHost, Hittable, ShotOptions };

/** A bomb takes its blaster's colour; the top tiers glow a little brighter. */
const TIER_BRIGHTEN = [1, 1, 1.08, 1.18];
const SPACE_KEY = 'SPACE';
export class CarnivalFire {
  down = false;
  aimX = 640;
  aimY = 300;
  touch = false;
  moved = false;
  onStep: ((x0: number, y0: number, x1: number, y1: number, a: number, s: number) => void) | null =
    null;
  onLand: ((x: number, y: number) => void) | null = null;
  /** A bomb landed on nothing (the juice's near-miss glint listens). */
  onMiss: ((x: number, y: number) => void) | null = null;
  /** Where bursts, stains and trails are made (the scene sets it). */
  water: WaterFx | null = null;
  /** The equipped blaster's water colour. */
  bombTint = 0x4db3e5;
  /** The equipped blaster's launcher and the effects of its landings. */
  launcher: LauncherSpec = launcherInPlay({ id: 'shark_soaker', rarityRank: 0, powerRating: 200 });
  private _lfx: LauncherFx | null = null;
  /** How the bombs are drawn (the blaster's own baked bomb, its shadow, its wake). */
  private readonly _look: BoltLook;
  /** The control scheme in use (tap, sling, stick or flick). */
  readonly scheme: ControlScheme;
  /** The reload after every throw (`skill/`): spamming throws no faster than it. */
  readonly reload: ReloadGate;
  private readonly _scene: Phaser.Scene;
  private _shots = 0;
  private _nextAt = 0;
  private readonly _bolts: Bolt[];
  private readonly _space: Phaser.Input.Keyboard.Key | null;
  private readonly _stopHeld: () => void;

  constructor(
    scene: Phaser.Scene,
    private readonly _host: FireHost,
  ) {
    this._bolts = Array.from({ length: BOLT_CAP }, () => ({
      img: scene.add.image(0, 0, WATER_ART.bomb).setDepth(45).setVisible(false),
      alive: false,
      x: 0,
      y: 0,
      prevX: 0,
      prevY: 0,
      angle: 0,
      left: 0,
      size: 1,
      pierce: 0,
      ricochets: 0,
      tier: 0,
      perfect: false,
      fixed: false,
      press: false,
      cageOnly: false,
      hits: new Set<number>(),
    }));
    const input = scene.input;
    this._scene = scene;
    this._look = new BoltLook(scene);
    lockHooks.onLock = (id) => _host.onLock?.(id);
    this.reload = new ReloadGate(scene, {
      launcherId: () => this.launcher.id,
      muzzle: () => _host.muzzle(),
      tint: () => this.bombTint,
    });
    this.scheme = createControls(scene, this);
    this._space = input.keyboard?.addKey(SPACE_KEY) ?? null;
    this._stopHeld = eachFrameAfterUpdate(scene, () => this._held());
  }

  /** After the rig has moved this frame: a trebuchet's held shot rides its cup, or leaves it (controls/heldShot.ts). */
  private _held(): void {
    const now = this._scene.time.now;
    const launch = (b: Bolt): void => this._look.launch(b, now);
    stepHeldShots(this._bolts, now, this._host.muzzle(), BOLT_OVERSHOOT, launch);
  }

  /** Sets where bursts are made, the blaster's water colour and its launcher (again when a new launcher is won mid-world). */
  useWater(water: WaterFx, tint?: number, gunId?: string): void {
    this.water = water;
    if (tint !== undefined) this.bombTint = tint;
    const gun = launcherDef(gunId);
    if (!gun) return;
    const rarityRank = RARITY_ORDER.indexOf(gun.rarity);
    this.launcher = launcherInPlay({ id: gun.id, rarityRank, powerRating: gun.powerRating });
    setHitCapStage(this.launcher.stage);
    setBandLauncher(gun.id);
    // The bomb's own tuned colour is also its splash's, so the two always match.
    this.bombTint = this._look.use({ ...gun, rarityRank });
    this._lfx?.destroy();
    this._lfx = new LauncherFx(this._scene, this._host, this._bolts, (t) => this._tintFor(t));
    // A press under way when the launcher changes is read afresh with the new one (never left stuck).
    this.scheme.launcherChanged();
  }

  /** The hosts' view of the scene (what a bolt may hit, where it leaves). */
  get host(): FireHost {
    return this._host;
  }

  get shots(): number {
    return this._shots;
  }

  /** Points the aim at (x, y), by a finger or a mouse. */
  aimAt(x: number, y: number, touch: boolean): void {
    this.aimX = x;
    this.aimY = y;
    this.touch = touch;
    this.moved = true;
  }

  /** One frame: stream while held, then fly the bolts. `dt` is world seconds. */
  update(dt: number, now: number): void {
    const held = this.down || (this._space?.isDown ?? false);
    // A held stream is quick lobs, one a reload.
    if (held && this.reload.ready(now)) this._fire(now, false, { shot: LOB });
    this.reload.update(now);
    this._fly(dt);
    this._lfx?.update(dt, this._host.hittables());
    this._look.update(dt);
  }

  /** A shot at the aim point now, as if pressed (`shot`: what kind of throw it was). */
  fireNow(now: number, shot?: Shot): void {
    this._fire(now, true, { shot, sizeMul: shot?.kind === 'lob' && skillOn() ? SHOT.lobSize : 1 });
  }

  /** One press at (x, y): a bolt (or a fan of them, `o.spread` angle offsets) now. */
  shootAt(x: number, y: number, o: ShotOptions = {}): void {
    this.aimX = x;
    this.aimY = y;
    const now = this._scene.time.now;
    (o.spread ?? [0]).forEach((off, i) =>
      this._fire(now, true, { ...o, angleOffset: off, quiet: i > 0 }),
    );
  }

  /** Shoots now if the cool-down allows (a fresh press always does). */
  private _fire(now: number, press: boolean, o: ShotOptions = {}): void {
    if (!press && now < this._nextAt) return;
    if (!press) this.reload.thrown(now);
    const spec = tierSpec(this._host.tier());
    this._nextAt = now + FIRE_INTERVAL_MS * spec.interval;
    // A trebuchet's shot still in its cup from an earlier release goes first, so none is lost or doubled.
    flushHeld(this._bolts, now, this._host.muzzle(), BOLT_OVERSHOOT, (b) =>
      this._look.launch(b, now),
    );
    const bolt = this._bolts.find((b) => !b.alive);
    if (!bolt) return;
    const first = this._shots === 0;
    if (first) this._host.beforeFirstShot(this.aimX, this.aimY);
    const strength = first || o.forgiving ? 1 : assistStrength(this._host.runMs());
    const entries = o.resolved ? [] : this._host.assistTargets();
    const r = o.resolved
      ? { x: this.aimX, y: this.aimY, fixed: o.fixed ?? false }
      : resolveTapAim(this.aimX, this.aimY, entries, {
          first,
          strength,
          touch: this.touch || !!o.forgiving,
        });
    let { x: ax, y: ay } = r;
    // The lit cage takes a press near it, but never one that is on a creature, a prop or the Gong:
    // the bottom props stand within the cage's pull, which used to swallow every tap on them.
    const onThing = r.fixed || insideAny(this.aimX, this.aimY, entries) !== null;
    const caged = first || o.resolved || onThing ? null : this._host.cageAim?.(ax, ay);
    if (caged) ({ x: ax, y: ay } = caged);
    bolt.press = press;
    bolt.cageOnly = !!caged || !!o.cageOnly;
    bolt.fixed = r.fixed && !caged;
    bolt.onlyId =
      r.prizeId ?? (o.resolved ? prizeAt(ax, ay, this._host.assistTargets())?.id : undefined);
    const m = this._host.muzzle();
    bolt.alive = true;
    bolt.x = m.x;
    bolt.y = m.y;
    bolt.angle = Math.atan2(ay - m.y, ax - m.x) + (o.angleOffset ?? 0);
    bolt.exact = !!o.exact;
    bolt.left = Math.hypot(ax - m.x, ay - m.y) + (o.exact ? 0 : BOLT_OVERSHOOT);
    applyLauncher(bolt, this.launcher, spec, o.sizeMul ?? 1);
    bolt.tier = this._host.tier();
    bolt.perfect = first;
    bolt.shot = o.shot ?? null;
    bolt.hits.clear();
    bolt.trailAcc = 0;
    bolt.seated = takePouch(now);
    const aim = { x: ax, y: ay, off: o.angleOffset ?? 0 };
    if (!holdBolt(bolt, now, this._host.shotHold?.() ?? 0, aim)) this._look.launch(bolt, now);
    this._shots++;
    if (!o.quiet) this._host.onShot(first, ax, ay, this.touch);
  }

  private _fly(dt: number): void {
    const things = this._host.hittables();
    const strength = assistStrength(this._host.runMs());
    for (const b of this._bolts) {
      if (!b.alive || b.held) continue;
      if (!b.fixed && !b.exact) b.angle = homedAngle(b, things, strength, dt);
      b.prevX = b.x;
      b.prevY = b.y;
      const step = Math.min(b.left, BOLT_SPEED * dt * (b.speed ?? 1));
      const dx = Math.cos(b.angle) * step;
      const dy = Math.sin(b.angle) * step;
      const reach = BOLT_RADIUS * b.size * (this.touch ? 1 : 0.8) * (b.reachMul ?? 1);
      let best: { h: Hittable; off: number; t: number } | null = null;
      for (const h of things) {
        if (b.hits.has(h.id) || boltSkips(b, h)) continue;
        const len2 = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((h.x - b.x) * dx + (h.y - b.y) * dy) / len2));
        const off = Math.hypot(h.x - (b.x + dx * t), h.y - (b.y + dy * t));
        const rr = h.r * (this.touch && h.kind === 'target' ? TOUCH_HIT_SCALE : 1) + reach;
        if (off <= rr && (!best || t < best.t)) best = { h, off, t };
      }
      if (best) {
        const px = b.x + dx * best.t;
        const py = b.y + dy * best.t;
        b.hits.add(best.h.id);
        b.onlyId = undefined;
        this._burst(b, best.h, px, py);
        const hit = best;
        setCurrentShot(b.shot);
        withShot(placeOf(b), () => this._host.onHit(hit.h, b, hit.off, px, py));
        setCurrentShot(null);
        b.x = px;
        b.y = py;
        this._lfx?.impact(b, px, py, things, this._tintFor(b.tier));
        if (b.pierce > 0) b.pierce--;
        else if (b.ricochets > 0 && hopToNext(b, things, BOLT_OVERSHOOT)) b.ricochets--;
        else b.alive = false;
      } else {
        b.x += dx;
        b.y += dy;
        b.left -= step;
        if (b.left <= 0.5) {
          const tint = this._tintFor(b.tier);
          this.water?.miss(b.x, b.y, tint, b.size);
          this.onMiss?.(b.x, b.y);
          const rolls = this._lfx?.impact(b, b.x, b.y, things, tint);
          if (b.floorBounce && b.ricochets > 0 && hopToNext(b, things, BOLT_OVERSHOOT))
            b.ricochets--;
          else b.alive = !!rolls;
        }
      }
      this.onStep?.(b.prevX, b.prevY, b.x, b.y, b.angle, b.size);
      if (!b.alive) this.onLand?.(b.x, b.y);
      this._look.draw(b, this._scene.time.now);
    }
  }

  private _tintFor(tier: number): number {
    return shade(this.bombTint, TIER_BRIGHTEN[Math.min(tier, TIER_BRIGHTEN.length - 1)] ?? 1);
  }

  /** The bomb bursts on `h`; a target takes a stain that rides on it. */
  private _burst(b: Bolt, h: Hittable, px: number, py: number): void {
    const t = h.ref as { id: number; x: number; y: number } | null;
    const anchor = h.kind === 'target' && t ? t : null;
    this.water?.burst(px, py, b.angle, this._host.chain(), this._tintFor(b.tier), b.size, anchor);
  }

  /** Hides every bolt. */
  clear(): void {
    this.reload.clear();
    this.water?.clear();
    this._lfx?.clear();
    this._look.clear();
    for (const b of this._bolts) {
      b.alive = false;
      b.held = undefined;
      b.img.setVisible(false);
    }
  }

  destroy(): void {
    this._stopHeld();
    lockHooks.onLock = null;
    this.reload.destroy();
    this._lfx?.destroy();
    this._look.destroy();
    for (const b of this._bolts) b.img.destroy();
  }
}
