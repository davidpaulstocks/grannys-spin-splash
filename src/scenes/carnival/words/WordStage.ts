/**
 * Every floating word of the carnival in one place (pooled texts): coin pops, chain numbers, hit and
 * comeback words, "Shhh!", "SOLO!" and the rest. `planWord` decides; this draws. At most `WORDS.cap`
 * on screen, nearby coin pops summed into one, a chain number updated in place, the same word never
 * twice, nothing drawn over another word, the HUD, the cage corner, the blaster or the banner.
 */

import type Phaser from 'phaser';

import { setTextOnce } from '../../../utils/textOnce';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { cageGroupRect, heartsRect, launcherRect } from '../hud/hudLayout';
import { DEPTH_TEXT } from '../fxPool';
import { bannerBand } from './bannerBand';
import {
  WORDS,
  classify,
  planWord,
  type LiveWord,
  type Rect,
  type WordArea,
  type WordClass,
} from './wordRules';
import { WordSizes } from './wordSize';

/**
 * Pooled texts: the cap, room for words fading out after being pushed off, and a few more that
 * keep the last words drawn so the next "+10" or "x3" is shown without being drawn again.
 */
const POOL = WORDS.cap + 11;
/** Size of each kind against the base type (one scale, one outline, for every word). */
const SCALE: Record<WordClass, number> = { chain: 0.8, pop: 0.85, word: 1, big: 1.35 };
const LIFE_S: Record<WordClass, number> = { chain: 0.6, pop: 0.75, word: 0.8, big: 1.1 };
const RISE_PX_S = 70;
/** A word pushed off by a more important one fades out in this long, s. */
const OUT_S = 0.12;
/** A merged pop swells by this much and settles. */
const MERGE_SWELL = 0.25;

interface Slot {
  readonly text: Phaser.GameObjects.Text;
  id: number;
  /** When it was last put up (the id it had): the free text used longest ago is the one overwritten. */
  used: number;
  on: boolean;
  /** Fading out, no longer counted. */
  out: boolean;
  cls: WordClass;
  life: number;
  max: number;
  swell: number;
  /** Grown past its kind's size (a chain number with the juice on: `juice/juiceRules.counterLook`). */
  grow: number;
}

/** The HUD's right column (`hud/hudLayout.ts`): the hearts and, under them, the next launcher, as one box by its centre. */
function hudColumn(): Rect {
  const h = heartsRect(view, 3);
  const l = launcherRect(view);
  const x0 = Math.min(h.x, l.x);
  const x1 = Math.max(h.x + h.w, l.x + l.w);
  return { x: (x0 + x1) / 2, y: (h.y + l.y + l.h) / 2, w: x1 - x0, h: l.y + l.h - h.y };
}

export class WordStage {
  private readonly _slots: Slot[];
  private _ids = 0;
  /** Sizes of words already drawn once, so a word that is skipped or summed is not drawn to be measured. */
  private readonly _sizes = new WordSizes();

  /**
   * The texts are made as they are first needed, not all with the scene: each is a canvas and a
   * texture, and nine of them were a tenth of the work of building a world.
   */
  constructor(private readonly _scene: Phaser.Scene) {
    this._slots = [];
  }

  /**
   * A free text for `str` in `colour`: one that already shows exactly that (drawing a word and
   * sending it to the graphics chip is most of what a hit costs, and the same few words come
   * round again and again), else a new one while there is room, else the one used longest ago.
   */
  private _free(str: string, colour: string): Slot | null {
    let oldest: Slot | null = null;
    for (const s of this._slots) {
      if (s.on) continue;
      if (s.text.text === str && s.text.style.color === colour) return s;
      if (!oldest || s.used < oldest.used) oldest = s;
    }
    if (this._slots.length >= POOL) return oldest;
    const slot: Slot = {
      text: this._scene.add
        .text(0, 0, '', textStyle('displayM', '#FFC93C', '#1F2138'))
        .setOrigin(0.5)
        .setDepth(DEPTH_TEXT)
        .setVisible(false),
      id: 0,
      used: 0,
      on: false,
      out: false,
      cls: 'word',
      life: 0,
      max: 1,
      swell: 0,
      grow: 1,
    };
    this._slots.push(slot);
    return slot;
  }

