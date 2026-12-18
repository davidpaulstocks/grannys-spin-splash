/** The Show's trigger and feel, built together (report D1 and D3): pressure, the FIRE button, the aim line and the hit chain. */

import type Phaser from 'phaser';

import type { GunDef } from '../../../entities/gun/gun.types';
import type { Spinner } from '../../../entities/spinner/Spinner';
import type { WorldDef } from '../../../entities/world/world.types';
import { spawnSparks } from '../../../entities/waterParticle/splashVFX';
import { COLOUR } from '../../../utils/colour';
import { controlUsed, surgeStarted } from '../../../systems/funnel';
import type { InputManager } from '../../../systems/InputManager';
import { ShowJuice } from '../juice/ShowJuice';
import type { ShowPay } from '../ShowPay';
import { fullBand, visitorScale } from '../showRules';
import { KeyPad } from './KeyPad';
import { PowerBolt } from './PowerBolt';
import { AimDial } from './AimDial';
import { FireHint } from './FireHint';
import { AimLine } from './AimLine';
import { FireButton } from './FireButton';
import { Pressure } from './Pressure';
import { fireButtonShown, stickShown } from './pressureRules';

export interface ControlsConfig {
  /** The place's position on the journey: the first two have no FIRE button and no stick. */
  readonly placeIndex: number;
  readonly scene: Phaser.Scene;
  readonly input: InputManager;
  readonly pay: ShowPay;
  readonly world: WorldDef;
  readonly gun: GunDef;
  readonly spinners: () => readonly Spinner[];
  /** Where the hand (crosshair) is, or null before it has moved. */
  readonly hand: () => { readonly x: number; readonly y: number } | null;
  /** Where visitors and treats are (sweeping across one links the chain). */
  readonly visitorPoints: () => readonly { readonly x: number; readonly y: number }[];
  /** True while the trigger is held. */
  readonly firing: () => boolean;
  /** Where the water leaves the blaster (for the aim dial). */
  /** Kicks the blaster back. */
  readonly kick: () => void;
  readonly nozzle: () => { readonly x: number; readonly y: number };
  /** A player's first show: the hand teaches the button. */
  readonly firstShow: boolean;
  /** A press: blast at the aim. */
  readonly blast: () => void;
}

export interface Controls {
  readonly pressure: Pressure;
  readonly juice: ShowJuice;
  /** Null in the first places, where a press on the wall is the whole control. */
  readonly fireButton: FireButton | null;
  readonly aimLine: AimLine;
  readonly fireHint: FireHint;
}

/** Builds the controls and wires a press anywhere (click, finger, Space or the button) to pressure and a blast. */
export function buildControls(c: ControlsConfig): Controls {
  const { scene, input } = c;
  const pressure = new Pressure(() => {
    surgeStarted();
    scene.cameras.main.shake(100, 0.003);
  });
  const juice = new ShowJuice({
    scene,
    pay: c.pay,
    third: visitorScale(fullBand(c.world), c.gun.coinBoost),
    seatOf: (spinner) => c.spinners().indexOf(spinner),
    hand: c.hand,
    visitorPoints: c.visitorPoints,
    firing: c.firing,
  });
  // The nozzle flashes on every press.
  const bolt = new PowerBolt(scene);
  const flash = (): void => {
    c.kick();
    const n = c.nozzle();
    spawnSparks(scene, n.x, n.y, COLOUR.sunnyGold);
    const to = c.hand();
    if (to) bolt.fire(n, to, pressure.level, c.gun.particleColour);
  };
  let blasted = false;
  let reported = false;
  const report = (how: 'wall' | 'button'): void => {
    if (reported) return;
    reported = true;
    controlUsed(how, true);
  };
  input.on('blast', () => {
    report('wall');
    blasted = true;
    pressure.press();
    flash();
    c.blast();
  });
  const fireButton = fireButtonShown(c.placeIndex)
    ? new FireButton({
        scene,
        input,
        pressure,
        onPress: () => {
          report('button');
          flash();
          c.blast();
        },
      })
    : null;
  const aimLine = new AimLine(scene);
  if (stickShown(c.placeIndex)) {
    new AimDial({ scene, input, spinners: c.spinners, nozzle: c.nozzle });
  }
  if (fireButton) new KeyPad({ scene, input, fireAt: () => fireButton.centre });
  scene.events.once('shutdown', () => {
    aimLine.destroy();
    juice.destroy();
  });
  // Before the button exists the hand teaches tapping an instrument; after, pressing FIRE.
  const fireHint = new FireHint(
    scene,
    fireButton ? () => fireButton.centre : () => c.spinners()[0] ?? c.nozzle(),
    c.firstShow,
    () => (fireButton ? fireButton.everPressed : blasted),
  );
  return { pressure, juice, fireButton, aimLine, fireHint };
}
