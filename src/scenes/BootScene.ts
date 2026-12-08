/**
 * Loads every launch asset up front — every painted granny's 3 poses, every painted gun's
 * picture + anchor.json, every world's background, the title lockup — so
 * no later scene ever shows a blank/partial frame
 * while art streams in (CLAUDE.md §12 must-fix 9 territory: a first
 * impression that starts with a stutter reads as broken). Fires
 * `PokiSDK.gameLoadingFinished()` once everything is ready, then hands
 * off — to the first gig on a first-ever launch, otherwise to Home. No
 * downstream scene needs its own preload() for launch content.
 */

import Phaser from 'phaser';

import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { SPRITE_KEYS } from '../assets/keys';
import { audioOrchestra } from '../audio/AudioOrchestra';
import { GRANNY_DEFS } from '../entities/granny/granny.data';
import type { GrannyPose } from '../entities/granny/granny.types';
import { INSTRUMENT_ART_READY } from '../entities/spinner/instrumentArt.data';
import { queueVisitorArt } from '../entities/visitor/visitorArtLoader';
import { queueGunArt, startupGunIds } from '../entities/gun/gunArtLoader';
import { DEFAULT_WORLD_ID, WORLD_DEFS } from '../entities/world/world.data';
import { preloadWorldBackground, preloadWorldThumb } from '../entities/world/worldBackgrounds';
import * as poki from '../poki';
import { saveManager } from '../systems/SaveManager';
import { drySpellActive, mapLink, pageSearch } from '../systems/testSave';
import type { GameSceneData, JamSceneData, ShowSceneData } from '../types/sceneData';
import { COLOUR } from '../utils/colour';
import { view } from '../utils/view';

const GRANNY_POSES: readonly GrannyPose[] = ['front', 'back', 'back_firing'];

const BAR_WIDTH = 480;
const BAR_HEIGHT = 20;

/**
 * A review link: `?venue=kitchen&gig=2` opens that gig directly, whatever the
 * save says is unlocked. It exists so a venue's band can be heard without
 * first earning the stars to reach it (2026-11-25: the Kitchen's jazz combo
 * sits behind 30 stars). It grants nothing and saves nothing unusual — the
 * gig is banked like any other — but it does bypass the tour, so it is listed
 * in BACKLOG.md as something to remove before submission.
 */
export function reviewLink(search: string): { worldId: string; gig: number } | null {
  const params = new URLSearchParams(search);
  const venue = WORLD_DEFS.find((w) => w.id === params.get('venue'));
  if (!venue) return null;
  const gig = Number.parseInt(params.get('gig') ?? '1', 10);
  return { worldId: venue.id, gig: Number.isFinite(gig) ? Math.max(0, gig - 1) : 0 };
}

/**
 * A jam link: `?jam=garden` opens that venue's Jam directly, whether or not it
 * has been unlocked. Handled like the review link above, and removed with it
 * before submission.
 */
export function jamLink(search: string): { worldId: string } | null {
  const venue = WORLD_DEFS.find((w) => w.id === new URLSearchParams(search).get('jam'));
  return venue ? { worldId: venue.id } : null;
}

/**
 * A show link: `?show=garden` opens that place's Show (docs/DRY_SPELL_PLAN.md) directly, open or
 * not. A test link like the ones above, to be removed with them; it combines with `?guns=all` and
 * `?unlock=all`.
 */
export function showLink(search: string): { worldId: string } | null {
  const venue = WORLD_DEFS.find((w) => w.id === new URLSearchParams(search).get('show'));
  return venue ? { worldId: venue.id } : null;
}

/**
 * The listening link: `?listen` opens the page where each world's band can
 * be heard on its own (ListenScene). A test link like the two above, to be
 * removed with them before submission.
 */
export function listenLink(search: string): boolean {
  return new URLSearchParams(search).has('listen');
}

