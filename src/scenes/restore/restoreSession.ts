/**
 * What a visit to a place writes down and reports (lane 8): the save's `restore` record (musicians
 * back, padlocks, done, the colour layer's strokes) and the Poki funnel events, both driven from
 * the bus. The scene opens one per place, calls `update` every frame, `flush` at a pause and
 * `close` at shutdown; nothing here has a clock of its own beyond the frame's own time.
 */

import * as funnel from '../../systems/funnel';
import * as report from '../../systems/funnelRestore';
import { saveManager } from '../../systems/SaveManager';
import { sessionClock } from '../../systems/sessionClock';
import { view } from '../../utils/view';
import type { RestoreKit } from './restoreKit';
import { carryAcrossTurn, resumedVisit } from './restoreResume';
import { stillMarksDue, stillnessMs, turnSnapshotOf, type StillMark } from './restoreSessionRules';
import { placeRecord, withPlaceRecord } from './restoreState';

const MS_PER_SECOND = 1000;

/** Once-a-session facts (the page's, not a place's): the first colour, the first musician back, gifts opened. */
const session = { coloured: false, backed: false, gifts: 0 };

/** Dev and tests: forgets what the session has reported. */
export function resetRestoreSession(): void {
  session.coloured = false;
  session.backed = false;
  session.gifts = 0;
}

export interface RestoreSession {
  /** One frame: minute marks and stillness (the scene calls it only while unpaused). */
  update(time: number, delta: number): void;
  /** Writes the record now, with the colour layer's strokes (a pause, a verse, a padlock). */
  flush(): void;
  /** The scene is shutting down: writes the record and carries a turned phone's visit across. */
  close(): void;
}

/** Starts recording and reporting a visit to the run's place. Reads the colour layer back from the save. */
export function openRestoreSession(kit: RestoreKit): RestoreSession {
  const { bus, ctx } = kit;
  const run = ctx.run;
  const placeId = run.placeId;
  const began = ctx.scene.time.now;
  const laidOutUpright = view.portrait;
  const seconds = (): number => (ctx.scene.time.now - began) / MS_PER_SECOND;
  const reported = new Set<StillMark>();
  let backs = placeRecord(saveManager.load(), placeId).back;
  let padlocks = run.padlocks;

  const write = (patch: Parameters<typeof withPlaceRecord>[2]): void => {
    saveManager.save(withPlaceRecord(saveManager.load(), placeId, patch));
  };
  const flush = (): void => {
    let wash: string | undefined;
    try {
      wash = kit.ports.wash.serialise() || undefined;
    } catch {
      wash = undefined;
    }
    write({ back: backs, padlocks, ...(wash ? { wash } : {}) });
  };

  const record = placeRecord(saveManager.load(), placeId);
  // A visit that carries on (a turned phone, a reloaded page) finds its band as it left it.
  if (!record.done) kit.ports.cast.restoreBack(record.back);
  const saved = record.wash;
  if (saved) {
    try {
      kit.ports.wash.restore(saved);
    } catch {
      // A colour layer that cannot read its strokes starts clean; nothing else is lost.
    }
  }
  if (!resumedVisit()) report.placeStarted(placeId);

  bus.on('land', () => {
    if (session.coloured) return;
    session.coloured = true;
    report.firstColoured(seconds());
  });
  bus.on('back', () => {
    backs = Math.min(run.musicians, backs + 1);
    write({ back: backs });
    report.musicianBack(placeId, backs);
    if (session.backed) return;
    session.backed = true;
    report.firstBacked(seconds());
  });
  bus.on('padlock', () => {
    padlocks = Math.min(3, padlocks + 1);
    flush();
  });
  bus.on('stageDone', ({ stage }) => {
    flush();
    report.stageCompleted(placeId, stage);
  });
  bus.on('giftOpened', () => {
    session.gifts += 1;
    report.giftOpened(session.gifts);
  });
  bus.on('leaderBack', () => {
    write({ done: true });
    funnel.leaderRescued();
    funnel.placeCompleted(placeId);
  });
  bus.on('busArrived', () => report.busStopArrived(placeId));
  bus.on('busLeaving', () => funnel.busCompleted(placeId));
  bus.on('twist', ({ kind, phase }) => report.twistReported(kind, phase));
  bus.on('pause', flush);

  return {
    update(time, delta) {
      for (const minute of sessionClock.advance(delta, run.live)) funnel.minuteReached(minute);
      if (!run.live || run.leaving) return;
      for (const mark of stillMarksDue(stillnessMs(run, time), reported)) report.stillStarted(mark);
    },
    flush,
    close() {
      flush();
      carryAcrossTurn(turnSnapshotOf(run, view.portrait !== laidOutUpright));
    },
  };
}
