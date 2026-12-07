/**
 * A granny's entrance: a full-screen moment any scene can open when a granny
 * joins the band, or the first time one is chosen. Made from the three
 * pictures every granny has, with no new art:
 *
 * 1. Dark screen, one spotlight on the floor, the band's drum roll.
 * 2. She steps up into the light seen from behind, a silhouette, then lit.
 * 3. A beat; she throws her arms out and spins round to face the player (a
 *    squash to nothing and out again, her front picture swapped in at the
 *    turn), landing with a bounce, a flash, rings in her own colour, rays
 *    and confetti.
 * 4. Her name slams in, then her talent in one line, then LET'S GO! (the
 *    caller makes her the active granny) and a small Later.
 *
 * The clock and her moves are in `entrance/entranceTiming.ts`; the rays, the
 * ring and the tracker are the gun reveal's (`reveal/`). A tap skips to the
 * buttons once she has turned. Everything is destroyed when it closes.
 */

import Phaser from 'phaser';

import { playEntranceLanding, playEntranceRoll, playStarChime } from '../audio/ResultsMusic';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { GRANNY_LADDER_DEFS } from '../entities/granny/granny.data';
import { spawnConfetti } from '../entities/waterParticle/splashVFX';
import { COLOUR, COLOUR_HEX } from '../utils/colour';
import { EASE } from '../utils/tween';
import { textStyle } from '../utils/typography';
import { createButton } from './Button';
import {
  ENTRANCE_FLOOR_Y,
  ENTRANCE_GRANNY_HEIGHT,
  EntranceFigure,
} from './entrance/EntranceFigure';
import { ENTRANCE_CUES, TURNED_AT, canSkip } from './entrance/entranceTiming';
import { addRays, burstRays, shockwave } from './reveal/ImpactBeat';
import { RevealTracker, type RevealCtx } from './reveal/RevealTracker';
import { REVEAL_DEPTH } from './reveal/revealTiming';
import { spawnSparkles } from './sparkle';
import { COVER_HEIGHT, COVER_WIDTH, view } from '../utils/view';

export interface GrannyEntranceConfig {
  readonly grannyId: string;
  /** LET'S GO!: the caller makes her the active granny. */
  readonly onLetsGo: () => void;
  /** Later: the caller keeps the current granny. */
  readonly onLater: () => void;
  /** Runs after either, once the overlay has closed. */
  readonly onClosed?: () => void;
}

export interface GrannyEntranceHandle {
  close(): void;
}

/** Where things stand on the 1280x720 screen. */
const CENTRE_X = GAME_WIDTH / 2;
const HEADLINE_Y = 46;
const NAME_Y = 526;
const TALENT_Y = 584;
const BUTTONS_Y = 654;
const LETS_GO_X = CENTRE_X;
const LETS_GO_MIN_WIDTH = 300;
const LATER_X = CENTRE_X + 270;
const NAME_MAX_WIDTH = 1100;
const NAME_SIDE_MARGIN = 48;

const BACKDROP_FADE_MS = 150;
const SPOT_OPEN_MS = 320;
const FLASH_ALPHA = 0.85;
const FLASH_MS = 280;
const RING_COUNT = 3;
const RING_GAP_MS = 170;
const STAMP_FROM = 2.6;
const STAMP_MS = 170;
const FADE_MS = 240;
const CONFETTI_Y = ENTRANCE_FLOOR_Y - ENTRANCE_GRANNY_HEIGHT * 0.55;

interface Step {
  readonly at: number;
  readonly run: (instant: boolean) => void;
  done: boolean;
}

