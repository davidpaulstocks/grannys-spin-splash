/**
 * The end of a place (factor `win`; docs/CARNIVAL_WIN_MOMENT.md), in place of the FREE! screen: the
 * singer is won (stars, a flashbulb, a sticker), joins the band row and the counter ticks; a card of
 * the painted map shows the place coloured in and the bus driving on to the next, where the next
 * villain hangs with the next singer caged; the card is flown into and the next world is there.
 * About 3.3 s, by itself; a press skips to the flight. Granny's launcher and the HUD stay on screen
 * the whole time, so the world changes behind them. The beats are `winRules.winFrame`.
 */

import type Phaser from 'phaser';

import { GAME_HEIGHT, GAME_WIDTH } from '../../../config';
import { loadedBackgroundKey } from '../../../entities/world/worldBackgrounds';
import { saveManager } from '../../../systems/SaveManager';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import { coldOpenOn } from '../coldopen/coldOpenArm';
import { bakeFreedArt } from '../freed/freedArt';
import { roadAtWin, type RoadAtWin } from '../progress/attachProgress';
import { prizeOn } from '../verb/verbArms';
import { clearLosses, freedCount, freedIndices, lossesIn, withFreed } from './album';
import { BandRow } from './BandRow';
import { JourneyCard } from './JourneyCard';
import { hopWindow, journeyIndex } from './journeyRules';
import { BAND, STAMP_AT_MS, WIN_DEPTH, WIN_LOOK } from './win.data';
import { bakeWinArt } from './winArt';
import { WinFx } from './WinFx';
import { WinHero } from './WinHero';
import { winHost, type WinHost } from './winHost';
import { winLayout } from './winLayout';
import {
  countBefore,
  diveFade,
  newWinClock,
  rowPlan,
  skipWin,
  starsFor,
  winFrame,
  type WinClock,
} from './winRules';
import { winSound } from './winSound';

/** With no next place (the journey's end) the moment closes this long after the stamp, over this long. */
const LAST_PLACE = { holdMs: 900, outMs: 320 } as const;
const CARD_REST_MS = 420;

interface Parts {
  dim: Phaser.GameObjects.Image;
  flash: Phaser.GameObjects.Image;
  world: Phaser.GameObjects.Image;
  tint: Phaser.GameObjects.Image;
  fx: WinFx;
  row: BandRow;
  hero: WinHero;
  card: JourneyCard | null;
  count: number;
  hasNext: boolean;
  cardY: number;
  cardRestY: number;
}

