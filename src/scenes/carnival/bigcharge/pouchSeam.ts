/** Where the pouch is while a pull is held (the sling tells this each frame it feeds the charge), and the jitter the big charge shakes it by. */

export const pouchSeam: {
  at: { x: number; y: number } | null;
  frame: number;
  jitter: { x: number; y: number };
} = { at: null, frame: -10, jitter: { x: 0, y: 0 } };

/** A frame of a held pull with its pouch at `p`. */
export function notePouch(p: { x: number; y: number }, frame: number): void {
  pouchSeam.at = p;
  pouchSeam.frame = frame;
}
