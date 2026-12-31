/** Plays the duel's sounds (package D6) on the hits' bus, so mute and an ad's fade cover them. Silent until the browser lets sound start. */

import { audioBus } from '../../../audio/AudioBus';
import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { HIT_BUS } from '../../../audio/hits/hitVoices.data';
import { view } from '../../../utils/view';
import { bellRun, returnSamples } from './returnSounds';
import {
  RETURN_SOUNDS,
  RETURN_VOICES,
  type ReturnLayer,
  type ReturnVoiceId,
} from './returnVoices.data';

const PAN_MAX = 0.6;

let bank: { ctx: BaseAudioContext; buffers: Record<ReturnVoiceId, AudioBuffer> } | null = null;

function buffersOf(ctx: BaseAudioContext): Record<ReturnVoiceId, AudioBuffer> {
  if (bank?.ctx === ctx) return bank.buffers;
  const buffers = {} as Record<ReturnVoiceId, AudioBuffer>;
  for (const id of Object.keys(RETURN_VOICES) as ReturnVoiceId[]) {
    const data = returnSamples(id, ctx.sampleRate);
    const buffer = ctx.createBuffer(1, data.length, ctx.sampleRate);
    buffer.getChannelData(0).set(data);
    buffers[id] = buffer;
  }
  bank = { ctx, buffers };
  return buffers;
}

/** Draws the voices now if sound is up, so the first return does not pay for them. */
export function primeReturnAudio(): void {
  const ctx = audioBus.context;
  if (ctx) buffersOf(ctx);
}

/** Starts `layers` at stage x; false when nothing could be heard. */
function play(layers: readonly ReturnLayer[], x: number): boolean {
  const ctx = audioBus.context;
  const dest = audioBus.bus(HIT_BUS);
  if (!ctx || !dest || !audioBus.ready || ctx.state !== 'running') return false;
  const buffers = buffersOf(ctx);
  const pan = ctx.createStereoPanner();
  pan.pan.value = Math.max(-1, Math.min(1, (x - view.centreX) / (view.width / 2))) * PAN_MAX;
  pan.connect(dest);
  let left = layers.length;
  for (const l of layers) {
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = buffers[l.voice];
    src.playbackRate.value = l.rate;
    gain.gain.value = l.gain;
    src.connect(gain).connect(pan);
    src.onended = () => {
      if (--left === 0) pan.disconnect();
    };
    src.start(ctx.currentTime + l.delayS);
  }
  return true;
}

const chord = (): readonly number[] => audioOrchestra.currentChordPitches();

/** The gold thing (or he, lunging) is batted back; a perfect one rings up the chord after the crack. */
export const playReturn = (x: number, perfect: boolean): boolean =>
  play(
    perfect ? [...RETURN_SOUNDS.perfect, ...bellRun('chime', chord())] : RETURN_SOUNDS.return,
    x,
  );

/** His own thing lands on his face: a comic bonk, then his stars. */
export const playBonk = (x: number): boolean =>
  play([...RETURN_SOUNDS.struck, ...bellRun('twinkle', chord())], x);

/** A heavy blow in the open window: heavier on his weak point. */
export const playWindowThump = (x: number, weak: boolean): boolean =>
  play(weak ? RETURN_SOUNDS.thumpWeak : RETURN_SOUNDS.thumpBody, x);

/** A throw met his shield; `last`: it bursts. */
export const playShieldClang = (x: number, last: boolean): boolean =>
  play(last ? RETURN_SOUNDS.shatter : RETURN_SOUNDS.clang, x);
