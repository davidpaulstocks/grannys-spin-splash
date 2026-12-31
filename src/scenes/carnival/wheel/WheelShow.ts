/**
 * The uplifted wheel as the end-of-place card (it stands in for `WheelCard`, with the same interface for
 * the win moment and the launch overlay): the whole screen is the stage. A very big wheel of world
 * pictures spins and lands on the next world (`WheelDeck`), then an aeroplane flies over the painted map
 * to it and dives in (`MapFlyover`); if the map's panels are not in by then the paper board's flight plays
 * instead (it never waits). The result was chosen and saved long before; this is theatre over it.
 */

import Phaser from 'phaser';

import { saveManager } from '../../../systems/SaveManager';
import { view } from '../../../utils/view';
import { COLOUR } from '../../../utils/colour';
import type { WheelNext } from '../../../types/save';
import { diveFade, diveScale } from '../win/winRules';
import type { Rect } from '../win/winLayout';
import type { CardFrame, WheelHooks } from './WheelCard';
import { ALL_WORLDS } from './chooser';
import { doneIds, mapIndexOf } from './stage';
import { UPLIFT_TIME, WHEEL_PICTURES, type WheelTimes } from './wheel.data';
import { painted, queueThumbs } from './wheelArt';
import { phaseAt, tileOf } from './wheelFrame';
import { upliftAngle, type Screen } from './upliftRules';
import { WheelDeck } from './WheelDeck';
import { MapFlyover } from './MapFlyover';
import { queueFlightPanels } from './flyPanels';
import { WheelFlight } from './WheelFlight';
import { PITCH } from './WheelBoard';
import { setWheelCovers } from './wheelCover';

/** Over everything the game draws on its own (the hearts, the pause button, the coin pill, the aim ring). */
const COVER_DEPTH = 9500;
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