  /** A word that floats up and fades at (x, y), if it earns its place; `grow` draws it larger than its kind (and recolours it when it is merged into). */
  float(x: number, y: number, str: string, colour: string, big: boolean, grow = 1): void {
    const cls = classify(str, big);
    // Its size before deciding where it may stand: remembered, or drawn once (in its colour) to find out.
    let size = this._sizes.get(str);
    let free: Slot | null = null;
    if (!size) {
      free = this._free(str, colour);
      if (!free) return;
      setTextOnce(free.text, str, colour);
      size = { w: free.text.width, h: free.text.height };
      this._sizes.set(str, size);
    }
    const k = SCALE[cls] * grow;
    const ask = { cls, text: str, x, y, w: size.w * k, h: size.h * k };
    const plan = planWord(ask, this._live(), this._area());
    if (plan.act === 'skip') return;
    if (plan.act === 'merge') {
      const into = this._slots.find((s) => s.on && !s.out && s.id === plan.id);
      if (!into) return;
      // The colour is set before the text so the word is drawn once, not twice.
      if (grow !== 1) {
        into.text.style.color = colour;
        into.grow = grow;
      }
      into.text.setText(plan.text);
      into.life = 0;
      into.swell = 1;
      return;
    }
    for (const id of plan.evict) {
      const s = this._slots.find((o) => o.on && o.id === id);
      if (s) {
        s.out = true;
        s.life = Math.max(s.life, s.max - OUT_S);
      }
    }
    free ??= this._free(str, colour);
    if (!free) return;
    free.on = true;
    free.out = false;
    free.id = ++this._ids;
    free.used = free.id;
    free.cls = cls;
    free.life = 0;
    free.max = LIFE_S[cls];
    free.swell = 0;
    free.grow = grow;
    setTextOnce(free.text, str, colour);
    free.text.setScale(k).setPosition(plan.x, plan.y).setAlpha(1).setVisible(true);
  }

  /** Steps the words by `dt` real seconds. */
  update(dt: number): void {
    for (const s of this._slots) {
      if (!s.on) continue;
      s.life += dt;
      s.text.y = Math.max(view.top + WORDS.hudPx, s.text.y - RISE_PX_S * dt);
      s.swell = Math.max(0, s.swell - dt * 5);
      s.text.setScale(SCALE[s.cls] * s.grow * (1 + MERGE_SWELL * s.swell));
      s.text.setAlpha(Math.max(0, 1 - Math.max(0, s.life / s.max - 0.5) / 0.5));
      if (s.life >= s.max) {
        s.on = false;
        s.out = false;
        s.text.setVisible(false);
      }
    }
  }

  /** How many words are up (for tests and the debug read-out). */
  get count(): number {
    return this._slots.filter((s) => s.on && !s.out).length;
  }

  destroy(): void {
    for (const s of this._slots) s.text.destroy();
  }

  private _live(): LiveWord[] {
    return this._slots
      .filter((s) => s.on && !s.out)
      .map((s) => ({
        id: s.id,
        cls: s.cls,
        text: s.text.text,
        x: s.text.x,
        y: s.text.y,
        w: s.text.displayWidth,
        h: s.text.displayHeight,
        age: s.life,
      }));
  }

  private _area(): WordArea {
    // The HUD (`hud/hudLayout.ts`): words stand under the hearts and the next launcher, and off the cage.
    const g = cageGroupRect(view);
    const cage: Rect = { x: g.x + g.w / 2, y: g.y + g.h / 2, w: g.w, h: g.h };
    const blaster: Rect = {
      x: view.centreX,
      y: view.bottom - WORDS.blasterUpPx / 2,
      w: WORDS.blasterHalfPx * 2,
      h: WORDS.blasterUpPx,
    };
    const band = bannerBand();
    return {
      left: view.left + 8,
      right: view.right - 8,
      top: view.top + WORDS.hudPx,
      bottom: view.bottom - 8,
      avoid: band ? [cage, hudColumn(), blaster, band] : [cage, hudColumn(), blaster],
    };
  }
}
