/**
 * One pointing hand at a time: while a hand that shows something urgent (the caged singer, a bomb to
 * shoot) is up, every other painted hint hand of the scene is hidden, and those hidden come back when
 * it goes. Two hands pointing at two things teach neither.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';

/** Whether a hint hand other than the caller's own is drawn now: the later one waits, so no two lessons are ever acted out together. */
export function otherHandUp(
  scene: Pick<Phaser.Scene, 'children'>,
  own: Phaser.GameObjects.GameObject | null,
): boolean {
  return scene.children.list.some((o) => {
    const i = o as Phaser.GameObjects.Image;
    return o !== own && i.visible && i.alpha > 0 && i.texture?.key === SPRITE_KEYS.hintHand;
  });
}

/** Makes `hand` the only hint hand drawn until the returned function is called (or the hand is destroyed). */
export function soloHand(scene: Phaser.Scene, hand: Phaser.GameObjects.Image): () => void {
  const hidden = new Set<Phaser.GameObjects.Image>();
  const step = (): void => {
    for (const o of scene.children.list) {
      if (!(o instanceof Phaser.GameObjects.Image) || o === hand || !o.visible) continue;
      if (o.texture.key !== SPRITE_KEYS.hintHand) continue;
      o.setVisible(false);
      hidden.add(o);
    }
  };
  const end = (): void => {
    scene.events.off(Phaser.Scenes.Events.POST_UPDATE, step);
    hand.off(Phaser.GameObjects.Events.DESTROY, end);
    for (const o of hidden) if (o.active) o.setVisible(true);
    hidden.clear();
  };
  scene.events.on(Phaser.Scenes.Events.POST_UPDATE, step);
  hand.once(Phaser.GameObjects.Events.DESTROY, end);
  return end;
}
