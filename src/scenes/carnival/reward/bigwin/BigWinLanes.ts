/**
 * The Big Win's two other prizes, each a lane of its own drawn from the win's time: the friend (out of the
 * cage, a hop in the middle of the stage, into the band's pip, whose count ticks) and the blaster (thrown
 * up where the villain burst, held in the air for sale with its NEW flag, then, once the money is in it, down
 * into Granny's hands with its name; for a bank that is short, into the gold being saved for it).
 */

import Phaser from 'phaser';

import { bandleaderFor } from '../../../../entities/bandleader/bandleader.data';
import { MAP_PLACES } from '../../../../entities/world/mapPlaces.data';
import { rarityColour } from '../../../../ui/gunRarity';
import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../../utils/colour';
import { textStyle } from '../../../../utils/typography';
import { view } from '../../../../utils/view';
import type { CarnivalFx } from '../../CarnivalFx';
import {
  isShowcaseArt,
  prizeWaitsFor,
  showcaseFit,
  showcaseKey,
} from '../../launchers/art/showcase';
import { launcherDef } from '../../launchers/launcherDefs';
import { LAUNCHER_RAYS } from '../../prize/prizeArt';
import { CollectionPip } from '../../win/CollectionPip';
import type { WinPart } from '../../win/win.data';
import { WIN_ART } from '../../win/winArt';
import { singerPicture } from '../../win/winKeys';
import { newWinClock, winFrame, type WinFrame } from '../../win/winRules';
import { BIG_WIN_ART, BIG_WIN_DEPTH } from './bigwinArt';
import type { BigWinLayout } from './bigwinLayout';
import {
  BIG_WIN,
  blasterPose,
  friendPose,
  popAt,
  through,
  type Deal,
  type WinMarks,
} from './bigwinRules';

interface Pt {
  readonly x: number;
  readonly y: number;
}
const PIP_IN_MS = 160;
const PIP_PULSE_MS = 300;
const HANDS_PX = 170;
const SAVED_PX = 40;
const NAME_CLEAR_PX = 34;
const STAR_SHARE = 1.5;

/** `text` in the HUD's face, shrunk to fit the view. */
function word(scene: Phaser.Scene, text: string, tier: 'displayM' | 'displayL') {
  const t = scene.add
    .text(0, 0, text, textStyle(tier, COLOUR_HEX.cloud, COLOUR_HEX.ink))
    .setOrigin(0.5)
    .setDepth(BIG_WIN_DEPTH.words)
    .setVisible(false);
  return t.setScale(Math.min(1, (view.width - 60) / Math.max(1, t.width)));
}

export class FriendLane {
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _star: Phaser.GameObjects.Image;
  private readonly _name: Phaser.GameObjects.Text | null;
  private readonly _pip: CollectionPip;
  private readonly _frame: WinFrame = winFrame(newWinClock());
  private readonly _on: ReadonlySet<WinPart> = new Set<WinPart>(['pip']);
  private _landed = false;

  constructor(
    scene: Phaser.Scene,
    private readonly _fx: CarnivalFx,
    placeId: string,
    private readonly _l: BigWinLayout,
    private readonly _cage: { readonly x: number; readonly y: number; readonly h: number },
    first: boolean,
    private readonly _m: WinMarks,
    counts: { readonly before: number; readonly after: number },
  ) {
    const key = singerPicture(placeId).key;
    // Its picture not in yet: a plain head and shoulders, as everywhere else at a win.
    const has = scene.textures.exists(key);
    this._img = scene.add.image(0, 0, has ? key : WIN_ART.mystery).setDepth(BIG_WIN_DEPTH.friend);
    if (!has) this._img.setTint(COLOUR.grannyPink);
    this._img.setVisible(false);
    this._star = scene.add
      .image(_l.hero.x, _l.hero.y, WIN_ART.bigStar)
      .setDepth(BIG_WIN_DEPTH.burst)
      .setVisible(false);
    const name = first ? bandleaderFor(placeId)?.name : undefined;
    this._name = name ? word(scene, name, 'displayM').setPosition(_l.hero.x, _l.nameY) : null;
    const known = MAP_PLACES.some((p) => p.id === placeId);
    this._pip = new CollectionPip(
      scene,
      _l.pip,
      placeId,
      known ? counts.before : counts.after,
      counts.after,
    );
  }

  /** One frame at the win's time `t`; `alpha` fades the pip out. Returns true on the frame it lands in the pip. */
  update(t: number, alpha: number): boolean {
    const m = this._m;
    const face = this._pip.facePoint;
    const p = friendPose(t, m, this._cage, this._l.hero, {
      x: face.x,
      y: face.y,
      h: face.d,
    });
    this._img
      .setVisible(p.on)
      .setPosition(p.x, p.y)
      .setRotation(p.rot)
      .setScale(p.h / Math.max(1, this._img.height));
    const flash = through(t, BIG_WIN.friendOutMs - 60, 420);
    this._star
      .setVisible(flash > 0 && flash < 1)
      .setAlpha(1 - flash)
      .setRotation(t / 700)
      .setScale((this._l.hero.h * STAR_SHARE * (0.6 + 0.4 * flash)) / this._star.height);
    const flyFrom = m.pipMs - BIG_WIN.friendFlyMs;
    this._name?.setVisible(t >= BIG_WIN.friendOutMs + 120 && t < flyFrom);
    const lands = !this._landed && t >= m.pipMs;
    if (lands) {
      this._landed = true;
      this._pip.tick();
      this._fx.ring(face.x, face.y, 1.6, COLOUR.sunnyGold);
      this._fx.confetti(face.x, face.y, 8);
    }
    this._pip.update({
      ...this._frame,
      on: this._on,
      pipIn: popAt(through(t, flyFrom - PIP_IN_MS / 2, PIP_IN_MS)),
      pulse: through(t, m.pipMs, PIP_PULSE_MS),
      pipOut: 1 - alpha,
      close: 0,
    });
    return lands;
  }

