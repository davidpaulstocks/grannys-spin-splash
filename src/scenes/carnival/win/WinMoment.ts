/**
 * The end of a place (factor `win`; docs/CARNIVAL_WIN_MOMENT.md), in place of the FREE! screen: one
 * idea a beat, never two progress pictures at once. The singer is freed (a star burst, a hop, one coin
 * to the counter) and drops into the band's pip (N/25); the painted map card shows the bus driving on
 * to the next place, where the next villain waits with the next singer caged, while the pip pulses
 * once; the card is flown into and the next world is there. About 3.2 s, by itself; a press skips to
 * the flight. Granny's launcher and the HUD stay on screen throughout. The beats are `win.data.ts`.
 */

import type Phaser from 'phaser';

import { GAME_HEIGHT, GAME_WIDTH } from '../../../config';
import { loadedBackgroundKey } from '../../../entities/world/worldBackgrounds';
import { momentMs } from '../../../slowfight/quickStart';
import { saveManager } from '../../../systems/SaveManager';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import { coldOpenOn } from '../coldopen/coldOpenArm';
import { bakeFreedArt } from '../freed/freedArt';
import { fetchNextCode } from '../prefetchNext';
import { stepAsideForWin } from '../progress/attachProgress';
import { openBand } from '../band/openBand';
import { clearLosses, freedCount, freedIndices, lossesIn, starsOf, withFreed } from './album';
import { cardSeam, type CardDecor } from './cardSeam';
import { CollectionPip } from './CollectionPip';
import { JourneyCard } from './JourneyCard';
import { buildWheelCard, wheelPress, wheelWon } from '../wheel/wheelWin';
import type { WheelCardLike as WheelCard } from '../wheel/wheelMake';
import { hopWindow, journeyIndex } from './journeyRules';
import { WIN_DEPTH, WIN_LOOK, WIN_PIP_OPENS_BAND } from './win.data';
import { bakeWinArt } from './winArt';
import { WinFx } from './WinFx';
import { WinHero } from './WinHero';
import { WinRain } from './WinRain';
import { winHost, type WinHost } from './winHost';
import { winLayout } from './winLayout';
import {
  countBefore,
  diveFade,
  flightMs,
  newWinClock,
  placeMark,
  skipWin,
  starsFor,
  winFrame,
  type WinClock,
  type WinFrame,
} from './winRules';
import { winSound } from './winSound';
import { coversFlight } from './winCurtain';

interface Parts {
  dim: Phaser.GameObjects.Image;
  world: Phaser.GameObjects.Image;
  tint: Phaser.GameObjects.Image;
  fx: WinFx;
  rain: WinRain;
  hero: WinHero;
  pip: CollectionPip;
  card: JourneyCard | WheelCard | null;
  /** What late code adds to the card (`cardSeam`). */
  decor: CardDecor | null;
  hasNext: boolean;
  cardY: number;
}

