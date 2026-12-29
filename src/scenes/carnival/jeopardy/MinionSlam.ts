/**
 * The thing a villain throws at Granny, from the play line down: it LOOMS (a stand-in picture takes
 * over from the missile's own, grows toward the camera and comes in front of the blaster, while a
 * shadow spreads over her hands), then it SLAMS (a last lunge onto the hands, flattened there for the
 * length of the hit-stop, then it bursts). The missile pool is only read, never changed: its picture
 * is hidden while the stand-in shows, and where it lands is still the pool's to say.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { BOMB_ART } from '../bossBombArt';
import { LOOM, SLAM } from './damageFeel.data';
import { loomProgress, loomScale, shadowLook, slamPose } from './damageFeelRules';
import { FEEL_ART, SHADOW_HALF_W } from './feelArt';

interface Pt {
  x: number;
  y: number;
}

/** The part of a picture this reads (the pool's own image, whatever it is drawn with). */
interface SpriteLike {
  scaleX: number;
  scaleY: number;
  rotation: number;
  setVisible(v: boolean): unknown;
  texture?: { key: string };
  frame?: { name: string | number };
}

/** The part of a flying missile this reads. Every field but the place is optional, so a pool that changes shape only loses the looks. */
export interface ThreatLike {
  on: boolean;
  x: number;
  y: number;
  aimed?: boolean;
  img?: SpriteLike;
  spark?: SpriteLike;
}

type State = 'idle' | 'loom' | 'slam' | 'bounce';

interface Proxy {
  img: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  state: State;
  of: ThreatLike | null;
  ms: number;
  x0: number;
  y0: number;
  sx: number;
  sy: number;
  holdMs: number;
  struck: boolean;
  hit: (() => void) | null;
  side: number;
}

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

export class MinionSlam {
  private readonly _proxies: Proxy[];
  /** A picture that stands in for what is thrown, `px` across (the boss's fist), or null: the missile's own. */
  skin: { key: string; px: number } | null = null;

  constructor(private readonly _scene: Phaser.Scene) {
    this._proxies = Array.from({ length: LOOM.cap }, () => ({
      img: _scene.add.image(0, 0, FEEL_ART.splat).setDepth(LOOM.depth).setVisible(false),
      shadow: _scene.add.image(0, 0, FEEL_ART.shadow).setDepth(LOOM.shadowDepth).setVisible(false),
      state: 'idle' as State,
      of: null,
      ms: 0,
      x0: 0,
      y0: 0,
      sx: 1,
      sy: 1,
      holdMs: 0,
      struck: false,
      hit: null,
      side: 1,
    }));
  }

  /** True while something is lunging at the hands. */
  get slamming(): boolean {
    return this._proxies.some((p) => p.state === 'slam');
  }

  /** How many are looming or slamming now (the debug read-out). */
  get live(): number {
    return this._proxies.filter((p) => p.state !== 'idle').length;
  }

  /** What is looming or slamming now, where it is and how wide it is drawn (the boss's fist and its sleeve follow these). */
  spots(): { key: object; x: number; y: number; w: number }[] {
    return this._proxies
      .filter((p) => (p.state === 'loom' || p.state === 'slam') && p.img.visible)
      .map((p) => ({ key: p, x: p.img.x, y: p.img.y, w: p.img.displayWidth }));
  }

  private _free(): Proxy | null {
    return this._proxies.find((p) => p.state === 'idle') ?? null;
  }

  private _release(p: Proxy): void {
    p.state = 'idle';
    p.of = null;
    p.hit = null;
    p.img.setVisible(false).setAlpha(1);
    p.shadow.setVisible(false);
  }

  /** The stand-in wears the missile's own picture, or the bomb when it has none to read. */
  private _dress(p: Proxy, m: ThreatLike | null): void {
    const key = m?.img?.texture?.key;
    if (this.skin && this._scene.textures.exists(this.skin.key)) {
      p.img.setTexture(this.skin.key);
      p.sx = p.sy = this.skin.px / Math.max(1, p.img.frame.realWidth);
      return;
    }
    if (key && this._scene.textures.exists(key)) {
      p.img.setTexture(key, m?.img?.frame?.name);
      p.sx = m?.img?.scaleX ?? BAKED_SCALE;
      p.sy = m?.img?.scaleY ?? BAKED_SCALE;
      return;
    }
    const bomb = this._scene.textures.exists(BOMB_ART.bomb) ? BOMB_ART.bomb : FEEL_ART.splat;
    p.img.setTexture(bomb);
    p.sx = p.sy = LOOM.fallbackPx / Math.max(1, p.img.frame.realWidth);
  }

