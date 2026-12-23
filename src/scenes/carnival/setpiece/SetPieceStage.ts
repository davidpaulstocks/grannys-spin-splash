/**
 * The stage the set pieces and big moments play on: it notices each one the wall throws, gives it its
 * warning cue, rope, shield and growth, thumps when its feet come down, and runs what happens when it
 * is splashed (`PieceFlair.ts`). Creatures never hurt the player: nothing here takes anything away.
 */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { LOW_POWER } from '../../../config';
import { SPRITE_KEYS } from '../../../assets/keys';
import { view } from '../../../utils/view';
import { BALLOON_ID, PARADE, PINATA_ID } from '../bigmoment/bigMoment.data';
import { journeyIndex, setPieceOf, type SetPiece } from './setPieceRules';
import { bakeSetPieceArt, SWOOSH_KEY } from './setPieceArt';
import type { FlairHost } from './PieceFlair';
import { ParadeTally, balloonDown, pieceDown, pinataDown } from './PieceFlair';
import { beatOf, cueOf, loomScale, swingGeom } from './setPieceMotion';
import { isSetPieceMove } from './setPieceMoves';
import { REST_PX } from './setPieceMotion.data';
import { sfxClink, sfxThump, sfxWarn } from './setPieceSound';
import { restX } from './moveKit';
import type { Bounds } from '../behaviours';
import type { CarnivalState } from '../carnivalState';
import type { CarnivalTarget } from '../CarnivalTarget';

const DEPTH_CUE = 12;
const DEPTH_ROPE = 9;
const ROPE_COLOUR = 0x6b4a2e;
const ROPE_W = 5;
const SHIELD_SHARE = 0.62;
const GLITTER_EVERY_S = 0.09;
const THUMP_MIN_SHOW = 0.5;

interface Track {
  readonly t: CarnivalTarget;
  readonly piece: SetPiece | null;
  readonly kind: 'piece' | 'balloon' | 'pinata';
  readonly nominal: number;
  readonly cue: Phaser.GameObjects.Image;
  rope: Phaser.GameObjects.Graphics | null;
  shield: Phaser.GameObjects.Image | null;
  readonly tally: ParadeTally | null;
  cueOn: boolean;
  beat: number;
  glitter: number;
  done: boolean;
}

export class SetPieceStage {
  private readonly _tracks = new Map<CarnivalTarget, Track>();
  private readonly _place: number;
  private _tally: ParadeTally | null = null;
  /** Everything the stage has made, for the tests and the debug hook. */
  readonly log: string[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _host: FlairHost,
    placeId: string,
    private readonly _state: CarnivalState,
    private readonly _wave: () => number,
  ) {
    this._place = journeyIndex(placeId);
    bakeSetPieceArt(_scene);
  }

  /** Whether any set piece or big moment is on the wall now. */
  get busy(): boolean {
    return this._tracks.size > 0;
  }

  /** The ids on the wall now. */
  ids(): string[] {
    return [...this._tracks.values()].map((k) => k.t.def.id);
  }

  /** One frame, after the field has moved everything. */
  update(dtS: number): void {
    this._state.waveInRound = this._wave();
    this._state.featureBusyAt = this._busyNow() ? this._state.roundMs : this._state.featureBusyAt;
    const list = this._host.field().list;
    this._register(list.filter((t) => t.alive && !this._tracks.has(t) && this._known(t)));
    for (const [t, k] of this._tracks) {
      if (!t.alive || !list.includes(t)) {
        if (!k.done && t.state === 'live') this._escaped(k);
        this._drop(t, k);
        continue;
      }
      if (t.state !== 'live') {
        if (!k.done) this._down(k);
        this._hideBits(k);
        continue;
      }
      this._step(k, dtS);
    }
  }

  /** A set piece, a big moment's target or a boss is out. */
  private _busyNow(): boolean {
    return this._tracks.size > 0 || this._host.field().list.some((t) => t.isBoss && t.alive);
  }

  private _known(t: CarnivalTarget): boolean {
    const id = t.def.id;
    return id === BALLOON_ID || id === PINATA_ID || setPieceOf(id) !== undefined;
  }

