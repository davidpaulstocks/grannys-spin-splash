/**
 * How a show moves from act to act and how it ends: an act completed (the splash wave, coins,
 * wetness, the bigger band walking on), the finale (Splash Frenzy for eight seconds, then the Big
 * Finish, then the picture fully coloured), drying out (the band winds down and the picture goes
 * back to a sketch) and the end card with its banking. The scene owns the frame loop and calls
 * in when the rules say something has happened.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../audio/AudioOrchestra';
import type { GrannyTalents } from '../../entities/granny/granny.types';
import type { GunDef } from '../../entities/gun/gun.types';
import type { WorldDef } from '../../entities/world/world.types';
import { adManager } from '../../systems/AdManager';
import {
  actCompleted,
  actFailed,
  actStarted,
  almostShown,
  leaderRescued,
  placeRestored,
  showEnded,
} from '../../systems/funnel';
import { isPassed, placeStars, recordShow } from '../../systems/Journey';
import { saveManager } from '../../systems/SaveManager';
import { drySpellActive } from '../../systems/testSave';
import type { MapSceneData } from '../../types/sceneData';
import { BigFinish } from '../game/BigFinish';
import { stageFor } from '../game/BigMessageStage';
import { chestPrize, grantChestPrize } from './chestRules';
import { finaleEnd } from './FinaleEnd';
import { endRoutes } from './showEndRoutes';
import { showEndCard, type ShowEndCardHandle } from './ShowEndCard';
import { encoreOffered, resumeFromEncore, watchEncoreVideo } from './ShowEncore';
import type { ShowKit } from './showKit';
import { showLayout } from './showLayout';
import { showMemory } from './showMemory';
import {
  ACT_COUNT,
  CELEBRATION_FRENZY_MS,
  FINALE_FRENZY_MS,
  WAVE_MS,
  actBonus,
  completeAct,
  starsForActs,
} from './showRules';
import { stopPlay, type ShowState } from './showState';
import { fullBandBonus } from './showFullBand';
import { pourPlan, quietShowWater, setActFloor, startShowClock } from './showWater';
import { ShowClimax } from './climax/ShowClimax';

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
  private _card: ShowEndCardHandle | null = null;
  /** The padlock moments and the climax (see `climax/ShowClimax`). */
  readonly climax: ShowClimax;

  constructor(private readonly _d: ShowFlowDeps) {
    this.climax = new ShowClimax({
      scene: _d.scene,
      kit: _d.kit,
      world: _d.world,
      gun: _d.gun,
      celebration: _d.state.celebration,
    });
  }

  /**
   * The whole band is at full speed at once: a bonus, not the requirement. It adds to the act's
   * progress at a stroke, with the splash burst, at most once every few seconds; at 1 the act is won.
   */
  fullBand(time: number): void {
    if (fullBandBonus(this._d, time)) this.actFull();
  }

  /** The play of the act now beginning is reported to Poki's funnel. */
  beginAct(): void {
    actStarted(this._d.world.id, this._d.state.act + 1);
  }

  /** The show clock (the water bar) is set for the whole show (see `startShowClock`). */
  startClock(): void {
    startShowClock(this._d.state);
  }

  /** The act's progress has reached 1: the act is done. */
  actFull(): void {
    const { scene, kit, state, gun } = this._d;
    if (!state.started || state.phase !== 'play') return;
    state.progress = 1;
    kit.hud.setProgress(1);
    kit.visitors.dismissAll();
    kit.drylings.dismissAll(true);
    const outcome = completeAct(state.act);
    state.actsDone = outcome.actsCompleted;
    kit.pay.stars = starsForActs(state.actsDone);
    const star = showLayout().pips[state.act] ?? { x: 0, y: 0 };
    if (!outcome.finale) this.climax.actWon(state.act, star);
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
      // The third star is the climax; the water left in the bar turns to money in it.
      this.climax.third({
        from: star,
        finale: state.celebration,
        frenzyMs: state.celebration ? CELEBRATION_FRENZY_MS : FINALE_FRENZY_MS,
        pour: pourPlan(state, band, gun, FULL_PAY),
      });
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
    kit.wall.layOut(sizes[Math.min(act, ACT_COUNT - 1)] ?? 1, act);
    state.progress = 0;
    kit.hud.setProgress(0);
    kit.meter.reset();
    state.actMs = 0;
    kit.pay.graceFrom(scene.time.now);
    setActFloor(state);
    this.beginAct();
    state.phase = 'play';
  }

  /** Splash Frenzy is over: the band bows, then the card. */
  finish(): void {
    const { scene, kit, state, gun, talents } = this._d;
    state.phase = 'finish';
    this.climax.bow();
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

  /** The water bar reached empty: the band winds down and the picture goes back to a sketch. */
  dryOut(): void {
    const { kit, state } = this._d;
    state.phase = 'dried';
    actFailed(this._d.world.id, state.act + 1);
    state.driedOut = true;
    state.dryMs = 0;
    kit.leader?.dryOut();
    kit.visitors.dismissAll();
    kit.drylings.dismissAll();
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
    quietShowWater(this._d.scene, this._d.kit, this._d.gun);
  }

  /** Common to both endings: Poki hears gameplay stop, the funnel and the memory are told. */
  private _end(completed: boolean): void {
    stopPlay(this._d.state);
    showEnded(this._d.world.id, completed);
    showMemory.record(this._d.world.id, !completed);
    adManager.recordRunCompleted();
  }

  /** Banks the coins (the part not banked yet: an Encore resumes the show) and shows the end card, with a chest on a first restoring. */
  private _showCard(): void {
    const { scene, kit, state, world, gun } = this._d;
    if (state.phase === 'card') return;
    state.phase = 'card';
    if (state.celebration) return this._celebrationEnd();
    const before = placeStars(saveManager.load(), world.id);
    const record = recordShow(
      saveManager.load(),
      world.id,
      starsForActs(state.actsDone),
      kit.pay.coins - state.bankedCoins,
    );
    state.bankedCoins = kit.pay.coins;
    saveManager.save(record.save);
    if (record.restored) placeRestored(world.id);
    const prize = record.passed ? chestPrize(record.save, world, gun.coinBoost) : undefined;
    if (prize) {
      grantChestPrize(saveManager, world.id, prize);
      if (prize.kind === 'coins') state.bank += prize.amount;
    }
    const stars = starsForActs(state.actsDone);
    // The bandleader is out of its cage the first time all three acts are won in this place.
    const freedNow = before < ACT_COUNT && stars >= ACT_COUNT;
    if (freedNow) leaderRescued();
    const dry = drySpellActive();
    // Not passed (one star in the first two places, all three after): "Almost!" and the same place again.
    const passed = isPassed(record.save, world.id);
    const almost = !passed;
    if (almost && !state.celebration) almostShown(world.id);
    const openCard = (): void => {
      this._card = showEndCard({
        scene,
        stars,
        almost,
        coins: kit.pay.coins,
        ...(prize ? { chest: prize } : {}),
        ...(freedNow ? { introduceLeaderOf: world.id } : {}),
        grannyAt: () => ({ x: kit.granny.x, y: kit.granny.y }),
        ...(encoreOffered(state) ? { encore: () => this._encore() } : {}),
        ...endRoutes({
          goTo: (key, id, data) => this._d.goTo(key, id, data),
          worldId: world.id,
          stars,
          passed,
          newStars: record.newStars,
          restored: record.restored,
          opened: record.opened,
          dry,
        }),
      });
    };
    this.climax.finish();
    openCard();
  }

  /** The Grand Finale pays its coins and goes back to the map: no stars, no chest, no end card. */
  private _celebrationEnd(): void {
    const { scene, kit, state } = this._d;
    const save = saveManager.load();
    saveManager.save({ ...save, vault: save.vault + (kit.pay.coins - state.bankedCoins) });
    state.bankedCoins = kit.pay.coins;
    finaleEnd({ scene, coins: kit.pay.coins, onDone: () => this._d.goTo('MapScene') });
  }

  /** The Encore button: a video, and if one was shown the show goes on where it dried out. */
  private async _encore(): Promise<boolean> {
    const { scene, kit, state, world } = this._d;
    const shown = await watchEncoreVideo(scene);
    if (!shown || state.leaving) return false;
    this._card?.destroy();
    this._card = null;
    resumeFromEncore(world, kit, state, scene.time.now);
    return true;
  }
}
