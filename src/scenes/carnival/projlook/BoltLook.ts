/**
 * How a thrown bomb is shown: the blaster's own baked body (never a flat disc, never bigger than its
 * cap), shrinking as it flies away from the eye, lifted along a lob, squashing and wobbling like a
 * bag of water, with a soft shadow that closes in as it lands, a wake behind it and (off phones) a
 * few shed drops. One picture a bomb, plus its shadow and its wake: nothing is traced per frame.
 * A launcher with a painted projectile (its new art) throws that picture instead, turned to its
 * heading and barely wobbling; the baked bomb stays while the picture is on its way.
 */

import { oneBombNow, plainLob } from '../onebomb/onebombRules';
import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { BAKED_SCALE } from '../../../utils/bake';
import { BOLT_SPEED } from '../carnival.data';
import type { Bolt } from '../controls/fire.types';
import { makeBits, moveBits, type Bit } from '../water/waterBits';
import { DROP_PX, LOOK_ART, SHADOW_PX, bakeLook, type LookKeys } from './bakeLook';
import { FLIGHT, SHADOW, WAKE } from './look.data';
import type { BlasterLookFacts, FlightTraits, LookSpec } from './look.types';
import { paintedAmmoFor, type PaintedAmmo } from './paintedAmmo';
import { paintedWobble } from '../launchers/art/newArtRules';
import {
  arcLift,
  arcSlope,
  drawRadius,
  lookFor,
  perspective,
  shadowAt,
  stretchAt,
  texIndexFor,
  wakeLength,
} from './lookRules';
import { launchGrowAt, launchGrowStart } from './launchGrow';
import { setPouchArt } from './pouchLook';
import { payOn } from '../launchers/payArm';
import { launcherIdFor } from '../launchers/launcherRules';
import { payTraits } from '../launchers/flight/flightTimeRules';
import { MEGA } from '../launchers/payloads/payload.data';
import { payProgress, payTurn } from '../launchers/payloads/payLook';
import { depthFire } from '../depthfire/DepthFire';
import { shownBomb } from '../hitfeel/throw/shownBomb';
import { LAWN_SHADOW } from '../depthfire/depthfire.data';

/** Under the bomb itself (45): its wake, then its shadow. */
const DEPTH = { wake: 44.6, shadow: 44.2, drop: 44.8 } as const;
const DROPS = 26;
const DROP_LIFE_S = 0.34;
/** A bomb whose way on grew by more than this in a frame has bounced: a new hop begins. */
const HOP_JUMP_PX = 2;

interface Flight {
  shadow: Phaser.GameObjects.Image;
  wake: Phaser.GameObjects.Image;
  /** When it left the pouch (or last bounced), the length of this leg, and how many bounces so far. */
  t0: number;
  dist: number;
  hops: number;
  lastLeft: number;
  /** Its radius where it lands, the body texture's own radius, a phase of its own, px flown since the last drop. */
  r: number;
  texR: number;
  seed: number;
  shedAcc: number;
  /** It wears the launcher's painted projectile (it barely wobbles). */
  painted: boolean;
  /** The share of its size it left the pouch or cup at, growing to 1 in its first moments (launchGrow.ts). */
  grow0: number;
}

export class BoltLook {
  private _keys: LookKeys | null = null;
  private _traits: FlightTraits = FLIGHT.balloon;
  /** The look in use, and its painted projectile once that is in (asked again until it is). */
  private _spec: LookSpec | null = null;
  private _painted: PaintedAmmo | null = null;
  private readonly _flights = new Map<Bolt, Flight>();
  private readonly _drops: Bit[];

  constructor(private readonly _scene: Phaser.Scene) {
    this._drops = LOW_POWER ? [] : makeBits(_scene, '__DEFAULT', DROPS, DEPTH.drop);
  }

  /** Dresses every bomb as blaster `g`'s; returns the body's colour, which its splashes are tinted. */
  use(g: BlasterLookFacts): number {
    const pay = payOn();
    const spec = lookFor(g, pay);
    this._keys = bakeLook(this._scene, spec);
    // With the `pay` arm on a bomb lobs as its payload does (launchers/flight/).
    const shape = FLIGHT[spec.shape];
    this._traits = pay ? payTraits(shape, plainLob(launcherIdFor(g.id, true))) : shape;
    this._spec = spec;
    this._painted = null;
    setPouchArt(this._keys.pouch.key, this._keys.pouch.r, () => this._paintedNow());
    for (const d of this._drops) d.img.setTexture(this._keys.drop);
    for (const [b, f] of this._flights) {
      if (this._keys.wake) f.wake.setTexture(this._keys.wake);
      f.wake.setVisible(false);
      if (b.alive) this._dress(b, f);
    }
    return spec.palette.body;
  }

