#!/usr/bin/env python3
"""Draw the extension icons (a green pie with a red slice) into icons/ and the
Clean Research logo into docs/logo.png. Requires Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "icons"
GREEN, RED, WHITE = (63, 174, 90, 255), (224, 87, 79, 255), (255, 255, 255, 255)
GRAY = (122, 135, 145, 255)  # readable on both light and dark GitHub themes

# Bold sans-serif fonts to try, in order: (path, index inside a .ttc collection)
BOLD_FONTS = [
    ("/System/Library/Fonts/HelveticaNeue.ttc", 1),
    ("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 0),
    ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 0),
    ("C:/Windows/Fonts/arialbd.ttf", 0),
]
REGULAR_FONTS = [
    ("/System/Library/Fonts/HelveticaNeue.ttc", 0),
    ("/System/Library/Fonts/Supplemental/Arial.ttf", 0),
    ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 0),
    ("C:/Windows/Fonts/arial.ttf", 0),
]


def font(candidates, size):
    for path, index in candidates:
        try:
            return ImageFont.truetype(path, size, index=index)
        except OSError:
            continue
    return ImageFont.load_default()


def draw_logo(scale=2):
    """Mark + "Clean Research" wordmark + tagline on a transparent background."""
    w, h = 1000 * scale, 200 * scale
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # mark: a ring, so it sits well on any background
    m, size = 20 * scale, 160 * scale
    box = (m, m, m + size, m + size)
    d.ellipse(box, fill=GREEN)
    d.pieslice(box, start=-90, end=0, fill=RED)
    hole = size * 0.31
    d.ellipse((m + hole, m + hole, m + size - hole, m + size - hole), fill=(0, 0, 0, 0))
    # wordmark
    x = m + size + 28 * scale
    bold = font(BOLD_FONTS, 78 * scale)
    d.text((x, 30 * scale), "Clean", font=bold, fill=GREEN)
    d.text((x + d.textlength("Clean ", font=bold), 30 * scale), "Research", font=bold, fill=GRAY)
    d.text((x + 3 * scale, 128 * scale), "Open tools for transparent research", font=font(REGULAR_FONTS, 30 * scale), fill=GRAY)
    return img.crop(img.getbbox())


def draw(size, scale=8):
    s = size * scale
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    pad = s * 0.04
    box = (pad, pad, s - pad, s - pad)
    d.ellipse(box, fill=GREEN)
    d.pieslice(box, start=-90, end=0, fill=RED)  # top-right quarter
    hole = s * 0.33
    d.ellipse((hole, hole, s - hole, s - hole), fill=WHITE)
    return img.resize((size, size), Image.LANCZOS)


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for size in (16, 32, 48, 128):
        draw(size).save(OUT / f"icon{size}.png")
        print("wrote", OUT / f"icon{size}.png")
    logo = ROOT / "docs" / "logo.png"
    draw_logo().save(logo)
    print("wrote", logo)
