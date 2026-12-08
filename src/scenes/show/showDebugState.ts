/** What the dev tools' `__showDebug.state()` reports about a running show. */

import { MAX_SPINNER_SPEED } from '../../entities/spinner/spinner.data';
import type { ShowKit } from './showKit';
import { meanCharge } from './showRules';
import type { ShowDebugState, ShowState } from './showState';

/** The show's state for the console. */
export function showDebugState(kit: ShowKit, state: ShowState): ShowDebugState {
  const charges = kit.wall.charges(MAX_SPINNER_SPEED);
  return {
    phase: state.phase,
    act: state.act,
    actsDone: state.actsDone,
    wetness: state.wetness,
    mean: meanCharge(charges),
    onStage: kit.wall.spinners.length,
    coins: kit.pay.coins,
    started: state.started,
    bloom: kit.bloom !== null,
    progress: state.progress,
    musicians: kit.wall.spinners.map((spinner, seat) => ({
      seat,
      instrument: kit.gestures.instruments[seat] ?? '',
      gesture: kit.gestures.gestureOf(spinner),
      charge: charges[seat] ?? 0,
    })),
    combo: kit.gestures.combo,
    visitors: kit.visitors.liveIds,
    encoreUsed: state.encoreUsed,
    drylings: kit.drylings.live,
    bossDefeated: kit.drylings.bossDefeated,
    leader: kit.leader
      ? { freed: kit.leader.freed, sketchAlpha: kit.leader.sketchAlpha, ...kit.leader.spot }
      : null,
  };
}
