/**
 * The Line-Up: every launcher, picture first (redesigned 2026-12-23 after the owner found the row of
 * tier dots and pips confusing: "It's nice to see the full range of guns, but it's not very
 * intuitive"). A light overlay over the paused Carnival, opened by holding the pip under the next
 * launcher's ring (`carnival/lineup/LineUpPip.ts`, `openLineUp.ts`). One big card in the middle and
 * its neighbours either side: swipe them, or press the big arrows, which hop between the launchers
 * owned and the next one. It opens on the one in her hands. Owned: full colour, the green tick puts
 * it in her hands. The next: filling with colour, its gold bar, and (when a video can be shown) a
 * gold clapperboard that wins it. The rest: dark shapes with padlocks. Rarity is the frame's colour.
 * The "best one" button puts the best launcher owned in her hands in one tap. Opening is a burst out
 * of the pip (`lineup/lineUpIntro.ts`). Never opens by itself. Registered on demand, not in main.ts.
 */

import Phaser from 'phaser';

import { fitCameraToLogicalSize } from '../config';
import { saveManager } from '../systems/SaveManager';
import { COLOUR } from '../utils/colour';
import {
  COVER_HEIGHT,
  COVER_LEFT,
  COVER_TOP,
  COVER_WIDTH,
  onViewChange,
  view,
} from '../utils/view';
import { CARNIVAL_LADDER } from './carnival/launchers/catalogRules';
import { clapperNow, launcherAfterAd } from './carnival/lineup/launcherAd';
import { bakeLauncherRays } from './carnival/prize/prizeArt';
import { goalLauncher, goalPrice } from './carnival/shop/prizePrice';
import { LineUpArt } from './lineup/lineUpArt';
import { bakeCardArt } from './lineup/lineUpCardArt';
import { LineUpCarousel } from './lineup/LineUpCarousel';
import { LineUpControls } from './lineup/LineUpControls';
import { INTRO } from './lineup/lineUpIntro';
import { lineUpLayout, type LineUpLayout } from './lineup/lineUpLayout';
import { sparkleAt } from './lineup/lineUpSparkle';
import { lineUpState, stepStop, type LineUpState } from './lineup/lineUpState';

export const LINEUP_KEY = 'LineUpScene';

/** What the opener hands over: the gold held now (not yet banked), where it was opened from, and what to do on closing. */
export interface LineUpData {
  readonly gold: number;
  /** The pip that was held: the cards burst out of it. */
  readonly from?: { readonly x: number; readonly y: number };
  /** Called once as it closes, with the launcher put in her hands (null when unchanged). */
  readonly onClose: (equipped: string | null) => void;
}

const DIM_ALPHA = 0.82;

export class LineUpScene extends Phaser.Scene {
  private _data!: LineUpData;
  private _l!: LineUpLayout;
  private _state!: LineUpState;
  private _art!: LineUpArt;
  private _carousel!: LineUpCarousel;
  private _controls!: LineUpControls;
  private _equipped: string | null = null;
  private _closed = false;
  private _armAt = 0;

  constructor() {
    super(LINEUP_KEY);
  }

