/** What an enemy looks like and does on screen (the logic is `WallEnemy`'s). */

/** How an enemy goes: washed away, dried and flaked off, or knocked off the line. */
export type LeaveHow = 'washed' | 'dried' | 'knocked';

export interface EnemyLook {
  /** The impact: it lands on the wall. */
  arrive(): void;
  /** Where it is (the middle of what it covers) and the radius that holds the covered group, every frame. */
  place(x: number, y: number, radius: number): void;
  /** One frame: how far it is cleared (0 to 1), how long it has been out and whether it is shivering. */
  tick(progress: number, ageMs: number, nagging: boolean, leaving: boolean, deltaMs: number): void;
  /** It goes; `done` is called once its goodbye has played. */
  leave(how: LeaveHow, done: () => void): void;
  /** Removes it at once. */
  destroy(): void;
}
