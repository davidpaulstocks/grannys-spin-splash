import { SWARM, SWARM_ON } from '../waves/swarm.data';

/** Every number of Chain Splash (`?arm=chain:on`): a soaked creature bursts into a splash of its own that soaks the ones beside it. */

export const CHAIN = {
  /** A burst creature's own splash reaches this far from its centre: a share of its size plus a few px. */
  reachShare: 0.7,
  reachPx: SWARM_ON ? SWARM.reachPx : 56,
  /** Upright the creatures are drawn smaller and stand closer: the reach is scaled like them. */
  portraitScale: 0.9,
  /** Each link bursts this long after the one that soaked it, ms: a ripple the eye can follow. */
  linkDelayMs: 140,
  /** The most pops one shot's chain can reach, sideways and upright (frame cost, and a wave must not vanish in one go every time; a phone's stage is narrower and its groups smaller). */
  maxLinks: { landscape: 7, portrait: 5 },
  /** Extra gold for link n (the second pop is n = 2): this much times n. */
  linkGold: 6,
  /** A chain this long shows its count; this long ends with the band's flourish and a camera kick. */
  showFrom: 2,
  bigFrom: 4,
  /** A soaked creature that has not burst this long after its ripple was never going to (tough, shielded), ms. */
  settleMs: 260,
  /** The ripple ring: the radius the pooled ring swells to at scale 1, px, and how many droplets a link throws. */
  ringFinalPx: 96,
  droplets: 7,
} as const;
