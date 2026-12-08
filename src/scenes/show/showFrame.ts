/**
 * What the Show does each frame in its current phase, outside the scene's own wiring: pays the
 * band and moves the wetness and the act's progress, and runs the gestures, rings, hints,
 * visitors and the musicians' own effects.
 */

import { MAX_SPINNER_SPEED } from '../../entities/spinner/spinner.data';
import { TAP_HINT_MARGIN } from './gestures';
import type { ShowFlow } from './ShowFlow';
import type { ShowKit } from './showKit';
import { FIRST_SHOW_FLOOR, floorFor, meanCharge, stepProgress, stepWetness } from './showRules';
import { isPlaying, type ShowState } from './showState';

/** The phase's work: pays the band, and lets the wetness and the act's progress rise or fall. */
export function runShow(
  kit: ShowKit,
  state: ShowState,
  flow: ShowFlow,
  time: number,
  delta: number,
): void {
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
  state.wetness = stepWetness({
    wetness: state.wetness,
    mean,
    actSeconds: state.actMs / 1000,
    dtSeconds: delta / 1000,
    drainScale: state.drainScale,
    // The Grand Finale cannot dry out: the gentle floor holds for all three acts.
    floor: state.celebration ? FIRST_SHOW_FLOOR : floorFor(state.firstShow, state.act),
  });
  state.progress = kit.drylings.capProgress(
    stepProgress(state.progress, mean, delta / 1000),
    state.act,
  );
  kit.hud.setProgress(state.progress);
  if (state.progress >= 1) flow.actFull();
  if (state.wetness <= 0) flow.dryOut();
}

/** The gestures, rings, hints, visitors and the musicians' own effects for this frame. */
export function runExtras(kit: ShowKit, state: ShowState, time: number, delta: number): void {
  const playing = isPlaying(state);
  if (playing) kit.gestures.update(time, delta);
  else kit.gestures.reset();
  const hand = kit.input.hasAimed() ? kit.fire.hand : null;
  kit.rings.update(time, kit.gestures.beatPhase(time), hand);
  kit.fx.update(time, playing);
  kit.leader?.update(kit.gestures.beatPhase(time));
  const acting = playing && state.phase === 'play';
  // No visitors and no Dry-lings in the Grand Finale.
  const visiting = acting && !state.celebration;
  if (acting) kit.tapHint.update(delta, hand, TAP_HINT_MARGIN);
  else kit.tapHint.dismiss();
  // One hand at a time: the tap hand comes first.
  if (acting && !kit.tapHint.showing) kit.hints.update(time);
  else kit.hints.dismiss(time);
  kit.drylings.update({
    time,
    delta,
    act: state.act,
    actMs: state.actMs,
    progress: state.progress,
    acting: visiting,
  });
  // A visitor never shares the wall with a Dry-ling.
  kit.visitors.update(time, delta, visiting && !kit.drylings.out);
}
