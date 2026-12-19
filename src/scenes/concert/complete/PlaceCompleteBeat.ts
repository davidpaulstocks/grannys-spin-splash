/**
 * The place-complete beat: as the ride opens over the map, "GARDEN COMPLETE!" slams in with a big green
 * tick in a gold medal ring, three gold stars, the "1 / 25" badge, confetti and fireworks, a ring and a
 * cheer, and the player's coins fly into a tally. Then the medal flies down to its slot in the ride's
 * strip and stamps it, and everything else clears as the bus sets off. Bigger for the first place,
 * crisper for the rest, a larger fanfare at places 5, 10, 15, 20 and 25. Words are paired with the
 * medal, the stars and the badge, so a child who does not read English still sees "you won".
 */

import Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { playUpgrade } from '../../../audio/SFX';
import { WORLD_DEFS } from '../../../entities/world/world.data';
import { addBaked, BAKED_SCALE } from '../../../utils/bake';
import { COLOUR_HEX } from '../../../utils/colour';
import { EASE } from '../../../utils/tween';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import type { ClimaxFx } from '../../show/climax/ClimaxFx';
import { throwConfetti } from './confetti';
import { CoinTally } from './CoinTally';
import { BEAT, COMPLETE_DEPTH, SIZE } from './complete.data';
import { COMPLETE_ART } from './completeArt';
import {
  badgeText,
  beatLayout,
  beatSchedule,
  beatPlan,
  medalColourName,
  PLACE_TOTAL,
  type BeatPlan,
} from './completeRules';
import type { RideStrip } from './RideStrip';

const STAR_GAP = 1.25;
const POP_MS = 320;
const FADE_MS = 240;
const SHAKE_MS = 160;
const SHAKE_INTENSITY = 0.004;
const STAR_DRAWN = 60;

/** What the beat needs to know. */
export interface BeatInfo {
  readonly n: number;
  readonly placeId: string;
  /** The player's coins before the completion bonus (the tally shows this at once). */
  readonly vault: number;
  /** The bonus that flies into the tally. */
  readonly bonus: number;
  /** A prize waits on the road. */
  readonly hasPrize: boolean;
  /** The beat's length, ms (the ride's first phase). */
  readonly lingerMs: number;
}

