/** The bandleader just freed: it pops up beside the place the bus is leaving, waves, then hops aboard the bus. */

import type Phaser from 'phaser';

import { bandleaderFor } from '../../../entities/bandleader/bandleader.data';
import { EASE } from '../../../utils/tween';
import type { Point } from '../../map/mapRules';
import { BUS_MAP, LEADER } from './busMap.data';
import type { BusRoute } from './busMapRoute';
import type { MapBus } from './MapBus';

/** A unit vector pointing away from the road's start (so the bandleader stands on the side the bus is not). */
function awayFromRoad(route: BusRoute): Point {
  const dx = route.start.x - route.fromLandmark.x;
  const dy = route.start.y - route.fromLandmark.y;
  const d = Math.max(1, Math.hypot(dx, dy));
  return { x: -dx / d, y: -dy / d };
}

/** Pops the bandleader of `placeId` up beside its landmark, waving; null when its picture is not loaded. */
export function popLeader(
  scene: Phaser.Scene,
  parent: Phaser.GameObjects.Container,
  route: BusRoute,
  placeId: string,
): Phaser.GameObjects.Image | null {
  const key = bandleaderFor(placeId)?.spriteKey;
  if (!key || !scene.textures.exists(key)) return null;
  const from = route.fromLandmark;
  const away = awayFromRoad(route);
  const leader = scene.add
    .image(from.x + away.x * LEADER.beside, from.y + away.y * LEADER.beside + 30, key)
    .setOrigin(0.5, 1);
  const size = LEADER.height / leader.height;
  leader.setScale(0);
  parent.add(leader);
  scene.tweens.add({
    targets: leader,
    scale: size,
    duration: LEADER.popMs,
    ease: EASE.bouncy,
    onComplete: () =>
      scene.tweens.add({
        targets: leader,
        angle: { from: -LEADER.waveDeg, to: LEADER.waveDeg },
        duration: LEADER.waveMs,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.InOut',
      }),
  });
  return leader;
}

/** The bandleader hops on to the (moving) bus; the bus then shows it among its riders. Without a bandleader its rider simply appears. */
export function hopLeaderAboard(
  scene: Phaser.Scene,
  leader: Phaser.GameObjects.Image | null,
  bus: MapBus,
): void {
  if (!leader) {
    bus.newest?.setVisible(true);
    return;
  }
  scene.tweens.killTweensOf(leader);
  const from = { x: leader.x, y: leader.y, s: leader.scaleX };
  const hop = { v: 0 };
  scene.tweens.add({
    targets: hop,
    v: 1,
    duration: LEADER.hopMs,
    ease: 'Sine.InOut',
    onUpdate: () => {
      const at = bus.position;
      const target = { x: at.x, y: at.y - BUS_MAP.widthSideways * 0.4 };
      leader.setPosition(
        from.x + (target.x - from.x) * hop.v,
        from.y + (target.y - from.y) * hop.v - Math.sin(hop.v * Math.PI) * LEADER.height * 0.5,
      );
      leader.setScale(from.s * (1 - hop.v * 0.85)).setAngle(leader.angle * (1 - hop.v));
    },
    onComplete: () => {
      leader.destroy();
      const rider = bus.newest;
      if (!rider) return;
      const rest = rider.scaleX;
      rider.setVisible(true).setScale(0);
      scene.tweens.add({ targets: rider, scale: rest, duration: 220, ease: EASE.bouncy });
    },
  });
}
