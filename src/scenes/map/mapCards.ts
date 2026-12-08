/**
 * The map's two cards, GRANNY and BLASTER, each in a holder that carries the layout's scale (a
 * card's own press resets its own scale). The BLASTER card bounces (`PowerPlate`) while the
 * selected place needs a stronger blaster than the player holds and while the next blaster can be
 * bought (pressing it opens the Blasters screen, where the spend moment plays).
 */

import type Phaser from 'phaser';

import { GRANNY_LADDER_DEFS } from '../../entities/granny/granny.data';
import { GUN_DEFS } from '../../entities/gun/gun.data';
import { hasGrannyNews } from '../../systems/GrannyJoining';
import { nextReward, shopHasNews } from '../../systems/Rewards';
import { createChoiceCard } from '../../ui/ChoiceCard';
import { addGrannyHead, addGunPicture } from '../../ui/choiceCardPictures';
import type { MapHudConfig } from './MapHud';
import type { PowerPlate } from './PowerReadout';

/** What the cards share with the rest of the HUD. */
export interface MapCardsDeps {
  readonly power: PowerPlate;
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
    second: { label: `${save.unlockedGuns.length} / ${GUN_DEFS.length}` },
    badge: next?.canAfford === true ? 'new' : shopHasNews(save) ? 'dot' : undefined,
    progress: next ? { share: next.progress, icon: 'coin' } : undefined,
    onClick: config.onBlaster,
  });
  addGunPicture(scene, blasterCard.slot, save.selectedGunId);
  blasterHolder.add(blasterCard.container);
  deps.power.alertCard(blasterHolder, blasterSpot.y);
  // The card bounces while the next blaster can be bought: pressing it opens the Blasters screen, where the pour and the reveal play.
  deps.power.setAffordable(next?.canAfford === true);
  return [grannyHolder, blasterHolder];
}
