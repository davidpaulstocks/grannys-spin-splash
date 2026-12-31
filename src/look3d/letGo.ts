/** Gives a finished canvas's graphics context back at once. A browser holds only so many (Safari on a phone: 16, and drops the OLDEST one over that, which is the game's own), and dropping the renderer leaves its context alive until the page is tidied. */

import type { WebGLRenderer } from 'three';

import { look3dBackOn } from './look3d';

export function letGo(gl: WebGLRenderer, canvas: HTMLCanvasElement, lost: () => void): void {
  canvas.removeEventListener('webglcontextlost', lost); // it is not a loss
  if (look3dBackOn() && !gl.getContext().isContextLost()) gl.forceContextLoss();
}
