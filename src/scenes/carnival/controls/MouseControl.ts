/**
 * 'point': the mouse's scheme. A landing ring follows the cursor over the stage with a dotted arc from
 * the blaster; a click throws the bomb to the ring (at once on the press when the brackets are on a
 * target), holding the button, still or swept across the stage, throws again and again, once a reload. A
 * press anywhere that is dragged a few px is the sling's drag-back from where it went down (`PressSplit`,
 * `dragRules.ts`), as a press beside the blaster always was. A crosshair is the cursor. With auto-fire
 * (factor `autofire`, `AutoFire.ts`) the launcher also throws by itself at its own beat while the
 * brackets sit on what the cursor is on, so no press is needed; a click still throws.
 */

import type Phaser from 'phaser';

import { view } from '../../../utils/view';
import type { CarnivalFire } from '../CarnivalFire';
import { FanRings } from '../launchers/FanRings';
import { planLaunch } from '../launchers/planLaunch';
import { throwRelease } from '../launchers/payloads/releaseShots';
import { PreviewLine } from './PreviewLine';
import {
  aimsAtStage,
  clickSize,
  pressBeginsSling,
  holdDue,
  powerForDist,
  mouseMagnet,
  throwsOnPress,
} from './mouseRules';
import { AutoFire } from './AutoFire';
import { DesktopHelp } from './DesktopHelp';
import { automaticShot } from '../carnivalPlay';
import { winShown } from '../reward/winPlay';
import { clickAllowed } from './autoFireRules';
import { deskClickSpot } from '../deskfirst/deskfirstState';
import { lessonClick } from '../first30/first30State';
import { CTL } from './controls.data';
import { PressSplit } from './PressSplit';
import type { Scheme } from './schemeTypes';
import { SlingControl } from './SlingControl';
import { skillOn } from '../skill/currentShot';
import { SHOT } from '../skill/skill.data';
import { LOB } from '../skill/shotRules';

