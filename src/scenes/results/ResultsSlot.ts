/**
 * The results screen's one "what next" slot. It only ever says one thing:
 * a granny who has just joined the band (one card each, if two joined at
 * once), else the world these stars have just opened, else the next gun to
 * save for. When a granny's card is answered the slot moves on to the next.
 */

import type Phaser from 'phaser';

import type { GrannyDef } from '../../entities/granny/granny.types';
import { WORLD_DEFS } from '../../entities/world/world.data';
import type { WorldDef } from '../../entities/world/world.types';
import { venueJustOpened } from '../../systems/Progress';
import { nextReward, type NextReward } from '../../systems/Rewards';
import { saveManager } from '../../systems/SaveManager';
import { createGrannyJoinedCard } from '../../ui/GrannyJoinedCard';
import { createNewWorldCard } from '../../ui/NewWorldCard';
import { createNextRewardCard, type NextRewardCard } from '../../ui/NextRewardCard';
import { EASE } from '../../utils/tween';
import { CENTRE_X, SLOT_CENTRE_Y } from './resultsLayout';

const FADE_IN_MS = 300;

export interface ResultsSlotConfig {
  /** Stars this gig newly won: what may have opened a world. */
  readonly newStars: number;
  /** Grannies who joined because of this gig, in the order they joined. */
  readonly joined: readonly GrannyDef[];
  /** Coins held before this gig paid, so the reward card's bar starts where it was. */
  readonly vaultBefore: number;
  /** GO THERE on the new-world card. */
  readonly onGoToVenue: (venue: WorldDef) => void;
  /** BUY on the reward card. */
  readonly onBuy: (reward: NextReward) => void;
  /** USE HER on a granny's card: play her entrance, then call `done` so the slot moves on. */
  readonly onUseGranny: (granny: GrannyDef, done: () => void) => void;
}

export class ResultsSlot {
  private readonly _queue: GrannyDef[];
  private _container: Phaser.GameObjects.Container | null = null;
  private _celebrate: (() => void) | null = null;
  private _rewardCard: NextRewardCard | null = null;
  private _revealed = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _config: ResultsSlotConfig,
  ) {
    this._queue = [..._config.joined];
    this._build();
  }

  /** The score has finished counting: the slot fades in and whatever it holds celebrates. */
  reveal(): void {
    this._revealed = true;
    this._show(true);
  }

  /** After a purchase: the reward card moves on to the next thing to save for. */
  showReward(reward: NextReward | null): void {
    this._rewardCard?.show(reward);
  }

  private _build(): void {
    this._container?.destroy();
    this._rewardCard = null;
    this._celebrate = null;
    const c = this._config;
    const save = saveManager.load();
    const granny = this._queue[0];
    const opened = venueJustOpened(save, WORLD_DEFS, c.newStars);
    if (granny) {
      const card = createGrannyJoinedCard(this._scene, {
        x: CENTRE_X,
        y: SLOT_CENTRE_Y,
        granny,
        onUse: () => c.onUseGranny(granny, () => this._next()),
      });
      this._container = card.container;
      this._celebrate = card.celebrate;
    } else if (opened) {
      const card = createNewWorldCard(this._scene, {
        x: CENTRE_X,
        y: SLOT_CENTRE_Y,
        venue: opened,
        onGo: () => c.onGoToVenue(opened),
      });
      this._container = card.container;
      this._celebrate = card.celebrate;
    } else {
      this._rewardCard = createNextRewardCard(this._scene, {
        x: CENTRE_X,
        y: SLOT_CENTRE_Y,
        onBuy: c.onBuy,
      });
      this._container = this._rewardCard.container;
    }
    this._container.setAlpha(0);
    if (this._revealed) this._show(false);
  }

  /** A granny's card has been answered: the slot moves on to the next thing. */
  private _next(): void {
    this._queue.shift();
    this._build();
  }

  private _show(first: boolean): void {
    if (this._rewardCard) {
      const reward = nextReward(saveManager.load());
      const from = first && reward ? this._config.vaultBefore / Math.max(1, reward.cost) : 1;
      if (first) this._rewardCard.show(reward, reward ? Math.min(1, from) : 0);
      else this._rewardCard.show(reward);
    }
    this._scene.tweens.add({
      targets: this._container,
      alpha: 1,
      duration: FADE_IN_MS,
      ease: EASE.standardOut,
    });
    this._celebrate?.();
  }
}
