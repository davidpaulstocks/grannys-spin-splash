/**
 * The Line-Up (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 8, approved 2026-12-23): all
 * ninety launchers standing in one row at their true relative sizes, owned ones in colour, the next
 * three ghosts, the rest dark shapes, "N/90" at the top. A light overlay opened from the pip beside the
 * gold bar (`carnival/lineup/openLineUp.ts`) over the paused Carnival: swipe the row, tap a launcher to
 * see it in the panel, tap the green tick to put an owned one in her hands, tap a tier dot to jump.
 * It never opens by itself and is never a step on the way to play. Registered on demand, not in main.ts.
 */

import Phaser from 'phaser';

import { fitCameraToLogicalSize } from '../config';
import { saveManager } from '../systems/SaveManager';
import { createIconButton } from '../ui/IconButton';
import { rarityColour } from '../ui/gunRarity';
import { drawBackIcon } from '../ui/icons';
import { BACK_DIAMETER } from '../ui/menu/menuFrame';
import { flingAfter, flingStart, isTap } from '../ui/swipe/swipeScroll';
import { COLOUR, COLOUR_HEX } from '../utils/colour';
import { textStyle } from '../utils/typography';
import {
  COVER_HEIGHT,
  COVER_LEFT,
  COVER_TOP,
  COVER_WIDTH,
  onViewChange,
  view,
} from '../utils/view';
import { TIERS } from './carnival/launchers/catalog.data';
import { CARNIVAL_LADDER, LAUNCHER_CATALOG } from './carnival/launchers/catalogRules';
import { priceOf } from './carnival/shop/launcherEconomy';
import {
  clampRowScroll,
  lineUpLayout,
  panelLayout,
  scrollToCell,
  cellAt,
  type LineUpLayout,
} from './lineup/lineUpLayout';
import { LineUpPanel } from './lineup/LineUpPanel';
import { LineUpRow } from './lineup/LineUpRow';
import { lineUpState, type LineUpState } from './lineup/lineUpState';

export const LINEUP_KEY = 'LineUpScene';

/** What the opener hands over: the gold held now (not yet banked), and what to do on closing. */
export interface LineUpData {
  readonly gold: number;
  /** Called once as it closes, with the launcher put in her hands (null when unchanged). */
  readonly onClose: (equipped: string | null) => void;
}

const DIM_ALPHA = 0.8;
const DOT_R = 34;
const DRAG_SPEED_SMOOTH = 0.3;

export class LineUpScene extends Phaser.Scene {
  private _data!: LineUpData;
  private _l!: LineUpLayout;
  private _state!: LineUpState;
  private _row!: LineUpRow;
  private _panel!: LineUpPanel;
  private _offset = 0;
  private _speed = 0;
  private _drag: { x0: number; y0: number; last: number; at: number; moved: boolean } | null = null;
  private _equipped: string | null = null;
  private _closed = false;

  constructor() {
    super(LINEUP_KEY);
  }

