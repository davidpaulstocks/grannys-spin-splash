/** The rustle in the leaves that says where the next creature is (docs/GARDEN_FIRST30_2026-12-29.md, F). */

/** The kill switch (`?rustle=0` in a test link): false gives back the plain swish of before. */
export const RUSTLE_ON = true;

export const RUSTLE_SOUND = {
  /** The tell sounds this long before the creature's face shows, ms (a caller says how long it has). */
  leadMs: 550,
  /** A cover stirred this gently (or less) is the tell; harder is something bursting out of it. */
  tellForce: 0.6,
  /** The tell: small breaths of leaf noise in a row, uneven, the last the loudest. Seconds after the first, level. */
  tell: [
    [0, 0.5],
    [0.09, 0.35],
    [0.24, 0.8],
    [0.31, 1],
  ],
  /** The burst: two quick breaths. */
  burst: [
    [0, 1],
    [0.12, 0.7],
  ],
  breathS: 0.085,
  tellGain: 0.17,
  burstGain: 0.15,
  /** The leaves' own band, Hz, near; how much duller and softer at depth 1. */
  hz: 3800,
  farHz: 1500,
  farGain: 0.55,
  q: 0.8,
  /** It gives way to anything that is a hit, and is never on two covers' tells within this long, ms. */
  priority: 1,
  againMs: 180,
} as const;

/** Where each cover stands to the ear: depth 0 (Granny) to 1 (the fence), and left or right when the caller does not say. A new cover needs a row; one without is taken as the middle of the lawn. */
export const COVER_EAR: Readonly<Record<string, { readonly depth: number; readonly pan: number }>> =
  {
    bush: { depth: 0.35, pan: -0.6 },
    tree: { depth: 0.45, pan: 0.5 },
    hedge: { depth: 0.8, pan: 0.1 },
  };
