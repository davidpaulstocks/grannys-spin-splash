/** What the fight and a villain's 3D body tell each other, keyed by the fighter himself (no imports either way). */

const taunting = new WeakMap<object, number>();
const loading = new WeakMap<object, number>();

/** What the body says of itself each frame it is drawn. */
export interface BodySays {
  /** He holds up what he is about to throw. */
  readonly carries: boolean;
  /** Where his head is, logic px from his middle. */
  readonly head: { readonly x: number; readonly y: number };
}
const said = new WeakMap<object, BodySays & { readonly at: number }>();
/** A body not heard from for this long is not drawn any more (the stage went back to pictures), ms. */
const FRESH_MS = 250;

/** The fight says he laughs or threatens for `ms` (his painted poses have no laugh of their own); gives `ms` back. */
export function taunts(who: object, ms: number): number {
  taunting.set(who, ms);
  return ms;
}

/** The body asks, `dtMs` on: whether he still laughs. */
export function stillTaunts(who: object, dtMs: number): boolean {
  const left = taunting.get(who) ?? 0;
  if (left <= 0) return false;
  taunting.set(who, left - dtMs);
  return true;
}

export function bodySays(who: object, s: BodySays, now: number = performance.now()): void {
  said.set(who, { ...s, at: now });
}

function heard(who: object, now: number): BodySays | null {
  const s = said.get(who);
  return s && now - s.at < FRESH_MS ? s : null;
}

/** The fight says how long the wind-up has left and asks whether his body shows the missile itself, so the picture of it is not drawn as well. */
export function carriesOwn(who: object, leftMs: number, now: number = performance.now()): boolean {
  loading.set(who, leftMs);
  return heard(who, now)?.carries ?? false;
}

export const loadLeft = (who: object): number => loading.get(who) ?? Infinity;

/** The weak spot `w` of `who`, on the head his body has this frame; as it was for a painted villain. */
export function onHead<W extends { readonly x: number; readonly y: number }>(
  who: { readonly x: number; readonly y: number },
  w: W,
  now: number = performance.now(),
): W {
  const s = heard(who, now);
  return s ? { ...w, x: who.x + s.head.x, y: who.y + s.head.y } : w;
}

const splashed = new WeakSet<object>();

/** The fight says a splash has landed on `who`. */
export function struck(who: object): void {
  splashed.add(who);
}

/** Whether one has landed since this was last asked. The body asks, not his squash: at 45 frames a second and under that has faded before it is first read. */
export const wasStruck = (who: object): boolean => splashed.delete(who);
