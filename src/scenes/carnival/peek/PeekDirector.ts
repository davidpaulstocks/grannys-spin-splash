/** Hide and splash on the running Garden: small creatures come in behind the bush, the hedge or the tree, stir the leaves, step out, stand there and duck back, then try another. Kept by the cover (`Occluders`), which knows where the leaves are. */

import { MID } from '../../../r3d/project';
import { canHide } from '../../../r3d/diorama/cover/CoverState';
import { BEHIND_DEPTH, CAN } from '../../../r3d/diorama/occluder.data';
import { inLeaves, type Cover } from '../../../r3d/diorama/occluderRules';
import type { CoverFlats } from '../../../r3d/diorama/CoverFlats';
import { gardenSound } from '../../../audio/garden/gardenSound';
import { view } from '../../../utils/view';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalTarget } from '../CarnivalTarget';
import { BOLT_OVERSHOOT } from '../carnival.data';
import { COVER_HIT } from './peek.data';
import type { Bolt } from '../controls/fire.types';
import { depthFire } from '../depthfire/DepthFire';
import { isFrozen, setHide, setPosted } from '../launchers/payloads/creatureHold';
import { leavesOver } from '../onebomb/veil';
import { coverFeedbackOn, setHiding } from './coverFeedback';
import { hideable } from './hideable';
import {
  canHit,
  coverFor,
  newPeeker,
  outShare,
  peekPose,
  peekShare,
  planFor,
  sidesOf,
  stepPeek,
  tellOut,
  type PeekPlan,
  type PeekSide,
  type Peeker,
} from './peekRules';

interface Player {
  readonly p: Peeker;
  readonly plan: PeekPlan;
  at: string;
  side: PeekSide;
  /** In the open for this long this time (the read-out). */
  seenMs: number;
}

/** One first seen younger than this has only now come on. */
const NEW_S = 0.7;
/** Drawn here in the open (`CarnivalTarget`'s own depth). */
const OPEN_DEPTH = 10;
const DROPS = 5;

export class PeekDirector {
  private readonly _all = new Map<CarnivalTarget, Player>();
  private readonly _asked = new WeakSet<CarnivalTarget>();
  private readonly _wet = new WeakSet<Bolt>();
  private readonly _marked = new Map<string, number>();
  private _covers: readonly Cover[] = [];
  /** The near floor (screen y): nobody hides behind a flat nearer than this. */
  private _floorY = Infinity;
  /** For the read-out: how many played, came out, slipped away, bombs on empty leaves, and every turn in the open. */
  private readonly _log = { played: 0, out: 0, gone: 0, plops: 0, windows: [] as number[] };

  constructor(private readonly _flats: CoverFlats) {}

  state(): unknown {
    return {
      ...this._log,
      now: [...this._all].map(([t, o]) => ({
        id: t.id,
        at: o.at,
        side: o.side,
        phase: o.p.phase,
        solid: t.solid,
        x: t.x,
        y: t.y,
      })),
    };
  }

  /** `inRound`: the wave being played, 0 while nobody new may start. */
  step(
    covers: readonly Cover[],
    list: readonly CarnivalTarget[],
    inRound: number,
    dt: number,
    floorY = Infinity,
  ): void {
    this._covers = covers;
    this._floorY = floorY;
    for (const t of list) {
      if (this._asked.has(t)) continue;
      this._asked.add(t);
      if (inRound > 0 && t.m.age < NEW_S && hideable(t)) this._ask(t, inRound);
    }
    for (const [t, o] of this._all) this._play(t, o, dt);
    setHiding(
      [...this._all.values()]
        .filter((o) => o.p.phase === 'hidden' || o.p.phase === 'tell' || o.p.phase === 'duck')
        .map((o) => o.at),
    );
  }

  private _taken(but?: CarnivalTarget): Set<string> {
    return new Set([...this._all].filter(([t]) => t !== but).map(([, o]) => o.at));
  }

  private _ask(t: CarnivalTarget, inRound: number): void {
    if (!CAN.emerge.includes(t.def.behaviour) || Math.random() >= peekShare(inRound)) return;
    const c = coverFor(
      this._covers.filter((k) => canHide(k.id) && MID.y + k.y <= this._floorY),
      this._taken(),
      null,
      null,
      Math.random(),
    );
    if (!c) return;
    this._log.played++;
    const o = {
      p: newPeeker(),
      plan: planFor(inRound),
      at: c.id,
      side: 'over',
      seenMs: 0,
    } as Player;
    this._all.set(t, o);
    setPosted(t, true);
    t.m.entered = true;
    t.image.setDepth(BEHIND_DEPTH);
    this._turn(t, o, c);
    this._put(t, o, c);
  }

  /** Which way it comes out this time: never the same way twice running, when there is a choice. */
  private _turn(t: CarnivalTarget, o: Player, c: Cover): void {
    const sides = sidesOf(c, t.size, view.width / 2);
    const other = sides.filter((s) => s !== o.side || o.p.trip === 0);
    const from = other.length > 0 ? other : sides;
    o.side = from[Math.floor(Math.random() * from.length)] ?? 'over';
    // It looks the way it goes; over the top, toward the middle.
    const dir = o.side === 'over' ? -Math.sign(c.x || 1) : o.side === 'left' ? -1 : 1;
    t.m.vx = dir * Math.max(30, Math.abs(t.m.vx));
  }

