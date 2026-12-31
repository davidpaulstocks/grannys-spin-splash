/**
 * The feel pass on one carnival scene (built by `attachFeel`, one line in `btHook.ts`): the boss's
 * finishing blow (a short freeze, slow motion with the camera leaning in, a white-gold bloom, a coin
 * burst and a rising run into the band's home chord) and the combo's three steps (a ring; then a 40 ms
 * hold and a coin shower; then an 80 ms hold, the camera leaning in, the screen's edges glowing gold and
 * a bigger chime run). The pops' notes and the phone's buzz are module calls (`feelHooks.ts`).
 */

import { oneBombNow } from '../onebomb/onebombRules';
import Phaser from 'phaser';

import { lowFeel } from '../../../systems/feelTier';
import { lightFx } from '../../../systems/lightFx';
import { takeScreenFlash } from '../../../systems/screenFlashGate';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import type { CarnivalBoss } from '../CarnivalBoss';
import { EdgeVignette } from '../jeopardy/EdgeVignette';
import { bakeFeelArt } from '../jeopardy/feelArt';
import { afterBlow } from '../hitfeel/hitState';
import { badgeBlock, levelBadgeUp } from '../level/levelBadgeGate';
import type { ScenePieces } from '../sceneHosts';
import { buzzBossDown } from './buzz';
import { ComboStamp } from './ComboStamp';
import { COMBO_LOOK, FINISH_BLOW, type ComboTier } from './feel.data';
import { finishHold } from './feelRules';
import { comboRun, finishStinger } from './feelSong';
import { zoomKick } from './zoomKick';

/** Over the boss and the field, under the HUD and the big words. */
const BLOOM_DEPTH = 60;
const WASH_DEPTH = 59;
const WHITE_GOLD = 0xfff1c4;

export class Feel {
  private readonly _edge: EdgeVignette;
  private readonly _bloom: Phaser.GameObjects.Image;
  private readonly _wash: Phaser.GameObjects.Image;
  private readonly _stamp: ComboStamp;
  private _boss: CarnivalBoss | null = null;
  private _bossDownAt = -1;
  /** Where the last pop was (a combo step rings there). */
  lastX = view.centreX;
  lastY = view.centreY;

  constructor(private readonly _p: ScenePieces) {
    const scene = _p.scene;
    bakeFeelArt(scene);
    this._edge = new EdgeVignette(scene, lowFeel());
    this._stamp = new ComboStamp(scene);
    this._bloom = scene.add
      .image(0, 0, ART.glow)
      .setDepth(BLOOM_DEPTH)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(WHITE_GOLD)
      .setVisible(false);
    this._wash = scene.add
      .image(view.centreX, view.centreY, ART.white)
      .setDepth(WASH_DEPTH)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(WHITE_GOLD)
      .setVisible(false);
  }

  /** One frame of real time, ms. */
  update(dtMs: number): void {
    this._edge.update(dtMs);
    const boss = this._p.boss();
    if (boss !== this._boss) {
      this._boss = boss;
      this._bossDownAt = -1;
    }
    if (boss && boss.state === 'defeat' && this._bossDownAt < 0) this._finish(boss);
  }

  /** The boss has just taken his last hit (seen a frame after it). */
  private _finish(boss: CarnivalBoss): void {
    const scene = this._p.scene;
    const s = this._p.state;
    this._bossDownAt = scene.time.now;
    const light = lightFx();
    // The defeat already holds the world; this makes the hold shorter and puts slow motion after it.
    const hold = finishHold(0, light, FINISH_BLOW.freezeMs, FINISH_BLOW.slowMs);
    s.freezeMs = Math.min(s.freezeMs, hold.freezeMs);
    // The scene's slow motion runs at `slowScale || 0.3`: the finishing blow's 0.3 unless something set its own.
    s.slowMs = hold.slowMs;
    const t = boss.target;
    this._p.fx().coins(t.x, t.y, light ? FINISH_BLOW.coinsLow : FINISH_BLOW.coins);
    this._p.fx().ring(t.x, t.y, 3.2, COLOUR.sunnyGold);
    if (!light) {
      zoomKick(scene, t.x, t.y, {
        zoom: FINISH_BLOW.zoom,
        lean: FINISH_BLOW.lean,
        inMs: FINISH_BLOW.zoomInMs,
        outMs: FINISH_BLOW.zoomOutMs,
        holdMs: Math.max(0, hold.freezeMs + hold.slowMs - FINISH_BLOW.zoomInMs),
      });
      if (takeScreenFlash(performance.now())) this._washFlash();
    }
    this._bloomAt(t.x, t.y, t.size, light);
    finishStinger();
    buzzBossDown();
  }

