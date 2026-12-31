/**
 * One launcher a place, out of his chest (docs/UPLIFT2_2026-12-25.md bet 2). In a chest place the shop
 * never hands the next launcher over before the villain falls (`chestHoldsAt`, one swap in the shop);
 * when his fall is over the boss host asks `chestSeam.hold` before the cage takes the stage, and the chest
 * opens: it snaps shut, shakes three times and bursts (`ChestOpening`), and the launcher rises out of it,
 * large, with its name under it, and flies into Granny's hands (`LauncherPrize` with a stage). From the
 * second place PICK's two cards spring out of the chest instead. Only then does the cage come to the
 * middle, and her first shot with the new launcher frees the singer; the musician card then flips in.
 */

import Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { saveManager } from '../../../systems/SaveManager';
import { rarityColour } from '../../../ui/gunRarity';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import { homeSpot } from '../cageLayout';
import type { ExtrasHost } from '../CarnivalExtras';
import { launcherDef } from '../launchers/launcherDefs';
import { offerPick, pickOpen } from '../pick/offerPick';
import { fetchPrizeArt } from '../prize/prizeArt';
import type { LauncherPrize } from '../prize/LauncherPrize';
import type { PrizeStage } from '../prize/prizeStage';
import { SPILL } from '../progress/hoard/hoard.data';
import { BigWin } from '../reward/bigwin/BigWin';
import { LADDER } from '../shop/launcherEconomy';
import type { LauncherShop } from '../shop/LauncherShop';
import { shopNextLauncher } from '../shop/shopNext';
import { CHEST_LOOK, FIRST_SHOT_FREES, OPENING } from './chest.data';
import { setChestOpening } from './chestBar';
import { chestBuy } from './chestHandover';
import { chestEvent } from './chestFunnel';
import { chestHoldsAt, placeIndex } from './chestRules';
import { chestSeam, type Pt } from './chestSeam';
import { ChestOpening } from './ChestOpening';
import { MUSICIAN_CARD_ON } from './musicianCard.data';
import { MusicianCard, fetchMusicianArt } from './MusicianCard';

type Phase = 'idle' | 'opening' | 'rising' | 'freeing' | 'done';

export class Chest {
  private _phase: Phase = 'idle';
  private _open: ChestOpening | null = null;
  private _go: (() => void) | null = null;
  private _id = '';
  private _name: Phaser.GameObjects.Text | null = null;
  private _round = -1;
  private _shots = 0;
  private _card: MusicianCard | null = null;
  private _carded = false;
  /** The win on the killing blow (`reward/bigwin/`): it has this chest's blaster and shop. */
  private readonly _win: BigWin;
  private readonly _index: number;
  private readonly _tick = (_t: number, dt: number): void => this._frame(Math.min(dt, 50));
  private readonly _press = (): void => {
    if (this._phase === 'opening') this._open?.skip();
  };

  constructor(
    private readonly _h: ExtrasHost,
    private readonly _prize: LauncherPrize,
    private readonly _shop: LauncherShop | null,
  ) {
    this._index = placeIndex(_h.placeId);
    chestSeam.hold = (go) => this._hold(go);
    this._win = new BigWin(_h, _prize);
    const scene = _h.scene;
    scene.events.on(Phaser.Scenes.Events.UPDATE, this._tick);
    scene.input.on('pointerdown', this._press);
    if (MUSICIAN_CARD_ON) fetchMusicianArt(scene, _h.placeId);
  }

  /** For the dev checks. */
  get debug(): Record<string, unknown> {
    return {
      phase: this._phase,
      id: this._id,
      t: Math.round(this._open?.t ?? 0),
      index: this._index,
    };
  }

  /** The villain's fall is over: a chest due takes the cage's entrance (`go`) and opens first. */
  private _hold(go: () => void): boolean {
    const p = this._h.pieces;
    const next = shopNextLauncher(saveManager.load().unlockedGuns, LADDER);
    if (
      this._phase !== 'idle' ||
      this._round === p.state.round ||
      !chestHoldsAt(p.placeId, next) ||
      !next
    )
      return false;
    this._round = p.state.round;
    this._id = next;
    this._go = go;
    fetchPrizeArt(this._h.scene, [next, ...shopNextLauncherAfter(next)]);
    const b = p.bounds();
    const k = view.portrait ? 'portrait' : 'landscape';
    const at = { x: (b.left + b.right) / 2, y: b.top + (b.bottom - b.top) * SPILL.chestAt };
    const gun = launcherDef(next);
    const colour = gun ? rarityColour(gun.rarity) : COLOUR.sunnyGold;
    this._open = new ChestOpening(
      this._h.scene,
      p,
      at,
      SPILL.chestPx[k] * CHEST_LOOK.chestScale,
      colour === COLOUR.softSlate ? COLOUR.sunnyGold : colour,
      lightFx(),
    );
    this._open.onBurst = () => this._burst();
    this._phase = 'opening';
    setChestOpening(true);
    // The bar, now full, flashes where its picture is.
    if (this._shop) {
      const pic = this._shop.picture;
      this._h.fx.ring(pic.x, pic.y, 1.6, COLOUR.sunnyGold);
    }
    chestEvent(this._index + 1, 'start');
    console.info(`[chest] opens for ${next} (place ${this._index + 1})`);
    return true;
  }

  /** It burst: the launcher rises out of it (or, from the second place, two cards). */
  private _burst(): void {
    const open = this._open;
    if (!open) return;
    this._phase = 'rising';
    const mouth = open.mouth;
    const barNext = this._id;
    if (this._index >= 1) {
      chestSeam.cardsFrom = mouth;
      offerPick(
        this._h,
        barNext,
        (id) => {
          this._id = id;
          chestBuy(this._h, this._shop, this._prize, id, barNext, mouth);
        },
        true,
      );
      chestSeam.cardsFrom = null;
      if (pickOpen()) return;
    }
    const stage = this._stage(open);
    chestBuy(this._h, this._shop, this._prize, barNext, barNext, mouth, stage);
    this._showName(barNext, stage);
  }

