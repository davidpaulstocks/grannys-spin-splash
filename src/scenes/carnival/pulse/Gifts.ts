/**
 * What the pulse gives, played on the scene: a coin shower, a power surge (the shot's power tier held up
 * with a water ring round the launcher), a cameo friend who runs across popping a few creatures, a
 * mini-blast armed for the next throw, a heart back, confetti, a golden creature called in; and the
 * wordless pictogram that rises over what was won. Pay is through the scene's own routes, at the shares
 * in `pulse.data.ts`.
 */

import { giveGift } from '../onebomb/onePay';
import { oneBombNow } from '../onebomb/onebombRules';
import Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { view } from '../../../utils/view';
import { BlastFx } from '../charge/BlastFx';
import { runBlast } from '../charge/blastHost';
import { blastShape } from '../charge/chargeRules';
import { activeGolden } from '../golden/attachGolden';
import { hitPay } from '../hitpay/hitPayRules';
import { activeJeopardy } from '../jeopardy/jeopardyRuntime';
import type { ScenePieces } from '../sceneHosts';
import { finishGold } from '../splashRules';
import { comboRun } from '../feel/feelSong';
import { runCameo } from './friendCameo';
import { MILESTONE_PAY, SURPRISE_PAY } from './pulse.data';
import { PULSE_ART, glyphKey, type Glyph } from './pulseArt';
import { hudLean } from '../hud/hudLeanState';
import { COLOUR } from '../../../utils/colour';

type Img = Phaser.GameObjects.Image;
const WATER = 0x7fd0ff;
/** A plain kill's gold when nothing is on the field to read it from. */
const FALLBACK_GOLD = 6;

