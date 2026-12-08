/**
 * What is laid over the map: the coin pill and the restored-count pill, the GRANNY and BLASTER
 * cards (the same cards Home has, opening the same pickers), the selected place's name and three
 * stars, the giant play button, and the soft fade that lets them read against the painting.
 * Places are in `mapLayout.ts`; this builds the pieces and says what is shown.
 */

import type Phaser from 'phaser';

import type { SaveData } from '../../types/save';
import { createButton } from '../../ui/Button';
import type { PowerNeed } from '../../systems/blasterNeed';
import { fitWidth } from '../../ui/RewardParts';
import { createStatPill, type StatPill } from '../../ui/StatPill';
import { BAKED_SCALE } from '../../utils/bake';
import { COLOUR_HEX } from '../../utils/colour';
import { textStyle } from '../../utils/typography';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { WORLD_DEFS } from '../../entities/world/world.data';
import { ensurePlateTexture, ensureStarsTexture, PLATE_KEY } from './placeArt';
import { BackButton } from './BackButton';
import { buildMapCards } from './mapCards';
import { POWER_ROW_HEIGHT, PowerPlate, powerRowY } from './PowerReadout';
import { FinaleButton } from './FinaleButton';
import { CountdownBar } from '../../ui/CountdownBar';
import { MapBandCounter } from './MapBandCounter';
import { PLATE_HEIGHT_PAD, RESTORED_PILL_WIDTH, type MapLayout } from './mapLayout';
import { FADE_KEY } from './placeArtGradients';

/** The name of each place: its world's name. */
const PLACE_NAMES: ReadonlyMap<string, string> = new Map(WORLD_DEFS.map((w) => [w.id, w.name]));

const DEPTH = 20;
const STARS_SCALE = 1.3;
const PULSE_SCALE = 1.07;
const PULSE_MS = 420;
const DIM_ALPHA = 0.12;
const DIM_IN_MS = 120;
const DIM_OUT_MS = 260;
const DIM_OUT_DELAY_MS = 350;
/** The plate under the name is this much wider and taller than the name and stars it holds. */
const PLATE_PAD = 24;

export interface MapHudConfig {
  readonly layout: MapLayout;
  readonly save: SaveData;
  readonly restored: number;
  readonly newestLeader: string | null;
  readonly onGranny: () => void;
  readonly onBlaster: () => void;
  /** A blaster was bought from the BLASTER card's BUY button and its reveal has closed. */
  readonly onBought: () => void;
  readonly onPlay: () => void;
  readonly onFinale: () => void;
  readonly onBack: () => void;
}

/** The countdown bar rides this far above the play button's middle, px. */
const COUNTDOWN_RISE_PX = 88;

export class MapHud {
  private readonly _restored: StatPill;
  private readonly _coins: StatPill;
  private readonly _bandCounter: MapBandCounter;
  private readonly _finale: FinaleButton;
  private readonly _back: BackButton;
  private readonly _playButton: Phaser.GameObjects.Container;
  private readonly _countdown: CountdownBar;
  private _pulse: Phaser.Tweens.Tween | null = null;
  private readonly _name: Phaser.GameObjects.Text;
  private readonly _stars: Phaser.GameObjects.Image;
  private readonly _power: PowerPlate;
  private readonly _maxNameWidth: number;
  private readonly _nameY: number;
  private readonly _plateMidY: number;
  private readonly _parts: Phaser.GameObjects.GameObject[] = [];
  /** The controls along the bottom, which fade away while the map is dragged so the places under them show. */
  private readonly _band: (Phaser.GameObjects.GameObject & { alpha: number })[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    config: MapHudConfig,
  ) {
    const { layout: at, save } = config;
    const fade = _scene.add
      .image(at.fade.x, at.fade.y, FADE_KEY)
      .setOrigin(0, 0)
      .setDisplaySize(at.fade.width, at.fade.height)
      .setDepth(DEPTH);
    const plateWidth = at.name.maxWidth + PLATE_PAD;
    const plateHeight = at.stars.y - at.name.y + PLATE_HEIGHT_PAD + POWER_ROW_HEIGHT;
    ensurePlateTexture(_scene, plateWidth, plateHeight);
    const plate = _scene.add
      .image(at.name.x, (at.name.y + at.stars.y) / 2 - POWER_ROW_HEIGHT / 2, PLATE_KEY)
      .setScale(BAKED_SCALE)
      .setDepth(DEPTH);
    this._coins = createStatPill(_scene, at.coins.x, at.coins.y, 'coins', save.vault);
    this._restored = createStatPill(
      _scene,
      at.restored.x,
      at.restored.y,
      'stars',
      this._count(config.restored),
      RESTORED_PILL_WIDTH,
    );
    this._bandCounter = new MapBandCounter(
      _scene,
      at.band.x,
      at.band.y,
      config.restored,
      config.newestLeader,
    );
    this._finale = new FinaleButton(_scene, at.finale.x, at.finale.y, config.onFinale);
    this._back = new BackButton(_scene, at.back.x, at.back.y, config.onBack);
    this._name = _scene.add
      .text(at.name.x, at.name.y, '', textStyle('displayM', COLOUR_HEX.ink, COLOUR_HEX.cloud))
      .setOrigin(0.5)
      .setDepth(DEPTH);
    this._stars = _scene.add
      .image(at.stars.x, at.stars.y, ensureStarsTexture(_scene, 0))
      .setScale(BAKED_SCALE * STARS_SCALE)
      .setDepth(DEPTH);
    this._power = new PowerPlate(_scene, at.name.x, powerRowY(at.name.y, PLATE_HEIGHT_PAD), DEPTH);
    this._parts.push(
      fade,
      plate,
      this._power.image,
      this._coins.container,
      this._restored.container,
      this._bandCounter.container,
      this._finale.display,
      this._name,
      this._stars,
    );
    const cards = buildMapCards(_scene, config, DEPTH, {
      coins: this._coins,
      power: this._power,
      onOffer: (offer) => {
        this._parts.push(offer);
        this._band.push(offer);
      },
    });
    this._parts.push(...cards);
    this._playButton = createButton(_scene, {
      x: at.play.x,
      y: at.play.y,
      label: '',
      icon: 'play',
      variant: 'primary',
      size: 'xl',
      minWidth: at.play.minWidth,
      onClick: config.onPlay,
    });
    const play = this._playButton;
    this._countdown = new CountdownBar(
      _scene,
      at.play.x,
      at.play.y - COUNTDOWN_RISE_PX,
      at.play.minWidth,
      DEPTH,
    );
    this._parts.push(play, ...this._countdown.parts);
    this._band.push(plate, this._power.image, this._name, this._stars, play, ...cards);
    play.setDepth(DEPTH);
    this._coins.container.setDepth(DEPTH);
    this._restored.container.setDepth(DEPTH);
    this._maxNameWidth = at.name.maxWidth;
    this._nameY = at.name.y;
    this._plateMidY = (at.name.y + at.stars.y) / 2;
  }

