/**
 * The diorama's cover on the running Carnival: a bush and a tree in front of the painted world that
 * creatures come out from behind, duck behind and vanish behind. An act only adds an offset to where a
 * creature's own path has it (`creatureHold`), so waves, formations and pay go on as they were; while
 * the leaves hide it, water splashes the leaves instead.
 */

import Phaser from 'phaser';

import type { Bolt } from '../../scenes/carnival/controls/fire.types';
import { BOLT_OVERSHOOT } from '../../scenes/carnival/carnival.data';
import { COVER_PLACES } from '../worlds/stagePlaces.data';
import type { CarnivalFx } from '../../scenes/carnival/CarnivalFx';
import type { CarnivalTarget } from '../../scenes/carnival/CarnivalTarget';
import { isCovered, setHide } from '../../scenes/carnival/launchers/payloads/creatureHold';
import { hideable } from '../../scenes/carnival/peek/hideable';
import { PeekDirector } from '../../scenes/carnival/peek/PeekDirector';
import { peekOn } from '../../scenes/carnival/peek/peekRules';
import type { TargetField } from '../../scenes/carnival/TargetField';
import type { WaveDirector } from '../../scenes/carnival/waveDirector';
import { setDebugHook } from '../../utils/debugHook';
import { view } from '../../utils/view';
import { MID } from '../project';
import { wornCovers } from './cover/CoverState';
import { CoverFlats } from './CoverFlats';
import type { Stage } from './dioramaRules';
import {
  BEATS,
  BEHIND_DEPTH,
  FROM_WAVE,
  MAX_HIDDEN_MS,
  OCCLUDERS_ON,
  REACH,
  type CoverId,
} from './occluder.data';
import {
  actPose,
  coveredShare,
  coversFor,
  duckBehind,
  emergeFrom,
  inLeaves,
  isHidden,
  popsAt,
  vanishBehind,
  type ActKind,
  type Cover,
  type Mover,
} from './occluderRules';

interface Inside {
  readonly _field?: TargetField;
  readonly _director?: WaveDirector;
  readonly _boss?: unknown;
  readonly _fx?: CarnivalFx;
  readonly _fire?: { readonly _bolts: readonly Bolt[] } | null;
}
interface Act {
  readonly kind: ActKind;
  readonly at: CoverId;
  readonly order: number;
  readonly depth: number;
  ms: number;
  hiddenMs: number;
  popped: boolean;
  behind: boolean;
}

/** One first seen younger than this has only now come on. */
const NEW_S = 0.7;

export class Occluders {
  private readonly _flats: CoverFlats;
  /** Hide and splash, which takes the place of the acts below while it is on. */
  private readonly _peek: PeekDirector | null;
  private readonly _acts = new Map<CarnivalTarget, Act>();
  private readonly _lastDuck = new WeakMap<CarnivalTarget, number>();
  private readonly _seen = new WeakSet<CarnivalTarget>();
  private readonly _wet = new WeakSet<Bolt>();
  private _covers: readonly Cover[] = [];
  private _now = 0;
  private _readyAt = 0;
  private _group = { at: -Infinity, n: 0 };
  /** For the read-out only. */
  private readonly _count = { emerge: 0, duck: 0, vanish: 0, splashed: 0, longestMs: 0 };

  constructor(private readonly _scene: Phaser.Scene) {
    this._flats = new CoverFlats(_scene);
    this._peek = peekOn() ? new PeekDirector(this._flats) : null;
    setDebugHook('__occluders', () => ({
      ...this._count,
      now: [...this._acts].map(([t, a]) => ({
        id: t.id,
        kind: a.kind,
        ms: Math.round(a.ms),
        covered: isCovered(t),
        solid: t.solid,
        x: t.x,
        y: t.y,
      })),
      covers: this._covers,
      peek: this._peek?.state(),
    }));
  }

  get pictures(): CoverFlats['pictures'] {
    return this._flats.pictures;
  }

  step(s: Stage, eye: { x: number; y: number; z: number }, dtMs: number): void {
    const dt = Math.min(dtMs, 50);
    this._now += dt;
    // The camera's own moves are Phaser's to show: only the eye's slide parts a flat from the plane.
    const cam = this._scene.cameras.main;
    const midX = cam.midPoint.x - MID.x;
    const midY = MID.y - cam.midPoint.y;
    this._covers = wornCovers(coversFor(s, { x: eye.x - midX, y: eye.y - midY, z: s.d }));
    this._flats.step(this._covers, dt);
    const me = this._scene as unknown as Inside;
    const field = me._field;
    if (!field || !this._flats.ready) return;
    const d = me._director;
    const on = d && d.phase === 'waves' && !me._boss;
    if (this._peek) {
      this._peek.step(this._covers, field.list, on ? d.stage.inRound : 0, dt, field.lanes.bottom);
      return this._peek.splash(me._fire?._bolts ?? [], me._fx);
    }
    this._play(dt);
    const open = on && d.stage.wave >= FROM_WAVE && !d.approaching;
    for (const t of field.list) {
      const fresh = !this._seen.has(t);
      if (fresh) this._seen.add(t);
      if (open) this._offer(t, fresh);
    }
    this._splash(me._fire?._bolts ?? [], me._fx);
  }

  /** Whether `t` can be asked at all: small, plain, on its own, carrying nothing away. */
  private _free(t: CarnivalTarget): boolean {
    return hideable(t) && !this._acts.has(t);
  }