  private _register(fresh: CarnivalTarget[]): void {
    const balloons = fresh.filter((t) => t.def.id === BALLOON_ID);
    if (balloons.length > 0) this._lineUp(balloons);
    for (const t of fresh) this._add(t);
  }

  /** The balloons of a parade follow each other on one track from one side. */
  private _lineUp(bs: CarnivalTarget[]): void {
    const first = bs[0];
    if (!first) return;
    this._tally = new ParadeTally(bs.length);
    const b = this._host.field().bounds;
    bs.forEach((t, i) => {
      t.m.dir = first.m.dir;
      t.m.cy = first.m.cy;
      t.m.y = first.m.cy;
      t.m.x =
        restX(first.m.dir > 0 ? -1 : 1, b, t.size) - first.m.dir * i * PARADE.spacing * t.size;
    });
  }

  private _add(t: CarnivalTarget): void {
    const piece = setPieceOf(t.def.id) ?? null;
    const kind = t.def.id === BALLOON_ID ? 'balloon' : t.def.id === PINATA_ID ? 'pinata' : 'piece';
    const cue = this._scene.add
      .image(0, 0, SWOOSH_KEY)
      .setScale(BAKED_SCALE)
      .setDepth(DEPTH_CUE)
      .setVisible(false);
    const k: Track = {
      t,
      piece,
      kind,
      nominal: t.size,
      cue,
      rope: null,
      shield: null,
      tally: kind === 'balloon' ? this._tally : null,
      cueOn: false,
      beat: 0,
      glitter: 0,
      done: false,
    };
    const roped = piece?.extras.rope !== undefined || kind === 'pinata';
    if (roped) k.rope = this._scene.add.graphics().setDepth(DEPTH_ROPE);
    if (piece?.extras.shield) k.shield = this._shieldImage(piece, t);
    const spin = piece?.extras.spin ?? 0;
    const loom = t.def.behaviour === 'loom';
    t.onPlace = (img): void => {
      if (loom) img.setScale(img.scaleX * loomScale(t.m.age), img.scaleY * loomScale(t.m.age));
      if (spin) img.setRotation(img.rotation + spin * t.m.age);
    };
    this._tracks.set(t, k);
    this.log.push(`add ${t.def.id}`);
    if (kind === 'pinata') this._host.hud().shout('PINATA!', '#FF6BA8', 900);
    if (kind === 'balloon' && this._tally && t === this._firstBalloon())
      this._host.hud().shout('GOLDEN PARADE!', '#FFC93C', 900);
  }

  private _firstBalloon(): CarnivalTarget | null {
    for (const k of this._tracks.keys()) if (k.def.id === BALLOON_ID) return null;
    return this._host.field().list.find((t) => t.def.id === BALLOON_ID) ?? null;
  }

  private _shieldImage(p: SetPiece, t: CarnivalTarget): Phaser.GameObjects.Image | null {
    const art = p.extras.shield?.art;
    if (!art) return null;
    const key = SPRITE_KEYS.visitor(art);
    if (!this._scene.textures.exists(key)) return null;
    const img = this._scene.add.image(0, 0, key).setDepth(DEPTH_CUE - 1);
    const f = this._scene.textures.getFrame(key);
    img.setScale((t.size * SHIELD_SHARE) / Math.max(1, Math.max(f.width, f.height)));
    return img;
  }

  private _step(k: Track, dtS: number): void {
    const t = k.t;
    const b = this._host.field().bounds;
    const move = t.def.behaviour;
    if (move === 'loom') t.size = k.nominal * loomScale(t.m.age);
    if (isSetPieceMove(move)) this._cue(k, b);
    this._rope(k, b);
    this._shield(k);
    if (move === 'hop' || move === 'drop' || move === 'sidestep') this._thumps(k, b);
    if (k.piece?.role === 'critter' && (t.m.show ?? 1) > 0.5 && !LOW_POWER) {
      k.glitter += dtS;
      if (k.glitter >= GLITTER_EVERY_S) {
        k.glitter = 0;
        this._host.fx().trail(t.x, t.y);
      }
    }
  }

