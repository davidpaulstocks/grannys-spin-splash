/**
 * What the game knows about a launcher whose new pictures are cut and have passed the identity gate
 * (docs/LAUNCHER_PIPELINE.md). The values are measured by tools/launcherkit and reach the game as
 * the generated table of `newArt.data.ts`, read by `newArtTable.ts`.
 */

/** Where a band is tied: [leftX, leftY, rightX, rightY] as shares of the rig picture. */
export type NewTies = readonly [number, number, number, number];

/** A point of the rig picture: [x, y] as shares of it. */
export type NewSeat = readonly [number, number];

/** A box of the rig picture: [left, top, right, bottom] as shares of it. */
export type NewBox = readonly [number, number, number, number];

/**
 * A two-part rig: the pivot and where each arm picture lies, as shares of the rig picture; the arm's tip
 * in frames a, b and c, which way it turns from rest to drawn (1 clockwise on screen, -1 not), and
 * how the swing is shown: turned about the pivot, or tilted toward the viewer (foreshortened).
 */
export interface NewArmParts {
  readonly pivot: NewSeat | null;
  readonly armFar: NewBox;
  readonly armNear: NewBox;
  readonly tips?: readonly [NewSeat, NewSeat, NewSeat];
  readonly swing?: 1 | -1;
  readonly mode?: 'tilt' | 'turn';
}

/** A launcher whose new pictures are cut and have passed the identity gate. */
export interface NewLauncherArt {
  /** Rig frames cut: 1 (rest only) or 3 (rest, drawn, released). */
  readonly frames: 1 | 3;
  /** Room above the rest frame's own top, as a share of the picture's height. */
  readonly top: number;
  /** Where the shot sits at rest, [x, y] as shares of the rig picture: frame a's of `seats`. */
  readonly seat: NewSeat;
  /**
   * Where the shot sits in frames a, b and c (one frame: a's three times). A launcher with no band
   * carries its shot in its cup, nozzle or muzzle, which moves between the frames.
   */
  readonly seats: readonly [NewSeat, NewSeat, NewSeat];
  /** The band's ties in frames a, b and c; null for a launcher with no band. */
  readonly ties: readonly [NewTies, NewTies, NewTies] | null;
  /** Where a giant's tiny Granny stands at the controls, [x, y] as shares of the rig picture (S5, S6). */
  readonly granny?: NewSeat;
  /** The rig picture's width over its height. */
  readonly aspect: number;
  /** The card's width over its height. */
  readonly cardAspect: number;
  /** True when its projectile picture is cut. */
  readonly ammo: boolean;
  /** A launcher with no band: its cup, nozzle or muzzle's width in the rest frame, as a share of the picture's. */
  readonly cup?: number;
  /** A two-part rig's arm (see `NewArmParts`). */
  readonly parts?: NewArmParts;
}
