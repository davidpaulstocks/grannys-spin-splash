/**
 * The Line-Up's row: every launcher standing on one ground line at its true relative size, the floor
 * under each tier in the tier's colour (gold once the whole tier is owned), owned ones in colour, the
 * next filling with colour from the ground up as its gold comes in, the two after it ghosts, the rest
 * dark shapes. Only the cells near the window are built; pictures arrive on demand. A launcher whose
 * new art is in stands as its card (art/showcase.ts), today's picture until the card is in.
 */

import Phaser from 'phaser';

import { rarityColour } from '../../ui/gunRarity';
import { COLOUR } from '../../utils/colour';
import { TIERS } from '../carnival/launchers/catalog.data';
import { showcaseKey } from '../carnival/launchers/art/showcase';
import { fetchShowcase } from '../carnival/launchers/art/showcaseLoad';
import { FLOOR_PX, shownCells, type LineUpLayout } from './lineUpLayout';
import { tierComplete, type LineUpEntry, type LineUpState } from './lineUpState';

const GHOST_ALPHA = 0.5;
const SHADOW_ALPHA = 0.88;
/** A picture keeps this far clear of its cell's edges, px. */
const CELL_INSET = 10;
/** A shadow's colour: light enough to read on the dimmed world. */
const SHADOW_TINT = 0x8a8fae;

interface CellParts {
  readonly items: Phaser.GameObjects.GameObject[];
  readonly main: Phaser.GameObjects.Image | null;
}

export class LineUpRow {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _built = new Map<number, CellParts>();
  private _offset = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _l: LineUpLayout,
    private _s: LineUpState,
  ) {
    const r = _l.row;
    this._box = _scene.add.container(r.x, 0).setDepth(5);
    const maskShape = _scene.make.graphics({}, false).fillRect(r.x, r.y, r.width, r.height);
    this._box.setMask(maskShape.createGeometryMask());
    this._box.add(this._floor());
  }

  /** The tier floors and their pips, drawn once across the whole row. */
  private _floor(): Phaser.GameObjects.Graphics {
    const g = this._scene.add.graphics();
    const y = this._l.groundY;
    TIERS.forEach((t, i) => {
      const from = (TIERS[i - 1]?.lastOrder ?? 0) as number;
      const to = t.lastOrder - 1;
      const a = this._l.cells[from];
      const b = this._l.cells[to];
      if (!a || !b) return;
      const done = tierComplete(this._s, from, to);
      const colour = done ? COLOUR.sunnyGold : rarityColour(t.rarity);
      g.fillStyle(COLOUR.ink, 0.9).fillRoundedRect(
        a.x + 2,
        y,
        b.x + b.width - a.x - 4,
        FLOOR_PX,
        8,
      );
      g.fillStyle(colour, 1).fillRoundedRect(
        a.x + 5,
        y + 3,
        b.x + b.width - a.x - 10,
        FLOOR_PX - 6,
        6,
      );
      for (let p = 0; p <= i; p++)
        g.fillStyle(COLOUR.ink, 0.55).fillCircle(a.x + 18 + p * 12, y + FLOOR_PX / 2, 3.5);
    });
    return g;
  }

  /** Scrolls to `offset` (px along the row) and builds what has come near the window. */
  scrollTo(offset: number): void {
    this._offset = offset;
    this._box.x = this._l.row.x - offset;
    const want = new Set(shownCells(this._l, offset));
    for (const [i, parts] of this._built)
      if (!want.has(i)) {
        parts.items.forEach((o) => o.destroy());
        this._built.delete(i);
      }
    const shown: string[] = [];
    for (const i of want) {
      if (this._built.has(i)) continue;
      const e = this._s.entries[i];
      if (!e) continue;
      shown.push(e.id);
      this._built.set(i, this._cell(i, e));
    }
    // What they show and is not in yet (a card, or today's picture) is fetched; they are built again when it is.
    if (shown.length > 0) fetchShowcase(this._scene, shown, false, () => this.rebuild());
  }

  /** Builds every shown cell again (a picture arrived, or the one in hand changed). */
  rebuild(state?: LineUpState): void {
    if (state) this._s = state;
    for (const parts of this._built.values()) parts.items.forEach((o) => o.destroy());
    this._built.clear();
    this.scrollTo(this._offset);
  }

  /** A shadow tapped: it wobbles and lights from inside in its tier's colour for a moment. */
  tease(index: number): void {
    const main = this._built.get(index)?.main;
    if (!main) return;
    const e = this._s.entries[index];
    const tier = TIERS.find((t) => index < t.lastOrder) ?? TIERS[0];
    main.setTintFill(rarityColour(tier?.rarity ?? 'common'));
    this._scene.tweens.add({
      targets: main,
      angle: { from: -6, to: 6 },
      duration: 90,
      yoyo: true,
      repeat: 3,
    });
    this._scene.time.delayedCall(900, () => {
      if (main.active && e?.state === 'shadow') main.setTintFill(SHADOW_TINT).setAngle(0);
    });
  }

  private _cell(i: number, e: LineUpEntry): CellParts {
    const c = this._l.cells[i];
    if (!c) return { items: [], main: null };
    const cx = c.x + c.width / 2;
    const ground = this._l.groundY;
    const items: Phaser.GameObjects.GameObject[] = [];
    if (e.equipped) {
      const ring = this._scene.add.ellipse(
        cx,
        ground - 2,
        c.drawH * 0.9,
        26,
        COLOUR.mintGreen,
        0.95,
      );
      items.push(ring.setStrokeStyle(4, COLOUR.ink, 0.8));
    }
    const key = showcaseKey(e.id, (k) => this._scene.textures.exists(k));
    if (!this._scene.textures.exists(key)) {
      const stub = this._scene.add
        .ellipse(cx, ground - c.drawH * 0.35, c.drawH * 0.7, c.drawH * 0.5, COLOUR.ink, 0.35)
        .setStrokeStyle(3, COLOUR.cloud, 0.25);
      items.push(stub);
      this._box.add(items);
      return { items, main: null };
    }
    const place = (img: Phaser.GameObjects.Image): Phaser.GameObjects.Image => {
      const s = Math.min((c.width - 2 * CELL_INSET) / img.width, c.drawH / img.height);
      return img
        .setOrigin(0.5, 1)
        .setPosition(cx, ground - 2)
        .setScale(s);
    };
    const main = place(this._scene.add.image(0, 0, key));
    items.push(main);
    if (e.state === 'shadow') main.setTintFill(SHADOW_TINT).setAlpha(SHADOW_ALPHA);
    if (e.state === 'ghost' || e.state === 'next') {
      main.setTintFill(SHADOW_TINT).setAlpha(0.45);
      const colour = place(this._scene.add.image(0, 0, key)).setAlpha(
        e.state === 'ghost' ? GHOST_ALPHA : 1,
      );
      if (e.state === 'next') {
        // Colour floods up from the ground to the share of its price saved; a ghost of the rest above it.
        const h = colour.height * e.fill;
        colour.setCrop(0, colour.height - h, colour.width, h);
        const ghost = place(this._scene.add.image(0, 0, key)).setAlpha(GHOST_ALPHA);
        ghost.setCrop(0, 0, ghost.width, colour.height - h);
        items.push(ghost);
      }
      items.push(colour);
    }
    if (e.equipped) {
      const tick = this._scene.add.circle(cx + c.drawH * 0.38, ground - 14, 16, COLOUR.mintGreen);
      items.push(tick.setStrokeStyle(4, COLOUR.ink));
    }
    this._box.add(items);
    return { items, main };
  }

  destroy(): void {
    this._box.destroy();
  }
}
