/**
 * The reveal, the claim and the way in, from the wheel's landing to the next world's first frame
 * (docs/WIN_AND_WHEEL_PLAN_2026-12-31.md section 7). The wheel calls it through `rewardSeam.reveal`; a
 * returning launch calls it with no win before it. It runs on the win's own wall clock, listens for its own
 * presses, and at the end leaves the next world's painting over the screen for the frame the scene changes on.
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../../../utils/colour';
import { view } from '../../../../utils/view';
import { loadedBackgroundKey, worldThumbKey } from '../../../../entities/world/worldBackgrounds';
import { saveManager } from '../../../../systems/SaveManager';
import { markOpenSeen } from '../../coldopen/openSeen';
import { MapFlyover } from '../../wheel/MapFlyover';
import { setWheelCovers } from '../../wheel/wheelCover';
import { doneIds } from '../../wheel/stage';
import { bakeWhite } from '../../wheel/upliftArt';
import { coversFlight, willCover } from '../../win/winCurtain';
import { winSound } from '../../win/winSound';
import { RewardClock } from '../rewardClock';
import { timesFor } from '../rewardRules';
import { currentWin, rewardSeam, type RevealContext } from '../rewardSeam';
import { ClaimFuse } from './ClaimFuse';
import { RevealBits } from './RevealBits';
import { RevealCard } from './RevealCard';
import { fillBox } from './revealArt';
import { revealLayout, type RevealLayout } from './revealLayout';
import { REVEAL, RevealRun, cardFrame, diveFrame, mapWindow, wayIn } from './revealRules';

/** The scene's own events by name (this file is read by tests without the engine). */
const E = { update: 'update', shutdown: 'shutdown' } as const;
/** How dark the next world's picture stands behind its card. */
const BACK_TINT = 0x5d5a86;
const CONFETTI_N = 34;

/** What the dev checks read: `window.__reveal`. */
export interface RevealDebug {
  readonly ms: number;
  readonly beat: string;
  readonly way: string;
}

export class Reveal {
  private readonly _clock: RewardClock;
  private readonly _t0: number;
  private readonly _t;
  private readonly _run: RevealRun;
  private readonly _l: RevealLayout;
  private readonly _root: Phaser.GameObjects.Container;
  private readonly _back: Phaser.GameObjects.Image;
  private readonly _card: RevealCard;
  private readonly _fuse: ClaimFuse;
  private readonly _bits: RevealBits;
  private readonly _land: Phaser.GameObjects.Image;
  private readonly _landScale: number;
  private readonly _fly: MapFlyover | null;
  private _hole: Phaser.GameObjects.Graphics | null = null;
  private _last: number;
  private _covered = false;
  /** The world changes at the end of it (never at a launch, nor after the demo wheel): only then is there a curtain to part again. */
  private readonly _changes: boolean;
  private _burst = false;
  private _over = false;
  private readonly _onUpdate = (): void => this._frame();
  private readonly _onPress = (): void => this._press();

  constructor(
    private readonly _c: RevealContext,
    private readonly _done: () => void,
  ) {
    const { scene, choice, mode } = _c;
    this._changes = !_c.launch && currentWin() !== null;
    this._clock = currentWin()?.clock ?? new RewardClock();
    this._t0 = this._last = this._clock.tick();
    this._t = timesFor(_c.first);
    this._run = new RevealRun(this._t);
    const l = (this._l = revealLayout(view));
    this._root = scene.add.container(0, 0).setDepth(_c.depth);
    this._back = this._cover(worldThumbKey(scene, choice.id)).setAlpha(_c.launch ? 1 : 0);
    if (worldThumbKey(scene, choice.id)) this._back.setTint(BACK_TINT);
    this._card = new RevealCard(scene, choice.id, choice.gold, l);
    this._fuse = new ClaimFuse(scene, l.w + l.fuseGap * 2, l.h + l.fuseGap * 2);
    this._card.root.addAt(this._fuse.root, 1);
    this._root.add([this._back, this._card.root]);
    this._bits = new RevealBits(scene, this._root, Math.min(mode.particles, 60));
    this._fly =
      mode.flight === 'map'
        ? MapFlyover.tryMake(
            scene,
            view,
            _c.fromId,
            choice.id,
            doneIds(saveManager.load()).add(_c.fromId),
            true,
          )
        : null;
    if (this._fly) this._root.add(this._fly.root);
    this._land = this._cover(
      loadedBackgroundKey(scene, choice.id) ?? worldThumbKey(scene, choice.id),
    ).setAlpha(0);
    this._landScale = this._land.scaleX;
    this._root.add(this._land);
    setWheelCovers(true);
    if (_c.launch) {
      // With no wheel before it nobody else sounds the landing.
      rewardSeam.sound?.land(choice.id, choice.gold);
      rewardSeam.buzz?.land();
    }
    scene.events.on(E.update, this._onUpdate);
    scene.events.once(E.shutdown, () => this.destroy());
    scene.input.on('pointerdown', this._onPress);
    scene.input.keyboard?.on('keydown-SPACE', this._onPress);
    scene.input.keyboard?.on('keydown-ENTER', this._onPress);
    this._frame();
  }

