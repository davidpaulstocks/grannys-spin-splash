/** The bank cap at the Concert's load, wired to the save (the rule itself is in blasterPause.ts). */

import type { SaveData } from '../../types/save';
import { pageSearch, TEST_LINKS_ENABLED, testSaveLink } from '../../systems/testSave';
import type { BankStore } from './ConcertBank';
import { capBankOnLoad } from './blasterPause';
import { nextBlasterOf } from './buyOffers';
import type { ConcertEconomy } from './concertEconomy.types';

/** True when a test link is in use: its own save must allow chain testing, so it is never capped. */
function onTestSave(): boolean {
  return TEST_LINKS_ENABLED && testSaveLink(pageSearch()) !== null;
}

/**
 * Loads the save, cutting its bank to twice the next blaster's price the first time this page load
 * asks (never raising it; a test save is left alone), and returns it.
 */
export function loadCappedSave(store: BankStore, economy: ConcertEconomy): SaveData {
  const save = store.load();
  const next = nextBlasterOf(save);
  const capped = capBankOnLoad(save, next ? economy.blasterPrice(next.rung) : null, onTestSave());
  if (capped !== save) store.save(capped);
  return capped;
}
