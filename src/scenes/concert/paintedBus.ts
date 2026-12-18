/**
 * The painted tour bus: helpers and Granny stand on the open top deck behind the body picture (its deck
 * side hides their legs), the body over them, and the one wheel picture laid over each painted wheel and
 * turned as the bus moves.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { bandleaderFor } from '../../entities/bandleader/bandleader.data';
import { DEFAULT_GRANNY_ID } from '../../entities/granny/granny.data';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import type { SaveData } from '../../types/save';
import { view } from '../../utils/view';
import { BUS, PAINTED_BUS, PAINTED_BUS_ANCHORS as A } from './bus.data';
import { PAINTED_BUS_ART } from './busArt';
import { isComplete } from './concertState';

/** How wide the painted bus is on screen: a little narrower upright. */
export function paintedBusWidth(): number {
  return view.portrait ? PAINTED_BUS.widthUpright : PAINTED_BUS.width;
}

/** The freed bandleaders' picture keys, oldest first, at most `max`, only those loaded. */
function freedKeys(scene: Phaser.Scene, save: SaveData, max: number): string[] {
  return MAP_PLACES.filter((p) => isComplete(save, p.id))
    .map((p) => bandleaderFor(p.id)?.spriteKey)
    .filter((k): k is string => k !== undefined && scene.textures.exists(k))
    .slice(-max);
}

/**
 * Builds the painted bus in a container whose origin is the bottom of its wheels, at the middle of
 * its width. Returns the container and the pieces that bob.
 */
export function buildPaintedBus(
  scene: Phaser.Scene,
  save: SaveData,
  x: number,
  groundY: number,
): Phaser.GameObjects.Container {
  const s = paintedBusWidth() / A.width;
  const bottom = A.wheels[0].y + A.wheels[0].r;
  /** Picture pixels (of the body) to container pixels: the origin is the body's middle, at wheel-bottom height. */
  const px = (v: number): number => (v - A.width / 2) * s;
  const py = (v: number): number => (v - bottom) * s;
  const body = scene.add.image(px(A.width / 2), py(A.height / 2), PAINTED_BUS_ART.body.key);
  body.setScale(s);

  const riderH = A.height * s * PAINTED_BUS.riderHeight;
  const feetY = py(A.deckRimY) + riderH * PAINTED_BUS.riderFeetBelowRim;
  const rider = (key: string, at: number): Phaser.GameObjects.Image => {
    const img = scene.add.image(px(at), feetY, key).setOrigin(0.5, 1);
    return img.setScale(riderH / img.height);
  };
  const riders: Phaser.GameObjects.Image[] = [];
  // Granny stands at the front (right) of the deck, the newest helpers behind her.
  const chosen = SPRITE_KEYS.grannyPose(save.selectedGrannyId, 'front');
  const grannyKey = scene.textures.exists(chosen)
    ? chosen
    : SPRITE_KEYS.grannyPose(DEFAULT_GRANNY_ID, 'front');
  const helpers = freedKeys(scene, save, PAINTED_BUS.helpersMax).reverse();
  const slots = helpers.length + 1;
  const gap = slots > 1 ? (A.deckSpan.x1 - A.deckSpan.x0) / (slots - 1) : 0;
  if (scene.textures.exists(grannyKey)) riders.push(rider(grannyKey, A.deckSpan.x1));
  helpers.forEach((key, i) => riders.push(rider(key, A.deckSpan.x1 - gap * (i + 1))));
  riders.forEach((r, i) => {
    scene.tweens.add({
      targets: r,
      y: `-=${PAINTED_BUS.riderBobPx}`,
      duration: PAINTED_BUS.riderBobMs,
      delay: i * PAINTED_BUS.riderBobGapMs,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  });

  const wheels = A.wheels.map((w) => {
    const img = scene.add.image(px(w.x), py(w.y), PAINTED_BUS_ART.wheel.key);
    return img.setScale((w.r * 2 * PAINTED_BUS.wheelMargin * s) / img.width);
  });
  const bus = scene.add.container(x, groundY, [...riders, body, ...wheels]);
  // The wheels turn with the distance driven.
  let lastX = x;
  const turn = (): void => {
    const dx = bus.x - lastX;
    lastX = bus.x;
    const turnBy = dx / (A.wheels[0].r * s);
    wheels.forEach((w) => (w.rotation += turnBy));
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, turn);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
    scene.events.off(Phaser.Scenes.Events.UPDATE, turn),
  );
  // The whole bus bobs a little as it drives.
  scene.tweens.add({
    targets: bus,
    y: `-=${BUS.bobPx}`,
    duration: BUS.bobMs,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.InOut',
  });
  return bus;
}
