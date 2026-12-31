/**
 * The stickers' brain (docs/CARNIVAL_PROGRESS_REWARDS_STRATEGY.md section 4): it hears what the game
 * already counts (a wave cleared, a chain, a heart won back, a run of splashes, a link of the villain's
 * hoard) and offers a sticker for it; the queue (`stickerRules.ts`) lets one show at a time with gaps,
 * never while the stage is taken, and drops one that waited too long. A line for each goes to the
 * console (`[progress] sticker <kind>`), which a playtest recording keeps.
 */

import Phaser from 'phaser';

import { onMilestone, type Milestone } from '../../../../systems/milestones';
import { COLOUR } from '../../../../utils/colour';
import { view } from '../../../../utils/view';
import type { ExtrasHost } from '../../CarnivalExtras';
import { maxLinksFor } from '../../chain/chainRules';
import { cageSpot, heartPoint, heartSlots } from '../../hud/hudLayout';
import { rewardOn } from '../../reward/rewardSwitch';
import { activeJeopardy } from '../../jeopardy/jeopardyRuntime';
import type { LauncherPrize } from '../../prize/LauncherPrize';
import { progressHost, type ProgressHost } from '../progressHost';
import { stickerNote } from './stickerSound';
import { STICKER, STICKERS, type StickerKind } from './stickers.data';
import { StickerQueue, stageBusy, type Pt } from './stickerRules';
import { bannerSpot } from './stickerBannerRules';
import { StickerStage } from './StickerStage';
import { stageTaken } from './stageTaken';
import { ToastPicker, toastById } from './toastPool';
import type { Toast } from './toastPool.data';
import { hudLean } from '../../hud/hudLeanState';

/** The session's first chain of three has had its sticker (once a session). */
let chainSeen = false;

const NOTE: Readonly<Record<StickerKind, number>> = {
  stone: 1,
  wow: 1,
  nice: 3,
  chain: 5,
  cap: 8,
  super: 8,
  heart: 5,
  pro: 8,
  launcher: 8,
  boss: 8,
};

export class Stickers {
  private readonly _stage: StickerStage;
  private readonly _queue = new StickerQueue();
  private readonly _picker = new ToastPicker();
  /** A design forced by the debug hook for the next sticker of its kind. */
  private _forced: { kind: StickerKind; toast: Toast } | null = null;
  private readonly _road: ProgressHost;
  private readonly _off: () => void;
  private readonly _tick: (t: number, dt: number) => void;
  private readonly _prevMiss: ((x: number, y: number) => void) | null;
  private readonly _prevLand: ((x: number, y: number) => void) | null;
  private _t = 0;
  private _linkAt = Number.NEGATIVE_INFINITY;
  private _waves = 0;
  private _misses = 0;
  private _missesAtClear = 0;
  private _pendingMiss = false;
  private _run = 0;
  private _hearts = -1;
  private _cleanWaves = 0;
  private _proGiven = false;
  private _capGiven = false;
  /** The chain length a chain sticker shows in its middle. */
  private readonly _counts: Partial<Record<StickerKind, number>> = {};
  /** Where the hoard's chest is (set by the hoard), for the Super sticker's flight. */
  hoardPoint: (() => Pt) | null = null;
  /** Every sticker shown, in order, and the design each wore (the dev checks). */
  readonly shown: StickerKind[] = [];
  readonly toasts: string[] = [];

  constructor(
    private readonly _h: ExtrasHost,
    private readonly _prize: LauncherPrize | null,
  ) {
    const scene = _h.scene;
    this._road = progressHost(scene);
    this._stage = new StickerStage(scene);
    this._stage.onLanded = (kind) => this._landed(kind);
    this._waves = _h.pieces.state.wavesCleared;
    this._off = onMilestone((m) => this._heard(m));
    const fire = _h.fire;
    this._prevMiss = fire.onMiss;
    this._prevLand = fire.onLand;
    fire.onMiss = this._onMiss;
    fire.onLand = this._onLand;
    this._tick = (_t, dt) => this._frame(Math.min(dt, 50));
    scene.events.on(Phaser.Scenes.Events.UPDATE, this._tick);
  }

  private readonly _onMiss = (x: number, y: number): void => {
    this._prevMiss?.(x, y);
    this._misses++;
    this._pendingMiss = true;
  };

  private readonly _onLand = (x: number, y: number): void => {
    this._prevLand?.(x, y);
    if (this._pendingMiss) {
      this._pendingMiss = false;
      this._run = 0;
      return;
    }
    if (this._h.pieces.state.mode !== 'play') return;
    if (++this._run >= STICKER.niceRun) {
      this._run = 0;
      this.offer('nice');
    }
  };

  /** The debug hook: offers the moment `id` belongs to, wearing that design. */
  offerToast(id: string, count = 3): boolean {
    const found = toastById(id);
    if (!found) return false;
    this._forced = found;
    this.offer(found.kind, count);
    return true;
  }

