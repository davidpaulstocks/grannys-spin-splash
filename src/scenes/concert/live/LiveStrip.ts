/**
 * The bus strip of the live hand-over: a slim ribbon along the top of the live new place (clear
 * of Poki's pill, the pause button and the controls) where the tour bus drives from the freed
 * bandleader to the next place's caged one, along a dotted road that lights up behind it, and the
 * next place's name and "n / 25" land at its end. Everything is baked or a picture; the strip is
 * 3.5 s long and a press ends it in 0.4 s (the scene's clock speeds up, `LiveHandover`).
 */

import Phaser from 'phaser';

import { playUpgrade } from '../../../audio/SFX';
import { bandleaderFor } from '../../../entities/bandleader/bandleader.data';
import { WORLD_DEFS } from '../../../entities/world/world.data';
import type { SaveData } from '../../../types/save';
import { addBaked, bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { EASE } from '../../../utils/tween';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { buildTopBus } from '../bus/topBus';
import { badgeText } from '../complete/completeRules';
import { roadDots, stripLayout, type StripLayout } from './liveStripLayout';
import { STRIP, STRIP_PHASES } from './live.data';

const DOT_KEY = 'live-strip-dot';
const DOT_LIT_KEY = 'live-strip-dot-lit';
const ICON_DOT_KEY = 'live-strip-icon-dot';
const DOT_R = STRIP.dotSize / 2;
const ICON_R = 20;
const POP_FROM = 0.4;
const HOP_PX = 10;

/** Bakes the strip's own small pictures (once each). */
function bakeStripArt(scene: Phaser.Scene, layout: StripLayout): string {
  bakeGraphics(scene, DOT_KEY, DOT_R + 1, (g) => {
    g.fillStyle(COLOUR.softSlate, 0.7);
    g.fillCircle(0, 0, DOT_R);
  });
  bakeGraphics(scene, DOT_LIT_KEY, DOT_R + 2, (g) => {
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillCircle(0, 0, DOT_R + 1);
  });
  bakeGraphics(scene, ICON_DOT_KEY, ICON_R + STRIP.rim, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, 0, ICON_R + 3);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillCircle(0, 0, ICON_R);
  });
  const w = layout.plate.width;
  const h = layout.size.height;
  const plateKey = `live-strip-plate-${Math.round(w)}x${h}`;
  bakeGraphicsRect(scene, plateKey, w / 2 + STRIP.rim, h / 2 + STRIP.rim, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(
      -w / 2 - STRIP.rim,
      -h / 2 - STRIP.rim,
      w + STRIP.rim * 2,
      h + STRIP.rim * 2,
      STRIP.radius + STRIP.rim,
    );
    g.fillStyle(COLOUR.cloud, STRIP.plateAlpha);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, STRIP.radius);
  });
  return plateKey;
}

