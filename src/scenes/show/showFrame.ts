/**
 * What the Show does each frame in its current phase, outside the scene's own wiring: pays the
 * band and moves the wetness and the act's progress, and runs the gestures, rings, hints,
 * visitors and the musicians' own effects.
 */

import { waterSound } from '../../audio/WaterSound';
import { setShotDip } from '../../entities/waterParticle/WaterParticle';
import { dipAtStrength } from './skill/skillRules';
import { audioOrchestra } from '../../audio/AudioOrchestra';
import { MAX_SPINNER_SPEED } from '../../entities/spinner/spinner.data';
import { SpinnerState } from '../../entities/spinner/spinner.types';
import { LEVEL_UP_ACCENT } from '../game/levelUpAccent';
import { TAP_HINT_MARGIN } from './gestures';
import { maybeAffordCue } from './AffordCue';
import { countdownBeat } from './ShowCountdown';
import { applyFirstShowWarmup } from './firstShowWarmup';
import { trackFirstMinute } from './firstMinute';
import type { ShowFlow } from './ShowFlow';
import type { ShowKit } from './showKit';
import {
  isUrgent,
  secondsShown,
  stepClock,
  timedOut,
  urgencyPhase,
  waitingAtFloor,
  waterShare,
} from './showClock';
import { meanCharge, stepProgress } from './showRules';
import { isPlaying, type ShowState } from './showState';

/** Each musician's frame: its speed, what a change of state pays and sounds like, and the steam when one drops out of full. */
export function updateBand(
  kit: Pick<ShowKit, 'wall' | 'pay' | 'juice' | 'flair' | 'fx'>,
  state: Pick<ShowState, 'started' | 'firstShow' | 'phase'>,
  time: number,
  delta: number,
): void {
  // Behind the first-launch PLAY gate the first show's warm seat keeps spinning until GO.
  if (!state.started) applyFirstShowWarmup(kit.wall.spinners, state.firstShow, null);
  for (const spinner of kit.wall.spinners) {
    const result = spinner.update(time, delta);
    if (!result) continue;
    kit.pay.onSpinnerStateChange(result.previous, result.state, time);
    if (result.leveledUp && result.state === SpinnerState.FULL) kit.juice.arrived(spinner, time);
    if (result.leveledUp) {
      audioOrchestra.accent(LEVEL_UP_ACCENT[result.state]);
      kit.flair.sparkBurst(spinner, result.state);
    }
    if (
      result.previous === SpinnerState.FULL &&
      result.state !== SpinnerState.FULL &&
      !spinner.locked &&
      state.phase === 'play'
    ) {
      kit.fx.steam(spinner);
    }
  }
}

/** The phase's work: pays the band, lets the act's progress rise or fall and runs the show clock. */
export function runShow(
  kit: ShowKit,
  state: ShowState,
  flow: ShowFlow,
  time: number,
  delta: number,
): void {
  flow.climax.update(time, delta);
  if (state.phase === 'dried') {
    flow.windDown(delta);
    return;
  }
  if (!state.started) return;
  if (isPlaying(state)) kit.pay.update(time, delta);
  if (state.phase === 'frenzy' && !kit.frenzy.active) flow.finish();
  if (state.phase !== 'play') return;
  state.actMs += delta;
  const mean = meanCharge(kit.wall.charges(MAX_SPINNER_SPEED));
  state.progress = kit.drylings.capProgress(
    stepProgress(state.progress, mean, (delta / 1000) * state.fillScale * PLAY_EASE),
    state.act,
  );
  kit.hud.setProgress(state.progress);
  if (state.progress >= 1) flow.actFull();
  // The show clock runs only while an act is being played, and only where there is one. It is the
  // water bar: it drains steadily, never rises, and the show ends if it reaches empty first.
  if (state.phase !== 'play' || !Number.isFinite(state.timeLeftMs)) return;
  state.timeLeftMs = stepClock(state.timeLeftMs, delta, state.floorMs);
  const second = secondsShown(state.timeLeftMs);
  if (isUrgent(state.timeLeftMs) && second !== state.lastSecond) {
    audioOrchestra.tick(true);
    countdownBeat(kit.granny.scene, kit.leader, second);
  }
  state.lastSecond = second;
  if (timedOut(state.timeLeftMs)) {
    // So close that the act is given: the band was all but full when the water ran out.
    if (state.progress >= MERCY_PROGRESS) {
      state.progress = 1;
      flow.actFull();
    } else flow.dryOut();
  }
}

/** An act whose star is this full when the clock runs out still counts as won. */
const MERCY_PROGRESS = 0.9;
/** Every star fills this much faster than the economy model says (owner, 2026-12-14: three stars took too much skill once the water was on a trigger). The model itself is unchanged. */
const PLAY_EASE = 1.4;

