/**
 * The gun reveal: a full-screen product film any scene can open after a gun is
 * bought, or open as a preview of a gun not owned yet.
 *
 * (2026-12-08: the whole film is about two seconds, a slam rather than a tour, with a flash and a
 * camera punch at the first frame; a blaster just bought closes itself a second after the numbers
 * show, equipped, and a tap or SKIP closes it at once. The timings below are the old, slow ones'
 * shape; the numbers are in `reveal/filmMaths.ts` and `revealTiming.ts`.)
 *
 * 1. From black, a close-up: the gun fades up so large only part fits,
 *    and the camera glides from the handle to the nozzle while a band of light
 *    sweeps the paintwork (`reveal/filmMaths.ts` is the camera, `FilmRig.ts`
 *    the picture, `Sheen.ts` the light). The rarest guns pan more slowly.
 * 2. At the nozzle a glow charges, then it FIRES: a flash, a bloom, a ring and
 *    a spray in the gun's colours, a shake and a recoil (`MuzzleBurst.ts`).
 * 3. A fast pull-back to the whole gun over slow rays in its rarity colour, its
 *    projectile streaming from the nozzle (`CloseUpFire.ts`); the name slams in
 *    beneath it with the rarity tag and a shockwave (`HeroShot.ts`).
 * 4. It shrinks to its place; the target discs pop in and it blasts them
 *    (`reveal/DemoRange.ts`); then the numbers: POWER counts up and the Coins /
 *    Power / Water rows (a gun just bought, with USE IT and Later), or the price
 *    and how far the player is from it (a preview, with OK, or BUY when it is
 *    affordable and then straight on into the owned gun's numbers).
 *
 * A tap once the pull-back has started, or the SKIP button at any time, skips to step 4's numbers. Nothing here
 * buys or equips anything: the caller's callbacks do. The hero picture loads as
 * the reveal opens (`reveal/HeroArt.ts`); all of it is destroyed on closing.
 * On an upright phone the camera shows it smaller (`reveal/revealCamera.ts`).
 */

import Phaser from 'phaser';

import { playStarChime } from '../audio/ResultsMusic';
import { playUpgrade } from '../audio/SFX';
import { SPRITE_KEYS } from '../assets/keys';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { GUN_LADDER_DEFS } from '../entities/gun/gun.data';
import type { AnchorJSON, GunDef } from '../entities/gun/gun.types';
import { powerRatingAt } from '../entities/gun/gunLevels';
import { COLOUR, COLOUR_HEX } from '../utils/colour';
import { textStyle } from '../utils/typography';
import { rarityColour } from './gunRarity';
import { DemoRange } from './reveal/DemoRange';
import { FilmRig } from './reveal/FilmRig';
import { SHRINK_MS } from './reveal/filmMaths';
import { loadHeroArt } from './reveal/HeroArt';
import { HeroShot } from './reveal/HeroShot';
import { addRays, burstRays, fireSound, heroRings, stampIn } from './reveal/ImpactBeat';
import { buildTagRow, showPill } from './reveal/RevealPanels';
import { RevealEnding } from './reveal/RevealEnding';
import { RevealTracker, type RevealCtx, type RevealStep } from './reveal/RevealTracker';
import { borrowCameraForReveal } from './reveal/revealCamera';
import {
  canSkip,
  REVEAL_DEPTH,
  revealCover,
  revealLayout,
  revealTimeline,
  RISE_TONES,
} from './reveal/revealTiming';
import { addSkipButton } from './reveal/SkipButton';

export interface GunRevealConfig {
  /** The gun just bought. */
  readonly gunId: string;
  /** Its level (1 for a gun just bought). */
  readonly level?: number;
  /** The gun that was equipped before, and its level: what the rows compare against. */
  readonly previousGunId: string;
  readonly previousLevel?: number;
  /** USE IT: the caller equips the new gun. */
  readonly onUse: () => void;
  /** Later: the caller keeps the old gun equipped. */
  readonly onLater: () => void;
  /** Runs after either, once the overlay has closed. */
  readonly onClosed?: () => void;
}

/** A gun not owned yet, shown blasting with its price. */
export interface GunPreviewConfig {
  readonly gunId: string;
  /** Coins held, and the gun's price. */
  readonly have: number;
  readonly price: number;
  /** BUY (shown only when affordable): buys it and returns what the owned reveal needs, or null when it failed. */
  readonly onBuy?: () => GunRevealConfig | null;
  /** TRY IT (shown beside OK when it cannot be bought yet): the rewarded ad, then one gig with this gun. */
  readonly onTry?: () => void;
}

