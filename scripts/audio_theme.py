"""Derive an accessible audio palette from the approved cover artwork."""
import colorsys
from PIL import Image

def cover_theme(path):
    with Image.open(path) as original:
        image=original.convert('RGB')
        w,h=image.size
        image=image.crop((int(w*.08),int(h*.32),int(w*.92),int(h*.87)))
        image.thumbnail((160,160))
        palette=image.quantize(colors=20).convert('RGB').getcolors(256)
    def score(item):
        count,rgb=item
        _,sat,light=colorsys.rgb_to_hsv(*(v/255 for v in rgb))
        return count*(.15+sat)**1.5 if .12<light<.95 else 0
    _,rgb=max(palette,key=score)
    hue,saturation,value=colorsys.rgb_to_hsv(*(v/255 for v in rgb))
    saturation=max(.23,min(.75,saturation))
    def color(value,sat=saturation):
        return tuple(round(v*255) for v in colorsys.hsv_to_rgb(hue,sat,value))
    def luminance(rgb):
        channels=[v/255 for v in rgb]
        channels=[v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in channels]
        return sum(v*weight for v,weight in zip(channels,(.2126,.7152,.0722)))
    accent=color(min(value,.5))
    while 1.05/(luminance(accent)+.05)<4.5:
        value=min(value,.5)-.02;accent=color(value)
    hexcolor=lambda rgb:'#'+''.join(f'{v:02x}' for v in rgb)
    return {key:hexcolor(rgb) for key,rgb in {
        'accent':accent,'background':color(.98,.055),'text':color(.23,.25),
        'muted':color(.39,.28),'border':color(.81,.12),'track':color(.83,.2)
    }.items()}

def theme_style(theme):
    import re
    return ';'.join('--audio-'+key+':'+value for key,value in theme.items()
                    if key in {'accent','background','text','muted','border','track'} and re.fullmatch(r'#[0-9a-fA-F]{6}',value))
