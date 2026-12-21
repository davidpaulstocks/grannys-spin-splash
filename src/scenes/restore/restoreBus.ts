/** The Colour-In Tour's event bus (pure, unit-tested): typed on / off / once / emit over `RestoreEvents`. LEAD ONLY. */

import type { RestoreEventName, RestoreEvents } from './restore.types';

type Listener<K extends RestoreEventName> = (payload: RestoreEvents[K]) => void;
/** An event with no payload is emitted with no argument. */
type EmitArgs<K extends RestoreEventName> = RestoreEvents[K] extends undefined
  ? []
  : [RestoreEvents[K]];

export class RestoreBus {
  private readonly _listeners = new Map<RestoreEventName, Set<(payload: never) => void>>();

  /** Listens for `event` until `off` or `clear`. */
  on<K extends RestoreEventName>(event: K, listener: Listener<K>): this {
    let set = this._listeners.get(event);
    if (!set) {
      set = new Set();
      this._listeners.set(event, set);
    }
    set.add(listener as (payload: never) => void);
    return this;
  }

  /** Stops `listener` hearing `event`. */
  off<K extends RestoreEventName>(event: K, listener: Listener<K>): this {
    this._listeners.get(event)?.delete(listener as (payload: never) => void);
    return this;
  }

  /** Listens for the next `event` only. */
  once<K extends RestoreEventName>(event: K, listener: Listener<K>): this {
    const wrapped: Listener<K> = (payload) => {
      this.off(event, wrapped);
      listener(payload);
    };
    return this.on(event, wrapped);
  }

  /** Tells every listener of `event`, in the order they began listening. */
  emit<K extends RestoreEventName>(event: K, ...args: EmitArgs<K>): void {
    const set = this._listeners.get(event);
    if (!set) return;
    const payload = args[0] as never;
    for (const listener of [...set]) listener(payload);
  }

  /** How many listen to `event` (tests and debug). */
  count(event: RestoreEventName): number {
    return this._listeners.get(event)?.size ?? 0;
  }

  /** Forgets every listener (the scene's shutdown). */
  clear(): void {
    this._listeners.clear();
  }
}
