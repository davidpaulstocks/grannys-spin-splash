/** Debug walks for script/ (`__restoreDebug.finishStage` and `skipTo`): play forward by flushing the beat queue. */

import type { RestoreMark, RestorePorts, RestoreRun } from '../restore.types';
import { DEBUG_FLOOD_SECONDS, PADLOCK_COUNT, SKIP_PASS_LIMIT } from './script.data';
import type { StagePlan } from './stagePlan';

export interface DebugHost {
  readonly run: RestoreRun;
  readonly ports: RestorePorts;
  readonly plan: StagePlan;
  /** Runs every queued beat at once. */
  flush(): void;
}

/** Brings back the rest of the verse in progress (its beats run when the queue is next flushed or stepped). */
export function finishVerse(h: DebugHost): void {
  const { run, ports, plan } = h;
  if (run.stage >= PADLOCK_COUNT) return;
  const target = plan.verses[run.stage]?.to ?? run.musicians;
  for (const m of ports.cast.members) if (m.seat < target) ports.cast.bringBack(m.seat);
}

/** Plays forward to `mark`, running every beat on the way at once. */
export function skipToMark(h: DebugHost, mark: RestoreMark): void {
  const { run, ports } = h;
  if (mark === 'firstBack') {
    const first = ports.cast.members.find((m) => m.state !== 'back');
    if (first) ports.cast.bringBack(first.seat);
    h.flush();
    return;
  }
  const padlocks = mark === 'padlock1' ? 1 : mark === 'padlock2' ? 2 : PADLOCK_COUNT;
  for (let pass = 0; pass < SKIP_PASS_LIMIT && run.padlocks < padlocks; pass++) {
    finishVerse(h);
    h.flush();
  }
  h.flush();
  if (mark !== 'leaderBack' && mark !== 'busLeaves') return;
  const box = ports.leader.cageBox();
  const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  ports.leader.takeWater(
    { ...middle, seconds: DEBUG_FLOOD_SECONDS, splash: false },
    DEBUG_FLOOD_SECONDS,
  );
  h.flush();
  if (mark === 'busLeaves' && run.bus !== 'leaving' && run.bus !== 'gone') ports.travel.leave();
}
