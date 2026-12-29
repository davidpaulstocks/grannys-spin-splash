/**
 * The knock-out card: custard over the blaster and a beat of slow motion (the flow is in
 * knockoutRules), then the world is held still under a dimmer and two same-size buttons stand side
 * by side: the green retry arrow, which presses itself after five seconds, and the gold
 * clapperboard that carries on right here after a rewarded video (once a world). Poki's rules: the
 * standard button is never smaller, the rewarded one is never green and has the clapperboard, and
 * when no video is shown nothing at all happens.
 */

import type Phaser from 'phaser';

import { createButton } from '../../../ui/Button';
import { CountdownBar } from '../../../ui/CountdownBar';
import { view } from '../../../utils/view';
import { claim, unclaim } from '../controls/schemeTypes';
import { ART } from '../carnivalArt';
import {
  adEligible,
  autoRetryMs,
  koAdResult,
  koEnd,
  koIdle,
  koPressClapper,
  koPressRetry,
  koStart,
  koTick,
  type KoState,
} from './knockoutRules';

const DEPTH_DIM = 100;
const DEPTH_UI = 105;
const DIM_ALPHA = 0.55;
const BUTTON_W = 250;
const BUTTON_GAP = 56;
const BAR_DROP_PX = 118;
const BAR_W = 220;
const POP_MS = 220;

export interface KnockOutHooks {
  onRetry(): void;
  onRevive(): void;
  /** Plays the rewarded video: true only when one was shown. */
  askAd(): Promise<boolean>;
  /** No card this time: the splat goes straight on to the retry. */
  instant(): boolean;
  /** Whether the rewarded revive may be offered now. */
  adOffered(): boolean;
}

export class KnockOut {
  private readonly _s: KoState = koIdle();
  private _parts: Phaser.GameObjects.GameObject[] = [];
  private _bar: CountdownBar | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _hooks: KnockOutHooks,
  ) {}

  /** True from the splat until a retry or revive is taken. */
  get active(): boolean {
    return this._s.phase !== 'none';
  }

  /** True while the card is up (the world is held still behind it). */
  get cardUp(): boolean {
    return this._s.phase === 'card' || this._s.phase === 'ad';
  }

  get phase(): KoState['phase'] {
    return this._s.phase;
  }

  /** Granny was knocked out: the splat begins. */
  start(): void {
    Object.assign(this._s, koStart());
  }

  /** Per frame, real ms. */
  update(dtMs: number): void {
    const before = this._s.phase;
    const outcome = koTick(this._s, dtMs);
    if (before === 'splat' && this._s.phase === 'card') {
      if (this._hooks.instant()) return this._retry();
      this._showCard();
    }
    if (outcome === 'retry') this._retry();
  }

  private _retry(): void {
    if (!koPressRetry(this._s)) return;
    this._end();
    this._hooks.onRetry();
  }

  private _end(): void {
    koEnd(this._s);
    this._hide();
  }

  private _showCard(): void {
    const scene = this._scene;
    const dim = scene.add
      .image(view.centreX, view.centreY, ART.dim)
      .setDepth(DEPTH_DIM)
      .setDisplaySize(view.width + 8, view.height + 8)
      .setAlpha(0);
    scene.tweens.add({ targets: dim, alpha: DIM_ALPHA, duration: POP_MS });
    this._parts.push(dim);
    const offered = this._hooks.adOffered();
    const y = view.centreY - 20;
    const dx = offered ? (BUTTON_W + BUTTON_GAP) / 2 : 0;
    const guard = { claimPointer: claim, releasePointer: unclaim };
    const retry = createButton(scene, {
      x: view.centreX - dx,
      y,
      label: '',
      icon: 'retry',
      variant: 'primary',
      size: 'xl',
      minWidth: BUTTON_W,
      expandHitArea: false,
      pointerGuard: guard,
      onClick: () => this._retry(),
    });
    this._pop(retry);
    this._parts.push(retry);
    if (offered) {
      const clap = createButton(scene, {
        x: view.centreX + dx,
        y,
        label: '',
        variant: 'reward',
        size: 'xl',
        minWidth: BUTTON_W,
        showClapperIcon: true,
        expandHitArea: false,
        pointerGuard: guard,
        onClick: () => void this._clapper(),
      });
      this._pop(clap);
      this._parts.push(clap);
    }
    this._bar = new CountdownBar(scene, view.centreX - dx, y + BAR_DROP_PX, BAR_W, DEPTH_UI);
    this._bar.start(autoRetryMs());
    this._parts.push(...this._bar.parts);
  }

  private _pop(c: Phaser.GameObjects.Container): void {
    c.setDepth(DEPTH_UI).setScale(0.6);
    this._scene.tweens.add({ targets: c, scale: 1, duration: POP_MS, ease: 'Back.easeOut' });
  }

  private async _clapper(): Promise<void> {
    if (!koPressClapper(this._s, this._hooks.adOffered())) return;
    this._bar?.stop();
    const shown = await this._hooks.askAd();
    if (!this._scene.sys.isActive()) return;
    if (koAdResult(this._s, shown) === 'revive') {
      this._end();
      this._hooks.onRevive();
    }
  }

  private _hide(): void {
    this._bar?.destroy();
    this._bar = null;
    for (const p of this._parts) p.destroy();
    this._parts = [];
  }

  destroy(): void {
    this._hide();
  }
}

export { adEligible };
