/**
 * The win and the wheel's sound in the game (`rewardSeam.sound`), on its own bus behind the master, so
 * mute and the ads' fade cover it. Silent until the browser lets sound start, when muted and during an
 * ad. A beat's sounds are scheduled on the audio clock as the beat starts, so a slow phone's frames do
 * not smear them. The band steps right back for the held breath, and from the landing until the next
 * world: the landing chord is in that world's key, which the old band's is not.
 */

import { audioBus } from '../../../../audio/AudioBus';
import { audioOrchestra, BAND_BUS } from '../../../../audio/AudioOrchestra';
import { MENU_BUS } from '../../../../audio/MenuMusic';
import type { Score } from '../../../../audio/orchestra/score.types';
import { resolveScore } from '../../../../audio/scores';
import { adIsRunning } from '../../../../systems/AdManager';
import { midiHz } from '../../unlock/unlockRules';
import { buildStamp, buildWhoosh } from '../../win/winSynth';
import { CHARGE } from '../reward.data';
import { currentWin, type RewardSound } from '../rewardSeam';
import {
  buildLand,
  buildLanding,
  buildOoh,
  buildPeg,
  buildPullRiser,
  buildRatchet,
  type Riser,
} from './rewardSynth';
import { buildCrash, buildRattle } from './cageSynth';
import { landingChord, landingNote, tickLadder } from './tickLadder';

export const REWARD_BUS = 'reward';
const LEAD_S = 0.01;
/** Clicks in a whole pull. */
const RATCHET_STEPS = 8;
/** The music under the landing, and how long at most if no world follows. */
const LAND_DUCK = { to: 0.1, maxS: 5 } as const;
/** The music under the cage's explosion. */
const CRASH_DUCK = { to: 0.25, s: 0.45 } as const;
const DUCK_S = 0.02;
const RESTORE_S = 0.12;

interface Env {
  readonly ctx: AudioContext;
  readonly bus: GainNode;
  readonly t: number;
}

function env(): Env | null {
  if (!audioBus.ready || adIsRunning()) return null;
  const ctx = audioBus.context;
  const bus = audioBus.bus(REWARD_BUS);
  return ctx && bus && ctx.state === 'running' ? { ctx, bus, t: ctx.currentTime + LEAD_S } : null;
}

/** The key of the world just won, whether or not its band still plays. */
function wonKey(): Score {
  const id = currentWin()?.placeId;
  return id ? resolveScore(id) : audioOrchestra.activeScore();
}

let riser: Riser | null = null;
let clicks = 0;
let plan: GainNode | null = null;

function dropRiser(): void {
  riser?.stop();
  riser = null;
  clicks = 0;
}

/** Whatever pegs are still to come are not heard (the wheel was hurried, or has landed). */
function dropPlan(ctx: AudioContext): void {
  const old = plan;
  plan = null;
  if (!old) return;
  old.gain.setTargetAtTime(0, ctx.currentTime, 0.01);
  setTimeout(() => old.disconnect(), 200);
}

/** The band and Granny's theme step back to `to`, and come back by themselves after `holdS`. */
function duckMusic(ctx: AudioContext, to: number, holdS: number): void {
  for (const name of [BAND_BUS, MENU_BUS]) {
    const gain = audioBus.trimAfter(name)?.gain;
    gain?.cancelScheduledValues(ctx.currentTime);
    gain?.setTargetAtTime(to, ctx.currentTime, DUCK_S);
    gain?.setTargetAtTime(1, ctx.currentTime + holdS, RESTORE_S);
  }
}

/** A world opens: its band plays at its own level. */
export function restoreMusic(): void {
  dropRiser();
  const ctx = audioBus.context;
  if (ctx) duckMusic(ctx, 1, 0);
}

export const rewardSound: RewardSound = {
  landing(n) {
    const e = env();
    const { tonic, mode } = wonKey();
    if (e) buildLanding(e.ctx, e.bus, e.t, midiHz(landingNote(n, tonic, mode)));
  },
  rattle(ms) {
    const e = env();
    if (e) buildRattle(e.ctx, e.bus, e.t, ms / 1000);
  },
  crash(landMs) {
    const e = env();
    if (!e) return;
    duckMusic(e.ctx, CRASH_DUCK.to, CRASH_DUCK.s);
    const { tonic, mode } = wonKey();
    buildCrash(e.ctx, e.bus, e.t, landMs / 1000, landingChord(tonic, mode).slice(1).map(midiHz));
  },
  idle() {
    const e = env();
    if (e) buildPeg(e.ctx, e.bus, e.t, 1, null);
  },
  tickPlan(times, loud = 1) {
    const e = env();
    if (!e) return;
    dropPlan(e.ctx);
    plan = e.ctx.createGain();
    plan.gain.value = loud;
    plan.connect(e.bus);
    const { tonic, mode } = wonKey();
    for (const p of tickLadder(times, tonic, mode))
      buildPeg(e.ctx, plan, e.t + p.atMs / 1000, p.level, midiHz(p.midi));
  },
  pull(k) {
    const e = env();
    if (!e || k <= 0) return dropRiser();
    riser ??= buildPullRiser(e.ctx, e.bus, e.t);
    riser.set(Math.min(1, k));
    const step = Math.min(RATCHET_STEPS, Math.floor(k * RATCHET_STEPS));
    if (step > clicks) buildRatchet(e.ctx, e.bus, e.t, step / RATCHET_STEPS);
    clicks = step;
  },
  release(k) {
    dropRiser();
    const e = env();
    if (!e) return;
    buildWhoosh(e.ctx, e.bus, e.t, 0.35);
    if (k >= CHARGE.sparksFrom) buildOoh(e.ctx, e.bus, e.t + 0.05);
  },
  hush(ms) {
    const e = env();
    if (!e) return;
    const now = e.ctx.currentTime;
    const back = now + ms / 1000;
    e.bus.gain.cancelScheduledValues(now);
    e.bus.gain.setTargetAtTime(0, now, DUCK_S / 2);
    e.bus.gain.setTargetAtTime(1, back - DUCK_S, DUCK_S / 6);
    duckMusic(e.ctx, 0, ms / 1000);
  },
  land(nextId, gold) {
    dropRiser();
    const e = env();
    if (!e) return;
    dropPlan(e.ctx);
    e.bus.gain.cancelScheduledValues(e.ctx.currentTime);
    e.bus.gain.setValueAtTime(1, e.ctx.currentTime);
    duckMusic(e.ctx, LAND_DUCK.to, LAND_DUCK.maxS);
    const { tonic, mode } = resolveScore(nextId);
    buildLand(e.ctx, e.bus, e.t, landingChord(tonic, mode).map(midiHz), gold);
  },
  claim() {
    const e = env();
    if (!e) return;
    buildStamp(e.ctx, e.bus, e.t);
    buildWhoosh(e.ctx, e.bus, e.t + 0.04, 0.7);
  },
};
