/**
 * Fetching a big picture while the game is being played: Phaser's loader hands the browser an
 * image element, and the browser only decodes it (unpacks the WebP into pixels) when it is first
 * sent to the graphics chip, on the game's own thread. For a world's backdrop that was one stalled
 * frame of 10 to 12 ms on a desk, 60 to 75 ms on a device six times slower, in the middle of a wave.
 *
 * `createImageBitmap` decodes on another thread; the texture is then made from pixels that are
 * already unpacked. Where the browser cannot do that, or anything fails, `fallback` loads it the
 * old way.
 */

import type Phaser from 'phaser';

interface LoaderFile {
  readonly key: string;
  readonly type: string;
}

/** A loader's set of files: Phaser's own Set (an `entries` array) or anything that can be walked. */
type FileSet = { entries: readonly LoaderFile[] } | Iterable<LoaderFile> | undefined;

function files(set: FileSet): readonly LoaderFile[] {
  if (!set) return [];
  if ('entries' in set && Array.isArray(set.entries)) return set.entries;
  return Symbol.iterator in set ? [...set] : [];
}

/** Whether the scene's loader already has `key` queued or on its way (adding it again would log "Texture key already in use"). */
export function loaderHasPicture(
  loader: { list?: FileSet; inflight?: FileSet; queue?: FileSet },
  key: string,
): boolean {
  return [loader.list, loader.inflight, loader.queue].some((set) =>
    files(set).some((f) => f.key === key && f.type === 'image'),
  );
}

/** Whether this browser can decode a picture off the game's thread. */
export function canDecodeAhead(): boolean {
  return typeof createImageBitmap === 'function' && typeof fetch === 'function';
}

/**
 * Fetches `path`, decodes it off the game's thread and adds it as texture `key`. Calls `fallback`
 * (which should queue it on the loader) when the browser cannot, or the fetch or decode fails.
 */
export function addPictureDecoded(
  scene: Phaser.Scene,
  key: string,
  path: string,
  fallback: () => void,
): void {
  if (scene.textures.exists(key)) return;
  if (!canDecodeAhead()) {
    fallback();
    return;
  }
  const game = scene.game;
  fetch(path)
    .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`fetch ${r.status}`))))
    .then((blob) => createImageBitmap(blob))
    .then((bitmap) => {
      // The game may have gone, or something else may have loaded the picture meanwhile.
      const gone = !game.textures || !game.isRunning;
      if (
        gone ||
        game.textures.exists(key) ||
        loaderHasPicture(scene.load as unknown as Parameters<typeof loaderHasPicture>[0], key)
      ) {
        bitmap.close();
        return;
      }
      game.textures.addImage(key, bitmap as unknown as HTMLImageElement);
    })
    .catch(() => {
      if (scene.sys.isActive() && !scene.textures.exists(key)) fallback();
    });
}
