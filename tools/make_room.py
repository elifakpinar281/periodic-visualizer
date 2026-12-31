import json

import numpy as np
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter

font = TTFont('tools/besley-latin-700-normal.woff')
glyphs = font.getGlyphSet()
letters_of = font.getBestCmap()
em = font['head'].unitsPerEm
letters = []
for line, word in enumerate(['Periodic', 'Visualizer']):
    x = 0
    for letter in word:
        name = letters_of[ord(letter)]
        pen = SVGPathPen(glyphs)
        glyphs[name].draw(pen)
        letters.append({'letter': letter, 'line': line, 'x': round(x / em, 4), 'path': pen.getCommands()})
        x += glyphs[name].width
json.dump({'em': em, 'letters': letters}, open('src/data/wordmark.json', 'w'))

SIZE = 512
random = np.random.default_rng(3)
height = np.zeros((SIZE, SIZE))
for blur, strength in [(1.2, 0.05), (5, 0.32), (16, 0.7), (48, 1.6)]:
    layer = gaussian_filter(random.normal(size=(SIZE, SIZE)), (blur, blur * 1.9), mode='wrap')
    height += layer / layer.std() * strength
dx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) * 2.4
dy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * 2.4
length = np.sqrt(dx**2 + dy**2 + 1)
normal = np.stack([-dx / length, dy / length, 1 / length], -1)
Image.fromarray(((normal * 0.5 + 0.5) * 255).astype('uint8')).save('public/surfaces/plaster-normal.webp', quality=90)

picture = Image.new('L', (1600, 96), 0)
draw = ImageDraw.Draw(picture)
for step in range(1500):
    t = step / 1499
    x = 30 + t * 1540
    y = 46 - 16 * np.sin(t * 2.9) + 5 * np.sin(t * 11)
    r = 10 + 5 * np.sin(t * 3.1) - 5 * max(0, t - 0.8) * 5
    draw.ellipse([x - r, y - r * 0.8, x + r, y + r * 0.8], fill=255)
alpha = picture.resize((400, 24), Image.LANCZOS)
stroke = Image.new('RGBA', alpha.size, (34, 48, 92, 0))
stroke.putalpha(alpha)
stroke.save('public/paper/stroke.webp', lossless=True)
