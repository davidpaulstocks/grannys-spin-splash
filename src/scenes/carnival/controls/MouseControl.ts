/**
 * 'point': the mouse's scheme. A landing ring follows the cursor over the stage with a dotted arc from
 * the blaster; a click throws the bomb to the ring, holding the button throws again and again; a press
 * beside the blaster still drags back as the sling. A crosshair is the cursor. With auto-fire (factor
 * `autofire`, `AutoFire.ts`) the launcher also throws by itself at its own beat while the brackets sit
 * on what the cursor is on, so no press is needed; a click still throws at once.
 */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import type { CarnivalFire } from '../CarnivalFire';
import { burstCount } from '../launchers/launcherRules';
import { FanRings } from '../launchers/FanRings';
import { planLaunch } from '../launchers/planLaunch';
import { PreviewLine } from './PreviewLine';
import { aimsAtStage, clickSize, pressBeginsSling, holdDue, powerForDist } from './mouseRules';
import { AutoFire } from './AutoFire';
import { clickAllowed } from './autoFireRules';
import { CTL } from './controls.data';
import { claim, isClaimed, unclaim, type Scheme } from './schemeTypes';
import { SlingControl } from './SlingControl';

export class MouseControl implements Scheme {
  private readonly _sling: SlingControl;
  private readonly _line: PreviewLine;
  private readonly _fan: FanRings;
  private readonly _auto: AutoFire;
  private readonly _off: (() => void)[] = [];
  private _id: number | null = null;
  private _last = -1e9;
  /** The creature last locked on (see the sling). */
  private _keep: number | undefined;
  private _clock = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fire: CarnivalFire,
  ) {
    this._sling = new SlingControl(_scene, _fire, (p) =>
      pressBeginsSling(p.wasTouch, { x: p.worldX, y: p.worldY }, _fire.host.muzzle()),
    );
    this._line = new PreviewLine(_scene);
    this._fan = new FanRings(_scene);
    this._auto = new AutoFire(_scene, _fire, this._sling);
    _scene.input.setDefaultCursor('crosshair');
    const input = _scene.input;
    const down = (p: Phaser.Input.Pointer): void => {
      if (p.wasTouch || this._id !== null || isClaimed(p.id)) return;
      if (pressBeginsSling(false, { x: p.worldX, y: p.worldY }, _fire.host.muzzle())) return;
      this._id = p.id;
      claim(p.id);
      _fire.touch = false;
      // With auto-fire a click still throws at once, but never twice within the minimum gap.
      if (!this._auto.on || clickAllowed(_scene.time.now, this._last))
        this._throw({ x: p.worldX, y: p.worldY });
    };
    const up = (p: Phaser.Input.Pointer): void => {
      if (p.id !== this._id) return;
      this._id = null;
      unclaim(p.id);
    };
    // Registered before the sling's own listeners can see the press: a claimed id is ignored by it.
    input.on('pointerdown', down);
    input.on('pointerup', up);
    input.on('pointerupoutside', up);
    this._off.push(
      () => input.off('pointerdown', down),
      () => input.off('pointerup', up),
      () => input.off('pointerupoutside', up),
    );
  }

  private _plan(at: { x: number; y: number }) {
    const m = this._fire.host.muzzle();
    const reach = Math.max(m.y - view.top, CTL.rangeMinPx);
    const dist = Math.hypot(at.x - m.x, at.y - m.y);
    const power = powerForDist(dist, reach);
    const angle = Math.atan2(at.y - m.y, at.x - m.x);
    const lp = planLaunch(
      this._fire.host,
      this._fire.shots,
      angle,
      this._fire.shots < CTL.forgivingShots,
      power,
      this._fire.launcher,
      dist,
      this._keep,
    );
    return { lp, power, m };
  }

  /** One throw at a stage point: the same bombs the sling would send, landing on the ring. An automatic one does not count as a press for the tempo. */
  private _throw(at: { x: number; y: number }, automatic = false): void {
    const m = this._fire.host.muzzle();
    if (!aimsAtStage(at, m)) return;
    const { lp, power } = this._plan(at);
    const l = this._fire.launcher;
    const n = burstCount(l, power);
    const forgiving = this._fire.shots < CTL.forgivingShots;
    const fire = (quiet: boolean): void =>
      this._fire.shootAt(lp.point.x, lp.point.y, {
        resolved: true,
        exact: true,
        fixed: lp.plan.fixed,
        cageOnly: lp.plan.cageOnly,
        forgiving,
        spread: lp.spread,
        sizeMul: n > 1 ? 1 : clickSize(power),
        quiet,
      });
    this._last = this._scene.time.now;
    if (lp.locks.length > 0) this._line.fired();
    this._auto.thrown();
    fire(false);
    this._sling.twang(lp.plan.angle, power);
    for (let i = 1; i < n; i++) this._scene.time.delayedCall(i * l.burstGapMs, () => fire(false));
    if (!automatic) this._scene.input.emit('ctlrelease');
  }

  update(dtMs: number): void {
    this._clock += dtMs;
    this._sling.update(dtMs);
    const p = this._scene.input.activePointer;
    // No ring until the mouse has actually moved over the page.
    if (p.wasTouch || this._sling.dragging || p.moveTime === 0) return this._hide();
    const at = { x: p.worldX, y: p.worldY };
    const m = this._fire.host.muzzle();
    if (!aimsAtStage(at, m)) return this._hide();
    this._fire.aimAt(at.x, at.y, false);
    const { lp, power } = this._plan(at);
    this._line.look(this._fire.bombTint, { power });
    this._line.show(
      lp.points,
      lp.end,
      lp.plan.preview.hit !== null,
      this._clock,
      0.5 + 0.5 * power,
      lp.endRadius,
      lp.locks,
    );
    this._keep = lp.locks[0]?.id;
    this._fan.show(lp.rings, lp.plan.preview.hit !== null, 0.7);
    const now = this._scene.time.now;
    if (this._id !== null && holdDue(now, this._last)) return this._throw(at);
    if (this._auto.step(now, this._last, at, lp.plan.lock, p.wasTouch)) this._throw(at, true);
  }

  private _hide(): void {
    this._keep = undefined;
    this._line.hide();
    this._fan.hide();
    this._auto.letGo();
  }

  /** A hit on the hands drops a drag-back in progress. */
  drop(): void {
    this._sling.drop();
  }

  /** The crosshair is the OS cursor, so the scene draws none. */
  cross(): boolean {
    return false;
  }

  destroy(): void {
    this._off.forEach((f) => f());
    this._auto.destroy();
    if (this._id !== null) unclaim(this._id);
    this._sling.destroy();
    this._line.destroy();
    this._fan.destroy();
    // The scene hides the OS cursor for the schemes that draw their own crosshair.
    this._scene.input.setDefaultCursor('none');
  }
}
