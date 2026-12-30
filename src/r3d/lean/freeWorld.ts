/** On the one canvas a world's pictures and shapes do not go with a canvas of its own: they are let off the chip here (what is kept for the next world is sent up again when it is drawn). */

import { Mesh, Texture, type Material, type Scene } from 'three';

/** The pictures a material draws with: its own, and any its shader was given. */
function picturesOf(m: Material): Texture[] {
  const own = Object.values(m) as unknown[];
  const { uniforms } = m as Material & { uniforms?: Record<string, { value: unknown }> };
  const given = Object.values(uniforms ?? {}).map((u) => u.value);
  return [...own, ...given].filter((v): v is Texture => v instanceof Texture);
}

export function freeWorld(world: Scene): void {
  world.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    const materials = (Array.isArray(o.material) ? o.material : [o.material]) as Material[];
    for (const m of materials) {
      picturesOf(m).forEach((t) => t.dispose());
      m.dispose();
    }
    o.geometry.dispose();
  });
}
