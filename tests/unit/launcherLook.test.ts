/**
 * The one resolver of a launcher's look and name (`launchers/art/launcherLook.ts`): every launcher in
 * the catalogue with new art resolves only to its new pictures, never to an old one, and its name
 * and pictures come from the same id.
 */

import { describe, expect, it } from 'vitest';

import { SPRITE_KEYS } from '../../src/assets/keys';
import {
  isNewArtKey,
  launcherName,
  launcherPictureAwaited,
  launcherPictureKey,
  launcherPictures,
  launcherPictureWanted,
  wearsNewArt,
  type LauncherPurpose,
} from '../../src/scenes/carnival/launchers/art/launcherLook';
import { NEW_LAUNCHER_ART } from '../../src/scenes/carnival/launchers/art/newArt.data';
import { showcaseKey } from '../../src/scenes/carnival/launchers/art/showcase';
import { LAUNCHER_CATALOG, artIdOf } from '../../src/scenes/carnival/launchers/catalogRules';
import { launcherDef } from '../../src/scenes/carnival/launchers/launcherDefs';

const PURPOSES: readonly LauncherPurpose[] = ['card', 'hero', 'icon', 'rig'];
const everything = (): boolean => true;
const nothing = (): boolean => false;
const WITH_NEW = LAUNCHER_CATALOG.filter((r) => r.id in NEW_LAUNCHER_ART);
const WITHOUT = LAUNCHER_CATALOG.filter((r) => !(r.id in NEW_LAUNCHER_ART));

/** Every old picture a launcher could fall back to (its own id's and the one it borrows). */
function oldKeys(id: string): string[] {
  return [id, artIdOf(id)].flatMap((a) => [SPRITE_KEYS.gun(a), SPRITE_KEYS.gunHero(a)]);
}

describe('a launcher with new art', () => {
  it('has a catalogue row for every entry of NEW_LAUNCHER_ART', () => {
    const ids = new Set(LAUNCHER_CATALOG.map((r) => r.id));
    for (const id of Object.keys(NEW_LAUNCHER_ART)) expect(ids.has(id), id).toBe(true);
    expect(WITH_NEW.length).toBe(Object.keys(NEW_LAUNCHER_ART).length);
  });

  it('resolves only to its new pictures, for every purpose, whatever is loaded', () => {
    for (const r of WITH_NEW) {
      expect(wearsNewArt(r.id), r.id).toBe(true);
      for (const purpose of PURPOSES) {
        const pics = launcherPictures(r.id, purpose);
        expect(pics.length, r.id).toBeGreaterThan(0);
        for (const p of pics) {
          expect(oldKeys(r.id), `${r.id} ${purpose}`).not.toContain(p.key);
          expect(p.key, `${r.id} ${purpose}`).toContain(r.id);
          expect(p.path.startsWith('sprites/launchers/'), `${r.id} ${purpose}`).toBe(true);
        }
        // Even with every old picture loaded and the new one not, it shows nothing rather than the old.
        const onlyOld = (k: string): boolean => oldKeys(r.id).includes(k);
        expect(launcherPictureKey(r.id, purpose, onlyOld), `${r.id} ${purpose}`).toBeNull();
        expect(launcherPictureKey(r.id, purpose, everything), `${r.id} ${purpose}`).toBe(
          launcherPictureWanted(r.id, purpose).key,
        );
      }
      expect(launcherPictureWanted(r.id, 'card').key).toBe(`launcher_card_${r.id}`);
      expect(launcherPictureWanted(r.id, 'hero').key).toBe(`launcher_hero_${r.id}`);
      expect(launcherPictureAwaited(r.id)).toBe(`launcher_card_${r.id}`);
      expect(isNewArtKey(r.id, `launcher_card_${r.id}`)).toBe(true);
      expect(oldKeys(r.id)).not.toContain(showcaseKey(r.id, nothing));
      expect(oldKeys(r.id)).not.toContain(showcaseKey(r.id, (k) => oldKeys(r.id).includes(k)));
    }
  });

  it('takes its name and its pictures from the same id', () => {
    for (const r of WITH_NEW) {
      expect(launcherName(r.id), r.id).toBe(r.name);
      expect(launcherDef(r.id)?.name, r.id).toBe(launcherName(r.id));
      for (const purpose of PURPOSES)
        for (const p of launcherPictures(r.id, purpose)) expect(p.key, r.id).toContain(r.id);
    }
  });
});

describe('a launcher without new art', () => {
  it('keeps its old side picture, borrowed or its own', () => {
    for (const r of WITHOUT) {
      expect(wearsNewArt(r.id), r.id).toBe(false);
      expect(launcherPictureWanted(r.id, 'card').key, r.id).toBe(SPRITE_KEYS.gun(r.artId));
      expect(launcherPictureKey(r.id, 'card', nothing), r.id).toBeNull();
      expect(launcherName(r.id), r.id).toBe(r.name);
    }
  });

  it('has no name for an id outside the catalogue', () => {
    expect(launcherName('no_such_launcher')).toBe('');
  });
});

import { nameToBake } from '../../src/scenes/carnival/unlock/name/nameRules';

describe('the name baked ahead of an unlock', () => {
  it("is the bar's next launcher when nearly bought, never while a moment is due", () => {
    expect(nameToBake(null, { next: 'squirter', ready: true, share: 1 })).toBe('squirter');
    expect(nameToBake(null, { next: 'squirter', ready: false, share: 0.1 })).toBeNull();
    // Just bought The Squirter: the bar already shows the next one; its name must not be baked now.
    expect(nameToBake('squirter', { next: 'slime_slinger', ready: false, share: 1 })).toBeNull();
    expect(nameToBake(null, undefined)).toBeNull();
  });
});