export class WheelShow {
  readonly ready = true;
  fade = 1;
  readonly bus = null;
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _back: Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle;
  private readonly _deck: WheelDeck;
  private readonly _screen: Screen;
  private readonly _winner: number;
  private readonly _n: number;
  private _map: MapFlyover | null = null;
  private _paper: { holder: Phaser.GameObjects.Container; flight: WheelFlight } | null = null;
  private _useMap = false;
  private _decided = false;
  private _landed = false;
  private _lastT = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    _rect: Rect,
    depth: number,
    private readonly _choice: WheelNext,
    private readonly _fromId: string,
    private readonly _t0: number,
    private readonly _hooks: WheelHooks,
    private readonly _times: WheelTimes = UPLIFT_TIME,
  ) {
    const scene = _scene;
    this._screen = { left: view.left, right: view.right, top: view.top, bottom: view.bottom };
    this._n = _choice.ring.length;
    this._winner = Math.max(0, _choice.ring.findIndex((s) => s.id === _choice.id));
    this._box = scene.add.container(0, 0).setDepth(Math.max(depth, COVER_DEPTH)).setVisible(false); // over the game's own readouts, which have no place under a full-screen moment
    const cx = (view.left + view.right) / 2;
    const cy = (view.top + view.bottom) / 2;
    this._back = painted(scene, 'backdrop')
      ? scene.add
          .image(cx, cy, WHEEL_PICTURES.backdrop.key)
          .setScale(Math.max(view.width / 1080, view.height / 1920) * 1.02)
      : scene.add.rectangle(cx, cy, view.width + 8, view.height + 8, COLOUR.cloud);
    this._box.add(this._back);
    this._deck = new WheelDeck(scene, this._screen, _choice, (n) => _hooks.tick(n));
    this._box.add(this._deck.root);
    // The map's panels are asked for at once (the win's prefetch has usually done it); a hop needs only some of them.
    queueThumbs(scene, [..._choice.ring.map((c) => c.id), ...ALL_WORLDS]); // the decoys that flick past too
    if (_times.flightMs > 0) queueFlightPanels(scene, _fromId, _choice.id, view.width, view.height);
    if (!scene.load.isLoading() && scene.load.list.size > 0) scene.load.start();
  }

  /** Per frame; `to` and `baseY` are the painted card's targets (unused: the flight ends on the destination). */
  update(p: CardFrame, _to: { x: number; y: number }, _baseY?: number): void {
    const dt = Math.min(64, Math.max(0, p.tMs - this._lastT));
    this._lastT = p.tMs;
    const wt = p.tMs - this._t0;
    const { phase, k } = phaseAt(Math.max(0, wt), this._times);
    const ended = p.dive > 0;
    const t = this._times;
    const angle = upliftAngle(ended ? 1e9 : Math.max(0, wt), this._n, this._winner, t);
    const spinK = clamp01((wt - t.idleMs) / t.spinMs);
    this._deck.warm(phase === 'idle' ? 4 : 1);
    if (phase !== 'idle' && !this._map && t.flightMs > 0) {
      this._map = MapFlyover.tryMake(this._scene, this._screen, this._fromId, this._choice.id, doneIds(saveManager.load()).add(this._fromId));
      if (this._map) this._box.add(this._map.root);
    }
    if ((phase === 'land' || phase === 'fly') && !this._landed) {
      this._landed = true;
      this._hooks.land(this._choice.gold);
    }
    const flyK = phase === 'fly' ? clamp01(k / 0.14) : 0;
    this._deck.update(angle, spinK, phase, phase === 'fly' ? flyK : k, p.tMs);
    if (phase === 'fly' && !this._decided) this._decide();
    const showMap = phase === 'fly' && !ended;
    if (this._map) {
      this._map.show(showMap && this._useMap);
      if (showMap && this._useMap) {
        this._map.update(k, dt, p.tMs);
        // The wheel drops away as the map rises under it (about a quarter of a second).
        const e = 1 - (1 - flyK) * (1 - flyK);
        this._map.root.setAlpha(1).setY((1 - e) * view.height * 0.45);
        this._deck.root.setY(e * view.height * 0.5);
      }
    }
    if (this._paper) {
      this._paper.holder.setVisible(showMap && !this._useMap);
      if (showMap && !this._useMap) this._paper.flight.update(k, flyK);
    }
    if (ended && this._map && this._useMap) {
      // After the flight the last frame stays (flash and all) while the card dives away.
      this._map.show(true);
      this._map.update(1, 0, p.tMs);
    }
    setWheelCovers(true);
    const scale = diveScale(p.dive, 1.12);
    const fade = 1 - diveFade(p.dive);
    this._box
      .setVisible(true)
      .setScale(scale)
      .setPosition((1 - scale) * ((view.left + view.right) / 2), (1 - scale) * ((view.top + view.bottom) / 2))
      .setAlpha(Math.min(1, p.cardIn * 2) * this.fade * (this._landed && !ended ? 1 : Math.max(fade, 0.0001)));
  }

  /** At the start of the flight: the map if its start and destination are in, else the paper board; and the whoosh. */
  private _decide(): void {
    this._decided = true;
    this._useMap = !!this._map?.ready;
    this._hooks.fly?.(this._times.flightMs);
    if (this._useMap) return;
    const done = doneIds(saveManager.load());
    done.add(this._fromId);
    const size = Math.min(view.width, view.height) * 0.9;
    const cx = (view.left + view.right) / 2;
    const cy = (view.top + view.bottom) / 2;
    const flight = new WheelFlight(
      this._scene,
      done,
      this._choice.id,
      tileOf(Math.max(0, mapIndexOf(this._fromId))),
      tileOf(Math.max(0, mapIndexOf(this._choice.id))),
      Math.min(size, PITCH * 6),
      { x: cx, y: cy },
    );
    const holder = this._scene.add.container(cx, cy);
    holder.add(flight.root);
    this._box.add(holder);
    this._paper = { holder, flight };
  }

  get box(): Phaser.GameObjects.Container {
    return this._box;
  }

  get spots(): {
    from: { x: number; y: number };
    to: { x: number; y: number };
    villain: { x: number; y: number };
    lit: { x: number; y: number }[];
    h: number;
  } {
    const o = { x: 0, y: 0 };
    return { from: o, to: o, villain: o, lit: [], h: view.height };
  }

  hide(): void {
    setWheelCovers(false);
    this._box.setVisible(false);
  }

  destroy(): void {
    setWheelCovers(false);
    this._paper?.flight.destroy();
    this._map?.destroy();
    this._deck.destroy();
    this._box.destroy();
  }
}