/** The gestures, rings, hints, visitors and the musicians' own effects for this frame. */
export function runExtras(kit: ShowKit, state: ShowState, time: number, delta: number): void {
  trackFirstMinute(kit.scene, state, delta);
  const playing = isPlaying(state);
  if (playing) kit.gestures.update(time, delta);
  else kit.gestures.reset();
  const hand = kit.input.hasAimed() ? kit.fire.hand : null;
  kit.rings.update(time, kit.gestures.beatPhase(time), hand);
  kit.fx.update(time, playing);
  kit.leader?.update(kit.gestures.beatPhase(time));
  const acting = playing && state.phase === 'play';
  if (acting) maybeAffordCue(kit, state);
  // No visitors and no Dry-lings in the Grand Finale.
  const visiting = acting && !state.celebration;
  // The hands teach, they do not nag: they show only when the band has made no progress for a moment.
  if (acting)
    kit.progress.update(
      kit.wall.spinners.map((s) => [s, s.playingSpeed]),
      delta,
    );
  else kit.progress.rest();
  // One hand at a time: the Dry-ling's hand first, then the tap hand, then the gesture hand.
  kit.drylingHint.update(kit.drylings.hintTargets, visiting);
  const drylingHand = kit.drylingHint.showing;
  if (acting && !drylingHand) kit.tapHint.update(delta, hand, TAP_HINT_MARGIN);
  else kit.tapHint.dismiss();
  if (acting && !drylingHand && !kit.tapHint.showing) kit.hints.update(time);
  else kit.hints.dismiss(time);
  kit.drylings.update({
    time,
    delta,
    act: state.act,
    actMs: state.actMs,
    progress: state.progress,
    acting: visiting,
  });
  kit.menace.update(
    time,
    delta,
    [...kit.drylings.menaceSources, ...kit.visitors.menaceSources],
    acting,
  );
  // A visitor never shares the wall with a Dry-ling.
  kit.visitors.update(time, delta, visiting && !kit.drylings.out);
}

/** The HUD for this frame: the water bar at the show clock's share (orange and pulsing in its last seconds or waiting at the floor) and the coin bank. */
export function feedHud(kit: ShowKit, state: ShowState, time: number): void {
  const acting = state.phase === 'play' && state.started;
  kit.hud.update(
    time,
    waterShare(state.timeLeftMs, state.limitMs),
    state.shownCoins,
    acting ? urgencyPhase(state.timeLeftMs) : -1,
    acting && waitingAtFloor(state.timeLeftMs, state.floorMs),
  );
}

/**
 * How wide the jet looks: idle water is a thin trickle, and any press makes it clearly fatter
 * (owner: "I didn't really notice anything change when I pressed the spacebar"); a MAX surge is fattest.
 */
function lookWidth(level: number, surging: boolean): number {
  if (surging) return 1.5;
  if (level <= 0.01) return 0.5;
  return 0.9 + 0.5 * level;
}

/** Aiming within this many px of a visitor widens the jet by this much. */
const VISITOR_FOCUS_PX = 70;
const VISITOR_JET_BOOST = 1.3;

/** Pressure, the FIRE button, the aim line and the hit chain for this frame (report D1 and D3). */
export function runControls(kit: ShowKit, state: ShowState, time: number, delta: number): void {
  const held = kit.input.isFireHeld() || (kit.fireButton?.held ?? false);
  kit.fire.fireHeld = held;
  kit.pressure.update(delta, held);
  kit.cannon.setJetScale(lookWidth(kit.pressure.level, kit.pressure.surging));
  waterSound.setPressure(kit.pressure.level);
  const dip = dipAtStrength(kit.dip, kit.pressure.strength);
  setShotDip(dip);
  kit.fireButton?.update();
  const hand = kit.input.hasAimed() ? kit.fire.hand : null;
  // Aiming at a visitor (a treat to pop, a thief or blocker to clear) widens the jet a little.
  const onVisitor =
    hand !== null &&
    kit.visitors.aimPoints.some((v) => Math.hypot(v.x - hand.x, v.y - hand.y) < VISITOR_FOCUS_PX);
  kit.jet.setWidthScale(
    lookWidth(kit.pressure.level, kit.pressure.surging) * (onVisitor ? VISITOR_JET_BOOST : 1),
  );
  const landing =
    hand !== null &&
    kit.wall.spinners.some((s) => Math.hypot(s.x - hand.x, s.y - hand.y) < s.def.r * s.scaleX + 20);
  kit.aimLine.update(kit.gunSprite.getNozzleWorldPosition(), hand, landing, dip);
  kit.juice.update(time);
  kit.shadows.update();
  kit.fireHint.update(delta, isPlaying(state) && state.phase === 'play');
  kit.helpers.update(delta, isPlaying(state) && state.phase === 'play');
}
