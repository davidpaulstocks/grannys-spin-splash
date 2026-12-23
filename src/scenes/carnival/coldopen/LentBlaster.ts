/**
 * The first prize's loan (strategy F4): for a few seconds Granny holds the best blaster, then the starter
 * is back in her hands. Not when launchers are won (`prize`): the first padlock hands over one for keeps,
 * and a third blaster in the first quarter-minute only raised "which one is mine?" (docs/CARNIVAL_VERB_DESIGN.md, V8).
 */

import type Phaser from 'phaser';

import { GUN_DEFS } from '../../../entities/gun/gun.data';
import { view } from '../../../utils/view';
import { BarrelRig } from '../../show/rig/BarrelRig';
import { rigKindFor } from '../../show/rig/rigRules';
import { ART } from '../carnivalArt';
import type { CarnivalState } from '../carnivalState';
import { prizeOn } from '../verb/verbArms';
import { PRIZE } from './coldOpen.data';
import { lendLeftMs } from './coldOpenRules';

export interface LendHost {
  readonly scene: Phaser.Scene;
  readonly state: CarnivalState;
  /** The equipped blaster, and the rig that shows it. */
  readonly gunId: string;
  rig(): BarrelRig | null;
  setRig(r: BarrelRig | null): void;
}

export class LentBlaster {
  private _startedAt: number | null = null;
  private _nowMs = 0;
  private _bar: Phaser.GameObjects.Image | null = null;
  private _over = false;
  /** Launchers are won: nothing is lent, and no gift drifts in to start a loan. */
  private readonly _off = prizeOn();

  constructor(private readonly _h: LendHost) {}

  /** True once the loan has begun, or when there is none to begin (so nothing waits for it). */
  get started(): boolean {
    return this._off || this._startedAt !== null;
  }

  get active(): boolean {
    return this._startedAt !== null && !this._over;
  }

  /** The prize is popped: the blaster is lent (the power tier at once, the rig's picture if it has loaded). */
  start(): void {
    if (this._off || this._startedAt !== null) return;
    this._startedAt = this._nowMs;
    const h = this._h;
    h.state.lendTier = PRIZE.lendTier;
    const gun = GUN_DEFS.find((g) => g.id === PRIZE.lendGunId);
    const kind = rigKindFor(gun?.rarity ?? 'titan');
    if (BarrelRig.ready(h.scene, kind, PRIZE.lendGunId)) {
      h.rig()?.destroy();
      h.setRig(new BarrelRig(h.scene, kind, PRIZE.lendGunId));
    }
    this._bar = h.scene.add
      .image(view.centreX, view.bottom - PRIZE.barHeightPx / 2, ART.dim)
      .setDepth(71)
      .setTintFill(PRIZE.barColour);
  }

  update(dtMs: number): void {
    this._nowMs += dtMs;
    if (this._startedAt === null || this._over) return;
    const left = lendLeftMs(this._startedAt, this._nowMs, PRIZE.lendMs);
    this._bar?.setDisplaySize((view.width * left) / PRIZE.lendMs, PRIZE.barHeightPx);
    if (left <= 0) this._end();
  }

  private _end(): void {
    this._over = true;
    const h = this._h;
    h.state.lendTier = 0;
    const gun = GUN_DEFS.find((g) => g.id === h.gunId);
    const kind = rigKindFor(gun?.rarity ?? 'common');
    if (BarrelRig.ready(h.scene, kind, h.gunId)) {
      h.rig()?.destroy();
      h.setRig(new BarrelRig(h.scene, kind, h.gunId));
    }
    this._bar?.destroy();
    this._bar = null;
  }

  destroy(): void {
    this._bar?.destroy();
    this._bar = null;
  }
}
