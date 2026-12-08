/**
 * Beat 3 of the gun reveal and what follows it: POWER counting up, then (a second on) the reveal
 * closes by itself with the blaster equipped. There is no USE IT / Later choice and no preview of
 * a blaster not owned (both removed 2026-12-08).
 */

import { GUN_LADDER_DEFS } from '../../entities/gun/gun.data';
import type { GunDef } from '../../entities/gun/gun.types';
import { powerRatingAt } from '../../entities/gun/gunLevels';
import type { GunRevealConfig } from '../GunReveal';
import { showPower, type TagRow } from './RevealPanels';
import type { RevealCtx } from './RevealTracker';
import type { RevealTimeline } from './revealTiming';

/** What the ending needs from the reveal around it. */
export interface EndingHooks {
  /** False once the overlay has closed. */
  isOpen(): boolean;
  close(): void;
}

export class RevealEnding {
  constructor(
    private readonly _ctx: RevealCtx,
    private readonly _gun: GunDef,
    private readonly _tag: TagRow,
    private readonly _timeline: RevealTimeline,
    private readonly _hooks: EndingHooks,
  ) {}

  /** The owned gun's beat 3: POWER counting up, then (a second on) the reveal closes by itself with the blaster equipped. */
  startOwned(cfg: GunRevealConfig, instant: boolean): void {
    const { _ctx: ctx, _gun: gun } = this;
    const before = GUN_LADDER_DEFS.find((g) => g.id === cfg.previousGunId) ?? gun;
    showPower(
      ctx,
      this._tag,
      powerRatingAt(before, cfg.previousLevel ?? 1),
      powerRatingAt(gun, cfg.level ?? 1),
      instant,
    );
    ctx.tracker.delay(this._timeline.ownedCloseAt - this._timeline.beat3At, () => this.finish(cfg));
  }

  /** The blaster is the player's: equip it and close (a tap on SKIP does the same at once). */
  finish(cfg: GunRevealConfig): void {
    if (!this._hooks.isOpen()) return;
    cfg.onUse();
    this._hooks.close();
  }
}
