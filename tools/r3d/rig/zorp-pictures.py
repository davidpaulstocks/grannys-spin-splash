"""Captain Zorp's still pictures (the 2D game's poses, and what shows where the 3D is off) and his missile's, taken of our own models: python3 zorp-pictures.py.
Needs Pillow and Blender. Writes public/sprites/visitors/zorp_<pose>.webp and public/sprites/villains/ammo/zorp.webp."""
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
#: Pose: the clip and the frame it is taken at.
POSES = {'idle': ('idle', 8), 'windup': ('attack', 10), 'hurt': ('hit', 2), 'defeated': ('defeat', 34), 'laugh': ('gloat', 4)}


def inside():
    """In Blender: every pose at one distance, so that they are all to one scale."""
    import importlib
    import math

    import bpy

    sys.path.insert(0, HERE)
    ident, folder = sys.argv[sys.argv.index('--') + 1:][:2]
    os.environ['R3D_LOOK'] = folder
    import rigkit

    def look(self, arm, clips, out):
        scene = bpy.context.scene
        scene.render.engine = 'BLENDER_WORKBENCH'
        s = scene.display.shading
        s.light, s.color_type, s.show_cavity = 'STUDIO', 'VERTEX', True
        scene.render.film_transparent = True
        scene.view_settings.view_transform = 'Standard'
        scene.view_settings.exposure = 0.95
        scene.render.resolution_x = scene.render.resolution_y = 1024
        cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
        scene.collection.objects.link(cam)
        scene.camera = cam
        cam.data.angle = 0.56
        cam.location, cam.rotation_euler = (0, -2.5, 0.02), (math.pi / 2, 0, 0)
        for name, (clip, frame) in (POSES if ident == 'zorp_rig' else {'idle': ('idle', 0)}).items():
            arm.animation_data.action = bpy.data.actions[clip]
            scene.frame_set(frame)
            scene.render.filepath = os.path.join(out, f'{name}.png')
            bpy.ops.render.render(write_still=True)
        arm.animation_data.action = None
    rigkit.RigModel._look = look
    mod = importlib.import_module(ident)
    sys.argv = [*sys.argv[:sys.argv.index('--')], '--', os.path.join(tempfile.mkdtemp(), 'x.glb')]
    exec(compile(open(mod.__file__).read().split("if __name__ == '__main__':")[1].strip(), ident, 'exec'), mod.__dict__)


def cut(png, to, px, quality):
    from PIL import Image, ImageFilter
    im = Image.open(png).convert('RGBA')
    line = Image.new('RGBA', im.size, (31, 33, 56, 0))
    line.putalpha(im.getchannel('A').filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(0.8)))
    line.alpha_composite(im)
    if px == 240:  # the missile fills its picture; a pose keeps its place in the frame
        line = line.crop(line.getbbox())
    k = px / max(line.size)
    line.resize((round(line.width * k), round(line.height * k)), Image.LANCZOS).save(to, 'WEBP', quality=quality, method=6)
    print(to, os.path.getsize(to), 'bytes')


def main():
    out = os.path.join(HERE, '../../../public/sprites')
    blender = os.environ.get('BLENDER', '/opt/homebrew/bin/blender')
    for ident in ('zorp_rig', 'zorp_ammo'):
        with tempfile.TemporaryDirectory() as d:
            subprocess.run([blender, '-b', '--factory-startup', '--python-exit-code', '1', '--python', os.path.abspath(__file__), '--', ident, d], check=True, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, env={**os.environ, 'PYTHONDONTWRITEBYTECODE': '1'})
            if ident == 'zorp_ammo':
                cut(f'{d}/idle.png', f'{out}/villains/ammo/zorp.webp', 240, 84)
            else:
                for p in POSES:
                    cut(f'{d}/{p}.png', f'{out}/visitors/zorp_{p}.webp', 512, 82)


inside() if '--' in sys.argv else main()
