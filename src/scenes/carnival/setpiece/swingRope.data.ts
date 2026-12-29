/** A swing's rope: two twisted ropes in an A-frame from the top edge to the seat. One switch and every number. */
export const SWING_ROPE = {
  /** False falls back to the old single thin line. */
  on: true,
  /** Drawn thickness of one rope, logical px. */
  width: 9,
  /** One twist of the strands, logical px of rope. */
  twist: 30,
  /** Ink outline, logical px. */
  outline: 2.5,
  /** The ropes' top ends are this far apart, as a share of the body's size (a little wider than the seat). */
  topSpread: 0.5,
  /** Where they meet the seat, as a share of the body's size either side of its middle. */
  seatSpread: 0.2,
  /** How far down the body they are tied (share of size above its middle). */
  seatRise: 0.4,
  /** The knot at the seat, logical px across. */
  knot: 11,
  /** Ink. */
  ink: 0x1f2138,
  /** Strand highlight mixed toward Cloud. */
  highlight: 0.35,
} as const;
