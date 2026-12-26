/**
 * Starts the engagement pulse for a Carnival scene (one line in `btHook.ts`): the milestone medals, the
 * mystery presents and the friend trail, each with its own kill switch in `pulse.data.ts`. The seams the
 * blaster reads (`pulseSeam.ts`) are set while the scene lives.
 */

import Phaser from 'phaser';

import { saveManager } from '../../../systems/SaveManager';
import { TEST_LINKS_ENABLED } from '../../../systems/testSave';
import { loadPictures } from '../../../utils/onDemandArt';
import { freedInOrder } from '../bandpower/bandPowerRules';
import { lessonPackOut } from '../charge/packGuard';
import { chestSeam } from '../chest/chestSeam';
import { first10Live } from '../first10/first10State';
import { activeGolden } from '../golden/attachGolden';
import { levelBadgeUp } from '../level/levelBadgeGate';
import { pickOpen } from '../pick/offerPick';
import type { ScenePieces } from '../sceneHosts';
import { paceFor } from '../waves/placePace';
import { singerPicture } from '../win/winKeys';
import { PULSE_GIFT_ID } from './MysteryGift';
import { PulseDirector } from './PulseDirector';
import { FRIEND_TRAIL_ON, MYSTERY_GIFTS_ON, TIME_MILESTONES_ON } from './pulse.data';
import type { PulseMoment, TrailView } from './pulseRules';
import { setPulseLink } from './pulseSeam';

/** At most this many freed friends' pictures are fetched for the cameo. */
const CAMEO_PICTURES = 3;

/** The scene's fields the moment is read from (protected on the scene, so reached through a cast). */
interface Probe {
  _pieces(): ScenePieces;
  _placeId: string;
  _director: { phase: string; stage: { inRound: number; phase: string } };
  _freed: { active: boolean } | null;
}

function momentOf(probe: Probe): Omit<PulseMoment, 'gift'> {
  const p = probe._pieces();
  const s = p.state;
  const cage = p.cage();
  const golden = activeGolden();
  return {
    playing: s.mode === 'play' && s.runMs > 0 && !document.hidden,
    waves: probe._director.phase === 'waves',
    opening: first10Live(),
    boss: p.boss() !== null,
    cage: !!cage && (cage.active || cage.final),
    levelBadge: levelBadgeUp(),
    pick: pickOpen(),
    chest: chestSeam.cardsFrom !== null,
    lessonPack: lessonPackOut(),
    frenzy: golden?.frenzy.active ?? false,
    held: s.coldOpenHolds || (probe._freed?.active ?? false),
    golden: !!golden?.live,
    banner: probe._director.stage.phase === 'intro' || probe._director.stage.phase === 'clear',
  };
}

function trailOf(probe: Probe): TrailView & { visible: boolean } {
  const p = probe._pieces();
  const d = probe._director;
  const cage = p.cage();
  const boss = p.boss() as { beaten?: boolean } | null;
  const bossBeaten = !!cage?.final || p.state.mode === 'results' || !!boss?.beaten;
  return {
    slots: paceFor(probe._placeId).slots,
    inRound: d.stage.inRound,
    flowPhase: d.stage.phase,
    phase: d.phase,
    bossBeaten,
    visible:
      p.state.mode === 'play' &&
      (d.phase === 'waves' || d.phase === 'calm') &&
      !p.state.coldOpenHolds &&
      !(probe._freed?.active ?? false),
  };
}

export function attachPulse(scene: Phaser.Scene): void {
  if (!TIME_MILESTONES_ON && !MYSTERY_GIFTS_ON && !FRIEND_TRAIL_ON) return;
  const probe = scene as unknown as Probe;
  const placeId = probe._placeId ?? 'garden';
  const friends = freedInOrder(saveManager.load())
    .filter((id) => id !== placeId)
    .slice(-CAMEO_PICTURES);
  if (MYSTERY_GIFTS_ON && friends.length > 0)
    loadPictures(scene, friends.map(singerPicture), () => undefined);
  const ready = (): string[] =>
    friends.filter((id) => scene.textures.exists(singerPicture(id).key));
  const director = new PulseDirector(
    scene,
    () => probe._pieces(),
    () => momentOf(probe),
    () => trailOf(probe),
    ready,
    placeId,
  );
  setPulseLink({
    hittables: () => director.hittables(),
    assist: () => director.assist(),
    thrown: (x, y) => director.thrown(x, y),
    isOwn: (id) => id === PULSE_GIFT_ID,
  });
  if (TEST_LINKS_ENABLED && typeof window !== 'undefined')
    (window as unknown as { __pulse?: unknown }).__pulse = director;
  const onUpdate = (_time: number, delta: number): void => director.update(Math.min(delta, 100));
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate);
    director.destroy();
    setPulseLink(null);
  });
}
