/**
 * Home — docs/ENGAGEMENT_DESIGN.md §5. One job: get the player into the next
 * gig. The current venue fills the screen, Granny stands in it, and a single
 * card says what is next and carries the one big button.
 *
 * Everything else a player might want — replaying an old gig, buying a gun —
 * is one small button away and never on the path to PLAY.
 */

import Phaser from 'phaser';

import { AD_MUTE_HOOKS } from '../audio/AudioBus';
import { WORLD_DEFS } from '../entities/world/world.data';
import { drawWorldBackground } from '../entities/world/worldBackgrounds';
import { adManager } from '../systems/AdManager';
import { hasGrannyNews, nextGrannyLine } from '../systems/GrannyJoining';
import {
  frontier,
  isJamUnlocked,
  isVenueOpen,
  playGig,
  recommendedGig,
  totalStars,
  tourAdvice,
} from '../systems/Progress';
import { nextReward, shopHasNews } from '../systems/Rewards';
import { saveManager } from '../systems/SaveManager';
import { startRoundAfterAdGate } from '../systems/startRound';
import { UnlockManager } from '../systems/UnlockManager';
import type { GameSceneData, HomeSceneData, JamSceneData, TourSceneData } from '../types/sceneData';
import { createButton } from '../ui/Button';
import { createDailyGiftButton } from '../ui/DailyGiftButton';
import { createGigCard } from '../ui/GigCard';
import { createIconButton } from '../ui/IconButton';
import { drawTourIcon } from '../ui/icons';
import { createSavingForStrip } from '../ui/SavingForStrip';
import { createStatPill, type StatPill } from '../ui/StatPill';
import { createVenueStrip, type VenueStrip } from '../ui/VenueStrip';
import { openGrannyChoice } from './home/grannyChoice';
import {
  buildGranny,
  buildShopDot,
  buildTalentTag,
  buildTitle,
  type HomeGrannyConfig,
} from './home/homeDecor';
import { homeLayout, type HomeLayout } from './home/homeLayout';
import { view } from '../utils/view';

/**
 * Layout (the places are in home/homeLayout.ts, one set sideways and one upright). Sideways, along
 * the top: what the player owns (coins, stars), the wordmark, SHOP, and when there is one the daily
 * gift; in the middle: Granny on the left, ALL GIGS beneath her, and on the right the next-gig card
 * with the one big PLAY button under it; along the bottom: the five venue tiles. Upright, the same
 * pieces are stacked in one column over three venue tiles.
 */
const ALL_GIGS_DIAMETER = 64;
const JAM_MIN_WIDTH = 110;

export class HomeScene extends Phaser.Scene {
  private _unlocks = new UnlockManager(saveManager);
  /** Phaser reuses scene instances, so this is reset in create() rather than at construction. */
  private _isLeaving = false;
  private _coinsPill!: StatPill;
  private _venueId = '';
  /** The gig PLAY will start: the recommended one until the player taps another. */
  private _gig = 0;
  private _backdrop: Phaser.GameObjects.GameObject[] = [];
  private _card: Phaser.GameObjects.GameObject[] = [];
  private _strip!: VenueStrip;
  private _jamButton: Phaser.GameObjects.GameObject | null = null;
  /** Where everything stands on this screen (home/homeLayout.ts), set at the top of create(). */
  private _at: HomeLayout = homeLayout(view);

  constructor() {
    super('HomeScene');
  }

  create(data?: HomeSceneData): void {
    this._isLeaving = false;
    this._backdrop = [];
    this._card = [];
    this._jamButton = null;
    const save = saveManager.load();
    // Opens where the tour says to play next (the world the player is in while it has an unplayed
    // gig, else wherever stars are left); tapping a tile changes it.
    const advice = tourAdvice(save, WORLD_DEFS, save.selectedWorldId);
    this._venueId = advice?.stop.venueId ?? frontier(save, WORLD_DEFS).venueId;
    // Redrawn after a change of granny: stay on the venue the player was looking at.
    const asked = WORLD_DEFS.find((w) => w.id === data?.venueId);
    if (asked && isVenueOpen(save, asked)) this._venueId = asked.id;
    if (!WORLD_DEFS.some((w) => w.id === this._venueId)) return;
    this._gig =
      advice && advice.stop.venueId === this._venueId
        ? advice.stop.gig
        : playGig(save, this._venueId);

    this._setBackdrop();
    const at = homeLayout(view);
    this._at = at;
    buildTitle(this, at.title);
    this._coinsPill = createStatPill(this, at.coins.x, at.coins.y, 'coins', save.vault);
    createStatPill(this, at.stars.x, at.stars.y, 'stars', totalStars(save));
    const granny: HomeGrannyConfig = {
      grannyId: this._unlocks.getSelectedGrannyId(),
      onTap: () => this._chooseGranny(),
      news: hasGrannyNews(save),
      nextLine: nextGrannyLine(save),
      at: at.granny,
      badgeY: at.badgeY,
      tagAt: at.tag,
    };
    buildGranny(this, granny);
    buildTalentTag(this, granny);
    this._setCard();
    createDailyGiftButton(this, {
      x: at.gift.x,
      y: at.gift.y,
      onClaimed: (vault) => this._coinsPill.setValue(vault),
    });
    createSavingForStrip(this, {
      x: at.saving.x,
      y: at.saving.y,
      reward: nextReward(save),
      onTap: () => this._goTo('ShopScene'),
    });

    const shopButton = createButton(this, {
      x: at.shop.x,
      y: at.shop.y,
      label: 'SHOP',
      variant: 'secondary',
      size: 'sm',
      onClick: () => this._goTo('ShopScene'),
    });
    if (shopHasNews(save)) buildShopDot(this, shopButton);
    createButton(this, {
      x: at.play.x,
      y: at.play.y,
      label: 'PLAY',
      variant: 'primary',
      size: 'lg',
      minWidth: at.play.minWidth,
      onClick: () => void this._play(),
    });
    createIconButton(this, {
      x: at.allGigs.x,
      y: at.allGigs.y,
      icon: drawTourIcon,
      diameter: ALL_GIGS_DIAMETER,
      caption: 'ALL GIGS',
      onClick: () => this._goTo('TourScene'),
    });
    this._setJam();
    this._strip = createVenueStrip(this, {
      y: at.stripY,
      pageSize: at.stripPageSize,
      arrowsY: at.stripArrowsY,
      save,
      selectedId: this._venueId,
      onSelect: (venueId) => this._select(venueId),
      onNextLocked: () => this._goToAdvice(),
    });
  }

