/** The shapes of a launcher's band style (band.data.ts, bandStyle.ts): what it is made of, its colours, how it is tied on. */

/** What the band is made of: each paints its own strip (paintBand.ts). */
export type BandKind =
  /** Plain surgical rubber, red or black, with fine fibres. */
  | 'rubber'
  /** Glossy candy-coloured tubing with soft diagonal stripes. */
  | 'candy'
  /** Two-tone braided cord. */
  | 'braid'
  /** Twisted three-ply rope. */
  | 'rope'
  /** Gold chain links (they do not stretch). */
  | 'chain'
  /** A glowing beam of energy with a white-hot core. */
  | 'energy'
  /** Frosted translucent ice-blue rubber. */
  | 'ice'
  /** Glossy green goo with bubbles in it. */
  | 'slime';

/** How the band's end is fixed to a fork tip. */
export type BindKind =
  /** Turns of cord with a knot. */
  | 'cord'
  /** A metal clamp with a rivet. */
  | 'clamp'
  /** A glowing ring. */
  | 'ring';

/** Everything needed to paint one launcher's band, its ties and its pouch. */
export interface BandStyle {
  readonly kind: BandKind;
  /** The band's body, its second colour (stripes, braid, links), and its glow or highlight. */
  readonly main: number;
  readonly accent: number;
  readonly glow: number;
  readonly bind: BindKind;
  readonly bindColour: number;
  /** The pouch's leather and its stitching. */
  readonly leather: number;
  readonly stitch: number;
  /** A highlight runs along the band now and then. */
  readonly shimmer: boolean;
  /** A twinkle rides the band. */
  readonly sparkle: boolean;
}

/** How a band shivers after a release: px at its middle, the period and fade of the swing, ms, how long it lasts, ms. */
export interface Wobble {
  readonly px: number;
  readonly periodMs: number;
  readonly tauMs: number;
  readonly ms: number;
}

/** A per-launcher override: any of the style's fields, the rest derived. */
export type BandOverride = Partial<BandStyle>;
