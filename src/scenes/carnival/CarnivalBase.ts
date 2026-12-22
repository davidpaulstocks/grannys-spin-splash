/**
 * The carnival prototype (`?verb=carnival[&place=<id>]`, test-link builds only): a shooting gallery
 * on a place's backdrop: baddies and singers fly in, a chain of hits climbs the band's scale, a boss
 * ends each round. The pieces are in `carnival/`; this scene only wires them and runs the frame. */

import Phaser from 'phaser';

import { DEFAULT_GUN_ID, GUN_DEFS } from '../../entities/gun/gun.data';
import { drawWorldBackground, preloadWorldThumb } from '../../entities/world/worldBackgrounds';
import { queueCarnivalArt } from './carnivalLoad';
import { saveManager } from '../../systems/SaveManager';
import { announceReady } from './announceReady';
import { BAKED_SCALE } from '../../utils/bake';
import { view } from '../../utils/view';
import { bakeCarnivalArt, ART } from './carnivalArt';
import { CarnivalAudio } from './CarnivalAudio';
import { CarnivalBoss } from './CarnivalBoss';
import { CarnivalFire, type Hittable } from './CarnivalFire';
import { CarnivalFx } from './CarnivalFx';
import { CarnivalHits } from './CarnivalHits';
import { CarnivalHud } from './CarnivalHud';
import { CarnivalResults } from './CarnivalResults';
import { Combo } from './carnivalRules';
import { newCarnivalState, type CarnivalState } from './carnivalState';
import { BOTTOM_STRIP_PX, TOP_STRIP_PX } from './carnival.data';
import { DramaRig } from './rig/DramaRig';
import { RigLoop } from './rig/RigLoop';
import { CAGING, DRAMA_CAST } from './rig/drama.data';
import { CageController } from './CageController';
import { nextPlaceId } from './freed/freedRules';
import type { HintHand } from './FirstHand';
import { makeHand, sweepField } from './sceneParts';
import { ColdOpen } from './coldopen/ColdOpen';
import { coldOpenOn } from './coldopen/coldOpenArm';
import { queueColdOpenArt } from './coldopen/coldOpenLoad';
import { Lane4 } from './idle/Lane4';
import { fireHost, type ScenePieces } from './sceneHosts';
import { ArcStage } from './ArcStage';
import { fuseHostFor } from './fuse/fuseHostFor';
import { FuseStage } from './fuse/FuseStage';
import type { FuseHost } from './fuse/fuseHost.types';
import { fuseArmOn } from './fuse/fuseArm';
import { HittableBuilder } from './HittableBuilder';
import { TargetField } from './TargetField';
import { WaveDirector } from './waveDirector';
import { CarnivalExtras } from './CarnivalExtras';
import { BarrelRig } from '../show/rig/BarrelRig';
import { rigKindFor } from '../show/rig/rigRules';
import { gateConcertArt } from '../concert/concertGate';
import { BreakthroughSession } from '../../systems/btSession';
import { attachBreakthrough } from './btHook';
import { startPlay } from '../show/showState';
import type { Bounds } from './behaviours';

export const CARNIVAL_SCENE = 'CarnivalScene';
export abstract class CarnivalBase extends Phaser.Scene {
  protected _placeId = 'garden';
  protected _gunId = DEFAULT_GUN_ID;
  readonly state: CarnivalState = newCarnivalState();
  protected _field!: TargetField;
  protected _fx!: CarnivalFx;
  protected _hud!: CarnivalHud;
  protected _fire!: CarnivalFire;
  protected _hits!: CarnivalHits;
  protected _audio = new CarnivalAudio();
  protected _director!: WaveDirector;
  protected _results!: CarnivalResults;
  protected _combo = new Combo();
  protected _boss: CarnivalBoss | null = null;
  protected _rig: BarrelRig | null = null;
  protected _arc: ArcStage | null = null;
  protected _drama: DramaRig | null = null;
  protected _loop: RigLoop | null = null;
  protected _cage: CageController | null = null;
  protected _coldOpen: ColdOpen | null = null;
  protected _fuse: FuseStage | null = null;
  protected _rigId: string | null = null;
  protected _cross!: Phaser.GameObjects.Image;
  protected _hand: HintHand | null = null;
  protected _lane4: Lane4 | null = null;
  protected _bounds!: Bounds;
  protected readonly _pool = new HittableBuilder();
  protected _hittables: Hittable[] = [];
  protected _extras: CarnivalExtras | null = null;
  protected _built = false;
  protected _bt: BreakthroughSession | null = null; // Breakthrough measurement (lane M)

