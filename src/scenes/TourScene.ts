/**
 * The Worlds picker: the shared menu shape (top bar, a big panel for the
 * selected world, a swipeable grid of every world). The panel shows the
 * world's eight gigs as big buttons and its Jam; tapping a gig plays it.
 * Tapping an open world in the grid selects it; a locked one says how many
 * stars it needs.
 */

import Phaser from 'phaser';

import { AD_MUTE_HOOKS } from '../audio/AudioBus';
import { GIGS_PER_VENUE } from '../entities/world/gigs.data';
import { WORLD_DEFS } from '../entities/world/world.data';
import {
  MAX_STARS_PER_GIG,
  isVenueOpen,
  starsToGo,
  totalStars,
  venueStarTotal,
} from '../systems/Progress';
import { adManager } from '../systems/AdManager';
import { saveManager } from '../systems/SaveManager';
import { startRoundAfterAdGate } from '../systems/startRound';
import { UnlockManager } from '../systems/UnlockManager';
import type { GameSceneData, JamSceneData, TourSceneData } from '../types/sceneData';
import { createIconButton } from '../ui/IconButton';
import { drawBackIcon } from '../ui/icons';
import { BACK_DIAMETER, pickerFrame, type PickerFrame } from '../ui/menu/menuFrame';
import { createStatPill } from '../ui/StatPill';
import { createSwipeGrid, type SwipeGrid } from '../ui/SwipeGrid';
import { showToast } from '../ui/Toast';
import { createWorldHero } from '../ui/WorldHero';
import { createWorldTile } from '../ui/WorldTile';
import { COLOUR_HEX } from '../utils/colour';
import { textStyle } from '../utils/typography';
import { view } from '../utils/view';
import { buildShopTitle } from './shop/shopTitle';
import { lockedWorldLine, openingWorldId } from './tour/worldsRules';
import { WORLDS_SPEC } from './tour/worldsSpec';

export class TourScene extends Phaser.Scene {
  private _unlocks = new UnlockManager(saveManager);
  /** Phaser reuses scene instances, so this is reset in create() rather than at construction. */
  private _isLeaving = false;
  private _startVenueId: string | undefined;
  private _selected = WORLD_DEFS[0]?.id ?? '';
  private _frame!: PickerFrame;
  private _hero: Phaser.GameObjects.Container | null = null;
  private _grid: SwipeGrid | null = null;

  constructor() {
    super('TourScene');
  }

  /** Phaser hands the scene its data on every start; remembers which world to open on. */
  init(data?: TourSceneData): void {
    this._startVenueId = data?.venueId;
  }

  create(): void {
    this._isLeaving = false;
    this._hero = null;
    this._frame = pickerFrame(view, WORLDS_SPEC);
    const frame = this._frame;
    const save = saveManager.load();
    this._selected = openingWorldId(save, WORLD_DEFS, this._startVenueId);

    buildShopTitle(this, undefined, { wordmark: false });
    this.add
      .text(
        frame.title.x,
        frame.title.y,
        'WORLDS',
        textStyle('displayL', COLOUR_HEX.grannyPink, COLOUR_HEX.ink),
      )
      .setOrigin(0.5);
    createStatPill(this, frame.pill.x, frame.pill.y, 'stars', totalStars(save));
    createIconButton(this, {
      x: frame.back.x,
      y: frame.back.y,
      icon: drawBackIcon,
      diameter: BACK_DIAMETER,
      onClick: () => this._leaveHome(),
    });

    this._buildHero();
    this._grid = createSwipeGrid(this, {
      ...frame.grid,
      columns: frame.columns,
      tileWidth: frame.tileWidth,
      tileHeight: frame.tileHeight,
      gap: frame.gap,
      count: WORLD_DEFS.length,
      drawTile: (index) => this._drawTile(index),
      onTap: (index) => this._tapWorld(index),
    });
    const at = WORLD_DEFS.findIndex((w) => w.id === this._selected);
    this._grid.scrollTo(Math.max(0, at), false);
  }

  /** Rebuilds the big panel for the selected world. */
  private _buildHero(): void {
    this._hero?.destroy();
    this._hero = null;
    const world = WORLD_DEFS.find((w) => w.id === this._selected);
    if (!world) return;
    this._hero = createWorldHero(this, {
      rect: this._frame.hero,
      world,
      save: saveManager.load(),
      onPlayGig: (gig) => void this._play(world.id, gig),
      onJam: () => void this._jam(world.id),
    });
  }

  private _drawTile(index: number): Phaser.GameObjects.Container {
    const world = WORLD_DEFS[index];
    if (!world) return this.add.container(0, 0);
    const save = saveManager.load();
    return createWorldTile(this, {
      width: this._frame.tileWidth,
      height: this._frame.tileHeight,
      worldId: world.id,
      name: world.name,
      earned: venueStarTotal(save, world.id),
      total: GIGS_PER_VENUE * MAX_STARS_PER_GIG,
      open: isVenueOpen(save, world),
      toGo: starsToGo(save, world),
      selected: world.id === this._selected,
    });
  }

  /** An open world becomes the selected one; a locked one only says what it needs. */
  private _tapWorld(index: number): void {
    const world = WORLD_DEFS[index];
    if (!world || this._isLeaving) return;
    const save = saveManager.load();
    if (!isVenueOpen(save, world)) {
      showToast(
        this,
        this._frame.toast.x,
        this._frame.toast.y,
        lockedWorldLine(world.name, starsToGo(save, world)),
      );
      return;
    }
    if (world.id === this._selected) return;
    this._selected = world.id;
    this._unlocks.selectWorld(world.id);
    this._buildHero();
    this._grid?.refresh();
  }

  /** Starts a gig through the same between-runs ad gate as every other way into play. */
  private async _play(venueId: string, gig: number): Promise<void> {
    if (this._isLeaving) return; // double-tap guard while the ad promise is pending
    this._isLeaving = true;
    this._unlocks.selectWorld(venueId);
    const next: GameSceneData = {
      grannyId: this._unlocks.getSelectedGrannyId(),
      gunId: this._unlocks.getSelectedGunId(),
      worldId: venueId,
      gig,
    };
    await startRoundAfterAdGate(adManager, AD_MUTE_HOOKS, (click) =>
      this.scene.start('GameScene', { ...next, ...click }),
    );
  }

  /** Starts a world's Jam through the same between-runs ad gate. */
  private async _jam(venueId: string): Promise<void> {
    if (this._isLeaving) return;
    this._isLeaving = true;
    this._unlocks.selectWorld(venueId);
    const next: JamSceneData = {
      worldId: venueId,
      grannyId: this._unlocks.getSelectedGrannyId(),
    };
    await startRoundAfterAdGate(adManager, AD_MUTE_HOOKS, (click) =>
      this.scene.start('JamScene', { ...next, ...click }),
    );
  }

  private _leaveHome(): void {
    if (this._isLeaving) return;
    this._isLeaving = true;
    this.scene.start('HomeScene', { venueId: this._selected });
  }
}
