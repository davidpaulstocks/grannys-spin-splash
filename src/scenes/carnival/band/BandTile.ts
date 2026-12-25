/**
 * One card in the Band's grid, drawn around (0, 0). A freed singer: its picture in colour on a spotlight,
 * a rim and glow in its rarity's colour (the pick cards' frame), its gems along the bottom, and, when
 * shiny, a gold star and two twinkles. No glow round a small card: in a tight grid the glows run together
 * into a wash and the grid's window cuts them off; the big card has it. A singer still caged: a see-through slate card, its
 * silhouette behind the strip's cage bars and a padlock; the next one to free is in colour behind its
 * bars, in a gold rim and glow, and bobs. No words. Nothing here is interactive (the grid takes the taps).
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { rarityColour } from '../../../ui/gunRarity';
import { PICK_SPARK, PICK_SPOT } from '../pick/pickArt';
import { singerPicture } from '../win/winKeys';
import { BAND_LOOK, RARITY_GEMS, type BandRarity } from './band.data';
import { BAND_GEM, BAND_STAR, bakeBandCard, bandCardKeys } from './bandArt';
import { ART_R, STRIP_ART, bakeStripArt } from './bandStripArt';
import { lockKey } from '../purpose/padlockPip';
import type { BandCard } from './bandRules';

const RIM_PX = 10;
const GEM_GAP = 26;
const LOCKED_RIM = 0x6b6f8c;
/** The cage over a caged card's picture, as a share of the picture's box. */
const STRIP_ART_BOX_SHARE = 1.05;

/** The rarity's colour, and the glow's (gold for a common, as on the pick cards: grey would read as dull). */
export function bandColours(rarity: BandRarity): { rim: number; shine: number } {
  const rim = rarityColour(rarity);
  return { rim, shine: rim === COLOUR.softSlate ? COLOUR.sunnyGold : rim };
}

/** A row of `n` gems centred on (0, y), tinted `colour`, each `scale` big. */
export function gemRow(
  scene: Phaser.Scene,
  n: number,
  y: number,
  colour: number,
  scale: number,
): Phaser.GameObjects.Image[] {
  const out: Phaser.GameObjects.Image[] = [];
  const gap = GEM_GAP * scale;
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * gap;
    out.push(
      scene.add
        .image(x, y, BAND_GEM)
        .setScale(BAKED_SCALE * scale)
        .setTint(colour),
    );
  }
  return out;
}

/** Fits picture `img` inside a `box` square, keeping its shape. */
export function fitPicture(img: Phaser.GameObjects.Image, box: number): void {
  img.setScale(box / Math.max(1, img.width, img.height));
}

/** Builds card `c` at `w` x `h`. */
export function drawBandTile(
  scene: Phaser.Scene,
  c: BandCard,
  w: number,
  h: number,
  next = false,
): Phaser.GameObjects.Container {
  bakeBandCard(scene, w, h);
  const k = bandCardKeys(w, h);
  const { rim, shine } = bandColours(c.rarity);
  const root = scene.add.container(0, 0);
  const box = Math.min(w - 24, h * 0.64);
  const picY = -h / 2 + RIM_PX + 6 + box / 2;
  const bandY = h / 2 - RIM_PX - 36 * (h / 300) - 6;
  const pic = singerPicture(c.placeId);
  const ready = scene.textures.exists(pic.key);
  if (c.freed) {
    root.add(scene.add.image(0, 0, k.rim).setScale(BAKED_SCALE).setTint(rim));
    root.add(scene.add.image(0, 0, k.face).setScale(BAKED_SCALE));
    root.add(
      scene.add
        .image(0, picY, PICK_SPOT)
        .setTint(shine)
        .setAlpha(0.5)
        .setScale((BAKED_SCALE * box * 1.1) / 260),
    );
    if (ready) {
      const img = scene.add.image(0, picY, pic.key);
      fitPicture(img, box);
      root.add(img);
    }
    root.add(gemRow(scene, RARITY_GEMS[c.rarity], bandY, rim, Math.min(1, w / 190)));
    if (c.shiny) addShine(scene, root, w, h);
  } else {
    // Still caged: a mid-slate card, the singer a silhouette behind bars with a padlock, the whole card
    // see-through so it teases rather than hides. The next one to free is in colour behind its bars, in a
    // gold rim and glow, and bobs (`next`), the forward pull.
    const inner = scene.add.container(0, 0);
    if (next)
      inner.add(
        scene.add.image(0, 0, k.glow).setScale(BAKED_SCALE).setTint(COLOUR.sunnyGold).setAlpha(0.9),
      );
    inner.add(
      scene.add
        .image(0, 0, k.rim)
        .setScale(BAKED_SCALE)
        .setTint(next ? COLOUR.sunnyGold : LOCKED_RIM),
    );
    inner.add(scene.add.image(0, 0, next ? k.face : k.locked).setScale(BAKED_SCALE));
    if (ready) {
      const img = scene.add.image(0, picY, pic.key);
      fitPicture(img, box * 0.92);
      if (!next) img.setTintFill(BAND_LOOK.shadowTint).setAlpha(BAND_LOOK.shadowAlpha);
      inner.add(img);
    }
    bakeStripArt(scene);
    const cage = (STRIP_ART_BOX_SHARE * box) / ART_R / 2;
    for (const key of [STRIP_ART.barsL, STRIP_ART.barsR])
      inner.add(scene.add.image(0, picY, key).setScale(BAKED_SCALE * cage));
    const lock = scene.add.image(0, bandY, lockKey(scene, false));
    inner.add(lock.setScale((h * 0.17) / Math.max(1, lock.height)));
    root.add(inner);
    root.setAlpha(next ? 1 : BAND_LOOK.lockedCardAlpha);
    if (next) {
      scene.tweens.add({
        targets: inner,
        y: -h * 0.04,
        duration: 520,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.InOut',
      });
      inner.once('destroy', () => scene.tweens.killTweensOf(inner));
    }
  }
  return root;
}

/** A shiny card's gold star in its corner and two twinkles that come and go. */
function addShine(
  scene: Phaser.Scene,
  root: Phaser.GameObjects.Container,
  w: number,
  h: number,
): void {
  const s = Math.min(1, w / 190);
  root.add(scene.add.image(w / 2 - 24 * s, -h / 2 + 24 * s, BAND_STAR).setScale(BAKED_SCALE * s));
  const spots = [
    { x: -w * 0.3, y: -h * 0.28, at: 0 },
    { x: w * 0.28, y: h * 0.05, at: 700 },
  ];
  for (const p of spots) {
    const spark = scene.add.image(p.x, p.y, PICK_SPARK).setScale(0).setTint(0xffffff);
    root.add(spark);
    scene.tweens.add({
      targets: spark,
      scale: BAKED_SCALE * 0.9 * s,
      angle: 90,
      duration: 420,
      delay: p.at,
      yoyo: true,
      hold: 120,
      repeatDelay: 1500,
      repeat: -1,
      ease: 'Sine.InOut',
    });
    spark.once('destroy', () => scene.tweens.killTweensOf(spark));
  }
}
