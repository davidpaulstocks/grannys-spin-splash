/**
 * The first prize's loan (strategy F4): for a few seconds Granny holds the best blaster, then the starter
 * is back in her hands. Not when launchers are won (`prize`): the first padlock hands over one for keeps,
 * and a third blaster in the first quarter-minute only raised "which one is mine?" (docs/CARNIVAL_VERB_DESIGN.md, V8).
 */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import { BarrelRig } from '../../show/rig/BarrelRig';
import { rigKindFor } from '../../show/rig/rigRules';
import { ART } from '../carnivalArt';
import type { CarnivalState } from '../carnivalState';
import { prizeOn } from '../verb/verbArms';
import { PRIZE } from './coldOpen.data';
import { lendLeftMs } from './coldOpenRules';
import { launcherDef } from '../launchers/launcherDefs';

export interface LendHost {
  readonly scene: Phaser.Scene;
  readonly state: CarnivalState;
  /** The equipped blaster, and the rig that shows it. */
  readonly gunId: string;
  rig(): BarrelRig | null;
  setRig(r: BarrelRig | null): void;
  /** Puts launcher `id`'s throw in her hands too (the boss loan changes what she fires, not only the picture). */
  equip?(id: string): void;
}

/** A loan other than the cold open's (the boss loan, `lend/`): its launcher, length and tier, and no bar of its own. */
export interface LendOptions {
  readonly gunId: string;
  readonly ms: number;
  readonly tier: number;
  /** Lent even with launchers won (`prize`): the boss loan is not owned, so it raises no "which one is mine?". */
  readonly force: boolean;
  /** No countdown bar along the bottom (the boss loan has its ring). */
  readonly noBar: boolean;
}

export class LentBlaster {
  private _startedAt: number | null = null;
  private _nowMs = 0;
  private _bar: Phaser.GameObjects.Image | null = null;
  private _over = false;
  /** Launchers are won: nothing is lent, and no gift drifts in to start a loan. */
  private readonly _off: boolean;
  private readonly _gunId: string;
  private readonly _ms: number;
  private readonly _tier: number;

  constructor(
    private readonly _h: LendHost,
    private readonly _o: LendOptions | null = null,
  ) {
    this._off = _o?.force ? false : prizeOn();
    this._gunId = _o?.gunId ?? PRIZE.lendGunId;
    this._ms = _o?.ms ?? PRIZE.lendMs;
    this._tier = _o?.tier ?? PRIZE.lendTier;
  }

  /** Ms of the loan left (0 when none is running). */
  get leftMs(): number {
    if (this._startedAt === null || this._over) return 0;
    return lendLeftMs(this._startedAt, this._nowMs, this._ms);
  }

  /** The launcher lent. */
  get gunId(): string {
    return this._gunId;
  }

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
    h.state.lendTier = this._tier;
    const gun = launcherDef(this._gunId);
    const kind = rigKindFor(gun?.rarity ?? 'titan');
    if (BarrelRig.ready(h.scene, kind, this._gunId)) {
      h.rig()?.destroy();
      h.setRig(new BarrelRig(h.scene, kind, this._gunId));
    }
    h.equip?.(this._gunId);
    if (this._o?.noBar) return;
    this._bar = h.scene.add
      .image(view.centreX, view.bottom - PRIZE.barHeightPx / 2, ART.dim)
      .setDepth(71)
      .setTintFill(PRIZE.barColour);
  }

  update(dtMs: number): void {
    this._nowMs += dtMs;
    if (this._startedAt === null || this._over) return;
    const left = lendLeftMs(this._startedAt, this._nowMs, this._ms);
    this._bar?.setDisplaySize((view.width * left) / this._ms, PRIZE.barHeightPx);
    if (left <= 0) this._end();
  }

  /** Ends the loan now: `restore` puts her own launcher back (false when another has already been put in her hands). */
  end(restore = true): void {
    if (this._startedAt === null || this._over) return;
    if (restore) this._end();
    else {
      this._over = true;
      this._h.state.lendTier = 0;
      this._bar?.destroy();
      this._bar = null;
    }
  }

  private _end(): void {
    this._over = true;
    const h = this._h;
    h.state.lendTier = 0;
    const gun = launcherDef(h.gunId);
    const kind = rigKindFor(gun?.rarity ?? 'common');
    if (BarrelRig.ready(h.scene, kind, h.gunId)) {
      h.rig()?.destroy();
      h.setRig(new BarrelRig(h.scene, kind, h.gunId));
    }
    h.equip?.(h.gunId);
    this._bar?.destroy();
    this._bar = null;
  }

  destroy(): void {
    this._bar?.destroy();
    this._bar = null;
  }
}
