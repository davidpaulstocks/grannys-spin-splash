/** What the duel's ladder does for Granny's hearts (package D5), asked by `jeopardy/Jeopardy.ts`. With no duel nothing is given. */

import { activeDuel } from './duelSeam';
import { rungFor } from './ladder';

/** The blow about to land would take her last heart, and this round's plan lets her keep it (the splat still comes). */
export const duelSpares = (hearts: number): boolean => hearts === 1 && !!activeDuel()?.spares;

/** After this many knock-outs in this world she is given a fourth heart. */
export const duelHeart = (knockOuts: number): boolean =>
  !!activeDuel() && rungFor(knockOuts).extraHearts > 0;
