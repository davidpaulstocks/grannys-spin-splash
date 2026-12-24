/**
 * The boss mercy on the stage (rules in `mercyRules.ts`): a hit that would knock Granny out while the
 * villain is nearly beaten still lands (custard, shake, thump), but a golden heart bursts out of her
 * hands and flies to her last heart, she blinks safe for longer, and the villain reels (his air is
 * cleared, his next attack waits) so she can finish him. Once a fight. Also owns how a knocked-out
 * Granny comes back: his health never rises.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../../utils/bake';
import { COLOUR, shade } from '../../../../utils/colour';
import type { CarnivalBoss } from '../../CarnivalBoss';
import type { DamageFx } from '../DamageFx';
import type { GrannyHealth } from '../GrannyHealth';
import { HEART_HALF, heartPoints } from '../heartArt';
import type { HeartHud } from '../HeartHud';
import type { JeopardyHost } from '../jeopardyHost';
import { reelFinish } from './finishRuntime';
import { MERCY } from './mercy.data';
import { comeBackHp, mercySaves, type ComeBack } from './mercyRules';

const GOLD_HEART = 'jeop_heart_gold';
const DEPTH = 73;
const HEART_GOLD = 0xffc93c;

export class BossMercy {
  /** The fight the mercy has been spent in, and the fight a video revived her in. */
  private _used: CarnivalBoss | null = null;
  private _revived: CarnivalBoss | null = null;

  constructor(
    private readonly _h: JeopardyHost,
    private readonly _hud: HeartHud,
    private readonly _fx: DamageFx,
  ) {
    bakeGoldHeart(_h.scene);
  }

  /** Mercy was spent in the fight now on (the debug hooks read it). */
  get usedNow(): boolean {
    const b = this._h.boss();
    return b !== null && this._used === b;
  }

  /** Asked before a hit takes a heart: true when the mercy forgives it (the hit is then fully handled here). */
  saves(health: GrannyHealth): boolean {
    const boss = this._h.boss();
    if (!boss || this._h.state.mode !== 'play') return false;
    const ok = mercySaves({
      fighting: boss.state === 'fight',
      hp: boss.hp,
      maxHp: boss.maxHp,
      hearts: health.hearts,
      invincible: health.invincible,
      usedThisFight: this._used === boss,
      revivedThisFight: this._revived === boss,
    });
    if (!ok) return false;
    this._used = boss;
    health.mercyMs = MERCY.safeMs;
    // The hit still lands: custard on the blaster and the whole thump of a lost heart, but no heart goes.
    this._fx.splat(1.5);
    this._fx.hurt(false);
    this._goldHeart();
    this._reel(boss);
    return true;
  }

  /** A knocked-out Granny comes back: his health as it stood (a video also takes a head start off him). */
  comeBack(kind: ComeBack): void {
    const boss = this._h.boss();
    if (!boss || boss.state !== 'fight') return;
    if (kind === 'revive') this._revived = boss;
    boss.hp = comeBackHp(kind, boss.hp, boss.maxHp);
  }

  /** The golden heart: it bursts from her hands, swells, and flies to her one heart left, which pops. */
  private _goldHeart(): void {
    const scene = this._h.scene;
    const at = this._fx.grannyAt();
    const to = this._hud.lastSlot;
    const heart = scene.add
      .image(at.x, at.y, GOLD_HEART)
      .setDepth(DEPTH)
      .setScale(BAKED_SCALE * 0.4);
    this._h.fx.ring(at.x, at.y, 2.4, COLOUR.sunnyGold);
    this._h.fx.splash(at.x, at.y, 12, 1.3, COLOUR.sunnyGold);
    scene.tweens.chain({
      targets: heart,
      tweens: [
        {
          scale: BAKED_SCALE * MERCY.popScale,
          y: at.y - 90,
          duration: MERCY.popMs * 0.4,
          ease: 'Back.easeOut',
        },
        { duration: MERCY.popMs * 0.2 },
        {
          x: to.x,
          y: to.y,
          scale: BAKED_SCALE * 0.9,
          duration: MERCY.popMs * 0.4,
          ease: 'Quad.easeIn',
          onComplete: () => {
            heart.destroy();
            this._hud.pop(0);
            this._h.fx.ring(to.x, to.y, 1.2, COLOUR.sunnyGold);
          },
        },
      ],
    });
  }

  /** He reels: his bombs in the air burst, his next attack waits, and he totters (the finish look). */
  private _reel(boss: CarnivalBoss): void {
    boss.restartPhase(MERCY.staggerMs, true);
    const t = boss.target;
    this._h.fx.ring(t.x, t.y, 2.8, COLOUR.sunnyGold);
    this._h.fx.kick(true);
    reelFinish(MERCY.staggerMs);
  }
}

/** The golden heart, baked once: the HUD heart's shape in Sunny Gold with an Ink rim and a glint. */
function bakeGoldHeart(scene: Phaser.Scene): void {
  const r = HEART_HALF * 0.8;
  bakeGraphics(scene, GOLD_HEART, HEART_HALF, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillPoints(heartPoints(r + 4), true);
    g.fillStyle(HEART_GOLD, 1).fillPoints(heartPoints(r), true);
    g.fillStyle(shade(HEART_GOLD, 0.82), 1).fillEllipse(r * 0.35, r * 0.45, r * 0.6, r * 0.5);
    g.fillStyle(HEART_GOLD, 1).fillPoints(heartPoints(r * 0.9), true);
    g.fillStyle(0xffffff, 0.95).fillEllipse(-r * 0.42, -r * 0.34, r * 0.34, r * 0.22);
    g.fillCircle(-r * 0.12, -r * 0.5, r * 0.07);
  });
}
