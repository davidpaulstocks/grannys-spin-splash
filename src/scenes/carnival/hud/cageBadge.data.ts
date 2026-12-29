/** The corner cage as a progress badge, not a target: a translucent HUD plate with three padlock pips, a smaller cage. One switch and every number. */
export const CAGE_BADGE = {
  /** False puts the corner cage back as it was (no plate, full size, solid). */
  on: true,
  /** The corner cage's size against the old one (the climax cage keeps its own size). */
  shrink: 0.8,
  /** The cage's own opacity in its corner. */
  cageAlpha: 0.85,
  /** The plate: opacity, how far it reaches past the cage's sides and top, its corner radius and Ink outline, logical px. */
  plateAlpha: 0.62,
  padX: 14,
  padTop: 10,
  radius: 16,
  outline: 3,
  /** The row of pips under the cage: its height, each pip's diameter and the gap. */
  rowH: 30,
  pip: 16,
  pipGap: 10,
  /** Depth: over the dim, under the cage. */
  depth: 1.5,
  /** The plate fades out over this many seconds when the finale begins. */
  fadeS: 0.3,
} as const;