export class WinMoment {
  active = false;
  private readonly _h: WinHost;
  private _p: Parts | null = null;
  private _c: WinClock = newWinClock();
  private _snapped = false;
  private _stamped = false;
  private _diving = false;
  /** The road ahead (the journey, the next places, the launcher waiting there), when it can be shown. */
  private _road: RoadAtWin | null = null;
  private readonly _press = (): void => {
    if (this.active) skipWin(this._c);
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
  get debug(): { t: number; skipped: boolean; stamped: boolean; diving: boolean; card: boolean } {
    return {
      t: this._c.t,
      skipped: this._c.skipped,
      stamped: this._stamped,
      diving: this._diving,
      card: this._p?.card?.ready ?? false,
    };
  }

  /** Starts the moment for a round that won `gold`; `next` is the next place's id (null at the journey's end). */
  show(gold: number, next: string | null): void {
    this._clear();
    const scene = this._scene;
    bakeWinArt(scene);
    bakeFreedArt(scene);
    const i = Math.max(0, journeyIndex(this._placeId));
    // The album: the singer is the player's for good, with the stars it was won with.
    const before = saveManager.load();
    const had = freedIndices(before);
    const stars = starsFor(lossesIn(this._placeId));
    const after = withFreed(before, this._placeId, stars);
    if (after !== before) saveManager.save(after);
    clearLosses(this._placeId);
    const count = freedCount(after);
    const l = winLayout(view, this._h.rigTop(), prizeOn());
    const size = l.portrait ? BAND.portraitSlots : BAND.lead + 1 + BAND.sideSlots;
    const plan = rowPlan(i, had, size, l.portrait ? size : BAND.sideSlots);
    const full = (key: string, depth: number): Phaser.GameObjects.Image =>
      scene.add
        .image(view.centreX, view.centreY, key)
        .setDisplaySize(view.width + 8, view.height + 8)
        .setDepth(depth)
        .setAlpha(0);
    const dim = full(ART.dim, WIN_DEPTH.dim);
    const flash = full(ART.white, WIN_DEPTH.flash);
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
    const row = new BandRow(scene, l, plan, countBefore(count, had.has(i)));
    row.show();
    const singer = this._h.stageSinger();
    const from = singer?.visible
      ? { x: singer.x, y: singer.y }
      : { x: view.centreX, y: view.top + 260 };
    singer?.setVisible(false);
    const hero = new WinHero(scene, this._placeId, l, from, row.newSpot, stars, gold);
    hero.setVisible(true);
    const card = next && hopWindow(i) ? new JourneyCard(scene, l.card, i, had) : null;
    this._p = {
      dim,
      flash,
      world,
      tint,
      fx: new WinFx(scene),
      row,
      hero,
      card,
      count,
      hasNext: !!next,
      cardY: l.card.y,
      cardRestY: l.cardRestY,
    };
    this._c = newWinClock();
    if (!next) {
      this._c.diveAtMs = STAMP_AT_MS + LAST_PLACE.holdMs;
      this._c.diveMs = LAST_PLACE.outMs;
    }
    this._road = roadAtWin(scene, l, i, next, prizeOn());
    this._c.diveAtMs += this._road?.holdMs ?? 0;
    this._snapped = this._stamped = this._diving = false;
    this.active = true;
    this._p.fx.confetti(l.hero.x, l.hero.y - l.hero.h * 0.6, 26);
    this._h.audio.accent('cheer');
    this._h.fx().kick(true);
  }

  /** Returns true on the frame the moment is over (the next world should begin). */
  update(dtMs: number): boolean {
    const p = this._p;
    if (!this.active || !p) return false;
    this._c.t += dtMs;
    this._h.quietLure();
    const t = this._c.t;
    const f = winFrame(this._c);
    const closing = p.hasNext ? 0 : f.dive;
    p.dim.setAlpha(WIN_LOOK.dimAlpha * Math.min(1, t / 220) * (1 - closing));
    if (f.sticker && !this._snapped) {
      this._snapped = true;
      if (!this._c.skipped) winSound.shutter();
    }
    p.flash.setAlpha(0.85 * f.flash);
    if (f.stamped && !this._stamped) {
      this._stamped = true;
      p.row.land(p.count);
      const s = p.row.newSpot;
      p.fx.ring(s.x, s.y - s.h / 2, 2.2);
      p.fx.confetti(s.x, s.y - s.h / 2, 16, 0.7);
      winSound.stamp();
      this._h.audio.accent('full', 5);
      this._h.fx().kick(false);
    }
    p.hero.update(f, t);
    p.row.update(t, f.sinceStampMs, p.hasNext ? f.rowOut : closing);
    // Once the singer has joined the band the card comes forward to the middle of the open stage.
    const rest = Math.min(1, f.sinceStampMs / CARD_REST_MS);
    const cardY = p.cardY + (p.cardRestY - p.cardY) * rest * rest * (3 - 2 * rest);
    const to = { x: view.centreX, y: view.centreY - view.height * 0.1 };
    p.card?.update({ ...f, tMs: t }, to, cardY);
    this._road?.update(t, this._c.diveAtMs, this._c.skipped);
    if (f.dive > 0 && !this._diving) {
      this._diving = true;
      if (p.hasNext) winSound.whoosh(this._c.diveMs);
    }
    // The next world shows through the card as it is flown into, under the sky its opening wears.
    const there = p.hasNext ? diveFade(f.dive) : 0;
    p.world.setAlpha(there);
    p.tint.setAlpha(coldOpenOn() ? WIN_LOOK.openAlpha * there : 0);
    p.fx.update(dtMs / 1000);
    return f.done;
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
    for (const o of [p.dim, p.flash, p.world, p.tint]) o.destroy();
    p.fx.destroy();
    p.row.destroy();
    p.hero.destroy();
    p.card?.destroy();
    this._road?.destroy();
    this._road = null;
  }

  destroy(): void {
    this._scene.input.off('pointerdown', this._press);
    this._scene.input.keyboard?.off('keydown-SPACE', this._press);
    this.active = false;
    this._clear();
  }
}
