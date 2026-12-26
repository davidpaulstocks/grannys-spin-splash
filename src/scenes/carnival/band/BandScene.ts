/**
 * The friends' collection (the Band screen in code): Granny's friends as a wallet of cards (FREE YOUR FRIENDS). A dark overlay over the paused
 * game: a back button, two friends, FRIENDS and "N / 25", and a grid of the 25 friends that scrolls by swiping (4
 * columns upright, 6 sideways). Freed singers are in colour in their rarity's frame; the rest are see-through
 * caged silhouettes with a padlock, the next to free in colour behind bars in gold, opened scrolled to it. A tap on a freed card opens its big card (`BandBigCard.ts`). The cards pop
 * in one after another as it opens. No words but names and the count. Registered on demand
 * (`openBand.ts`), never in main.ts.
 */

import Phaser from 'phaser';

import { fitCameraToLogicalSize } from '../../../config';
import { saveManager } from '../../../systems/SaveManager';
import { createIconButton } from '../../../ui/IconButton';
import { drawBackIcon, drawFriendsIcon } from '../../../ui/icons';
import {
  BOTTOM_CLEAR_UPRIGHT,
  MENU_EDGE,
  TOP_CLEAR_SIDEWAYS,
  TOP_CLEAR_UPRIGHT,
} from '../../../ui/menu/menuFrame';
import { createSwipeGrid, type SwipeGrid } from '../../../ui/SwipeGrid';
import { addBaked, bakeGraphics } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { loadPictures } from '../../../utils/onDemandArt';
import { textStyle } from '../../../utils/typography';
import {
  COVER_HEIGHT,
  COVER_LEFT,
  COVER_TOP,
  COVER_WIDTH,
  onViewChange,
  view,
} from '../../../utils/view';
import { singerPicture } from '../win/winKeys';
import { BAND_LOOK, BAND_TAP_OUT_CLOSES } from './band.data';
import { BandBigCard } from './BandBigCard';
import { bandCards, bandLayout, freedTotal, type BandCard, type BandLayout } from './bandRules';
import { drawBandTile } from './BandTile';
import { BANDPOWER_ON } from '../bandpower/bandpower.data';
import { LineupBar, lineupRoom } from '../bandpower/LineupBar';

export const BAND_KEY = 'BandScene';

export interface BandData {
  /** Where it was opened from (kept for the opener's records; the cards pop in where they stand). */
  readonly from?: { readonly x: number; readonly y: number };
  /** Called once as it closes. */
  readonly onClose: () => void;
}

const NOTE_KEY = 'band-friends';

export class BandScene extends Phaser.Scene {
  private _data!: BandData;
  private _cards: BandCard[] = [];
  private _l!: BandLayout;
  private _grid: SwipeGrid | null = null;
  private _big: BandBigCard | null = null;
  private _lineup: LineupBar | null = null;
  private readonly _popped = new Set<number>();
  private _closed = false;
  private _armAt = 0;
  /** The next singer to free (the first not yet freed), highlighted as the forward pull; -1 when all are. */
  private _next = -1;

  constructor() {
    super(BAND_KEY);
  }

