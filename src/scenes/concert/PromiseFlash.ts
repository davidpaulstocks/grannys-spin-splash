/**
 * The first-ever launch's two-second promise (Breakthrough strategy B14): the whole Garden band
 * stands up in colour at full speed, then a gust dries it back to the pencil sketch and leaves
 * seat 1 humming. Any input skips it. The band is laid out at its full size for the flash and put
 * back to the opening seats after; it lives on the scene's update event and removes itself.
 */

import Phaser from 'phaser';

import { MAX_SPINNER_SPEED } from '../../entities/spinner/spinner.data';
import { addBaked, bakeGraphicsRect } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { view } from '../../utils/view';
import { OPENING_HOLD_MS, OPENING_SPEED } from './concertPlay.data';
import { ghostReserve } from './concertBand';
import { PROMISE_FLASH_MS, PROMISE_GUST_STREAKS } from './concertOpening.data';
import type { ConcertKit } from './concertKit.types';
import { gustProgress, promisePhase } from './promiseFlashRules';

const STREAK_KEY = 'concert-promise-streak';
const STREAK_W = 420;
const STREAK_H = 70;
const STREAK_DEPTH = 215;

export class PromiseFlash {
  private _elapsed = 0;
  private _ended = false;
  private readonly _coinsAtStart: number;
  private readonly _streaks: Phaser.GameObjects.Image[] = [];
  private readonly _onUpdate = (_time: number, delta: number): void => this._tick(delta);

  /** `openSeats` is the band the flash settles back to; `totalSeats` the one it shows. */
  constructor(
    private readonly _kit: ConcertKit,
    private readonly _openSeats: number,
    private readonly _totalSeats: number,
    run: { lastFrenzyAt: number },
  ) {
    // The preview is a promise, not a payout: no Splash Frenzy, and its coins are taken back at the end.
    run.lastFrenzyAt = _kit.scene.time.now + PROMISE_FLASH_MS;
    this._coinsAtStart = _kit.pay.coins;
    const { scene, wall, bloom } = _kit;
    wall.layOut(Math.max(_totalSeats, _openSeats));
    for (const spinner of wall.spinners) {
      spinner.warmTo(MAX_SPINNER_SPEED, PROMISE_FLASH_MS);
      bloom?.preOpen(spinner);
    }
    bloom?.wave(scene.time.now);
    bakeGraphicsRect(scene, STREAK_KEY, STREAK_W / 2, STREAK_H / 2, (g) => {
      g.fillStyle(COLOUR.cloud, 0.5).fillEllipse(0, 0, STREAK_W, STREAK_H);
      g.fillStyle(COLOUR.cloud, 0.7).fillEllipse(0, 0, STREAK_W * 0.6, STREAK_H * 0.5);
    });
    for (let i = 0; i < PROMISE_GUST_STREAKS; i += 1) {
      this._streaks.push(addBaked(scene, STREAK_KEY).setDepth(STREAK_DEPTH).setVisible(false));
    }
    scene.events.on(Phaser.Scenes.Events.UPDATE, this._onUpdate);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this._end(false));
    _kit.input.on('first-input', () => this.skip());
  }

  /** Ends the flash at once: the band goes back to its opening seats, still in colour around seat 1. */
  skip(): void {
    this._end(true);
  }

  private _tick(delta: number): void {
    if (this._ended) return;
    this._elapsed += delta;
    const phase = promisePhase(this._elapsed);
    if (phase === 'done') {
      this._end(true);
      return;
    }
    if (phase === 'flash') {
      for (const spinner of this._kit.wall.spinners)
        spinner.warmTo(MAX_SPINNER_SPEED, PROMISE_FLASH_MS);
    }
    this._moveGust(gustProgress(this._elapsed));
  }

  private _moveGust(progress: number): void {
    const span = view.right - view.left + STREAK_W * 2;
    this._streaks.forEach((streak, i) => {
      const own = Math.min(1, Math.max(0, progress * 1.4 - i * 0.12));
      streak
        .setVisible(own > 0 && own < 1)
        .setPosition(
          view.left - STREAK_W + span * own,
          view.top + ((view.bottom - view.top) * (i + 0.7)) / (PROMISE_GUST_STREAKS + 0.4),
        )
        .setAlpha(Math.sin(own * Math.PI));
    });
  }

  private _end(restore: boolean): void {
    if (this._ended) return;
    this._ended = true;
    const { scene, wall, meter, pay } = this._kit;
    scene.events.off(Phaser.Scenes.Events.UPDATE, this._onUpdate);
    for (const streak of this._streaks) streak.destroy();
    if (!restore || !scene.sys.isActive()) return;
    pay.addCoins(this._coinsAtStart - pay.coins);
    wall.layOut(this._openSeats, 0, ghostReserve(this._openSeats, this._totalSeats));
    meter.reset();
    pay.graceFrom(scene.time.now);
    wall.spinners.forEach((spinner, seat) => {
      if (seat === 0) spinner.warmTo(OPENING_SPEED, OPENING_HOLD_MS);
    });
  }
}
