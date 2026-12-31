/**
 * What a return looks and feels like (package D6): the world held for a beat, a white ring where it was
 * hit, a kick of the picture; after a perfect one a longer hold, a moment of slow motion and a wide ring. A kick
 * when it bursts on his face, and no ring there: the one ring round him is the one that says he is open.
 * Two pooled pictures, no whole-screen flash, nothing drawn anew in the fight; `returnFeel.ts` says what
 * a slow page goes without.
 */

import type Phaser from 'phaser';

import { feelTier } from '../../../systems/feelTier';
import { screenPunch } from '../../../systems/screenPunch';
import type { Pt } from '../ammo/ammo.types';
import { ART } from '../carnivalArt';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalState } from '../carnivalState';
import { buzzReturn } from '../feel/buzz';
import { HITFEEL } from '../hitfeel/hitfeel.data';
import { frameNow } from '../hitfeel/hitState';
import { RETURN_FEEL, RETURN_RING as R } from './duel.data';
import { GOLD } from './return.data';
import { returnFeel, type ReturnFeel } from './returnFeel';

interface Ring {
  readonly img: Phaser.GameObjects.Image;
  at: number;
  px: number;
}

export class ReturnFx {
  private readonly _rings: Ring[];

  constructor(
    scene: Phaser.Scene,
    private readonly _state: Pick<CarnivalState, 'freezeMs' | 'slowMs' | 'slowScale'>,
    private readonly _fx: Pick<CarnivalFx, 'after'>,
  ) {
    this._rings = [0, 1].map(() => ({
      img: scene.add.image(0, 0, ART.ring).setDepth(R.depth).setVisible(false),
      at: 0,
      px: 0,
    }));
  }

  /** It is batted back at `at`, toward (dx, dy). `ownHit`: the throw hit him himself, whose own blow has kicked the picture. */
  returned(at: Pt, dx: number, dy: number, perfect: boolean, ownHit: boolean): void {
    const feel = this._feel(perfect);
    this._ring(at, feel.ringPx, perfect ? 0xffffff : GOLD.bright);
    if (!ownHit) screenPunch(perfect ? 'bullseye' : 'kill', dx, dy, at);
    buzzReturn(feel.buzzMs);
    this._hold(feel);
  }

  /** It bursts on his face (`at`). */
  struck(at: Pt, perfect: boolean): void {
    screenPunch(perfect ? 'bossHeart' : 'bossWeak', 0, -1, at);
  }

  private _feel(perfect: boolean): ReturnFeel {
    return returnFeel(perfect, feelTier(), frameNow() >= HITFEEL.slowFrameMs);
  }

  private _hold(f: ReturnFeel): void {
    const s = this._state;
    if (f.holdMs > 0) s.freezeMs = Math.max(s.freezeMs, f.holdMs);
    // Only while nobody else has the slow motion (the first-ever lesson, another hit's).
    if (f.slowMs <= 0 || s.slowMs > 0 || s.slowScale !== 0) return;
    const scale = RETURN_FEEL.perfectSlowScale;
    s.slowMs = f.slowMs;
    s.slowScale = scale;
    this._fx.after(f.holdMs + f.slowMs, () => {
      if (s.slowScale === scale) s.slowMs = s.slowScale = 0;
    });
  }

  private _ring(at: Pt, px: number, tint: number): void {
    const r = this._rings.reduce((a, b) => (b.at < a.at ? b : a));
    r.at = performance.now();
    r.px = px;
    r.img.setPosition(at.x, at.y).setTint(tint).setVisible(true);
    this._pose(r);
  }

  /** One frame, real time: the rings open through a hold. */
  update(): void {
    for (const r of this._rings) if (r.img.visible) this._pose(r);
  }

  private _pose(r: Ring): void {
    const k = (performance.now() - r.at) / R.ms;
    if (k >= 1) return void r.img.setVisible(false);
    const px = r.px * (0.25 + 0.75 * (1 - (1 - k) * (1 - k)));
    r.img.setDisplaySize(px, px).setAlpha(1 - k * k);
  }

  destroy(): void {
    for (const r of this._rings) r.img.destroy();
  }
}
