/**
 * The Grannies picker: a top bar (back, title, stars), a big panel for the
 * granny being looked at, and a swipeable grid of every granny. A tap on a
 * granny who has joined puts her to use (the first time with her entrance); a
 * tap on one still to come only shows her and what she needs. Opening marks the
 * grannies seen, so NEW still shows on this visit and not the next.
 */

import Phaser from 'phaser';

import { GRANNY_DEFS } from '../entities/granny/granny.data';
import { totalStars } from '../systems/Progress';
import {
  isGrannyJoined,
  markGranniesSeen,
  markGrannyMet,
  needsEntrance,
} from '../systems/GrannyJoining';
import { saveManager } from '../systems/SaveManager';
import { drySpellActive } from '../systems/testSave';
import { UnlockManager } from '../systems/UnlockManager';
import type { GranniesSceneData, HomeSceneData } from '../types/sceneData';
import type { SaveData } from '../types/save';
import { createGrannyHero, type GrannyHero } from '../ui/GrannyHero';
import { drawGrannyTile } from '../ui/GrannyTile';
import { drawBackIcon } from '../ui/icons';
import { createIconButton } from '../ui/IconButton';
import { BACK_DIAMETER, pickerFrame } from '../ui/menu/menuFrame';
import { menuMusic, MENU_LEVELS } from '../audio/MenuMusic';
import { showGrannyEntrance } from '../ui/GrannyEntrance';
import { createStatPill } from '../ui/StatPill';
import { createSwipeGrid, type SwipeGrid } from '../ui/SwipeGrid';
import { COLOUR_HEX } from '../utils/colour';
import { textStyle } from '../utils/typography';
import { view } from '../utils/view';
import { GRANNIES_SPEC } from './grannies/granniesSpec';
import { buildShopTitle } from './shop/shopTitle';

export class GranniesScene extends Phaser.Scene {
  private _unlocks = new UnlockManager(saveManager);
  /** Kept across a restart on a turn, which hands the scene no data. */
  private _venueId: string | undefined;
  /** The save as it was when the scene opened, so NEW still shows on this visit. */
  private _opened!: SaveData;
  private _shown = 0;
  private _hero!: GrannyHero;
  private _grid!: SwipeGrid;
  private _isLeaving = false;

  constructor() {
    super('GranniesScene');
  }

  /** Remembers which venue Home was on, when it said. */
  init(data?: GranniesSceneData): void {
    if (data?.venueId !== undefined) this._venueId = data.venueId;
  }

  create(): void {
    menuMusic.ensure(MENU_LEVELS.picker); // the travelling theme plays on under the picker
    this._isLeaving = false;
    const before = saveManager.load();
    this._opened = before;
    saveManager.save(markGranniesSeen(before));
    const selected = GRANNY_DEFS.findIndex((g) => g.id === before.selectedGrannyId);
    this._shown = Math.max(0, selected);

    const frame = pickerFrame(view, GRANNIES_SPEC);
    buildShopTitle(this, 0, { wordmark: false });
    this.add
      .text(
        frame.title.x,
        frame.title.y,
        'GRANNIES',
        textStyle('displayL', COLOUR_HEX.grannyPink, COLOUR_HEX.ink),
      )
      .setOrigin(0.5);
    createStatPill(this, frame.pill.x, frame.pill.y, 'stars', totalStars(before));
    createIconButton(this, {
      x: frame.back.x,
      y: frame.back.y,
      icon: drawBackIcon,
      diameter: BACK_DIAMETER,
      onClick: () => this._leave(),
    });

    this._hero = createGrannyHero(this, frame.hero);
    this._showHero();
    this._grid = createSwipeGrid(this, {
      ...frame.grid,
      columns: frame.columns,
      tileWidth: frame.tileWidth,
      tileHeight: frame.tileHeight,
      gap: frame.gap,
      count: GRANNY_DEFS.length,
      drawTile: (index) => this._drawTile(index),
      onTap: (index) => this._onTap(index),
    });
  }

  /** The tile for granny `index`: the opening save, with the granny in use as she is now. */
  private _drawTile(index: number): Phaser.GameObjects.Container {
    const granny = GRANNY_DEFS[index];
    if (!granny) return this.add.container(0, 0);
    const frame = pickerFrame(view, GRANNIES_SPEC);
    const save = { ...this._opened, selectedGrannyId: saveManager.load().selectedGrannyId };
    return drawGrannyTile(this, {
      granny,
      save,
      width: frame.tileWidth,
      height: frame.tileHeight,
    });
  }

  private _showHero(): void {
    const granny = GRANNY_DEFS[this._shown];
    if (granny) this._hero.show(granny, saveManager.load());
  }

  private _onTap(index: number): void {
    const granny = GRANNY_DEFS[index];
    if (!granny || this._isLeaving) return;
    this._shown = index;
    const save = saveManager.load();
    if (!isGrannyJoined(save, granny)) {
      this._showHero();
      return;
    }
    if (!needsEntrance(save, granny.id)) {
      this._unlocks.selectGranny(granny.id);
      this._refresh();
      return;
    }
    const met = (): void => saveManager.save(markGrannyMet(saveManager.load(), granny.id));
    showGrannyEntrance(this, {
      grannyId: granny.id,
      onLetsGo: () => {
        met();
        this._unlocks.selectGranny(granny.id);
      },
      onLater: met,
      onClosed: () => this._refresh(),
    });
  }

  private _refresh(): void {
    this._showHero();
    this._grid.refresh();
  }

  private _leave(): void {
    if (this._isLeaving) return;
    this._isLeaving = true;
    if (drySpellActive()) {
      this.scene.start('MapScene');
      return;
    }
    const data: HomeSceneData = this._venueId === undefined ? {} : { venueId: this._venueId };
    this.scene.start('HomeScene', data);
  }
}
