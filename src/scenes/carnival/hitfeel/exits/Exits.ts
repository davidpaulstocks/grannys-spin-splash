/**
 * How every creature leaves (U9): when one is finished it goes by its class, posed on its own picture
 * once its hold is over, or goes splat on the glass. Only the picture is moved: the flight under it, what
 * it can knock and for how long, is the one it always had (`targetFlight.watchFlight`).
 */

import type Phaser from 'phaser';

import { featureOn } from '../../../../systems/featureSwitch';
import { feelTier, lowFeel } from '../../../../systems/feelTier';
import { COLOUR } from '../../../../utils/colour';
import { waterSound } from '../../../../audio/WaterSound';
import { view } from '../../../../utils/view';
import { actorSize } from '../../../../r3d/diorama/dioramaRules';
import { stillOf } from '../../../../r3d/creatures/portraits/stillSeam';
import type { CarnivalTarget } from '../../CarnivalTarget';
import type { CarnivalBoss } from '../../CarnivalBoss';
import type { TargetField } from '../../TargetField';
import { nearness } from '../../depth/depthRules';
import { IMPACT_TINT } from '../../impact/impact.data';
import { SOAK_GOLD } from '../../impact/soak.data';
import { watchFlight } from '../../targetFlight';
import { onImpact, onKill, type ImpactEvent } from '../hooks';
import { exitClassOf } from './exitClass';
import { exitLook, planExit, type ExitPlan } from './exitPaths';
import { letGo } from './exitSound';
import { splatsNow } from './glassRules';
import {
  EXITS,
  EXITS_ON,
  EXIT_MIN_SCALE,
  SPARKS,
  SPLAT_ON,
  TRAIL_SHARE,
  type ExitSpec,
} from './reactions.data';
import { ScreenSplat } from './ScreenSplat';
import { Sparks } from './Sparks';

/** The scene's own fields this reads (protected there). */
interface Probe {
  _field?: TargetField;
  _boss?: CarnivalBoss | null;
}

/** His lunge and his fast shot, kept to himself by `BossAttacks`. */
interface BigProbe {
  _big?: { readonly busy?: boolean };
}

export interface ExitFx {
  splash(x: number, y: number, n: number, power?: number, tint?: number): void;
}

const pan = (x: number): number =>
  Math.max(-1, Math.min(1, ((x - view.left) / view.width) * 2 - 1));

/** How many of the last exits the read-out keeps. */
const LOG_MOST = 40;

export class Exits {
  private readonly _on = featureOn('exits', EXITS_ON);
  private readonly _splatOn = featureOn('splat', SPLAT_ON);
  private readonly _p: Probe;
  private readonly _sparks: Sparks;
  readonly glass: ScreenSplat;
  private readonly _off: (() => void)[];
  /** The next one goes this way (a test link's sheets). */
  force: 'glass' | 'class' | null = null;
  /** Who went and how, newest last. */
  readonly log: string[] = [];

  constructor(
    scene: Phaser.Scene,
    private readonly _fx: () => ExitFx,
  ) {
    this._p = scene as unknown as Probe;
    this._sparks = new Sparks(scene);
    this.glass = new ScreenSplat(scene);
    this._off = [
      onKill((e) => e.t.scene === scene && this._killed(e)),
      onImpact((e) => e.t.scene === scene && this._hit(e)),
    ];
  }

  /** A boss is winding up, or something he threw is on its way to Granny. */
  private _danger(): boolean {
    const b = this._p._boss;
    if (!b || b.state !== 'fight') return false;
    const { _big } = b.atk as unknown as BigProbe;
    return b.atk.tell > 0 || _big?.busy === true || b.missiles.some((m) => m.on && m.threat);
  }

  /** A hit that did not finish it: the drop it lost throws a spark. */
  private _hit(e: ImpactEvent): void {
    const { t } = e;
    if (e.final || e.boss || !this._on || feelTier() === 'min' || t.maxHp + t.def.shield < 2)
      return;
    const wide = Math.min(t.size, 170) * SPARKS.drop;
    this._sparks.show(t.x, t.y - t.size * 0.62, wide, COLOUR.cloud, SPARKS.dropMs);
  }

