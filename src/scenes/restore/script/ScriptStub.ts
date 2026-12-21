/**
 * Lane 0's stub for script/: enough of the loop to play a place end to end with no timers. It shows
 * the first musician, then (after each return) the next hidden ones of the verse up to the faded
 * limit; at each stage mark it pops a padlock (gift at the Garden's first), opens the cage after the
 * third, parks the bus at verse three's first return and boards it when the bandleader is back.
 * Beats run at once. Lane 4 replaces it with `stagePlan`, `BeatQueue`, `StageDirector` and the
 * open-loop rule (breaths, gaps and delays, docs/FINAL_STRATEGY.md, lane 4).
 */

import { NEXT_FADE_IN_MS, PADLOCK_BEAT_MS } from '../restore.data';
import { maxFadedVisible, stageMarks } from '../restoreRules';
import type {
  Beat,
  CastMember,
  RestoreContext,
  RestoreEvents,
  RestoreMark,
  ScriptPort,
  Want,
} from '../restore.types';

const PADLOCKS = 3;
/** Water enough to bring back anything at once (debug walks). */
const FLOOD_SECONDS = 1e6;

export class ScriptStub implements ScriptPort {
  readonly busy = false;
  private readonly _marks: readonly number[];
  private readonly _onBack = (e: RestoreEvents['back']): void => this._back(e.member);
  private readonly _onLeaderBack = (): void => this._leaderBack();

  constructor(private readonly _ctx: RestoreContext) {
    this._marks = stageMarks(_ctx.run.placeIndex, _ctx.run.musicians);
  }

  start(): void {
    this._ctx.bus.on('back', this._onBack).on('leaderBack', this._onLeaderBack);
    this._showNext();
  }

  update(): void {
    // Nothing in the stub.
  }

  destroy(): void {
    this._ctx.bus.off('back', this._onBack).off('leaderBack', this._onLeaderBack);
  }

  queue(beat: Beat): void {
    this._ctx.bus.emit('beat', { kind: beat.kind, phase: 'start' });
    beat.run();
    this._ctx.bus.emit('beat', { kind: beat.kind, phase: 'end' });
  }

  wantInView(): Want | null {
    const { cast, leader } = this._ctx.ports;
    if (cast.members.some((m) => m.state === 'faded' || m.state === 'soaking'))
      return 'fadedMusician';
    if (leader.state !== 'back') return 'cagedLeader';
    return this._ctx.run.bus === 'away' ? null : 'nextAnimalOnBus';
  }

  finishStage(): void {
    const { run, ports } = this._ctx;
    if (run.stage >= PADLOCKS) return;
    const target = this._marks[run.stage] ?? run.musicians;
    for (const m of ports.cast.members) if (m.seat < target) ports.cast.bringBack(m.seat);
  }

  skipTo(mark: RestoreMark): void {
    const { run, ports } = this._ctx;
    if (mark === 'firstBack') {
      const first = ports.cast.members.find((m) => m.state !== 'back' && m.state !== 'hidden');
      if (first) ports.cast.bringBack(first.seat);
      return;
    }
    const padlocks = mark === 'padlock1' ? 1 : mark === 'padlock2' ? 2 : PADLOCKS;
    for (let i = 0; i < PADLOCKS && run.padlocks < padlocks; i++) this.finishStage();
    if (mark !== 'leaderBack' && mark !== 'busLeaves') return;
    const box = ports.leader.cageBox();
    const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    ports.leader.takeWater({ ...middle, seconds: FLOOD_SECONDS, splash: false }, FLOOD_SECONDS);
    if (mark === 'busLeaves') ports.travel.leave();
  }

  private _back(member: CastMember): void {
    const { run, ports } = this._ctx;
    if (run.stage === 2 && run.bus === 'away') ports.travel.arrive();
    if (
      run.stage < PADLOCKS &&
      ports.cast.backCount() >= (this._marks[run.stage] ?? run.musicians)
    ) {
      this.queue({
        kind: 'padlock',
        ms: PADLOCK_BEAT_MS,
        closes: true,
        run: () => this._padlock(member),
      });
    }
    this._showNext();
  }

  private _padlock(from: CastMember): void {
    const { run, bus, ports } = this._ctx;
    const index = run.stage;
    run.stage = (index + 1) as 1 | 2 | 3;
    run.padlocks = run.stage;
    bus.emit('stageDone', { stage: run.stage });
    bus.emit('padlock', { index });
    ports.leader.padlockBeat(index, { x: from.x, y: from.y });
    if (run.placeIndex === 0 && index === 0) ports.gifts.offer('padlock');
    if (run.stage === PADLOCKS) ports.leader.openCage();
  }

  private _leaderBack(): void {
    const { bus, ports } = this._ctx;
    bus.emit('chorus');
    ports.gifts.offer('finale');
    ports.travel.arrive();
    ports.travel.board();
  }

  private _showNext(): void {
    const { run, ports } = this._ctx;
    if (run.stage >= PADLOCKS) return;
    const members = ports.cast.members;
    const back = ports.cast.backCount();
    const faded = members.filter((m) => m.state === 'faded' || m.state === 'soaking').length;
    const room = maxFadedVisible(run.placeIndex, back) - faded;
    const verseEnd = this._marks[run.stage] ?? run.musicians;
    const next = members
      .filter((m) => m.state === 'hidden' && m.seat < verseEnd)
      .slice(0, Math.max(0, room))
      .map((m) => m.seat);
    if (next.length > 0) ports.cast.show(next, NEXT_FADE_IN_MS);
  }
}
