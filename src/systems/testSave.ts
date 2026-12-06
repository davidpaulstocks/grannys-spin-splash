/**
 * The all-guns test link: `?guns=all` plays from a separate test save in
 * which every gun is already owned, so each gun can be tried without earning
 * it. The player's real save is never read or written while the link is in
 * use (the test save has its own storage key), so progress on the same
 * device is safe. A test link like `?venue=&gig=`, `?jam=` and `?listen`,
 * to be removed with them before submission (BACKLOG.md).
 */

const GUNS_PARAM = 'guns';
const ALL_GUNS = 'all';

/** True when the address asks for the all-guns test save. */
export function allGunsLink(search: string): boolean {
  return new URLSearchParams(search).get(GUNS_PARAM) === ALL_GUNS;
}

/** The page's query string, or none where there is no page (unit tests). */
export function pageSearch(): string {
  return typeof window === 'undefined' ? '' : window.location.search;
}
