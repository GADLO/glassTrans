#!/usr/bin/env python3
"""
Build Chrome Web Store screenshots and the promotional tile from browser
captures produced during local verification.
"""

from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / "screenshots"
STORE = ROOT / "store"
STORE.mkdir(exist_ok=True)

FONT_PATH = "/System/Library/Fonts/Hiragino Sans GB.ttc"
FONT_HEAD = ImageFont.truetype(FONT_PATH, 10, index=2)
FONT_BODY = ImageFont.truetype(FONT_PATH, 10, index=0)


def font(size: int, weight: str = "body") -> ImageFont.FreeTypeFont:
    index = 2 if weight == "head" else 0
    return ImageFont.truetype(FONT_PATH, size, index=index)


def make_background(width: int, height: int) -> Image.Image:
    yy, xx = np.mgrid[0:height, 0:width]
    top = np.array([13, 18, 28], dtype=np.float32)
    bottom = np.array([5, 7, 12], dtype=np.float32)
    t = np.clip(yy / height, 0, 1)[..., None]
    rgb = top * (1 - t) + bottom * t

    # Broad cyan and violet atmospheric light.
    d1 = np.sqrt((xx - width * 0.2) ** 2 + (yy - height * 0.05) ** 2)
    g1 = np.clip(1 - d1 / (width * 0.8), 0, 1) ** 2
    rgb += g1[..., None] * np.array([22, 59, 91], dtype=np.float32)

    d2 = np.sqrt((xx - width * 0.94) ** 2 + (yy - height * 0.8) ** 2)
    g2 = np.clip(1 - d2 / (width * 0.62), 0, 1) ** 2
    rgb += g2[..., None] * np.array([40, 30, 78], dtype=np.float32)

    image = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), "RGB").convert("RGBA")
    overlay = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay, "RGBA")

    # Fine, very quiet grid. Draw translucent pixels onto a separate layer and
    # composite them, otherwise Pillow overwrites the alpha channel.
    for x in range(0, width, 64):
        draw.line((x, 0, x, height), fill=(255, 255, 255, 8), width=1)
    for y in range(0, height, 64):
        draw.line((0, y, width, y), fill=(255, 255, 255, 8), width=1)
    image = Image.alpha_composite(image, overlay)

    # Grain.
    rng = np.random.default_rng(7)
    noise = rng.normal(0, 1.9, (height, width, 1)).repeat(3, axis=2)
    image = Image.fromarray(
        np.clip(np.array(image)[:, :, :3] + noise, 0, 255).astype(np.uint8), "RGB"
    ).convert("RGBA")
    return image


def rounded_mask(size: tuple[int, int], radius: int) -> Image.Image:
    mask = Image.new("L", size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), radius=radius, fill=255)
    return mask


def paste_ui(base: Image.Image, ui: Image.Image, xy: tuple[int, int], radius: int = 30) -> None:
    ui = ui.convert("RGBA")
    mask = rounded_mask(ui.size, radius)
    ui.putalpha(mask)

    x, y = xy
    w, h = ui.size
    glow = Image.new("RGBA", base.size, (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.rounded_rectangle(
        (x - 18, y - 12, x + w + 18, y + h + 26),
        radius=radius + 18,
        fill=(92, 167, 236, 34),
    )
    base.alpha_composite(glow.filter(ImageFilter.GaussianBlur(42)))

    shadow = Image.new("RGBA", base.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.rounded_rectangle(
        (x + 4, y + 26, x + w + 18, y + h + 32),
        radius=radius + 8,
        fill=(0, 0, 0, 170),
    )
    base.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(34)))
    base.alpha_composite(ui, (x, y))


def add_logo(base: Image.Image, xy: tuple[int, int], size: int = 44) -> None:
    icon = Image.open(ROOT / "icons" / "icon128.png").convert("RGBA").resize(
        (size, size), Image.Resampling.LANCZOS
    )
    base.alpha_composite(icon, xy)


def add_brand(base: Image.Image, x: int, y: int, sub: str = "TRANSLATE") -> None:
    add_logo(base, (x, y), 42)
    draw = ImageDraw.Draw(base, "RGBA")
    draw.text((x + 54, y - 1), "glassTrans", font=font(22, "head"), fill=(247, 251, 255, 240))
    draw.text((x + 55, y + 29), sub, font=font(9, "head"), fill=(181, 221, 250, 120))


def glass_rect(
    base: Image.Image,
    box: tuple[int, int, int, int],
    radius: int,
    fill: tuple[int, int, int, int] = (255, 255, 255, 16),
    outline: tuple[int, int, int, int] = (255, 255, 255, 24),
    width: int = 1,
) -> None:
    overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay, "RGBA")
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)
    base.alpha_composite(overlay)


