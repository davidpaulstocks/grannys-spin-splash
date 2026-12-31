/**
 * The wheel card's map flight: the paper board of the 25 worlds with a dotted trail and Granny's jet, the
 * camera pulled back for a far hop and zoomed onto the destination, the world's picture popping there.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { fetchJet } from './jetArt';
import { jetTilt } from './jetTilt';
import { WHEEL_PICTURES } from './wheel.data';
import { bakeDot, bakeTile, painted } from './wheelArt';
import { PITCH, squareThumb, WheelBoard } from './WheelBoard';
import { flightAt, type Tile } from './wheelFrame';

const TRAIL_DOTS = 22;
/** The jet's side, in tiles of the board. */
const JET_SHARE = 0.8;

export class WheelFlight {
  readonly root: Phaser.GameObjects.Container;
  private readonly _board: WheelBoard;
  private readonly _jet: Phaser.GameObjects.Image;
  private readonly _dots: Phaser.GameObjects.Image[] = [];
  private readonly _pop: Phaser.GameObjects.Image | null;

  constructor(
    private readonly _scene: Phaser.Scene,
    done: ReadonlySet<string>,
    toId: string,
    private readonly _from: Tile,
    private readonly _to: Tile,
    private readonly _view: number,
    winAt: { x: number; y: number },
  ) {
    const scene = _scene;
    this._board = new WheelBoard(scene, done);
    this.root = scene.add.container(0, 0).setVisible(false);
    // Paper under the board (the camera may look past its edge), all clipped to the card's window.
    this.root.add(scene.add.image(0, 0, bakeTile(scene, _view, false)).setScale(BAKED_SCALE));
    this.root.add(this._board.root);
    // The board is wider than the card: clip it to the card's window.
    const win = scene.make.graphics({ x: 0, y: 0 }, false);
    win.fillStyle(0xffffff, 1).fillRect(winAt.x - _view / 2, winAt.y - _view / 2, _view, _view);
    this.root.setMask(win.createGeometryMask());
    for (let i = 0; i < TRAIL_DOTS; i++) {
      const dot = scene.add.image(0, 0, bakeDot(scene, 5, 0xff6ba8)).setScale(BAKED_SCALE);
      this._dots.push(dot.setVisible(false));
      this._board.root.add(dot);
    }
    this._jet = scene.add.image(0, 0, painted(scene, 'jet') ? WHEEL_PICTURES.jet.key : '__DEFAULT');
    this._jet.setVisible(false);
    if (!painted(scene, 'jet')) fetchJet(scene);
    this._board.root.add(this._jet);
    this._pop = squareThumb(scene, toId, PITCH * 0.9);
    if (this._pop) this._board.root.add(this._pop.setVisible(false));
  }

  /** The flight at `k` through its beat, shown at opacity `alpha`. */
  update(k: number, alpha: number): void {
    const f = flightAt(k, this._from, this._to);
    const s = this._view / (f.span * PITCH);
    const cam = this._board.at(f.camX, f.camY);
    this._board.root.setScale(s).setPosition(-cam.x * s, -cam.y * s);
    this.root.setAlpha(alpha);
    // Nothing is drawn until the jet's picture is in: it has no stand-in.
    if (!this._jet.visible && painted(this._scene, 'jet'))
      this._jet
        .setTexture(WHEEL_PICTURES.jet.key)
        .setDisplaySize(PITCH * JET_SHARE, PITCH * JET_SHARE)
        .setVisible(true);
    const jet = this._board.at(f.busX, f.busY);
    this._jet
      .setPosition(jet.x, jet.y)
      .setRotation(jetTilt(f.heading, this._to.col - this._from.col));
    const laid = Math.floor(f.trail * TRAIL_DOTS);
    this._dots.forEach((dot, i) => {
      dot.setVisible(i < laid);
      if (i >= laid) return;
      const q = flightAt(0.12 + 0.62 * ((i + 0.5) / TRAIL_DOTS), this._from, this._to);
      const at = this._board.at(q.busX, q.busY);
      dot.setPosition(at.x, at.y);
    });
    if (this._pop) {
      const to = this._board.at(this._to.col, this._to.row);
      this._pop
        .setVisible(f.pop > 0)
        .setPosition(to.x, to.y)
        .setScale(((PITCH * 0.9) / Math.max(1, this._pop.height)) * (0.6 + 0.5 * f.pop));
    }
  }

  destroy(): void {
    this.root.clearMask(true);
    this._board.destroy();
    this.root.destroy();
  }
}
