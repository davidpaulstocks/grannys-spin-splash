/** The friends' show's baked pictures: a soft glow in each family's colour (no hard disc) and a bonk star. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';
import type { PerkFamily } from '../../bandpower/bandpower.data';
import { FAMILY_TINT } from '../../bandpower/perkArt';

export const GLOW_R = 80;
export const STAR_R = 36;
export const BONK_STAR = 'enc_bonk';
export const glowKey = (f: PerkFamily): string => `enc_fglow_${f}`;

export function bakeFriends(scene: Phaser.Scene): void {
  for (const f of Object.keys(FAMILY_TINT) as PerkFamily[])
    bakeGraphics(scene, glowKey(f), GLOW_R, (g) => {
      for (let k = 10; k >= 1; k--) {
        g.fillStyle(FAMILY_TINT[f], 0.07 + (10 - k) * 0.012).fillCircle(0, 0, (GLOW_R * k) / 10);
      }
    });
  bakeGraphics(scene, BONK_STAR, STAR_R + 4, (g) => {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? STAR_R : STAR_R * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
    }
    g.fillStyle(COLOUR.ink, 1).fillPoints(
      pts.map((p) => ({ x: p.x * 1.12, y: p.y * 1.12 })),
      true,
    );
    g.fillStyle(COLOUR.sunnyGold, 1).fillPoints(pts, true);
    g.fillStyle(COLOUR.cloud, 0.8).fillCircle(-STAR_R * 0.15, -STAR_R * 0.2, STAR_R * 0.16);
  });
}