  destroy(): void {
    this._img.destroy();
    this._star.destroy();
    this._name?.destroy();
    this._pip.destroy();
  }
}

export class BlasterLane {
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _rays: Phaser.GameObjects.Image;
  private readonly _flag: Phaser.GameObjects.Container;
  private readonly _name: Phaser.GameObjects.Text;
  private readonly _colour: number;
  private _landed = false;
  private _wordsY: number;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fx: CarnivalFx,
    readonly id: string,
    private readonly _l: BigWinLayout,
    private readonly _from: { readonly x: number; readonly y: number; readonly h: number },
    private readonly _m: WinMarks,
    private readonly _deal: Deal,
    /** When the bank covers its price (`SpendLane`). */
    private readonly _litMs: number,
    private readonly _hands: () => Pt,
    private readonly _rigTop: () => number | null,
  ) {
    this._wordsY = _l.flag.y;
    const gun = launcherDef(id);
    this._colour = gun ? rarityColour(gun.rarity) : COLOUR.sunnyGold;
    this._rays = _scene.add
      .image(0, 0, LAUNCHER_RAYS)
      .setDepth(BIG_WIN_DEPTH.blaster - 1)
      .setTint(this._colour === COLOUR.softSlate ? COLOUR.sunnyGold : this._colour)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false);
    this._img = _scene.add
      .image(0, 0, '__DEFAULT')
      .setDepth(BIG_WIN_DEPTH.blaster)
      .setVisible(false);
    this._name = word(_scene, gun?.name ?? '', 'displayL').setPosition(_l.flag.x, _l.flag.y);
    const says = _scene.make.text(
      { x: 0, y: 0, text: 'NEW', style: textStyle('bodyL', COLOUR_HEX.cloud, COLOUR_HEX.ink) },
      false,
    );
    this._flag = _scene.add
      .container(_l.flag.x, _l.flag.y - 50)
      .setDepth(BIG_WIN_DEPTH.words)
      .setVisible(false);
    this._flag.add([
      _scene.make.image({ x: 0, y: 0, key: BIG_WIN_ART.flag }, false).setScale(BAKED_SCALE),
      says.setOrigin(0.5),
    ]);
  }

  /** One frame at the win's time `t`; `alpha` fades its words. Returns true on the frame it reaches her hands. */
  update(t: number, alpha: number): boolean {
    this._picture(t);
    const since = t - this._m.landMs;
    if (this._deal !== 'buy') return false;
    const words = since >= 0 && alpha > 0;
    const pop = popAt(through(since, 0, 160));
    // The new blaster may stand taller than the one the stage was laid out for: its name keeps clear of it.
    if (words) this._wordsY = Math.min(this._wordsY, (this._rigTop() ?? Infinity) - NAME_CLEAR_PX);
    this._name.setY(this._wordsY);
    if (words) this._flag.setPosition(this._l.flag.x, this._wordsY - 50);
    // For sale it wears the flag on its corner; in her hands, over its name.
    const sale = t >= BIG_WIN.hangMs && t < this._m.flyMs;
    if (sale)
      this._flag.setPosition(
        this._l.hang.x - this._l.hang.h * 0.3,
        this._l.hang.y - this._l.hang.h * 0.4,
      );
    this._flag
      .setVisible(words || sale)
      .setScale(words ? pop : popAt(through(t, BIG_WIN.hangMs, 160)))
      .setAlpha(alpha);
    this._name.setVisible(words).setAlpha(alpha);
    if (this._landed || since < 0) return false;
    this._landed = true;
    const at = this._hands();
    this._fx.ring(at.x, at.y, 2, this._colour);
    this._fx.ring(at.x, at.y, 1.3, COLOUR.sunnyGold);
    this._fx.splash(at.x, at.y, 10, 1.2);
    return true;
  }

  private _picture(t: number): void {
    const has = (k: string): boolean => this._scene.textures.exists(k);
    // Its picture may come in while it is in the air: until then only the light spins there.
    const key = has(prizeWaitsFor(this.id)) ? prizeWaitsFor(this.id) : showcaseKey(this.id, has);
    const shown = has(key);
    if (shown && this._img.texture.key !== key) this._img.setTexture(key);
    const at =
      this._deal === 'buy' ? { ...this._hands(), h: HANDS_PX } : { ...this._l.gold, h: SAVED_PX };
    const p = blasterPose(t, this._m, this._from, this._l.hang, at);
    // Lit once it can be bought, and it swells as the coins go in.
    const lit = t >= this._litMs;
    const fed = lit ? through(t, this._m.spendMs, this._m.flyMs - this._m.spendMs) : 0;
    const swell = 1 + 0.16 * popAt(through(t, this._litMs, 220)) * (lit ? 1 : 0) + 0.2 * fed;
    const card = isShowcaseArt(this.id, key);
    this._img
      .setVisible(p.on && shown)
      .setPosition(p.x, p.y)
      .setRotation(p.rot)
      .setScale(showcaseFit(p.h * swell, this._img.width, this._img.height, card));
    this._rays
      .setVisible(p.on)
      .setPosition(p.x, p.y)
      .setRotation(t / 600)
      .setScale((BAKED_SCALE * p.h * (lit ? 2.3 : 1.1)) / 440);
  }

  destroy(): void {
    this._img.destroy();
    this._rays.destroy();
    this._flag.destroy();
    this._name.destroy();
  }
}