def draw_chip(base: Image.Image, xy: tuple[int, int], text: str, width: int | None = None) -> None:
    f = font(12, "body")
    pad = 14
    if width is None:
        width = int(f.getlength(text)) + pad * 2
    height = 32
    x, y = xy
    glass_rect(
        base,
        (x, y, x + width, y + height),
        radius=11,
        fill=(255, 255, 255, 16),
        outline=(255, 255, 255, 24),
    )
    draw = ImageDraw.Draw(base, "RGBA")
    draw.text((x + pad, y + 8), text, font=f, fill=(220, 238, 253, 196))


def draw_text_wrapped(
    draw: ImageDraw.ImageDraw,
    text: str,
    xy: tuple[int, int],
    max_width: int,
    f: ImageFont.FreeTypeFont,
    fill: tuple[int, int, int, int],
    line_height: int,
) -> int:
    x, y = xy
    words = list(text)
    line = ""
    lines: list[str] = []
    for char in words:
        candidate = line + char
        if draw.textlength(candidate, font=f) > max_width and line:
            lines.append(line)
            line = char
        else:
            line = candidate
    if line:
        lines.append(line)
    for item in lines:
        draw.text((x, y), item, font=f, fill=fill)
        y += line_height
    return y


def load_popup(name: str, crop_height: int | None = None) -> Image.Image:
    image = Image.open(SHOTS / name).convert("RGBA")
    if crop_height:
        image = image.crop((0, 0, image.width, crop_height))
    return image


def screenshot_one() -> None:
    base = make_background(1280, 800)
    draw = ImageDraw.Draw(base, "RGBA")
    add_brand(base, 90, 66)

    draw.text((90, 176), "TRANSLATION, SOFTLY.", font=font(10, "head"), fill=(166, 214, 250, 130))
    draw.text((90, 208), "翻译，", font=font(58, "head"), fill=(248, 252, 255, 245))
    draw.text((90, 280), "轻得像玻璃。", font=font(58, "head"), fill=(214, 235, 254, 220))

    draw_text_wrapped(
        draw,
        "输入或选中文字，译文在液态玻璃卡片中浮现。免费引擎开箱即用，也支持 DeepL 与 OpenAI 兼容接口。",
        (92, 382),
        560,
        font(15),
        (216, 231, 248, 158),
        27,
    )

    draw_chip(base, (92, 482), "划词翻译")
    draw_chip(base, (196, 482), "免费引擎")
    draw_chip(base, (300, 482), "BYOK 可选")

    draw.text((92, 704), "Manifest V3   ·   本地设置   ·   无开发者服务器", font=font(10), fill=(200, 222, 245, 76))

    popup = load_popup("popup-result@2x.png", 846).resize((440, 465), Image.Resampling.LANCZOS)
    paste_ui(base, popup, (760, 176), radius=38)

    base.convert("RGB").save(STORE / "screenshot-1-popup.png", "PNG", optimize=True)


def screenshot_two() -> None:
    source = Image.open(SHOTS / "content-bubble.png").convert("RGBA").resize((1280, 800), Image.Resampling.LANCZOS)
    base = source.copy()
    draw = ImageDraw.Draw(base, "RGBA")

    # A little branded glass label in the empty top-left corner.
    glass_rect(
        base,
        (36, 32, 270, 88),
        radius=17,
        fill=(11, 15, 23, 215),
        outline=(255, 255, 255, 22),
    )
    add_logo(base, (48, 42), 36)
    draw.text((94, 43), "glassTrans", font=font(15, "head"), fill=(246, 251, 255, 235))
    draw.text((95, 66), "选中，即译", font=font(9), fill=(177, 219, 251, 145))

    # Quiet caption in the blank area below the page card.
    glass_rect(
        base,
        (36, 656, 430, 746),
        radius=18,
        fill=(11, 15, 23, 215),
        outline=(255, 255, 255, 20),
    )
    draw.text((56, 674), "Shadow DOM 隔离", font=font(14, "head"), fill=(240, 248, 255, 226))
    draw.text((56, 701), "不污染页面，不打断阅读。", font=font(10), fill=(207, 228, 248, 148))

    draw.text((1038, 754), "glassTrans  ·  Selection", font=font(9), fill=(80, 96, 115, 140))
    base.convert("RGB").save(STORE / "screenshot-2-selection.png", "PNG", optimize=True)


