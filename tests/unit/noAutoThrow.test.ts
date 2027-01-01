import { describe, expect, it } from 'vitest';

import { ASSIST_SHOTS_ON } from '../../src/scenes/carnival/deskfirst/deskfirst.data';
import { DEMO_SHOT_ON } from '../../src/scenes/carnival/controls/desktopRules';
import { FINALE_CLEAR } from '../../src/scenes/carnival/finale/finale.data';
import { IDLE_AUTO_SHOT } from '../../src/scenes/carnival/idle/idle.data';
import { resolveAutofireArm } from '../../src/systems/btFactors';

describe("a throw is always the player's own (owner, 2026-12-31)", () => {
  it('no game-made throw is switched on: idle lure, first-move demo, finale auto-throw, mouse auto-fire, desktop assist', () => {
    expect(IDLE_AUTO_SHOT).toBe(false);
    expect(DEMO_SHOT_ON).toBe(false);
    expect(ASSIST_SHOTS_ON).toBe(false);
    expect(FINALE_CLEAR.autoThrow).toBe(false);
    expect(resolveAutofireArm('', true)).toBe('off');
  });
});

import { releaseCancelled } from '../../src/scenes/carnival/controls/pressWatch';

describe('a cancelled touch throws nothing', () => {
  it('reads the browser cancelling a touch', () => {
    expect(releaseCancelled({ event: { type: 'touchcancel' } })).toBe(true);
    expect(releaseCancelled({ event: { type: 'pointercancel' } })).toBe(true);
    expect(releaseCancelled({ event: { type: 'touchend' } })).toBe(false);
    expect(releaseCancelled({ event: null })).toBe(false);
  });
});
