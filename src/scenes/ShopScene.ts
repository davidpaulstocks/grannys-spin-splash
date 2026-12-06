/**
 * The Guns picker (the old Shop). One big panel for the shown gun (its picture, rarity, POWER and
 * the one button that buys or upgrades it) and a swipeable grid of big gun tiles in price order.
 * Tapping an owned tile equips that gun and shows it; tapping one not owned shows it, and the
 * panel's BUY button buys it. Off the path to play: nothing here starts a gig.
 */

import Phaser from 'phaser';

import { GUN_DEFS } from '../entities/gun/gun.data';
import { fetchGunArt } from '../entities/gun/gunArtLoader';
import { createGunShopping, type GunShopping } from './shop/GunShopping';
import { GUNS_SPEC } from './shop/gunsSpec';
import { isMysteryGun, MYSTERY_MESSAGE } from './shop/mystery';
import { buildShopTitle } from './shop/shopTitle';
import { saveManager } from '../systems/SaveManager';
import { UnlockManager } from '../systems/UnlockManager';
import { COLOUR_HEX } from '../utils/colour';
import { textStyle } from '../utils/typography';
import { view } from '../utils/view';
import { createGunHero, type GunHero } from '../ui/GunHero';
import { drawGunTile, type GunTileItem } from '../ui/GunTile';
import { powerText } from '../ui/gunRarity';
import { createIconButton } from '../ui/IconButton';
import { drawBackIcon } from '../ui/icons';
import { BACK_DIAMETER, pickerFrame } from '../ui/menu/menuFrame';
import { createStatPill, type StatPill } from '../ui/StatPill';
import { createSwipeGrid, type SwipeGrid } from '../ui/SwipeGrid';
import { showToast } from '../ui/Toast';

export class ShopScene extends Phaser.Scene {
  private _unlocks = new UnlockManager(saveManager);
  private _items: GunTileItem[] = [];
  private _shownId = '';
  private _pill!: StatPill;
  private _hero!: GunHero;
  private _shopping!: GunShopping;
  private _grid!: SwipeGrid;

  constructor() {
    super('ShopScene');
  }

  create(): void {
    // Phaser REUSES the scene instance, so create() is the per-visit reset.
    const at = pickerFrame(view, GUNS_SPEC);
    buildShopTitle(this, at.title.y, { wordmark: false });
    createIconButton(this, {
      x: at.back.x,
      y: at.back.y,
      diameter: BACK_DIAMETER,
      icon: (g, size, colour) => drawBackIcon(g, size, colour),
      onClick: () => this.scene.start('HomeScene'),
    });
    this.add
      .text(
        at.title.x,
        at.title.y,
        'BLASTERS',
        textStyle('displayL', COLOUR_HEX.grannyPink, COLOUR_HEX.ink),
      )
      .setOrigin(0.5);
    this._pill = createStatPill(this, at.pill.x, at.pill.y, 'coins', this._unlocks.getVault());

    this._shownId = this._unlocks.getSelectedGunId();
    this._rebuildItems();
    this._hero = createGunHero(this, {
      x: at.hero.x + at.hero.width / 2,
      y: at.hero.y + at.hero.height / 2,
      width: at.hero.width,
      height: at.hero.height,
      onAction: (id) => this._shopping.act(id),
      onBlast: (id) => this._shopping.blast(id),
    });
    this._shopping = createGunShopping({
      scene: this,
      unlocks: this._unlocks,
      card: this._hero,
      toastY: at.toast.y,
      onChanged: () => {
        this._pill.setValue(this._unlocks.getVault());
        this._rebuildItems();
        this._grid.refresh();
      },
    });
    this._grid = createSwipeGrid(this, {
      x: at.grid.x,
      y: at.grid.y,
      width: at.grid.width,
      height: at.grid.height,
      columns: at.columns,
      tileWidth: at.tileWidth,
      tileHeight: at.tileHeight,
      gap: at.gap,
      count: this._items.length,
      drawTile: (i) => {
        const item = this._items[i];
        return drawGunTile(this, item as GunTileItem, at.tileWidth, at.tileHeight);
      },
      onTap: (i) => this._onTapTile(i, at.toast),
      onShown: (indices) => this._fetch(indices.map((i) => this._items[i]?.id ?? '')),
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this._grid.destroy());
    this._shopping.show(this._shownId);
    this._fetch([this._shownId]);
    this._grid.scrollTo(
      Math.max(
        0,
        this._items.findIndex((item) => item.id === this._shownId),
      ),
      false,
    );
  }

  /** A tile was tapped: a mystery says so; any other gun is shown, and equipped if owned. */
  private _onTapTile(index: number, toast: { x: number; y: number }): void {
    const item = this._items[index];
    if (!item) return;
    if (item.silhouette) {
      showToast(this, toast.x, toast.y, MYSTERY_MESSAGE);
      return;
    }
    this._shownId = item.id;
    if (item.owned) this._unlocks.selectGun(item.id);
    this._rebuildItems();
    this._shopping.show(item.id);
    this._fetch([item.id]);
    this._grid.refresh();
  }

  /** Fetches pictures not yet loaded; redraws the tiles and the panel when they arrive. */
  private _fetch(ids: readonly string[]): void {
    fetchGunArt(
      this,
      ids.filter((id) => id !== ''),
      () => {
        this._grid.refresh();
        this._hero.refreshArt();
      },
    );
  }

  /** Every gun in price order, flagged for what a tile draws. */
  private _rebuildItems(): void {
    const equipped = this._unlocks.getSelectedGunId();
    const ordered = [...GUN_DEFS].sort((a, b) => a.cost - b.cost);
    const next = ordered.find((g) => !this._unlocks.isGunUnlocked(g.id));
    this._items = ordered.map((g) => {
      const owned = this._unlocks.isGunUnlocked(g.id);
      const level = this._unlocks.getGunLevel(g.id);
      return {
        id: g.id,
        owned,
        equipped: g.id === equipped,
        level,
        price: g.cost,
        isNext: g.id === next?.id,
        rarity: g.rarity,
        power: powerText(g.id, level),
        silhouette: isMysteryGun(this._unlocks, g.id),
      };
    });
  }
}
