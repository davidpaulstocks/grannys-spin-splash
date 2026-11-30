/**
 * Changing granny from Home: a tap on Granny opens the picker; choosing one
 * plays her entrance the first time (LET'S GO! puts her to use, Later keeps
 * the current one) and is instant after that. Opening the picker is what
 * clears the NEW badge.
 */

import type Phaser from 'phaser';

import { markGranniesSeen, markGrannyMet, needsEntrance } from '../../systems/GrannyJoining';
import { saveManager } from '../../systems/SaveManager';
import type { UnlockManager } from '../../systems/UnlockManager';
import { showGrannyEntrance } from '../../ui/GrannyEntrance';
import { showGrannyPicker } from '../../ui/GrannyPicker';

/**
 * Opens the picker over `scene`. `onChanged` runs when the granny in use has
 * changed, or the badge has been cleared, so the screen can redraw itself.
 */
export function openGrannyChoice(
  scene: Phaser.Scene,
  unlocks: UnlockManager,
  onChanged: () => void,
): void {
  const before = saveManager.load();
  // The tiles are built from the save as it was, so a new granny still wears NEW inside the picker.
  saveManager.save(markGranniesSeen(before));
  showGrannyPicker(scene, {
    save: before,
    onPick: (id) => {
      if (!needsEntrance(saveManager.load(), id)) {
        unlocks.selectGranny(id);
        onChanged();
        return;
      }
      const met = (): void => saveManager.save(markGrannyMet(saveManager.load(), id));
      showGrannyEntrance(scene, {
        grannyId: id,
        onLetsGo: () => {
          met();
          unlocks.selectGranny(id);
        },
        onLater: met,
        onClosed: onChanged,
      });
    },
  });
}
