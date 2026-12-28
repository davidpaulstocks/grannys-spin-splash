/**
 * A level-up's moment shown as what it does (`levelLiteral.data.ts`; about 1.1 s, play goes on): the
 * meter's steps burst and its numeral swells; the power's literal badge (a picture of the effect on the
 * throw, `levelLiteralArt.ts`) flies up from the meter over turning rays, lands with a ring and a climbing
 * chime, "+30%" under it for a power that grows by a share; the wash runs out from it; then the badge
 * dives into Granny's launcher, which kicks and glows, and the next throws fly gold (`LevelEcho`). With
 * `badge` false (a chain stamp or the banner would be covered) only the meter, the wash and the launcher
 * show. Light mode: no rays or confetti.
 */

import { lightFx } from '../../../systems/lightFx';
import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { playBottom } from '../playArea';
import type { ScenePieces } from '../sceneHosts';
import { calmRush } from '../rush/attachRush';
import { POLISH_HOLD_S } from '../rush/rush.data';
import { hudLean } from '../hud/hudLeanState';
import { playLeanLevelUp } from '../hud/leanLevelUp';
import { LEVEL_UP, type LevelGift } from './level.data';
import { setLevelBadgeUp } from './levelBadgeGate';
import type { LevelEcho } from './LevelEcho';
import { gainText, giftGain } from './levelGain';
import type { LevelHud } from './LevelHud';
import { raysKey } from './levelIconArt';
import { LITERAL } from './levelLiteral.data';
import { literalKey } from './levelLiteralArt';
import { showsNumber } from './levelLiteralRules';
import type { LevelWash } from './LevelWash';

const DEPTH = 80;

/** The whole moment, ms. */
export const LITERAL_MS = LITERAL.flyUpMs + LITERAL.holdMs + LITERAL.flyDownMs;

/** Plays the literal moment for reaching `level`. */
export function playLiteral(
  p: ScenePieces,
  hud: LevelHud,
  wash: LevelWash,
  echo: LevelEcho,
  level: number,
  badge: boolean,
): void {
  const s = p.scene;
  const g = giftGain(level);
  hud.celebrate(level);
  p.audio.accent('full');
  calmRush(POLISH_HOLD_S * 1000 + LITERAL_MS);
  const spot = {
    x: (view.left + view.right) / 2,
    y:
      view.top +
      (playBottom() - view.top) * LITERAL.spotShare[view.portrait ? 'portrait' : 'landscape'],
  };
  if (!badge) {
    const m = p.fire().host.muzzle();
    echo.arrive(g.gift);
    p.audio.accent('combo', Math.max(1, Math.min(5, level - 1)));
    wash.start(m.x, m.y, 0);
    return;
  }
  if (hudLean()) {
    const landMs = LITERAL.flyUpMs;
    const arrive = (gift: LevelGift): void => echo.arrive(gift);
    playLeanLevelUp(p, { gift: g.gift, level, landMs, arriveMs: LITERAL_MS, arrive });
    wash.start(spot.x, spot.y, landMs);
    return;
  }
  setLevelBadgeUp(true);
  const r = LITERAL.badgeR[view.portrait ? 'portrait' : 'landscape'];
  const up = LITERAL.flyUpMs;
  const landAt = up + LITERAL.holdMs;
  const from = hud.giftPoint();

  if (!lightFx()) {
    const rays = s.add
      .image(spot.x, spot.y, raysKey(s, r * 2.5, LEVEL_UP.rays))
      .setScale(0)
      .setDepth(DEPTH);
    s.tweens.add({
      targets: rays,
      scale: BAKED_SCALE,
      delay: up - 80,
      duration: 240,
      ease: 'Back.easeOut',
    });
    s.tweens.add({ targets: rays, angle: 45, duration: landAt + 120, ease: 'Linear' });
    s.tweens.add({
      targets: rays,
      alpha: 0,
      delay: landAt - 80,
      duration: 200,
      onComplete: () => rays.destroy(),
    });
  }

  const icon = s.add
    .image(from.x, from.y, literalKey(s, g.gift, r))
    .setScale(BAKED_SCALE * 0.3)
    .setDepth(DEPTH + 1);
  s.tweens.add({
    targets: icon,
    x: spot.x,
    y: spot.y,
    scale: BAKED_SCALE,
    duration: up,
    ease: 'Back.easeOut',
    onComplete: () => {
      const fx = p.fx();
      fx.ring(spot.x, spot.y, r / 22, COLOUR.sunnyGold);
      fx.ring(spot.x, spot.y, r / 34, COLOUR.cloud);
      p.audio.accent('combo', Math.max(1, Math.min(5, level - 1)));
      if (!lightFx()) fx.confetti(spot.x, spot.y, LEVEL_UP.confetti);
    },
  });

  if (showsNumber(g.gift)) {
    const num = s.add
      .text(
        spot.x,
        spot.y + r + 34,
        gainText(g, 1),
        textStyle('displayL', LEVEL_UP.colour, '#1F2138'),
      )
      .setOrigin(0.5)
      .setScale(0)
      .setDepth(DEPTH + 2);
    s.tweens.add({ targets: num, scale: 1, delay: up - 40, duration: 200, ease: 'Back.easeOut' });
    s.tweens.add({
      targets: num,
      alpha: 0,
      delay: landAt - 60,
      duration: 160,
      onComplete: () => num.destroy(),
    });
  }

  // The badge holds, gives a small nod, then dives into the launcher.
  s.tweens.add({
    targets: icon,
    scale: BAKED_SCALE * 1.08,
    delay: up + 120,
    duration: 160,
    yoyo: true,
    ease: 'Quad.easeOut',
  });
  const m = p.fire().host.muzzle();
  s.tweens.add({
    targets: icon,
    x: m.x,
    y: m.y,
    scale: BAKED_SCALE * 0.22,
    delay: landAt,
    duration: LITERAL.flyDownMs,
    ease: 'Quad.easeIn',
    onComplete: () => {
      icon.destroy();
      setLevelBadgeUp(false);
      echo.arrive(g.gift);
    },
  });
  wash.start(spot.x, spot.y, up);
}
