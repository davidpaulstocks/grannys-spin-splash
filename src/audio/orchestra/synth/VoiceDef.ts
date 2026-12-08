/**
 * What a synthesised voice is: how long it sounds, and how to build it.
 * `enveloped` covers the common case, a voice whose whole level is one gain
 * envelope; a voice with a different shape supplies `endOf` and `build` itself.
 */

import { shapeEnd, shapeGain, type EnvelopeShape, type VoiceRequest } from './synthKit';

export interface VoiceDef {
  /** The time the voice falls silent if started at `when` (the voice budget is asked this first). */
  endOf(when: number, hold: number | undefined): number;
  /** Builds the node graph, connected to `request.dest`, with every source stopped by `end`. */
  build(request: VoiceRequest, end: number): void;
}

/**
 * A voice whose level follows `shape` (held for `request.hold`, else decaying).
 * `wire` connects its sources to `out`, the shaped gain, and stops them at `end`.
 */
export function enveloped(
  shape: EnvelopeShape,
  level: number,
  wire: (request: VoiceRequest, out: GainNode, end: number) => void,
): VoiceDef {
  return {
    endOf: (when, hold) => shapeEnd(when, shape, hold),
    build: (request, end) => {
      const out = request.ctx.createGain();
      out.connect(request.dest);
      shapeGain(out.gain, request.when, level * request.gain, shape, request.hold);
      wire(request, out, end);
    },
  };
}
