/**
 * The welcome back: on a returning player's launch, before the villain's warning, the map card of
 * the hop into the place they reached (the road behind in colour, Granny's bus parked there, its
 * villain waiting with the caged singer) and the road ahead beside it (the whole journey, the bus
 * rolling onto the place, the villains still to come as shadows). Then the card is flown into, the
 * road folds up toward the rail, and the warning begins. About 1.4 s, never waiting for a press; a
 * press or Space skips to the flight. The world stands still meanwhile. Once a session.
 */

import type Phaser from 'phaser';

import { saveManager } from '../../../systems/SaveManager';
import { welcomeShown } from '../../../systems/funnelRoad';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import { prizeOn } from '../verb/verbArms';
import { JourneyCard } from '../win/JourneyCard';
import { WIN_DEPTH } from '../win/win.data';
import { welcomeRects } from './aheadPlace';
import { AHEAD, RAIL, WELCOME } from './progress.data';
import type { ProgressHost } from './progressHost';
import { nextLauncherPicture } from './progressPictures';
import type { ProgressRail } from './ProgressRail';
import { RoadAhead } from './RoadAhead';
import { newWelcomeClock, skipWelcome, welcomeFrame } from './roadBeats';

/** The world is held still this long each frame while the welcome runs (renewed every frame). */
const HOLD_MS = 60;

let welcomed = false;

/** Whether this session has had its welcome back (or its chance of one). */
export function welcomeSeen(): boolean {
  return welcomed;
}

export function markWelcomed(): void {
  welcomed = true;
}

export class WelcomeBack {
  private readonly _c = newWelcomeClock();
  private readonly _dim: Phaser.GameObjects.Image;
  private readonly _card: JourneyCard | null;
  private readonly _cardY: number;
  private readonly _road: RoadAhead;
  private readonly _press: () => void;
  private _over = false;

  constructor(
    private readonly _h: ProgressHost,
    index: number,
    done: ReadonlySet<number>,
    private readonly _rail: ProgressRail | null,
  ) {
    const scene = _h.scene;
    const v = {
      left: view.left,
      top: view.top,
      width: view.width,
      height: view.height,
      portrait: view.portrait,
    };
    const rects = welcomeRects(v);
    this._dim = scene.add
      .image(view.centreX, view.centreY, ART.dim)
      .setDisplaySize(view.width + 8, view.height + 8)
      .setDepth(WIN_DEPTH.dim)
      .setAlpha(0);
    const card = new JourneyCard(scene, rects.card, index - 1, done);
    this._card = card.ready ? card : null;
    if (!card.ready) card.destroy();
    this._cardY = rects.card.y;
    const owned = saveManager.load().unlockedGuns;
    this._road = new RoadAhead(scene, {
      rect: rects.road,
      at: index - 1,
      done,
      arriving: 'current',
      launcher: prizeOn() ? nextLauncherPicture(owned) : null,
      portrait: view.portrait,
      depth: AHEAD.depth,
      foldTo: { x: view.centreX, y: view.top + RAIL.y[view.portrait ? 'portrait' : 'landscape'] },
    });
    this._press = () => {
      skipWelcome(this._c);
    };
    scene.input.on('pointerdown', this._press);
    scene.input.keyboard?.on('keydown-SPACE', this._press);
    _rail?.hold(true);
    welcomeShown();
  }

  /** For the dev checks. */
  get debug(): { t: number; skipped: boolean; card: boolean } {
    return { t: this._c.t, skipped: this._c.skipped, card: this._card !== null };
  }

  /** Per frame; true on the frame it is over (the warning may begin). */
  update(dtMs: number): boolean {
    if (this._over) return true;
    const s = this._h.state;
    // The world, and the warning's clock with it, waits (a hit-stop renewed every frame).
    s.freezeMs = Math.max(s.freezeMs, HOLD_MS);
    this._h.quietLure();
    this._c.t += dtMs;
    const f = welcomeFrame(this._c);
    this._dim.setAlpha(WELCOME.dimAlpha * f.dim);
    if (this._card) {
      const k = Math.min(1, Math.max(0, (f.dive - 0.25) / 0.6));
      this._card.fade = 1 - k * k * (3 - 2 * k);
      this._card.update(
        { cardIn: f.cardIn, villain: 1, bloom: 1, bus: 1, dive: f.dive, tMs: this._c.t },
        { x: view.centreX, y: view.centreY },
        this._cardY,
      );
    }
    this._road.update(
      { in: f.cardIn, tag: f.cardIn, bus: f.bus, reveal: 0, out: f.dive },
      this._c.t,
    );
    if (!f.done) return false;
    this._finish();
    return true;
  }

  private _finish(): void {
    if (this._over) return;
    this._over = true;
    this._h.state.freezeMs = 0;
    this._rail?.hold(false);
    this.destroy();
  }

  destroy(): void {
    const scene = this._h.scene;
    scene.input.off('pointerdown', this._press);
    scene.input.keyboard?.off('keydown-SPACE', this._press);
    this._dim.destroy();
    this._card?.destroy();
    this._road.destroy();
    if (!this._over) {
      this._over = true;
      this._rail?.hold(false);
    }
  }
}
