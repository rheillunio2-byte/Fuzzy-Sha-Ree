"""Regenerates the animated SVG headers in assets/.
Needs: pip install fonttools brotli   and   npm ci (the fonts come from node_modules).
Run from the repository root: python3 scripts/make_headers.py"""
import math
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen

FONTS = Path('node_modules/@fontsource')
script = TTFont(FONTS / 'pacifico/files/pacifico-latin-400-normal.woff2')
serif = TTFont(FONTS / 'fraunces/files/fraunces-latin-600-normal.woff2')


def text(font, s, size, cx, y, spacing=0.0):
    """Text as one path, centred on cx with its baseline at y."""
    glyphs, cmap, upm = font.getGlyphSet(), font.getBestCmap(), font['head'].unitsPerEm
    k = size / upm
    names = [cmap[ord(c)] for c in s]
    width = sum(glyphs[n].width * k + spacing for n in names) - spacing
    x, out = cx - width / 2, []
    for n in names:
        pen = SVGPathPen(glyphs)
        glyphs[n].draw(pen)
        d = pen.getCommands()
        if d:
            out.append(f'<path transform="translate({x:.1f} {y}) scale({k:.4f} {-k:.4f})" d="{d}"/>')
        x += glyphs[n].width * k + spacing
    return ''.join(out)


def wire(d, color, w):
    """A pipe cleaner: a soft core plus two layers of short bristles."""
    return (f'<path d="{d}" stroke="{color}" stroke-width="{w}"/>'
            f'<path d="{d}" stroke="{color}" stroke-width="{w * 1.55:.1f}" stroke-dasharray="0.8 3.4" opacity=".8"/>'
            f'<path d="{d}" stroke="#fff" stroke-width="{w * .55:.1f}" stroke-dasharray="0.8 5" opacity=".45"/>')


def loop(length, width):
    return f'M0 0C{width} {-length * .25:.0f} {width * 1.1:.0f} {-length} 0 {-length}C{-width * 1.1:.0f} {-length} {-width} {-length * .25:.0f} 0 0'


def bloom(x, y, scale, color, petals=6, centre='#f7c948', delay=0.0, kind='open'):
    if kind == 'tulip':
        head = ''.join(f'<g transform="rotate({a})">{wire(loop(52, 20), color, 7)}{wire(loop(30, 10), color, 7)}</g>' for a in (-28, 28, 0))
    else:
        head = ''.join(f'<g transform="rotate({i * 360 / petals:.0f})">{wire(loop(44, 19), color, 7)}{wire(loop(27, 10), color, 7)}</g>' for i in range(petals))
        head += f'<circle r="11" fill="{centre}"/>' + wire('M-7 0A7 7 0 1 0 7 0A7 7 0 1 0 -7 0', centre, 6)
    return (f'<g transform="translate({x} {y}) scale({scale})"><g class="bloom" style="animation-delay:{delay}s">'
            f'<g class="sway" style="animation-delay:{-delay * 2}s">{head}</g></g></g>')


def stem(x, y, base, delay=0.0):
    mid = (y + base) / 2
    leaf = f'<g transform="translate({x - 4} {mid}) rotate(-55)">{wire(loop(36, 13), "#5f8a4c", 6)}</g>'
    return wire(f'M{x} {base}Q{x - 16} {mid} {x} {y}', '#5f8a4c', 6) + leaf


def decor(w, h):
    out = []
    for i in range(16):
        x, size = (i * 0.618 % 1) * w, 0.7 + (i % 4) * 0.2
        out.append(f'<g transform="translate({x:.0f} -20) scale({size})"><path class="petal" style="animation-duration:{8 + i % 5}s;animation-delay:{-i * 1.3:.1f}s" d="M0 0C9 -9 18 2 7 14C-4 12 -7 4 0 0Z" fill="{["#fff", "#f7c6da", "#e3ccfa"][i % 3]}"/></g>')
    for i in range(22):
        x, y = 30 + (i * 0.381 % 1) * (w - 60), 20 + (i * 0.773 % 1) * (h - 50)
        out.append(f'<g transform="translate({x:.0f} {y:.0f}) scale({0.5 + (i % 3) * 0.3})"><path class="star" style="animation-delay:{-i * 0.37:.2f}s" d="M0 -10L2.5 -2.5L10 0L2.5 2.5L0 10L-2.5 2.5L-10 0L-2.5 -2.5Z" fill="#fffbe6"/></g>')
    return ''.join(out)


