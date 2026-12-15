#!/usr/bin/env python3
"""Draw quote-checker.png, the preview card for the tool page.

Cream paper, black ink, one figure in red pen, the way the page looks.
Needs Pillow.
"""

from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
PAPER = (251, 250, 246)
INK = (25, 25, 25)
SOFT = (94, 90, 82)
RULE = (220, 214, 201)
PEN = (163, 59, 42)

SERIF_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
SANS_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def font(path, size):
    return ImageFont.truetype(path, size)


def render(out="quote-checker.png"):
    image = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(image)

    label = font(SANS_BOLD, 19)
    title = font(SERIF, 58)
    sub = font(SANS, 24)
    lbl = font(SANS_BOLD, 17)
    big = font(SERIF_BOLD, 84)
    big2 = font(SERIF_BOLD, 64)
    small = font(SANS, 21)
    foot = font(SANS, 20)

    d.text((80, 52), "SLOW STACK", font=label, fill=SOFT)
    d.text((78, 92), "What to quote,", font=title, fill=INK)
    d.text((78, 158), "and what it pays you.", font=title, fill=INK)

    d.text((80, 268), "QUOTE THIS", font=lbl, fill=SOFT)
    d.text((78, 296), "$2,020", font=big, fill=INK)
    d.text((80, 404), "WHAT IT PAYS YOU AN HOUR", font=lbl, fill=SOFT)
    d.text((78, 432), "$51.11", font=big2, fill=INK)

    d.line([(700, 250), (700, 540)], fill=RULE, width=2)
    lines = [
        "26 hours of work, 6 of revisions,",
        "4 of admin, 15% for the parts",
        "that run over.",
        "",
        "Quoted the obvious way it pays",
        "$36.11 an hour.",
    ]
    y = 268
    for line in lines:
        if line:
            d.text((750, y), line, font=sub, fill=SOFT if line != "Quoted the obvious way it pays" else PEN)
        y += 36

    d.line([(80, 552), (1120, 552)], fill=RULE, width=2)
    d.text((80, 572), "coldstartkits.github.io/quote-checker", font=foot, fill=SOFT)
    image.save(out, "PNG", optimize=True)
    return out


if __name__ == "__main__":
    print("wrote %s" % render())
