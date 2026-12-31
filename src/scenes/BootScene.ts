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

import { resumePlace } from './carnival/resume';
import { startWheelOverlay } from './carnival/wheel/wheelLaunch';
import { lateAudioOn } from './carnival/warm/lateAudio';
import { startBackstage } from './carnival/warm/backstageGate';
import { withPack } from './carnival/worlds/worldPacks';
import Phaser from 'phaser';

import { SPRITE_KEYS } from '../assets/keys';
import { audioOrchestra } from '../audio/AudioOrchestra';
import { GRANNY_DEFS } from '../entities/granny/granny.data';
import { queueGrannyPoses } from '../entities/granny/grannyArtLoader';
import { INSTRUMENT_ART_READY } from '../entities/spinner/instrumentArt.data';
import { queueVisitorArt } from '../entities/visitor/visitorArtLoader';
import { queueGunArt, startupGunIds } from '../entities/gun/gunArtLoader';
import { FINALE_BACKDROP_ID, FINALE_ID } from '../entities/world/finale.data';
import { DEFAULT_WORLD_ID, WORLD_DEFS } from '../entities/world/world.data';
import { preloadWorldBackground, preloadWorldThumb } from '../entities/world/worldBackgrounds';
import * as poki from '../poki';
import { hideLoadingScreen, setLoadingProgress } from '../systems/loadingScreen';
import { setGrannyJoinByPath } from '../systems/GrannyJoining';
import { saveManager } from '../systems/SaveManager';
import { installTouchGuards } from '../systems/touchGuards';
import {
  concertActive,
  drySpellActive,
  mapLink,
  pageSearch,
  carnivalLaunch,
  restoreActive,
  restorePlaceLink,
} from '../systems/testSave';
import type { GameSceneData, ShowSceneData } from '../types/sceneData';
import { view } from '../utils/view';
import { scheduleDeferredArt } from '../systems/deferredArt';
import { bootArtPlan } from '../systems/leanBoot';
import { concertBootScene, concertPlaceFor } from './concert/concertRouting';
import { RESTORE_SCENE, restoreLaunchData, restorePlaceFor } from './restore/restoreRouting';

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
 * A show link: `?show=garden` opens that place's Show (docs/DRY_SPELL_PLAN.md) directly, open or
 * not (`?show=finale` opens the Grand Finale). A test link like the ones above, to be removed with them;
 * it combines with `?guns=all` and `?unlock=all`.
 */