  /** The painted projectile of the launcher in use, once its picture is in. */
  private _paintedNow(): PaintedAmmo | null {
    const s = this._spec;
    if (!this._painted && s) this._painted = paintedAmmoFor(this._scene, s.gunId, s.shape);
    return this._painted;
  }

  private _dress(b: Bolt, f: Flight): void {
    const keys = this._keys;
    if (!keys) return;
    f.r = drawRadius(b.size) * (b.mega ? MEGA.drawMul : 1);
    const painted = this._paintedNow();
    f.painted = painted !== null;
    if (painted) {
      f.texR = painted.r;
      b.img.setTexture(painted.key).clearTint().setAlpha(1);
      return;
    }
    const tex = keys.bodies[texIndexFor(f.r)] ?? keys.bodies[0];
    if (!tex) return;
    f.texR = tex.r;
    b.img.setTexture(tex.key).clearTint().setAlpha(1);
  }

  /** A bomb has just left the pouch (its size and speed are set): it takes its look and its first frame. */
  launch(b: Bolt, now: number): void {
    const keys = this._keys;
    if (!keys) return void b.img.setVisible(true);
    let f = this._flights.get(b);
    if (!f) {
      const mk = (key: string, depth: number): Phaser.GameObjects.Image =>
        this._scene.add.image(0, 0, key).setDepth(depth).setVisible(false);
      f = {
        shadow: mk(LOOK_ART.shadow, DEPTH.shadow),
        wake: mk(keys.wake ?? LOOK_ART.shadow, DEPTH.wake).setOrigin(1, 0.5),
        t0: 0,
        dist: 0,
        hops: 0,
        lastLeft: 0,
        r: 0,
        texR: 1,
        seed: 0,
        shedAcc: 0,
        painted: false,
        grow0: 1,
      };
      this._flights.set(b, f);
    }
    Object.assign(f, {
      t0: now,
      dist: Math.max(1, b.left),
      hops: 0,
      lastLeft: b.left,
      seed: (b.x * 0.013 + now * 0.001) % 6.28,
      shedAcc: 0,
    });
    this._dress(b, f);
    // A painted shot starts at the size it sat in the pouch or cup, not its whole flight size at once.
    const flight =
      Math.max(b.img.width, b.img.height) * (f.r / f.texR) * perspective(0) * BAKED_SCALE;
    f.grow0 = f.painted && b.seated ? launchGrowStart(Math.max(b.seated.w, b.seated.h), flight) : 1;
    this.draw(b, now);
  }

