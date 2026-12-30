/** The throw and the touch for a Carnival scene (one line in `btHook.ts`, after the one bomb): the grip under a finger, the brackets on the creature a tap will take, the kick and the burst of the release, and what the bomb leaves behind it. */

import Phaser from 'phaser';

import { playSlingCreak } from '../../../../audio/SFX';
import { setDebugHook } from '../../../../utils/debugHook';
import type { Bolt } from '../../controls/fire.types';
import { isClaimed } from '../../controls/schemeTypes';
import { depthFire } from '../../depthfire/DepthFire';
import { recoilSeam } from '../../onebomb/recoil';
import { oneBombNow } from '../../onebomb/onebombRules';
import { drawRadius } from '../../projlook/lookRules';
import type { ScenePieces } from '../../sceneHosts';
import { tapPick } from '../../touchfix/tapRules';
import { chainFeelOn } from '../streakRules';
import { STREAK_BOMB } from '../streakLook.data';
import { BombTrail } from './BombTrail';
import { MuzzleBurst } from './MuzzleBurst';
import { shownBomb } from './shownBomb';
import { TapBrackets } from './TapBrackets';
import { KICK } from './throw.data';
import { bombFeelOn, gripAt, kickAt, kickOf } from './throwRules';

/** The scene's own piece this reads (protected there). */
interface Probe {
  _pieces(): ScenePieces;
}

/** Behind the play: the burst's picture is fetched this long after the scene opens. */
const FETCH_MS = 1500;

export function attachThrowFeel(scene: Phaser.Scene): void {
  if (!oneBombNow() || !(bombFeelOn() || chainFeelOn())) return;
  const p = (scene as unknown as Probe)._pieces();
  const on = bombFeelOn();
  const trail = new BombTrail(scene, on);
  const burst = new MuzzleBurst(scene);
  const brackets = new TapBrackets(scene);
  if (on) scene.time.delayedCall(FETCH_MS, () => burst.fetch());
  let gripMs = Infinity;
  let kickMs = Infinity;
  let kick = 0;
  let shots = 0;
  let of: Bolt | null = null;
  let start = { x: 0, y: 0, far: 1 };
  if (on) recoilSeam.px = () => gripAt(gripMs) + kickAt(kickMs) * kick * KICK.px;

  const down = (ptr: Phaser.Input.Pointer): void => {
    if (!on || isClaimed(ptr.id) || p.state.mode !== 'play') return;
    gripMs = 0;
    if (!ptr.wasTouch) return;
    const host = p.fire().host;
    const { id } = tapPick({ x: ptr.worldX, y: ptr.worldY }, host.assistTargets());
    const h = id === null ? undefined : host.hittables().find((v) => v.id === id);
    if (!h) return;
    brackets.show(h.x, h.y, h.r);
    playSlingCreak(8);
  };

  const thrown = (b: Bolt): void => {
    of = b;
    trail.launch();
    start = { x: b.x, y: b.y, far: Math.max(1, b.left) };
    if (!on) return;
    const f = depthFire.live?.flights.get(b);
    kick = kickOf(f?.power ?? null);
    kickMs = 0;
    const m = p.fire().host.muzzle();
    // It leaves up its arc, not along the ground.
    const rise = depthFire.live?.slope(b) ?? 0;
    const way = Math.atan2(Math.sin(b.angle) - rise, Math.cos(b.angle));
    burst.show(m.x, m.y, way, f?.power ?? 0, p.fire().bombTint);
  };

  const follow = (b: Bolt): void => {
    const live = depthFire.live;
    const r = shownBomb(drawRadius(b.size) * (live?.scale(b) ?? 1));
    const gone = Math.hypot(b.x - start.x, b.y - start.y);
    trail.follow(
      {
        x: b.img.x,
        y: b.img.y,
        r,
        p: gone / Math.max(1, gone + b.left),
        floor: live?.shadow(b, 1)?.y ?? Infinity,
      },
      p.fire().bombTint,
      chainFeelOn() && p.combo.chain >= STREAK_BOMB.rainbowFrom,
    );
  };

  const after = (_t: number, dt: number): void => {
    gripMs += dt;
    kickMs += dt;
    const b = p.fire()._bolts.find((v) => v.alive && !v.held) ?? null;
    const n = p.fire().shots;
    if (b && n > shots) thrown(b);
    if (n > shots && !b) of = null;
    if (b || n < shots) shots = n;
    if (b && b === of) follow(b);
    trail.update(dt);
    burst.update(dt);
    brackets.update(dt);
  };
  const E = Phaser.Scenes.Events;
  scene.input.on('pointerdown', down);
  scene.events.on(E.POST_UPDATE, after);
  scene.events.once(E.SHUTDOWN, () => {
    scene.input.off('pointerdown', down);
    scene.events.off(E.POST_UPDATE, after);
    trail.destroy();
    burst.destroy();
    brackets.destroy();
  });
  setDebugHook('__throwfeel', () => ({
    grip: gripAt(gripMs),
    kick: kickAt(kickMs) * kick * KICK.px,
    brackets: brackets.shown,
  }));
}
