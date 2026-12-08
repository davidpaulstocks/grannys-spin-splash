/**
 * High-level "show ad between runs" — centralises every ad flow so
 * audio-mute/input-disable is guaranteed consistent instead of
 * re-implemented per call site (CLAUDE.md §7.2, story 6.5). All ad calls
 * in the game route through here, not `poki.ts` directly (`poki.ts`
 * itself stays the only file touching `PokiSDK.*`, per rule 6 — this is
 * the layer above that).
 *
 * Audio mute/unmute are caller-supplied hooks, not owned here — there's
 * no AudioBus yet (Sprint 4 is blocked on an audio source decision), so
 * callers simply omit them today and this centralises the *shape* ready
 * for when AudioBus exists, rather than leaving every call site to wire
 * its own mute logic later.
 */

import * as poki from '../poki';
import { breakAllowed } from './autoAdvance';

/**
 * A break is offered before every gig after the first: Poki's guide says to call `commercialBreak()`
 * "before every `gameplayStart()`" and that "Poki's system decides when a player is ready for
 * another ad", so the game does no pacing of its own.
 */
const RUNS_BETWEEN_COMMERCIAL_BREAKS = 1;

/**
 * Ads are on: Poki's review checks that the SDK events really fire. (They were off for play-testing
 * from 2026-09-12 to 2026-12-07.) With no SDK on the page (an ad blocker, a local preview) every
 * flow below falls through at once and play carries on.
 */
const ADS_ENABLED = true;

/**
 * Poki: "Make sure that audio and keyboard input are disabled during commercial breaks." While an
 * ad runs every key press is swallowed before the game (or a focused control) can see it.
 */
function swallowKey(event: KeyboardEvent): void {
  event.stopImmediatePropagation();
  event.preventDefault();
}
const KEY_EVENTS = ['keydown', 'keyup', 'keypress'] as const;
function blockKeys(): void {
  if (typeof window === 'undefined') return;
  for (const name of KEY_EVENTS) window.addEventListener(name, swallowKey, true);
}
function unblockKeys(): void {
  if (typeof window === 'undefined') return;
  for (const name of KEY_EVENTS) window.removeEventListener(name, swallowKey, true);
}

export interface AdHooks {
  readonly onAdStart?: () => void;
  readonly onAdEnd?: () => void;
}

export class AdManager {
  private _runsSinceLastCommercialBreak = 0;
  /** Runs (shows) finished in this session, for the pacing of the first break. */
  private _runsInSession = 0;
  private readonly _enabled: boolean;
  private readonly _sinceFirstStartMs: () => number | null;

  /**
   * `enabled` defaults to ADS_ENABLED. It exists so the unit and ad-flow
   * tests can keep exercising the real SDK event ordering while ads are
   * switched off for playtesting — the tests assert the behaviour we have to
   * ship, so they must not silently pass because of a temporary flag.
   */
  constructor(
    options: {
      readonly enabled?: boolean;
      /** Milliseconds since the session's first gameplayStart (the SDK wrapper's by default). */
      readonly sinceFirstStartMs?: () => number | null;
    } = {},
  ) {
    this._enabled = options.enabled ?? ADS_ENABLED;
    this._sinceFirstStartMs = options.sinceFirstStartMs ?? (() => poki.msSinceFirstGameplayStart());
  }

  /** Call once each time a run ends (GameScene → ResultsScene), regardless of whether an ad is about to show. */
  recordRunCompleted(): void {
    this._runsSinceLastCommercialBreak++;
    this._runsInSession++;
  }

  /**
   * Whether the next start the player pressed should show a commercial break (CLAUDE.md §11.1): only
   * once the session has finished a few shows and has been playing a while (`breakAllowed`), so a new
   * player is not stopped early. A start the game makes by itself never asks (it does not come here).
   */
  shouldShowCommercialBreak(): boolean {
    if (!this._enabled) return false;
    return (
      this._runsSinceLastCommercialBreak >= RUNS_BETWEEN_COMMERCIAL_BREAKS &&
      breakAllowed(this._runsInSession, this._sinceFirstStartMs())
    );
  }

  /**
   * Shows the commercial break and resets the run counter. No-ops the mute
   * hooks if the caller doesn't supply them.
   *
   * The underlying SDK call is wrapped in try/catch (2026-09-12, found by
   * spec audit): an ad blocker or a rejected SDK promise must never gate
   * core gameplay (CLAUDE.md §3 rule 9) — before this, a rejection here
   * propagated straight out of the caller's `await`, which for
   * `SplashScene._onPlay()` meant `_isStartingRun` stayed permanently true
   * and `scene.start('GameScene', ...)` never ran, bricking the PLAY button
   * for the rest of the session. The `finally` also guarantees `onAdEnd`
   * (unmute) still fires — without it, a rejection after `onAdStart` had
   * already muted audio would leave it muted forever.
   */
  async playCommercialBreak(hooks: AdHooks = {}): Promise<void> {
    this._runsSinceLastCommercialBreak = 0;
    if (!this._enabled) return;
    hooks.onAdStart?.();
    blockKeys();
    try {
      await poki.commercialBreak();
    } catch {
      // Treated as "the break didn't happen" — play proceeds regardless.
    } finally {
      unblockKeys();
      hooks.onAdEnd?.();
    }
  }

  /**
   * Shows a rewarded ad. Resolves true only if the player watched it to
   * completion — one reward per ad (CLAUDE.md §11.3). A rejected SDK
   * promise resolves `false`, the same outcome as a player-skipped ad —
   * callers already handle that by granting nothing, so this needs no
   * special case beyond not bricking whatever awaited it (see
   * `playCommercialBreak`'s doc comment for the same failure mode).
   */
  async playRewarded(hooks: AdHooks = {}): Promise<boolean> {
    if (!this._enabled) return true;
    hooks.onAdStart?.();
    blockKeys();
    try {
      return await poki.rewardedBreak();
    } catch {
      return false;
    } finally {
      unblockKeys();
      hooks.onAdEnd?.();
    }
  }
}

/** Shared instance — same reasoning as systems/SaveManager.ts's `saveManager`: one source of truth for the run counter. */
export const adManager = new AdManager();
