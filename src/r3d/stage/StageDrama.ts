/** Watches the Carnival for what should move the stage's eye (a pull and its release, a bomb landing, a creature popped, the boss's arrival, blows and fall) and turns it into kicks for the pure rules. Reads the scene only; nothing it does reaches the game. */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../config';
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

interface Inside {
  readonly _field?: TargetField;
  readonly _fire?: { readonly _bolts?: readonly { readonly alive: boolean }[] } | null;
  readonly _boss?: { readonly state: string; readonly hp: number } | null;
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
  private readonly _since = { pop: 1e9, land: 1e9, hit: 1e9 };

  /** Test hook (`__stage3d.hold`): the eye is held at this extra slide and dolly instead, to see the stage's edges. */
  hold: Drama | null = null;

  constructor(private readonly _scene: Phaser.Scene) {
    setDebugHook('__stage3d', this);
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
      { charge, base, phase, bossAgeS: this._bossAgeS, shake: !LOW_POWER },
      dtMs,
    );
    return this.hold ? capDrama(base, this.hold) : out;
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
      kick(this._s, 'pop');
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
