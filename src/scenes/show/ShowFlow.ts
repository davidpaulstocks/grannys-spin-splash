/**
 * How a show moves from act to act and how it ends: an act completed (the splash wave, coins,
 * wetness, the bigger band walking on), the finale (Splash Frenzy for eight seconds, then the Big
 * Finish, then the picture fully coloured), drying out (the band winds down and the picture goes
 * back to a sketch) and the end card with its banking. The scene owns the frame loop and calls
 * in when the rules say something has happened.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../audio/AudioOrchestra';
import { waterSound } from '../../audio/WaterSound';
import type { GrannyTalents } from '../../entities/granny/granny.types';
import type { GunDef } from '../../entities/gun/gun.types';
import { WORLD_DEFS } from '../../entities/world/world.data';
import type { WorldDef } from '../../entities/world/world.types';
import { adManager } from '../../systems/AdManager';
import { actCompleted, placeRestored, showEnded } from '../../systems/funnel';
import { recordShow } from '../../systems/Journey';
import { saveManager } from '../../systems/SaveManager';
import { drySpellActive } from '../../systems/testSave';
import type { MapSceneData } from '../../types/sceneData';
import { BigFinish } from '../game/BigFinish';
import { stageFor } from '../game/BigMessageStage';
import { showEndCard } from './ShowEndCard';
import type { ShowKit } from './showKit';
import { showMemory } from './showMemory';
import { ACT_COUNT, WAVE_MS, actBonus, completeAct, nextPlaceId, starsForActs } from './showRules';
import { stopPlay, type ShowState } from './showState';

/** How long the band winds down after the place dries out, ms, and how fast each instrument slows, speed per second. */
const DRIED_BEAT_MS = 1800;
const DRIED_WIND_DOWN = 140;
/** A full pay of one instrument on one tick (GigScore's pay table), for the act bonus. */
const FULL_PAY = 4;

/** What the flow needs from the scene. */
export interface ShowFlowDeps {
  readonly scene: Phaser.Scene;
  readonly world: WorldDef;
  readonly gun: GunDef;
  readonly talents: GrannyTalents;
  readonly kit: ShowKit;
  readonly state: ShowState;
  /** The act sizes of this place's band. */
  readonly sizes: readonly number[];
  /** Leaves for another scene (the scene guards against leaving twice). */
  readonly goTo: (key: string, worldId?: string, data?: MapSceneData) => void;
}

export class ShowFlow {
  constructor(private readonly _d: ShowFlowDeps) {}

  /** Every musician on stage is at full speed at once: the act is done. */
  actFull(): void {
    const { scene, kit, state, gun } = this._d;
    if (!state.started || state.phase !== 'play') return;
    const outcome = completeAct(state.act, state.wetness);
    state.wetness = outcome.wetness;
    state.actsDone = outcome.actsCompleted;
    kit.pay.stars = starsForActs(state.actsDone);
    actCompleted(this._d.world.id, state.actsDone);
    const band = kit.wall.spinners;
    for (const spinner of band) {
      spinner.maxOut();
      spinner.locked = true;
    }
    kit.bloom?.wave(scene.time.now);
    audioOrchestra.accent('powerup');
    kit.pay.payBurst(band, actBonus(band.length, FULL_PAY, kit.pay.groove.level, gun.coinBoost));
    kit.hud.setAct(outcome.nextActIndex ?? state.act, state.actsDone);
    if (outcome.finale) {
      state.phase = 'frenzy';
      kit.frenzy.start();
      kit.bloom?.reveal();
      return;
    }
    state.phase = 'wave';
    const next = outcome.nextActIndex ?? state.act + 1;
    scene.time.delayedCall(WAVE_MS, () => this._nextAct(next));
  }