/** The world whose art is loaded at start-up: the one a test link names, else the one the player was last in. */
function firstWorldId(): string {
  const search = pageSearch();
  return (
    showLink(search)?.worldId ??
    jamLink(search)?.worldId ??
    reviewLink(search)?.worldId ??
    saveManager.load().selectedWorldId
  );
}

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    this._buildLoadingBar();
    // The orchestra's instruments decode in the background and never hold
    // the loading bar — play starts as soon as the art is in.
    audioOrchestra.preload();

    for (const g of GRANNY_DEFS) {
      for (const pose of GRANNY_POSES) {
        this.load.image(SPRITE_KEYS.grannyPose(g.id, pose), SPRITE_KEYS.grannyPath(g.id, pose));
      }
    }
    // Only the guns the player owns and the next few to save for: the rest of the eighty are
    // fetched when the Shop shows them (gunArtLoader.ts).
    queueGunArt(this, startupGunIds(saveManager.load().unlockedGuns));
    // Every world's small picture (the tiles), but only the backdrop and the visitors of the world
    // the player lands in: the rest are fetched when their world is opened (worldBackgrounds.ts).
    const firstWorld = firstWorldId();
    for (const w of WORLD_DEFS) preloadWorldThumb(this, w.id);
    preloadWorldBackground(this, firstWorld);
    queueVisitorArt(this, firstWorld);
    // Painted instruments for the spinners — only the ones that exist, so an
    // icon not yet painted costs no 404 and its spinner keeps the drawn badge.
    for (const icon of INSTRUMENT_ART_READY) {
      this.load.image(SPRITE_KEYS.instrumentIcon(icon), SPRITE_KEYS.instrumentIconPath(icon));
    }
    this.load.image(SPRITE_KEYS.goldenSpinner, SPRITE_KEYS.goldenSpinnerPath);
    this.load.image(SPRITE_KEYS.titleWordmark, 'sprites/ui/wordmark.webp');
    this.load.image(SPRITE_KEYS.hintHand, SPRITE_KEYS.hintHandPath);
    // The Shop's swirl frame: the one painted for the way the screen is held (the other is fetched if the phone is turned).
    if (view.portrait) {
      this.load.image(SPRITE_KEYS.titleFlourishTall, SPRITE_KEYS.titleFlourishTallPath);
    } else {
      this.load.image(SPRITE_KEYS.titleFlourish, SPRITE_KEYS.titleFlourishPath);
    }

    // The pause button's art is loaded for everyone (16 KB): the button shows whenever a finger is
    // in use, which a touchscreen laptop can decide halfway through a gig.
    this.load.image(SPRITE_KEYS.pauseButton, SPRITE_KEYS.pauseButtonPath);
  }

  create(): void {
    poki.gameLoadingFinished();
    // A first-ever launch goes straight into the first gig (the owner, 2026-12-07, reversing the day
    // before: "for Poki to hook players from the beginning, maybe we need to get them blasting from
    // the beginning"; Poki scores the share of visitors who reach play). Everyone else lands on Home.
    const save = saveManager.load();
    if (listenLink(pageSearch())) {
      this.scene.start('ListenScene');
      return;
    }
    if (mapLink(pageSearch())) {
      this.scene.start('MapScene');
      return;
    }
    const show = showLink(pageSearch());
    if (show) {
      this.scene.start('ShowScene', {
        ...show,
        grannyId: save.selectedGrannyId,
        gunId: save.selectedGunId,
      } satisfies ShowSceneData);
      return;
    }
    const jam = jamLink(pageSearch());
    if (jam) {
      this.scene.start('JamScene', {
        ...jam,
        grannyId: save.selectedGrannyId,
      } satisfies JamSceneData);
      return;
    }
    const review = reviewLink(pageSearch());
    if (review) {
      this.scene.start('GameScene', {
        grannyId: save.selectedGrannyId,
        gunId: save.selectedGunId,
        ...review,
      } satisfies GameSceneData);
      return;
    }
    if (drySpellActive()) {
      // The Dry Spell: a first launch goes straight into the Garden's show, everyone else to the map.
      if (save.hasPlayed) {
        this.scene.start('MapScene');
      } else {
        this.scene.start('ShowScene', {
          worldId: DEFAULT_WORLD_ID,
          grannyId: save.selectedGrannyId,
          gunId: save.selectedGunId,
        } satisfies ShowSceneData);
      }
      return;
    }
    if (save.hasPlayed) {
      this.scene.start('HomeScene');
      return;
    }
    const firstGig: GameSceneData = {
      grannyId: save.selectedGrannyId,
      gunId: save.selectedGunId,
      worldId: save.selectedWorldId,
      gig: 0,
    };
    this.scene.start('GameScene', firstGig);
  }

  /** A minimal on-brand progress bar (CLAUDE.md §5) — the only thing visible while ~5MB of art streams in. */
  private _buildLoadingBar(): void {
    const x = (GAME_WIDTH - BAR_WIDTH) / 2;
    const y = GAME_HEIGHT / 2 - BAR_HEIGHT / 2;

    this.cameras.main.setBackgroundColor(COLOUR.cloud);
    const track = this.add.graphics();
    track.fillStyle(COLOUR.softSlate, 0.25);
    track.fillRoundedRect(x, y, BAR_WIDTH, BAR_HEIGHT, BAR_HEIGHT / 2);

    const fill = this.add.graphics();
    this.load.on('progress', (fraction: number) => {
      fill.clear();
      fill.fillStyle(COLOUR.waterBlue, 1);
      fill.fillRoundedRect(
        x,
        y,
        Math.max(BAR_HEIGHT, BAR_WIDTH * fraction),
        BAR_HEIGHT,
        BAR_HEIGHT / 2,
      );
    });
  }
}