export class MouseControl implements Scheme {
  private readonly _sling: SlingControl;
  private readonly _line: PreviewLine;
  private readonly _fan: FanRings;
  private readonly _auto: AutoFire;
  private readonly _press: PressSplit;
  private readonly _help: DesktopHelp;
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
    this._help = this._makeHelp();
    // A press anywhere else is read on movement: a drag is the sling's pull, a click throws, a still hold repeats.
    this._press = new PressSplit(_scene, {
      accepts: (p) =>
        !p.wasTouch && !pressBeginsSling(false, { x: p.worldX, y: p.worldY }, _fire.host.muzzle()),
      pressed: () => {
        _fire.touch = false;
      },
      // A press on a target the brackets already sit on throws on the way down, not on release.
      instant: (at) => {
        if (!throwsOnPress(this._keep !== undefined, false)) return false;
        this._click(at);
        return true;
      },
      click: (at) => this._click(at),
      hold: (at) => {
        this._help.held();
        this._throw(at, false, true);
      },
      pull: (p, anchor, downAt) => this._sling.begin(p, anchor, downAt),
    });
  }

  /** A click (or a press on a locked target): thrown now, or kept and thrown the instant the pouch refills. */
  private _click(at: { x: number; y: number }): void {
    this._help.clicked();
    // With auto-fire a click still throws at once, but never twice within the minimum gap.
    if (!this._auto.on || clickAllowed(this._scene.time.now, this._last))
      this._throw(at, false, true);
  }

  /** The desktop first-minute help (demonstration shot, mouse-button hint, Space tap; `DesktopHelp.ts`). */
  private _makeHelp(): DesktopHelp {
    const state = () =>
      (this._scene as unknown as { state?: { mode?: string; coldOpenHolds?: boolean } }).state;
    return new DesktopHelp(this._scene, {
      stagePoint: () => {
        const p = this._scene.input.activePointer;
        if (p.wasTouch || p.moveTime === 0 || this._sling.dragging) return null;
        const at = { x: p.worldX, y: p.worldY };
        return aimsAtStage(at, this._fire.host.muzzle()) ? at : null;
      },
      ownShots: () => this._fire.shots,
      playing: () => state()?.mode === 'play',
      coldOpen: () => state()?.coldOpenHolds ?? false,
      demo: (at) => {
        this._fire.aimAt(at.x, at.y, false);
        this._throw(at, true);
      },
      space: (at) => {
        this._fire.aimAt(at.x, at.y, false);
        this._throw(at);
      },
    });
  }

  private _plan(cursor: { x: number; y: number }) {
    const m = this._fire.host.muzzle();
    // The mouse's magnet: a cursor near a target aims at it, led for its motion (`mouseMagnet`).
    const at = mouseMagnet(cursor, this._fire.host.assistTargets(), this._keep);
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

  /**
   * One throw at a stage point once the pouch has refilled: a quick lob landing on the ring. An automatic one does not
   * count as a press for the tempo. A click is never lost (`keep`): one during the reload throws the moment it is full.
   */
  private _throw(at: { x: number; y: number }, automatic = false, keep = false): void {
    // A press on the grass aims at nothing: a newcomer's goes to the creature the clicking hand is on.
    const to = aimsAtStage(at, this._fire.host.muzzle()) ? at : deskClickSpot();
    if (to) this._fire.reload.request(() => this._lob(to, automatic), keep);
  }

  private _lob(at: { x: number; y: number }, automatic: boolean): void {
    const { lp, power } = this._plan(at);
    // A click is a quick lob: the bombs of a light pull, smaller (a drag-back is the strong throw).
    const skill = skillOn();
    const size = skill ? SHOT.lobSize : clickSize(power);
    const forgiving = this._fire.shots < CTL.forgivingShots;
    const burstPower = skill ? SHOT.lobPower : power;
    this._last = this._scene.time.now;
    if (lp.locks.length > 0) this._line.fired();
    this._auto.thrown();
    lessonClick(at);
    // The same bombs the sling would send: a burst's after their gaps, a volley's each to its ring.
    const how = { forgiving, size, shot: LOB, burstPower };
    const release = (): void =>
      throwRelease(this._scene, this._fire, lp, this._fire.launcher, power, how);
    // The demonstration shot is the game's own: it never tells Poki that play began.
    if (automatic) automaticShot(release);
    else release();
    this._sling.twang(lp.plan.angle, power);
    if (!automatic) this._scene.input.emit('ctlrelease');
  }

  update(dtMs: number): void {
    this._clock += dtMs;
    this._press.update();
    this._help.update();
    this._sling.update(dtMs);
    const p = this._scene.input.activePointer;
    // No ring until the mouse has actually moved over the page, and none over a win.
    if (winShown() || p.wasTouch || this._sling.dragging || p.moveTime === 0) return this._hide();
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
    this._fan.show(lp.rings, lp.plan.preview.hit !== null, 0.7, lp.marks);
    const now = this._scene.time.now;
    // A held button (still or swept) throws at the cursor each time the pouch is full again.
    if (this._press.holding && holdDue(now, this._last, this._fire.reload.ready(now))) {
      return this._throw(at);
    }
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

  /** A press the band strip took became a drag: the sling's pull, as a drag anywhere else is. */
  begin(p: Phaser.Input.Pointer, anchor?: { x: number; y: number }, downAt?: number): void {
    this._sling.begin(p, anchor, downAt);
  }

  /** The watchdog reaches the press split and the sling's drag-back alike. */
  watchdog(now: number, down: (id: number) => boolean, maxAgeMs?: number): void {
    this._press.watchdog(now, down, maxAgeMs);
    this._sling.watchdog(now, down, maxAgeMs);
  }

  launcherChanged(): void {
    this._sling.launcherChanged();
  }

  /** The crosshair is the OS cursor, so the scene draws none. */
  cross(): boolean {
    return false;
  }

  destroy(): void {
    this._press.destroy();
    this._help.destroy();
    this._auto.destroy();
    this._sling.destroy();
    this._line.destroy();
    this._fan.destroy();
    // The scene hides the OS cursor for the schemes that draw their own crosshair.
    this._scene.input.setDefaultCursor('none');
  }
}
