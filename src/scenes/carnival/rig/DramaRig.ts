/** Plays the caging and freeing shot lists (data in drama.data.ts) on an ArcStage: shadow, slam, drain, locks, explosion, flood, fireworks. */

import Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { COLOUR } from '../../../utils/colour';
import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { fragmentFlights } from '../../show/climax/climaxRules';
import { SHATTER } from '../../show/climax/climax.data';
import type { ArcStage } from '../ArcStage';
import { ART } from '../carnivalArt';
import type { CarnivalFx } from '../CarnivalFx';
import type { CarnivalState } from '../carnivalState';
import {
  DRAMA_CAMERA_ZOOM,
  FIREWORK_COLOURS,
  SHADOW_ALPHA,
  VIGNETTE_ALPHA,
  type DramaRow,
} from './drama.data';
import { advance, createRunner, isDone, type Runner } from './scriptRunner';

export interface DramaHost {
  readonly scene: Phaser.Scene;
  readonly state: CarnivalState;
  readonly fx: CarnivalFx;
  arc(): ArcStage | null;
  /** True when the rig, not play, breaks the padlocks. */
  scriptedLocks: boolean;
  announce(text: string, colour: string): void;
}

const DEPTH = { shadow: 7, light: 8, vignette: 60, pieces: 50 } as const;

export class DramaRig {
  private _run: Runner | null = null;
  private readonly _shadow: Phaser.GameObjects.Image;
  private readonly _vignette: Phaser.GameObjects.Image;
  private readonly _light: Phaser.GameObjects.Image;
  private readonly _base: number;
  private readonly _pieces: Phaser.GameObjects.Image[] = [];

  constructor(private readonly _h: DramaHost) {
    const s = _h.scene;
    this._base = s.cameras.main.zoom;
    this._shadow = s.add
      .image(view.centreX, view.centreY, ART.dim)
      .setDepth(DEPTH.shadow)
      .setAlpha(0)
      .setDisplaySize(view.width * 0.9, view.height * 1.3);
    this._vignette = s.add
      .image(view.centreX, view.centreY, ART.vignette)
      .setDepth(DEPTH.vignette)
      .setAlpha(0)
      .setDisplaySize(view.width * 1.6, view.height * 2.2);
    this._light = s.add
      .image(view.centreX, view.centreY, ART.glow)
      .setDepth(DEPTH.light)
      .setAlpha(0)
      .setBlendMode(Phaser.BlendModes.ADD);
  }

  /** Starts a shot list. */
  play(rows: readonly DramaRow[], startAt = 0): void {
    const r = createRunner(rows);
    r.clock = startAt;
    while (r.next < r.rows.length && (r.rows[r.next]?.t ?? Infinity) < startAt) r.next++;
    this._run = r;
  }

  /** True while a shot list is still to finish. */
  get playing(): boolean {
    return this._run !== null && !isDone(this._run);
  }

  update(dtMs: number): void {
    if (!this._run) return;
    for (const row of advance(this._run, dtMs)) this._perform(row);
  }

  private _tween(targets: object, props: object, ms: number, ease = 'Sine.easeOut'): void {
    this._h.scene.tweens.add({ targets, ...props, duration: ms, ease });
  }

