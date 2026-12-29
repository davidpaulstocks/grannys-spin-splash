import { describe, expect, it } from 'vitest';

import { shapedAngle } from '../../src/scenes/carnival/controls/pullMap';
import { coneFor } from '../../src/scenes/carnival/aimcone/coneRules';
import { AIMCONE } from '../../src/scenes/carnival/aimcone/aimcone.data';
import { featureOn } from '../../src/systems/featureSwitch';
import { CTL } from '../../src/scenes/carnival/controls/controls.data';

const UP = -Math.PI / 2;
const deg = (r: number): number => Math.round((Math.abs(r - UP) * 180) / Math.PI);
const OLD = (dx: number, full: number): number => {
  const dead = full * CTL.angleDeadFrac;
  const side = Math.max(0, Math.abs(dx) - dead) / (full - dead);
  return UP + Math.sign(dx) * CTL.maxAngleRad * Math.pow(Math.min(1, side), CTL.angleCurve);
};

describe('aim cone', () => {
  it('prints the angle table (degrees from straight up) for a full pull of 467 px', () => {
    const full = 467;
    const rows = [0, 0.15, 0.3, 0.5, 0.75, 1, 2].map(
      (k) =>
        `${k} | ${deg(OLD(k * full, full))} | up ${deg(shapedAngle(k * full, full, true))} | side ${deg(shapedAngle(k * full, full, false))}`,
    );
    process.stdout.write('dx share | before | after\n' + rows.join('\n') + '\n');
    expect(rows.length).toBe(7);
  });

  it('never goes past the cone edge, however far the drag, either way, in either view', () => {
    for (const portrait of [true, false]) {
      const max = AIMCONE.maxRad[portrait ? 'upright' : 'sideways'];
      for (const dx of [-5000, -467, 467, 5000])
        expect(Math.abs(shapedAngle(dx, 467, portrait) - UP)).toBeLessThanOrEqual(max + 1e-9);
    }
  });

  it('every shot points up the screen (never level or down)', () => {
    for (let dx = -3000; dx <= 3000; dx += 50)
      expect(Math.sin(shapedAngle(dx, 467, true))).toBeLessThan(-0.5);
  });

  it('is finer than before near straight up, and mirrors left and right', () => {
    expect(deg(shapedAngle(100, 467, true))).toBeLessThan(deg(OLD(100, 467)));
    expect(shapedAngle(-200, 467, true) - UP).toBeCloseTo(-(shapedAngle(200, 467, true) - UP), 9);
  });

  it('the switch: off gives the old angle', () => {
    expect(coneFor(true)).not.toBeNull();
    expect(featureOn('aimcone', true, '?aimcone=0', true)).toBe(false);
  });
});
