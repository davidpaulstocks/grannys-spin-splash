/**
 * WP4: asks for the 3D game's scripts, and for a first-ever launch's Garden files, from `index.html` so
 * they download while the main script is still arriving and running (it is 1.9 MB, and the 3D chunks
 * and models are otherwise only discovered once it has run). Written into the page as one small inline
 * script that checks the device first (the same memory and core rule as `capable()`), so a phone that
 * will play 2D fetches none of it. `?preload3d=0` skips it; the page works without it.
 */

import type { Plugin } from 'vite';

import {
  GARDEN_FETCH_FILES,
  GARDEN_IMAGE_FILES,
} from '../../src/r3d/worlds/gardenFirstScreen.data';

/** The save's key: no save there means a first-ever launch, which opens in the Garden. */
const SAVE_KEY = 'grannySpinSplash.save.v1';
/** Chunks fetched by `import()` soon after boot; each brings its own static imports (three.js among them). */
const ENTRY_CHUNKS = ['backstage', 'R3dCarnivalHost', 'DioramaHost', 'GLTFLoader', 'meshopt_decoder.module'];
/** The same rule as `capable()` in `src/r3d/world3d/world3d.data.ts` (memory 3 GB, 4 cores, where the device says). */
const MIN_MEMORY_GB = 3;
const MIN_CORES = 4;

interface ChunkLike {
  type: string;
  name?: string;
  fileName: string;
  imports?: string[];
}

/** The files to preload: each entry chunk and everything it statically imports, minus what the page loads anyway. */
export function chunksToPreload(bundle: Record<string, ChunkLike>, skip: readonly string[]): string[] {
  const chunks = Object.values(bundle).filter((c) => c.type === 'chunk');
  const byFile = new Map(chunks.map((c) => [c.fileName, c]));
  const out = new Set<string>();
  const visit = (file: string): void => {
    const c = byFile.get(file);
    if (!c || out.has(file) || skip.includes(file)) return;
    out.add(file);
    (c.imports ?? []).forEach(visit);
  };
  for (const c of chunks) if (c.name && ENTRY_CHUNKS.includes(c.name)) visit(c.fileName);
  return [...out];
}

export function preload3d(): Plugin {
  return {
    name: 'granny-preload3d',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const bundle = (ctx.bundle ?? {}) as Record<string, ChunkLike>;
        const loaded = Object.values(bundle)
          .filter((c) => c.type === 'chunk' && (c.name === 'phaser' || (c as { isEntry?: boolean }).isEntry))
          .map((c) => c.fileName);
        const scripts = chunksToPreload(bundle, loaded);
        if (scripts.length === 0) return [];
        const data = JSON.stringify({
          scripts,
          fetch: GARDEN_FETCH_FILES,
          image: GARDEN_IMAGE_FILES,
        });
        const code = `(function(){try{var n=navigator,m=n.deviceMemory,c=n.hardwareConcurrency;
if((m&&m<${MIN_MEMORY_GB})||(c&&c<${MIN_CORES})||/[?&]preload3d=0/.test(location.search))return;
var D=${data},h=document.head;
function L(rel,href,as,cors){var l=document.createElement('link');l.rel=rel;l.href=href;if(as)l.as=as;if(cors)l.crossOrigin='anonymous';h.appendChild(l);}
D.scripts.forEach(function(s){L('modulepreload',s);});
var fresh=false;try{fresh=!localStorage.getItem('${SAVE_KEY}');}catch(e){}
if(!fresh)return;
D.fetch.forEach(function(f){L('preload',f,'fetch',true);});
D.image.forEach(function(f){L('preload',f,'image');});
}catch(e){}})();`;
        return [{ tag: 'script', children: code, injectTo: 'head' }];
      },
    },
  };
}
