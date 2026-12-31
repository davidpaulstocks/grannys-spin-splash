/**
 * The visible finish line: a villain at or under a quarter of his health shows he is about to fall,
 * in pictures only. Dizzy stars circle his head, sweat flies off him, he totters, and the boss bar
 * flashes gold. It works with or without hearts on (it is a read of the fight, not a rule of it).
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { dazes } from '../../../../r3d/rigged/boss/bossSeam';
import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';
import { view } from '../../../../utils/view';
import { BOSS_BAR_H, BOSS_BAR_RIM_PX, bossBarLayout } from '../../bossBarRules';
import { ART } from '../../carnivalArt';
import type { CarnivalBoss } from '../../CarnivalBoss';
import { bossClearOn } from '../../bossread2/bossClearOn';
import { dazeShare } from '../../duel/window/openNow';
import { hostOf, type JeopardyHost } from '../jeopardyHost';
import { setFinishReel } from './finishRuntime';
import { FINISH } from './mercy.data';
import { bossShare, nearlyBeaten } from './mercyRules';

/** Over the villain (who sits about here) and under the HUD. */
const STAR_DEPTH = 47;
const BAR_DEPTH = 71;
const HEAD_SHARE = 0.42;

export class BossFinishLook {
  private readonly _stars: Phaser.GameObjects.Image[] = [];
  private readonly _bar: Phaser.GameObjects.Image;
  private _boss: CarnivalBoss | null = null;
  private _on = false;
  private _t = 0;
  private _sweat = 0;
  private _reelMs = 0;

  constructor(private readonly _h: JeopardyHost) {
    const scene = _h.scene;
    for (let i = 0; i < FINISH.stars; i++)
      this._stars.push(
        scene.add
          .image(0, 0, ART.spark)
          .setDepth(STAR_DEPTH)
          .setTint(COLOUR.sunnyGold)
          .setVisible(false),
      );
    this._bar = scene.add
      .image(0, 0, ART.white)
      .setDepth(BAR_DEPTH)
      .setTint(COLOUR.sunnyGold)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false);
    setFinishReel((ms) => {
      this._reelMs = Math.max(this._reelMs, ms);
    });
    scene.events.on(Phaser.Scenes.Events.UPDATE, this._frame, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  /** True while the look is showing (the debug hooks read it). */
  get on(): boolean {
    return this._on;
  }

  private _frame(_time: number, delta: number): void {
    const boss = this._h.boss();
    if (boss !== this._boss) this._adopt(boss);
    const share = boss ? dazeShare(bossShare(boss.hp, boss.maxHp)) : 1;
    // A gloating villain is not fighting, but he is still nearly beaten: the stars stay, the totter is the gloat's.
    this._on = !!boss && nearlyBeaten(share, boss.state === 'fight');
    this._t += delta / 1000;
    this._reelMs = Math.max(0, this._reelMs - delta);
    if (!this._on || !boss) {
      for (const s of this._stars) s.setVisible(false);
      this._bar.setVisible(false);
      return;
    }
    const t = boss.target;
    const reel = this._reelMs > 0 ? 1.8 : 1;
    const headY = t.y - t.size * HEAD_SHARE;
    const orbit = t.size * FINISH.starOrbit;
    this._stars.forEach((s, i) => {
      const a = this._t * Math.PI * 2 * FINISH.starTurnHz * reel + (i / FINISH.stars) * Math.PI * 2;
      const near = Math.sin(a) > 0;
      s.setVisible(!bossClearOn())
        .setPosition(t.x + Math.cos(a) * orbit, headY + Math.sin(a) * orbit * 0.28)
        .setScale(BAKED_SCALE * FINISH.starScale * (near ? 1.15 : 0.8))
        .setAlpha(near ? 1 : 0.65)
        .setRotation(this._t * 3);
    });
    // A model that is dazed wears stars of its own; in the clear look's bubble he is himself again.
    if (!(bossClearOn() && boss.dmg.pace.stand.up) && dazes(t))
      for (const s of this._stars) s.setVisible(false);
    this._sweat -= delta;
    if (this._sweat <= 0 && !LOW_POWER && !bossClearOn()) {
      this._sweat = FINISH.sweatEveryMs;
      const side = Math.random() < 0.5 ? -1 : 1;
      this._h.fx.splash(
        t.x + side * t.size * 0.3,
        headY + t.size * 0.08,
        1,
        0.45,
        COLOUR.waterBlue,
      );
    }
    const l = bossBarLayout(view.left, view.right, view.top, view.portrait);
    const flash = 0.5 + 0.5 * Math.sin(this._t * Math.PI * 2 * FINISH.barFlashHz);
    // The bar's glow is as wide as the old bar: over the glass plate of hearts it is a yellow stripe across the screen.
    this._bar
      .setVisible(!bossClearOn())
      .setPosition(l.cx, l.barY)
      .setDisplaySize(l.width + 4 + BOSS_BAR_RIM_PX * 4, BOSS_BAR_H + BOSS_BAR_RIM_PX * 4)
      .setAlpha(FINISH.barGlowAlpha * flash);
  }

  /** A new villain: his picture totters while he is nearly beaten (on top of his own look). */
  private _adopt(boss: CarnivalBoss | null): void {
    this._boss = boss;
    if (!boss) return;
    const target = boss.target;
    const own = target.onPlace;
    target.onPlace = (img) => {
      own?.(img);
      if (!this._on || this._boss !== boss) return;
      // The clear look (`bossread2/`) sways him itself; a mercy's stagger is still this one's.
      if (bossClearOn() && this._reelMs <= 0) return;
      const k = this._reelMs > 0 ? FINISH.staggerWobble : 1;
      img.rotation += Math.sin(this._t * Math.PI * 2 * FINISH.wobbleHz) * FINISH.wobbleRad * k;
    };
  }

  destroy(): void {
    this._h.scene.events.off(Phaser.Scenes.Events.UPDATE, this._frame, this);
    setFinishReel(null);
    for (const s of this._stars) s.destroy();
    this._stars.length = 0;
    this._bar.destroy();
  }
}

/** Starts the finish look for a carnival scene (called once from the breakthrough hook). */
export function attachBossFinish(scene: Phaser.Scene): BossFinishLook {
  return new BossFinishLook(hostOf(scene));
}