  /** The next act's musicians walk on; those already playing keep their speed and slide to new places. */
  private _nextAct(act: number): void {
    const { scene, kit, state, sizes } = this._d;
    if (state.leaving || state.phase !== 'wave') return;
    for (const spinner of kit.wall.spinners) spinner.locked = false;
    state.act = act;
    kit.wall.layOut(sizes[Math.min(act, ACT_COUNT - 1)] ?? 1);
    kit.meter.reset();
    state.actMs = 0;
    kit.pay.graceFrom(scene.time.now);
    state.phase = 'play';
  }

  /** Splash Frenzy is over: the band bows, then the card. */
  finish(): void {
    const { scene, kit, state, gun, talents } = this._d;
    state.phase = 'finish';
    this._end(true);
    kit.lights.rest();
    stageFor(scene).closeForFinish();
    new BigFinish({
      scene,
      spinners: () => kit.wall.spinners,
      reward: kit.pay,
      coinBoost: gun.coinBoost,
      bonusScale: talents.bigFinish,
      refreshHud: () => undefined,
      quietWater: () => this.quietWater(),
      bank: () => this._showCard(),
    }).run();
  }

  /** Wetness reached nothing: the band winds down and the picture goes back to a sketch. */
  dryOut(): void {
    const { kit, state } = this._d;
    state.phase = 'dried';
    state.dryMs = 0;
    this._end(false);
    kit.lights.rest();
    kit.frenzy.cutShort();
    for (const spinner of kit.wall.spinners) spinner.locked = false;
    this.quietWater();
    audioOrchestra.accent('goldenMissed');
  }

  /** The band slows to a stop; then the end card. */
  windDown(delta: number): void {
    const { kit, state } = this._d;
    state.dryMs += delta;
    for (const spinner of kit.wall.spinners) {
      spinner.currentSpeed = Math.max(0, spinner.currentSpeed - (DRIED_WIND_DOWN * delta) / 1000);
    }
    if (state.dryMs < DRIED_BEAT_MS) return;
    audioOrchestra.stop();
    this._showCard();
  }

  /** Nothing fires and no water keeps flying once the show has ended. */
  quietWater(): void {
    const { scene, kit, gun } = this._d;
    waterSound.setFiring(false);
    kit.granny.setFiring(false);
    kit.fire.showCursor();
    for (const drop of kit.pool.getChildren()) kit.pool.killAndHide(drop);
    kit.jet.update(scene.time.now, kit.gunSprite.getNozzleWorldPosition(), false, gun);
  }

  /** Common to both endings: Poki hears gameplay stop, the funnel and the memory are told. */
  private _end(completed: boolean): void {
    stopPlay(this._d.state);
    showEnded(this._d.world.id, completed);
    showMemory.record(this._d.world.id, !completed);
    adManager.recordRunCompleted();
  }

  /** Banks the coins and shows the end card. */
  private _showCard(): void {
    const { scene, kit, state, world } = this._d;
    if (state.phase === 'card') return;
    state.phase = 'card';
    const record = recordShow(
      saveManager.load(),
      world.id,
      starsForActs(state.actsDone),
      kit.pay.coins,
    );
    saveManager.save(record.save);
    if (record.restored) placeRestored(world.id);
    const stars = starsForActs(state.actsDone);
    const dry = drySpellActive();
    showEndCard({
      scene,
      stars,
      coins: kit.pay.coins,
      onPlay: () => {
        if (!dry) {
          this._d.goTo(
            'ShowScene',
            nextPlaceId(
              WORLD_DEFS.map((w) => w.id),
              world.id,
              stars,
            ),
          );
        } else if (stars > 0) {
          // The map shows what this show restored and opened, then sends the player on.
          this._d.goTo('MapScene', undefined, {
            fromShow: true,
            playedId: world.id,
            newStars: record.newStars,
            ...(record.restored ? { restoredId: world.id } : {}),
            ...(record.opened ? { openedId: record.opened } : {}),
          });
        } else {
          this._d.goTo('ShowScene', world.id);
        }
      },
      onHome: () => this._d.goTo(dry ? 'MapScene' : 'HomeScene'),
    });
  }
}