  /**
   * Once a frame, after the pool has flown its missiles: every aimed one below the play line `lineY`
   * is shown by a stand-in that grows as it nears the floor `landY`, with a shadow over the `hands`.
   */
  track(list: readonly ThreatLike[], lineY: number, landY: number, hands: Pt): void {
    for (const p of this._proxies) {
      if (p.state !== 'loom') continue;
      const m = p.of;
      if (m && m.on && list.includes(m) && m.y > lineY) continue;
      // Gone without landing (shot down, cleared) or back above the line: its own picture shows again.
      if (m?.on) {
        m.img?.setVisible(true);
        m.spark?.setVisible(true);
      }
      this._release(p);
    }
    for (const m of list) {
      if (!m.on || m.aimed === false || m.y <= lineY) continue;
      let p = this._proxies.find((q) => q.of === m && q.state === 'loom') ?? null;
      if (!p) {
        p = this._free();
        if (!p) continue;
        p.state = 'loom';
        p.of = m;
        this._dress(p, m);
      }
      const k = loomProgress(m.y, lineY, landY);
      const grow = loomScale(k);
      if (!this.skin) {
        p.sx = m.img?.scaleX ?? p.sx;
        p.sy = m.img?.scaleY ?? p.sy;
      }
      m.img?.setVisible(false);
      m.spark?.setVisible(false);
      p.img
        .setVisible(true)
        .setAlpha(1)
        .setPosition(m.x, m.y)
        .setRotation(this.skin ? 0 : (m.img?.rotation ?? 0))
        .setScale(p.sx * grow, p.sy * grow);
      this._shade(p, lerp(m.x, hands.x, k), hands.y, k);
    }
  }

  private _shade(p: Proxy, x: number, y: number, k: number): void {
    const look = shadowLook(k);
    p.shadow
      .setVisible(true)
      .setPosition(x, y)
      .setAlpha(look.alpha)
      .setScale((BAKED_SCALE * look.scale * LOOM.shadowPx) / (SHADOW_HALF_W * 2));
  }

  /**
   * A missile reached the floor at (x, y). With `mercy` it is flung off harmlessly; otherwise it
   * lunges onto the `hands` and `hit` is called at the moment of impact. `list` is the pool, to find
   * the one that landed (its stand-in carries straight on); `holdMs` is how long it stays flattened.
   */
  land(
    x: number,
    y: number,
    list: readonly ThreatLike[],
    o: { mercy: boolean; holdMs: number; hit: () => void },
  ): void {
    const landed = (m: ThreatLike | null): boolean => !!m && !m.on && Math.abs(m.x - x) < 1;
    let p = this._proxies.find((q) => q.state === 'loom' && landed(q.of)) ?? null;
    if (!p) {
      p = this._free();
      if (!p) return o.mercy ? undefined : o.hit();
      this._dress(p, list.find((m) => landed(m)) ?? null);
      p.img.setPosition(x, y).setRotation(0);
      p.sx *= LOOM.max;
      p.sy *= LOOM.max;
    } else {
      p.sx = p.img.scaleX;
      p.sy = p.img.scaleY;
    }
    p.state = o.mercy ? 'bounce' : 'slam';
    p.of = null;
    p.ms = 0;
    p.x0 = p.img.x;
    p.y0 = p.img.y;
    p.holdMs = o.holdMs;
    p.struck = false;
    p.hit = o.mercy ? null : o.hit;
    p.side = Math.random() < 0.5 ? -1 : 1;
    p.img.setVisible(true).setAlpha(1).setDepth(LOOM.depth);
    if (o.mercy) p.shadow.setVisible(false);
  }

  /** The hit turned out bigger (or smaller): the slam in flight stays flattened this long instead. */
  holdFor(ms: number): void {
    for (const p of this._proxies) if (p.state === 'slam') p.holdMs = ms;
  }

  /** One frame of real time, ms; `hands` is where the slam ends. */
  update(dtMs: number, hands: Pt): void {
    for (const p of this._proxies) {
      if (p.state === 'slam') this._slam(p, dtMs, hands);
      else if (p.state === 'bounce') this._bounce(p, dtMs);
    }
  }

  private _slam(p: Proxy, dtMs: number, hands: Pt): void {
    p.ms += dtMs;
    const pose = slamPose(p.ms, p.holdMs);
    if (pose.phase !== 'in' && !p.struck) {
      p.struck = true;
      p.shadow.setVisible(false);
      const hit = p.hit;
      p.hit = null;
      hit?.();
    }
    if (pose.phase === 'done') return this._release(p);
    p.img
      .setPosition(lerp(p.x0, hands.x, pose.travel), lerp(p.y0, hands.y, pose.travel))
      .setScale(p.sx * pose.scaleX, p.sy * pose.scaleY)
      .setAlpha(pose.alpha);
    if (pose.phase === 'in') this._shade(p, hands.x, hands.y, 1);
  }

  private _bounce(p: Proxy, dtMs: number): void {
    p.ms += dtMs;
    const k = p.ms / SLAM.bounceMs;
    if (k >= 1) return this._release(p);
    p.img
      .setPosition(p.x0 + p.side * SLAM.bouncePx * k, p.y0 - SLAM.bouncePx * 1.4 * k * (1.6 - k))
      .setRotation(p.side * k * 5)
      .setScale(p.sx * (1 - 0.4 * k), p.sy * (1 - 0.4 * k))
      .setAlpha(1 - k * k);
  }

  /** Puts every stand-in away (a knock-out, the villain beaten); nothing in flight will hit. */
  cancel(): void {
    for (const p of this._proxies) {
      if (p.state === 'loom' && p.of?.on) {
        p.of.img?.setVisible(true);
        p.of.spark?.setVisible(true);
      }
      this._release(p);
    }
  }

  destroy(): void {
    for (const p of this._proxies) {
      p.img.destroy();
      p.shadow.destroy();
    }
  }
}
