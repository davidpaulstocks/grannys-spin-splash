/** Pure rules for the painted launchers: which blasters have one, and how the picture follows the pull. */

/** How much shorter the picture is drawn at a full pull (the frame sinks toward the hands). */
export const PULL_SQUASH = 0.07;
/** How far the picture is drawn back along its barrel at a full pull, px. */
export const PULL_BACK_PX = 16;
/** The picture's draw frame replaces the rest frame from this pull fraction. */
export const DRAW_FRAME_FROM = 0.5;

/** The look of the launcher at a pull fraction (0 rest, 1 full): `frame` is `rest` or `draw`. */
export function launcherPose(fraction: number): {
  frame: 'rest' | 'draw';
  squash: number;
  backPx: number;
} {
  const f = Math.max(0, Math.min(1, Number.isFinite(fraction) ? fraction : 0));
  return {
    frame: f >= DRAW_FRAME_FROM ? 'draw' : 'rest',
    squash: 1 - PULL_SQUASH * f,
    backPx: PULL_BACK_PX * f,
  };
}

/** The launcher picture of a blaster, or null when it has none (the rear-view blaster is used instead). */
export function launcherArt(
  gunId: string,
  table: Readonly<Record<string, number>>,
): { key: string; path: string; muzzleX: number } | null {
  const x = table[gunId];
  if (x === undefined) return null;
  return {
    key: `launcher_${gunId}`,
    path: `sprites/rig/launchers/${gunId}.webp`,
    muzzleX: x,
  };
}
