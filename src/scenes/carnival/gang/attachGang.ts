/** Puts the gang's look on for a Carnival scene (one line in `btHook.ts`): the brow and neckerchief of every member in play. Nothing for a place with no gang. */

import Phaser from 'phaser';

import { setDebugHook } from '../../../utils/debugHook';
import type { ScenePieces } from '../sceneHosts';
import { cast2For, setGuardPlace } from '../cast2/castGuard';
import { CastDizzy } from '../cast2/CastDizzy';
import { CastGlow } from '../cast2/CastGlow';
import { GangMarks } from './GangMarks';
import { gangFor } from './gangSwitch';

interface Probe {
  _pieces(): ScenePieces;
}

export function attachGang(scene: Phaser.Scene): void {
  const p = (scene as unknown as Probe)._pieces();
  if (!gangFor(p.placeId)) return;
  setGuardPlace(p.placeId);
  const marks = new GangMarks(scene, p.placeId);
  const glow = cast2For(p.placeId) ? new CastGlow(scene) : null;
  const dizzy = cast2For(p.placeId) ? new CastDizzy(scene) : null;
  const onUpdate = (): void => {
    marks.update(p.field().list);
    glow?.update(p.field().list);
    dizzy?.update(p.field().list, scene.game.loop.delta);
  };
  scene.events.on(Phaser.Scenes.Events.POST_UPDATE, onUpdate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.POST_UPDATE, onUpdate);
    marks.destroy();
    glow?.destroy();
    dizzy?.destroy();
    setGuardPlace(null);
  });
  setDebugHook('__gang', () => ({
    members: p
      .field()
      .list.filter((t) => t.alive && (t.def.id.startsWith('gang_') || t.def.id.startsWith('wk_')))
      .map((t) => ({ id: t.def.id, hits: t.hits, hp: t.hp })),
  }));
}
