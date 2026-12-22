/**
 * Every floating word of the carnival in one place (pooled texts): coin pops, chain numbers, hit and
 * comeback words, "Shhh!", "SOLO!" and the rest. `planWord` decides; this draws. At most `WORDS.cap`
 * on screen, nearby coin pops summed into one, a chain number updated in place, the same word never
 * twice, nothing drawn over another word, the HUD, the cage corner, the blaster or the banner.
 */

import type Phaser from 'phaser';

import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { BOTTOM_STRIP_PX, TOP_STRIP_PX } from '../carnival.data';
import { homeSpot } from '../cageLayout';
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

/** Pooled texts: the cap plus room for words fading out after being pushed off. */
const POOL = WORDS.cap + 4;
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
  on: boolean;
  /** Fading out, no longer counted. */
  out: boolean;
  cls: WordClass;
  life: number;
  max: number;
  swell: number;
}

export class WordStage {
  private readonly _slots: Slot[];
  private _ids = 0;

  constructor(scene: Phaser.Scene) {
    this._slots = Array.from({ length: POOL }, () => ({
      text: scene.add
        .text(0, 0, '', textStyle('displayM', '#FFC93C', '#1F2138'))
        .setOrigin(0.5)
        .setDepth(DEPTH_TEXT)
        .setVisible(false),
      id: 0,
      on: false,
      out: false,
      cls: 'word' as WordClass,
      life: 0,
      max: 1,
      swell: 0,
    }));
  }

  /** A word that floats up and fades at (x, y), if it earns its place. */
  float(x: number, y: number, str: string, colour: string, big: boolean): void {
    const cls = classify(str, big);
    const free = this._slots.find((s) => !s.on);
    if (!free) return;
    // Measure it at its size before deciding where it may stand.
    free.text.setText(str).setScale(SCALE[cls]);
    const ask = { cls, text: str, x, y, w: free.text.displayWidth, h: free.text.displayHeight };
    const plan = planWord(ask, this._live(), this._area());
    if (plan.act === 'skip') return;
    if (plan.act === 'merge') {
      const into = this._slots.find((s) => s.on && !s.out && s.id === plan.id);
      if (!into) return;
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
    free.on = true;
    free.out = false;
    free.id = ++this._ids;
    free.cls = cls;
    free.life = 0;
    free.max = LIFE_S[cls];
    free.swell = 0;
    free.text.setColor(colour).setPosition(plan.x, plan.y).setAlpha(1).setVisible(true);
  }

  /** Steps the words by `dt` real seconds. */
  update(dt: number): void {
    for (const s of this._slots) {
      if (!s.on) continue;
      s.life += dt;
      s.text.y = Math.max(view.top + WORDS.hudPx, s.text.y - RISE_PX_S * dt);
      s.swell = Math.max(0, s.swell - dt * 5);
      s.text.setScale(SCALE[s.cls] * (1 + MERGE_SWELL * s.swell));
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
    const home = homeSpot({
      left: view.left,
      centreX: view.centreX,
      top: view.top + TOP_STRIP_PX,
      bottom: view.bottom - BOTTOM_STRIP_PX,
      portrait: view.portrait,
    });
    // The cage and its row of padlock pips under it.
    const cage: Rect = { x: home.x, y: home.y + 30, w: home.h * 1.3, h: home.h + 90 };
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
      avoid: band ? [cage, blaster, band] : [cage, blaster],
    };
  }
}
