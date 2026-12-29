/**
 * FIRST TEN SECONDS on the scene (`first10.data.ts`): wave 1 is on screen from frame 0 while the
 * villain's warning waits off stage; the first throws chain wide, each stamped chain raises a gold
 * multiplier; the first level-up (held to about 4 s) starts a 6 s power surge with a ring round her
 * hands; wave 1's last few are washed away at once with a slow-mo and a coin rain; then the villain
 * snatches the singer (the cold open, hurried) and wave 2 follows. Built by `attachFirst10` once a
 * session for a first-ever player's Garden; it stops itself when the warning has played.
 */

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { lightFx } from '../../../systems/lightFx';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { LendRing } from '../lend/LendRing';
import { LEND, LEND_RING } from '../lend/lend.data';
import { levelNow } from '../level/levelState';
import { LevelWash } from '../level/LevelWash';
import { levelBadgeUp, setOpenDeferred, setStampUp } from '../level/levelBadgeGate';
import type { ScenePieces } from '../sceneHosts';
import { CALM_FIRST10 } from '../calm/calm.data';
import { pick } from '../calm/calmRules';
import { FIRST10 } from './first10.data';
import {
  chainBoost,
  megaThrow,
  quietAt,
  refillDue,
  stampCoins,
  stampGold,
  stampMult,
  stampable,
  villainDue,
  wowDue,
} from './first10Rules';
import { first10Begin, first10Stop, setFirst10Frame } from './first10State';
import { First10Stamp } from './First10Stamp';

/** The cold open as this sees it (`ColdOpen.defer` / `go`). */
export interface DeferredOpen {
  readonly deferred: boolean;
  readonly holdsWaves: boolean;
  holdWaves(on: boolean): void;
  go(): void;
}

/** The villain from second 0 as this sees it (`OpeningStory`). */
export interface OpeningPayoff {
  readonly begun: boolean;
  readonly released: boolean;
  payoff(hold: { holdWaves(on: boolean): void }): void;
}

/** What it reads of the scene. */
export interface First10Scene {
  readonly pieces: ScenePieces;
  open(): DeferredOpen | null;
  /** Wave 1's beat: its number, what it has thrown of its quota. */
  stage(): { wave: number; phase: string; thrown: number; quota: number };
  /** The villain from second 0 (`opening/`): when set, wave 1's end plays his payoff instead of the warning. */
  readonly story?: OpeningPayoff | null;
  /** Throws `n` more of wave 1's own kinds now, counted by the wave (it stays open until they are gone). */
  refill(n: number, holdMs: number): void;
}

export class First10 {
  private _t = 0;
  private _shotsSeen = 0;
  private _lastMegaAt = -Infinity;
  private _surgeUntil = 0;
  private _levelUpAt: number | null = null;
  private _tierSet = false;
  private _level = levelNow();
  private _stamps = 0;
  private _clearedAt: number | null = null;
  private _wowDone = false;
  private _refillAt = -Infinity;
  private _ownShotAt = -Infinity;
  private _villainGone = false;
  private _over = false;
  private readonly _stamp: First10Stamp;
  private readonly _ring: LendRing;
  private readonly _wash: LevelWash;

  constructor(private readonly _s: First10Scene) {
    const scene = _s.pieces.scene;
    this._stamp = new First10Stamp(scene);
    this._ring = new LendRing(scene);
    this._wash = new LevelWash(_s.pieces);
    first10Begin((links, x, y) => this._chainEnded(links, x, y));
  }

  /** Done, its last stamp gone too. */
  get over(): boolean {
    return this._over && !this._stamp.busy;
  }

  /** One frame: `dtMs` real ms. */
  update(dtMs: number): void {
    this._stamp.update(dtMs);
    setStampUp(this._stamp.busy);
    if (this._over) return;
    const p = this._s.pieces;
    const st = p.state;
    this._t += dtMs;
    const t = this._t;
    this._wash.update(dtMs);
    // The MEGA throws: each of the first few is noted as it leaves.
    if (st.ownShots > this._shotsSeen) {
      if (megaThrow(this._shotsSeen, t)) this._lastMegaAt = t;
      this._ownShotAt = t;
      this._shotsSeen = st.ownShots;
    }
    this._levelWatch(t);
    this._surge(t, dtMs);
    this._wowWatch(t);
    this._villainWatch(t);
    const boost = chainBoost({
      t,
      shots: this._shotsSeen,
      lastMegaShotAt: this._lastMegaAt,
      surgeUntil: this._surgeUntil,
    });
    setFirst10Frame(boost, quietAt(t, this._villainGone));
    if (
      t >= pick(FIRST10.endMs, CALM_FIRST10.endMs) ||
      (this._villainGone && t >= FIRST10.quietMs && t >= this._surgeUntil)
    )
      this._stop();
  }