  private _bloomAt(x: number, y: number, size: number, light: boolean): void {
    const scene = this._p.scene;
    const peak = size * FINISH_BLOW.bloomScale * (light ? 0.7 : 1);
    scene.tweens.killTweensOf(this._bloom);
    this._bloom
      .setPosition(x, y)
      .setDisplaySize(peak * 0.35, peak * 0.35)
      .setAlpha(FINISH_BLOW.bloomAlpha)
      .setVisible(true);
    scene.tweens.add({
      targets: this._bloom,
      displayWidth: peak,
      displayHeight: peak,
      alpha: 0,
      duration: FINISH_BLOW.bloomMs,
      ease: 'Quad.Out',
      onComplete: () => this._bloom.setVisible(false),
    });
  }

  private _washFlash(): void {
    const scene = this._p.scene;
    scene.tweens.killTweensOf(this._wash);
    this._wash
      .setPosition(view.centreX, view.centreY)
      .setDisplaySize(view.width * 1.6, view.height * 1.6)
      .setAlpha(FINISH_BLOW.washAlpha)
      .setVisible(true);
    scene.tweens.add({
      targets: this._wash,
      alpha: 0,
      duration: FINISH_BLOW.washMs,
      ease: 'Quad.Out',
      onComplete: () => this._wash.setVisible(false),
    });
  }

  /** The combo just reached step `t`. */
  combo(t: ComboTier): void {
    // One bomb a throw: the count beside the launcher and the callouts say it (`onebomb/`).
    if (oneBombNow()) return comboRun(t.runNotes, t.runGain);
    const scene = this._p.scene;
    const s = this._p.state;
    const fx = this._p.fx();
    const light = lightFx();
    // A level-up's badge, a chain stamp or the scene's own big moment keeps the middle: no extras over it.
    const bossIn = this._boss !== null && this._boss.state !== 'fight';
    const quiet = levelBadgeUp() || badgeBlock(scene) !== null || s.slowMs > 0 || bossIn;
    if (!bossIn && badgeBlock(scene) === null)
      this._stamp.show(this.lastX, this.lastY, t.at, t.tier);
    if (t.ring > 0)
      fx.ring(this.lastX, this.lastY, light ? t.ring * 0.7 : t.ring, COLOUR.sunnyGold);
    if (t.hitStopMs > 0 && !lowFeel() && s.freezeMs <= 0 && !quiet)
      s.freezeMs = Math.max(s.freezeMs, t.hitStopMs);
    const coins = light ? t.coinsLow : t.coins;
    if (coins > 0) fx.coinRain(coins);
    if (t.zoom && !light && !quiet) {
      const [x, y] = [this.lastX, this.lastY];
      // The lean is a reward: the blow's own short kick reads first, never the two in one.
      afterBlow(fx, () =>
        zoomKick(scene, x, y, {
          zoom: COMBO_LOOK.zoom,
          lean: COMBO_LOOK.lean,
          inMs: COMBO_LOOK.zoomInMs,
          outMs: COMBO_LOOK.zoomOutMs,
        }),
      );
    }
    if (t.edgeGlow && !quiet)
      this._edge.warm(COMBO_LOOK.glowPeak, COMBO_LOOK.glowFadeMs, COLOUR.sunnyGold);
    comboRun(t.runNotes, t.runGain);
  }

  destroy(): void {
    this._edge.destroy();
    this._stamp.destroy();
    this._bloom.destroy();
    this._wash.destroy();
  }
}
