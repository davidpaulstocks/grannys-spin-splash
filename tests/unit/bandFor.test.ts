import { describe, expect, it } from 'vitest';

import { LAUNCHER_CATALOG } from '../../src/scenes/carnival/launchers/catalogRules';
import { ENGINES } from '../../src/scenes/carnival/launchers/engine.data';
import { bandFor } from '../../src/scenes/carnival/rig/band/bandFor';
import { ELASTIC, TETHER_LOOK } from '../../src/scenes/carnival/rig/band/tether.data';

describe("a launcher's band with the eng arm", () => {
  it('keeps its own material and colours: the same style with the arm on as off, for every launcher', () => {
    for (const r of LAUNCHER_CATALOG)
      expect(bandFor(r.id, true).style, r.id).toEqual(bandFor(r.id, false).style);
  });

  it("takes only its engine's geometry from the arm", () => {
    for (const r of LAUNCHER_CATALOG) {
      expect(bandFor(r.id, false).tether, r.id).toBe(ELASTIC);
      expect(bandFor(r.id, true).tether, r.id).toBe(TETHER_LOOK[ENGINES[r.engine].tether]);
    }
  });

  it("Knight's Lance keeps its gold chain, laid as a ballista's heavy line", () => {
    const off = bandFor('knights_lance', false);
    const on = bandFor('knights_lance', true);
    expect(on.style.kind).toBe(off.style.kind);
    expect(on.style.kind).toBe('chain');
    expect(on.tether).toBe(TETHER_LOOK.rope);
    expect(on.tether.thick).toBeGreaterThan(1);
  });
});
