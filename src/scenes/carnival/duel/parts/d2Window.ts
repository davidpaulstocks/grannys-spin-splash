/**
 * Package D2 of the duel, the open window: a ring goes out as he opens and one bold gold ring stands on
 * his weak point until he shuts (the only sign that he is open, and never there while he is not), his
 * body's daze while it lasts, how each hit is to be shown (`window/openNow.ts`), and the pair of hearts
 * that goes with a round.
 */

import type Phaser from 'phaser';

import { dazes } from '../../../../r3d/rigged/boss/bossSeam';
import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';
import { bakeRings, RING_SHARE } from '../../aimread2/aim2Art';
import { AIM2 } from '../../aimread2/aimread2.data';
import { bossRead } from '../../bossread/bossReadOn';
import { weakRingDepth } from '../../readable/readableRules';
import type { DuelEvent, DuelHost, DuelPart, DuelPartMaker } from '../duel.types';
import type { DuelFight } from '../DuelFight';
import { blowJudged } from '../window/openNow';
import { WINDOW } from '../window/window.data';

/** The depth his weak point's ring has always had. */
const DEPTH = 12;

class Window implements DuelPart {
  private readonly _sign: Phaser.GameObjects.Image;
  private _t = 0;

  constructor(
    private readonly _d: DuelHost,
    private readonly _fight: DuelFight,
  ) {
    const { scene } = _d.h;
    bakeRings(scene);
    this._sign = scene.add
      .image(0, 0, AIM2.keys.strong)
      .setDepth(weakRingDepth(DEPTH))
      .setTint(COLOUR.sunnyGold)
      .setVisible(false);
  }

  on(e: DuelEvent): void {
    const { h, boss } = this._d;
    if (e.type === 'hit') blowJudged(e.open);
    else if (e.type === 'open') {
      h.fx.ring(boss.target.x, boss.target.y, WINDOW.ring, COLOUR.sunnyGold);
      h.fx.kick(true);
    } else if (e.type === 'recover' && e.spent) bossRead.row?.pairFalls?.();
  }

  update(dt: number): void {
    const { boss } = this._d;
    const on = this._fight.open && boss.state === 'fight';
    this._sign.setVisible(on);
    this._t = on ? this._t + dt : 0;
    if (!on) return;
    // A 3D body shows its own daze.
    dazes(boss.target);
    const w = boss.weakNow();
    const { size, breath, hz } = WINDOW.sign;
    const k = 1 + breath * Math.sin(this._t * hz * Math.PI * 2);
    this._sign
      .setPosition(w.x, w.y)
      .setScale(((w.r * size * k) / (AIM2.strongBake * RING_SHARE)) * BAKED_SCALE);
  }

  destroy(): void {
    this._sign.destroy();
  }
}

export const windowPart: DuelPartMaker | null = (host, fight) => new Window(host, fight);
