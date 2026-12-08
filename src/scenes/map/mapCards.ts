/**
 * The map's two cards, GRANNY and BLASTER, each in a holder that carries the layout's scale (a
 * card's own press resets its own scale). The BLASTER card wears a gold BUY button above it when
 * the next blaster can be bought, and bounces (`PowerPlate`) while the selected place needs a
 * stronger blaster than the player holds.
 */

import type Phaser from 'phaser';

import { GRANNY_LADDER_DEFS } from '../../entities/granny/granny.data';
import { GUN_DEFS } from '../../entities/gun/gun.data';
import { hasGrannyNews } from '../../systems/GrannyJoining';
import { nextReward, shopHasNews } from '../../systems/Rewards';
import { createChoiceCard } from '../../ui/ChoiceCard';
import { addGrannyHead, addGunPicture } from '../../ui/choiceCardPictures';
import type { StatPill } from '../../ui/StatPill';
import type { MapHudConfig } from './MapHud';
import { addMapBuyOffer } from './MapBuyOffer';
import type { PowerPlate } from './PowerReadout';

/** Where the BUY button sits in the card (where its bar of coins is), px below the card's middle. */
const BUY_Y = 104;

/** What the cards share with the rest of the HUD. */
export interface MapCardsDeps {
  readonly coins: StatPill;
  readonly power: PowerPlate;
  /** The BUY button was made: the HUD fades and frees it with the rest. */
  readonly onOffer: (offer: Phaser.GameObjects.Container) => void;
}

/** Builds the GRANNY and BLASTER cards and returns their holders. */
export function buildMapCards(
  scene: Phaser.Scene,
  config: MapHudConfig,
  depth: number,
  deps: MapCardsDeps,
): Phaser.GameObjects.Container[] {
  const { layout: at, save } = config;
  const [grannySpot, blasterSpot] = at.cards;
  const grannyHolder = scene.add
    .container(grannySpot.x, grannySpot.y)
    .setScale(at.cardScale)
    .setDepth(depth);
  const grannyCard = createChoiceCard(scene, {
    x: 0,
    y: 0,
    title: '',
    name: GRANNY_LADDER_DEFS.find((g) => g.id === save.selectedGrannyId)?.name ?? '',
    badge: hasGrannyNews(save) ? 'new' : undefined,
    onClick: config.onGranny,
  });
  addGrannyHead(scene, grannyCard.slot, save.selectedGrannyId);
  grannyHolder.add(grannyCard.container);

  const next = nextReward(save);
  const blasterHolder = scene.add
    .container(blasterSpot.x, blasterSpot.y)
    .setScale(at.cardScale)
    .setDepth(depth);
  const blasterCard = createChoiceCard(scene, {
    x: 0,
    y: 0,
    title: '',
    name: GUN_DEFS.find((g) => g.id === save.selectedGunId)?.name ?? '',
    // The count of blasters owned gives way to the BUY button when one can be bought.
    second:
      next?.canAfford === true
        ? undefined
        : { label: `${save.unlockedGuns.length} / ${GUN_DEFS.length}` },
    badge: next?.canAfford === true ? 'new' : shopHasNews(save) ? 'dot' : undefined,
    // A blaster that can be bought wears a BUY button where the bar of coins would be.
    progress: next && !next.canAfford ? { share: next.progress, icon: 'coin' } : undefined,
    onClick: config.onBlaster,
  });
  addGunPicture(scene, blasterCard.slot, save.selectedGunId);
  blasterHolder.add(blasterCard.container);
  deps.power.alertCard(blasterHolder, blasterSpot.y);
  if (next?.canAfford === true) {
    deps.onOffer(
      addMapBuyOffer({
        scene,
        holder: blasterHolder,
        x: 0,
        y: BUY_Y,
        reward: next,
        from: { x: at.coins.x, y: at.coins.y },
        to: { x: blasterSpot.x, y: blasterSpot.y },
        setCounter: (value) => deps.coins.setValue(value),
        onBought: config.onBought,
      }),
    );
  }
  return [grannyHolder, blasterHolder];
}