  create(data: LineUpData): void {
    this._data = data;
    this._closed = false;
    this._equipped = null;
    fitCameraToLogicalSize(this);
    bakeLauncherRays(this);
    bakeCardArt(this);
    const dim = this.add
      .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.ink, DIM_ALPHA)
      .setOrigin(0)
      .setAlpha(0);
    this.tweens.add({ targets: dim, alpha: 1, duration: INTRO.dimMs });
    this._state = this._read();
    this._l = lineUpLayout(view);
    this._art = new LineUpArt(this);
    this._controls = new LineUpControls(this, this._l, {
      close: () => this._close(),
      goTo: (i) => this._carousel.goTo(i),
      equip: (id) => this._use(id),
      clapper: () => clapperNow(this._state.nextId),
      watch: (id) => void this._watch(id),
    });
    this._carousel = new LineUpCarousel(this, this._l, this._state, this._art, this._state.focus);
    this._carousel.onCentre = (i) => this._controls.show(this._state, i);
    this._carousel.onTapMiddle = (i) => {
      const e = this._state.entries[i];
      if (e?.state === 'owned' && !e.equipped) this._use(e.id);
    };
    this._controls.show(this._state, this._carousel.centre);
    this._opening(data.from ?? this._l.count);
    // The finger that held the pip is still down: nothing here answers until it has let go and the burst has landed.
    this.input.enabled = false;
    this._armAt = this.time.now + INTRO.doneMs;
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.ESC).on('up', () => this._close());
    const keys = this.input.keyboard;
    keys?.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT).on('down', () => this._arrow(-1));
    keys?.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT).on('down', () => this._arrow(1));
    const off = onViewChange(() => this._close());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      off();
      this._carousel.destroy();
      this._controls.destroy();
      this._art.release();
    });
  }

  private _read(): LineUpState {
    const save = saveManager.load();
    return lineUpState({
      ladder: CARNIVAL_LADDER,
      owned: save.unlockedGuns,
      selected: save.selectedGunId,
      gold: this._data.gold,
      next: goalLauncher(save.unlockedGuns),
      price: (id) => goalPrice(id, view.portrait),
    });
  }

  /** The burst out of the pip, the buttons popping in, the newest launcher's sparkle. */
  private _opening(from: { readonly x: number; readonly y: number }): void {
    this._carousel.playIntro({ x: from.x, y: from.y });
    // Buttons pop in; words and the ribbon fade in where they stand.
    const all = [...this._controls.fixed, ...this._controls.parts];
    const pop = all.filter((o) => o instanceof Phaser.GameObjects.Container);
    const fade = all.filter((o) => !(o instanceof Phaser.GameObjects.Container));
    for (const o of pop) (o as Phaser.GameObjects.Container).setScale(0);
    for (const o of fade) (o as unknown as Phaser.GameObjects.Components.Alpha).setAlpha(0);
    const tween = { delay: INTRO.controlsAtMs, duration: INTRO.doneMs - INTRO.controlsAtMs };
    this.tweens.add({ targets: pop, scale: 1, ease: 'Back.Out', ...tween });
    this.tweens.add({ targets: fade, alpha: 1, ...tween });
    this.time.delayedCall(INTRO.sparkleAtMs, () => {
      // The newest launcher owned sparkles; when it is off screen, the one in the middle does.
      const card =
        this._carousel.card(this._state.best) ?? this._carousel.card(this._carousel.centre);
      if (card)
        sparkleAt(this, card.box.x, card.box.y, this._l.size * card.box.scaleX, card.colour);
    });
  }

  /** The keyboard's arrows do what the big arrows do. */
  private _arrow(dir: -1 | 1): void {
    const to = stepStop(this._state, this._carousel.centre, dir);
    if (to >= 0) this._carousel.goTo(to);
  }

  /** Launcher `id` goes in her hands (owned only; the save is written now). */
  private _use(id: string): void {
    const save = saveManager.load();
    if (!save.unlockedGuns.includes(id)) return;
    saveManager.save({ ...save, selectedGunId: id });
    this._equipped = id;
    this._refresh();
    const i = this._state.entries.findIndex((e) => e.id === id);
    const card = this._carousel.card(i);
    if (card) sparkleAt(this, card.box.x, card.box.y, this._l.size * card.box.scaleX, card.colour);
  }

  /** The clapperboard: only a video that was shown wins the launcher; anything else changes nothing. */
  private async _watch(id: string): Promise<void> {
    if (!(await launcherAfterAd(id)) || this._closed || !this.sys.isActive()) return;
    this._equipped = id;
    this._refresh();
    const i = this._state.entries.findIndex((e) => e.id === id);
    this._carousel.goTo(i);
    this.time.delayedCall(200, () => {
      const card = this._carousel.card(i);
      if (card)
        sparkleAt(this, card.box.x, card.box.y, this._l.size * card.box.scaleX, card.colour);
    });
  }

  private _refresh(): void {
    this._state = this._read();
    // The carousel tells the buttons about the card in the middle as it rebuilds.
    this._carousel.refresh(this._state);
  }

  override update(t: number, dt: number): void {
    if (!this.input.enabled && t >= this._armAt) {
      const down = this.input.manager.pointers.some((p) => p?.isDown);
      if (!down) this.input.enabled = true;
    }
    this._carousel.update(dt);
  }

  private _close(): void {
    if (this._closed) return;
    this._closed = true;
    this._data.onClose(this._equipped);
    this.scene.stop();
  }
}
