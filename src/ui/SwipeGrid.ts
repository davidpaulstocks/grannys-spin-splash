/**
 * A grid of big tiles that scrolls by swiping (or the mouse wheel): the one
 * list every picker uses (guns, worlds), so choosing always works the same
 * way. A finger that goes down and comes up in the same place taps the tile
 * under it; one that moves drags the grid, and a flick carries on and dies
 * away. Only the rows in or near the window are built, so a long list (80
 * guns) costs no more than a short one. The maths is in swipe/swipeScroll.ts.
 */

import Phaser from 'phaser';

import { COLOUR } from '../utils/colour';
import {
  clampScroll,
  flingAfter,
  flingStart,
  isTap,
  scrollThumb,
  scrollToShow,
  shownTiles,
  tileAt,
  tileCentre,
  type GridShape,
} from './swipe/swipeScroll';

export interface SwipeGridConfig {
  /** The window the grid scrolls in: top-left corner and size, logical px. */
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly columns: number;
  readonly tileWidth: number;
  readonly tileHeight: number;
  readonly gap: number;
  readonly count: number;
  /** Builds tile `index` as a container drawn around (0, 0) as the tile's centre. Called again whenever the tile is refreshed. Must not make anything interactive. */
  readonly drawTile: (index: number) => Phaser.GameObjects.Container;
  /** A tile was tapped (not dragged). */
  readonly onTap: (index: number) => void;
  /** The tiles in or near the window changed: fetch their art here. */
  readonly onShown?: (indices: readonly number[]) => void;
}

export interface SwipeGrid {
  /** Redraws tile `index`, or every built tile when omitted. */
  refresh(index?: number): void;
  /** Scrolls so tile `index`'s row is in view. */
  scrollTo(index: number, animate?: boolean): void;
  destroy(): void;
}

const THUMB_WIDTH = 8;
const THUMB_MIN_HEIGHT = 48;
const THUMB_INSET = 2;
const THUMB_ALPHA = 0.35;
const SCROLL_TO_MS = 260;
/** The tapped tile dips to this scale and springs back, so a tap is seen to land. */
const TAP_DIP_SCALE = 0.92;
const TAP_SPRING_MS = 180;
/** How much of the finger's newest speed is taken at each move; the rest is the speed so far. */
const SPEED_BLEND = 0.6;
/** One notch of a mouse wheel scrolls this share of what the wheel reports. */
const WHEEL_GAIN = 1;
/** The window is this much wider each side than the tiles, so a tile's outline and its tap spring are not cut off. */
const SIDE_BLEED = 8;

