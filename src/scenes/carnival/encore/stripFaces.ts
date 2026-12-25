/**
 * Where the band strip's faces are, for the Encore (its meter rings sit round them, its show flies out of
 * them, a perk makes its musician's face hop). The strip registers itself while a world plays.
 */

export interface FaceSpot {
  readonly x: number;
  readonly y: number;
  /** The face's size on screen now, logical px. */
  readonly size: number;
  /** On screen and not hidden. */
  readonly shown: boolean;
}

export interface StripFaces {
  faceOf(placeId: string): FaceSpot | null;
  hop(placeId: string, scale?: number): void;
}

let faces: StripFaces | null = null;

export function setStripFaces(f: StripFaces | null): void {
  faces = f;
}

export function stripFaces(): StripFaces | null {
  return faces;
}
