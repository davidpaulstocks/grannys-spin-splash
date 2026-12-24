"""Cuts the owner's own Tiko stickers (another project of his, 2026-12-24) into the Carnival's celebratory-toast pictures:
256 px WebP in public/sprites/ui/stickers2/, purples shifted to our navy and each sticker's fill to one of our colours.
Usage: python3 tools/cut-stickers2.py <Tiko_Stickers folder> public/sprites/ui/stickers2
"""
import sys, colorsys
from PIL import Image
SRC=sys.argv[1].rstrip('/')+'/'
PICK={'tick':'5 Signs/69-tick-in-a-star.png','tick2':'5 Signs/68-tick.png','lightning':'5 Signs/65-lightning.png','fire':'5 Signs/71-fire.png','rocket':'5 Signs/72-rocket.png','shootingstar':'5 Signs/70-shooting-star.png','arrow':'5 Signs/73-progress-arrow.png','medal':'2 Tiko\'s world/45-mentor-medal.png','fivestars':'2 Tiko\'s world/16-five-stars.png','megaphone':'2 Tiko\'s world/17-megaphone.png','shield':'2 Tiko\'s world/44-shield.png','coins':'3 Skills and savings/60-savings-grow.png'}
INK=(0x1f,0x21,0x38)
# per sticker: target hue for its purples/magentas, and for its corals (None: keep)
TGT={'tick':(44,None),'tick2':(44,335),'lightning':(44,44),'fire':(None,22),'rocket':(335,22),'shootingstar':(44,44),'arrow':(335,None),'medal':(44,44),'fivestars':(44,None),'megaphone':(335,22),'shield':(44,None),'coins':(44,44)}
# one palette for the whole game: gold 44, Granny Pink 335, Heat Orange 22 (flames and accents only); purples' darks to navy
CUR=[None,None]
def hue(deg,l,s,t,a):
    l2 = l + (0.62-l)*0.45 if t in (44,22) else l + (0.66-l)*0.3
    s2 = min(1, s*1.1)
    rr,gg,bb=colorsys.hls_to_rgb(t/360,l2,s2)
    return (int(rr*255),int(gg*255),int(bb*255),a)
def remap(px):
    r,g,b,a=px
    if a==0: return px
    h,l,s=colorsys.rgb_to_hls(r/255,g/255,b/255)
    deg=h*360
    # deep purples (the outline and shadows) toward our navy ink
    if 250<=deg<=340 and l<0.46:
        k=min(1,(0.46-l)/0.1)
        tp=CUR[0]
        if tp is not None: r,g,b,_=hue(deg,0.46,s,tp,a)
        r=int(r+(INK[0]-r)*k); g=int(g+(INK[1]-g)*k); b=int(b+(INK[2]-b)*k)
        return (r,g,b,a)
    tp,tc=CUR
    if l>0.78 and 10<=deg<=60: return px
    if tp is not None and 250<=deg<=345 and s>0.2: return hue(deg,l,s,tp,a)
    if tc is not None and (deg>345 or deg<25) and s>0.3: return hue(deg,l,s,tc,a)
    return px
out=sys.argv[2]
for k,p in PICK.items():
    im=Image.open(SRC+p).convert('RGBA')
    w,h=im.size; sc=256/max(w,h); im=im.resize((round(w*sc),round(h*sc)),Image.LANCZOS)
    CUR[:]=TGT[k]
    im.putdata([remap(x) for x in im.getdata()])
    im.save(f'{out}/{k}.webp','WEBP',quality=88,method=6)
    print(k, im.size)