  /** The launcher hangs over the chest, large, then dives to her hands. */
  private _stage(open: ChestOpening): PrizeStage {
    const share = view.portrait ? CHEST_LOOK.heldShare.portrait : CHEST_LOOK.heldShare.landscape;
    const w = view.width * share;
    // Its bottom (and the name under it) clear the chest's lid; its top clears the HUD.
    const clear = open.at.y - open.height * 0.5 - w * 0.42 - 56;
    const y = Math.max(
      view.top + w * 0.4 + 90,
      Math.min(clear, open.at.y - open.height * CHEST_LOOK.heldAbove),
    );
    return {
      held: { x: open.at.x, y, w },
      popMs: OPENING.popMs,
      flyAtMs: OPENING.flyAtMs,
      flyMs: OPENING.flyMs,
      slowMs: 0,
      skipFromMs: 420,
      depth: CHEST_LOOK.showDepth,
      raysBelow: 1,
      raysScale: 1.35,
    };
  }

  /** The launcher's name under its picture: the only word. */
  private _showName(id: string, stage: PrizeStage): void {
    const name = launcherDef(id)?.name ?? '';
    if (!name) return;
    const s = this._h.scene;
    const t = s.add
      .text(
        stage.held.x,
        stage.held.y + stage.held.w * 0.34 + CHEST_LOOK.nameGapPx,
        name,
        textStyle('displayL', COLOUR_HEX.ink, COLOUR_HEX.cloud),
      )
      .setOrigin(0.5, 0)
      .setDepth(CHEST_LOOK.showDepth + 1)
      .setAlpha(0);
    if (t.width > view.width - 40) t.setScale((view.width - 40) / t.width);
    this._name = t;
  }

  private _frame(dtMs: number): void {
    if (this._open?.update(dtMs)) {
      this._open.destroy();
      this._open = null;
    }
    const pose = this._prize.pose();
    // The name shows while the launcher is held up, under it (never over it), and goes as it dives.
    const held = pose && (pose.phase === 'pop' || pose.phase === 'held');
    if (this._name)
      this._name.setAlpha(Math.max(0, this._name.alpha + (held ? 1 : -1) * (dtMs / 160)));
    if (this._name && pose && held)
      this._name.setPosition(
        pose.x,
        pose.y + Math.max(pose.h / 2, pose.w * 0.4) + CHEST_LOOK.nameGapPx,
      );
    if (this._phase === 'rising' && this._open?.burst && !this._prize.showing && !pickOpen())
      this._landed();
    if (this._phase === 'freeing') this._freeOnShot();
    if (this._card?.update(dtMs)) {
      this._card.destroy();
      this._card = null;
    }
    this._watchBurst();
  }

  /** The launcher is in her hands: the chest fades, the cage takes the stage. */
  private _landed(): void {
    setChestOpening(false);
    this._open?.fade();
    this._name?.destroy();
    this._name = null;
    chestEvent(this._index + 1, 'complete');
    this._shots = this._h.fire.shots;
    this._phase = FIRST_SHOT_FREES ? 'freeing' : 'done';
    const go = this._go;
    this._go = null;
    go?.();
  }

  /** Her first shot with the new launcher frees the singer, wherever it lands. */
  private _freeOnShot(): void {
    const cage = this._h.pieces.cage();
    if (!cage || cage.finished) return void (this._phase = 'done');
    if (!cage.final) {
      this._shots = this._h.fire.shots;
      return;
    }
    if (this._h.fire.shots <= this._shots) return;
    const c = cage.target();
    if (c) cage.hit(true, c.x, c.y);
    this._phase = 'done';
  }

  /** The singer bursts free: the musician card flips in. */
  private _watchBurst(): void {
    if (!MUSICIAN_CARD_ON || this._carded) return;
    const cage = this._h.pieces.cage();
    if (!cage?.bursting) return;
    this._carded = true;
    const p = this._h.pieces;
    const b = p.bounds();
    const home = homeSpot({
      left: view.left,
      centreX: view.centreX,
      top: b.top,
      bottom: b.bottom,
      portrait: view.portrait,
    });
    const half = (view.portrait ? 400 : 334) / 2; // the card's half height (`MUSICIAN_CARD.h`)
    const centre: Pt = {
      x: view.centreX,
      y: Math.max(view.top + 150 + half, b.top + (b.bottom - b.top) * 0.5),
    };
    this._card = new MusicianCard(
      this._h.scene,
      p.placeId,
      Math.max(0, this._index),
      centre,
      home,
      lightFx(),
    );
  }

  destroy(): void {
    const scene = this._h.scene;
    scene.events.off(Phaser.Scenes.Events.UPDATE, this._tick);
    scene.input.off('pointerdown', this._press);
    this._win.destroy();
    if (chestSeam.hold) chestSeam.hold = null;
    setChestOpening(false);
    chestSeam.cardsFrom = null;
    this._open?.destroy();
    this._name?.destroy();
    this._card?.destroy();
    // A finale still held when the world ends is let go (never strand the cage).
    this._go?.();
    this._go = null;
  }
}

/** The launcher after `id` on the ladder (its picture is fetched ahead, for the map card and a pick). */
function shopNextLauncherAfter(id: string): string[] {
  const i = LADDER.indexOf(id);
  const n = i >= 0 ? LADDER[i + 1] : undefined;
  return n ? [n] : [];
}
