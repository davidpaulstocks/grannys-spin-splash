/**
 * The band strip's pieces, built once: a face (its disc, the musician's picture, the cage's two halves of
 * bars, and for the captive the gold ring and padlock) and a "+N" pill. Baked shapes only.
 */

import type Phaser from 'phaser';

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { COLOUR_HEX } from '../../../utils/colour';
import { FONT_FAMILY } from '../../../utils/typography';
import { leaderKey } from '../carnivalLoad';
import { lockKey } from '../purpose/padlockPip';
import { STRIP_LOOK } from './bandStrip.data';
import { ART_SPAN, STRIP_ART, artScale } from './bandStripArt';
import type { Slot } from './bandStripPop';
import type { SlotState } from './bandStripRules';

const L = STRIP_LOOK;

/** A face for journey index `i`, `face` px across: `state` as the save has it, `fresh` if freed at the last place (still caged until its pop). */
export function makeSlot(
  scene: Phaser.Scene,
  i: number,
  face: number,
  state: SlotState,
  fresh: boolean,
): Slot {
  const d = ART_SPAN * artScale(face);
  const img = (key: string): Phaser.GameObjects.Image =>
    scene.add.image(0, 0, key).setDisplaySize(d, d);
  const caged = state !== 'freed' || fresh;
  const ring = state === 'captive' ? img(STRIP_ART.ring) : null;
  const disc = img(state === 'locked' ? STRIP_ART.ghost : STRIP_ART.disc);
  const bars: [Phaser.GameObjects.Image, Phaser.GameObjects.Image] = [
    img(STRIP_ART.barsL).setVisible(caged),
    img(STRIP_ART.barsR).setVisible(caged),
  ];
  let lock: Phaser.GameObjects.Image | null = null;
  if (state === 'captive' || fresh) {
    lock = scene.add.image(0, face * 0.36, lockKey(scene, false));
    lock.setScale((face * 0.36) / Math.max(1, lock.height));
  }
  const parts = [ring, img(STRIP_ART.shadow), disc, ...bars, lock].filter(
    (o): o is Phaser.GameObjects.Image => o !== null,
  );
  const box = scene.add.container(0, 0, parts).setDepth(L.depth).setVisible(false);
  return { i, box, disc, bars, ring, lock, pic: null, caged, hop: { s: 1 } };
}

/** Puts the musician's picture in its disc once loaded: in colour, or a dark silhouette for one still ahead. */
export function addPic(scene: Phaser.Scene, slot: Slot, face: number, locked: boolean): void {
  const key = leaderKey(MAP_PLACES[slot.i]?.id ?? '');
  if (slot.pic || !scene.textures.exists(key)) return;
  const pic = scene.add.image(0, 0, key);
  pic.setScale((face * L.picShare) / Math.max(pic.width, pic.height));
  if (locked) pic.setTintFill(L.silhouetteTint).setAlpha(L.silhouetteAlpha);
  // Just over the disc, under the bars.
  slot.box.addAt(pic, slot.box.getIndex(slot.disc) + 1);
  slot.pic = pic;
}

export interface Pill {
  readonly box: Phaser.GameObjects.Container;
  readonly text: Phaser.GameObjects.Text;
}

/** A "+N" pill `size` px across at `at`: a cream disc before the window, the pale disc of those still ahead after it. */
export function makePill(
  scene: Phaser.Scene,
  at: { x: number; y: number },
  size: number,
  ahead: boolean,
): Pill {
  const d = ART_SPAN * artScale(size);
  const disc = scene.add.image(0, 0, ahead ? STRIP_ART.ghost : STRIP_ART.disc).setDisplaySize(d, d);
  const text = scene.add
    .text(0, 1, '', {
      fontFamily: FONT_FAMILY,
      fontSize: `${Math.round(size * 0.42)}px`,
      color: COLOUR_HEX.ink,
      fontStyle: '700',
    })
    .setOrigin(0.5);
  const box = scene.add.container(at.x, at.y, [disc, text]).setDepth(L.depth).setVisible(false);
  return { box, text };
}