  /**
   * Names the selected place. A restored place shows the stars it earned (the missing ones small and
   * pale); the next place and the ones for later show none, and the name stands in the plate's middle.
   */
  showPlace(id: string, stars: number, showStars: boolean, need: PowerNeed | null = null): void {
    this._power.show(need);
    this._name.setScale(1).setText(PLACE_NAMES.get(id) ?? '');
    fitWidth(this._name, this._maxNameWidth);
    this._name.setY(showStars ? this._nameY : this._plateMidY);
    this._stars.setVisible(showStars);
    if (showStars) this._stars.setTexture(ensureStarsTexture(this._scene, stars));
  }

  /** Shows the "take me back" button (the next place is off screen) with its needle toward it, or hides it. */
  setBack(shown: boolean, angle = 0): void {
    this._back.setShown(shown);
    this._back.point(angle);
  }

  /** Fades the bottom band out while the map is being dragged, and back in a moment after. */
  setDimmed(dimmed: boolean): void {
    this._scene.tweens.killTweensOf(this._band);
    this._scene.tweens.add({
      targets: this._band,
      alpha: dimmed ? DIM_ALPHA : 1,
      duration: dimmed ? DIM_IN_MS : DIM_OUT_MS,
      delay: dimmed ? 0 : DIM_OUT_DELAY_MS,
    });
  }

  /** A bar closes over `ms` above the play button: the show is about to start by itself. */
  startCountdown(ms: number): void {
    this._countdown.start(ms);
  }

  stopCountdown(): void {
    this._countdown.stop();
  }

  /** The play button pulses while Granny has arrived and a show is about to start (on) or stands still (off). */
  pulsePlay(on: boolean): void {
    this._pulse?.stop();
    this._pulse = null;
    this._playButton.setScale(1);
    if (!on) return;
    this._pulse = this._scene.tweens.add({
      targets: this._playButton,
      scale: PULSE_SCALE,
      duration: PULSE_MS,
      ease: 'Sine.InOut',
      yoyo: true,
      repeat: -1,
    });
  }

  /** The coins in the top-left pill. */
  setCoins(value: number): void {
    this._coins.setValue(value);
  }

  /** The restored count in the top pill. */
  setRestored(count: number): void {
    this._restored.setValue(this._count(count));
  }

  /** Shows the Grand Finale's button (all places restored); `fanfare` pops it in with the chimes. */
  showFinale(fanfare: boolean): void {
    this._finale.show(fanfare);
  }

  /** The band counter: `count` bandleaders rescued, the newest's face, popping when one has just joined. */
  setBand(count: number, newest: string | null, pop = false): void {
    this._bandCounter.set(count, newest, pop);
  }

  /** Taken down with the scene: the parts are the scene's own, so this only lets go of them. */
  destroy(): void {
    for (const part of this._parts) part.destroy();
    this._back.destroy();
    this._pulse?.stop();
    this._power.destroy();
    this._parts.length = 0;
  }

  private _count(restored: number): string {
    return `${restored} / ${MAP_PLACES.length}`;
  }
}
