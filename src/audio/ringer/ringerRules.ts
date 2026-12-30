/**
 * The iPhone's ringer switch (docs/COMBAT_FEEL_2026-12-30.md, 4.3): with it off, iOS plays no Web Audio, while
 * the context says it is running. A page on the "playback" channel is heard. Which way to ask for it (pure).
 */

export interface RingerFacts {
  readonly userAgent: string;
  readonly platform: string;
  readonly touchPoints: number;
  /** The page is inside another site's frame (as on Poki). */
  readonly framed: boolean;
  /** `navigator.audioSession.type` after 'playback' was asked for, or null where there is no such thing. */
  readonly sessionType: string | null;
}

/** An iPhone, iPod or iPad (an iPad says it is a Mac with a touchscreen). */
export function isIos(f: Pick<RingerFacts, 'userAgent' | 'platform' | 'touchPoints'>): boolean {
  return /iPhone|iPad|iPod/.test(f.userAgent) || (f.platform === 'MacIntel' && f.touchPoints > 1);
}

/**
 * Whether the silent `<audio>` element is needed as well: on iOS, unless the page is its own top page and the
 * audio session took. Inside a frame WebKit may keep the asked-for type and ignore it, so it is not trusted there.
 */
export function needsSilentElement(f: RingerFacts): boolean {
  return isIos(f) && (f.framed || f.sessionType !== 'playback');
}

const HEADER_BYTES = 44;
/** A mono 16-bit WAV of `samples` zeros: true silence. */
export function silentWav(samples: number, rate: number): Uint8Array {
  const out = new Uint8Array(HEADER_BYTES + samples * 2);
  const v = new DataView(out.buffer);
  const text = (at: number, s: string): void => {
    for (let i = 0; i < s.length; i++) out[at + i] = s.charCodeAt(i);
  };
  text(0, 'RIFF');
  v.setUint32(4, out.length - 8, true);
  text(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  text(36, 'data');
  v.setUint32(40, samples * 2, true);
  return out;
}