  private _cue(k: Track, b: Bounds): void {
    const t = k.t;
    let c =
      isSetPieceMove(t.def.behaviour) && k.kind !== 'balloon'
        ? cueOf(t.def.behaviour, t.m, b, k.nominal)
        : null;
    // A balloon waiting off screen shows where the parade will come from.
    if (!c && k.kind === 'balloon' && !t.m.entered)
      c = { x: t.m.dir > 0 ? b.left : b.right, y: t.m.y, from: t.m.dir > 0 ? 'left' : 'right' };
    const img = k.cue;
    if (!c) {
      k.cueOn = false;
      img.setVisible(false);
      return;
    }
    const inset = REST_PX + 10;
    const x = c.from === 'top' ? c.x : c.from === 'left' ? c.x + inset : c.x - inset;
    const y = c.from === 'top' ? c.y + inset : c.y;
    const rot = c.from === 'top' ? Math.PI / 2 : c.from === 'left' ? 0 : Math.PI;
    const pulse = 0.55 + 0.45 * Math.sin(t.m.age * 16);
    img.setVisible(true).setPosition(x, y).setRotation(rot).setAlpha(pulse);
    if (!k.cueOn) {
      k.cueOn = true;
      sfxWarn(c.from === 'left' ? -1 : c.from === 'right' ? 1 : 0);
    }
  }

  private _rope(k: Track, b: Bounds): void {
    const g = k.rope;
    if (!g) return;
    g.clear();
    const t = k.t;
    if ((t.m.show ?? 1) <= 0) return;
    const geo = swingGeom(t.m, b, k.nominal);
    g.lineStyle(ROPE_W, k.piece?.extras.rope ?? ROPE_COLOUR, 1);
    g.beginPath();
    g.moveTo(geo.px, Math.min(geo.py, b.top - 10));
    g.lineTo(t.x, t.y - t.size * 0.42);
    g.strokePath();
  }

  private _shield(k: Track): void {
    const s = k.shield;
    if (!s) return;
    const t = k.t;
    if (t.shield <= 0) {
      this._scene.tweens.add({
        targets: s,
        y: s.y + 160,
        x: s.x + t.m.dir * 120,
        angle: 220,
        alpha: 0,
        duration: 520,
        onComplete: () => s.destroy(),
      });
      sfxClink();
      k.shield = null;
      return;
    }
    s.setPosition(t.x - (t.m.vx >= 0 ? -1 : 1) * t.size * 0.3, t.y + t.size * 0.05);
    s.setFlipX(t.m.vx < 0);
  }

  private _thumps(k: Track, b: Bounds): void {
    const t = k.t;
    const n = beatOf(t.def.behaviour as 'hop' | 'drop' | 'sidestep', t.m, b, k.nominal);
    if (n <= k.beat) return;
    k.beat = n;
    if ((t.m.show ?? 1) < THUMP_MIN_SHOW) return;
    const fx = this._host.fx();
    sfxThump(
      Math.min(1, k.nominal / 340),
      Math.max(-1, Math.min(1, ((t.x - view.left) / view.width) * 2 - 1)),
    );
    fx.splash(t.x, t.y + t.size * 0.4, 5, 0.8);
    if (k.nominal >= 240) fx.kick(false);
  }

  private _down(k: Track): void {
    k.done = true;
    if (k.kind === 'balloon' && k.tally) balloonDown(this._host, k.t, k.tally, this._place);
    else if (k.kind === 'pinata') pinataDown(this._host, k.t, this._place);
    else pieceDown(this._host, k.t);
    this._hideBits(k);
    this.log.push(`down ${k.t.def.id}`);
  }

  private _escaped(k: Track): void {
    k.done = true;
    if (k.tally) k.tally.gone++;
    this.log.push(`gone ${k.t.def.id}`);
  }

  private _hideBits(k: Track): void {
    k.cue.setVisible(false);
    k.rope?.clear();
    if (k.shield) {
      k.shield.destroy();
      k.shield = null;
    }
  }

  private _drop(t: CarnivalTarget, k: Track): void {
    k.cue.destroy();
    k.rope?.destroy();
    k.shield?.destroy();
    this._tracks.delete(t);
  }

  /** The scene is over: everything the stage drew goes. */
  destroy(): void {
    for (const [t, k] of this._tracks) this._drop(t, k);
  }
}
