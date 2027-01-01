/**
 * The duel's one lesson, wordless and once ever (package D7): the first gold throw of the first duel (the
 * Garden's, or with the 40-second Garden, which has none, the next world's) comes slowly, with the painted hand tapping it. It is marked in the save as it starts, so it is never
 * shown again, whatever the player does with it.
 */

import type Phaser from 'phaser';

import { saveManager } from '../../../systems/SaveManager';
import { FollowHand } from '../FirstHand';
import type { CarnivalState } from '../carnivalState';
import { expressSwitch } from '../gardenlen/express';
import { LESSON } from './duel.data';
import type { DuelEvent } from './duel.types';
import { goldThing } from './goldLive';

/** Whether this throw is the lesson (pure): a throw in the Garden (`anyPlace`: in any world) by a player who has never had it. */
export function lessonDue(
  placeId: string,
  e: DuelEvent,
  teachDone: readonly string[],
  anyPlace = false,
): e is Extract<DuelEvent, { type: 'flight' }> {
  return (
    e.type === 'flight' &&
    e.q.kind === 'throw' &&
    (anyPlace || placeId === LESSON.place) &&
    !teachDone.includes(LESSON.key)
  );
}

/** The world's slow motion is topped up to this each frame, ms, and runs out by itself if the fight stops being stepped. */
const TOP_UP_MS = 120;

export class ReturnTeach {
  private _hand: FollowHand | null = null;
  private _done = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _placeId: string,
    private readonly _state: Pick<CarnivalState, 'slowMs' | 'slowScale'>,
  ) {}

  /** The lesson is on (the read-out of the checks). */
  get on(): boolean {
    return this._hand !== null;
  }

  tell(e: DuelEvent): void {
    if (e.type === 'returned' || e.type === 'landed' || e.type === 'cancel' || e.type === 'over')
      this.stop();
    if (this._done || e.type !== 'flight') return;
    const save = saveManager.load();
    if (!lessonDue(this._placeId, e, save.teachDone, expressSwitch())) {
      this._done =
        save.teachDone.includes(LESSON.key) || (!expressSwitch() && this._placeId !== LESSON.place);
      return;
    }
    this._done = true;
    saveManager.save({ ...save, teachDone: [...save.teachDone, LESSON.key] });
    this._hand = new FollowHand(this._scene);
  }

  /** One frame, real ms. */
  update(dtMs: number): void {
    if (!this._hand) return;
    const g = goldThing()?.spot();
    if (!g) return;
    this._hand.step(g.x, g.y, dtMs);
    this._state.slowScale = LESSON.slowScale;
    this._state.slowMs = Math.max(this._state.slowMs, TOP_UP_MS);
  }

  stop(): void {
    if (!this._hand) return;
    this._hand.destroy();
    this._hand = null;
    const s = this._state;
    if (s.slowScale === LESSON.slowScale) s.slowMs = s.slowScale = 0;
  }
}
