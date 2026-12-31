/**
 * What to do after the graphics chip has dropped the game's drawing context (pure, unit-tested). Poki's
 * mobile playtest of 24a: a phone at 4 frames a second in the second world logged "WebGL Context lost.
 * Renderer disabled" and showed a dead picture until the player gave up. The browser usually gives the
 * context back within a second or two; Phaser rebuilds its textures then and the world is rebuilt on the
 * spot. If it has not come back after `RELOAD_AFTER_MS` the page is reloaded, which starts the Carnival
 * again at the same place from the save behind the page's own loading screen.
 */

export const RELOAD_AFTER_MS = 5000;

/** Emitted on `game.events` when the context is back and the scene on screen should rebuild its world. */
export const CONTEXT_REBUILD = 'context-rebuild';

export type ContextPlan = 'wait' | 'rebuild' | 'reload';

/** `lostForMs` since the loss, whether the context is back; a hidden page waits (the browser holds GPU work for it). */
export function contextPlan(lostForMs: number, restored: boolean, hidden: boolean): ContextPlan {
  if (restored) return 'rebuild';
  if (hidden) return 'wait';
  return lostForMs >= RELOAD_AFTER_MS ? 'reload' : 'wait';
}
