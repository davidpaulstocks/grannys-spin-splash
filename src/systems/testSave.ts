/**
 * The unlocked test links. `?guns=all` plays from a separate test save in
 * which every gun is already owned; `?unlock=all` plays from another in which
 * every gun is owned and every gig of every world holds three stars, so every
 * world, gig and Jam is open and every granny has joined. The player's real
 * save is never read or written while either link is in use (each test save
 * has its own storage key), so progress on the same device is safe. Test
 * links like `?venue=&gig=`, `?jam=` and `?listen`, to be removed with them
 * before submission (BACKLOG.md).
 */

/** Which test save a link asks for: every gun owned, or everything open. */
export type TestSaveKind = 'guns' | 'everything';

const GUNS_PARAM = 'guns';
const UNLOCK_PARAM = 'unlock';
const ALL = 'all';

/** The test save the address asks for, or null for the player's own save. */
export function testSaveLink(search: string): TestSaveKind | null {
  const params = new URLSearchParams(search);
  if (params.get(UNLOCK_PARAM) === ALL) return 'everything';
  return params.get(GUNS_PARAM) === ALL ? 'guns' : null;
}

/** The page's query string, or none where there is no page (unit tests). */
export function pageSearch(): string {
  return typeof window === 'undefined' ? '' : window.location.search;
}
