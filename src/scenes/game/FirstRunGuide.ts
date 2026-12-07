/**
 * First-run onboarding (CLAUDE.md §6.5), which is deliberately not a
 * tutorial: a ghost finger that taps a spinner from the count-in until just after GO, and
 * the scripted-moments captions. Both are gated on the player's very first
 * run and dismissed or advanced by what the player actually does.
 */

import type Phaser from 'phaser';

import type { Spinner } from '../../entities/spinner/Spinner';
import type { WorldDef } from '../../entities/world/world.types';
import { saveManager } from '../../systems/SaveManager';
import { showGhostFinger } from '../../ui/GhostFinger';

/** The ghost finger stays this long after GO: long enough to see where to point, then it gets out of the way. */
/** The hand moves to the next instrument this often, stops once this many are playing, and gives up after this many visits. */
const GHOST_VISIT_MS = 1100;
const GHOST_DONE_AT_PLAYING = 2;
const GHOST_MAX_VISITS = 12;

export class FirstRunGuide {
  /** First-run onboarding gesture (CLAUDE.md §6.5) — null unless this is the player's very first run. */
  private _dismissGhostFinger: (() => void) | null = null;
  private _sweep: Phaser.Time.TimerEvent | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    _world: WorldDef,
  ) {}

  /**
   * CLAUDE.md §6.5's tutorial, which is deliberately not a tutorial: on a
   * first-ever run a ghost finger taps a spinner on a loop until the player
   * fires. Aimed at the spinner nearest the middle of the wall so the
   * gesture points at the thing they're meant to hit, not at empty space.
   */
  maybeShowGhostFinger(spinners: readonly Spinner[]): void {
    if (saveManager.load().hasPlayed || spinners.length === 0) return;
    // Poki's playtests (2026-12-07): mouse players pressed start and then never moved, so the
    // water sat on the middle instrument until they left. The hand no longer taps one instrument:
    // it visits each in turn, left to right and round again, until the player has two going.
    const order = [...spinners].sort((p, q) => p.x - q.x);
    let at = 0;
    const visit = (): void => {
      this._dismissGhostFinger?.();
      const target = order[at++ % order.length];
      if (target) this._dismissGhostFinger = showGhostFinger(this._scene, target.x, target.y);
    };
    visit();
    this._sweep = this._scene.time.addEvent({
      delay: GHOST_VISIT_MS,
      loop: true,
      callback: () => {
        const going = spinners.filter((s) => s.playingSpeed > 0).length;
        if (going >= GHOST_DONE_AT_PLAYING || at >= GHOST_MAX_VISITS) this.dismissGhostFinger();
        else visit();
      },
    });
  }

  /** GO: nothing to do, the hand keeps visiting until the player has two instruments going. */
  onGo(): void {
    return;
  }

  /** The ghost finger has done its job. */
  dismissGhostFinger(): void {
    this._sweep?.remove();
    this._sweep = null;
    this._dismissGhostFinger?.();
    this._dismissGhostFinger = null;
  }
}