export class Gifts {
  private readonly _blast: BlastFx;
  private readonly _aura: Img;
  private readonly _bubbles: { b: Img; g: Img }[] = [];
  private _bubbleNext = 0;
  private _surgeLeft = 0;
  private _surgeSet = false;
  private _tierBefore = 0;
  private _armed = false;
  private _lastGold = FALLBACK_GOLD;
  /** Debug read-outs. */
  given: string[] = [];
  /** The friend of the last cameo (its face is the pictogram). */
  lastFriend: string | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _p: () => ScenePieces,
  ) {
    this._blast = new BlastFx(_scene);
    this._aura = _scene.add
      .image(0, 0, PULSE_ART.aura)
      .setDepth(39.9)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false);
    for (let i = 0; i < 3; i++) {
      const b = _scene.add.image(0, 0, PULSE_ART.bubble).setDepth(47).setVisible(false);
      const g = _scene.add.image(0, 0, glyphKey('coin')).setDepth(47.1).setVisible(false);
      this._bubbles.push({ b, g });
    }
  }

  get surging(): boolean {
    return this._surgeLeft > 0;
  }

  get armed(): boolean {
    return this._armed;
  }

  /** A plain kill's pay now, on the chain held. */
  private _kill(): number {
    const p = this._p();
    const live = p
      .field()
      .list.filter((t) => t.state === 'live' && !t.isBoss && t.def.kind !== 'singer');
    if (live.length > 0) this._lastGold = live.reduce((a, t) => a + t.def.gold, 0) / live.length;
    const chain = p.combo.chain;
    return finishGold(Math.max(1, this._lastGold), 'plain', chain, 'clean') + hitPay(chain);
  }

  /** The pictogram for what was won, in a little cloud, rising from (x, y). */
  show(glyph: Glyph, x: number, y: number, key?: string): void {
    if (hudLean()) return this._p().fx().ring(x, y, 1.3, COLOUR.sunnyGold);
    const slot = this._bubbles[this._bubbleNext++ % this._bubbles.length];
    if (!slot) return;
    const s = this._scene;
    const size = view.portrait ? 150 : 104;
    const cx = Math.max(view.left + size, Math.min(view.right - size, x));
    const cy = Math.max(view.top + (view.portrait ? 470 : 200), y - size * 0.9);
    s.tweens.killTweensOf([slot.b, slot.g]);
    slot.b
      .setTexture(PULSE_ART.bubble)
      .setPosition(cx, cy)
      .setScale(0.1)
      .setAlpha(1)
      .setVisible(true);
    slot.g
      .setTexture(key ?? glyphKey(glyph))
      .setPosition(cx, cy - size * 0.03)
      .setScale(0.1)
      .setAlpha(1)
      .setVisible(true);
    const bs = size / 160;
    const gs = (size * 0.62) / 128;
    s.tweens.add({ targets: slot.b, scale: bs, duration: 260, ease: 'Back.Out' });
    s.tweens.add({ targets: slot.g, scale: gs, duration: 300, delay: 60, ease: 'Back.Out' });
    s.tweens.add({
      targets: [slot.b, slot.g],
      y: `-=${size * 0.5}`,
      alpha: 0,
      delay: 1_100,
      duration: 420,
      ease: 'Quad.In',
      onComplete: () => {
        slot.b.setVisible(false);
        slot.g.setVisible(false);
      },
    });
  }

  /** A shower of coins worth `kills` plain kills, landing at (x, y). */
  coins(kills: number, x: number, y: number): void {
    const p = this._p();
    const fx = p.fx();
    fx.coins(x, y, lightFx() ? 6 : 14);
    fx.ring(x, y, 1.1, 0xffc93c);
    const got = p.hits().pay(Math.max(1, Math.round(this._kill() * kills)), x, y, false);
    if (got > 0) fx.float(x, y - 36, `+${got.toLocaleString('en-GB')}`, '#FFC93C', true);
    comboRun(3, 0.42);
    this.given.push('coins');
  }

  /** The shot's power tier held up for `ms` (never lowers one already higher), with a water ring round the launcher. */
  surge(ms: number): void {
    const st = this._p().state;
    if (!this._surgeSet) {
      this._tierBefore = st.lendTier;
      if (st.lendTier < MILESTONE_PAY.surgeTier) {
        st.lendTier = MILESTONE_PAY.surgeTier;
        this._surgeSet = true;
      }
    }
    this._surgeLeft = Math.max(this._surgeLeft, ms);
    comboRun(4, 0.45);
    this.given.push('surge');
  }

  /** The next throw is also a small blast. */
  armBlast(): void {
    this._armed = true;
    this.given.push('blast');
  }

  /** A throw at (ax, ay): the armed mini-blast goes with it. */
  thrown(ax: number, ay: number): void {
    if (!this._armed || activeGolden()?.frenzy.active) return;
    this._armed = false;
    if (oneBombNow()) return giveGift();
    const p = this._p();
    const host = p.fire().host;
    const m = host.muzzle();
    const angle = Math.atan2(ay - m.y, ax - m.x);
    const s = blastShape(
      MILESTONE_PAY.blastShare,
      Math.hypot(ax - m.x, ay - m.y),
      m.y - view.top,
      view.width,
      view.height,
    );
    if (!s) return;
    const shape = { ...s, bossShare: 0 };
    this._blast.play(m, angle, shape, WATER);
    runBlast(p, { muzzle: m, angle, shape, things: host.hittables() }, () => undefined, {
      max: MILESTONE_PAY.blastPops,
      payScale: () => MILESTONE_PAY.blastPayScale,
      chainAdd: 1,
      boss: false,
    });
    p.fx().ring(
      m.x + Math.cos(angle) * shape.length,
      m.y + Math.sin(angle) * shape.length,
      1.3,
      WATER,
    );
  }

  /** A heart back (false when she is whole or there are no hearts). */
  heart(x: number, y: number): boolean {
    const j = activeJeopardy();
    if (!j || j.health.hearts >= j.health.max) return false;
    if (j.health.heal() !== 'heart') return false;
    (j as unknown as { _hud: { gain(h: number, x: number, y: number): void } })._hud.gain(
      j.health.hearts,
      x,
      y,
    );
    comboRun(3, 0.45);
    this.given.push('heart');
    return true;
  }

  confetti(x: number, y: number): void {
    const fx = this._p().fx();
    fx.confetti(x, y, lightFx() ? 12 : 30);
    this.coins(SURPRISE_PAY.confettiKills, x, y);
    this.given[this.given.length - 1] = 'confetti';
  }

  /** A golden creature called in now (false when none could come). */
  golden(): boolean {
    const ok = activeGolden()?.spawn() ?? false;
    if (ok) this.given.push('golden');
    return ok;
  }

  /** A freed friend runs across popping up to `friendPops` creatures; false with no picture. */
  friend(placeId: string): boolean {
    if (!runCameo(this._scene, this._p(), placeId)) return false;
    this.lastFriend = placeId;
    comboRun(5, 0.5);
    this.given.push('friend');
    return true;
  }

  /** Granny has a heart to win back. */
  heartDown(): boolean {
    const j = activeJeopardy();
    return !!j && j.health.hearts < j.health.max;
  }

  update(dt: number): void {
    const p = this._p();
    if (this._surgeLeft > 0) {
      this._surgeLeft -= dt;
      if (this._surgeLeft <= 0) this._endSurge();
    }
    if (this._surgeLeft <= 0 && !this._armed) {
      this._aura.setVisible(false);
      return;
    }
    const m = p.fire().host.muzzle();
    const t = this._scene.time.now;
    const k = 1 + 0.08 * Math.sin(t / 90);
    const fade =
      this._surgeLeft > 0 ? Math.min(1, this._surgeLeft / 600) : 0.55 + 0.25 * Math.sin(t / 160);
    this._aura
      .setVisible(true)
      .setPosition(m.x * 0.35 + view.centreX * 0.65, m.y + (view.portrait ? 120 : 70))
      .setScale((view.portrait ? 2.2 : 1.7) * k)
      .setAlpha(fade);
  }

  private _endSurge(): void {
    this._surgeLeft = 0;
    const st = this._p().state;
    if (this._surgeSet && st.lendTier === MILESTONE_PAY.surgeTier) st.lendTier = this._tierBefore;
    this._surgeSet = false;
  }

  /** Everything ends now (the stage was taken). */
  stop(): void {
    if (this._surgeLeft > 0) this._endSurge();
  }

  destroy(): void {
    this.stop();
    this._scene.tweens.killTweensOf(this._bubbles.flatMap((s) => [s.b, s.g]));
    this._aura.destroy();
    this._blast.destroy();
    for (const s of this._bubbles) {
      s.b.destroy();
      s.g.destroy();
    }
  }
}
