/**
 * Everything that says "the next launcher is coming" before it opens (docs/CARNIVAL_UNLOCK_MOMENT_
 * STRATEGY.md section 4), and the charge after the catch: the glow and its sparks (`WarmGlow`), the
 * ring from the muzzle and the riser while READY, and the console's `ready` line. It reads the shop's
 * gate each frame. The cue as the bar crosses 90% is now the band's (`notchNotes.ts`).
 */

import type Phaser from 'phaser';

import { rarityColour } from '../../../ui/gunRarity';
import { COLOUR } from '../../../utils/colour';
import type { CarnivalFx } from '../CarnivalFx';
import { launcherDef } from '../launchers/launcherDefs';
import type { ScenePieces } from '../sceneHosts';
import type { WarmView } from './ReadyGate';
import { LOG, WARM } from './unlock.data';
import { unlockSound } from './unlockSound';
import { WarmGlow, type GlowState } from './WarmGlow';

/** A launcher's tier colour (gold when it is not in the catalogue). */
export function colourOf(id: string): number {
  const gun = launcherDef(id);
  return gun ? rarityColour(gun.rarity) : COLOUR.sunnyGold;
}

/** What the moment tells the cues each frame. */
export interface CueState {
  /** A moment is under way (OPEN to CATCH): the glow is out of the way. */
  readonly showing: boolean;
  /** A power shot is loaded, and the caught launcher's colour. */
  readonly charged: boolean;
  readonly chargeColour: number;
}

export class ReadyCues {
  private readonly _glow: WarmGlow;
  /** The launcher whose READY was written to the console; the riser. */
  private _readyLogged: string | null = null;
  private _rising = false;

  constructor(
    scene: Phaser.Scene,
    private readonly _fx: CarnivalFx,
    private readonly _pieces: ScenePieces,
  ) {
    this._glow = new WarmGlow(scene);
  }

  /** The glow's alpha now (the debug read-out). */
  get glow(): number {
    return Math.round(this._glow.alpha * 100) / 100;
  }

  /** One frame of real time, ms. */
  update(dtMs: number, v: WarmView | undefined, c: CueState): void {
    const rig = this._pieces.rig();
    const m = rig?.muzzle();
    // A launcher carried in (gold from an earlier play) is offered calmly: no ring, no riser.
    const loud = !!v?.ready && !v.calm;
    if (loud && v?.next && v.next !== this._readyLogged) {
      this._readyLogged = v.next;
      console.info(`${LOG} ready ${v.next}`);
      if (m) this._fx.ring(m.x, m.y, WARM.readyRing, colourOf(v.next));
    }
    const rising = loud && !c.showing;
    if (rising && !this._rising) unlockSound.riserStart();
    if (!rising && this._rising) unlockSound.riserStop();
    this._rising = rising;
    const spot = rig && m ? { muzzle: m, forks: rig.forks() } : null;
    this._glow.update(dtMs, glowState(v, c), spot);
  }

  destroy(): void {
    unlockSound.riserStop();
    this._glow.destroy();
  }
}

/** The charge after a catch, else WARM or READY in the next launcher's colour, else nothing. */
function glowState(v: WarmView | undefined, c: CueState): GlowState {
  if (c.charged) return { mode: 'charge', share: 1, colour: c.chargeColour, dimmed: false };
  if (c.showing || !v?.next) return { mode: 'off', share: 0, colour: 0, dimmed: false };
  // Carried in (not earned this session): a steady warm glow, not READY's pulse.
  const mode = v.share >= 1 && !v.calm ? 'ready' : v.share >= WARM.fromShare ? 'warm' : 'off';
  return { mode, share: v.share, colour: colourOf(v.next), dimmed: v.dimmed };
}