export class PlaceCompleteBeat {
  private readonly _parts: Phaser.GameObjects.GameObject[] = [];
  private readonly _plan: BeatPlan;
  private readonly _tally: CoinTally;
  private readonly _medal: Phaser.GameObjects.Image;
  private _gone = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fx: ClimaxFx,
    private readonly _strip: RideStrip,
    private readonly _info: BeatInfo,
  ) {
    this._plan = beatPlan(_info.n, _fx.lowPower);
    const layout = beatLayout({
      left: view.left,
      right: view.right,
      top: view.top,
      portrait: view.portrait,
    });
    const depth = COMPLETE_DEPTH.card;
    const shown = (SIZE.medalShown * this._plan.medalScale) / (SIZE.medalHalf * 2);
    this._medal = addBaked(_scene, COMPLETE_ART.medal(medalColourName(_info.n)))
      .setScale(BAKED_SCALE * shown)
      .setPosition(layout.medal.x, layout.medal.y - BEAT.slamFrom)
      .setAlpha(0)
      .setDepth(depth + 3);
    this._parts.push(this._medal);
    this._tally = new CoinTally(_scene, layout.chip, _info.vault, _info.bonus, _info.hasPrize);
  }

  /** Starts the beat. */
  play(): void {
    const { _scene: scene, _plan: plan, _info: info } = this;
    const layout = beatLayout({
      left: view.left,
      right: view.right,
      top: view.top,
      portrait: view.portrait,
    });
    const at = (ms: number, run: () => void): void => {
      scene.time.delayedCall(ms, () => {
        if (!this._gone) run();
      });
    };
    audioOrchestra.accent(plan.kind === 'milestone' ? 'golden' : 'cheer');
    scene.tweens.add({
      targets: this._medal,
      y: layout.medal.y,
      alpha: 1,
      duration: BEAT.slamMs,
      ease: EASE.bouncy,
      onComplete: () => {
        this._fx.ringAt(layout.medal.x, layout.medal.y, plan.ringReach);
        this._fx.glowAt(layout.medal.x, layout.medal.y, plan.ringReach);
        this._fx.shake(SHAKE_MS, SHAKE_INTENSITY);
        playUpgrade(plan.kind === 'milestone' ? 3 : 2);
        audioOrchestra.accent('full');
      },
    });
    throwConfetti(this._fx, plan, view.centreX, view.right - view.left, view.top + 120, at);
    const timetable = beatSchedule(info.lingerMs);
    at(timetable.tallyAt, () => this._tally.start(layout.medal, () => playUpgrade(1)));
    at(timetable.bannerAt, () => this._banner(layout));
    for (let i = 0; i < 3; i++)
      at(BEAT.starsAtMs + i * BEAT.starGapMs, () => this._star(layout, i));
    at(timetable.leaveAt, () => this._leave());
    at(timetable.tallyFadeAt, () => this._tally.fadeTo(0, FADE_MS));
  }

  destroy(): void {
    this._gone = true;
    this._tally.destroy();
    for (const part of this._parts) part.destroy();
    this._parts.length = 0;
  }

  /** The words: the place's name, big, with the badge beside or under it. */
  private _banner(layout: ReturnType<typeof beatLayout>): void {
    const name = WORLD_DEFS.find((w) => w.id === this._info.placeId)?.name ?? '';
    const words = this._plan.final
      ? `ALL ${PLACE_TOTAL} COMPLETE!`
      : `${name.toUpperCase()} COMPLETE!`;
    const text = this._scene.add
      .text(
        layout.banner.x,
        layout.banner.y,
        words,
        textStyle('displayL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink),
      )
      .setOrigin(0.5)
      .setDepth(COMPLETE_DEPTH.card + 1);
    const fit = Math.min(1, layout.banner.maxWidth / text.width);
    this._pop(text, fit);
    const plate = addBaked(this._scene, COMPLETE_ART.badge)
      .setPosition(layout.badge.x, layout.badge.y)
      .setDepth(COMPLETE_DEPTH.card);
    const label = this._scene.add
      .text(
        layout.badge.x,
        layout.badge.y,
        badgeText(this._info.n),
        textStyle('displayM', COLOUR_HEX.ink, COLOUR_HEX.ink),
      )
      .setOrigin(0.5)
      .setDepth(COMPLETE_DEPTH.card + 1);
    this._pop(plate, BAKED_SCALE);
    this._pop(label, 1);
    this._parts.push(text, plate, label);
  }

  private _star(layout: ReturnType<typeof beatLayout>, i: number): void {
    const gap = SIZE.starShown * STAR_GAP;
    const star = addBaked(this._scene, COMPLETE_ART.star)
      .setPosition(layout.stars.x + (i - 1) * gap, layout.stars.y)
      .setDepth(COMPLETE_DEPTH.card + 1);
    this._pop(star, (BAKED_SCALE * SIZE.starShown) / STAR_DRAWN);
    if (i === 2) this._fx.ringAt(star.x, star.y, SIZE.starShown * 1.6);
    playUpgrade(Math.min(3, i + 1));
    this._parts.push(star);
  }

  /** Pops `target` in from nothing to scale `to`. */
  private _pop(target: Phaser.GameObjects.Image | Phaser.GameObjects.Text, to: number): void {
    target.setScale(0);
    this._scene.tweens.add({ targets: target, scale: to, duration: POP_MS, ease: EASE.bouncy });
  }

  /** The medal flies to its slot in the strip and stamps it; the rest of the beat clears. */
  private _leave(): void {
    const slot = this._strip.slotPoint(this._info.n);
    const fading = this._parts.filter((p) => p !== this._medal);
    this._scene.tweens.add({ targets: fading, alpha: 0, duration: FADE_MS });
    if (!slot) return this._medal.destroy();
    this._scene.tweens.add({
      targets: this._medal,
      x: slot.x,
      y: slot.y,
      scale: this._medal.scaleX * 0.35,
      duration: BEAT.medalFlightMs,
      ease: 'Quad.InOut',
      onComplete: () => {
        if (this._gone) return;
        this._medal.destroy();
        this._strip.stamp(this._info.n);
        this._fx.ringAt(slot.x, slot.y, SIZE.medalShown);
        audioOrchestra.accent('full');
      },
    });
  }
}
