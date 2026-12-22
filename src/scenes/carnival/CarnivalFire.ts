/** Aim and fire: a press or tap shoots at once, holding streams, one thumb is enough; bolts curve toward near targets. */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { ART } from './carnivalArt';
import { BOLT_CAP, BOLT_OVERSHOOT, BOLT_RADIUS, BOLT_SPEED } from './carnival.data';
import { FIRE_INTERVAL_MS, TOUCH_HIT_SCALE } from './carnival.data';
import { RICOCHET_RANGE } from './power.data';
import { assistedAim, assistStrength, homeAngle, tierSpec, type AssistTarget } from './powerRules';

/** Something a bolt can hit this frame: a target or a boss missile. */
export interface Hittable {
  x: number;
  y: number;
  r: number;
  id: number;
  /** A target, a boss missile, the sprayable cage, the Gong (`ref` is its strike handler) or a prop. */
  kind: 'target' | 'missile' | 'cage' | 'gong' | 'prop';
  ref: unknown;
}

export interface Bolt {
  img: Phaser.GameObjects.Image;
  alive: boolean;
  x: number;
  y: number;
  /** Where it was at the start of this frame's step. */
  prevX: number;
  prevY: number;
  angle: number;
  left: number;
  size: number;
  pierce: number;
  ricochets: number;
  tier: number;
  /** The very first shot of the run: it is always a bullseye. */
  perfect: boolean;
  /** Left on a fresh press (a tap), and aimed at the cage (flies over everything else). */
  press: boolean;
  cageOnly: boolean;
  hits: Set<number>;
}

export interface FireHost {
  hittables(): readonly Hittable[];
  /** A bolt reached `h`; `off` px from its centre. Returns nothing: the scene resolves the hit. */
  onHit(h: Hittable, bolt: Bolt, off: number, px: number, py: number): void;
  muzzle(): { x: number; y: number };
  /** Targets that can be pulled onto (solid, on screen). */
  assistTargets(): { t: AssistTarget; id: number }[];
  runMs(): number;
  chain(): number;
  tier(): number;
  /** Before the run's very first shot: lets the scene put a target under the pointer if there is none near. */
  beforeFirstShot(aimX: number, aimY: number): void;
  /** The aim pulled onto a sprayable cage when near one (else null). */
  cageAim?(x: number, y: number): { x: number; y: number } | null;
  /** A shot has left the muzzle. */
  onShot(first: boolean, aimX: number, aimY: number, touch: boolean): void;
}

const BOLT_TINTS = [0xffffff, 0xbfe6ff, COLOUR.mintGreen, COLOUR.sunnyGold];
const STRETCH = 1.9;
const HOME_AHEAD = 0.7;
const HOME_REACH = 230;
const RICOCHETS_PER_BOLT = 2;
const SPACE_KEY = 'SPACE';

export class CarnivalFire {
  down = false;
  aimX = 640;
  aimY = 300;
  touch = false;
  /** True once the pointer has moved or pressed. */
  moved = false;
  /** Optional listeners: each bolt step (soak-to-find, props) and where a bolt lands. */
  onStep: ((x0: number, y0: number, x1: number, y1: number, a: number, s: number) => void) | null =
    null;
  onLand: ((x: number, y: number) => void) | null = null;
  private _shots = 0;
  private _nextAt = 0;
  private readonly _bolts: Bolt[];
  private readonly _space: Phaser.Input.Keyboard.Key | null;

