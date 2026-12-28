/** The runner's soft shadow on the grass (painted once). */

import type Phaser from 'phaser';

const KEY = 'moment_shadow';

export function shadowKey(scene: Phaser.Scene): string {
  if (scene.textures.exists(KEY)) return KEY;
  const tex = scene.textures.createCanvas(KEY, 128, 128);
  if (!tex) return KEY;
  const c = tex.getContext();
  const g = c.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(31,33,56,1)');
  g.addColorStop(0.55, 'rgba(31,33,56,0.7)');
  g.addColorStop(1, 'rgba(31,33,56,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  tex.refresh();
  return KEY;
}