def screenshot_three() -> None:
    base = make_background(1280, 800)
    draw = ImageDraw.Draw(base, "RGBA")
    add_brand(base, 90, 66, "ENGINES")

    draw.text((90, 168), "FREE BY DEFAULT. YOURS IF YOU WANT.", font=font(10, "head"), fill=(166, 214, 250, 130))
    draw.text((90, 200), "免费保底，", font=font(52, "head"), fill=(248, 252, 255, 245))
    draw.text((90, 264), "也能用自己的。", font=font(52, "head"), fill=(214, 235, 254, 220))

    draw_text_wrapped(
        draw,
        "免费引擎无需配置。需要更高额度或质量时，可接入 DeepL、DeepSeek 或 OpenAI 兼容接口。",
        (92, 358),
        520,
        font(15),
        (216, 231, 248, 158),
        27,
    )

    bullets = [
        ("免费引擎", "开箱即用，无需账号"),
        ("DeepL API", "使用你自己的 Key"),
        ("DeepSeek", "deepseek-chat / reasoner"),
        ("OpenAI 兼容", "Base URL + 模型名"),
    ]
    y = 452
    for title, desc in bullets:
        draw.ellipse((94, y + 6, 100, y + 12), fill=(171, 222, 255, 220))
        draw.text((114, y - 2), title, font=font(13, "head"), fill=(241, 249, 255, 224))
        draw.text((222, y), desc, font=font(10), fill=(199, 222, 244, 132))
        y += 48

    draw.text((92, 704), "Key 只保存在本机   ·   Popup 仅读取配置状态", font=font(10), fill=(200, 222, 245, 76))

    popup = load_popup("popup-engine@2x.png").resize((400, 600), Image.Resampling.LANCZOS)
    paste_ui(base, popup, (790, 100), radius=36)

    base.convert("RGB").save(STORE / "screenshot-3-engines.png", "PNG", optimize=True)


def screenshot_four() -> None:
    source = Image.open(SHOTS / "options-final.png").convert("RGBA")
    if source.width != 1280:
        ratio = 1280 / source.width
        source = source.resize((1280, int(source.height * ratio)), Image.Resampling.LANCZOS)
    if source.height > 800:
        source = source.crop((0, 0, 1280, 800))
    source.convert("RGB").save(STORE / "screenshot-4-settings.png", "PNG", optimize=True)


def promo_tile() -> None:
    base = make_background(440, 280)
    draw = ImageDraw.Draw(base, "RGBA")

    add_logo(base, (30, 26), 54)
    draw.text((96, 30), "glassTrans", font=font(27, "head"), fill=(248, 252, 255, 242))
    draw.text((97, 65), "SELECT · TRANSLATE", font=font(8, "head"), fill=(171, 216, 251, 120))

    draw.text((30, 116), "翻译，", font=font(34, "head"), fill=(249, 253, 255, 245))
    draw.text((30, 154), "轻得像玻璃。", font=font(34, "head"), fill=(209, 234, 255, 218))

    draw_chip(base, (30, 220), "划词 · 弹窗", 112)
    draw_chip(base, (150, 220), "免费 · BYOK", 112)

    # A small floating translation card at the right.
    glass_rect(
        base,
        (298, 112, 410, 206),
        radius=20,
        fill=(18, 24, 34, 186),
        outline=(255, 255, 255, 26),
    )
    draw.text((316, 127), "你好", font=font(14, "head"), fill=(236, 246, 255, 214))
    glass_rect(base, (316, 157, 392, 158), radius=1, fill=(255, 255, 255, 20), outline=(0, 0, 0, 0))
    draw.text((316, 171), "Hello", font=font(18, "head"), fill=(177, 223, 255, 235))
    draw.ellipse((387, 124, 394, 131), fill=(129, 205, 255, 180))

    base.convert("RGB").save(STORE / "promo-440x280.png", "PNG", optimize=True)


def screenshot_five() -> None:
    source = Image.open(SHOTS / "options-glass.png").convert("RGBA")
    if source.width != 1280:
        ratio = 1280 / source.width
        source = source.resize((1280, int(source.height * ratio)), Image.Resampling.LANCZOS)
    if source.height > 800:
        source = source.crop((0, 0, 1280, 800))
    source.convert("RGB").save(STORE / "screenshot-5-bubble-glass.png", "PNG", optimize=True)


def main() -> None:
    screenshot_one()
    screenshot_two()
    screenshot_three()
    screenshot_four()
    screenshot_five()
    promo_tile()
    print("Wrote store assets to", STORE)


if __name__ == "__main__":
    main()