  private _play(t: CarnivalTarget, o: Player, dt: number): void {
    const c = this._covers.find((k) => k.id === o.at);
    if (!c || !t.alive || t.state !== 'live') return this._free(t);
    if (!isFrozen(t) && stepPeek(o.p, o.plan, dt, this._chased(t))) this._began(t, o);
    if (o.p.phase === 'gone') return this._leave(t);
    if (canHit(o.p)) o.seenMs += dt;
    this._put(t, o, this._covers.find((k) => k.id === o.at) ?? c);
  }

  private _began(t: CarnivalTarget, o: Player): void {
    const { phase, trip } = o.p;
    if (phase === 'tell') this._flats.rustle(o.at as Cover['id'], 0.55);
    if (phase === 'emerge') this._flats.rustle(o.at as Cover['id'], 0.9);
    if (phase === 'exposed') this._log.out++;
    if (phase !== 'hidden') return;
    this._log.windows.push(Math.round(o.seenMs));
    o.seenMs = 0;
    if (trip >= o.plan.trips) return;
    const next = coverFor(
      this._covers.filter((k) => canHide(k.id) && MID.y + k.y <= this._floorY),
      this._taken(t),
      o.at,
      null,
      Math.random(),
    );
    if (!next) return;
    o.at = next.id;
    this._turn(t, o, next);
  }

  private _put(t: CarnivalTarget, o: Player, c: Cover): void {
    // Said every frame: a change of blaster lets every hold go, and a bomb would then lead one that stands still.
    setPosted(t, true);
    const at = peekPose(c, o.side, t.size, outShare(o.p, tellOut(c, o.side, t.size)));
    // A little life while it stands there.
    const bob = o.p.phase === 'exposed' ? Math.sin(o.p.ms / 170) * t.size * 0.025 : 0;
    t.m.x = MID.x + at.x;
    t.m.y = MID.y + at.y + bob;
    setHide(t, { x: 0, y: 0, covered: !canHit(o.p) });
    t.place();
  }

  /** A bomb is in the air for it. */
  private _chased(t: CarnivalTarget): boolean {
    for (const [b, f] of depthFire.live?.flights ?? [])
      if (b.alive && f.chase?.id === t.id) return true;
    return false;
  }

  private _free(t: CarnivalTarget): void {
    this._all.delete(t);
    setPosted(t, false);
    setHide(t, null);
    if (t.alive) t.image.setDepth(OPEN_DEPTH);
  }

  /** It has slipped away behind the leaves: let go past the side, unseen. */
  private _leave(t: CarnivalTarget): void {
    this._log.gone++;
    this._free(t);
    t.m.x = MID.x + (Math.sign(t.m.vx) || 1) * (view.width / 2 + t.size * 2 + 200);
    t.m.leaving = true;
    t.place();
  }

  /** Water that comes down on leaves with nobody out there: they shake, a plop, a few drops, and no harm. */
  splash(bolts: readonly Bolt[], fx: CarnivalFx | undefined): void {
    for (const b of bolts) {
      // Bolts are pooled: one that has landed is dry again for its next throw.
      if (!b.alive) this._wet.delete(b);
      if (!b.alive || b.held || this._wet.has(b)) continue;
      const over = leavesOver(b);
      if (over) {
        // One bomb a throw: a miss behind the leaves stirs them; its own splash is on the lawn there.
        this._wet.add(b);
        this._log.plops++;
        this._flats.rustle(over.id as Cover['id'], 1.2);
      }
      if (b.high) continue;
      const c = this._covers.find((o) => inLeaves(o, b.x - MID.x, b.y - MID.y));
      if (!c || depthFire.live?.flights.get(b)?.chase?.id) continue;
      const on = Math.max(0, b.left - (b.exact ? 0 : BOLT_OVERSHOOT));
      const x = b.x - MID.x + Math.cos(b.angle) * on;
      if (!inLeaves(c, x, b.y - MID.y + Math.sin(b.angle) * on)) continue;
      this._wet.add(b);
      b.left = Math.min(b.left, 1);
      this._log.plops++;
      const blocked = coverFeedbackOn() && this._hidingAt(c.id);
      this._flats.rustle(c.id, blocked ? COVER_HIT.shake : 1.2);
      fx?.splash(b.x, b.y, blocked ? COVER_HIT.drops : DROPS * 2, blocked ? 1.2 : 0.8);
      if (blocked) this._mark(c, fx);
      gardenSound.plop();
    }
  }

  private _hidingAt(id: string): boolean {
    for (const o of this._all.values())
      if (o.at === id && (o.p.phase === 'hidden' || o.p.phase === 'tell' || o.p.phase === 'duck'))
        return true;
    return false;
  }

  /** The leaves took the hit: a knock, and a word that somebody is hiding there (not again for a while). */
  private _mark(c: Cover, fx: CarnivalFx | undefined): void {
    const now = performance.now();
    if (now - (this._marked.get(c.id) ?? -1e9) < COVER_HIT.markGapMs) return;
    this._marked.set(c.id, now);
    fx?.float(MID.x + c.x, MID.y + c.y - c.ry, 'Hiding!', '#F5F2E8', false);
    gardenSound.plop();
  }

  destroy(): void {
    for (const t of [...this._all.keys()]) this._free(t);
  }
}
