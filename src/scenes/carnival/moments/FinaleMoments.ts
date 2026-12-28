/** The end of a place, made big: the villain lands with a slam, falls under fireworks, his cage bursts in a wave of light and stars, and the freed singer gets a sky full of flowers. */

import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { CarnivalBoss } from '../CarnivalBoss';
import { zoomKick } from '../feel/zoomKick';
import type { ScenePieces } from '../sceneHosts';
import { WIN_DEPTH } from '../win/win.data';
import { Fireworks } from './Fireworks';
import { pickLight, type MomentFx } from './MomentFx';
import { momentSound } from './momentSound';
import { BOSS_LANDING, FIREWORKS, MOMENT_PARTS as ON } from './moments.data';

export class FinaleMoments {
  private readonly _works: Fireworks;
  private _boss: CarnivalBoss | null = null;
  private _bossMs = 0;
  private _bossY = 0;
  private _landed = false;
  private _fell = false;
  private _freed = false;
  private _burst = false;

  constructor(
    private readonly _fx: MomentFx,
    private readonly _note: (what: string) => void,
  ) {
    this._works = new Fireworks(_fx);
  }

  update(dt: number, p: ScenePieces, freed: boolean): void {
    this._bossStep(dt, p);
    this._cageStep(p);
    this._freedStep(freed);
    this._works.update(dt);
  }

  private _bossStep(dt: number, p: ScenePieces): void {
    const boss = p.boss();
    if (boss !== this._boss) {
      this._boss = boss;
      this._bossMs = 0;
      this._landed = this._fell = false;
      this._bossY = boss?.target.y ?? 0;
    }
    if (!boss) return;
    this._bossMs += dt;
    const t = boss.target;
    const speed = Math.abs(t.y - this._bossY) / Math.max(0.001, dt / 1000);
    this._bossY = t.y;
    const still = this._bossMs > BOSS_LANDING.afterMs && speed < BOSS_LANDING.stillPxPerS;
    if (ON.bossLanding && !this._landed && t.y > view.top + 60 && (still || boss.state === 'fight'))
      this._land(p, t.x, t.y + t.size * 0.5);
    if (boss.beaten && !this._fell) {
      this._fell = true;
      if (ON.fireworks) {
        const gap = pickLight(FIREWORKS.everyMs);
        this._works.start(Math.floor(FIREWORKS.maxMs / gap), gap);
        this._note('fireworks');
      }
    }
    if (this._fell && (p.cage()?.active ?? false) && !this._freed) this._works.stop();
  }

  private _land(p: ScenePieces, x: number, y: number): void {
    this._landed = true;
    this._note('landing');
    const L = BOSS_LANDING;
    this._fx.shock(x, y, view.width * 0.6, COLOUR.danger, 520);
    this._fx.shock(x, y, view.width * 0.4, COLOUR.cloud, 400, 60);
    const fan = { speed: 760, gravity: 260, size: 0.7, lifeS: 0.6 };
    const n = pickLight(L.dust) / 2;
    this._fx.puffs(x, y, n, { ...fan, aim: Math.PI * 1.06, fan: 0.6 });
    this._fx.puffs(x, y, n, { ...fan, aim: -Math.PI * 0.06, fan: 0.6 });
    zoomKick(p.scene, x, y, { zoom: L.zoom, lean: L.lean, inMs: L.inMs, outMs: L.outMs });
    p.fx().kick(true);
    momentSound.landing();
  }

  /** The last padlock's cage bursts open: the wave, the stars and the bells the singer's card arrives on. */
  private _cageStep(p: ScenePieces): void {
    const on = p.cage()?.bursting ?? false;
    if (on === this._burst) return;
    this._burst = on;
    if (!on || !ON.fireworks) return;
    this._note('cage');
    const c = p.arc()?.cageCentre() ?? { x: view.centreX, y: view.centreY };
    this._fx.shock(c.x, c.y, view.width * 0.7, COLOUR.sunnyGold, 620);
    this._fx.shock(c.x, c.y, view.width * 0.45, COLOUR.cloud, 440, 80);
    this._fx.stars(c.x, c.y, pickLight(FIREWORKS.burstStars), {
      speed: 980,
      size: 1.3,
      lifeS: 1.3,
    });
    zoomKick(p.scene, c.x, c.y, { zoom: 0.06, lean: 0.12, inMs: 90, outMs: 420 });
    momentSound.landing();
    momentSound.bells(6, 0.36);
    this._works.start(pickLight(FIREWORKS.freed), FIREWORKS.freedGapMs);
  }

  private _freedStep(freed: boolean): void {
    if (freed === this._freed) return;
    this._freed = freed;
    if (!freed || !ON.fireworks) return;
    this._note('freed');
    this._works.start(pickLight(FIREWORKS.freed), FIREWORKS.freedGapMs, WIN_DEPTH.dim + 0.5);
    momentSound.bells(6, 0.36);
  }
}
