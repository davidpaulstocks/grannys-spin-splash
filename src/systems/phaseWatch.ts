/**
 * What phase of the Carnival the player is in, how long it has been since their last shot in it, and
 * the marker left when the page goes away (docs/PFT_PASS_PLAN_2026-12-24.md section 5). Phaser-free:
 * the scene hook feeds it a plain snapshot each frame.
 */

/** The phases a player can be in. */
export const PHASES = ['open', 'wave', 'between', 'boss', 'card', 'win', 'lent'] as const;
export type CarnivalPhase = (typeof PHASES)[number];

/** The phases whose first 3 s without a shot are reported (`still/<phase>/start`). */
export const STILL_PHASES: readonly CarnivalPhase[] = ['wave', 'between', 'boss', 'card', 'win'];
/** Time with no shot before a phase counts as still, ms. */
export const STILL_MS = 3000;

/** What the scene says about itself each frame. */
export interface PhaseSnapshot {
  /** The scene's mode: play, or a results card / win moment. */
  readonly mode: 'play' | 'results';
  /** The win moment (or FREE! beat) is showing. */
  readonly winActive: boolean;
  /** A launcher is lent (state.lendTier above 0). */
  readonly lent: boolean;
  /** The cold open holds the stage. */
  readonly open: boolean;
  /** A boss is out. */
  readonly boss: boolean;
  /** The wave flow's beat; anything but `run` is between waves. */
  readonly wavePhase: string;
}

/** The phase a snapshot is in; a card or the win outranks the rest, then the boss, a lent launcher, the opening. */
export function phaseFor(s: PhaseSnapshot): CarnivalPhase {
  if (s.mode === 'results') return s.winActive ? 'win' : 'card';
  if (s.boss) return 'boss';
  if (s.lent) return 'lent';
  if (s.open) return 'open';
  return s.wavePhase === 'run' ? 'wave' : 'between';
}

/** Names, once each, the kinds of phase where 3 s passed with no shot. */
export class StillWatch {
  private readonly _done = new Set<CarnivalPhase>();
  private _phase: CarnivalPhase = 'open';
  private _quietMs = 0;
  private _shots = -1;

  /** Feeds a frame; `shots` is any counter that changes when the player shoots. Returns the phase newly named, or null. */
  frame(dtMs: number, phase: CarnivalPhase, shots: number): CarnivalPhase | null {
    if (phase !== this._phase || shots !== this._shots) {
      this._phase = phase;
      this._shots = shots;
      this._quietMs = 0;
      return null;
    }
    this._quietMs += dtMs;
    if (this._quietMs < STILL_MS || this._done.has(phase) || !STILL_PHASES.includes(phase))
      return null;
    this._done.add(phase);
    return phase;
  }
}

/**
 * The phase a player who leaves now is counted in: `between` from the killing blow (`won`) through the
 * win, the wheel and the next world's opening, to that world's first wave; any other time the phase itself.
 */
export class LeaveWatch {
  private _between = false;

  frame(phase: CarnivalPhase, won: boolean): CarnivalPhase {
    if (won) this._between = true;
    else if (phase !== 'open' && phase !== 'between' && phase !== 'win') this._between = false;
    return this._between ? 'between' : phase;
  }
}

let _phase: CarnivalPhase = 'open';

/** The phase the player was last seen in (read by the leave marker). */
export function currentPhase(): CarnivalPhase {
  return _phase;
}

/** Records the phase (the scene hook calls this every frame). */
export function setCurrentPhase(phase: CarnivalPhase): void {
  _phase = phase;
}

/**
 * Calls `report(phase)` once, the first time the page is hidden or unloaded. Best effort: a phone may
 * kill the page before the message leaves. Returns the removal.
 */
export function installLeaveMarker(report: (phase: CarnivalPhase) => void): () => void {
  if (typeof document === 'undefined') return () => undefined;
  let sent = false;
  const send = (): void => {
    if (sent) return;
    sent = true;
    report(_phase);
  };
  const onHide = (): void => {
    if (document.visibilityState === 'hidden') send();
  };
  window.addEventListener('pagehide', send);
  document.addEventListener('visibilitychange', onHide);
  return () => {
    window.removeEventListener('pagehide', send);
    document.removeEventListener('visibilitychange', onHide);
  };
}
