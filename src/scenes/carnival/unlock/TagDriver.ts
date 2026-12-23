/**
 * Drives the ribbon through the moment (`UnlockTag`): it is made under the launcher held up once its
 * picture is up, rides with it, travels to its dock during the dive and docks at the catch. Never
 * shown while a villain is out; gone at once when his warning begins or a heart is lost.
 */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import { RIG_HEIGHT_SHARE, RIG_HEIGHT_SHARE_UPRIGHT } from '../../show/rig/rigRules';
import { activeJeopardy } from '../jeopardy/jeopardyRuntime';
import { tierIndexOf } from '../launchers/catalogRules';
import { launcherDef } from '../launchers/launcherDefs';
import type { LauncherPrize } from '../prize/LauncherPrize';
import type { ScenePieces } from '../sceneHosts';
import { fieldNow } from './openStage';
import { OPEN, TAG } from './unlock.data';
import { tagDock } from './unlockPlace';
import { UnlockTag } from './UnlockTag';

/** Half the launcher's width, as a share of its height, when its fork is not marked. */
const RIG_HALF_WIDTH_SHARE = 0.3;
const FORK_PAD_PX = 30;

export class TagDriver {
  private readonly _tag: UnlockTag;
  /** The launcher whose ribbon is due (made once its picture is up), with its rank and colour. */
  private _due: { id: string; rank: number; colour: number } | null = null;
  private _hearts = -1;
  private _bossOut = false;

  constructor(
    scene: Phaser.Scene,
    private readonly _pieces: ScenePieces,
    private readonly _prize: LauncherPrize,
  ) {
    this._tag = new UnlockTag(scene);
  }

  /** Shown now (the debug read-out). */
  get shown(): boolean {
    return this._tag.shown;
  }

  /** OPEN: the ribbon for `id` is due (none while a villain is out). */
  open(id: string, rank: number, colour: number): void {
    this._due = this._pieces.boss() ? null : { id, rank, colour };
  }

  /** The dive: to its dock. */
  dive(): void {
    this._tag.travel(this._dock(), OPEN.flyMs);
  }

  /** The catch: docked (a big moment's pips pop in). */
  caught(big = false): void {
    this._due = null;
    this._tag.dock(this._dock(), big);
  }

  /** One frame of real time, ms. */
  update(dtMs: number): void {
    const pose = this._prize.pose();
    const due = this._due;
    if (due && pose) {
      this._due = null;
      const gun = launcherDef(due.id);
      if (gun) this._tag.show(gun.name, tierIndexOf(due.id), due.colour, under(pose));
    }
    if (pose && (pose.phase === 'pop' || pose.phase === 'held')) this._tag.ride(under(pose));
    const boss = this._pieces.boss();
    const bossOut = boss !== null;
    const hearts = activeJeopardy()?.health.hearts ?? -1;
    const lost = hearts >= 0 && this._hearts >= 0 && hearts < this._hearts;
    if ((bossOut && !this._bossOut) || lost) this._tag.hide();
    this._bossOut = bossOut;
    this._hearts = hearts;
    this._tag.update(dtMs);
  }

  /** Where the ribbon docks for the view and the launcher as they are now. */
  private _dock(): { x: number; y: number } {
    const rig = this._pieces.rig();
    const m = rig?.muzzle() ?? { x: view.centreX, y: view.bottom };
    const f = rig?.forks();
    const share = view.portrait ? RIG_HEIGHT_SHARE_UPRIGHT : RIG_HEIGHT_SHARE;
    const half = view.height * share * RIG_HALF_WIDTH_SHARE;
    const rect = f
      ? { left: Math.min(f.l.x, f.r.x) - FORK_PAD_PX, right: Math.max(f.l.x, f.r.x) + FORK_PAD_PX }
      : { left: m.x - half, right: m.x + half };
    return tagDock(view, rect, fieldNow().playLine, this._tag.width);
  }

  destroy(): void {
    this._tag.destroy();
  }
}

/** The ribbon's centre, touching the lower edge of the picture held up. */
function under(p: { x: number; y: number; h: number }): { x: number; y: number } {
  return { x: p.x, y: p.y + p.h / 2 + TAG.heightPx / 2 };
}
