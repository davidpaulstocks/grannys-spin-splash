/**
 * The count-up's seams (`payout/Payout.ts`, built with the late chunk's progress layer): the chain tells
 * it each chain's length (the longest this round is a part of the villain's gold), and the shop tells
 * it each padlock's burst (its gold counts up over the lock). Nothing set: nothing happens.
 */

export const payoutSeam: {
  chain: ((links: number) => void) | null;
  padlock: ((gold: number, at: { readonly x: number; readonly y: number }) => void) | null;
} = { chain: null, padlock: null };