  create(data: LineUpData): void {
    this._data = data;
    this._closed = false;
    this._equipped = null;
    fitCameraToLogicalSize(this);
    this.add
      .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.ink, DIM_ALPHA)
      .setOrigin(0)
      .setInteractive();
    this._state = this._read();
    this._l = lineUpLayout(
      view,
      LAUNCHER_CATALOG.map((r) => r.scale),
      TIERS.length,
    );
    createIconButton(this, {
      x: this._l.back.x,
      y: this._l.back.y,
      diameter: BACK_DIAMETER,
      icon: (g, size, colour) => drawBackIcon(g, size, colour),
      onClick: () => this._close(),
    }).setDepth(10);
    this.add
      .text(
        this._l.count.x,
        this._l.count.y,
        `${this._state.ownedCount}/${this._state.total}`,
        textStyle('displayL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink),
      )
      .setOrigin(0.5)
      .setDepth(10);
    this._panel = new LineUpPanel(this, this._l.panel, panelLayout(this._l.panel), (id) =>
      this._use(id),
    );
    this._row = new LineUpRow(this, this._l, this._state);
    this._dots();
    this._select(this._state.focus);
    this._offset = scrollToCell(this._l, this._state.focus);
    this._row.scrollTo(this._offset);
    this._input();
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.ESC).on('up', () => this._close());
    const off = onViewChange(() => this._close());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      off();
      this._row.destroy();
      this._panel.destroy();
    });
  }

  private _read(): LineUpState {
    const save = saveManager.load();
    return lineUpState({
      ladder: CARNIVAL_LADDER,
      owned: save.unlockedGuns,
      selected: save.selectedGunId,
      gold: this._data.gold,
      price: (id) => priceOf(id, view.portrait),
    });
  }

  /** The nine tier dots: each jumps the row to its tier's first launcher. */
  private _dots(): void {
    for (const d of this._l.dots) {
      const t = TIERS[d.tier];
      if (!t) continue;
      const g = this.add.graphics().setDepth(8);
      g.fillStyle(COLOUR.ink, 1).fillCircle(d.x, d.y, DOT_R + 4);
      g.fillStyle(rarityColour(t.rarity), 1).fillCircle(d.x, d.y, DOT_R);
      for (let p = 0; p <= d.tier; p++) {
        const a = (p / (d.tier + 1)) * Math.PI * 2 - Math.PI / 2;
        g.fillStyle(COLOUR.cloud, 1).fillCircle(d.x + Math.cos(a) * 18, d.y + Math.sin(a) * 18, 4);
      }
      const first = TIERS[d.tier - 1]?.lastOrder ?? 0;
      this.add
        .zone(d.x, d.y, 96, 96)
        .setDepth(9)
        .setInteractive()
        .on('pointerup', () => {
          this._speed = 0;
          this.tweens.addCounter({
            from: this._offset,
            to: scrollToCell(this._l, first + 1),
            duration: 350,
            ease: 'Quad.Out',
            onUpdate: (tw) => this._scroll(tw.getValue() ?? 0),
          });
          this._select(first);
        });
    }
  }

  /** Swiping the row (a drag scrolls it, a flick carries on, a tap chooses). */
  private _input(): void {
    const r = this._l.row;
    const inRow = (p: Phaser.Input.Pointer): boolean =>
      p.worldX >= r.x && p.worldX <= r.x + r.width && p.worldY >= r.y && p.worldY <= r.y + r.height;
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (!inRow(p)) return;
      this._speed = 0;
      this._drag = { x0: p.worldX, y0: p.worldY, last: p.worldX, at: this.time.now, moved: false };
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      const d = this._drag;
      if (!d || !p.isDown) return;
      const dx = p.worldX - d.last;
      const dt = Math.max(1, this.time.now - d.at);
      this._speed = this._speed * DRAG_SPEED_SMOOTH + (-dx / dt) * (1 - DRAG_SPEED_SMOOTH);
      d.last = p.worldX;
      d.at = this.time.now;
      if (!isTap(p.worldX - d.x0, p.worldY - d.y0)) d.moved = true;
      this._scroll(this._offset - dx);
    });
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => {
      const d = this._drag;
      this._drag = null;
      if (!d) return;
      if (!d.moved && isTap(p.worldX - d.x0, p.worldY - d.y0)) {
        this._speed = 0;
        const i = cellAt(this._l, this._offset + p.worldX - r.x);
        if (i >= 0) this._tap(i);
      } else this._speed = flingStart(this._speed);
    });
  }

  override update(_t: number, dt: number): void {
    if (this._drag || this._speed === 0) return;
    this._scroll(this._offset + this._speed * dt);
    this._speed = flingAfter(this._speed, dt);
  }

  private _scroll(to: number): void {
    this._offset = clampRowScroll(this._l, to);
    this._row.scrollTo(this._offset);
  }

  private _tap(i: number): void {
    const e = this._state.entries[i];
    if (!e) return;
    if (e.state === 'shadow') this._row.tease(i);
    this._select(i);
  }

  private _select(i: number): void {
    const e = this._state.entries[i];
    if (e) this._panel.show(e);
  }

  /** The green tick: launcher `id` goes in her hands (owned only; the save is written now). */
  private _use(id: string): void {
    const save = saveManager.load();
    if (!save.unlockedGuns.includes(id)) return;
    saveManager.save({ ...save, selectedGunId: id });
    this._equipped = id;
    this._state = this._read();
    this._row.rebuild(this._state);
    const i = this._state.entries.findIndex((e) => e.id === id);
    this._select(i);
  }

  private _close(): void {
    if (this._closed) return;
    this._closed = true;
    this._data.onClose(this._equipped);
    this.scene.stop();
  }
}