  get debug(): RevealDebug {
    const ms = this._clock.ms - this._t0;
    return { ms, beat: this._run.beat(ms), way: this._run.way };
  }

  /** A picture over the whole screen (the sky's colour when there is none). */
  private _cover(key: string | undefined): Phaser.GameObjects.Image {
    const w = view.width + 8;
    const h = view.height + 8;
    const img = this._c.scene.add.image(
      view.centreX,
      view.centreY,
      key ?? bakeWhite(this._c.scene),
    );
    return key ? fillBox(img, w, h) : img.setDisplaySize(w, h).setTint(COLOUR.waterBlue);
  }

  private _press(): void {
    const ms = this._clock.tick() - this._t0;
    const act = this._run.press(ms);
    if (act === 'claim') this._claim(ms);
    else if (act === 'hurryFlight') this._run.hurry(ms);
  }

  private _claim(ms: number): void {
    const { choice, mode } = this._c;
    const behind = this._changes && willCover(choice.id);
    this._run.claim(ms, wayIn(mode.flight, this._fly?.ready ?? false), behind);
    rewardSeam.sound?.claim();
    rewardSeam.buzz?.claim();
    if (!rewardSeam.sound) winSound.stamp();
    winSound.whoosh(this._run.flightMs);
    // The world has introduced itself here: its villain's warning plays its short script over live play.
    markOpenSeen(choice.id);
  }

  private _frame(): void {
    if (this._over) return;
    const now = this._clock.tick();
    const dt = now - this._last;
    this._last = now;
    const ms = now - this._t0;
    if (this._run.due(ms)) this._claim(ms);
    setWheelCovers(true);
    this._still(ms, dt);
    if (this._run.claimed) this._flight(ms, dt);
    this._bits.update(dt / 1000);
    if (this._run.beat(ms) === 'done') this._end();
  }

  /** The card: swelling from the wheel, then standing while its fuse burns. */
  private _still(ms: number, dt: number): void {
    const { card, mode, choice, launch } = this._c;
    const l = this._l;
    const f = cardFrame(ms, this._t.popMs, mode.reduced);
    if (!launch) this._back.setAlpha(f.back);
    this._card.update(ms, this._t.popMs, mode.reduced);
    if (this._run.claimed) return;
    const from = card ?? { x: l.cx, y: l.cy, w: l.w * 0.3 };
    const s0 = from.w / l.w;
    const on = (a: number, b: number): number => a + (b - a) * f.swell;
    this._card.root.setPosition(on(from.x, l.cx), on(from.y, l.cy)).setScale(on(s0, 1));
    const lit = ms >= this._t.popMs;
    if (lit) this._fly?.warm(ms);
    this._fuse.root.setVisible(lit);
    if (lit) this._fuse.update(this._run.fuseLeft(ms), ms, mode.reduced);
    if (lit && !this._burst && mode.confetti) {
      this._burst = true;
      this._bits.burst(l.cx, l.cy + l.h * 0.4, l.w / 2, CONFETTI_N);
    }
    const rainFor = REVEAL.rainMs + REVEAL.goldRainExtraMs;
    if (choice.gold && mode.confetti && lit && ms < this._t.popMs + rainFor)
      this._bits.rain(dt / 1000, view.left, view.right, view.top);
  }

