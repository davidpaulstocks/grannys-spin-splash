/**
 * What a launch shows over the Carnival. A returning player whose last world was won sees the next world's
 * card and claims it (`launchReveal.ts`): never a spin, which answers a win. The wheel below is the old
 * overlay, kept for `?reward2=0` and the `?wheeldemo=1` look at it.
 *
 * The wheel at a launch, an overlay over the Carnival while it loads (so it adds no wait): a returning
 * player sees the wheel pick the world already chosen and saved; a first-ever player sees it spin by
 * itself, as if someone else were pulling, and land on the Garden every time, so worlds being a spin
 * is learned from minute one. A press hurries it (the pull, then the landing, then away); it ends in
 * a fade and stops itself. Painted pictures are fetched here on demand; the baked ones stand in.
 */

import Phaser from 'phaser';

import { decideFlight, momentMs } from '../../../slowfight/quickStart';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { WheelNext } from '../../../types/save';
import { stickerNote } from '../progress/stickers/stickerSound';
import { winSound } from '../win/winSound';
import {
  INTRO_TIME,
  UPLIFT_INTRO_TIME,
  WHEEL_LAUNCH_SCENE,
  WHEEL_CARD_ART,
  WHEEL_PICTURES,
  WHEEL_TIME,
  type WheelTimes,
} from './wheel.data';
import { runLaunchReveal } from './launchReveal';
import { loadWheelArt, painted } from './wheelArt';
import { beatMs, pressTarget } from './wheelFrame';
import type { WheelCardLike } from './wheelMake';
import { makeWheelCard } from './wheelMake';
import { upliftOn, wheelTimes } from './wheelUplift';
import { heldClock } from './spin/SpinRun';
import { earnedOf } from './wheelWin';
import { rewardOn } from '../reward/rewardSwitch';

/** What starts the overlay. */
export interface WheelLaunchData {
  readonly choice: WheelNext;
  /** The world the wheel flies from (the last one freed, or the Garden). */
  readonly from: string;
  /** A first-ever launch: the intro's quicker timings. */
  readonly intro: boolean;
  /** The world's card and its claim only, with no wheel (a returning launch; `launchReveal.ts`). */
  readonly reveal?: boolean;
}

const FADE_MS = 260;
const TAIL_MS = 150;
/** Pictures that fail to arrive by now are left to the baked stand-ins. */
const ART_WAIT_MS = 500;

export class WheelLaunchScene extends Phaser.Scene {
  private _card: WheelCardLike | null = null;
  private _t = 0;
  private _times: WheelTimes = WHEEL_TIME;
  private _ending = false;
  private _data!: WheelLaunchData;

  constructor() {
    super(WHEEL_LAUNCH_SCENE);
  }

  init(data: WheelLaunchData): void {
    this._data = data;
    this._card = null;
    this._t = 0;
    this._ending = false;
    decideFlight(true);
    this._times = data.intro ? (upliftOn() ? UPLIFT_INTRO_TIME : INTRO_TIME) : wheelTimes();
  }

  create(): void {
    this.cameras.main.setBackgroundColor('rgba(0,0,0,0)');
    if (this._data.reveal) return runLaunchReveal(this, this._data.choice, this._data.from);
    let built = false;
    const build = (): void => {
      if (built || !this.sys.isActive()) return;
      built = true;
      this._build();
    };
    const ids = [...new Set([this._data.from, ...this._data.choice.ring.map((r) => r.id)])];
    loadWheelArt(this, [...new Set([...WHEEL_CARD_ART, 'backdrop' as const])], build, ids);
    this.time.delayedCall(ART_WAIT_MS, build);
  }

  private _build(): void {
    const w = Math.min(view.width - 48, 640);
    const rect = { x: view.centreX, y: view.centreY, w, h: w / 1.1 };
    const back = painted(this, 'backdrop')
      ? this.add
          .image(view.centreX, view.centreY, WHEEL_PICTURES.backdrop.key)
          .setScale(Math.max(view.width / 1080, view.height / 1920))
      : this.add.rectangle(
          view.centreX,
          view.centreY,
          view.width + 8,
          view.height + 8,
          COLOUR.cloud,
        );
    back.setDepth(0);
    // The overlay owns the press: nothing below it hears it.
    back.setInteractive();
    back.on('pointerdown', () => this._press());
    this.input.keyboard?.on('keydown-SPACE', () => this._press());
    this._card = makeWheelCard(
      this,
      rect,
      1,
      this._data.choice,
      this._data.from,
      0,
      {
        tick: (n) => stickerNote(1 + (n % 7)),
        land: (gold) => {
          winSound.stamp();
          if (gold) winSound.stamp();
        },
        fly: (ms) => winSound.whoosh(ms),
      },
      // `?wheeldemo=1` shows the wheel of a win, whose spin is earned.
      this._data.intro || !rewardOn() ? this._times : undefined,
    );
    this._t = 0;
  }

  private _press(): void {
    if (this._ending || earnedOf(this._card)?.open === false) return;
    const target = pressTarget(this._t, this._times);
    if (target === null) this._end();
    else this._t = target;
  }

  override update(_time: number, delta: number): void {
    const card = this._card;
    if (!card || this._ending) return;
    const e = earnedOf(card);
    const { idleMs, spinMs } = this._times;
    const dt = momentMs(this, delta);
    this._t = e ? heldClock(this._t, dt, idleMs + spinMs, e.open) : this._t + dt;
    card.update({ cardIn: Math.min(1, this._t / 240), dive: 0, tMs: this._t }, { x: 0, y: 0 });
    if (e?.over || this._t >= beatMs(this._times) + TAIL_MS) this._end();
  }

  private _end(): void {
    if (this._ending) return;
    this._ending = true;
    this.cameras.main.fadeOut(FADE_MS, 245, 242, 232);
    this.time.delayedCall(FADE_MS + 30, () => {
      this._card?.destroy();
      this.scene.stop();
    });
  }
}
