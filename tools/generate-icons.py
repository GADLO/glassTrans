#!/usr/bin/env python3
"""Generate the glassTrans icon set from a single vector-like render."""

from __future__ import annotations

import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ICON_DIR = ROOT / "icons"
SIZE = 1024


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def build_background() -> Image.Image:
    yy, xx = np.mgrid[0:SIZE, 0:SIZE]
    base_top = np.array([33, 41, 57], dtype=np.float32)
    base_bottom = np.array([8, 11, 18], dtype=np.float32)
    t = np.clip(yy / SIZE, 0, 1)[..., None]
    rgb = base_top * (1 - t) + base_bottom * t

    # Cool cyan light from the upper left.
    d1 = np.sqrt((xx - 220) ** 2 + (yy - 150) ** 2)
    glow1 = np.clip(1 - d1 / 760, 0, 1) ** 2
    rgb += glow1[..., None] * np.array([42, 96, 146], dtype=np.float32)

    # Faint violet accent from the lower right.
    d2 = np.sqrt((xx - 840) ** 2 + (yy - 880) ** 2)
    glow2 = np.clip(1 - d2 / 620, 0, 1) ** 2
    rgb += glow2[..., None] * np.array([62, 49, 118], dtype=np.float32)

    # Diagonal glass sheen.
    sheen = np.clip(1 - np.abs((xx * 0.8 + yy * 0.6) - 560) / 320, 0, 1) ** 3
    rgb += sheen[..., None] * np.array([22, 24, 32], dtype=np.float32)

    rgb = np.clip(rgb, 0, 255).astype(np.uint8)
    image = Image.fromarray(rgb, "RGB").convert("RGBA")

    mask = Image.new("L", (SIZE, SIZE), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (30, 30, SIZE - 30, SIZE - 30), radius=294, fill=255
    )
    image.putalpha(mask)
    return image


def gradient_layer(mask: Image.Image, top: tuple[int, int, int, int], bottom: tuple[int, int, int, int]) -> Image.Image:
    yy, xx = np.mgrid[0:SIZE, 0:SIZE]
    t = np.clip((yy - 250) / 500, 0, 1)[..., None].astype(np.float32)
    colors = (
        np.array(top, dtype=np.float32) * (1 - t)
        + np.array(bottom, dtype=np.float32) * t
    )
    rgb = np.clip(colors[..., :3], 0, 255).astype(np.uint8)
    alpha = (mask.getchannel("L").filter(ImageFilter.GaussianBlur(1))).point(
        lambda value: int(value * (colors[..., 3].mean() / 255))
    )
    layer = Image.fromarray(rgb, "RGB").convert("RGBA")
    layer.putalpha(alpha)
    return layer


def build_mark() -> Image.Image:
    mark = Image.new("L", (SIZE, SIZE), 0)
    draw = ImageDraw.Draw(mark)

    cx, cy = 500, 506
    radius = 234
    width = 82
    box = (cx - radius, cy - radius, cx + radius, cy + radius)

    # A stylized G: an almost-closed glass ring with a crossbar into the gap.
    draw.arc(box, start=38, end=325, fill=255, width=width)
    draw.line(
        [(cx + 18, cy), (cx + radius - 8, cy)],
        fill=255,
        width=width,
    )
    draw.ellipse(
        (
            cx + radius - width // 2 - 8,
            cy - width // 2,
            cx + radius + width // 2 - 8,
            cy + width // 2,
        ),
        fill=255,
    )
    draw.ellipse(
        (
            cx + 18 - width // 2,
            cy - width // 2,
            cx + 18 + width // 2,
            cy + width // 2,
        ),
        fill=255,
    )

    # Soft inner shadow / glow under the mark.
    glow = mark.filter(ImageFilter.GaussianBlur(26))
    return glow, mark


def make_icon() -> Image.Image:
    background = build_background()
    draw = ImageDraw.Draw(background)

    # Outer rim: a thin glass highlight plus a soft inner shadow.
    draw.rounded_rectangle(
        (31, 31, SIZE - 31, SIZE - 31),
        radius=293,
        outline=(255, 255, 255, 54),
        width=5,
    )
    draw.rounded_rectangle(
        (45, 45, SIZE - 45, SIZE - 45),
        radius=280,
        outline=(255, 255, 255, 18),
        width=1,
    )

    # Top glass catchlight.
    highlight = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    hd = ImageDraw.Draw(highlight)
    hd.arc(
        (90, 82, 934, 600),
        start=192,
        end=312,
        fill=(255, 255, 255, 44),
        width=15,
    )
    highlight = highlight.filter(ImageFilter.GaussianBlur(8))
    background.alpha_composite(highlight)

    glow, mark = build_mark()

    mark_glow = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    glow_color = Image.new("RGBA", (SIZE, SIZE), (126, 201, 255, 0))
    glow_color.putalpha(glow.point(lambda value: int(value * 0.42)))
    mark_glow.alpha_composite(glow_color)
    mark_glow = mark_glow.filter(ImageFilter.GaussianBlur(15))
    background.alpha_composite(mark_glow)

    text_layer = gradient_layer(
        mark,
        (255, 255, 255, 255),
        (196, 224, 249, 255),
    )
    background.alpha_composite(text_layer)

    # A quiet cool dot in the G counterpoint.
    spark = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    sd = ImageDraw.Draw(spark)
    sd.ellipse((654, 352, 700, 398), fill=(135, 211, 255, 120))
    spark = spark.filter(ImageFilter.GaussianBlur(16))
    background.alpha_composite(spark)

    # Crisp top sheen over the mark only, so the icon reads at 16 px.
    sheen = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    sh = ImageDraw.Draw(sheen)
    sh.rounded_rectangle((70, 68, 952, 430), radius=180, fill=(255, 255, 255, 10))
    sheen = sheen.filter(ImageFilter.GaussianBlur(40))
    background.alpha_composite(sheen)

    return background


def main() -> None:
    ICON_DIR.mkdir(parents=True, exist_ok=True)
    icon = make_icon()
    for size in (16, 48, 128):
        resized = icon.resize((size, size), Image.Resampling.LANCZOS)
        resized.save(ICON_DIR / f"icon{size}.png", "PNG", optimize=True)
    icon.save(ICON_DIR / "icon1024.png", "PNG", optimize=True)
    print("Wrote icons:", ", ".join(str(ICON_DIR / f"icon{s}.png") for s in (16, 48, 128)))


if __name__ == "__main__":
    main()
