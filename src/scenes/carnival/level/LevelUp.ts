/**
 * A level-up's moment (about 1.1 s; play goes on through it), with no words (the owner, 2026-12-25:
 * "less words to show the upgrade: plus and a big number counting up"): the meter's steps flash and
 * burst and its numeral swells to the new level; the new power's big icon flies up from the meter's
 * end over turning rays, lands with a ring burst and a climbing chime, "+30%" counts up under it; the
 * wash runs out from it as a ring of water, popping the wall; then the icon drops into its slot in the
 * row of powers held. Light mode: no rays, confetti or flash. With `LEVEL_LITERAL` (the default) the
 * moment is `LevelUpLiteral.ts` instead: a picture of the effect, diving into Granny's launcher.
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
import { LEVEL_UP } from './level.data';
import { gainText, giftGain } from './levelGain';
import type { LevelHud } from './LevelHud';
import { giftKey, raysKey } from './levelIconArt';
import { LevelWash } from './LevelWash';
import { LevelEcho } from './LevelEcho';
import { LEVEL_LITERAL } from './levelLiteral.data';
import { playLiteral } from './LevelUpLiteral';

const DEPTH = 80;

export class LevelUp {
  private readonly _wash: LevelWash;
  private readonly _echo: LevelEcho;

  constructor(
    private readonly _p: ScenePieces,
    private readonly _hud: LevelHud,
  ) {
    this._wash = new LevelWash(_p);
    this._echo = new LevelEcho(_p);
  }

  /** Plays the moment for reaching `level` (`badge` false: no picture in the middle, the launcher only). */
  play(level: number, badge = true): void {
    if (LEVEL_LITERAL) {
      playLiteral(this._p, this._hud, this._wash, this._echo, level, badge);
      return;
    }
    const p = this._p;
    const s = p.scene;
    const g = giftGain(level);
    const r = LEVEL_UP.iconR[view.portrait ? 'portrait' : 'landscape'];
    const from = this._hud.giftPoint();
    const spot = {
      x: (view.left + view.right) / 2,
      y: view.top + (playBottom() - view.top) * LEVEL_UP.spotShare,
    };
    this._hud.celebrate(level);
    p.audio.accent('full');
    calmRush(POLISH_HOLD_S * 1000 + LEVEL_UP.ms);
    const light = lightFx();
    const up = LEVEL_UP.flyUpMs;
    const landAt = up + LEVEL_UP.holdMs;

    const rays = light
      ? null
      : s.add
          .image(spot.x, spot.y, raysKey(s, r * 2.7, LEVEL_UP.rays))
          .setScale(0)
          .setDepth(DEPTH);
    if (rays) {
      s.tweens.add({
        targets: rays,
        scale: BAKED_SCALE,
        delay: up - 80,
        duration: 260,
        ease: 'Back.easeOut',
      });
      s.tweens.add({ targets: rays, angle: 50, duration: landAt + 200, ease: 'Linear' });
      s.tweens.add({
        targets: rays,
        alpha: 0,
        delay: landAt - 60,
        duration: 220,
        onComplete: () => rays.destroy(),
      });
    }

    const icon = s.add
      .image(from.x, from.y, giftKey(s, g.gift, r))
      .setScale(BAKED_SCALE * 0.32)
      .setDepth(DEPTH + 1);
    s.tweens.add({
      targets: icon,
      x: spot.x,
      y: spot.y,
      scale: BAKED_SCALE,
      duration: up,
      ease: 'Back.easeOut',
      onComplete: () => this._landed(spot, r, level),
    });
    s.tweens.add({
      targets: icon,
      angle: { from: -14, to: 0 },
      duration: up,
      ease: 'Quad.easeOut',
    });

    const counts = g.value >= LEVEL_UP.countFrom;
    const big = LEVEL_UP.numberScale;
    const num = s.add
      .text(
        spot.x,
        spot.y + r + 46,
        gainText(g, counts ? 0 : 1),
        textStyle('displayXL', LEVEL_UP.colour, '#1F2138'),
      )
      .setOrigin(0.5)
      .setScale(0)
      .setDepth(DEPTH + 2);
    const count = { k: 0 };
    s.tweens.add({ targets: num, scale: big, delay: up - 40, duration: 200, ease: 'Back.easeOut' });
    s.tweens.add({
      targets: count,
      k: 1,
      delay: up,
      duration: counts ? LEVEL_UP.countMs : 1,
      ease: 'Quad.easeOut',
      onUpdate: () => num.setText(gainText(g, counts ? count.k : 1)),
      onComplete: () => {
        num.setText(gainText(g, 1));
        s.tweens.add({
          targets: num,
          scale: big * 1.2,
          duration: 110,
          yoyo: true,
          ease: 'Quad.easeOut',
        });
      },
    });
    s.tweens.add({
      targets: num,
      alpha: 0,
      y: num.y - 16,
      delay: landAt,
      duration: 220,
      onComplete: () => num.destroy(),
    });

    const home = this._hud.rowPoint(g.gift, level);
    s.tweens.add({
      targets: icon,
      x: home.x,
      y: home.y,
      scale: BAKED_SCALE * (15 / r),
      delay: landAt,
      duration: LEVEL_UP.flyDownMs,
      ease: 'Quad.easeIn',
      onComplete: () => {
        icon.destroy();
        this._hud.landGift(g.gift, level);
      },
    });
    this._wash.start(spot.x, spot.y, up);
  }

  /** The big icon has arrived: a ring burst, confetti (not in light mode) and the chime that climbs with the level. */
  private _landed(spot: { x: number; y: number }, r: number, level: number): void {
    const p = this._p;
    const fx = p.fx();
    fx.ring(spot.x, spot.y, r / 22, COLOUR.sunnyGold);
    fx.ring(spot.x, spot.y, r / 34, COLOUR.cloud);
    p.audio.accent('combo', Math.max(1, Math.min(5, level - 1)));
    if (!lightFx()) fx.confetti(spot.x, spot.y, LEVEL_UP.confetti);
  }

  /** Per frame (world ms): the wash's ring. */
  update(dtMs: number): void {
    this._wash.update(dtMs);
    this._echo.update(dtMs);
  }

  destroy(): void {
    this._echo.destroy();
  }

  /** Creatures still waiting for this moment's wash. */
  get washing(): boolean {
    return this._wash.pending > 0;
  }
}
