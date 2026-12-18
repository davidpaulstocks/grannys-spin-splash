/**
 * Restarting a scene that cannot re-lay itself after the screen has changed shape without being
 * turned (a browser window dragged, a phone's address bar hiding): one restart, once the size has
 * stopped changing, so a drag does not restart the scene on every step.
 */

/** The size must hold still this long before the scene restarts, ms. */
export const SETTLED_RESTART_MS = 450;

/** The part of a scene this needs. */
interface RestartableScene {
  readonly scene: { restart(data?: object): unknown; readonly settings: { readonly data: object } };
}

const pending = new Map<RestartableScene, number>();

/** Restarts `scene` with its own data once no further size change has come for `SETTLED_RESTART_MS`. */
export function restartWhenSettled(scene: RestartableScene): void {
  const earlier = pending.get(scene);
  if (earlier !== undefined) window.clearTimeout(earlier);
  pending.set(
    scene,
    window.setTimeout(() => {
      pending.delete(scene);
      scene.scene.restart(scene.scene.settings.data);
    }, SETTLED_RESTART_MS),
  );
}