  constructor(
    scene: Phaser.Scene,
    private readonly _host: FireHost,
  ) {
    this._bolts = Array.from({ length: BOLT_CAP }, () => ({
      img: scene.add.image(0, 0, ART.droplet).setDepth(25).setVisible(false),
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
      press: false,
      cageOnly: false,
      hits: new Set<number>(),
    }));
    const input = scene.input;
    input.on('pointermove', (p: Phaser.Input.Pointer) => this._move(p));
    input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      this._move(p);
      this.down = true;
      this._fire(scene.time.now, true);
    });
    input.on('pointerup', () => {
      this.down = false;
    });
    input.on('pointerupoutside', () => {
      this.down = false;
    });
    this._space = input.keyboard?.addKey(SPACE_KEY) ?? null;
  }

  get shots(): number {
    return this._shots;
  }

  private _move(p: Phaser.Input.Pointer): void {
    this.aimX = p.worldX;
    this.aimY = p.worldY;
    this.touch = p.wasTouch;
    this.moved = true;
  }

  /** One frame: stream while held, then fly the bolts. `dt` is world seconds. */
  update(dt: number, now: number): void {
    const held = this.down || (this._space?.isDown ?? false);
    if (held) this._fire(now, false);
    this._fly(dt);
  }

  /** Shoots now if the cool-down allows (a fresh press always does). */
  private _fire(now: number, press: boolean): void {
    if (!press && now < this._nextAt) return;
    const spec = tierSpec(this._host.tier());
    this._nextAt = now + FIRE_INTERVAL_MS * spec.interval;
    const bolt = this._bolts.find((b) => !b.alive);
    if (!bolt) return;
    const first = this._shots === 0;
    if (first) this._host.beforeFirstShot(this.aimX, this.aimY);
    const strength = first ? 1 : assistStrength(this._host.runMs());
    const targets = this._host.assistTargets();
    let ax = this.aimX;
    let ay = this.aimY;
    if (first && targets.length > 0) {
      // The very first squirt always lands: aim dead at the nearest target.
      const nearest = targets.reduce((a, b) =>
        Math.hypot(a.t.x - ax, a.t.y - ay) <= Math.hypot(b.t.x - ax, b.t.y - ay) ? a : b,
      );
      ax = nearest.t.x;
      ay = nearest.t.y;
    } else {
      const pulled = assistedAim(
        ax,
        ay,
        targets.map((x) => x.t),
        strength,
        this.touch,
      );
      ax = pulled.x;
      ay = pulled.y;
    }
    const caged = first ? null : this._host.cageAim?.(ax, ay);
    if (caged) ({ x: ax, y: ay } = caged);
    bolt.press = press;
    bolt.cageOnly = !!caged;
    const m = this._host.muzzle();
    bolt.alive = true;
    bolt.x = m.x;
    bolt.y = m.y;
    bolt.angle = Math.atan2(ay - m.y, ax - m.x);
    bolt.left = Math.hypot(ax - m.x, ay - m.y) + BOLT_OVERSHOOT;
    bolt.size = spec.size;
    bolt.pierce = spec.pierce;
    bolt.ricochets = spec.ricochet ? RICOCHETS_PER_BOLT : 0;
    bolt.tier = this._host.tier();
    bolt.perfect = first;
    bolt.hits.clear();
    bolt.img
      .setVisible(true)
      .setTint(BOLT_TINTS[Math.min(bolt.tier, BOLT_TINTS.length - 1)] ?? 0xffffff);
    this._shots++;
    this._host.onShot(first, ax, ay, this.touch);
  }

  private _fly(dt: number): void {
    const things = this._host.hittables();
    const strength = assistStrength(this._host.runMs());
    for (const b of this._bolts) {
      if (!b.alive) continue;
      this._home(b, things, strength, dt);
      b.prevX = b.x;
      b.prevY = b.y;
      const step = Math.min(b.left, BOLT_SPEED * dt);
      const dx = Math.cos(b.angle) * step;
      const dy = Math.sin(b.angle) * step;
      const reach = BOLT_RADIUS * b.size * (this.touch ? 1 : 0.8);
      let best: { h: Hittable; off: number; t: number } | null = null;
      for (const h of things) {
        if (b.hits.has(h.id) || (b.cageOnly && h.kind !== 'cage')) continue;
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
        this._host.onHit(best.h, b, best.off, px, py);
        b.x = px;
        b.y = py;
        if (b.pierce > 0) b.pierce--;
        else if (b.ricochets > 0 && this._ricochet(b, things)) b.ricochets--;
        else b.alive = false;
      } else {
        b.x += dx;
        b.y += dy;
        b.left -= step;
        if (b.left <= 0.5) b.alive = false;
      }
      this.onStep?.(b.prevX, b.prevY, b.x, b.y, b.angle, b.size);
      if (!b.alive) this.onLand?.(b.x, b.y);
      this._draw(b);
    }
  }

  private _home(b: Bolt, things: readonly Hittable[], strength: number, dt: number): void {
    let bestAngle: number | null = null;
    let bestD = HOME_REACH;
    for (const h of things) {
      if (h.kind !== 'target' || b.hits.has(h.id)) continue;
      const d = Math.hypot(h.x - b.x, h.y - b.y) - h.r;
      if (d > bestD || d < 0) continue;
      const a = Math.atan2(h.y - b.y, h.x - b.x);
      let diff = a - b.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) > HOME_AHEAD) continue;
      bestD = d;
      bestAngle = a;
    }
    if (bestAngle !== null) b.angle = homeAngle(b.angle, bestAngle, strength, dt);
  }

  /** Sends the bolt on toward the nearest other target; false if none is near enough. */
  private _ricochet(b: Bolt, things: readonly Hittable[]): boolean {
    let best: Hittable | null = null;
    let bestD = RICOCHET_RANGE;
    for (const h of things) {
      if (h.kind !== 'target' || b.hits.has(h.id)) continue;
      const d = Math.hypot(h.x - b.x, h.y - b.y);
      if (d < bestD) {
        bestD = d;
        best = h;
      }
    }
    if (!best) return false;
    b.angle = Math.atan2(best.y - b.y, best.x - b.x);
    b.left = bestD + BOLT_OVERSHOOT;
    return true;
  }

  private _draw(b: Bolt): void {
    if (!b.alive) {
      b.img.setVisible(false);
      return;
    }
    const s = BAKED_SCALE * b.size * 0.85;
    b.img
      .setPosition(b.x, b.y)
      .setRotation(b.angle)
      .setScale(s * STRETCH, s);
  }

  /** Hides every bolt (the boss intro and the results). */
  clear(): void {
    for (const b of this._bolts) {
      b.alive = false;
      b.img.setVisible(false);
    }
  }

  destroy(): void {
    for (const b of this._bolts) b.img.destroy();
  }
}