  create(data: BandData): void {
    this._data = data;
    this._closed = false;
    this._big = null;
    this._popped.clear();
    fitCameraToLogicalSize(this);
    this._cards = bandCards(saveManager.load());
    this._next = this._cards.findIndex((c) => !c.freed);
    this._l = lineupRoom(
      bandLayout(
        view,
        view.portrait ? TOP_CLEAR_UPRIGHT : TOP_CLEAR_SIDEWAYS,
        view.portrait ? BOTTOM_CLEAR_UPRIGHT : MENU_EDGE / 2,
      ),
    );
    const dim = this.add
      .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.ink, BAND_LOOK.dimAlpha)
      .setOrigin(0)
      .setAlpha(0)
      .setInteractive();
    this.tweens.add({ targets: dim, alpha: 1, duration: 220 });
    // A tap that starts and ends on the dark around the cards closes it (BAND_TAP_OUT_CLOSES).
    let downOnDim = false;
    dim.on('pointerdown', () => (downOnDim = BAND_TAP_OUT_CLOSES));
    dim.on('pointerup', () => {
      if (downOnDim && !this._big) this._close();
      downOnDim = false;
    });
    this._header();
    this._buildGrid();
    if (BANDPOWER_ON)
      this._lineup = new LineupBar(this, this._l, this._cards, (c, at) => this._openBig(c, at));
    if (this._next > 0) this._grid?.scrollTo(this._next, false);
    // The finger that opened it is still down: nothing answers until it has let go.
    this.input.enabled = false;
    this._armAt = this.time.now + 250;
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.ESC).on('up', () => this._back());
    const off = onViewChange(() => this._close());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      off();
      this._big?.destroy();
      this._big = null;
      this._grid?.destroy();
      this._grid = null;
      this._lineup?.destroy();
    });
  }

  /** The back button and the title: two friends, FRIENDS and "N / 25". */
  private _header(): void {
    const l = this._l;
    const back = createIconButton(this, {
      x: l.back.x,
      y: l.back.y,
      icon: drawBackIcon,
      diameter: l.back.d,
      onClick: () => this._close(),
    });
    const text = this.add
      .text(0, 0, `FRIENDS  ${freedTotal(this._cards)} / ${this._cards.length}`, {
        ...textStyle('displayL', COLOUR_HEX.cloud, COLOUR_HEX.ink),
      })
      .setOrigin(0, 0.5);
    bakeGraphics(this, NOTE_KEY, 30, (g) => {
      g.translateCanvas(2, 3);
      drawFriendsIcon(g, 50, COLOUR.ink);
      g.translateCanvas(-3, -4);
      drawFriendsIcon(g, 46, COLOUR.sunnyGold);
    });
    const note = addBaked(this, NOTE_KEY);
    const gap = 14;
    const total = 52 + gap + text.width;
    note.setPosition(-total / 2 + 26, 0);
    text.setPosition(-total / 2 + 52 + gap, 2);
    const head = this.add.container(l.count.x, l.count.y, [note, text]);
    // On a narrow screen the title shrinks to stay clear of the back button (both sides kept even).
    const room = 2 * Math.abs(l.count.x - l.back.x) - l.back.d - 24;
    const headScale = Math.min(1, room / total);
    for (const [o, delay, to] of [
      [back, 60, 1],
      [head, 0, headScale],
    ] as const) {
      o.setScale(0);
      this.tweens.add({ targets: o, scale: to, delay, duration: 320, ease: 'Back.Out' });
    }
  }

  private _buildGrid(): void {
    const g = this._l.grid;
    this._grid = createSwipeGrid(this, {
      x: g.x,
      y: g.y,
      width: g.width,
      height: g.height,
      columns: g.columns,
      tileWidth: g.tileW,
      tileHeight: g.tileH,
      gap: g.gap,
      count: this._cards.length,
      drawTile: (i) => this._tile(i),
      onTap: (i) => this._tap(i),
      onShown: (shown) => this._fetch(shown),
    });
  }

  private _tile(i: number): Phaser.GameObjects.Container {
    const c = this._cards[i] as BandCard;
    const tile = drawBandTile(this, c, this._l.grid.tileW, this._l.grid.tileH, i === this._next);
    this._lineup?.decorate(tile, c, this._l.grid.tileW, this._l.grid.tileH);
    if (!this._popped.has(i)) {
      // The first time a card is built it pops in, one after another.
      this._popped.add(i);
      const delay = Math.min(BAND_LOOK.popMaxMs, 80 + this._popped.size * BAND_LOOK.popStaggerMs);
      tile.setScale(0.3).setAlpha(0);
      this.tweens.add({
        targets: tile,
        scale: 1,
        alpha: 1,
        delay,
        duration: BAND_LOOK.popMs,
        ease: 'Back.Out',
      });
    }
    return tile;
  }

  /** Fetches the pictures of the cards in view and redraws each as it arrives. */
  private _fetch(shown: readonly number[]): void {
    const wanted = shown
      .map((i) => ({ i, pic: singerPicture(this._cards[i]?.placeId ?? '') }))
      .filter((w) => w.pic.key && !this.textures.exists(w.pic.key));
    if (wanted.length === 0) return;
    loadPictures(
      this,
      wanted.map((w) => w.pic),
      () => {
        if (this._closed || !this._grid) return;
        for (const w of wanted) this._grid.refresh(w.i);
      },
    );
  }

  private _tap(i: number): void {
    const c = this._cards[i];
    if (!c?.freed || this._big) return;
    const p = this.input.activePointer;
    if (!this._lineup) return this._openBig(c, { x: p.worldX, y: p.worldY });
    const changed = this._lineup.toggle(c, { x: p.worldX, y: p.worldY });
    for (const id of changed) this._grid?.refresh(this._cards.findIndex((x) => x.placeId === id));
  }

  private _openBig(c: BandCard, from: { x: number; y: number }): void {
    if (this._big) return;
    this._big = new BandBigCard(this, c, this._l.big, from, () => (this._big = null));
  }

  /** ESC: the big card goes first, then the screen. */
  private _back(): void {
    if (this._big) this._big.close();
    else this._close();
  }

  override update(t: number, dt: number): void {
    if (!this.input.enabled && t >= this._armAt) {
      const down = this.input.manager.pointers.some((p) => p?.isDown);
      if (!down) this.input.enabled = true;
    }
    this._big?.update(dt);
  }

  private _close(): void {
    if (this._closed) return;
    this._closed = true;
    this._data.onClose();
    this.scene.stop();
  }
}