/** Opens the entrance of granny `grannyId` over `scene` and returns a handle to close it early. */
export function showGrannyEntrance(
  scene: Phaser.Scene,
  config: GrannyEntranceConfig,
): GrannyEntranceHandle {
  const granny = GRANNY_LADDER_DEFS.find((g) => g.id === config.grannyId);
  if (!granny) return { close: () => undefined };
  const root = scene.add.container(0, 0).setDepth(REVEAL_DEPTH);
  const tracker = new RevealTracker(scene);
  const ctx: RevealCtx = { scene, root, tracker };
  const stage = { x: CENTRE_X, y: ENTRANCE_FLOOR_Y - ENTRANCE_GRANNY_HEIGHT / 2 };
  const startMs = scene.time.now;
  let open = true;
  let settled = false;
  const steps: Step[] = [];
  const schedule = (at: number, run: (instant: boolean) => void): void => {
    steps.push({ at, run, done: false });
  };

  const skip = (): void => {
    if (!open || settled || !canSkip(scene.time.now - startMs)) return;
    steps
      .filter((s) => !s.done)
      .sort((a, b) => a.at - b.at)
      .forEach((s) => {
        s.done = true;
        s.run(true);
      });
  };

  // Index 0: the dark screen. Index 1: the rays. The shockwave rings slot in just above them.
  const backdrop = scene.add
    .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, COVER_WIDTH, COVER_HEIGHT, COLOUR.ink, 1)
    .setAlpha(0)
    .setInteractive();
  backdrop.on('pointerup', skip);
  root.add(backdrop);
  tracker.tween({ targets: backdrop, alpha: 1, duration: BACKDROP_FADE_MS });
  const rays = addRays(ctx, stage, granny.colour);

  const figure = new EntranceFigure(scene, root, granny.id);

  const headline = scene.add
    .text(
      CENTRE_X,
      HEADLINE_Y,
      'HERE SHE IS!',
      textStyle('displayM', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink),
    )
    .setOrigin(0.5)
    .setAlpha(0);
  const name = scene.add
    .text(
      CENTRE_X,
      NAME_Y,
      granny.name.toUpperCase(),
      textStyle('displayXL', COLOUR_HEX.cloud, COLOUR_HEX.ink),
    )
    .setOrigin(0.5)
    .setAlpha(0);
  // Never wider than the screen, which is 720 across on an upright phone.
  const widest = Math.min(NAME_MAX_WIDTH, view.width - NAME_SIDE_MARGIN);
  const nameScale = Math.min(1, widest / name.width);
  const talent = scene.add
    .text(
      CENTRE_X,
      TALENT_Y,
      `${granny.talent.name}: ${granny.talent.line}`,
      textStyle('bodyL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink),
    )
    .setOrigin(0.5)
    .setAlpha(0);
  talent.setScale(Math.min(1, widest / talent.width));
  root.add([headline, name, talent]);

  const close = (): void => {
    if (!open) return;
    open = false;
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate);
    scene.events.off(Phaser.Scenes.Events.SHUTDOWN, onShutdown);
    tracker.clear();
    scene.tweens.killTweensOf(root.list);
    root.destroy();
  };
  const onShutdown = (): void => close(); // scene gone: tear down, no callbacks
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, onShutdown);
  const answer = (chosen: () => void): void => {
    if (!open) return;
    chosen();
    close();
    config.onClosed?.();
  };

  const stamp = (text: Phaser.GameObjects.Text, to: number, instant: boolean): void => {
    if (instant) {
      text.setAlpha(1).setScale(to);
      return;
    }
    text.setAlpha(0).setScale(to * STAMP_FROM);
    tracker.tween({
      targets: text,
      scale: to,
      alpha: 1,
      duration: STAMP_MS,
      ease: EASE.standardIn,
    });
  };
  const fadeIn = (target: Phaser.GameObjects.Text, instant: boolean): void => {
    if (instant) target.setAlpha(1);
    else tracker.tween({ targets: target, alpha: 1, duration: FADE_MS, ease: EASE.standardOut });
  };

  schedule(ENTRANCE_CUES.spotlightAt, (instant) => {
    if (instant) {
      figure.spot.setAlpha(1);
      return;
    }
    tracker.tween({
      targets: figure.spot,
      alpha: 1,
      duration: SPOT_OPEN_MS,
      ease: EASE.standardOut,
    });
    playEntranceRoll();
  });
  schedule(TURNED_AT, (instant) => {
    burstRays(ctx, rays);
    if (instant) return;
    const flash = scene.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, COVER_WIDTH, COVER_HEIGHT, COLOUR.cloud, 1)
      .setAlpha(FLASH_ALPHA);
    root.add(flash);
    tracker.tween({
      targets: flash,
      alpha: 0,
      duration: FLASH_MS,
      ease: EASE.standardOut,
      onComplete: () => flash.destroy(),
    });
    for (let i = 0; i < RING_COUNT; i++) {
      tracker.delay(i * RING_GAP_MS, () => shockwave(ctx, stage, granny.colour));
    }
    spawnConfetti(
      scene,
      CENTRE_X,
      CONFETTI_Y,
      [granny.colour, COLOUR.cloud, COLOUR.sunnyGold, COLOUR.grannyPink],
      REVEAL_DEPTH + 1,
    );
    spawnSparkles(scene, CENTRE_X, CONFETTI_Y, REVEAL_DEPTH + 1, [granny.colour, COLOUR.cloud]);
    playEntranceLanding();
  });
  schedule(ENTRANCE_CUES.nameAt, (instant) => {
    stamp(name, nameScale, instant);
    stamp(headline, 1, instant);
    if (!instant) {
      shockwave(ctx, stage, granny.colour);
      playStarChime(0);
    }
  });
  schedule(ENTRANCE_CUES.talentAt, (instant) => {
    fadeIn(talent, instant);
    if (!instant) playStarChime(1);
  });
  schedule(ENTRANCE_CUES.buttonsAt, () => {
    settled = true;
    figure.pose(ENTRANCE_CUES.buttonsAt);
    root.add(
      createButton(scene, {
        x: LETS_GO_X,
        y: BUTTONS_Y,
        label: '',
        icon: 'tick',
        variant: 'primary',
        size: 'md',
        minWidth: LETS_GO_MIN_WIDTH,
        onClick: () => answer(config.onLetsGo),
      }),
    );
    root.add(
      createButton(scene, {
        x: LATER_X,
        y: BUTTONS_Y,
        label: '',
        icon: 'cross',
        variant: 'tertiary',
        size: 'sm',
        onClick: () => answer(config.onLater),
      }),
    );
  });

  const onUpdate = (): void => {
    if (!open) return;
    const elapsed = scene.time.now - startMs;
    if (!settled) figure.pose(elapsed);
    for (const step of steps) {
      if (!open) return;
      if (!step.done && step.at <= elapsed) {
        step.done = true;
        step.run(false);
      }
    }
  };
  figure.pose(0);
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);

  return { close };
}
