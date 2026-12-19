/**
 * The Gold Record reveal (the prize path's big moment, played when a prize is claimed on the tour
 * bus): the record bursts free in a shower of shards and flies to the middle of the screen,
 * spinning. Three taps (or one every 350 ms by themselves) may each lift its rarity, colouring its
 * rim, then it flips over into a card showing what it held and the coins it paid. A tap during the
 * climb makes the next tap at once; a tap after it skips to the card; a tap on the card closes it.
 * Nothing is bought and nothing can be lost, and no wheel or reels are drawn.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { fetchGunArt } from '../../../entities/gun/gunArtLoader';
import { fetchPictures } from '../../../utils/artGate';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH, view } from '../../../utils/view';
import { EASE } from '../../../utils/tween';
import { textStyle } from '../../../utils/typography';
import { rarityColour } from '../../../ui/gunRarity';
import type { GunRarity } from '../../../entities/gun/gun.types';
import type { ClimaxFx } from '../../show/climax/ClimaxFx';
import { RECORD_AUTO_TAP_MS } from '../prizePath.data';
import type { PrizeCard } from './applyPrize';
import { REVEAL } from './path.data';
import { PATH_ART } from './pathStripArt';
import { buildPrizeCard } from './prizeCardArt';
import { addRecord } from './recordImage';
import { RECORD_RARITIES, TOP_RARITY, type RecordRoll } from './recordRarity';
import { setTextSafe } from '../../../utils/safeText';

/** The rarities' colours are the blasters' own: common Soft Slate, rare Water Blue, epic Granny Pink, legendary Sunny Gold. */
const RARITY_GUN: readonly GunRarity[] = ['common', 'rare', 'epic', 'legendary'];
const BACKDROP_ALPHA = 0.55;
const BACKDROP_FADE_MS = 160;
const SHARD_SPEED = 620;
const CLIMB_PUNCH = 1.18;
const PUNCH_MS = 140;
const WORD_Y = 0.62;
const EXIT_MS = 180;

/** What the reveal needs. */
export interface RecordRevealConfig {
  readonly scene: Phaser.Scene;
  readonly fx: ClimaxFx;
  readonly roll: RecordRoll;
  readonly card: PrizeCard;
  /** Where the record bursts from (the chest's place on screen). */
  readonly from: { readonly x: number; readonly y: number };
}

/** The colour of rarity index `r`. */
export function recordColour(r: number): number {
  return rarityColour(RARITY_GUN[Math.min(TOP_RARITY, Math.max(0, r))] ?? 'common');
}

