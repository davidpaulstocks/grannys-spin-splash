/**
 * The villain's gloat on the stage (rules in `gloatRules.ts`). When he outlasts Granny he does not
 * leave: the world holds still, he comes to the middle, swells and bounces through his taunt over the
 * shaking, weeping caged singer, with one big green retry under him that presses itself after three
 * seconds; then the fight goes on from his health as it stood, less a head start. When Granny is
 * knocked out he taunts the same way where he hangs, behind the knock-out's own card. One emotion:
 * "I'll show him!"
 */

import Phaser from 'phaser';

import * as poki from '../../../../poki';
import { createButton } from '../../../../ui/Button';
import { CountdownBar } from '../../../../ui/CountdownBar';
import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';
import { view } from '../../../../utils/view';
import type { CarnivalBoss } from '../../CarnivalBoss';
import { claim, unclaim } from '../../controls/schemeTypes';
import { activeJeopardy } from '../../jeopardy/jeopardyRuntime';
import { playBottom } from '../../playArea';
import { TOP_STRIP_PX } from '../../carnival.data';
import { ART } from '../../carnivalArt';
import { noteLoss } from '../album';
import { WIN_ART, bakeWinArt } from '../winArt';
import type { WinHost } from '../winHost';
import { winSound } from '../winSound';
import { setGloatTaker, setGloating } from './gloatHook';
import {
  GLOAT,
  autoRetry,
  canRetry,
  gloatPose,
  headStartHp,
  nyahAt,
  type GloatKind,
} from './gloatRules';

const DEPTH_UI = 105;
const DEPTH_MARK = 46;
/** Under every target (the villain stays lit), over the world. */
const DEPTH_DIM = 7;
const MARK_SCALE = 2.1;
const BUTTON_W = 250;
const BAR_DROP_PX = 86;
const FREEZE_HOLD_MS = 100;

export class LossGloat {
  private _kind: GloatKind | null = null;
  private _t = 0;
  private _boss: CarnivalBoss | null = null;
  private _prev: ((img: Phaser.GameObjects.Image) => void) | null = null;
  private _button: Phaser.GameObjects.Container | null = null;
  private _bar: CountdownBar | null = null;
  private readonly _marks: Phaser.GameObjects.Image[] = [];
  private _dim: Phaser.GameObjects.Image | null = null;
  private _tear = 0;
  private _koSeen = false;
  private readonly _press = (): void => {
    if (this._kind === 'outlasted' && canRetry(this._t)) this._rematch();
  };