  private _perform(row: DramaRow): void {
    const { scene, state, fx } = this._h;
    const arc = this._h.arc();
    const p = row.p ?? {};
    const c = arc?.creaturePoint ?? { x: view.centreX, y: view.centreY };
    switch (row.action) {
      case 'silhouette':
        this._h.announce('', '#fff');
        break;
      case 'shadow':
        this._shadow.setX(view.left - 200).setAlpha(0);
        this._tween(
          this._shadow,
          { x: view.right + 200, alpha: SHADOW_ALPHA },
          p.ms ?? 900,
          'Sine.easeInOut',
        );
        scene.time.delayedCall(p.ms ?? 900, () => this._tween(this._shadow, { alpha: 0 }, 400));
        break;
      case 'freeze':
        fx.ring(c.x, c.y, 1.4, COLOUR.cloud);
        break;
      case 'slam':
        fx.ring(c.x, c.y + 120, 2.6, COLOUR.cloud);
        fx.ring(c.x, c.y + 120, 4.2, COLOUR.sunnyGold);
        fx.splash(c.x, c.y + 150, 14, 1.6, COLOUR.cloud);
        break;
      case 'glint':
        this._light
          .setPosition(c.x, c.y)
          .setAlpha(0)
          .setScale(BAKED_SCALE * 2.2)
          .setTint(0xfff1b0);
        this._tween(this._light, { alpha: 0.8, scale: BAKED_SCALE * 3 }, 220);
        this._tween(this._light, { alpha: 0 }, 500);
        break;
      case 'suck':
        audioOrchestra.setFullness(0);
        fx.coins(c.x, c.y, 0);
        break;
      case 'drain':
        this._tween(this._vignette, { alpha: VIGNETTE_ALPHA }, 1100);
        break;
      case 'lock':
        if (this._h.scriptedLocks && arc) {
          state.freezeMs = Math.max(state.freezeMs, 120);
          arc.setBroken(p.n ?? 1, (x, y) => {
            fx.confetti(x, y, 16);
            fx.ring(x, y, 1.6, COLOUR.sunnyGold);
            fx.kick();
          });
        }
        break;
      case 'blast':
        this._light
          .setPosition(c.x, c.y)
          .setScale(BAKED_SCALE * 4)
          .setTint(0xffffff)
          .setAlpha(1);
        this._tween(this._light, { alpha: 0, scale: BAKED_SCALE * 8 }, 600);
        fx.ring(c.x, c.y, 3, COLOUR.cloud);
        fx.kick(true);
        break;
      case 'explode':
        this._explode(arc);
        break;
      case 'leap':
        arc?.free((x, y) => fx.confetti(x, y, 60));
        audioOrchestra.accent('cheer', 3);
        break;
      case 'flood':
        if (arc) this._tween(arc.dim, { alpha: 0 }, 500);
        this._tween(this._vignette, { alpha: 0 }, 800);
        audioOrchestra.setFullness(1);
        this._light
          .setPosition(c.x, c.y)
          .setTint(COLOUR.sunnyGold)
          .setScale(BAKED_SCALE * 5)
          .setAlpha(0.9);
        this._tween(this._light, { alpha: 0, scale: BAKED_SCALE * 12 }, 900);
        break;
      case 'fireworks':
        for (let i = 0; i < (p.n ?? 4); i++) {
          scene.time.delayedCall(i * 260, () => {
            const x = view.left + view.width * (0.15 + 0.7 * ((i * 0.37) % 1));
            const y = view.top + view.height * (0.18 + 0.25 * ((i * 0.61) % 1));
            fx.confetti(x, y, 36);
            fx.ring(x, y, 2.4, FIREWORK_COLOURS[i % FIREWORK_COLOURS.length] ?? COLOUR.sunnyGold);
            fx.kick();
          });
        }
        break;
      case 'zoom':
        if (DRAMA_CAMERA_ZOOM)
          this._tween(scene.cameras.main, { zoom: this._base * (p.k ?? 1) }, p.ms ?? 400);
        break;
      case 'shake':
        fx.kick(!!p.big);
        break;
      case 'hitstop':
        state.freezeMs = Math.max(state.freezeMs, p.ms ?? 100);
        break;
      case 'slowmo':
        state.slowMs = Math.max(state.slowMs, p.ms ?? 600);
        break;
      default:
        break;
    }
  }

  /** The cage flies apart in cropped pieces (the same pieces the show's climax cuts). */
  private _explode(arc: ArcStage | null): void {
    const box = arc?.cageBox();
    if (!arc || !box) return;
    arc.hideCage();
    const scene = this._h.scene;
    const { cols, rows } = SHATTER;
    for (const key of box.keys) {
      const src = scene.textures.get(key).getSourceImage();
      const cw = src.width / cols;
      const ch = src.height / rows;
      for (const f of fragmentFlights(cols, rows)) {
        const img = scene.add
          .image(
            box.x + ((f.col + 0.5) / cols - 0.5) * box.w,
            box.footY - (1 - (f.row + 0.5) / rows) * box.h,
            key,
          )
          .setOrigin((f.col + 0.5) / cols, (f.row + 0.5) / rows)
          .setDisplaySize(box.w, box.h)
          .setCrop(f.col * cw, f.row * ch, cw, ch)
          .setDepth(DEPTH.pieces);
        this._pieces.push(img);
        scene.tweens.add({
          targets: img,
          x: img.x + f.vx * 1.1,
          y: img.y + f.vy * 0.9 + 420,
          angle: f.spin,
          alpha: 0,
          duration: SHATTER.lifeMs,
          ease: 'Quad.easeOut',
          onComplete: () => {
            img.destroy();
            this._pieces.splice(this._pieces.indexOf(img), 1);
          },
        });
      }
    }
  }

  /** Puts the camera and overlays back. */
  reset(): void {
    this._run = null;
    this._shadow.setAlpha(0);
    this._vignette.setAlpha(0);
    this._light.setAlpha(0);
    this._h.scene.cameras.main.setZoom(this._base);
    for (const p of this._pieces) p.destroy();
    this._pieces.length = 0;
  }

  destroy(): void {
    this.reset();
    for (const o of [this._shadow, this._vignette, this._light]) o.destroy();
  }
}
