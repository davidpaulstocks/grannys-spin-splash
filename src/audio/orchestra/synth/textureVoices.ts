/** The second set's unpitched textures: wind, whip, tick, rattle and crowd. */

import { CROWD, RATTLE, TICK, WHIP, WIND } from './texture.data';
import { SILENCE } from './synthKit.data';
import { wander } from './synthTools';
import { filterTo, gainTo, noiseTo, oscillator } from './synthKit';
import { enveloped, type VoiceDef } from './VoiceDef';

export const wind: VoiceDef = enveloped(WIND.shape, WIND.level, (r, out, end) => {
  const band = filterTo(r.ctx, out, 'bandpass', WIND.centreHz, WIND.q);
  for (const wanderer of WIND.wanderers) {
    wander(r.ctx, band.frequency, wanderer.rateHz, wanderer.depthHz, r.when, end);
  }
  noiseTo(r.ctx, band, r.when, end);
});

export const whip: VoiceDef = enveloped(WHIP.shape, WHIP.level, (r, out, end) => {
  const filter = filterTo(r.ctx, out, 'highpass', WHIP.highpassStartHz, WHIP.q);
  filter.frequency.setValueAtTime(WHIP.highpassStartHz, r.when);
  filter.frequency.exponentialRampToValueAtTime(
    WHIP.highpassEndHz,
    r.when + WHIP.shape.attack + WHIP.shape.decay,
  );
  noiseTo(r.ctx, filter, r.when, end);
});

export const tick: VoiceDef = enveloped(TICK.shape, TICK.level, (r, out, end) => {
  noiseTo(r.ctx, filterTo(r.ctx, out, 'bandpass', TICK.bandHz, TICK.q), r.when, end);
  oscillator(r.ctx, 'sine', TICK.toneHz, r.when, end).connect(gainTo(r.ctx, out, TICK.toneLevel));
});

export const rattle: VoiceDef = enveloped(RATTLE.shape, RATTLE.level, (r, out, end) => {
  const clicks = gainTo(r.ctx, out, 0);
  for (let i = 0; i < RATTLE.clicks; i++) {
    const at = r.when + i * RATTLE.spacingSeconds;
    clicks.gain.setValueAtTime(1, at);
    clicks.gain.exponentialRampToValueAtTime(SILENCE, at + RATTLE.clickSeconds);
  }
  noiseTo(r.ctx, filterTo(r.ctx, clicks, 'bandpass', RATTLE.bandHz, RATTLE.q), r.when, end);
});

export const crowd: VoiceDef = enveloped(CROWD.shape, CROWD.level, (r, out, end) => {
  const swells = gainTo(r.ctx, out, 1);
  swells.gain.setValueAtTime(1, r.when);
  for (let at = r.when + CROWD.swellSeconds; at < end; at += CROWD.swellSeconds) {
    const level = CROWD.swellFloor + Math.random() * (1 - CROWD.swellFloor);
    swells.gain.linearRampToValueAtTime(level, at);
  }
  noiseTo(r.ctx, filterTo(r.ctx, swells, 'bandpass', CROWD.centreHz, CROWD.q), r.when, end);
});
