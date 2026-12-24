/**
 * The splurge's voice (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md section 4): econ4's silent seam
 * (`spendCues`) is given sounds from the late chunk, and its silent hooks are put back on destroy. The
 * present whooshes in and lands; each piece of gold that lands ticks a step up the band's scale (at most
 * one tick every 35 ms); the stamp is a till's ka-ching, lower the bigger the price; the bar drains with
 * a quiet falling glide; the present bursts with a pop and a rustle of paper (the unlock moment's chime
 * stays the musical answer). Through the unlock bus, so mute and the ads' fade cover them; silent until
 * the browser lets sound start. Nobody has heard them.
 */

import { audioOrchestra } from '../../../../audio/AudioOrchestra';
import { coinScale } from '../../../../audio/orchestra/coinLadder';
import { spendCues } from '../spendCues';
import { midiHz } from '../unlockRules';
import { soundEnv } from '../unlockSound';
import { SPEND_SOUND } from './spendSound.data';
import { coinTickMidi, kaChingMidi, kaChingThumps, tickDue } from './spendSoundRules';
import { buildBurst, buildCoinTick, buildDrain, buildKaChing, buildOpen } from './spendSynth';

/** A beat of the splurge the seam was called for (the debug read-out counts them). */
export type SpendCueName = 'open' | 'coin' | 'paid' | 'drain' | 'burst';

/** Gives `spendCues` its voice; `heard` is told of every call. Returns what puts the silent hooks back. */
export function voiceSpendCues(heard: (cue: SpendCueName) => void = () => undefined): () => void {
  const silent = { ...spendCues };
  let price = 0;
  let lastTick = Number.NEGATIVE_INFINITY;
  let scale: readonly number[] = [];
  spendCues.open = (p: number) => {
    heard('open');
    price = p;
    const score = audioOrchestra.activeScore();
    scale = coinScale(score.tonic, score.mode);
    const e = soundEnv();
    if (e) buildOpen(e.ctx, e.dest, e.t);
  };
  spendCues.coin = (i: number) => {
    heard('coin');
    const now = performance.now();
    if (!tickDue(lastTick, now)) return;
    lastTick = now;
    const m = coinTickMidi(i, scale);
    const e = soundEnv();
    if (e && m !== null) buildCoinTick(e.ctx, e.dest, e.t, midiHz(m));
  };
  spendCues.paid = () => {
    heard('paid');
    const e = soundEnv();
    if (e) buildKaChing(e.ctx, e.dest, e.t, midiHz(kaChingMidi(price)), kaChingThumps(price));
  };
  spendCues.drain = (ms: number) => {
    heard('drain');
    const e = soundEnv();
    if (e) buildDrain(e.ctx, e.dest, e.t, midiHz(SPEND_SOUND.drainMidi), ms);
  };
  spendCues.burst = () => {
    heard('burst');
    const e = soundEnv();
    if (e) buildBurst(e.ctx, e.dest, e.t);
  };
  return () => {
    Object.assign(spendCues, silent);
  };
}