STYLE = '''<style>
path{stroke-linecap:round;stroke-linejoin:round}
.bloom{animation:bloom 1.4s cubic-bezier(.2,1.4,.4,1) both}
.sway{animation:sway 6s ease-in-out infinite alternate}
.petal{animation:fall linear infinite}
.star{animation:twinkle 2.8s ease-in-out infinite}
.rise{animation:rise 1s ease-out both}
@keyframes bloom{from{transform:scale(0) rotate(-90deg)}}
@keyframes sway{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
@keyframes fall{to{transform:translate(90px,460px) rotate(360deg)}}
@keyframes twinkle{50%{opacity:.15;transform:scale(.5)}}
@keyframes rise{from{opacity:0;transform:translateY(14px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>'''


def svg(w, h, label, body, bg):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{label}">'
            f'<title>{label}</title>{STYLE}<defs>{bg}<clipPath id="r"><rect width="{w}" height="{h}" rx="28"/></clipPath></defs>'
            f'<g clip-path="url(#r)" fill="none">{body}</g></svg>\n')


def readme_header():
    w, h = 1200, 420
    bg = '<radialGradient id="g" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#e9d9fb"/><stop offset=".55" stop-color="#bd9be6"/><stop offset="1" stop-color="#8a5fc0"/></radialGradient>'
    b = f'<rect width="{w}" height="{h}" fill="url(#g)"/>'
    b += '<path d="M330 420V210C330 -30 870 -30 870 210V420" fill="#fff" opacity=".28"/>'
    b += f'<g fill="#fffbff">{decor(w, h)}</g>'
    for x, y, base in [(90, 210, 440), (180, 130, 440), (270, 265, 440), (930, 270, 440), (1020, 135, 440), (1112, 220, 440)]:
        b += stem(x, y, base)
    b += bloom(90, 210, 1.05, '#f5a9c9', delay=.3)
    b += bloom(180, 130, 1.3, '#8f55c9', delay=.1)
    b += bloom(270, 265, .95, '#fff6ee', 8, delay=.55)
    b += bloom(930, 270, .95, '#f5a9c9', kind='tulip', delay=.5)
    b += bloom(1020, 135, 1.3, '#fff6ee', 8, delay=.2)
    b += bloom(1112, 220, 1.05, '#8f55c9', delay=.4)
    # title as a sticker: white outline behind coloured script
    for s, y, colour, d in [('FUZZY', 168, '#4f2076', .2), ('SHA-REE', 288, '#a63a90', .5)]:
        t = text(serif, s, 108, 600, y, 6)
        b += f'<g class="rise" style="animation-delay:{d}s"><g fill="#fff" stroke="#fff" stroke-width="150" stroke-linejoin="round">{t}</g><g fill="{colour}">{t}</g></g>'
    b += f'<g class="rise" style="animation-delay:.9s"><rect x="360" y="326" width="480" height="54" rx="27" fill="#fffbff"/><g fill="#43215f">{text(script, "Little Blooms, Made with Love.", 27, 600, 361)}</g></g>'
    return svg(w, h, 'FUZZY SHA-REE. Little Blooms, Made with Love.', b, bg)


def contributing_header():
    w, h = 1200, 380
    bg = '<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e1650"/><stop offset=".6" stop-color="#6b3f9e"/><stop offset="1" stop-color="#e7bfe0"/></linearGradient>'
    b = f'<rect width="{w}" height="{h}" fill="url(#g)"/><path d="M1140 14a34 34 0 1 0 36 52a44 44 0 0 1-36-52z" fill="#f7e3ad"/>'
    b += decor(w, h)
    colours = ['#b48be0', '#f5a9c9', '#fff6ee', '#f7cf46', '#97d9bd', '#9cc8f2']
    # a garden that grows from left to right
    for i in range(12):
        x = 55 + i * 99
        y = 305 - (i % 3) * 22 - i * 2
        b += stem(x, y, 400)
        b += bloom(x, y, .52 + (i % 3) * .08 + i * .012, colours[i % 6], 6 if i % 2 else 8, delay=round(.2 + i * .18, 2), kind='tulip' if i % 4 == 1 else 'open')
    b += f'<g class="rise" style="animation-delay:.2s" fill="#fff">{text(serif, "GROW WITH FUZZY SHA-REE", 60, 600, 122, 3)}</g>'
    b += f'<g class="rise" style="animation-delay:.7s" fill="#f7c6da">{text(script, "Every contribution helps us bloom.", 32, 600, 184)}</g>'
    return svg(w, h, 'GROW WITH FUZZY SHA-REE. Every contribution helps us bloom.', b, bg)


Path('assets').mkdir(exist_ok=True)
Path('assets/readme-header.svg').write_text(readme_header())
Path('assets/contributing-header.svg').write_text(contributing_header())