  private _flight(ms: number, dt: number): void {
    const k = this._run.flightK(ms);
    const way = this._run.way;
    this._fuse.root.setVisible(false);
    if (way === 'map' && this._fly) this._overMap(this._fly, k, dt, ms);
    else if (way === 'fade') this._land.setAlpha(k * k * (3 - 2 * k));
    else this._dive(k);
    const left = this._run.endAt - ms;
    // The curtain draws shut over the end of it (a launch has none: its world is already built below).
    if (this._changes && !this._covered && left <= REVEAL.curtainMs)
      this._covered = coversFlight(this._c.choice.id, Math.max(60, left)) || true;
  }

  /** The card tips back, its picture becomes a window on the map, the window opens and the jet flies in. */
  private _overMap(fly: MapFlyover, k: number, dt: number, ms: number): void {
    const l = this._l;
    const w = mapWindow(k, this._run.flightMs);
    this._card.fadeExtras(1 - w.tip);
    this._card.root.setPosition(l.cx, l.cy).setScale(1 - 0.05 * w.tip, 1 - 0.14 * w.tip);
    fly.show(true);
    fly.root.setAlpha(w.tip);
    fly.update(w.fly, dt, ms);
    if (w.open < 1) this._window(fly, w.open);
    else if (this._hole) {
      fly.root.clearMask();
      this._hole.destroy();
      this._hole = null;
      this._card.root.setVisible(false);
      this._back.setVisible(false);
    }
    // The world's own painting comes up out of the place the jet dives at.
    const at = fly.landing;
    const go = w.land;
    this._land
      .setAlpha(Math.min(1, go * 1.4))
      .setScale(this._landScale * (0.12 + 0.88 * go))
      .setPosition(at.x + (view.centreX - at.x) * go, at.y + (view.centreY - at.y) * go);
  }

  private _window(fly: MapFlyover, open: number): void {
    const l = this._l;
    if (!this._hole) {
      this._hole = this._c.scene.make.graphics({ x: 0, y: 0 }, false);
      fly.root.setMask(this._hole.createGeometryMask());
    }
    const on = (a: number, b: number): number => a + (b - a) * open;
    const x0 = on(l.cx - this._card.picW / 2, view.left - 4);
    const x1 = on(l.cx + this._card.picW / 2, view.right + 4);
    const y0 = on(l.cy - this._card.picH / 2, view.top - 4);
    const y1 = on(l.cy + this._card.picH / 2, view.bottom + 4);
    this._hole
      .clear()
      .fillStyle(0xffffff, 1)
      .fillRect(x0, y0, x1 - x0, y1 - y0);
  }

  /** No map: straight into the painting on the card. */
  private _dive(k: number): void {
    const l = this._l;
    const d = diveFrame(k);
    const full = Math.max(view.width / this._card.picW, view.height / this._card.picH) * 1.04;
    this._card.fadeExtras(Math.max(0, 1 - k * 4));
    this._card.root
      .setPosition(l.cx + (view.centreX - l.cx) * d.grow, l.cy + (view.centreY - l.cy) * d.grow)
      .setScale(1 + (full - 1) * d.grow);
    this._land.setAlpha(d.land);
  }

  /** The last picture stays up for the frame the scene changes on; the scene's own shutdown takes it away. */
  private _end(): void {
    this._over = true;
    this._quiet();
    this._land.setAlpha(1).setPosition(view.centreX, view.centreY).setScale(this._landScale);
    this._bits.clear();
    this._done();
  }

  private _quiet(): void {
    const { scene } = this._c;
    scene.events.off(E.update, this._onUpdate);
    scene.input?.off('pointerdown', this._onPress);
    scene.input?.keyboard?.off('keydown-SPACE', this._onPress);
    scene.input?.keyboard?.off('keydown-ENTER', this._onPress);
  }

  destroy(): void {
    if (!this._over) this._quiet();
    this._over = true;
    setWheelCovers(false);
    this._hole?.destroy();
    this._fly?.destroy();
    this._root.destroy();
  }
}