export class LiveStrip {
  private readonly _layout: StripLayout;
  private readonly _root: Phaser.GameObjects.Container;
  private readonly _dots: Phaser.GameObjects.Image[] = [];
  private readonly _bus: Phaser.GameObjects.Container;
  private readonly _fromIcon: Phaser.GameObjects.Image;
  private readonly _toIcon: Phaser.GameObjects.Image;
  private readonly _name: Phaser.GameObjects.Text;
  private readonly _badge: Phaser.GameObjects.Text;
  private _lit = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    save: SaveData,
    fromId: string,
    toId: string,
    /** The next place's number on the journey (1 to 25). */
    toNumber: number,
  ) {
    const layout = stripLayout(view);
    this._layout = layout;
    const plateKey = bakeStripArt(_scene, layout);
    const centre = { x: layout.plate.x + layout.plate.width / 2, y: layout.roadY };
    const plate = addBaked(_scene, plateKey).setPosition(centre.x, centre.y);
    this._dots = roadDots(layout).map((p) => addBaked(_scene, DOT_KEY).setPosition(p.x, p.y));
    this._fromIcon = this._icon(bandleaderFor(fromId)?.spriteKey, layout.fromIcon);
    this._toIcon = this._icon(bandleaderFor(toId)?.sadKey, layout.toIcon);
    const top = buildTopBus(_scene, save, layout.size.busWidth);
    this._bus = top.root.setRotation(Math.PI / 2).setPosition(layout.fromIcon.x, layout.roadY);
    const name = WORLD_DEFS.find((w) => w.id === toId)?.name ?? '';
    this._name = _scene.add
      .text(
        layout.labelRight,
        layout.nameY,
        name,
        textStyle(layout.size.nameTier, COLOUR_HEX.ink, COLOUR_HEX.ink),
      )
      .setOrigin(1, 0.5);
    this._name.setScale(Math.min(1, layout.labelWidth / this._name.width));
    this._badge = _scene.add
      .text(
        layout.labelRight,
        layout.badgeY,
        badgeText(toNumber),
        textStyle(layout.size.badgeTier, COLOUR_HEX.softSlate, COLOUR_HEX.softSlate),
      )
      .setOrigin(1, 0.5);
    this._root = _scene.add.container(0, 0, [
      plate,
      ...this._dots,
      this._fromIcon,
      this._toIcon,
      this._bus,
      this._name,
      this._badge,
    ]);
    this._root.setDepth(STRIP.depth).setY(layout.hiddenY - layout.plate.y);
    this._name.setAlpha(0);
    this._badge.setAlpha(0);
  }

  /** A bandleader's picture fitted to the icon box, or a gold dot while it is not loaded. */
  private _icon(key: string | undefined, at: { x: number; y: number }): Phaser.GameObjects.Image {
    if (key && this._scene.textures.exists(key)) {
      const image = this._scene.add.image(at.x, at.y, key);
      return image.setScale(this._layout.size.icon / Math.max(image.width, image.height));
    }
    return addBaked(this._scene, ICON_DOT_KEY).setPosition(at.x, at.y);
  }

  /** Plays the strip (slide in, drive, arrive, slide out); resolves when it is gone. */
  play(): Promise<void> {
    const scene = this._scene;
    const layout = this._layout;
    const p = STRIP_PHASES;
    return new Promise((resolve) => {
      scene.tweens.add({
        targets: this._root,
        y: 0,
        duration: p.inMs,
        ease: 'Quad.Out',
        onComplete: () => {
          this._hop(this._fromIcon);
          const run = { t: 0 };
          scene.tweens.add({
            targets: run,
            t: 1,
            duration: p.driveMs,
            ease: 'Sine.InOut',
            onUpdate: () => this._drive(run.t),
            onComplete: () => {
              this._arrive();
              scene.time.delayedCall(p.arriveMs, () => {
                scene.tweens.add({
                  targets: this._root,
                  y: layout.hiddenY - layout.plate.y,
                  duration: p.outMs,
                  ease: 'Quad.In',
                  onComplete: () => resolve(),
                });
              });
            },
          });
        },
      });
    });
  }

  /** Removes the strip. */
  destroy(): void {
    this._root.destroy();
  }

  /** The bus is `t` (0 to 1) of the way along the road; the dots behind it light up. */
  private _drive(t: number): void {
    const l = this._layout;
    this._bus.x = l.fromIcon.x + (l.toIcon.x - l.fromIcon.x) * t;
    const lit = Math.floor(t * this._dots.length);
    while (this._lit < lit) this._dots[this._lit++]?.setTexture(DOT_LIT_KEY);
  }

  /** The bus has arrived: the next place's icon pops, its name and number land. */
  private _arrive(): void {
    const scene = this._scene;
    for (const dot of this._dots) dot.setTexture(DOT_LIT_KEY);
    playUpgrade(1);
    const to = this._toIcon;
    const base = to.scaleX;
    to.setScale(base * POP_FROM);
    scene.tweens.add({ targets: to, scale: base, duration: 320, ease: EASE.bouncy });
    for (const text of [this._name, this._badge]) {
      const scale = text.scaleX;
      text.setScale(scale * POP_FROM).setAlpha(1);
      scene.tweens.add({ targets: text, scale, duration: 320, ease: EASE.bouncy });
    }
  }

  private _hop(target: Phaser.GameObjects.Image): void {
    this._scene.tweens.add({
      targets: target,
      y: target.y - HOP_PX,
      duration: 120,
      yoyo: true,
      ease: 'Quad.Out',
    });
  }
}
