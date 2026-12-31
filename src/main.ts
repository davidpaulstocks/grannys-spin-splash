/** Phaser game entry point. See CLAUDE.md §7.2 (target <80 lines). */

import { guardGame } from './systems/gameGuards';
import Phaser from 'phaser';

import { audioBus } from './audio/AudioBus';
import { audioOrchestra } from './audio/AudioOrchestra';
import { menuMusic } from './audio/MenuMusic';
import { askForPlayback } from './audio/ringer/ringer';
import { Conductor } from './audio/orchestra/Conductor';
import { OrchestraGraph } from './audio/orchestra/OrchestraGraph';
import { sampleBank } from './audio/orchestra/SampleBank';
import { resolveScore } from './audio/scores';
import {
  BACKGROUND_COLOUR,
  fitCameraToLogicalSize,
  RENDER_SCALE,
  SCALE_CONFIG,
  windowViewSize,
} from './config';
import type { BotSim } from './dev/botSim';
import type { RenderBands } from './dev/renderBand';
import type { RenderHum } from './dev/renderHum';
import type { RenderEntrance } from './dev/renderEntrance';
import type { RenderBlasterVoices } from './dev/renderBlasterVoices';
import type { RenderSynths } from './dev/renderSynths';
import type { EntranceDebug, RevealDebug } from './dev/revealDebug';
import type { MapDebug } from './dev/mapDebug';
import type { ConcertDebug } from './dev/concertDebug';
import type { RestoreDebug } from './dev/restoreDebug';
import type { ShowDebug } from './dev/showDebug';
import { installFlatWatch } from './phone1/installFlatWatch';
import { installSlowGear } from './slowgear/installSlowGear';
import { keepCanvasFocused } from './utils/canvasFocus';
import { redrawNow, resizeIfChanged } from './utils/canvasRefit';
import { ConcertLayoutWatch } from './utils/concertResize';
import { loadFredoka } from './utils/loadFredoka';
import { setViewSize, view } from './utils/view';
import * as poki from './poki';
import { BootScene } from './scenes/BootScene';
import { CarnivalScene } from './scenes/CarnivalScene';
import { PauseScene } from './scenes/PauseScene';
import { WheelLaunchScene } from './scenes/carnival/wheel/WheelLaunchScene';
import { LAZY_RETIRED_SCENES } from './scenes/retiredScenes.flag';
import { ResizeGuard } from './systems/resizeGuard';
import { installScreenPunch } from './systems/screenPunch';
import { carnivalLaunch, pageSearch } from './systems/testSave';
import { canvasConfig, shareWith } from './r3d/lean/oneCanvas';

declare global {
  interface Window {
    /** Dev-only escape hatch for manual frame-stepping in headless/hidden-tab testing. Stripped from prod builds. */
    __gameForDebug?: Phaser.Game;
    /** Dev-only: the live audio singletons and classes. Stripped from prod builds. */
    __audioForDebug?: Record<string, unknown>;
    /** Dev-only: the balance harness (src/dev/botSim.ts). */
    __bot?: BotSim;
    /** Dev-only: opens the gun reveal for any gun without buying it (src/dev/revealDebug.ts). */
    __revealGun?: RevealDebug;
    /** Dev-only: plays a granny's entrance without her joining (src/dev/revealDebug.ts). */
    __showGranny?: EntranceDebug;
    /** Dev-only: inspects the map (src/dev/mapDebug.ts). */
    __mapDebug?: MapDebug;
    /** Dev-only: drives and inspects the Show (src/dev/showDebug.ts). */
    __showDebug?: ShowDebug;
    /** Dev-only: drives and inspects the Concert (src/dev/concertDebug.ts). */
    __concertDebug?: ConcertDebug;
    /** Dev-only: drives and inspects the Colour-In Tour (src/dev/restoreDebug.ts). */
    __restoreDebug?: RestoreDebug;
    __restoreRobot?: import('./dev/restoreRobot').RestoreRobot;
    /** Dev-only: renders each band offline and measures its loudness (src/dev/renderBand.ts). */
    __renderBands?: RenderBands;
    /** Dev-only: brings one musician into a full band offline and reads the levels (src/dev/renderEntrance.ts). */
    __renderEntrance?: RenderEntrance;
    /** Dev-only: renders a show's pale opening (the bed and the hum) offline and reads its level (src/dev/renderHum.ts). */
    __renderHum?: RenderHum;
    /** Dev-only: renders each synthesised voice offline and reads its level (src/dev/renderSynths.ts). */
    __renderSynths?: RenderSynths;
    /** Dev-only: renders each blaster sound family offline and reads its level (src/dev/renderBlasterVoices.ts). */
    __renderBlasterVoices?: RenderBlasterVoices;
  }
}

