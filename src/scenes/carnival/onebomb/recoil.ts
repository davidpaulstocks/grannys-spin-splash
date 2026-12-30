/** The 3D launcher's jolt back on release and its dip under a finger: its foot, moved down by what the throw's feel says (none anywhere else). Free of Phaser. */

export const recoilSeam: { px: (() => number) | null } = { px: null };

export function recoiled(at: { x: number; y: number }): { x: number; y: number } {
  const by = recoilSeam.px?.() ?? 0;
  return by !== 0 ? { x: at.x, y: at.y + by } : at;
}
