/**
 * The Band screen's LINE-UP: three gold slots under the header, the singers who stand beside Granny in
 * play. A tap on a freed card puts it in (pushing out the one in longest when the three are full) or takes
 * it out; the card flies to its slot, which pops. A tap on a filled slot opens that singer's big card. Every
 * freed card wears its perk badge, and a card in the line-up a gold frame. Saved as `carnivalLineup`. No words.
 */

import Phaser from 'phaser';

import { saveManager } from '../../../systems/SaveManager';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { loadPictures } from '../../../utils/onDemandArt';
import { textStyle } from '../../../utils/typography';
import type { BandCard, BandLayout } from '../band/bandRules';
import { fitPicture } from '../band/BandTile';
import { singerPicture } from '../win/winKeys';
import { BANDPOWER_ON, LINEUP_SIZE, PERK_LABEL } from './bandpower.data';
import { familyOf, lineupOf, toggleLineup } from './bandPowerRules';
import { BADGE_R, SLOT_KEY, SLOT_R, badgeKey, bakeBandPower } from './perkArt';

/** The row the slots take under the header, and the room between slots, logical px. */
const ROW_H = 150;
const SLOT_STEP = 150;

/** The band layout with room made for the line-up (unchanged when the band power is off). */
export function lineupRoom(l: BandLayout): BandLayout {
  if (!BANDPOWER_ON) return l;
  return {
    ...l,
    grid: { ...l.grid, y: l.grid.y + ROW_H, height: Math.max(l.grid.tileH, l.grid.height - ROW_H) },
  };
}

/** A perk badge with its short number under it, centred on (x, y). */
export function perkChip(
  scene: Phaser.Scene,
  placeId: string,
  x: number,
  y: number,
  px = 30,
): Phaser.GameObjects.Container {
  bakeBandPower(scene);
  const f = familyOf(placeId);
  const badge = scene.add.image(0, 0, badgeKey(f)).setScale((BAKED_SCALE * px) / BADGE_R);
  const label = scene.add
    .text(0, px + 4, PERK_LABEL[f], textStyle('menuBody', COLOUR_HEX.cloud, COLOUR_HEX.ink))
    .setOrigin(0.5, 0.5)
    .setFontSize(Math.round(px * 0.85));
  return scene.add.container(x, y, [badge, label]);
}

export class LineupBar {
  private _ids: string[];
  private readonly _slots: Phaser.GameObjects.Container[] = [];
  private readonly _y: number;

  constructor(
    private readonly _scene: Phaser.Scene,
    l: BandLayout,
    private readonly _cards: readonly BandCard[],
    private readonly _open: (c: BandCard, from: { x: number; y: number }) => void,
  ) {
    bakeBandPower(_scene);
    this._ids = lineupOf(saveManager.load());
    this._y = l.grid.y - ROW_H / 2 - 6;
    const cx = l.count.x;
    for (let i = 0; i < LINEUP_SIZE; i++) {
      const x = cx + (i - (LINEUP_SIZE - 1) / 2) * SLOT_STEP;
      const slot = _scene.add.container(x, this._y).setDepth(20).setData('hx', x);
      slot.setSize(SLOT_R * 2, SLOT_R * 2).setInteractive({ useHandCursor: true });
      slot.on('pointerup', () => this._tapSlot(i));
      this._slots.push(slot);
      slot.setScale(0);
      _scene.tweens.add({
        targets: slot,
        scale: 1,
        delay: 120 + i * 70,
        duration: 340,
        ease: 'Back.Out',
      });
      this._fill(i);
    }
  }

  /** Whether `id` is in the line-up. */
  has(id: string): boolean {
    return this._ids.includes(id);
  }

  /** A tap on freed card `c` (from the grid at `from`): in or out of the line-up. Returns the cards whose look changed. */
  toggle(c: BandCard, from: { x: number; y: number }): string[] {
    const before = this._ids;
    this._ids = toggleLineup(before, c.placeId);
    saveManager.save({ ...saveManager.load(), carnivalLineup: this._ids });
    const changed = [
      ...before.filter((id) => !this._ids.includes(id)),
      ...this._ids.filter((id) => !before.includes(id)),
    ];
    for (let i = 0; i < LINEUP_SIZE; i++) this._fill(i, this._ids[i] === c.placeId ? from : null);
    return changed;
  }

  /** Dresses tile `tile` of card `c`: its perk badge, and a gold frame while it is in the line-up. */
  decorate(tile: Phaser.GameObjects.Container, c: BandCard, w: number, h: number): void {
    if (!c.freed) return;
    if (this.has(c.placeId)) {
      const g = this._scene.add.graphics();
      g.lineStyle(7, COLOUR.sunnyGold, 1).strokeRoundedRect(
        -w / 2 - 2,
        -h / 2 - 2,
        w + 4,
        h + 4,
        18,
      );
      tile.add(g);
    }
    const s = (BAKED_SCALE * 20) / BADGE_R;
    tile.add(
      this._scene.add.image(-w / 2 + 22, -h / 2 + 22, badgeKey(familyOf(c.placeId))).setScale(s),
    );
  }

  private _fill(i: number, flewFrom: { x: number; y: number } | null = null): void {
    const slot = this._slots[i] as Phaser.GameObjects.Container;
    const id = this._ids[i] ?? '';
    if (slot.getData('id') === id) return;
    slot.setData('id', id);
    slot.removeAll(true);
    slot.add(
      this._scene.add
        .image(0, 0, SLOT_KEY)
        .setScale(BAKED_SCALE)
        .setAlpha(id ? 1 : 0.55),
    );
    if (!id) return;
    const pic = singerPicture(id);
    const put = (): void => {
      if (!slot.scene || slot.getData('id') !== id || !this._scene.textures.exists(pic.key)) return;
      const img = this._scene.add.image(0, 0, pic.key);
      fitPicture(img, SLOT_R * 1.7);
      slot.addAt(img, 1);
    };
    loadPictures(this._scene, [pic], put);
    slot.add(perkChip(this._scene, id, SLOT_R * 0.72, SLOT_R * 0.5, 22));
    // It flies in from the card that was tapped, and the slot pops as it lands.
    const sc = this._scene;
    sc.tweens.killTweensOf(slot);
    if (flewFrom) {
      const x = slot.getData('hx') as number;
      slot.setPosition(flewFrom.x, flewFrom.y).setScale(0.5);
      sc.tweens.add({ targets: slot, x, y: this._y, scale: 1, duration: 380, ease: 'Back.Out' });
    } else {
      slot.setPosition(slot.getData('hx') as number, this._y).setScale(0.7);
      sc.tweens.add({ targets: slot, scale: 1, duration: 300, ease: 'Back.Out' });
    }
  }

  private _tapSlot(i: number): void {
    const c = this._cards.find((x) => x.placeId === this._ids[i]);
    const slot = this._slots[i];
    if (c && slot) this._open(c, { x: slot.x, y: slot.y });
  }

  destroy(): void {
    for (const s of this._slots) s.destroy();
  }
}
