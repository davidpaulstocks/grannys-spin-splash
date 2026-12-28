/**
 * Who is playing and how, once a session (docs/AUDIENCE_2026-12-28.md): `env/orient/portrait|landscape`,
 * `env/device/phone|tablet|desktop` and, a second after the first press, `env/sound/on|off`. Seven names.
 */

import * as poki from '../poki';
import { audioHeard } from './audioProbe';

export type DeviceClass = 'phone' | 'tablet' | 'desktop';

/** A touch device whose screen is at least this wide on its short side is a tablet, CSS px. */
export const TABLET_MIN_SIDE_PX = 600;
/** The sound is read this long after the first press: a browser starts it a moment after, never at once. */
export const SOUND_AFTER_PRESS_MS = 1000;

export interface EnvFacts {
  /** The screen tracks fingers and its main pointer is one. */
  readonly touch: boolean;
  /** The screen's shorter side, CSS px. */
  readonly shortSidePx: number;
}

export function deviceClass(f: EnvFacts): DeviceClass {
  if (!f.touch) return 'desktop';
  return f.shortSidePx >= TABLET_MIN_SIDE_PX ? 'tablet' : 'phone';
}

function readFacts(): EnvFacts {
  return {
    touch:
      (navigator.maxTouchPoints ?? 0) > 0 &&
      (window.matchMedia?.('(pointer: coarse)').matches ?? false),
    shortSidePx: Math.min(window.screen.width, window.screen.height),
  };
}

/** Sends the session's three facts: feed it every frame, and tell it of a press. */
export class EnvMarks {
  private _placed = false;
  private _pressedMs = -1;
  private _soundSent = false;

  /** A finger or a button went down. */
  press(): void {
    if (this._pressedMs < 0) this._pressedMs = 0;
  }

  frame(dtMs: number, audio: () => string | null | undefined): void {
    if (!this._placed && typeof window !== 'undefined') {
      this._placed = true;
      const portrait = window.innerHeight > window.innerWidth;
      poki.measure('env', 'orient', portrait ? 'portrait' : 'landscape');
      poki.measure('env', 'device', deviceClass(readFacts()));
    }
    if (this._soundSent || this._pressedMs < 0) return;
    this._pressedMs += dtMs;
    if (this._pressedMs < SOUND_AFTER_PRESS_MS) return;
    this._soundSent = true;
    poki.measure('env', 'sound', audioHeard(audio()));
  }
}
