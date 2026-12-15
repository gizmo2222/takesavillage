"""Turn the two headless-browser renders into the site's share image and icon set.

Called by tools\\Build-SiteImages.ps1:
    python finish_images.py <card.png> <icon512.png> <out-dir>
Writes og-image.jpg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png.
"""
import sys
from PIL import Image

CREAM = (255, 246, 232)


def main(card_path, icon_path, out):
    card = Image.open(card_path).convert("RGB")
    if card.size != (1200, 630):
        card = card.resize((1200, 630), Image.LANCZOS)
    card.save(f"{out}/og-image.jpg", "JPEG", quality=84, optimize=True, progressive=True)

    icon = Image.open(icon_path).convert("RGBA")
    if icon.size != (512, 512):
        icon = icon.resize((512, 512), Image.LANCZOS)
    icon.save(f"{out}/icon-512.png", optimize=True)
    icon.resize((192, 192), Image.LANCZOS).save(f"{out}/icon-192.png", optimize=True)
    icon.save(f"{out}/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])

    # iOS fills transparency with black, so the touch icon sits on cream paper
    touch = Image.new("RGBA", (180, 180), CREAM + (255,))
    small = icon.resize((156, 156), Image.LANCZOS)
    touch.alpha_composite(small, (12, 12))
    touch.convert("RGB").save(f"{out}/apple-touch-icon.png", optimize=True)


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit("usage: finish_images.py <card.png> <icon512.png> <out-dir>")
    main(*sys.argv[1:])
