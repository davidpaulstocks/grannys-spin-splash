/**
 * The big panel of the Grannies picker: the granny being looked at, large, with
 * her name, her talent and what it does, and either "Playing now" or the stars
 * she joins at. `show` swaps who it is about. Where things stand inside the panel
 * is in `scenes/grannies/grannyHeroLayout.ts`.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../assets/keys';
import type { GrannyDef } from '../entities/granny/granny.types';
import { grannyHeroLayout } from '../scenes/grannies/grannyHeroLayout';
import { isGrannyJoined, joinLine, starsUntilJoin } from '../systems/GrannyJoining';
import type { SaveData } from '../types/save';
import { COLOUR_HEX } from '../utils/colour';
import { textStyle } from '../utils/typography';
import { addLockBadge, addTickBadge } from './grannyBadges';
import type { Rect } from './menu/menuFrame';
import { createPanel } from './Panel';
import { fitWidth, wrapFit } from './RewardParts';

const BADGE_DIAMETER = 44;
const BADGE_GAP = 14;

export interface GrannyHero {
  /** Shows granny `granny`, as `save` stands now. */
  show(granny: GrannyDef, save: SaveData): void;
}

/** Builds the hero panel filling `rect` (its top-left corner and size, logical px). */
export function createGrannyHero(scene: Phaser.Scene, rect: Rect): GrannyHero {
  createPanel(scene, {
    x: rect.x + rect.width / 2,
    y: rect.y + rect.height / 2,
    width: rect.width,
    height: rect.height,
  });
  const at = grannyHeroLayout(rect.width, rect.height);
  const content = scene.add.container(rect.x, rect.y);

  const text = (
    y: number,
    words: string,
    tier: 'displayM' | 'menuBody',
    hex: string,
    stroke = hex,
  ) => scene.add.text(at.textX, y, words, textStyle(tier, hex, stroke)).setOrigin(0.5);

  /** A badge and a line of words side by side, centred on the text column. */
  const addStatus = (y: number, words: string, hex: string, badge: (x: number) => void): void => {
    const label = text(y, words, 'menuBody', hex);
    fitWidth(label, at.textWidth - BADGE_DIAMETER - BADGE_GAP);
    const total = BADGE_DIAMETER + BADGE_GAP + label.displayWidth;
    const left = at.textX - total / 2;
    badge(left + BADGE_DIAMETER / 2);
    label.setX(left + BADGE_DIAMETER + BADGE_GAP + label.displayWidth / 2);
    content.add(label);
  };

  return {
    show(granny: GrannyDef, save: SaveData): void {
      content.removeAll(true);
      const key = SPRITE_KEYS.grannyPose(granny.id, 'front');
      if (scene.textures.exists(key)) {
        const picture = scene.add.image(
          at.picture.x + at.picture.width / 2,
          at.picture.y + at.picture.height,
          key,
        );
        picture.setOrigin(0.5, 1);
        picture.setScale(
          Math.min(at.picture.height / picture.height, at.picture.width / picture.width),
        );
        content.add(picture);
      }
      const name = text(at.nameY, granny.name, 'displayM', COLOUR_HEX.ink, COLOUR_HEX.ink);
      fitWidth(name, at.textWidth);
      const talent = text(
        at.talentY,
        granny.talent.name.toUpperCase(),
        'displayM',
        COLOUR_HEX.grannyPink,
        COLOUR_HEX.grannyPink,
      );
      fitWidth(talent, at.textWidth);
      const line = scene.add
        .text(at.textX, at.descriptionTop, granny.talent.line, {
          ...textStyle('menuBody', COLOUR_HEX.softSlate, COLOUR_HEX.softSlate),
          align: 'center',
        })
        .setOrigin(0.5, 0);
      wrapFit(line, at.textWidth, at.descriptionHeight);
      content.add([name, talent, line]);

      if (isGrannyJoined(save, granny)) {
        if (save.selectedGrannyId === granny.id) {
          addStatus(at.statusY, 'Playing now', COLOUR_HEX.ink, (x) =>
            addTickBadge(scene, content, x, at.statusY, BADGE_DIAMETER),
          );
        }
        return;
      }
      addStatus(at.statusY, joinLine(granny), COLOUR_HEX.ink, (x) =>
        addLockBadge(scene, content, x, at.statusY, BADGE_DIAMETER),
      );
      const sub = text(
        at.subY,
        `${starsUntilJoin(save, granny)} more to go`,
        'menuBody',
        COLOUR_HEX.softSlate,
      );
      fitWidth(sub, at.textWidth);
      content.add(sub);
    },
  };
}