  private _offer(t: CarnivalTarget, fresh: boolean): void {
    if (!this._free(t)) return;
    const m: Mover = {
      x: t.m.x - MID.x,
      y: t.m.y - MID.y,
      behaviour: t.def.behaviour,
      vx: t.m.vx,
      size: t.size,
      entered: t.m.entered,
    };
    if (fresh && t.m.age < NEW_S) {
      const joins = this._now - this._group.at < REACH.groupMs && this._group.n < BEATS.groupMax;
      if (!joins && this._now < this._readyAt) return;
      const c = emergeFrom(this._covers, m, view.width);
      if (!c) return;
      if (!joins) this._group = { at: this._now, n: 0 };
      return this._start(t, 'emerge', c, this._group.n++);
    }
    const gone = vanishBehind(this._covers, m, view.width);
    if (gone) return this._start(t, 'vanish', gone, 0);
    if (this._now < this._readyAt) return;
    if (this._now - (this._lastDuck.get(t) ?? -Infinity) < REACH.againMs) return;
    const c = duckBehind(this._covers, m, view.width);
    if (!c) return;
    this._lastDuck.set(t, this._now);
    this._start(t, 'duck', c, 0);
  }

  private _start(t: CarnivalTarget, kind: ActKind, c: Cover, order: number): void {
    this._readyAt = this._now + REACH.coolMs;
    this._count[kind]++;
    this._acts.set(t, {
      kind,
      at: c.id,
      order,
      depth: t.image.depth,
      ms: 0,
      hiddenMs: 0,
      popped: false,
      behind: true,
    });
    t.image.setDepth(BEHIND_DEPTH);
    if (kind === 'emerge') this._flats.rustle(c.id, 0.5);
    this._pose(t, 0);
  }

  private _play(dt: number): void {
    for (const t of this._acts.keys()) this._pose(t, dt);
  }

  private _pose(t: CarnivalTarget, dt: number): void {
    const a = this._acts.get(t);
    const c = this._covers.find((o) => o.id === a?.at);
    if (!a || !c || !t.alive) return this._end(t);
    // Splashed: it goes from where it is, in front.
    if (t.state !== 'live') {
      t.image.setDepth(a.depth);
      this._acts.delete(t);
      return;
    }
    a.ms += dt;
    const own = { x: t.m.x - MID.x, y: t.m.y - MID.y };
    const p = actPose(a.kind, a.order, a.ms, own, c, t.size);
    if (!a.popped && a.ms >= (a.kind === 'vanish' ? BEATS.duck : popsAt(a.kind, a.order))) {
      a.popped = true;
      this._flats.rustle(a.at, 1);
    }
    if (p.done) return this._end(t, a.kind === 'vanish');
    const hidden = isHidden(c, p.x, p.y, t.size / 2);
    a.hiddenMs = hidden ? a.hiddenMs + dt : 0;
    this._count.longestMs = Math.max(this._count.longestMs, a.hiddenMs);
    setHide(t, { x: p.x - own.x, y: p.y - own.y, covered: hidden && a.hiddenMs < MAX_HIDDEN_MS });
    // Once clear of the leaves on its way out it is in front of them again.
    const out = a.popped && a.kind !== 'vanish' && a.ms > popsAt(a.kind, a.order) + BEATS.pop;
    if (a.behind && out && coveredShare(c, p.x, p.y, t.size / 2) === 0) {
      a.behind = false;
      t.image.setDepth(a.depth);
    }
    t.place();
  }

  /** The act is over; one that vanished is let go past the side it was making for. */
  private _end(t: CarnivalTarget, gone = false): void {
    const a = this._acts.get(t);
    this._acts.delete(t);
    setHide(t, null);
    if (!t.alive) return;
    if (a) t.image.setDepth(a.depth);
    if (gone) {
      t.m.x = MID.x + Math.sign(t.m.vx) * (view.width / 2 + t.size * 2 + 200);
      t.m.leaving = true;
    }
    t.place();
  }

  /** Water that comes down where something hides shakes the leaves, and stops there. */
  private _splash(bolts: readonly Bolt[], fx: CarnivalFx | undefined): void {
    for (const b of bolts) {
      if (!b.alive) {
        this._wet.delete(b);
        continue;
      }
      if (b.held || this._wet.has(b)) continue;
      const x = b.x - MID.x;
      const y = b.y - MID.y;
      const c = this._covers.find((o) => inLeaves(o, x, y));
      if (!c || ![...this._acts].some(([t, a]) => a.at === c.id && isCovered(t))) continue;
      const on = Math.max(0, b.left - (b.exact ? 0 : BOLT_OVERSHOOT));
      if (!inLeaves(c, x + Math.cos(b.angle) * on, y + Math.sin(b.angle) * on)) continue;
      this._wet.add(b);
      b.left = Math.min(b.left, 1);
      this._count.splashed++;
      this._flats.rustle(c.id, 1.2);
      fx?.splash(b.x, b.y, 8, 1);
    }
  }

  destroy(): void {
    this._peek?.destroy();
    for (const t of [...this._acts.keys()]) this._end(t);
    this._flats.destroy();
  }
}

export function occludersFor(scene: Phaser.Scene, place = 'garden'): Occluders | null {
  return OCCLUDERS_ON && COVER_PLACES.includes(place) ? new Occluders(scene) : null;
}
