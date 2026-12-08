/**
 * The whole band at full speed at once: a bonus, not the requirement. It adds to the act's
 * progress at a stroke, with the splash burst, at most once every few seconds.
 */

import { audioOrchestra } from '../../audio/AudioOrchestra';
import type { ShowFlowDeps } from './ShowFlow';
import { actBonus, withFullBandBonus } from './showRules';

/** A full pay of one instrument on one tick (GigScore's pay table), for the bonus. */
const FULL_PAY = 4;

/** Applies the full-band bonus at `time`; true when the act's progress has reached 1 (the act is won). */
export function fullBandBonus(d: ShowFlowDeps, time: number): boolean {
  const { kit, state, gun } = d;
  if (!state.started || state.phase !== 'play') return false;
  const bonus = withFullBandBonus(state.progress, time - state.lastBonusAt);
  if (!bonus.gained) return false;
  state.lastBonusAt = time;
  state.progress = kit.drylings.capProgress(bonus.progress, state.act);
  kit.hud.setProgress(state.progress);
  kit.hud.bonusPulse();
  kit.bloom?.wave(time);
  audioOrchestra.accent('powerup');
  const band = kit.wall.spinners;
  kit.pay.payBurst(
    band,
    Math.round(actBonus(band.length, FULL_PAY, kit.pay.groove.level, gun.coinBoost) / 2),
  );
  return state.progress >= 1;
}