/** Plays the reveal; resolves when its card has closed. */
export function playGoldRecord(c: RecordRevealConfig): Promise<void> {
  const { scene, fx, roll, card, from } = c;
  const d = REVEAL.depth;
  const cx = view.centreX;
  const cy = view.centreY;
  if (card.blasterId !== null) fetchGunArt(scene, [card.blasterId]);
  if (card.grannyId !== null) {
    fetchPictures(scene, [
      {
        key: SPRITE_KEYS.grannyPose(card.grannyId, 'front'),
        path: SPRITE_KEYS.grannyPath(card.grannyId, 'front'),
      },
    ]);
  }
  return new Promise((resolve) => {
    const parts: Phaser.GameObjects.GameObject[] = [];
    const add = <T extends Phaser.GameObjects.GameObject>(o: T): T => {
      parts.push(o);
      return o;
    };
    const backdrop = add(
      scene.add
        .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.ink, BACKDROP_ALPHA)
        .setOrigin(0)
        .setDepth(d - 1)
        .setAlpha(0),
    );
    scene.tweens.add({ targets: backdrop, alpha: 1, duration: BACKDROP_FADE_MS });
    const ring = add(
      scene.add
        .image(from.x, from.y, PATH_ART.ring)
        .setDepth(d)
        .setTint(recordColour(0))
        .setAlpha(0.9),
    );
    const record = add(
      addRecord(scene, REVEAL.size)
        .setPosition(from.x, from.y)
        .setDepth(d + 1),
    );
    const restScale = record.scaleX;
    record.setScale(restScale * 0.2);
    const ringRest = (REVEAL.size / 190) * BAKED_SCALE;
    ring.setScale(ringRest * 0.2);
    const word = add(
      scene.add
        .text(
          cx,
          cy + REVEAL.size * WORD_Y,
          '',
          textStyle('displayM', COLOUR_HEX.cloud, COLOUR_HEX.ink),
        )
        .setOrigin(0.5)
        .setDepth(d + 2)
        .setAlpha(0),
    );
    fx.ringAt(from.x, from.y, REVEAL.ringReach);
    fx.glowAt(from.x, from.y, REVEAL.ringReach);
    fx.shardsAt(from.x, from.y, REVEAL.shards, SHARD_SPEED);
    audioOrchestra.accent('golden');
    scene.tweens.add({
      targets: [record, ring],
      x: cx,
      y: cy,
      duration: REVEAL.flyMs,
      ease: EASE.standardOut,
    });
    scene.tweens.add({
      targets: record,
      scale: restScale,
      duration: REVEAL.flyMs,
      ease: EASE.bouncy,
    });
    scene.tweens.add({ targets: ring, scale: ringRest, duration: REVEAL.flyMs, ease: EASE.bouncy });
    const spin = scene.tweens.add({
      targets: record,
      angle: 360,
      duration: (360 / REVEAL.spinDegPerS) * 1000,
      repeat: -1,
    });

    let rarity = 0;
    let taps = 0;
    let phase: 'fly' | 'climb' | 'flip' | 'card' | 'done' = 'fly';
    let timer: Phaser.Time.TimerEvent | null = null;
    let card3: Phaser.GameObjects.Container | null = null;

    const finish = (): void => {
      if (phase === 'done') return;
      phase = 'done';
      scene.input.off('pointerdown', onTap);
      timer?.remove();
      scene.tweens.add({
        targets: parts.concat(card3 ? [card3] : []),
        alpha: 0,
        duration: EXIT_MS,
        onComplete: () => {
          for (const p of parts) p.destroy();
          card3?.destroy();
          resolve();
        },
      });
    };

    const showCard = (): void => {
      if (phase !== 'climb' && phase !== 'flip') return;
      phase = 'flip';
      timer?.remove();
      spin.stop();
      scene.tweens.add({
        targets: [record, ring, word],
        scaleX: 0,
        duration: REVEAL.flipMs / 2,
        onComplete: () => {
          record.setVisible(false);
          ring.setVisible(false);
          word.setVisible(false);
          card3 = buildPrizeCard(scene, card, recordColour(rarity))
            .setPosition(cx, cy)
            .setDepth(d + 1);
          card3.setScale(0, 1);
          scene.tweens.add({
            targets: card3,
            scaleX: 1,
            duration: REVEAL.flipMs / 2,
            ease: EASE.bouncy,
            onComplete: () => {
              phase = 'card';
              burstCoins();
              scene.time.delayedCall(REVEAL.holdMs, finish);
            },
          });
        },
      });
    };

    const burstCoins = (): void => {
      fx.ringAt(cx, cy, REVEAL.ringReach);
      for (let i = 0; i < REVEAL.coinCount; i++) {
        const spread = (i / (REVEAL.coinCount - 1) - 0.5) * 2;
        fx.coin(cx, cy, spread * 360, -420 * (0.7 + 0.3 * Math.abs(Math.sin(i * 1.7))), 900);
      }
    };

    const tap = (): void => {
      if (phase !== 'climb' || taps >= roll.climbs.length) return;
      const up = roll.climbs[taps] === true;
      taps += 1;
      if (up && rarity < TOP_RARITY) {
        rarity += 1;
        const colour = recordColour(rarity);
        ring.setTint(colour);
        setTextSafe(word, RECORD_RARITIES[rarity]?.toUpperCase() ?? '');
        word.setAlpha(1).setColor(`#${colour.toString(16).padStart(6, '0')}`);
        fx.ringAt(cx, cy, REVEAL.ringReach);
        fx.glowAt(cx, cy, REVEAL.ringReach);
        audioOrchestra.accent('combo', rarity + 2);
        if (rarity === TOP_RARITY) audioOrchestra.accent('cheer');
        scene.tweens.add({
          targets: [record, ring],
          scale: `*=${CLIMB_PUNCH}`,
          duration: PUNCH_MS,
          yoyo: true,
        });
      }
      if (taps >= roll.climbs.length) scene.time.delayedCall(RECORD_AUTO_TAP_MS, showCard);
    };

    const onTap = (): void => {
      if (phase === 'climb') {
        if (taps < roll.climbs.length) tap();
        else showCard();
      } else if (phase === 'flip') {
        // A tap during the flip changes nothing.
      } else if (phase === 'card') finish();
    };
    scene.input.on('pointerdown', onTap);

    scene.time.delayedCall(REVEAL.flyMs, () => {
      if (phase !== 'fly') return;
      phase = 'climb';
      timer = scene.time.addEvent({ delay: RECORD_AUTO_TAP_MS, loop: true, callback: tap });
    });
  });
}
