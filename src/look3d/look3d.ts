/** The 3D that failed once comes back: a world lost with the page's graphics is built again in 3D, and a page that was away is not taken for a slow one. */

import { featureOn } from '../systems/featureSwitch';
import { TEST_LINKS_ENABLED, pageSearch } from '../systems/testSave';
import { COME_BACK_MS, LOOK3D_BACK_ON, TICK } from './look3d.data';
import { CONTEXT_REBUILD } from '../systems/contextRules';
import { Failures, counted } from './look3dRules';

export const look3dBackOn = (): boolean => featureOn('look3dback', LOOK3D_BACK_ON);

/** Calls `fn` after `ms` of the page being there (the hidden time is not counted). Returns the way to stop it. */
export function afterSeen(ms: number, fn: () => void): () => void {
  if (!look3dBackOn()) {
    const t = window.setTimeout(fn, ms);
    return () => window.clearTimeout(t);
  }
  let had = 0;
  let last = performance.now();
  const timer = window.setInterval(() => {
    const now = performance.now();
    had += counted(now - last, document.hidden);
    last = now;
    if (had < ms) return;
    window.clearInterval(timer);
    fn();
  }, TICK.everyMs);
  return () => window.clearInterval(timer);
}

/** Only what this needs of the scene, so it can be tested without the engine. */
export interface SceneLike {
  readonly events: {
    once(e: string, fn: () => void): unknown;
    off(e: string, fn: () => void): unknown;
  };
  readonly game: {
    readonly renderer: unknown;
    readonly events: { emit(e: string): unknown };
  };
}

const coming = new WeakSet<object>();

/** The 3D's own graphics were lost while the game's were not: the world is built again (same wave, behind a cover) once the page is seen. */
function comeBack(scene: SceneLike): void {
  if (!look3dBackOn() || coming.has(scene)) return;
  coming.add(scene);
  const stop = afterSeen(COME_BACK_MS, () => {
    done();
    // The game's own picture is lost as well: its guard builds the world again.
    if ((scene.game.renderer as { contextLost?: boolean }).contextLost) return;
    say('3D lost: building this world again');
    scene.game.events.emit(CONTEXT_REBUILD);
  });
  const done = (): void => {
    coming.delete(scene);
    scene.events.off('shutdown', done);
    stop();
  };
  scene.events.once('shutdown', done); // the world was built again some other way
}

/** Whether one 3D part (the stage, the launcher) may still play this session. */
export class Standing {
  /** Why it is gone for the session ('' while it may play). */
  gone = '';
  private readonly _failures = new Failures();

  /** It failed for `why` in this world; the next has it again, unless it was too slow or keeps failing. */
  failed(why: string): void {
    if (this._failures.forGood(why, performance.now(), look3dBackOn())) this.gone = why;
  }

  /** ... and a world whose graphics were lost is built again. */
  left(scene: SceneLike, why: string): void {
    this.failed(why);
    if (why === 'context lost') comeBack(scene);
  }
}

/** The stage's (asked for before the 3D's own script is in) and the launcher's. */
export const stage3d = new Standing();
export const launcher3d = new Standing();

/** Says in the console which look was chosen and why; `?looksay=1` (test links) also writes it in a corner of the page, for a phone. */
export function say(what: string): void {
  console.info(`[look] ${what}`);
  if (!TEST_LINKS_ENABLED || new URLSearchParams(pageSearch()).get('looksay') !== '1') return;
  let el = document.getElementById('look-say');
  if (!el) {
    el = document.createElement('div');
    el.id = 'look-say';
    el.style.cssText =
      'position:fixed;left:6px;bottom:6px;z-index:20;pointer-events:none;font:11px monospace;color:#F5F2E8;background:#1F2138cc;padding:3px 6px;border-radius:6px;white-space:pre-line;max-width:80vw';
    document.body.appendChild(el);
  }
  el.textContent = [...(el.textContent ?? '').split('\n').filter(Boolean).slice(-4), what].join(
    '\n',
  );
}
