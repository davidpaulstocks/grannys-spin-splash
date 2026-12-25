/** The blaster's control scheme, chosen at start (a `?ctl=` link or the device) and swappable live in a test build opened with `?ctlbtn=1`. */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { pageSearch, TEST_LINKS_ENABLED } from '../../../systems/testSave';
import type { CarnivalFire } from '../CarnivalFire';
import { CtlSwitch } from './CtlSwitch';
import { FlickControl } from './FlickControl';
import { SlingControl } from './SlingControl';
import { MouseControl } from './MouseControl';
import { StickControl } from './StickControl';
import { TapControl } from './TapControl';
import { pressClock } from './pressWatch';
import { sweepClaims, type Scheme } from './schemeTypes';
import { CTL_STORAGE_KEY, chooseVariant, ctlButtonWanted, type CtlVariant } from './variant';

function stored(): string | null {
  try {
    return window.sessionStorage.getItem(CTL_STORAGE_KEY);
  } catch {
    return null;
  }
}

function build(v: CtlVariant, scene: Phaser.Scene, fire: CarnivalFire): Scheme {
  if (v === 'sling') return new SlingControl(scene, fire);
  if (v === 'flick') return new FlickControl(scene, fire);
  if (v === 'point') return new MouseControl(scene, fire);
  if (v === 'stick') return new StickControl(scene, fire);
  return new TapControl(scene, fire);
}

export class ControlScheme {
  private _impl: Scheme;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fire: CarnivalFire,
    private _variant: CtlVariant,
  ) {
    this._impl = build(_variant, _scene, _fire);
    const tick = (_t: number, dt: number): void => {
      this._impl.update?.(dt);
      this.guard();
    };
    // Back from a pause (the Line-Up, the pause card): a release made while paused was never heard here.
    const resumed = (): void => this.guard(0);
    _scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
    _scene.events.on(Phaser.Scenes.Events.RESUME, resumed);
    _scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      _scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
      _scene.events.off(Phaser.Scenes.Events.RESUME, resumed);
      this._impl.destroy();
    });
  }

  get variant(): CtlVariant {
    return this._variant;
  }

  /** Swaps the scheme now (a test build's corner button). */
  setVariant(v: CtlVariant): void {
    if (v === this._variant) return;
    this._impl.destroy();
    this._variant = v;
    this._impl = build(v, this._scene, this._fire);
    try {
      window.sessionStorage.setItem(CTL_STORAGE_KEY, v);
    } catch {
      /* private mode: the pick is just not remembered */
    }
  }

  /** Whether the scene's crosshair shows. */
  showCross(moved: boolean, touch: boolean): boolean {
    return this._impl.cross(moved, touch);
  }

  /**
   * The press watchdog (`pressWatch.ts`): every claim and press whose pointer has been up for
   * `maxAgeMs` (default 3 s; 0 after a pause) with no release heard is let go, so a lost release can
   * never leave the blaster deaf.
   */
  guard(maxAgeMs?: number): void {
    const pointers = this._scene.input.manager.pointers;
    const down = (id: number): boolean => pointers.some((p) => p.id === id && p.isDown);
    const now = pressClock();
    sweepClaims(now, down, maxAgeMs);
    this._impl.watchdog?.(now, down, maxAgeMs);
  }

  /** The launcher in her hands changed (a purchase, the Line-Up): a press under way is read afresh. */
  launcherChanged(): void {
    this._impl.launcherChanged?.();
  }

  /** A press the band strip took became a drag: the scheme reads it as a pull from `anchor`; false when it has no pull. */
  beginPull(p: Phaser.Input.Pointer, anchor: { x: number; y: number }, downAt: number): boolean {
    if (!this._impl.begin) return false;
    this._impl.begin(p, anchor, downAt);
    return true;
  }

  /** Granny's hands were hit: a shot being readied is dropped. */
  drop(): void {
    this._impl.drop?.();
  }
}

/** Builds the scheme the player gets (and, with `?ctlbtn=1` in a test build, the corner switch). */
export function createControls(scene: Phaser.Scene, fire: CarnivalFire): ControlScheme {
  const variant = chooseVariant({
    links: TEST_LINKS_ENABLED,
    search: pageSearch(),
    stored: stored(),
    touch: LOW_POWER,
  });
  const scheme = new ControlScheme(scene, fire, variant);
  // The corner switch is a developer's tool: hidden everywhere unless `?ctlbtn=1`.
  if (ctlButtonWanted(TEST_LINKS_ENABLED, pageSearch()))
    new CtlSwitch(
      scene,
      () => scheme.variant,
      (v) => scheme.setVariant(v),
    );
  return scheme;
}
