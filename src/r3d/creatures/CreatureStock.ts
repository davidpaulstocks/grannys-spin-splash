/** The creatures' bodies on one stage: every model that has arrived, stood up one at a time so no frame waits for them all, and kept through a loading screen for the scene that comes after it. */

import { DirectionalLight, type Scene } from 'three';

import { TOON } from '../r3d.data';
import { bossRigOf, isBossRig } from '../rigged/boss/bossRig';
import { bossModelId } from './bossLook';
import { creatureHere } from '../worlds/creatureOwners.data';
import { CREATURES, type CreatureId } from './cast.data';
import { isLoot } from './cast.loot.data';
import { CreatureBatch } from './CreatureBatch';
import type { CreatureShape } from './creatureShape';
import { BODY_EVERY } from './creatures.data';
import type { Actor } from './castList';
import { beyondCap } from './crowd';
import { loadCreature } from './loadCreatures';
import { earlyIdsFor, splitModels } from './firstScreen';
import { whenLoadingScreenGone } from '../../systems/loadingScreen';
import { holdsBack } from './holdRules';
import { isVillain } from './pictures';
import { unify3dOn } from './unify3d';
import { planNow } from '../quality/tierNow';
import { villainRig } from '../worlds/placeRigs';
import { stageShown } from '../diorama/dioramaFlag';
import { RiggedPool } from '../rigged/RiggedPool';
import { riggedAsked } from '../rigged/riggedFlag';

/** The longest the rest of the cast waits for the loading screen to go, ms. */
const REST_WAIT_CAP_MS = 6000;
/** The most of one frame that is spent making skeletons while nobody is looking, ms. */
const HURRY_MS = 30;

/** Only the scarecrow model in use is fetched (the smooth one, or the first one when the kill switch is off), and a villain with a skeleton only where he rules. */
const wanted = (id: CreatureId, place: string): boolean =>
  (!id.startsWith('crow_bar') || id === bossModelId()) &&
  (!isLoot(id) || unify3dOn()) &&
  (isBossRig(id) ? bossRigOf(place) === id : creatureHere(id, place));

/** The models a place may use, split into the ones its first screen waits for and the rest (`firstScreen.ts`). */
function modelsFor(place: string): { first: readonly string[]; rest: readonly string[] } {
  const all = (Object.keys(CREATURES) as CreatureId[]).filter((id) => wanted(id, place));
  return splitModels(all, { place, early: earlyIdsFor(place), villain: bossRigOf(place) ?? bossModelId() });
}

/** Starts the first screen's models downloading now (the stock is made later, once the stage's pictures are in); `loadCreature` keeps each. */
export function prefetchFirstScreen(place: string): void {
  for (const id of modelsFor(place).first) void loadCreature(id as CreatureId);
}

export class CreatureStock {
  readonly batches = new Map<CreatureId, CreatureBatch>();
  readonly shapes = new Map<CreatureId, CreatureShape>();
  /** The few skinned bodies (`?rigged=0` leaves them out). */
  readonly rigs: RiggedPool | null;
  private _beyond: ReadonlySet<Actor> = new Set();
  /** Settles when every model has arrived (or never will). */
  readonly arrived: Promise<unknown>;
  /** Settles when the models the first screen needs have arrived (the rest are fetched after them and stand up as they come). */
  readonly ready: Promise<unknown>;
  private readonly _light = new DirectionalLight(0xffffff, Math.PI);
  private readonly _waiting: [CreatureId, CreatureShape][] = [];
  private _rest = 0;
  private _over = false;
  /** The first screen's models are in (or will not come). */
  private _firstIn = false;
  private _first: readonly string[] = [];
  private readonly _place: string;
  private _done = false;
  private readonly _born = performance.now();

