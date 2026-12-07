/**
 * First-run onboarding (CLAUDE.md §6.5), which is deliberately not a
 * tutorial: a ghost finger that taps a spinner from the count-in until just after GO, and
 * the scripted-moments captions. Both are gated on the player's very first
 * run and dismissed or advanced by what the player actually does.
 */

import type Phaser from 'phaser';

import { wallAreaFor } from '../../entities/world/wallBuilder';
import type { Spinner } from '../../entities/spinner/Spinner';
import type { WorldDef } from '../../entities/world/world.types';
import { saveManager } from '../../systems/SaveManager';
import { showGhostFinger } from '../../ui/GhostFinger';
import { distance } from '../../utils/math';

/** The ghost finger stays this long after GO: long enough to see where to point, then it gets out of the way. */
const GHOST_LINGER_MS = 2500;

export class FirstRunGuide {
  /** First-run onboarding gesture (CLAUDE.md §6.5) — null unless this is the player's very first run. */
  private _dismissGhostFinger: (() => void) | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _world: WorldDef,
  ) {}

  /**
   * CLAUDE.md §6.5's tutorial, which is deliberately not a tutorial: on a
   * first-ever run a ghost finger taps a spinner on a loop until the player
   * fires. Aimed at the spinner nearest the middle of the wall so the
   * gesture points at the thing they're meant to hit, not at empty space.
   */
  maybeShowGhostFinger(spinners: readonly Spinner[]): void {
    if (saveManager.load().hasPlayed || spinners.length === 0) return;
    const area = wallAreaFor(this._world);
    const midX = area.x + area.width / 2;
    const midY = area.y + area.height / 2;
    const target = spinners.reduce((best, s) =>
      distance(s.x, s.y, midX, midY) < distance(best.x, best.y, midX, midY) ? s : best,
    );
    this._dismissGhostFinger = showGhostFinger(this._scene, target.x, target.y);
  }

  /** GO: the water is firing by itself now; the ghost finger lingers a moment, then leaves. */
  onGo(): void {
    this._scene.time.delayedCall(GHOST_LINGER_MS, () => this.dismissGhostFinger());
  }

  /** The ghost finger has done its job. */
  dismissGhostFinger(): void {
    this._dismissGhostFinger?.();
    this._dismissGhostFinger = null;
  }
}
