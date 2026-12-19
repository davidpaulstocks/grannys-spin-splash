/** Watches for a touch being taken away from the page (iOS cancels touches for edge swipes, calls, alerts, the app switcher) so a held grab or trigger can be let go. */

const WINDOW_EVENTS = ['touchcancel', 'pointercancel', 'blur', 'pagehide', 'contextmenu'] as const;

/** Calls `onLoss` when a touch is cancelled or the page loses focus or is hidden; returns the function that stops watching. */
export function watchTouchLoss(onLoss: () => void): () => void {
  const onHidden = (): void => {
    if (document.hidden) onLoss();
  };
  for (const name of WINDOW_EVENTS) window.addEventListener(name, onLoss, { passive: true });
  document.addEventListener('visibilitychange', onHidden);
  return () => {
    for (const name of WINDOW_EVENTS) window.removeEventListener(name, onLoss);
    document.removeEventListener('visibilitychange', onHidden);
  };
}
