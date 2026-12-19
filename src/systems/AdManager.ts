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
let adsRunning = 0;

/** True while a commercial or rewarded break runs (the window-loss pause waits for it). */
export function adIsRunning(): boolean {
  return adsRunning > 0;
}

function blockKeys(): void {
  adsRunning++;
  if (typeof window === 'undefined') return;
  for (const name of KEY_EVENTS) window.addEventListener(name, swallowKey, true);
}
function unblockKeys(): void {
  adsRunning = Math.max(0, adsRunning - 1);
  if (typeof window === 'undefined') return;
  for (const name of KEY_EVENTS) window.removeEventListener(name, swallowKey, true);
}

export interface AdHooks {
  readonly onAdStart?: () => void;
  readonly onAdEnd?: () => void;
}

export class AdManager {
  /** Runs (shows) finished in this session: the first entry (none yet) never asks for a break. */
  private _runsInSession = 0;
  private readonly _enabled: boolean;

  /**
   * `enabled` defaults to ADS_ENABLED. It exists so the unit and ad-flow
   * tests can keep exercising the real SDK event ordering while ads are
   * switched off for playtesting — the tests assert the behaviour we have to
   * ship, so they must not silently pass because of a temporary flag.
   */
  constructor(options: { readonly enabled?: boolean } = {}) {
    this._enabled = options.enabled ?? ADS_ENABLED;
  }

  /** Call once each time a run ends (GameScene → ResultsScene), regardless of whether an ad is about to show. */
  recordRunCompleted(): void {
    this._runsInSession++;
  }

  /** Runs finished this session (event-based limits, such as one rewarded offer per run, read it). */
  get runsCompleted(): number {
    return this._runsInSession;
  }

  /**
   * Whether the next start the player pressed should signal a commercial break (CLAUDE.md §11.1).
   * No timers, cooldowns or counters: Poki's guide lists internal ad pacing as an anti-pattern and
   * decides itself whether an ad shows. The only exception is the player's very first entry (no
   * run finished yet). A start the game makes by itself never asks (it does not come here).
   */
  shouldShowCommercialBreak(): boolean {
    return this._enabled && this._runsInSession >= 1;
  }

  /**
   * Shows the commercial break. No-ops the mute hooks if the caller doesn't supply them.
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
