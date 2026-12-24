/**
 * Drives the launcher's name through the moment (`name/NameMark.ts`, in place of the blue pill
 * ribbon): baked when the bar passes 90% or at READY (never in the reveal's frame), slammed in at
 * REVEAL under the launcher held up, riding with it, shrinking to its dock during the dive and docked
 * at the catch. Never shown while a villain is out; gone at once when his warning begins or a heart is
 * lost.
 */

import type Phaser from 'phaser';

import { rarityHex } from '../../../ui/gunRarity';
import { view } from '../../../utils/view';
import { RIG_HEIGHT_SHARE, RIG_HEIGHT_SHARE_UPRIGHT } from '../../show/rig/rigRules';
import { activeJeopardy } from '../jeopardy/jeopardyRuntime';
import { launcherDef } from '../launchers/launcherDefs';
import { launcherName } from '../launchers/art/launcherLook';
import type { LauncherPrize } from '../prize/LauncherPrize';
import type { ScenePieces } from '../sceneHosts';
import { PowerChip } from './chip/PowerChip';
import { NAME } from './name/name.data';
import { NameMark } from './name/NameMark';
import { nameColour, nameToBake } from './name/nameRules';
import { fieldNow } from './openStage';
import type { WarmView } from './ReadyGate';
import { OPEN } from './unlock.data';
import { rarityRank } from '../shop/launcherEconomy';
import { tagDock } from './unlockPlace';
import { hudRects } from '../hud/hudLayout';

/** Half the launcher's width, as a share of its height, when its fork is not marked. */
const RIG_HALF_WIDTH_SHARE = 0.3;
const FORK_PAD_PX = 30;
/** The name keeps this far above the launcher's top. */
const RIG_TOP_PAD_PX = 6;
/** With no HUD box over it, the name keeps this far under the view's top. */
const HUD_TOP_PAD_PX = 20;

export class NameDriver {
  private readonly _mark: NameMark;
  /** The upgrade chip under the name from the catch (`chip/PowerChip.ts`). */
  private readonly _chip: PowerChip;
  private _due: { id: string; rank: number; colour: number } | null = null;
  private _hearts = -1;
  private _bossOut = false;

  constructor(
    scene: Phaser.Scene,
    private readonly _pieces: ScenePieces,
    private readonly _prize: LauncherPrize,
  ) {
    this._mark = new NameMark(scene);
    this._chip = new PowerChip(scene);
  }

  /** Shown now (the debug read-out). */
  get shown(): boolean {
    return this._mark.shown;
  }

  /** The name's view, for a chip that hangs under it. */
  get mark(): NameMark {
    return this._mark;
  }

  /** Bakes launcher `id`'s name now, if it is not baked yet. */
  prepare(id: string): void {
    const gun = launcherDef(id);
    if (gun && !this._mark.ready(id))
      this._mark.prepare(
        id,
        launcherName(id),
        rarityRank(id),
        nameColour(gun.rarity, rarityHex(gun.rarity)),
      );
  }

  /** OPEN: the name for `id` is due at REVEAL (none while a villain is out). */
  open(id: string, rank: number, colour: number): void {
    this._due = this._pieces.boss() ? null : { id, rank, colour };
    if (this._due) this.prepare(id);
  }

  /** REVEAL: it slams in under the picture held up. */
  reveal(): void {
    const due = this._due;
    const pose = this._prize.pose();
    if (!due || !pose) return;
    // The name slammed in is always the launcher being received (the bar's next may have moved on).
    this.prepare(due.id);
    this._mark.slam(pose, due.rank, due.colour);
  }

  /** The dive: to its dock. */
  dive(): void {
    this._mark.travel(this._dock(), this._dockScale(), OPEN.flyMs);
  }

  /** The catch: docked, and the chip under it says how much stronger it is than `oldId`. */
  caught(oldId: string): void {
    if (this._due) this._chip.start(oldId, this._due.id, this._due.colour);
    this._due = null;
    this._mark.dock(this._dock(), this._dockScale());
  }

  /** One frame of real time, ms; `gate`, the READY gate's view (the bar's share and the next launcher). */
  update(dtMs: number, gate?: WarmView): void {
    // Never while a moment is due: the bar's next launcher is already the one after it, and baking its
    // name then put the wrong name under the launcher received (artall, 2026-12-24).
    const bake = nameToBake(this._due?.id ?? null, gate);
    if (bake) this.prepare(bake);
    this._mark.room = this._room();
    const pose = this._prize.pose();
    if (pose && (pose.phase === 'pop' || pose.phase === 'held')) this._mark.ride(pose);
    const bossOut = this._pieces.boss() !== null;
    const hearts = activeJeopardy()?.health.hearts ?? -1;
    const lost = hearts >= 0 && this._hearts >= 0 && hearts < this._hearts;
    if ((bossOut && !this._bossOut) || lost) this._mark.hide();
    this._bossOut = bossOut;
    this._hearts = hearts;
    this._mark.update(dtMs);
    this._chip.update(dtMs, this._mark.chipAnchor());
  }

  /** The top of the launcher in Granny's hands (its muzzle or its fork tips, whichever is higher) and the HUD's bottom. */
  private _room(): { rigTop: number; hudBottom: number } {
    const rig = this._pieces.rig();
    const f = rig?.forks();
    const tops = [rig?.muzzle().y ?? view.bottom, f?.l.y ?? Infinity, f?.r.y ?? Infinity];
    // Only the HUD boxes under the name's width count (the middle of the top is free sideways).
    const x = this._prize.pose()?.x ?? view.centreX;
    const half = this._mark.width / 2;
    const under = hudRects(view)
      .map((r) => r.rect)
      .filter((r) => r.x < x + half && r.x + r.w > x - half);
    const hudBottom = Math.max(view.top + HUD_TOP_PAD_PX, ...under.map((r) => r.y + r.h));
    return { rigTop: Math.min(...tops) - RIG_TOP_PAD_PX, hudBottom };
  }

  private _dockScale(): number {
    const w = this._mark.width;
    const max = view.width - 2 * OPEN.edgePx;
    return Math.min(NAME.dockScale, w > 0 ? max / w : NAME.dockScale);
  }

  /** Where the name docks for the view and the launcher as they are now (where the ribbon docked). */
  private _dock(): { x: number; y: number } {
    const rig = this._pieces.rig();
    const m = rig?.muzzle() ?? { x: view.centreX, y: view.bottom };
    const f = rig?.forks();
    const share = view.portrait ? RIG_HEIGHT_SHARE_UPRIGHT : RIG_HEIGHT_SHARE;
    const half = view.height * share * RIG_HALF_WIDTH_SHARE;
    const rect = f
      ? { left: Math.min(f.l.x, f.r.x) - FORK_PAD_PX, right: Math.max(f.l.x, f.r.x) + FORK_PAD_PX }
      : { left: m.x - half, right: m.x + half };
    return tagDock(view, rect, fieldNow().playLine, this._mark.width * this._dockScale());
  }

  destroy(): void {
    this._mark.destroy();
    this._chip.destroy();
  }
}