  /** Shows bomb `b` this frame (or puts its pictures away, once it has burst). */
  draw(b: Bolt, now: number): void {
    const f = this._flights.get(b);
    if (!b.alive || !f || !this._keys) {
      b.img.setVisible(false);
      f?.shadow.setVisible(false);
      f?.wake.setVisible(false);
      return;
    }
    const t = this._traits;
    const deep = depthFire.live;
    if (b.left > f.lastLeft + HOP_JUMP_PX && !deep?.carriesOn(b)) {
      // It bounced: a fresh leg, hopping high and already far from the eye.
      f.hops++;
      f.t0 = now;
      f.dist = Math.max(1, b.left);
      f.grow0 = 1;
    }
    f.lastLeft = b.left;
    const hop = f.hops > 0;
    const p = payProgress(b) ?? 1 - Math.max(0, b.left) / f.dist;
    const age = now - f.t0;
    const r = shownBomb(
      f.r * (hop ? 1 : perspective(p)) * launchGrowAt(age, f.grow0) * (deep?.scale(b) ?? 1),
    );
    // A rolling roller is on the ground (no lob, its body turns as it rolls); a boomerang spins flat.
    const spin = payTurn(b, r);
    const lift = deep?.lift(b) ?? (spin !== null ? 0 : arcLift(p, f.dist, t, hop));
    const q = stretchAt(age, t);
    const rock = t.rock * Math.sin(age * t.rockRate + f.seed);
    // A painted thing keeps only a little of the water bag's squash and rock.
    const along = f.painted ? paintedWobble(q.along, 1) : q.along;
    const across = f.painted ? paintedWobble(q.across, 1) : q.across;
    // It points where it is really going: along its line, tipped by the lob (up the screen is -y).
    const hx = Math.cos(b.angle);
    const hy = Math.sin(b.angle) - (deep?.slope(b) ?? arcSlope(p, f.dist, t, hop));
    const heading = Math.atan2(hy, hx);
    const k = (r / f.texR) * BAKED_SCALE;
    const y = b.y - lift;
    b.img
      .setVisible(true)
      .setPosition(b.x, y)
      .setRotation(heading + (spin ?? (f.painted ? paintedWobble(rock, 0) : rock)))
      .setScale(k * along, k * across);
    const low = deep?.shadow(b, f.r);
    const shade = shadowAt(p, lift, f.r, t, hop);
    const s = low ?? shade;
    const sk = (s.radius / SHADOW_PX) * BAKED_SCALE;
    f.shadow
      .setVisible(true)
      .setPosition(low?.x ?? b.x + shade.dx, low?.y ?? b.y + shade.dy)
      .setScale(sk, sk * (low ? LAWN_SHADOW.flat : SHADOW.flat))
      .setAlpha(s.alpha);
    this._wake(b, f, r, y, heading, age);
    if (!oneBombNow() && t.dropGapPx > 0 && this._drops.length > 0) this._shed(b, f, r, y, heading);
  }

  private _wake(b: Bolt, f: Flight, r: number, y: number, heading: number, age: number): void {
    const t = this._traits;
    if (!this._keys?.wake) return void f.wake.setVisible(false);
    const own = wakeLength(BOLT_SPEED * (b.speed ?? 1), r, t);
    const len = depthFire.live?.trail(b, own) ?? own;
    const back = r * 0.45;
    // A spear's spiral flips over and over, so it reads as turning about the line of flight.
    const turn = t.wake === 'spiral' ? Math.cos((age / 1000) * WAKE.spinHz * Math.PI * 2) : 1;
    f.wake
      .setVisible(true)
      .setPosition(b.x - Math.cos(heading) * back, y - Math.sin(heading) * back)
      .setRotation(heading)
      .setScale(
        (len / WAKE.lenPx) * BAKED_SCALE,
        ((r * t.wakeWidth * 0.8) / (WAKE.halfPx * 0.62)) * BAKED_SCALE * turn,
      )
      .setAlpha(WAKE.alpha * Math.min(1, age / WAKE.fadeInMs));
  }

  /** Off phones: a small drop is left behind every so far, falling away. */
  private _shed(b: Bolt, f: Flight, r: number, y: number, heading: number): void {
    f.shedAcc += Math.hypot(b.x - b.prevX, b.y - b.prevY);
    if (f.shedAcc < this._traits.dropGapPx) return;
    f.shedAcc = 0;
    const d = this._drops.find((v) => !v.on);
    if (!d) return;
    const side = (Math.random() - 0.5) * r * 1.1;
    const size = (r / DROP_PX) * (0.2 + Math.random() * 0.16);
    Object.assign(d, {
      on: true,
      t: 0,
      max: DROP_LIFE_S,
      vx: (Math.random() - 0.5) * 50,
      vy: 20,
      g: 520,
      s0: size,
      s1: size * 0.35,
      rot: 0,
      spin: 0,
      a0: 0.95,
    });
    d.img
      .setPosition(
        b.x - Math.cos(heading) * r - Math.sin(heading) * side,
        y - Math.sin(heading) * r + Math.cos(heading) * side,
      )
      .setAlpha(0.95)
      .setVisible(true);
  }

  /** Steps the shed drops `dt` seconds. */
  update(dt: number): void {
    if (this._drops.length > 0) moveBits(this._drops, dt);
  }

  /** Puts every bomb's shadow, wake and drops away. */
  clear(): void {
    for (const f of this._flights.values()) {
      f.shadow.setVisible(false);
      f.wake.setVisible(false);
    }
    for (const d of this._drops) {
      d.on = false;
      d.img.setVisible(false);
    }
  }

  destroy(): void {
    for (const f of this._flights.values()) {
      f.shadow.destroy();
      f.wake.destroy();
    }
    this._flights.clear();
    for (const d of this._drops) d.img.destroy();
  }
}