  constructor() {
    super(CARNIVAL_SCENE);
  }

  init(data: { placeId?: string; rig?: string; gold?: number }): void {
    this._rigId = data.rig ?? null;
    const cast = DRAMA_CAST.find((c) => c.id === data.rig) ?? DRAMA_CAST[0];
    this._placeId = data.rig && cast ? cast.creaturePlace : (data.placeId ?? 'garden');
    this._built = false;
    this._boss = null;
    this._extras = null;
    this._combo = new Combo(); // a restart (the next world) keeps the instance: no chain carries over
    Object.assign(this.state, { ...newCarnivalState(), gold: data.gold ?? 0 });
  }

  create(): void {
    const save = saveManager.load();
    const gun = GUN_DEFS.find((g) => g.id === save.selectedGunId) ?? GUN_DEFS[0];
    if (gun) this._gunId = gun.id;
    gateConcertArt(
      this,
      () => {
        if (gun) queueCarnivalArt(this, this._placeId, gun);
        preloadWorldThumb(this, nextPlaceId(this._placeId) ?? '');
        if (coldOpenOn()) queueColdOpenArt(this);
      },
      () => this._build(),
    );
  }

  protected _build(): void {
    bakeCarnivalArt(this);
    drawWorldBackground(this, this._placeId);
    this._bounds = {
      left: view.left,
      right: view.right,
      top: view.top + TOP_STRIP_PX,
      bottom: view.bottom - BOTTOM_STRIP_PX,
    };
    this._field = new TargetField(this, Math.random, this._bounds);
    this._arc = new ArcStage(this, this._placeId, this._bounds, this._bossDef());
    this._fx = new CarnivalFx(this);
    this._drama = new DramaRig({
      scene: this,
      state: this.state,
      fx: this._fx,
      arc: () => this._arc,
      scriptedLocks: this._rigId !== null,
      announce: () => undefined,
    });
    this._cage = this._rigId
      ? null
      : new CageController({
          scene: this,
          state: this.state,
          fx: this._fx,
          audio: this._audio,
          arc: () => this._arc,
          drama: () => this._drama,
        });
    this._hud = new CarnivalHud(this);
    this._fx.counter = this._hud.counterPoint;
    this._fx.onCoinArrive = () => this._hud.bump();
    const gun = GUN_DEFS.find((g) => g.id === this._gunId);
    const kind = rigKindFor(gun?.rarity ?? 'common');
    if (BarrelRig.ready(this, kind, this._gunId))
      this._rig = new BarrelRig(this, kind, this._gunId);
    this._hits = new CarnivalHits({
      state: this.state,
      combo: this._combo,
      field: this._field,
      fx: this._fx,
      hud: this._hud,
      audio: this._audio,
      boss: () => this._boss,
      now: () => this.time.now,
      killed: (kind) => this._coldOpen?.onKill(kind),
    });
    this._fire = new CarnivalFire(this, fireHost(this._pieces()));
    this._fire.useWater(this._fx.water, gun?.particleColour, this._gunId);
    this._extras = new CarnivalExtras({
      scene: this,
      fx: this._fx,
      fire: this._fire,
      bounds: this._bounds,
      placeId: this._placeId,
      pay: (g, x, y) => this._hits.pay(g, x, y),
      shout: (t) => this._hud.shout(t, '#FFC93C', 900),
    });
    if (fuseArmOn()) this._fuse = new FuseStage(this._fuseHost());
    this._director = new WaveDirector(Math.random, this._placeId);
    this._results = new CarnivalResults(this);
    this._cross = this.add
      .image(view.centreX, view.centreY, ART.cross)
      .setDepth(85)
      .setScale(BAKED_SCALE)
      .setVisible(false);
    this._lane4 = new Lane4({
      scene: this,
      state: this.state,
      fire: this._fire,
      hits: this._hits,
      combo: this._combo,
      audio: this._audio,
      field: () => this._field,
      fx: () => this._fx,
      bossWeak: () => this._boss?.vulnerable ?? false,
    });
    this._audio.start(this._placeId);
    this.input.setDefaultCursor(this._fire.scheme.variant === 'point' ? 'crosshair' : 'none');
    if (this._rigId) this._loop = new RigLoop(this._drama, () => (this._arc = this._remakeArc()));
    else this._startOpening();
    if (!this._rigId) this._hand = makeHand(this, this._fire, this.state, this._coldOpen);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this._shutdown());
    this._built = true;
    this._bt = attachBreakthrough(this);
    announceReady(this);
  }

  protected _pieces(): ScenePieces {
    return {
      scene: this,
      state: this.state,
      combo: this._combo,
      audio: this._audio,
      placeId: this._placeId,
      field: () => this._field,
      fx: () => this._fx,
      hud: () => this._hud,
      hits: () => this._hits,
      boss: () => this._boss,
      rig: () => this._rig,
      hand: () => this._hand,
      hittables: () => this._hittables,
      bounds: () => this._bounds,
      begin: () => this._begin(),
      endRound: (won) => this._endRound(won),
      freeCreature: () => {
        this._cage?.beginFinal();
        this._sweepField();
      },
      cage: () => this._cage,
      shotFired: () => this._coldOpen?.onShot(),
      holdEnd: () => this._extras?.seamBusy ?? false,
      boltSpeed: () => this._fire?.launcher.speed ?? 1,
    };
  }

  /** Round one's opening: the cold open when its arm is on and its pictures are there, else the caging. */
  protected _startOpening(): void {
    if (coldOpenOn()) {
      const open = new ColdOpen({
        scene: this,
        state: this.state,
        fx: this._fx,
        audio: this._audio,
        placeId: this._placeId,
        gunId: this._gunId,
        bounds: this._bounds,
        field: () => this._field,
        arc: () => this._arc,
        drama: () => this._drama,
        rig: () => this._rig,
        setRig: (r) => {
          this._rig = r;
        },
        aim: () => ({
          x: this._fire.aimX,
          y: this._fire.aimY,
          moved: this._fire.moved,
          touch: this._fire.touch,
        }),
      });
      if (open.ready) {
        this._coldOpen = open;
        this._arc?.dismissWarden();
        this._arc?.holdCreature(true);
        return;
      }
      open.destroy();
    }
    this._drama?.play(CAGING);
  }

  protected _fuseHost(): FuseHost {
    return fuseHostFor({
      scene: this,
      state: this.state,
      audio: this._audio,
      fx: () => this._fx,
      hud: () => this._hud,
      hits: () => this._hits,
      field: () => this._field,
      placeId: this._placeId,
    });
  }

  protected _begin(): void {
    if (!this.state.live && this.state.mode === 'play') startPlay(this.state);
  }

  /** The boss takes the stage: all else leaves, the cold open's trophy too. */
  protected _sweepField(): void {
    this._coldOpen?.destroy();
    this._coldOpen = null;
    sweepField(this._field, this._fire);
  }

  protected abstract _endRound(won: boolean): void;
  protected abstract _bossDef(): string;
  protected abstract _remakeArc(): ArcStage;
  protected abstract _shutdown(): void;
}