  constructor(
    private readonly _stage: Scene,
    private readonly _sharp: boolean,
    place = 'garden',
  ) {
    this.rigs = riggedAsked() ? new RiggedPool(_stage, place) : null;
    this._light.position.set(TOON.light.x, TOON.light.y, TOON.light.z);
    _stage.add(this._light);
    this._place = place;
    // His clips are baked while the loading screen is up, not as he lands.
    const villain = villainRig(place);
    if (villain) this.rigs?.assetsOf(villain);
    const { first, rest } = modelsFor(place);
    const grab = (ids: readonly string[]): Promise<unknown> =>
      Promise.all(
        (ids as CreatureId[]).map((id) =>
          loadCreature(id).then((shape) => {
            if (shape && !this._over) this._waiting.push([id, shape]);
          }),
        ),
      );
    this.ready = grab(first).then(() => void (this._firstIn = true));
    this._first = first;
    stageShown.bodies = false;
    // Behind a shut curtain the gang is dressed before it parts, not as each walks on.
    if (stageShown.covered) this.rigs?.askAll();
    // The rest are asked for only once the first screen's models are in and the loading screen has gone,
    // so they do not share the line with what the first frame still needs (WP4).
    const after = (): Promise<void> =>
      new Promise((go) => whenLoadingScreenGone(() => go(), REST_WAIT_CAP_MS));
    this.arrived = this.ready
      .then(after)
      .then(() => grab(rest))
      .then((all) => {
        this._done = true;
        if (unify3dOn() && !this._over) this.rigs?.askAll();
        return all;
      });
  }

  /** True while this model is still to stand up (arriving, or arrived and queued), so its picture should not be shown instead. */
  pending(id: CreatureId): boolean {
    if (this.batches.has(id) || !wanted(id, this._place)) return false;
    return !this._done || this._waiting.some(([w]) => w === id);
  }

  /** Whether `a` is to have a body that is still on its way. */
  coming(a: Actor): boolean {
    return (!!a.body && this.pending(a.body.id)) || !!this.rigs?.arriving(a);
  }

  /** The plain model `a` wears; none while its skeleton is on its way, or it would change bodies in front of the player. */
  batchFor(a: Actor): CreatureBatch | undefined {
    if (!a.body) return undefined;
    if (a.target && unify3dOn() && holdsBack(true, !!this.rigs?.arriving(a), this.ageMs, undefined, undefined, isVillain(a.body.id)))
      return undefined;
    return this.batches.get(a.body.id);
  }

  /** Whether this model stands here, or is on its way. */
  has(id: CreatureId): boolean {
    return this.batches.has(id) || this.pending(id);
  }

  /** Ms since the stock was made. */
  get ageMs(): number {
    return performance.now() - this._born;
  }

  /** Stands up the next one that has arrived, one every few frames; true when it did. */
  step(): boolean {
    stageShown.bodies ||= this._firstUp();
    if (this.rigs?.step()) return this._hurry();
    if (this._rest > 0 && !stageShown.covered) this._rest--;
    else if (this.standNext()) {
      this._rest = BODY_EVERY;
      return true;
    }
    return false;
  }

  /** The first screen's models all stand, and every skeleton asked for so far is ready to wear. */
  private _firstUp(): boolean {
    if (!this._firstIn || !(this.rigs?.settled ?? true)) return false;
    return !this._waiting.some(([id]) => this._first.includes(id));
  }

  /** Behind a shut curtain as many skeletons as fit in `HURRY_MS` are made in one frame, not one. */
  private _hurry(): true {
    const t0 = performance.now();
    while (stageShown.covered && performance.now() - t0 < HURRY_MS && this.rigs?.step());
    return true;
  }

  /** Stands the next one up now; false when none is waiting. */
  standNext(): boolean {
    const next = this._waiting.shift();
    if (!next) return false;
    const [id, shape] = next;
    this.shapes.set(id, shape);
    this.batches.set(id, new CreatureBatch(CREATURES[id], shape, this._stage, this._sharp));
    return true;
  }

  /** Once a frame, before anyone is stood up: who wears a skeleton, and (a middle tier) who is over the cap of bodies (a boss always has one). */
  choose(actors: readonly Actor[]): void {
    this.rigs?.choose(actors);
    const model = (a: Actor): boolean =>
      !!((a.body && this.batches.has(a.body.id)) || this.rigs?.kindOf(a));
    this._beyond = beyondCap(actors, planNow().bodyCap, (a) => !a.target?.isBoss && model(a));
  }

  /** Whether this one is over the cap (drawn as its sticker). */
  beyond(a: Actor): boolean {
    return this._beyond.has(a);
  }

  destroy(): void {
    this._over = stageShown.bodies = true;
    this.rigs?.destroy();
    for (const b of this.batches.values()) b.destroy();
    this.batches.clear();
    this._stage.remove(this._light);
  }
}
