/**
 * Drives the Concert's treats from `concertEvents.ts`: it asks the pure schedule each frame and
 * sends the treat through the existing `ShowVisitors` (its own timetable is not used). The
 * menaces are `enemy/EnemyDirector`'s.
 */

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { openingEvents, stepEvents, type ConcertEventKind, type EventState } from './concertEvents';
import type { ConcertKit } from './concertKit.types';

export class ConcertEventDriver {
  private _state: EventState;
  private _timeMs = 0;
  /** What has come, in order, for the dev tools and the tests. */
  readonly log: ConcertEventKind[] = [];
  /** While true the schedule waits (the surprise ladder is being climbed): its clock does not run. */
  hold = false;

  constructor(
    private readonly _kit: ConcertKit,
    placeId: string,
  ) {
    const placeIndex = Math.max(
      0,
      MAP_PLACES.findIndex((p) => p.id === placeId),
    );
    this._state = openingEvents(placeIndex);
  }

  /** One frame. `live` is true once the player has begun. */
  update(delta: number, live: boolean): void {
    if (!live || this.hold) return;
    this._timeMs += delta;
    const { event, state } = stepEvents(this._state, {
      timeMs: this._timeMs,
      treatOut: this._kit.visitors.hasLive('treat'),
    });
    this._state = state;
    if (event && this._kit.visitors.summonKind('treat')) this.log.push(event);
  }
}