  private _killed(e: ImpactEvent): void {
    const { t } = e;
    const f = this._p._field;
    if (!this._on || !f || t.isBoss) return;
    const cls = exitClassOf(t.def);
    if (cls === 'treat') return;
    const now = performance.now();
    const glass =
      this.force === 'glass' ||
      (this.force !== 'class' &&
        this._splatOn &&
        // Its model's still is not taken yet: it goes by its class, never as a painting of someone else.
        stillOf(t, 'splat') !== 'late' &&
        feelTier() !== 'min' &&
        !this.glass.busy &&
        splatsNow({
          bullseye: e.quality === 'bullseye',
          chain: e.chain,
          roll: Math.random(),
          sinceMs: now - this.glass.lastAt,
          danger: this._danger(),
        }));
    const flies = t.flightVelocity !== null;
    // One that would have swelled and gone where it stood is let go like the rest, and knocks nobody, as before.
    if (!flies) t.pop('flop', e.dx, e.dy);
    const flight = t.flightVelocity;
    if (!flight) return;
    const spec = EXITS[cls];
    const seconds = spec.seconds * (feelTier() === 'min' ? EXIT_MIN_SCALE : 1);
    watchFlight(flight, seconds, flies);
    t.exit = { tumble: spec.tumble };
    this.log.push(`${t.def.id}:${glass ? 'glass' : cls}`);
    if (this.log.length > LOG_MOST) this.log.shift();
    if (glass) this._toGlass(t, now);
    this._wear(
      t,
      planExit(cls, t.image.x, t.image.y, t.size, e.dx, e.dy, f.bounds),
      spec,
      seconds,
      glass,
    );
  }

  private _toGlass(t: CarnivalTarget, now: number): void {
    const f = this._p._field;
    if (!f) return;
    const waitMs = t.struck ? Math.max(0, t.struck.until - now) : 0;
    const s = stillOf(t, 'splat');
    this.glass.start(
      {
        ...(typeof s === 'string' ? { key: t.image.texture.key } : { key: s.key, frame: s.frame }),
        flip: t.image.flipX,
        x: t.image.x,
        y: t.image.y,
        size: t.size * actorSize(nearness(t.y, f.bounds)),
        tint: IMPACT_TINT,
        waitMs,
      },
      f.bounds,
      now,
    );
  }

  /** Poses its picture by `plan` from the moment its hold ends. */
  private _wear(
    t: CarnivalTarget,
    plan: ExitPlan,
    spec: ExitSpec,
    seconds: number,
    glass: boolean,
  ): void {
    const own = t.onPlace;
    const trail = t.onTrail;
    let went = false;
    let marked = glass || feelTier() === 'min';
    // Puffs only as it sets off: further on they would hide a body that is getting smaller.
    const puffs = seconds * TRAIL_SHARE;
    t.onTrail =
      trail && !glass && spec.tumble
        ? () => (t.flightVelocity?.t ?? puffs) < puffs && trail(t.image.x, t.image.y)
        : null;
    t.onPlace = (img) => {
      own?.(img);
      const at = t.flightVelocity?.t ?? 0;
      if (t.held || at <= 0) {
        // Its flight starts from its path, not from the lawn it was stood on: the picture stays where it was struck.
        img.setPosition(plan.x, plan.y);
        return;
      }
      if (!went) {
        went = true;
        if (!glass && plan.cls === 'balloon') letGo(plan.x, seconds);
      }
      const k = at / seconds;
      const o = exitLook(plan, k);
      img
        .setPosition(o.x, o.y)
        .setScale(img.scaleX * o.sx, img.scaleY * o.sy)
        .setRotation(o.rot)
        .setAlpha(o.alpha);
      if (glass) img.setVisible(false);
      if (marked || k < spec.mark.at) return;
      marked = true;
      this._mark(spec.mark.kind, o.x, o.y, t.size);
    };
  }

  private _mark(kind: ExitSpec['mark']['kind'], x: number, y: number, size: number): void {
    const few = lowFeel() ? 0.5 : 1;
    if (kind === 'twinkle') {
      this._sparks.show(x, y, Math.min(size, 170) * SPARKS.twinkle, SOAK_GOLD, SPARKS.twinkleMs);
      waterSound.impact('glass', pan(x), 0.25);
    } else if (kind === 'puff') this._fx().splash(x, y, Math.round(6 * few), 0.55, COLOUR.cloud);
    else if (kind === 'thud') {
      this._fx().splash(x, y + size * 0.2, Math.round(10 * few), 0.8, IMPACT_TINT);
      waterSound.impact('wood', pan(x), 0.5);
    } else this._fx().splash(x, y, Math.round(8 * few), 0.7, IMPACT_TINT);
  }

  /** One frame of `dt` real seconds. */
  update(dt: number): void {
    this._sparks.update(dt);
    if (this.glass.busy) this.glass.update(dt * 1000, this._danger());
  }

  destroy(): void {
    for (const off of this._off) off();
    this._sparks.destroy();
    this.glass.destroy();
  }
}
