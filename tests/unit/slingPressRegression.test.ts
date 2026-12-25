/**
 * The owner, 2026-12-23: on his phone, after a launcher was delivered, "tap, tap, tap, nothing
 * happens". The sling follows one pointer from its press to its release; when the release is never
 * heard (the scene paused under the finger, a layer above took it) every later press used to be
 * ignored, and a purchase swaps the launcher under a press in progress. These drive the real
 * `SlingControl` with a stand-in scene (its drawing parts mocked) and assert the next press throws.
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/audio/SFX', () => ({
  playSlingTwang: () => undefined,
  playSlingCreak: () => undefined,
  playSlingReady: () => undefined,
}));
vi.mock('../../src/config', () => ({ LOW_POWER: true }));
vi.mock('../../src/scenes/carnival/controls/PreviewLine', () => ({
  PreviewLine: class {
    look(): void {
      /* drawn nowhere in a test */
    }
    show(): void {
      /* drawn nowhere in a test */
    }
    hide(): void {
      /* drawn nowhere in a test */
    }
    fired(): void {
      /* drawn nowhere in a test */
    }
    destroy(): void {
      /* drawn nowhere in a test */
    }
  },
}));
// The charged blast's pictures need a real canvas; its rules are tested in chargeRules.test.ts.
vi.mock('../../src/scenes/carnival/charge/ChargeHook', () => ({
  ChargeHook: class {
    feed(): void {
      /* no pressure in a test */
    }
    shake(p: { x: number; y: number }): { x: number; y: number } {
      return p;
    }
    release(): boolean {
      return false;
    }
    destroy(): void {
      /* nothing made */
    }
  },
}));
vi.mock('../../src/scenes/carnival/controls/SlingBand', () => ({
  SlingBand: class {
    idle(): void {
      /* drawn nowhere in a test */
    }
    show(): { x: number; y: number } {
      return { x: 0, y: 0 };
    }
    hide(): void {
      /* drawn nowhere in a test */
    }
    release(): void {
      /* drawn nowhere in a test */
    }
    destroy(): void {
      /* drawn nowhere in a test */
    }
  },
}));
vi.mock('../../src/scenes/carnival/launchers/FanRings', () => ({
  FanRings: class {
    show(): void {
      /* drawn nowhere in a test */
    }
    hide(): void {
      /* drawn nowhere in a test */
    }
    destroy(): void {
      /* drawn nowhere in a test */
    }
  },
}));
vi.mock('../../src/scenes/carnival/launchers/planLaunch', () => ({
  planLaunch: (_h: unknown, _s: number, angle: number) => ({
    point: { x: 640, y: 200 },
    plan: { angle, fixed: false, cageOnly: false, preview: { hit: null }, lock: null },
    spread: [0],
    locks: [],
    points: [],
    end: { x: 640, y: 200 },
    endRadius: 10,
    rings: [],
  }),
}));

import { SlingControl } from '../../src/scenes/carnival/controls/SlingControl';
import { PRESS_STALE_MS } from '../../src/scenes/carnival/controls/pressWatch';
import { launcherFor } from '../../src/scenes/carnival/launchers/launcherRules';
import type { CarnivalFire } from '../../src/scenes/carnival/CarnivalFire';
import type Phaser from 'phaser';

type Handler = (p: FakePointer) => void;
interface FakePointer {
  id: number;
  worldX: number;
  worldY: number;
  wasTouch: boolean;
}

function rig() {
  const handlers = new Map<string, Handler[]>();
  const time = { now: 1000 };
  const scene = {
    time,
    input: {
      on: (ev: string, f: Handler) => handlers.set(ev, [...(handlers.get(ev) ?? []), f]),
      off: (ev: string, f: Handler) =>
        handlers.set(
          ev,
          (handlers.get(ev) ?? []).filter((g) => g !== f),
        ),
      emit: () => true,
    },
    cameras: { main: { shake: () => undefined } },
  };
  const thrown = { taps: 0, releases: 0 };
  const fire = {
    host: { muzzle: () => ({ x: 640, y: 650 }), pull: () => undefined, forks: () => null },
    launcher: launcherFor({ id: 'shark_soaker', rarityRank: 0, powerRating: 200 }),
    shots: 10,
    water: null,
    bombTint: 0,
    touch: true,
    aimAt: () => undefined,
    fireNow: () => void thrown.taps++,
    shootAt: () => void thrown.releases++,
    // The reload is the skill pass's (tested in carnivalSkill.test.ts): here every throw leaves at once.
    reload: { request: (fn: () => void) => fn(), now: () => 0 },
  };
  const sling = new SlingControl(scene as unknown as Phaser.Scene, fire as unknown as CarnivalFire);
  const send = (ev: string, p: FakePointer): void => (handlers.get(ev) ?? []).forEach((f) => f(p));
  const pt = (id: number, x = 640, y = 300): FakePointer => ({
    id,
    worldX: x,
    worldY: y,
    wasTouch: true,
  });
  const tap = (id: number): number => {
    const before = thrown.taps + thrown.releases;
    send('pointerdown', pt(id));
    send('pointerup', pt(id));
    return thrown.taps + thrown.releases - before;
  };
  return { sling, send, pt, tap, thrown, time };
}

describe('sling presses around a launcher purchase', () => {
  let r: ReturnType<typeof rig>;
  beforeEach(() => {
    r = rig();
  });

  it('a purchase mid-press: the drag-back still throws on release, and the next press throws', () => {
    r.send('pointerdown', r.pt(1, 640, 650));
    r.send('pointermove', r.pt(1, 640, 800));
    r.sling.update(16);
    // The shop's purchase lands while the finger is down: the launcher in her hands changes.
    r.sling.launcherChanged();
    r.sling.update(16);
    r.send('pointerup', r.pt(1, 640, 800));
    expect(r.thrown.releases).toBe(1);
    expect(r.sling.dragging).toBe(false);
    expect(r.tap(1)).toBe(1);
  });

  it('a press whose release was never heard is let go by the watchdog, and the next press throws', () => {
    r.send('pointerdown', r.pt(1));
    // The release went to a paused scene: the sling still follows pointer 1, so pointer 2 is ignored.
    expect(r.tap(2)).toBe(0);
    const t = performance.now();
    r.sling.watchdog(t + PRESS_STALE_MS + 1, () => false);
    expect(r.sling.dragging).toBe(false);
    expect(r.tap(2)).toBe(1);
  });

  it('after a pause the lost press is let go at once', () => {
    r.send('pointerdown', r.pt(1));
    r.sling.watchdog(performance.now(), () => false, 0);
    expect(r.tap(1)).toBe(1);
  });

  it('the watchdog never takes a finger that is still down', () => {
    r.send('pointerdown', r.pt(1, 640, 650));
    r.send('pointermove', r.pt(1, 640, 800));
    r.sling.update(16);
    r.sling.watchdog(performance.now() + 60_000, (id) => id === 1);
    expect(r.sling.dragging).toBe(true);
    r.send('pointerup', r.pt(1, 640, 800));
    expect(r.thrown.releases).toBe(1);
  });
});
