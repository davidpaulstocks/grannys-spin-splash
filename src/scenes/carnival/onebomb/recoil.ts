/** The 3D launcher's jolt back on release: its foot, moved down by what `ReleasePush` says (none anywhere else). Free of Phaser. */

export const recoilSeam: { px: (() => number) | null } = { px: null };

export function recoiled(at: { x: number; y: number }): { x: number; y: number } {
  const by = recoilSeam.px?.() ?? 0;
  return by > 0 ? { x: at.x, y: at.y + by } : at;
}
