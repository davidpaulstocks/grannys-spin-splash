import { view } from '../../../utils/view';
import { KNOCK } from './damageFeel.data';
import { rigKnock, type KnockPose } from './damageFeelRules';

/** What a hit or a knock-out is doing to the rig's hands this frame (state only; the rig draws it). */
export class RigKnockState {
  private _at = -1e9;
  private _k = 0;
  private _side = 1;
  private _hit: KnockPose | null = null;
  private _slump = 0;
  private _slumpTo = 0;

  /** Something hit the hands: shoved down, tip toward `side` (-1 left, 1 right), wobble back. */
  knock(now: number, strength: number, side: number): void {
    this._at = now;
    this._k = strength;
    this._side = side < 0 ? -1 : 1;
  }

  /** A knocked-out Granny's hands sink (true) until she is back (false). */
  setSlump(on: boolean): void {
    this._slumpTo = on ? 1 : 0;
  }

  /** One frame: returns how far down (px) the hands are shoved. */
  step(now: number, fullHeight: number): number {
    this._hit = rigKnock(now - this._at, this._k);
    this._slump += (this._slumpTo - this._slump) * KNOCK.slumpEase;
    return (this._hit?.downPx ?? 0) + this._slump * fullHeight * KNOCK.slump;
  }

  /** The tilt (rad) this frame. */
  get tilt(): number {
    return (this._hit?.tiltRad ?? 0) * this._side;
  }

  /** The squash (0 to 1) this frame. */
  get squash(): number {
    return this._hit?.squash ?? 0;
  }
}

/** Where Granny's hands are on screen: part of the way up the picture that shows above the bottom edge. */
export function handsPoint(
  pivot: { x: number; y: number },
  fullHeight: number,
): { x: number; y: number } {
  const top = pivot.y - fullHeight;
  return { x: pivot.x, y: view.bottom - (view.bottom - top) * KNOCK.handsShare };
}
