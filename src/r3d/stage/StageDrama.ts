/** Watches the Carnival for what should move the stage's eye (a pull and its release, a bomb landing, a creature popped, the boss's arrival, blows and fall) and turns it into kicks for the pure rules. Reads the scene only; nothing it does reaches the game. */

import type Phaser from 'phaser';

import { lowFeel } from '../../systems/feelTier';
import { setDebugHook } from '../../utils/debugHook';
import type { TargetField } from '../../scenes/carnival/TargetField';
import { dollyNow } from '../CamRig';
import { CAM } from '../r3d.data';
import {
  capDrama,
  kick,
  newDrama,
  stepDrama,
  type BossPhase,
  type Drama,
  type DramaState,
} from './dramaRules';
import { DRAMA } from './stage3d.data';
import { SHOT, v4camOn } from './shot.data';
import { newShots, startEntry, startOrbit, stepShots, type ShotState } from './shotRules';
import { takePunches } from './stagePunch';
import { isGloating } from '../../scenes/carnival/win/loss/gloatHook';

interface Inside {
  readonly _field?: TargetField;
  readonly _fire?: { readonly _bolts?: readonly { readonly alive: boolean }[] } | null;
  readonly _boss?: { readonly state: string; readonly hp: number } | null;
  readonly _cage?: { readonly bursting: boolean } | null;
  readonly _freed?: { readonly active: boolean } | null;
  readonly _placeId?: string;
}

const PHASE: Record<string, BossPhase> = { intro: 'intro', fight: 'fight' };

export class StageDrama {
  private readonly _s: DramaState = newDrama();
  private _peak = 0;
  private _bolts = 0;
  private _alive = 0;
  private _hp = -1;
  private _state = '';
  private _bossAgeS = 0;
  private readonly _shots: ShotState = newShots();
  private _bursting = false;
  private _place: string | undefined;
  private _side = 1;
  private _forced = '';
  private readonly _since = { pop: 1e9, land: 1e9, hit: 1e9 };

  /** Test hook (`__stage3d.hold`): the eye is held at this extra slide and dolly instead, to see the stage's edges. */
  hold: Drama | null = null;

  constructor(private readonly _scene: Phaser.Scene) {
    takePunches();
    setDebugHook('__stage3d', this);
  }

  /** Test hook: runs a set piece on demand (`__stage3d.debugShot('entry' | 'orbit' | 'gloat' | 'win' | 'off')`). */
  debugShot(name: string): void {
    this._forced = name === 'gloat' ? 'gloat' : name === 'win' ? 'win' : '';
    if (name === 'entry') startEntry(this._shots);
    if (name === 'orbit') startOrbit(this._shots);
  }

  /** The eye's extra slide and dolly for this frame, on top of `base` (shares of its distance). */
  step(dtMs: number, base: { x: number; y: number; dolly: number }): Drama {
    const me = this._scene as unknown as Inside;
    this._since.pop += dtMs;
    this._since.land += dtMs;
    this._since.hit += dtMs;
    const charge = Math.max(0, Math.min(1, dollyNow() / CAM.pullBack));
    this._release(charge);
    this._landings(me);
    this._pops(me);
    const phase = this._boss(me, dtMs);
    const out = stepDrama(
      this._s,
      { charge, base, phase, bossAgeS: this._bossAgeS, shake: !lowFeel() },
      dtMs,
    );
    if (this.hold) return capDrama(base, this.hold);
    if (!v4camOn()) return out;
    const more = this._shotsFor(me, charge, dtMs);
    return capDrama(base, { x: out.x + more.x, y: out.y + more.y, dolly: out.dolly + more.dolly });
  }

  /** V4: the set-piece shots (fly-in, gloat, cage-break orbit, win pull-back) and the punches the juice mailed in. */
  private _shotsFor(
    me: Inside,
    charge: number,
    dtMs: number,
  ): { x: number; y: number; dolly: number } {
    if (this._place !== undefined && me._placeId !== this._place) {
      startEntry(this._shots);
      this._side = -this._side;
    }
    this._place = me._placeId;
    const cage = me._cage?.bursting ?? false;
    if (cage && !this._bursting) startOrbit(this._shots);
    this._bursting = cage;
    for (const p of takePunches()) kick(this._s, p.name, p.strength);
    return stepShots(
      this._shots,
      {
        aiming: charge > 0.05,
        gloat: isGloating() || this._forced === 'gloat',
        win: (me._freed?.active ?? false) || this._forced === 'win',
        low: lowFeel(),
      },
      dtMs,
      this._side,
    );
  }

  /** A pull let go: the eye lunges in after the bomb, harder for a longer pull. */
  private _release(charge: number): void {
    this._peak = Math.max(this._peak, charge);
    if (this._peak > 0.2 && charge < this._peak * 0.55) {
      kick(this._s, 'release', 0.5 + this._peak * 0.5);
      this._peak = 0;
    } else if (charge < 0.04) this._peak = 0;
  }

  private _landings(me: Inside): void {
    const n = me._fire?._bolts?.filter((b) => b.alive).length ?? 0;
    if (n < this._bolts && this._since.land >= DRAMA.gapMs.land) {
      kick(this._s, 'land');
      this._since.land = 0;
    }
    this._bolts = n;
  }

  private _pops(me: Inside): void {
    const n = me._field ? me._field.list.filter((t) => t.alive).length : 0;
    if (n < this._alive && this._since.pop >= DRAMA.gapMs.pop && !me._boss) {
      const extra = this._alive - n - 1;
      if (v4camOn() && extra >= SHOT.bigPop.from - 1) {
        kick(this._s, 'bigPop', Math.min(1.4, 1 + extra * SHOT.bigPop.perExtra));
      } else kick(this._s, 'pop');
      this._since.pop = 0;
    }
    this._alive = n;
  }

  private _boss(me: Inside, dtMs: number): BossPhase {
    const b = me._boss;
    if (!b) {
      this._state = '';
      this._hp = -1;
      this._bossAgeS = 0;
      return 'none';
    }
    this._bossAgeS += dtMs / 1000;
    if (this._state === '') kick(this._s, 'bossArrive');
    if (this._hp >= 0 && b.hp < this._hp && this._since.hit >= DRAMA.gapMs.hit) {
      kick(this._s, 'bossHit');
      this._since.hit = 0;
    }
    if (b.state === 'defeat' && this._state !== 'defeat') kick(this._s, 'bossDefeat');
    this._hp = b.hp;
    this._state = b.state;
    return PHASE[b.state] ?? 'after';
  }
}
