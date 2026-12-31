import io
import json

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFilter, ImageFont

WIDTH, HEIGHT = 1200, 630
ZOOM = 2.3
table = Image.open('tools/images/table.jpg').convert('RGB')
paper = Image.open('public/paper/plain.webp').convert('RGB')


def load_font(name, size):
    font = TTFont(f'public/fonts/{name}.woff2')
    font.flavor = None
    data = io.BytesIO()
    font.save(data)
    data.seek(0)
    return ImageFont.truetype(data, size)


bold_big = load_font('heros-bold', 230)
bold = load_font('heros-bold', 52)
regular = load_font('heros-regular', 26)
number_font = load_font('heros-regular', 44)


def get_middle(element):
    x = 385 + (element['column'] - 1) * 116.65 + 54
    y = 113 + (element['row'] - 1) * 116.5 + 54 if element['row'] <= 7 else 1085 + (element['row'] - 9) * 116.5 + 54
    return x, y


def make_card(element):
    card = paper.resize((520, int(paper.height * 520 / paper.width))).crop((0, 0, 520, 500))
    pen = ImageDraw.Draw(card)
    pen.text((44, 34), str(element['number']), font=number_font, fill='#1f2a25')
    pen.text((34, 62), element['symbol'], font=bold_big, fill='#1f2a25')
    pen.text((44, 338), element['name'], font=bold, fill='#1f2a25')
    pen.text((44, 418), 'Pick it up in 3D', font=regular, fill='#46524b')
    return card.convert('RGBA')


for element in json.load(open('src/data/elements.json')):
    x, y = get_middle(element)
    width, height = WIDTH / ZOOM, HEIGHT / ZOOM
    left = min(max(x - width * 0.23, 0), table.width - width)
    top = min(max(y - height * 0.5, 0), table.height - height)
    picture = table.crop((round(left), round(top), round(left + width), round(top + height))).resize((WIDTH, HEIGHT), Image.LANCZOS)

    sharp = Image.new('L', (WIDTH, HEIGHT), 0)
    cx, cy = (x - left) * ZOOM, (y - top) * ZOOM
    ImageDraw.Draw(sharp).rounded_rectangle([cx - 134, cy - 134, cx + 134, cy + 134], 14, fill=255)
    picture = Image.composite(picture, picture.filter(ImageFilter.GaussianBlur(7)), sharp.filter(ImageFilter.GaussianBlur(4)))

    card = make_card(element).rotate(1.6, expand=True, resample=Image.BICUBIC)
    place = (620, 52) if cx < WIDTH / 2 else (50, 52)
    shadow = Image.new('RGBA', (WIDTH, HEIGHT), (0, 0, 0, 0))
    shadow.paste((20, 34, 26, 150), (place[0] + 6, place[1] + 26), card.getchannel('A'))
    picture = Image.alpha_composite(picture.convert('RGBA'), shadow.filter(ImageFilter.GaussianBlur(22)))
    picture.paste(card, place, card)
    picture.convert('RGB').save(f"public/previews/{element['name'].lower()}.jpg", quality=80, optimize=True, progressive=True)

table.resize((1200, 675), Image.LANCZOS).crop((0, 20, 1200, 650)).save('public/previews/table.jpg', quality=85, optimize=True, progressive=True)
