/** What the dev tools' `__showDebug.state()` reports about a running show. */

import { MAX_SPINNER_SPEED } from '../../entities/spinner/spinner.data';
import { waterShare } from './showClock';
import type { ClimaxBeat } from './climax/climaxRules';
import type { ShowKit } from './showKit';
import { meanCharge } from './showRules';
import type { ShowDebugState, ShowState } from './showState';

/** The show's state for the console. */
export function showDebugState(
  kit: ShowKit,
  state: ShowState,
  climax: ClimaxBeat = 'idle',
): ShowDebugState {
  const charges = kit.wall.charges(MAX_SPINNER_SPEED);
  return {
    phase: state.phase,
    climax,
    act: state.act,
    actsDone: state.actsDone,
    water: waterShare(state.timeLeftMs, state.limitMs),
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
    timeLeft: state.timeLeftMs / 1000,
    timeLimit: state.limitMs / 1000,
    drylings: kit.drylings.live,
    bossDefeated: kit.drylings.bossDefeated,
    menaces: kit.menace.holdings.menaces,
    menaceLost: kit.menace.holdings.lost,
    leader: kit.leader
      ? {
          freed: kit.leader.freed,
          sketchAlpha: kit.leader.sketchAlpha,
          padlocks: kit.leader.padlocksOn,
          caged: kit.leader.caged,
          ...kit.leader.spot,
        }
      : null,
  };
}
