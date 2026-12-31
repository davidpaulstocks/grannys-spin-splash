/** The decisions behind `sceneGuards.ts` (a turned phone, a hidden tab), free of Phaser so they can be unit-tested. */

export type TurnPlan = 'none' | 'restart' | 'wait';

/** What to do when the canvas becomes `width` by `height`: nothing unless the way up has changed since the world was built. */
export function turnPlan(
  builtPortrait: boolean,
  width: number,
  height: number,
  mode: string,
  /** The villain is beaten and the win is playing (the mode is still 'play' for its first seconds): a restart would lose the way on. */
  won = false,
): TurnPlan {
  if (height < 8 || width < 8) return 'none'; // no size at all (a page Poki has collapsed never gets this far: systems/resizeGuard.ts)
  if (height > width === builtPortrait) return 'none';
  return mode === 'play' && !won ? 'restart' : 'wait';
}

/** What the sound should do for a page that is `hidden`, given the audio context's state. */
export function hiddenAudioAction(
  hidden: boolean,
  contextState: string,
): 'suspend' | 'resume' | null {
  if (hidden) return contextState === 'running' ? 'suspend' : null;
  return contextState === 'suspended' ? 'resume' : null;
}