export interface GunRevealHandle {
  close(): void;
}

const CENTRE_X = GAME_WIDTH / 2;
const HEADLINE_NEW = 'NEW BLASTER!';
const HEADLINE_PREVIEW = 'COMING UP';
const FALLBACK_ANCHOR_X = 0.95;
/** The opening slam: the flash clears in this long, and the camera shakes this hard for this long. */
const SLAM_FLASH_MS = 160;
const SLAM_SHAKE_MS = 180;
const SLAM_SHAKE = 0.008;

/** Opens the reveal for a gun just bought over `scene` and returns a handle to close it early. */
export function showGunReveal(scene: Phaser.Scene, config: GunRevealConfig): GunRevealHandle {
  return openReveal(scene, config.gunId, config, null);
}

/** Opens the "see it blast" preview of a gun not owned yet. */
export function showGunPreview(scene: Phaser.Scene, preview: GunPreviewConfig): GunRevealHandle {
  return openReveal(scene, preview.gunId, null, preview);
}

function openReveal(
  scene: Phaser.Scene,
  gunId: string,
  ownedConfig: GunRevealConfig | null,
  previewConfig: GunPreviewConfig | null,
): GunRevealHandle {
  const found = GUN_LADDER_DEFS.find((g) => g.id === gunId);
  if (!found) return { close: () => undefined };
  const gun: GunDef = found;
  const root = scene.add.container(0, 0).setDepth(REVEAL_DEPTH);
  const tracker = new RevealTracker(scene);
  const ctx: RevealCtx = { scene, root, tracker };
  const timeline = revealTimeline(gun.rarity);
  const { film } = timeline;
  const { gun: at, hero } = revealLayout();
  let owned = ownedConfig;
  let preview = previewConfig;
  let open = true;
  let started = false;
  let beat3Started = false;
  let startMs = 0;
  let range: DemoRange | null = null;
  let rig: FilmRig | null = null;
  const steps: RevealStep[] = [];

  /** Steps are run from the frame update against the film's own clock, so they can never drift from the picture. */
  const schedule = (when: number, run: (instant: boolean) => void): void => {
    steps.push({ at: when, run, done: false });
  };
  /** Jumps to the numbers: a tap on the film once the pull-back has started, or the SKIP button at any time. */
  const skip = (always = false): void => {
    // A blaster just bought: any tap or SKIP closes the reveal at once with the blaster equipped.
    if (open && owned && !preview) {
      ending.finish(owned);
      return;
    }
    if (!open || !started || beat3Started) return;
    if (!always && !canSkip(scene.time.now - startMs, timeline)) return;
    steps
      .filter((s) => !s.done)
      .sort((a, b) => a.at - b.at)
      .forEach((s) => {
        s.done = true;
        s.run(true);
      });
  };

  const returnCamera = borrowCameraForReveal(scene);
  const cover = revealCover();
  const backdrop = scene.add
    .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, cover.width, cover.height, COLOUR.ink, 1)
    .setInteractive();
  backdrop.on('pointerup', () => skip(true));
  const skipButton = addSkipButton(scene, () => skip(true));
  root.add(backdrop);
  const rays = addRays(ctx, hero, rarityColour(gun.rarity));

  const headline = scene.add
    .text(
      CENTRE_X,
      revealLayout().headlineY,
      preview ? HEADLINE_PREVIEW : HEADLINE_NEW,
      textStyle('displayM', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink),
    )
    .setOrigin(0.5)
    .setAlpha(0);
  root.add(headline);

  const powerTo = powerRatingAt(gun, owned?.level ?? 1);
  const heroShot = new HeroShot(ctx, gun);
  const tag = buildTagRow(ctx, gun, powerTo);

  const stamp = (): void => stampIn(ctx, headline);

  const close = (notify = true): void => {
    if (!open) return;
    open = false;
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate);
    scene.events.off(Phaser.Scenes.Events.SHUTDOWN, onShutdown);
    art.cancel();
    range?.destroy();
    rig?.destroy();
    skipButton.destroy();
    tracker.clear();
    scene.tweens.killTweensOf(root.list);
    root.destroy();
    returnCamera();
    art.release();
    if (notify) owned?.onClosed?.();
  };
  const onShutdown = (): void => close(false); // scene gone: tear down, no callbacks
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, onShutdown);

  const ending = new RevealEnding(ctx, gun, tag, timeline, at, {
    isOpen: () => open,
    close: () => close(),
    becameOwned: (cfg) => {
      owned = cfg;
      preview = null;
      headline.setText(HEADLINE_NEW);
      stamp();
    },
  });

  const onUpdate = (): void => {
    if (!open || !started) return;
    const elapsed = scene.time.now - startMs;
    rig?.update(elapsed);
    for (const step of steps) {
      if (!open) return;
      if (!step.done && step.at <= elapsed) {
        step.done = true;
        step.run(false);
      }
    }
  };

  // Last, once everything the film touches exists: a cached picture starts the film at once.
  const art = loadHeroArt(scene, tracker, gun.id, (key) => startFilm(key));

  /** Starts the film once the picture to show is ready (the hero, or the small one after a short wait). */
  function startFilm(key: string): void {
    if (!open) return;
    const anchorJson = scene.cache.json.get(SPRITE_KEYS.gunAnchorKey(gun.id)) as
      | AnchorJSON
      | undefined;
    const small = scene.textures.getFrame(SPRITE_KEYS.gun(gun.id));
    if (scene.textures.exists(key)) {
      const smallWidth = small?.width ?? scene.textures.getFrame(key).width;
      const anchor = anchorJson ?? {
        x: smallWidth * FALLBACK_ANCHOR_X,
        y: small ? small.height / 2 : 0,
      };
      rig = new FilmRig(ctx, gun, gun.rarity, key, anchor, smallWidth);
    }
    started = true;
    startMs = scene.time.now;
    slamIn();
    scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
    scheduleFilm();
  }

  /** The first frame is a slam: a white flash that clears at once and a punch of the camera. */
  function slamIn(): void {
    const flash = scene.add
      .rectangle(
        cover.x + cover.width / 2,
        cover.y + cover.height / 2,
        cover.width,
        cover.height,
        COLOUR.cloud,
        0.85,
      )
      .setDepth(REVEAL_DEPTH + 2);
    root.add(flash);
    tracker.tween({ targets: flash, alpha: 0, duration: SLAM_FLASH_MS });
    scene.cameras.main.shake(SLAM_SHAKE_MS, SLAM_SHAKE);
  }

  function scheduleFilm(): void {
    RISE_TONES.forEach((tone) =>
      schedule(film.panEnd * tone.at, (instant) => {
        if (!instant) playUpgrade(tone.chord);
      }),
    );
    // Shot 2: it fires at the nozzle.
    schedule(film.fireAt, () => fireSound());
    // Shot 3: the pull-back brings the rays up; the name and tag land as it settles.
    schedule(film.pullAt, () => burstRays(ctx, rays));
    schedule(timeline.nameAt, (instant) => {
      heroShot.landName(instant);
      if (!instant) {
        heroRings(ctx, hero, gun.rarity);
        playStarChime(0);
      }
    });
    schedule(timeline.tagAt, (instant) => {
      heroShot.landTag(instant);
      if (!instant) playStarChime(1);
    });
    // Shot 4: it shrinks to its place, then blasts the targets.
    schedule(film.shrinkAt, (instant) => {
      heroShot.leave(instant);
      stamp();
      if (instant) rays.setPosition(at.x, at.y).setScale(1).setAlpha(1);
      else
        tracker.tween({
          targets: rays,
          x: at.x,
          y: at.y,
          duration: SHRINK_MS,
          ease: 'Cubic.InOut',
        });
    });
    schedule(timeline.beat2At, () => {
      rig?.finish();
      if (rig) {
        range = new DemoRange(scene, root, tracker, gun, rig.image, rig.anchor);
        range.start();
      }
    });
    // Beat 3: the numbers.
    schedule(timeline.beat3At, (instant) => {
      beat3Started = true;
      skipButton.destroy();
      range?.setMode('idle');
      if (owned) ending.startOwned(owned, instant);
      else if (preview) ending.startPreview(preview, instant);
    });
    // The tag row's own pill pops with the numbers' layout, as it always did.
    schedule(timeline.beat2At + 1, (instant) => showPill(ctx, tag, instant));
  }

  return { close: () => close() };
}