export class WinMoment {
  active = false;
  private readonly _h: WinHost;
  private _p: Parts | null = null;
  private _c: WinClock = newWinClock();
  private _f: WinFrame | null = null;
  private _ticked = false;
  private _diving = false;
  /** The curtain draws shut over the flight: the next world's painting is not shown under it. */
  private _covered = false;
  private _next: string | null = null;
  private readonly _press = (p?: Phaser.Input.Pointer): void => {
    // A press on the band's pip opens the Band; on a falling coin splashes it; any other skips.
    if (WIN_PIP_OPENS_BAND && p && this.active && this._p?.pip.hit(p.worldX, p.worldY)) {
      if (openBand(this._scene, { x: p.worldX, y: p.worldY })) return;
    }
    if (this.active && !(p && this._p?.rain.press(p.worldX, p.worldY)))
      if (!wheelPress(this._c)) skipWin(this._c);
  };

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _placeId: string,
  ) {
    this._h = winHost(_scene);
    _scene.input.on('pointerdown', this._press);
    _scene.input.keyboard?.on('keydown-SPACE', this._press);
  }

  /** The clock and what has happened so far, for the dev checks. */
  get debug(): {
    t: number;
    beat: string;
    on: string[];
    skipped: boolean;
    ticked: boolean;
    diving: boolean;
    card: boolean;
  } {
    return {
      t: this._c.t,
      beat: this._f?.beat ?? '',
      on: [...(this._f?.on ?? [])],
      skipped: this._c.skippedAt !== null,
      ticked: this._ticked,
      diving: this._diving,
      card: this._p?.card?.ready ?? false,
    };
  }

  /** Starts the moment; `next` is the next place's id (null at the journey's end). The round's coins are already on the counter. */
  show(_gold: number, next: string | null): void {
    this._clear();
    // Here since early in this world; a fetch that failed then has the length of the moment to be tried again.
    if (next) fetchNextCode(next);
    const scene = this._scene;
    bakeWinArt(scene);
    bakeFreedArt(scene);
    const i = Math.max(0, journeyIndex(this._placeId));
    // The album: the singer is the player's for good, with the stars it was won with.
    const before = saveManager.load();
    const had = freedIndices(before);
    const after = withFreed(before, this._placeId, starsFor(lossesIn(this._placeId)));
    if (after !== before) saveManager.save(after);
    wheelWon(this._placeId, lossesIn(this._placeId) === 0);
    clearLosses(this._placeId);
    const count = freedCount(after);
    // The rail steps aside (one progress picture at a time); the cage's hand, if still up, goes too.
    stepAsideForWin(scene, i);
    this._h.quietHand();
    const l = winLayout(view, this._h.rigTop());
    const full = (key: string, depth: number): Phaser.GameObjects.Image =>
      scene.add
        .image(view.centreX, view.centreY, key)
        .setDisplaySize(view.width + 8, view.height + 8)
        .setDepth(depth)
        .setAlpha(0);
    const dim = full(ART.dim, WIN_DEPTH.dim);
    const tint = full(ART.white, WIN_DEPTH.tint).setTint(WIN_LOOK.openTint);
    const bg = next ? loadedBackgroundKey(scene, next) : undefined;
    // The next world, as its own first frame will draw it (covering the screen); paper if its painting is late.
    const world = bg
      ? scene.add
          .image(GAME_WIDTH / 2, GAME_HEIGHT / 2, bg)
          .setDepth(WIN_DEPTH.world)
          .setAlpha(0)
      : full(ART.white, WIN_DEPTH.world).setTint(COLOUR.cloud);
    if (bg) world.setScale(Math.max(view.width / world.width, view.height / world.height));
    const singer = this._h.stageSinger();
    const from = singer?.visible
      ? { x: singer.x, y: singer.y }
      : { x: view.centreX, y: view.top + 260 };
    singer?.setVisible(false);
    const pip = new CollectionPip(
      scene,
      l.pip,
      this._placeId,
      countBefore(count, had.has(i)),
      count,
    );
    const hud = this._h.hud();
    const hero = new WinHero(
      scene,
      this._placeId,
      l,
      from,
      pip.facePoint,
      () => hud.counterPoint,
      () => hud.bump(),
    );
    const wheel = buildWheelCard(scene, l.card, WIN_DEPTH.card, this._placeId, next, () =>
      this._h.audio.accent('cheer'),
    );
    const card =
      wheel ??
      (next && hopWindow(i)
        ? new JourneyCard(scene, l.card, i, had, WIN_DEPTH.card, placeMark(i + 1))
        : null);
    const fx = new WinFx(scene);
    this._p = {
      dim,
      world,
      tint,
      fx: fx,
      rain: new WinRain(scene, (x, y) => {
        fx.confetti(x, y, 6, 0.5);
        fx.ring(x, y, 0.8);
        winSound.stamp();
      }),
      hero,
      pip,
      card,
      decor:
        card instanceof JourneyCard && card.ready
          ? (cardSeam.build?.(scene, card, {
              placeId: this._placeId,
              index: i,
              stars: starsOf(after, this._placeId),
              freed: freedIndices(after),
            }) ?? null)
          : null,
      hasNext: !!next,
      cardY: l.card.y,
    };
    this._c = newWinClock(!next, !!wheel);
    this._f = null;
    this._ticked = this._diving = this._covered = false;
    this._next = next;
    this.active = true;
    this._p.fx.ring(l.burst.x, l.burst.y, 3);
    this._p.fx.confetti(l.burst.x, l.burst.y - l.hero.h * 0.2, 26);
    this._h.audio.accent('cheer');
    this._h.fx().kick(true);
  }

  /** Returns true on the frame the moment is over (the next world should begin). */
  update(dtMs: number): boolean {
    const p = this._p;
    if (!this.active || !p) return false;
    this._c.t += momentMs(this._scene, dtMs);
    this._h.quietLure();
    const t = this._c.t;
    const f = winFrame(this._c);
    this._f = f;
    const closing = p.hasNext ? 0 : f.close;
    p.dim.setAlpha(WIN_LOOK.dimAlpha * Math.min(1, t / 220) * (1 - closing));
    p.hero.update(f, t);
    if (f.ticked && !this._ticked) this._tick(p);
    p.pip.update(f);
    // The one progress picture: on screen only while its beats are (`f.on`).
    if (p.card) {
      if (f.on.has('card')) {
        const to = { x: view.centreX, y: view.centreY - view.height * 0.1 };
        p.card.update({ ...f, tMs: t }, to, p.cardY);
        p.decor?.update(f, t);
      } else p.card.hide();
    }
    if (f.dive > 0 && !this._diving) {
      this._diving = true;
      if (p.hasNext) winSound.whoosh(flightMs(this._c));
      this._covered = coversFlight(this._next, flightMs(this._c));
    }
    // The next world shows through the card as it is flown into, under the sky its opening wears.
    const there = p.hasNext && !this._covered ? diveFade(f.dive) : 0;
    p.world.setAlpha(there);
    p.tint.setAlpha(coldOpenOn() ? WIN_LOOK.openAlpha * there : 0);
    p.fx.update(dtMs / 1000);
    p.rain.update(dtMs / 1000, this._c.skippedAt === null ? t : Infinity);
    return f.done;
  }

  /** The singer has landed in the pip: the count ticks, the pip rings, the band answers. */
  private _tick(p: Parts): void {
    this._ticked = true;
    p.pip.tick();
    if (this._c.skippedAt !== null) return;
    const at = p.pip.facePoint;
    p.fx.ring(at.x, at.y, 1.6);
    p.fx.confetti(at.x, at.y, 12, 0.6);
    winSound.stamp();
    this._h.audio.rollCall();
  }

  /**
   * The moment is over. With a next world the scene restarts on the next frame: the last picture (that
   * world, under its opening sky) is left standing for the frame in between, and goes with the scene.
   * At the journey's end the next round begins here, so everything is taken away now.
   */
  hide(): void {
    this.active = false;
    if (!this._p?.hasNext) this._clear();
  }

  private _clear(): void {
    const p = this._p;
    if (!p) return;
    this._p = null;
    for (const o of [p.dim, p.world, p.tint]) o.destroy();
    p.fx.destroy();
    p.rain.destroy();
    p.hero.destroy();
    p.pip.destroy();
    p.decor?.destroy();
    p.card?.destroy();
  }

  destroy(): void {
    this._scene.input.off('pointerdown', this._press);
    this._scene.input.keyboard?.off('keydown-SPACE', this._press);
    this.active = false;
    this._clear();
  }
}
