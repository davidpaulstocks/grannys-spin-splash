/** The Show's trigger and feel, built together (report D1 and D3): pressure, the FIRE button, the aim line and the hit chain. */

import type Phaser from 'phaser';

import type { GunDef } from '../../../entities/gun/gun.types';
import type { Spinner } from '../../../entities/spinner/Spinner';
import type { WorldDef } from '../../../entities/world/world.types';
import { controlUsed, surgeStarted } from '../../../systems/funnel';
import type { InputManager } from '../../../systems/InputManager';
import { ShowJuice } from '../juice/ShowJuice';
import type { ShowPay } from '../ShowPay';
import { fullBand, visitorScale } from '../showRules';
import { AimDial } from './AimDial';
import { AimLine } from './AimLine';
import { FireButton } from './FireButton';
import { Pressure } from './Pressure';

export interface ControlsConfig {
  readonly scene: Phaser.Scene;
  readonly input: InputManager;
  readonly pay: ShowPay;
  readonly world: WorldDef;
  readonly gun: GunDef;
  readonly spinners: () => readonly Spinner[];
  /** Where the hand (crosshair) is, or null before it has moved. */
  readonly hand: () => { readonly x: number; readonly y: number } | null;
  /** Where the water leaves the blaster (for the aim dial). */
  readonly nozzle: () => { readonly x: number; readonly y: number };
  /** A press: blast at the aim. */
  readonly blast: () => void;
}

export interface Controls {
  readonly pressure: Pressure;
  readonly juice: ShowJuice;
  readonly fireButton: FireButton;
  readonly aimLine: AimLine;
}

/** Builds the controls and wires a press anywhere (click, finger, Space or the button) to pressure and a blast. */
export function buildControls(c: ControlsConfig): Controls {
  const { scene, input } = c;
  const pressure = new Pressure(() => {
    surgeStarted();
    scene.cameras.main.shake(120, 0.005);
  });
  const juice = new ShowJuice({
    scene,
    pay: c.pay,
    third: visitorScale(fullBand(c.world), c.gun.coinBoost),
    seatOf: (spinner) => c.spinners().indexOf(spinner),
    hand: c.hand,
  });
  let reported = false;
  const report = (how: 'wall' | 'button'): void => {
    if (reported) return;
    reported = true;
    controlUsed(how, true);
  };
  input.on('blast', () => {
    report('wall');
    pressure.press();
    c.blast();
  });
  const fireButton = new FireButton({
    scene,
    input,
    pressure,
    onPress: () => {
      report('button');
      c.blast();
    },
  });
  const aimLine = new AimLine(scene);
  new AimDial({ scene, input, nozzle: c.nozzle });
  scene.events.once('shutdown', () => {
    aimLine.destroy();
    juice.destroy();
  });
  return { pressure, juice, fireButton, aimLine };
}