/** Builds the grid and starts listening. It cleans up when the scene shuts down, or on `destroy()`. */
export function createSwipeGrid(scene: Phaser.Scene, config: SwipeGridConfig): SwipeGrid {
  const shape: GridShape = {
    columns: config.columns,
    tileWidth: config.tileWidth,
    tileHeight: config.tileHeight,
    gap: config.gap,
    count: config.count,
    windowHeight: config.height,
  };
  const content = scene.add.container(config.x, config.y);
  const maskShape = scene.make.graphics({}, false);
  maskShape.fillRect(config.x - SIDE_BLEED, config.y, config.width + SIDE_BLEED * 2, config.height);
  content.setMask(maskShape.createGeometryMask());
  const thumb = scene.add.graphics();
  const zone = scene.add
    .zone(config.x + config.width / 2, config.y + config.height / 2, config.width, config.height)
    .setInteractive();

  const built = new Map<number, Phaser.GameObjects.Container>();
  let offset = 0;
  let speed = 0;
  let shownKey = '';
  let drag: { id: number; startX: number; startY: number; lastY: number; lastTime: number } | null =
    null;
  let glide: Phaser.Tweens.Tween | null = null;

  const place = (index: number, tile: Phaser.GameObjects.Container): void => {
    const at = tileCentre(shape, index);
    tile.setPosition(at.x, at.y);
    content.add(tile);
  };

  const drawThumb = (): void => {
    thumb.clear();
    const bar = scrollThumb(shape, offset, config.height, THUMB_MIN_HEIGHT);
    if (!bar) return;
    thumb.fillStyle(COLOUR.ink, THUMB_ALPHA);
    thumb.fillRoundedRect(
      config.x + config.width + THUMB_INSET,
      config.y + bar.top,
      THUMB_WIDTH,
      bar.height,
      THUMB_WIDTH / 2,
    );
  };

  /** Moves the grid to `next`, building the rows that came into reach and dropping the ones that left. */
  const setOffset = (next: number): void => {
    offset = clampScroll(shape, next);
    content.setY(config.y - offset);
    const wanted = shownTiles(shape, offset);
    const keep = new Set(wanted);
    for (const [index, tile] of built) {
      if (keep.has(index)) continue;
      tile.destroy();
      built.delete(index);
    }
    for (const index of wanted) {
      if (!built.has(index)) {
        const tile = config.drawTile(index);
        built.set(index, tile);
        place(index, tile);
      }
    }
    drawThumb();
    const key = `${wanted[0] ?? -1}-${wanted.length}`;
    if (key !== shownKey) {
      shownKey = key;
      config.onShown?.(wanted);
    }
  };

  const stopGlide = (): void => {
    glide?.stop();
    glide = null;
  };

  const onDown = (pointer: Phaser.Input.Pointer): void => {
    stopGlide();
    speed = 0;
    drag = {
      id: pointer.id,
      startX: pointer.worldX,
      startY: pointer.worldY,
      lastY: pointer.worldY,
      lastTime: pointer.event.timeStamp,
    };
  };

  const onMove = (pointer: Phaser.Input.Pointer): void => {
    if (!drag || pointer.id !== drag.id) return;
    const dy = pointer.worldY - drag.lastY;
    const elapsed = Math.max(1, pointer.event.timeStamp - drag.lastTime);
    // Dragging down moves the grid down, which is a smaller scroll.
    speed = speed * (1 - SPEED_BLEND) + (-dy / elapsed) * SPEED_BLEND;
    drag.lastY = pointer.worldY;
    drag.lastTime = pointer.event.timeStamp;
    if (isTap(pointer.worldX - drag.startX, pointer.worldY - drag.startY)) return;
    setOffset(offset - dy);
  };

  const onUp = (pointer: Phaser.Input.Pointer): void => {
    if (!drag || pointer.id !== drag.id) return;
    const tapped = isTap(pointer.worldX - drag.startX, pointer.worldY - drag.startY);
    const localX = drag.startX - config.x;
    const localY = drag.startY - config.y + offset;
    drag = null;
    if (!tapped) {
      speed = flingStart(speed);
      return;
    }
    speed = 0;
    const index = tileAt(shape, localX, localY);
    if (index < 0) return;
    config.onTap(index);
    const tile = built.get(index);
    if (!tile) return;
    tile.setScale(TAP_DIP_SCALE);
    scene.tweens.add({ targets: tile, scale: 1, duration: TAP_SPRING_MS, ease: 'Back.Out' });
  };

  const onWheel = (
    _pointer: Phaser.Input.Pointer,
    over: Phaser.GameObjects.GameObject[],
    _dx: number,
    dy: number,
  ): void => {
    // Only when the grid is the top thing under the mouse: never behind an overlay.
    if (over[0] !== zone) return;
    stopGlide();
    speed = 0;
    setOffset(offset + dy * WHEEL_GAIN);
  };

  const onUpdate = (_time: number, delta: number): void => {
    if (drag || speed === 0) return;
    const before = offset;
    setOffset(offset + speed * delta);
    speed = offset === before ? 0 : flingAfter(speed, delta);
  };

  zone.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, onDown);
  scene.input.on(Phaser.Input.Events.POINTER_MOVE, onMove);
  scene.input.on(Phaser.Input.Events.POINTER_UP, onUp);
  scene.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, onUp);
  scene.input.on(Phaser.Input.Events.POINTER_WHEEL, onWheel);
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);

  let destroyed = false;
  const destroy = (): void => {
    if (destroyed) return;
    destroyed = true;
    stopGlide();
    scene.input.off(Phaser.Input.Events.POINTER_MOVE, onMove);
    scene.input.off(Phaser.Input.Events.POINTER_UP, onUp);
    scene.input.off(Phaser.Input.Events.POINTER_UP_OUTSIDE, onUp);
    scene.input.off(Phaser.Input.Events.POINTER_WHEEL, onWheel);
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate);
    content.destroy();
    maskShape.destroy();
    thumb.destroy();
    zone.destroy();
    built.clear();
  };
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, destroy);

  setOffset(0);

  return {
    refresh(index?: number): void {
      const targets = index === undefined ? [...built.keys()] : built.has(index) ? [index] : [];
      for (const target of targets) {
        built.get(target)?.destroy();
        const tile = config.drawTile(target);
        built.set(target, tile);
        place(target, tile);
      }
    },
    scrollTo(index: number, animate = true): void {
      stopGlide();
      speed = 0;
      const to = scrollToShow(shape, index);
      if (!animate) {
        setOffset(to);
        return;
      }
      const state = { offset };
      glide = scene.tweens.add({
        targets: state,
        offset: to,
        duration: SCROLL_TO_MS,
        ease: 'Quad.Out',
        onUpdate: () => setOffset(state.offset),
      });
    },
    destroy,
  };
}