  /** A tap on Granny: the picker, and if she changes (or the NEW badge clears) the screen is drawn again. */
  private _chooseGranny(): void {
    if (this._isLeaving) return;
    openGrannyChoice(this, this._unlocks, () => {
      const data: HomeSceneData = { venueId: this._venueId };
      this.scene.restart(data);
    });
  }

  /** The next world to open was tapped: show the gig where its stars are to be won. */
  private _goToAdvice(): void {
    const advice = tourAdvice(saveManager.load(), WORLD_DEFS, this._venueId);
    if (!advice || this._isLeaving) return;
    this._select(advice.stop.venueId);
    this._gig = advice.stop.gig;
    this._setCard();
  }

  /** Switches the screen to another open venue: backdrop, card and the tile's ring. */
  private _select(venueId: string): void {
    if (venueId === this._venueId || this._isLeaving) return;
    this._venueId = venueId;
    this._gig = playGig(saveManager.load(), venueId);
    this._strip.setSelected(venueId);
    this._setBackdrop();
    this._setCard();
    this._setJam();
  }

  /** Shows JAM beside PLAY when the selected venue's Jam is open, and nothing at all when it is not. */
  private _setJam(): void {
    this._jamButton?.destroy();
    this._jamButton = null;
    if (!isJamUnlocked(saveManager.load(), this._venueId)) return;
    this._jamButton = createButton(this, {
      x: this._at.jam.x,
      y: this._at.jam.y,
      label: 'JAM',
      variant: 'secondary',
      size: 'sm',
      minWidth: JAM_MIN_WIDTH,
      onClick: () => void this._jam(),
    });
  }

  /** Paints the selected venue's backdrop, removing whatever the last one drew. */
  private _setBackdrop(): void {
    this._backdrop.forEach((o) => o.destroy());
    const before = new Set(this.children.list);
    drawWorldBackground(this, this._venueId);
    this._backdrop = this.children.list.filter((o) => !before.has(o));
  }

  /** Builds the gig card for the selected venue and gig. */
  private _setCard(): void {
    this._card.forEach((o) => o.destroy());
    const venue = WORLD_DEFS.find((w) => w.id === this._venueId);
    if (!venue) return;
    this._card = createGigCard(this, {
      x: this._at.card.x,
      y: this._at.card.y,
      venueId: venue.id,
      venueName: venue.name,
      gig: this._gig,
      recommended: recommendedGig(saveManager.load(), venue.id),
      onSelect: (gig) => {
        if (this._isLeaving) return;
        this._gig = gig;
        this._setCard();
      },
    });
  }

  /** Starts a gig through the same between-runs ad gate as every other way into play. */
  private async _play(): Promise<void> {
    if (this._isLeaving) return; // double-tap guard while the ad promise is pending
    this._isLeaving = true;
    const venueId = this._venueId;
    const gig = this._gig;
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

  /** Starts the selected venue's Jam through the same between-runs ad gate as a gig. */
  private async _jam(): Promise<void> {
    if (this._isLeaving) return;
    this._isLeaving = true;
    const venueId = this._venueId;
    this._unlocks.selectWorld(venueId);
    const next: JamSceneData = {
      worldId: venueId,
      grannyId: this._unlocks.getSelectedGrannyId(),
    };
    await startRoundAfterAdGate(adManager, AD_MUTE_HOOKS, (click) =>
      this.scene.start('JamScene', { ...next, ...click }),
    );
  }

  private _goTo(scene: 'TourScene' | 'ShopScene'): void {
    if (this._isLeaving) return;
    this._isLeaving = true;
    if (scene === 'TourScene') {
      const data: TourSceneData = { venueId: this._venueId };
      this.scene.start(scene, data);
      return;
    }
    this.scene.start(scene);
  }
}