async function boot(): Promise<void> {
  // Neither the SDK handshake nor the font may keep the canvas off the page:
  // CLAUDE.md §3 rule 9's "core gameplay never gated" means an ad blocker (or
  // a font that fails to decode) degrades the experience, never blanks it.
  // poki.init() already swallows its own failures; this is belt-and-braces
  // for anything else in the pre-boot path.
  await Promise.allSettled([poki.init(), loadFredoka()]);

  // Poki's mobile branding pill defaults to a corner that overlaps our own
  // UI — a no-op on desktop, but CLAUDE.md §12 must-fix 8 requires this
  // call regardless of platform.
  poki.movePill(0, 24);

  // The scenes of the retired games (Home, the Show, the Concert and the rest) are a separate script
  // that a Carnival launch never fetches (WP4: it was 8 scenes' worth of the 1.1 MB main script).
  const retired =
    LAZY_RETIRED_SCENES && carnivalLaunch(pageSearch())
      ? []
      : (await import('./scenes/retiredScenes')).RETIRED_SCENES;

  // BootScene boots first and preloads the launch art; HUDScene is launched by the scene that needs it.
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    ...{ backgroundColor: BACKGROUND_COLOUR, ...canvasConfig() },
    scale: SCALE_CONFIG,
    // 4 concurrent touch pointers: Phaser's default of 1 cannot see a second finger, and 2 was too
    // few (spec audit, 2026-09-12): a thumb resting on the letterbox bar beside the canvas ate a
    // slot, so "hold move button + tap to fire" dropped the fire tap. Spare pointers are cheap.
    input: { activePointers: 4 },
    scene: [BootScene, CarnivalScene, ...retired, PauseScene, WheelLaunchScene],
  });
  shareWith(game);
  keepCanvasFocused(game); // so Space and the keys work from the first move, in Poki's frame too
  guardGame(game); // frame guard, pause watchdog, texture guard, lost context, light mode on a slow phone

  // Every scene's camera shows the 1280x720 logical area at the render
  // scale (see RENDER_SCALE). Hooked here, once, rather than in each scene's
  // create(): a scene added later cannot forget it. The camera is rebuilt on
  // every scene start, so the hook is on START; Phaser's own camera manager
  // registered for that event first, so the camera exists by the time this runs.
  game.events.once(Phaser.Core.Events.READY, () => {
    for (const scene of game.scene.scenes) {
      scene.events.on(Phaser.Scenes.Events.START, () => {
        fitCameraToLogicalSize(scene);
        if (scene.scene.key === 'ConcertScene') concertLayout.noteStart();
      });
      if (scene.cameras?.main) fitCameraToLogicalSize(scene);
    }
  });

  // The view's width follows the window's shape (a phone turned, a browser resized): the canvas is
  // resized, every camera re-centred, edge-pinned things re-place themselves (utils/view.ts), and
  // the menu screens, which lay themselves out once, are drawn again.
  const RELAID_SCENES = [
    'HomeScene',
    'TourScene',
    'ShopScene',
    'GranniesScene',
    'ListenScene',
    'MapScene',
  ];
  const concertLayout = new ConcertLayoutWatch(view);
  /** A gig restarts when the screen is turned; the results screen shows the same result again. */
  const RESTARTED_ON_TURN = ['GameScene', 'ShowScene', 'ResultsScene', 'RestoreScene'];
  /**
   * Fits the canvas to the page as it is now. Poki's Inspector showed the game cropped, or left
   * small, after it changed the size of the frame the game sits in: the canvas kept the size from
   * one change earlier. Two things are done about it. The game's box is given the window's size
   * in plain pixels (it used to rely on `100vw` / `100dvh`, which a frame being resized can report
   * late), and the canvas is measured and fitted here, at once, not at Phaser's next frame.
   */
  const holder = document.getElementById('game');
  const fitCanvas = (): void => {
    if (holder && window.innerWidth > 0 && window.innerHeight > 0) {
      holder.style.width = `${window.innerWidth}px`;
      holder.style.height = `${window.innerHeight}px`;
    }
    game.scale.getParentBounds();
    game.scale.refresh();
  };
  const pageSize = () => ({ width: window.innerWidth, height: window.innerHeight });
  const guard = new ResizeGuard(pageSize());
  const applySize = (): void => {
    if (!guard.take(pageSize(), performance.now())) return; // a frame Poki has folded away is no size
    const next = windowViewSize();
    const turned = next.portrait !== view.portrait;
    const resized = resizeIfChanged(game, next.width * RENDER_SCALE, next.height * RENDER_SCALE);
    fitCanvas();
    const changed = setViewSize(next);
    for (const scene of changed ? game.scene.getScenes(true) : []) {
      fitCameraToLogicalSize(scene);
      const key = scene.scene.key;
      if (key === 'ConcertScene') concertLayout.onResize(scene, turned);
      else if (RELAID_SCENES.includes(key)) scene.scene.restart();
      else if (turned && RESTARTED_ON_TURN.includes(key)) {
        scene.scene.restart(scene.scene.settings.data);
      }
    }
    if (resized) redrawNow(game); // never paint the cleared canvas
  };
  // A frame that is animated to its new size can fire its last resize event before it has
  // settled, so the size is read again a little later; reading it twice the same changes nothing.
  const SETTLE_CHECKS_MS = [150, 500, 1200];
  let settling: number[] = [];
  const onResize = (): void => {
    applySize();
    settling.forEach((id) => window.clearTimeout(id));
    settling = SETTLE_CHECKS_MS.map((ms) => window.setTimeout(applySize, ms));
  };
  window.addEventListener('resize', onResize);
  // An iPhone only lets sound start from inside a finger's release (not its press, and not a timer
  // such as the count-in): the owner's earlier game found this on a real phone. Asking on every
  // release costs nothing once the sound is running.
  for (const name of ['pointerup', 'touchend', 'click', 'keyup'] as const) {
    window.addEventListener(
      name,
      () => {
        audioBus.init();
        audioBus.resume();
        askForPlayback(); // an iPhone with its ringer switch off
      },
      { passive: true },
    );
  }
  // The page's box can also change without the window saying so; watching it catches that.
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(onResize).observe(document.documentElement);
  }
  fitCanvas();
  // A phone too slow even for the plain 2D drops its canvas to the flat density (phone1).
  const refit = (): void => {
    resizeIfChanged(game, view.width * RENDER_SCALE, view.height * RENDER_SCALE);
    fitCanvas();
    for (const scene of game.scene.getScenes(true)) fitCameraToLogicalSize(scene);
    redrawNow(game);
  };
  installFlatWatch(game, refit);
  // Below the light mode: a phone that stays under 20 fps goes down one gear at a time, at safe moments (src/slowgear).
  installSlowGear(game, refit);
  installScreenPunch(game.canvas);
  if (import.meta.env.DEV) {
    window.__gameForDebug = game;
    // Dev-only handles for measuring the orchestra (offline renders, level
    // checks) from the console. A bare dynamic import would hand back a second
    // module instance with its own empty state, so the live ones are exposed.
    window.__audioForDebug = {
      audioBus,
      audioOrchestra,
      menuMusic,
      sampleBank,
      Conductor,
      OrchestraGraph,
      resolveScore,
    };
    // Dev-only: `localStorage.__devMute = '1'` keeps the dev build silent across
    // reloads (testing while on a call); remove the key to hear it again. Never
    // in a production bundle, so SaveManager's rule on localStorage is untouched.
    try {
      if (window.localStorage.getItem('__devMute') === '1') {
        const init = audioBus.init.bind(audioBus);
        audioBus.init = () => {
          init();
          audioBus.mute();
        };
        audioBus.mute();
        audioBus.unmute = () => undefined;
      }
    } catch {
      // Storage blocked: nothing to do.
    }
    // The balance harness: see src/dev/botSim.ts. Dynamically imported so it
    // is never in a production bundle.
    void import('./dev/botSim').then(({ installBotSim }) => {
      window.__bot = installBotSim(game);
    });
    void import('./dev/mapDebug').then(({ installMapDebug }) => {
      window.__mapDebug = installMapDebug(game);
    });
    void import('./dev/showDebug').then(({ installShowDebug }) => {
      window.__showDebug = installShowDebug(game);
    });
    void import('./dev/concertDebug').then(({ installConcertDebug }) => {
      window.__concertDebug = installConcertDebug(game);
    });
    void import('./dev/restoreDebug').then(({ installRestoreDebug }) => {
      window.__restoreDebug = installRestoreDebug(game);
    });
    void import('./dev/restoreRobot').then(({ installRestoreRobot }) => {
      window.__restoreRobot = installRestoreRobot(game);
    });
    void import('./dev/renderBand').then(({ renderBands }) => {
      window.__renderBands = renderBands;
    });
    void import('./dev/renderCarnival');
    void import('./dev/renderHum').then(({ renderHum }) => {
      window.__renderHum = renderHum;
    });
    void import('./dev/renderEntrance').then(({ renderEntrance }) => {
      window.__renderEntrance = renderEntrance;
    });
    void import('./dev/renderSynths').then(({ renderSynths }) => {
      window.__renderSynths = renderSynths;
    });
    void import('./dev/renderBlasterVoices').then(({ renderBlasterVoices }) => {
      window.__renderBlasterVoices = renderBlasterVoices;
    });
    void import('./dev/revealDebug').then(({ installRevealDebug, installEntranceDebug }) => {
      window.__revealGun = installRevealDebug(game);
      window.__showGranny = installEntranceDebug(game);
    });
  }
}

// A throw anywhere in boot() must still surface rather than vanish into an
// unhandled rejection — but it must never be the reason nothing renders.
void boot().catch((err: unknown) => console.error('[boot] failed', err));
