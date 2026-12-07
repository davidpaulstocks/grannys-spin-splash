/**
 * Home: "who, with what, where", then PLAY. The current world fills the screen, Granny stands in
 * it with her gun, three big cards (GRANNY, GUN, WORLD) open the pickers, and one giant PLAY
 * starts the gig. Nothing else is on it (places in home/homeLayout.ts).
 */

import Phaser from 'phaser';

import { AD_MUTE_HOOKS } from '../audio/AudioBus';
import { GRANNY_LADDER_DEFS } from '../entities/granny/granny.data';
import { GUN_DEFS } from '../entities/gun/gun.data';
import { WORLD_DEFS } from '../entities/world/world.data';
import { drawWorldBackground } from '../entities/world/worldBackgrounds';
import { adManager } from '../systems/AdManager';
import { hasGrannyNews } from '../systems/GrannyJoining';
import {
  frontier,
  isVenueOpen,
  playGig,
  totalStars,
  tourAdvice,
  venueStarTotal,
} from '../systems/Progress';
import { nextReward, nextVenue, shopHasNews } from '../systems/Rewards';
import { saveManager } from '../systems/SaveManager';
import { startRoundAfterAdGate } from '../systems/startRound';
import { UnlockManager } from '../systems/UnlockManager';
import type { GameSceneData, HomeSceneData, TourSceneData } from '../types/sceneData';
import { createButton } from '../ui/Button';
import { createChoiceCard } from '../ui/ChoiceCard';
import { addGrannyHead, addGunPicture, addWorldThumb } from '../ui/choiceCardPictures';
import { createDailyGiftButton } from '../ui/DailyGiftButton';
import { createStatPill, type StatPill } from '../ui/StatPill';
import { view } from '../utils/view';
import { buildGranny, buildTitle } from './home/homeDecor';
import { homeLayout } from './home/homeLayout';

/** The BLASTER card's bounce while a new blaster can be bought. */
const NEW_BLASTER_BOUNCE = 1.06;
const NEW_BLASTER_BOUNCE_MS = 520;

export class HomeScene extends Phaser.Scene {
  private _unlocks = new UnlockManager(saveManager);
  /** Phaser reuses scene instances, so this is reset in create() rather than at construction. */
  private _isLeaving = false;
  private _coinsPill!: StatPill;
  private _venueId = '';
  /** The gig PLAY will start. */
  private _gig = 0;

  constructor() {
    super('HomeScene');
  }

  create(data?: HomeSceneData): void {
    this._isLeaving = false;
    const save = saveManager.load();
    // Opens where the tour says to play next, or on the world a picker sent the player back with.
    const advice = tourAdvice(save, WORLD_DEFS, save.selectedWorldId);
    this._venueId = advice?.stop.venueId ?? frontier(save, WORLD_DEFS).venueId;
    const asked = WORLD_DEFS.find((w) => w.id === data?.venueId);
    if (asked && isVenueOpen(save, asked)) this._venueId = asked.id;
    const venue = WORLD_DEFS.find((w) => w.id === this._venueId);
    if (!venue) return;
    this._gig =
      advice && advice.stop.venueId === this._venueId
        ? advice.stop.gig
        : playGig(save, this._venueId);

    drawWorldBackground(this, this._venueId);
    const at = homeLayout(view);
    buildTitle(this, at.title, at.title.height);
    this._coinsPill = createStatPill(this, at.coins.x, at.coins.y, 'coins', save.vault);
    createStatPill(this, at.stars.x, at.stars.y, 'stars', totalStars(save));
    createDailyGiftButton(this, {
      x: at.gift.x,
      y: at.gift.y,
      onClaimed: (vault) => this._coinsPill.setValue(vault),
    });

    const grannyId = this._unlocks.getSelectedGrannyId();
    const gunId = this._unlocks.getSelectedGunId();
    buildGranny(this, { grannyId, gunId, onTap: () => this._goToGrannies(), at: at.granny });

    const [grannySpot, gunSpot, worldSpot] = at.cards;
    const grannyCard = createChoiceCard(this, {
      ...grannySpot,
      title: 'GRANNY',
      name: GRANNY_LADDER_DEFS.find((g) => g.id === grannyId)?.name ?? '',
      badge: hasGrannyNews(save) ? 'new' : undefined,
      onClick: () => this._goToGrannies(),
    });
    addGrannyHead(this, grannyCard.slot, grannyId);
    // A blaster that can be bought now is the best news Home has: the card says NEW and bounces, so a
    // child who only ever presses PLAY is drawn to it (and to the stars a better blaster wins).
    const nextBlaster = nextReward(save);
    const newBlaster = nextBlaster?.canAfford === true;
    const gunCard = createChoiceCard(this, {
      ...gunSpot,
      title: 'BLASTER',
      name: GUN_DEFS.find((g) => g.id === gunId)?.name ?? '',
      second: { label: `${save.unlockedGuns.length} / ${GUN_DEFS.length}` },
      badge: newBlaster ? 'new' : shopHasNews(save) ? 'dot' : undefined,
      progress: nextBlaster ? { share: nextBlaster.progress, icon: 'coin' } : undefined,
      onClick: () => this._goTo('ShopScene'),
    });
    addGunPicture(this, gunCard.slot, gunId);
    if (newBlaster) {
      this.tweens.add({
        targets: gunCard.container,
        scale: NEW_BLASTER_BOUNCE,
        duration: NEW_BLASTER_BOUNCE_MS,
        ease: 'Sine.InOut',
        yoyo: true,
        repeat: -1,
      });
    }
    // How close the next world is, in stars: a forward goal that is always in sight.
    const lockedWorld = nextVenue(save);
    const stars = totalStars(save);
    const worldCard = createChoiceCard(this, {
      ...worldSpot,
      title: 'WORLD',
      name: venue.name,
      second: { label: `Gig ${this._gig + 1}`, stars: venueStarTotal(save, this._venueId) },
      progress: lockedWorld
        ? { share: stars / (stars + lockedWorld.starsNeeded), icon: 'star' }
        : undefined,
      onClick: () => this._goTo('TourScene'),
    });
    addWorldThumb(this, worldCard.slot, this._venueId);

    createButton(this, {
      x: at.play.x,
      y: at.play.y,
      label: 'PLAY',
      variant: 'primary',
      size: 'xl',
      minWidth: at.play.minWidth,
      onClick: () => void this._play(),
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

  private _goToGrannies(): void {
    if (this._isLeaving) return;
    this._isLeaving = true;
    const data: HomeSceneData = { venueId: this._venueId };
    this.scene.start('GranniesScene', data);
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