  constructor(private readonly _h: WinHost) {
    const scene = _h.scene;
    setGloatTaker((boss) => this._outlasted(boss));
    scene.events.on(Phaser.Scenes.Events.UPDATE, this._frame, this);
    scene.events.on(Phaser.Scenes.Events.POST_UPDATE, this._late, this);
    scene.input.on('pointerdown', this._press);
    scene.input.keyboard?.on('keydown-SPACE', this._press);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  /** The gloat on now, or null (the dev checks read it). */
  get kind(): GloatKind | null {
    return this._kind;
  }

  get ms(): number {
    return this._t;
  }

  /** He has outlasted Granny: instead of leaving he gloats, and the fight will go on. */
  private _outlasted(boss: CarnivalBoss): boolean {
    if (this._kind) return true;
    // His patience starts again, the air is cleared and his next attack waits for the rematch.
    boss.restartPhase(GLOAT.autoMs + GLOAT.attackDelayMs, true);
    this._begin(boss, 'outlasted');
    const y = playBottom() - 58;
    this._button = createButton(this._h.scene, {
      x: view.centreX,
      y,
      label: '',
      icon: 'retry',
      variant: 'primary',
      size: 'xl',
      minWidth: BUTTON_W,
      expandHitArea: false,
      pointerGuard: { claimPointer: claim, releasePointer: unclaim },
      onClick: () => this._press(),
    }).setDepth(DEPTH_UI);
    this._button.setScale(0.6);
    this._h.scene.tweens.add({
      targets: this._button,
      scale: 1,
      duration: 220,
      ease: 'Back.easeOut',
    });
    this._bar = new CountdownBar(
      this._h.scene,
      view.centreX,
      y + BAR_DROP_PX,
      BUTTON_W - 30,
      DEPTH_UI,
    );
    this._bar.start(GLOAT.autoMs);
    return true;
  }

  private _begin(boss: CarnivalBoss, kind: GloatKind): void {
    this._kind = kind;
    setGloating(true);
    // He holds the stage on his own for a few seconds: no input is expected (Poki is told it stopped).
    poki.gameplayStop();
    this._t = 0;
    this._boss = boss;
    noteLoss(this._h.placeId);
    bakeWinArt(this._h.scene);
    boss.dmg.laugh(GLOAT.tauntMs);
    boss.dmg.quiet = true;
    winSound.nyah();
    this._dim = this._h.scene.add
      .image(view.centreX, view.centreY, ART.dim)
      .setDisplaySize(view.width + 8, view.height + 8)
      .setDepth(DEPTH_DIM)
      .setAlpha(0);
    const target = boss.target;
    this._prev = target.onPlace;
    target.onPlace = (img) => {
      this._prev?.(img);
      this._pose(img);
    };
    for (const side of [-1, 1])
      this._marks.push(
        this._h.scene.add
          .image(0, 0, WIN_ART.laugh)
          .setDepth(DEPTH_MARK)
          .setRotation(side * 0.7)
          .setVisible(false),
      );
  }

  /** Paints him where and how the gloat has him (on top of his own look). */
  private _pose(img: Phaser.GameObjects.Image): void {
    const kind = this._kind;
    if (!kind) return;
    const p = gloatPose(this._t, kind);
    const top = view.top + TOP_STRIP_PX;
    const to = {
      x: view.left + view.width * GLOAT.spot.x,
      y: top + (playBottom() - top) * GLOAT.spot.y,
    };
    img
      .setPosition(img.x + (to.x - img.x) * p.k, img.y + (to.y - img.y) * p.k - p.hop)
      .setScale(img.scaleX * p.scale, img.scaleY * p.scale)
      .setRotation(img.rotation + p.rot);
    const on = nyahAt(this._t) >= 0;
    const reach = img.displayHeight * 0.46;
    this._marks.forEach((m, i) => {
      const side = i === 0 ? -1 : 1;
      m.setVisible(on)
        .setPosition(img.x + side * reach * 0.86, img.y - reach * 0.8)
        .setScale(BAKED_SCALE * MARK_SCALE * (1 + 0.22 * Math.sin(this._t / 40)));
    });
  }

  private _frame(_time: number, delta: number): void {
    const boss = this._h.boss();
    // A knock-out while he is on the stage: he taunts where he hangs (the knock-out's card has the buttons).
    const ko = !!boss && (activeJeopardy()?.ko?.active ?? false);
    if (ko && !this._koSeen && !this._kind && boss) this._begin(boss, 'ko');
    this._koSeen = ko;
    if (!this._kind) return;
    this._t += delta;
    this._dim?.setAlpha(GLOAT.dimAlpha * Math.min(1, this._t / 200));
    this._h.quietLure();
    if (this._kind === 'outlasted') {
      // The world holds still behind the taunt, as it does behind the knock-out's card.
      const s = this._h.state;
      s.freezeMs = Math.max(s.freezeMs, FREEZE_HOLD_MS);
      if (autoRetry(this._t)) this._rematch();
    } else if (!ko || this._t >= GLOAT.tauntMs) this._end();
    if (!this._boss || this._h.boss() !== this._boss) this._end();
  }

  /** After the scene's own frame: the caged singer cowers and shakes, and weeps. */
  private _late(_time: number, delta: number): void {
    const arc = this._h.arc();
    if (!this._kind || !arc) return;
    arc.setCower(1);
    arc.setShake(GLOAT.cageShakePx);
    this._tear -= delta;
    if (this._tear > 0 || !arc.isCaged) return;
    this._tear = GLOAT.tearEveryMs;
    const c = arc.cageCentre();
    this._h
      .fx()
      .splash(c.x + (Math.random() - 0.5) * c.r, c.y + c.r * 0.5, 1, 0.3, COLOUR.waterBlue);
  }

  /** The fight goes on: his health as it stood, less the head start. */
  private _rematch(): void {
    const boss = this._boss;
    if (this._kind !== 'outlasted' || !boss) return;
    const hp = headStartHp(boss.hp, boss.maxHp);
    const fx = this._h.fx();
    if (hp < boss.hp) {
      const t = boss.target;
      fx.ring(t.x, t.y, 2.6, COLOUR.sunnyGold);
      fx.splash(t.x, t.y, 14, 1.4, COLOUR.waterBlue);
    }
    boss.hp = hp;
    this._h.hud().boss(boss.name, boss.hp / boss.maxHp);
    boss.restartPhase(GLOAT.attackDelayMs, true);
    this._h.state.freezeMs = 0;
    fx.kick(false);
    this._end();
  }

  private _end(): void {
    if (this._boss) {
      this._boss.target.onPlace = this._prev;
      this._boss.dmg.quiet = false;
    }
    this._dim?.destroy();
    this._dim = null;
    this._prev = null;
    this._boss = null;
    this._kind = null;
    setGloating(false);
    this._button?.destroy();
    this._button = null;
    this._bar?.destroy();
    this._bar = null;
    for (const m of this._marks) m.destroy();
    this._marks.length = 0;
    const arc = this._h.arc();
    arc?.setCower(0);
    arc?.setShake(0);
  }

  destroy(): void {
    const scene = this._h.scene;
    setGloatTaker(null);
    scene.events.off(Phaser.Scenes.Events.UPDATE, this._frame, this);
    scene.events.off(Phaser.Scenes.Events.POST_UPDATE, this._late, this);
    scene.input.off('pointerdown', this._press);
    scene.input.keyboard?.off('keydown-SPACE', this._press);
    this._end();
  }
}