  /** The first level-up has been given: the surge begins. */
  private _levelWatch(t: number): void {
    const now = levelNow();
    if (now > this._level && this._surgeUntil === 0) {
      this._surgeUntil = t + pick<number>(FIRST10.surge.ms, 1);
      this._levelUpAt = t;
      audioOrchestra.accent('full', 5);
    }
    this._level = now;
  }

  /** While the surge runs: the shot's power tier is held up and a ring of pips drains round her hands. */
  private _surge(t: number, dtMs: number): void {
    const st = this._s.pieces.state;
    const left = Math.max(0, this._surgeUntil - t);
    if (left > 0 && st.lendTier < FIRST10.surge.tier) {
      st.lendTier = FIRST10.surge.tier;
      this._tierSet = true;
    } else if (left <= 0 && this._tierSet) {
      st.lendTier = 0;
      this._tierSet = false;
    }
    const m = this._s.pieces.fire().host.muzzle();
    const scaled = (left / FIRST10.surge.ms) * LEND.ms;
    this._ring.update(dtMs, m.x, m.y + LEND_RING.handsBelowMuzzlePx, scaled);
  }

  /** Wave 1 nearly done: the last few wash away at once. */
  private _wowWatch(t: number): void {
    const p = this._s.pieces;
    const g = this._s.stage();
    const over = g.wave > 1 || (g.wave === 1 && g.phase !== 'run' && g.phase !== 'intro');
    if (over && this._clearedAt === null && this._wash.pending === 0) this._clearedAt = t;
    const alive = p
      .field()
      .count((x) => !x.isBoss && x.def.kind !== 'singer' && x.state === 'live');
    if (refillDue(t, this._refillAt, g.wave, g.phase, g.thrown, g.quota, alive)) {
      this._refillAt = t;
      this._s.refill(FIRST10.refill.burst, Math.max(0, FIRST10.refill.untilMs - t));
    }
    if (!wowDue(t, g.wave, g.thrown, g.quota, alive, this._wowDone)) return;
    this._wowDone = true;
    const b = p.bounds();
    const cx = view.centreX;
    const cy = b.top + (b.bottom - b.top) * 0.45;
    this._wash.start(cx, cy, 0);
    const w = FIRST10.wow;
    p.state.slowMs = w.slowMs;
    p.state.slowScale = w.slowScale;
    audioOrchestra.accent('combo', 5);
    const drops = lightFx() ? Math.round(w.rain / 2) : w.rain;
    for (let i = 0; i < drops; i++) {
      const x = view.left + view.width * ((i + 0.5) / drops);
      p.fx().coins(x, b.top + 20 + (i % 3) * 30, 1, 0);
    }
    p.hits().pay(w.rainGold, cx, cy, false);
    p.fx().ring(cx, cy, 3, COLOUR.sunnyGold);
  }

  /** The villain's warning, once wave 1 has been cleared (or at the latest time). */
  private _villainWatch(t: number): void {
    const open = this._s.open();
    setOpenDeferred(open?.deferred ?? false);
    if (!open) {
      this._villainGone = true;
      return;
    }
    const story = this._s.story;
    if (story?.released) {
      // His payoff has let wave 2 go; the warning itself stays put off for good.
      this._villainGone = true;
      return;
    }
    if (open.deferred) {
      // Wave 1 is over: nothing more is thrown until he has been.
      if (this._clearedAt !== null && !story?.begun) open.holdWaves(true);
      // A level-up's badge on its way into the launcher finishes first (under 1.2 s).
      const due = villainDue(t, this._clearedAt, this._wash.pending > 0, this._levelUpAt);
      if (due && !levelBadgeUp() && !story?.begun) {
        if (story) story.payoff(open);
        else open.go();
      }
      return;
    }
    if (!open.holdsWaves) this._villainGone = true;
  }

  /** A chain ended: in the first seconds a long enough one stamps the next multiplier, pays and rains coins. */
  private _chainEnded(links: number, x: number, y: number): void {
    // Only the player's own throws are stamped (never the idle lure's).
    if (this._over || !stampable(links, this._t, this._t - this._ownShotAt)) return;
    const p = this._s.pieces;
    this._stamps++;
    const mult = stampMult(this._stamps);
    const gold = p.hits().pay(stampGold(links, mult), x, y, false);
    p.fx().coins(x, y, stampCoins(mult, lightFx()), 0);
    this._stamp.show(x, y, mult, gold);
    p.fx().kick(links >= FIRST10.stamp.bigLinks);
    if (links >= FIRST10.stamp.bigLinks)
      p.state.freezeMs = Math.max(p.state.freezeMs, FIRST10.stamp.hitStopMs);
    audioOrchestra.accent('combo', Math.min(5, mult - 1));
  }

  private _stop(): void {
    if (this._over) return;
    this._over = true;
    if (this._tierSet) this._s.pieces.state.lendTier = 0;
    this._tierSet = false;
    this._ring.update(0, 0, 0, 0);
    setOpenDeferred(false);
    first10Stop();
  }

  destroy(): void {
    this._stop();
    setStampUp(false);
    this._stamp.destroy();
    this._ring.destroy();
  }
}