export function showLink(search: string): { worldId: string } | null {
  const id = new URLSearchParams(search).get('show');
  if (id === FINALE_ID) return { worldId: FINALE_ID };
  const venue = WORLD_DEFS.find((w) => w.id === id);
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
  const linked = showLink(search)?.worldId;
  const carnival = carnivalLaunch(search);
  if (carnival) return carnival.placeLinked ? carnival.placeId : resumePlace(saveManager.load());
  // The Grand Finale is not a world: it plays in front of the Garden's painting.
  if (linked === FINALE_ID) return FINALE_BACKDROP_ID;
  const save = saveManager.load();
  // The Concert opens on the player's current place, whichever world was last chosen.
  const landing =
    (restoreActive()
      ? restorePlaceFor(save, restorePlaceLink(search))
      : concertActive()
        ? concertPlaceFor(save)
        : null) ?? save.selectedWorldId;
  return linked ?? reviewLink(search)?.worldId ?? landing;
}

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    this._buildLoadingBar();
    // The orchestra's instruments decode in the background and never hold
    // the loading bar — play starts as soon as the art is in.
    // A Concert launch starts it after the art (create), so the two do not share a phone's bandwidth.
    const plan = bootArtPlan(this._leanLaunch(), carnivalLaunch(pageSearch()) !== null);
    if (!plan.audioAfterArt) audioOrchestra.preload();

    // Every granny's portrait (the pickers show them all); the playing poses only for the one in use.
    // The Carnival shows only her back (a giant launcher's tiny Granny, TinyGranny.ts).
    if (plan.grannyFronts) for (const g of GRANNY_DEFS) queueGrannyPoses(this, g.id, ['front']);
    if (plan.grannyPoses) queueGrannyPoses(this, saveManager.load().selectedGrannyId);
    // Only the guns the player owns and the next few to save for: the rest of the eighty are
    // fetched when the Shop shows them (gunArtLoader.ts).
    queueGunArt(this, startupGunIds(saveManager.load().unlockedGuns));
    // Every world's small picture (the tiles), but only the backdrop and the visitors of the world
    // the player lands in: the rest are fetched when their world is opened (worldBackgrounds.ts).
    const firstWorld = firstWorldId();
    if (carnivalLaunch(pageSearch())) startBackstage(this.game, firstWorld);
    if (plan.worldThumbs) for (const w of WORLD_DEFS) preloadWorldThumb(this, w.id);
    preloadWorldBackground(this, firstWorld);
    if (plan.gigVisitors) queueVisitorArt(this, firstWorld);
    // Painted instruments for the spinners — only the ones that exist, so an
    // icon not yet painted costs no 404 and its spinner keeps the drawn badge.
    for (const icon of plan.allInstruments ? INSTRUMENT_ART_READY : []) {
      this.load.image(SPRITE_KEYS.instrumentIcon(icon), SPRITE_KEYS.instrumentIconPath(icon));
    }
    if (plan.gigVisitors) this.load.image(SPRITE_KEYS.goldenSpinner, SPRITE_KEYS.goldenSpinnerPath);
    if (plan.titleArt) this.load.image(SPRITE_KEYS.titleWordmark, 'sprites/ui/wordmark.webp');
    this.load.image(SPRITE_KEYS.hintHand, SPRITE_KEYS.hintHandPath);
    // The Shop's swirl frame: the one painted for the way the screen is held (the other is fetched if the phone is turned).
    if (!plan.titleArt) {
      // Lean boot: the menus' flourish is fetched with the rest, in the background.
    } else if (view.portrait) {
      this.load.image(SPRITE_KEYS.titleFlourishTall, SPRITE_KEYS.titleFlourishTallPath);
    } else {
      this.load.image(SPRITE_KEYS.titleFlourish, SPRITE_KEYS.titleFlourishPath);
    }

    // The pause button's art is loaded for everyone who plays the gigs (16 KB): the button shows whenever
    // a finger is in use, which a touchscreen laptop can decide halfway through a gig. The Carnival has its own.
    if (plan.pauseButton) this.load.image(SPRITE_KEYS.pauseButton, SPRITE_KEYS.pauseButtonPath);
  }

  create(): void {
    setGrannyJoinByPath(concertActive());
    poki.gameLoadingFinished();
    installTouchGuards(document);
    // A launch into the Concert keeps the page's loading screen up until that scene's first frame.
    const lean = this._leanLaunch();
    if (lean) {
      // A Carnival launch starts the instruments after its first frame (carnival/warm/lateAudio.ts).
      if (!carnivalLaunch(pageSearch()) || !lateAudioOn()) audioOrchestra.preload();
      if (!carnivalLaunch(pageSearch()))
        scheduleDeferredArt(this.game, ['RestoreScene', 'ConcertScene', 'LiveHandover', 'TourBus']);
    } else if (!restoreActive()) hideLoadingScreen(); // RestoreScene takes it away at its first frame (a lean launch keeps it up)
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
    const review = reviewLink(pageSearch());
    if (review) {
      this.scene.start('GameScene', {
        grannyId: save.selectedGrannyId,
        gunId: save.selectedGunId,
        ...review,
      } satisfies GameSceneData);
      return;
    }
    const carnival = carnivalLaunch(pageSearch());
    if (carnival) {
      // The Carnival is the game. A first launch is the first world's cold open with the teaching
      // hand, a returning player resumes at their next world; a `?place=` test link names its own.
      const { placeLinked, ...data } = carnival;
      const place = placeLinked ? carnival.placeId : resumePlace(save);
      // Its gang's pack was asked for with the start-up art; the loading screen stays up for it.
      withPack(place, () => {
        this.scene.start('CarnivalScene', { ...data, placeId: place });
        startWheelOverlay(this, place);
      });
      return;
    }
    if (restoreActive()) {
      // The Colour-In Tour: straight into the current place (the Garden on a first launch).
      this.scene.start(RESTORE_SCENE, restoreLaunchData(save, restorePlaceLink(pageSearch())));
      return;
    }
    if (concertActive()) {
      // The Concert: straight into the current place (the Garden on a first launch), never a menu.
      const to = concertBootScene(save);
      const data = {
        worldId: to.worldId ?? '',
        grannyId: save.selectedGrannyId,
        gunId: save.selectedGunId,
      };
      this.scene.start(to.key, to.worldId === null ? undefined : (data satisfies ShowSceneData));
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

  /** True when this launch goes straight into a place (the Colour-In Tour's or the Concert's) and no test link takes it elsewhere. */
  private _leanLaunch(): boolean {
    const search = pageSearch();
    if (listenLink(search) || mapLink(search) || showLink(search) || reviewLink(search))
      return false;
    // The Carnival keeps the page's loading screen up until its first frame, and needs none of the menus' art.
    if (restoreActive() || carnivalLaunch(search)) return true;
    if (!concertActive()) return false;
    return concertBootScene(saveManager.load()).key === 'ConcertScene';
  }

  /** Feeds the real loading progress to the bar on the page (index.html), which stands over the canvas. */
  private _buildLoadingBar(): void {
    this.load.on('progress', (fraction: number) => setLoadingProgress(fraction));
  }
}
