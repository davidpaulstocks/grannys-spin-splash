/**
 * The painted hit effects (public/sprites/fx/, cut by tools/cut-fx.py): each file is one strip of
 * equal cells, left to right. Fetch them behind the play, never before the first frame. The grey ones
 * are light greys with a dark outline, so `setTint(colour)` gives them the launcher's colour.
 */
export interface FxArt {
  /** Texture key. */
  readonly key: string;
  /** Path under public/. */
  readonly path: string;
  /** Size of one cell in px. */
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly frames: number;
  /** Greys only: tint it. The others carry their own colours. */
  readonly tintable: boolean;
  /** Where the picture is held: 0.5, 0.5 is its middle; the muzzle burst grows up from its foot. */
  readonly originX: number;
  readonly originY: number;
}

const art = (
  id: string,
  frames: number,
  frameWidth: number,
  options: { frameHeight?: number; tintable?: boolean; originY?: number } = {},
): FxArt => ({
  key: `fx_${id}`,
  path: `sprites/fx/${id}.webp`,
  frameWidth,
  frameHeight: options.frameHeight ?? frameWidth,
  frames,
  tintable: options.tintable ?? false,
  originX: 0.5,
  originY: options.originY ?? 0.5,
});

export const FX_ART = {
  /** The hit: a tight burst, two growing splats, the ring breaking, the last drops. One scale for all five. */
  splat: art('splat', 5, 256, { tintable: true }),
  /**
   * White glints and hot core for splat frames 0 to 2, laid over them at the same place and drawn size,
   * never tinted: a tint would colour the core.
   */
  splatCore: art('splat_core', 3, 128),
  /** The hit spark: a jagged star. */
  spark: art('spark', 1, 192, { tintable: true }),
  /** Water leaving the fork, painted going straight up; turn it to the throw. */
  muzzle: art('muzzle', 3, 256, { tintable: true, originY: 1 }),
  /** Three wet marks for the lawn or floor, already painted lying flat; pick one. */
  mark: art('mark', 3, 192, { frameHeight: 112, tintable: true }),
  /** The boss's last blow: Ink, white and gold, to be stretched over the screen for a frame or two. */
  impact: art('impact', 1, 512),
} as const;

/** What flies off a boss, by place: three pieces each, loaded with the boss. */
export const BOSS_PIECES: Readonly<Record<string, FxArt>> = {
  /** Baron Crow-Bar: top hat, coat button, straw tuft. */
  garden: art('pieces_garden', 3, 128),
  /** Chef Chop-Chop: chef's hat, pan lid, apron string. */
  kitchen: art('pieces_kitchen', 3, 128),
};