  /** `kind` has been earned now; `count` is a chain's length for its middle. */
  offer(kind: StickerKind, count?: number): void {
    // Nothing pops up over the fight with the new win.
    if (rewardOn()) return;
    if (count !== undefined) this._counts[kind] = count;
    this._queue.offer(kind, this._t);
  }

  private _heard(m: Milestone): void {
    if (m.kind === 'link') this._linkAt = this._t;
    else if (m.kind === 'heart') this.offer('heart');
    else if (m.kind === 'prize') this.offer('launcher');
    else if (m.kind === 'chain') {
      if (m.n >= maxLinksFor(view.portrait) && !this._capGiven) {
        this._capGiven = true;
        this.offer('cap', m.n);
      } else if (m.n >= 3 && !chainSeen) {
        chainSeen = true;
        this.offer('chain', m.n);
      }
    }
  }

  private _frame(dtMs: number): void {
    this._t += dtMs;
    this._watchWaves();
    this._watchHearts();
    const kind = this._queue.take(this._t, stageBusy(this._facts()));
    if (kind) this._show(kind);
    this._stage.update(dtMs);
  }

  /** A wave cleared with no miss since the last clear: the stone with a WOW. */
  private _watchWaves(): void {
    const n = this._h.pieces.state.wavesCleared;
    if (n < this._waves) this._waves = n;
    if (n <= this._waves) return;
    this._waves = n;
    const clean = this._misses === this._missesAtClear;
    this._missesAtClear = this._misses;
    // The tick stone on every wave cleared is gone (P3: shown to all ten playtesters, understood by
    // none; the padlocks already mark the step); a clean wave still gets its WOW.
    if (clean) this.offer('wow');
    if (++this._cleanWaves >= STICKER.proWaves && !this._proGiven) {
      this._proGiven = true;
      this.offer('pro');
    }
  }

  /** A heart lost starts the count of waves without one again. */
  private _watchHearts(): void {
    const h = activeJeopardy()?.health.hearts ?? -1;
    if (h >= 0 && this._hearts >= 0 && h < this._hearts) this._cleanWaves = 0;
    this._hearts = h;
  }

  private _facts(): Parameters<typeof stageBusy>[0] {
    return {
      worldMs: this._t,
      sinceLinkMs: this._t - this._linkAt,
      ...stageTaken(this._h, this._road, this._prize),
      showing: this._stage.showing,
    };
  }

  /** A sticker is on screen (the buy button ducks under it). */
  get showing(): boolean {
    return this._stage.showing;
  }

  private _show(kind: StickerKind): void {
    // On the award ribbon over the top strip: never in the play field, so it never covers the aim.
    const at = bannerSpot(view, this._heartSlots());
    const forced = this._forced?.kind === kind ? this._forced.toast : null;
    const toast = forced ?? this._picker.pick(kind);
    if (forced) {
      this._picker.shown(forced);
      this._forced = null;
    }
    if (hudLean()) this._landed(kind);
    else this._stage.show(kind, toast, at, this._home(kind), this._counts[kind] ?? 0);
    this.shown.push(kind);
    this.toasts.push(toast.id);
    stickerNote(kind === 'stone' || kind === 'wow' ? Math.min(8, this._waves) : NOTE[kind]);
    console.info(`[progress] sticker ${kind}`);
  }

  /** The heart slots shown now (the ribbon keeps clear of them upright). */
  private _heartSlots(): number {
    const j = activeJeopardy();
    return j ? heartSlots(j.health.hearts, j.health.max) : 3;
  }

  /** Where a sticker's progress lives (null: it fades where it is). */
  private _home(kind: StickerKind): Pt | null {
    const home = STICKERS[kind].home;
    if (home === 'cage') {
      const c = cageSpot(view);
      return { x: c.x, y: c.y };
    }
    if (home === 'hoard') return this.hoardPoint?.() ?? null;
    if (home === 'hearts') {
      const j = activeJeopardy();
      if (!j) return null;
      const n = Math.max(1, j.health.hearts);
      return heartPoint(view, n - 1, heartSlots(n, j.health.max));
    }
    return null;
  }

  private _landed(kind: StickerKind): void {
    const at = this._home(kind);
    if (!at) return;
    this._h.fx.ring(at.x, at.y, 1.3, COLOUR.sunnyGold);
  }

  /** For the dev checks. */
  get debug(): Record<string, unknown> {
    return {
      shown: [...this.shown],
      toasts: [...this.toasts],
      waiting: this._queue.waiting,
      showing: this._stage.showing,
      run: this._run,
      misses: this._misses,
      waves: this._waves,
    };
  }

  destroy(): void {
    this._h.scene.events.off(Phaser.Scenes.Events.UPDATE, this._tick);
    this._off();
    const fire = this._h.fire;
    if (fire.onMiss === this._onMiss) fire.onMiss = this._prevMiss;
    if (fire.onLand === this._onLand) fire.onLand = this._prevLand;
    this._stage.destroy();
  }
}
