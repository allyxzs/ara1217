#!/usr/bin/env python3
"""Generate assets/print.png and assets/demo.gif with PIL.

Mirrors the real fleet-panel UI: dark cyan background, light-cyan neon,
route lane with status stops, big KPI numbers and wide manifest rows
with OTIF meters. Deterministic: fixed fictional demo values.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"

BG = (4, 20, 27)
PANEL = (10, 38, 48)
LINE = (21, 94, 107)
CYAN = (103, 232, 249)
CYAN2 = (34, 211, 238)
TEXT = (236, 254, 255)
MUTED = (147, 197, 207)
YELLOW = (250, 204, 21)
ROSE = (251, 113, 133)

# (name, otif, delivery, cost/km, status color) — same values as the demo.
ROUTES = [
    ("North Loop", 96.67, 99.17, "4", CYAN),
    ("Harbor Run", 96.67, 100, "4.5", CYAN),
    ("Airport Shuttle", 91.67, 96.67, "4.95", YELLOW),
    ("Old Town Drops", 84.29, 93.57, "5.5", ROSE),
    ("Mountain Pass", 73.33, 88.89, "5.5", ROSE),
    ("South Depot Link", 96, 99, "4.5", CYAN),
]
KPIS = [("90.99%", "Fleet OTIF"), ("96.76%", "Delivery rate"),
        ("4.73", "Cost per km"), ("6", "Routes on the board")]


def font(size, bold=False):
    names = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold
        else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold
        else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for n in names:
        if Path(n).exists():
            return ImageFont.truetype(n, size)
    return ImageFont.load_default()


def rounded(d, box, r, **kw):
    d.rounded_rectangle(box, radius=r, **kw)


def draw_frame(w=1280, h=800, progress=1.0, truck_x=0.85):
    img = Image.new("RGB", (w, h), BG)
    d = ImageDraw.Draw(img, "RGBA")
    d.ellipse([w - 520, -260, w + 160, 300], fill=(12, 58, 70, 90))
    d.ellipse([-260, 300, 320, 760], fill=(7, 42, 54, 80))
    # truck mark
    rounded(d, [48, 48, 118, 96], 10, fill=(103, 232, 249, 46), outline=CYAN, width=3)
    rounded(d, [118, 66, 152, 96], 8, fill=(103, 232, 249, 70), outline=CYAN, width=3)
    for cx in (70, 132):
        d.ellipse([cx - 11, 94, cx + 11, 116], fill=(6, 34, 43), outline=CYAN2, width=4)
    d.text((172, 42), "ARA 1217 · Logistics Panel", font=font(40, True), fill=TEXT)
    d.text((174, 92), "Fleet numbers and targets: delivery rate, OTIF and cost per km",
           font=font(19), fill=MUTED)
    # language pills
    x = w - 250
    rounded(d, [x, 44, x + 202, 88], 22, fill=PANEL, outline=LINE, width=2)
    for i, lab in enumerate(["EN", "PT", "ES"]):
        bx = x + 8 + i * 64
        if i == 0:
            rounded(d, [bx, 50, bx + 58, 82], 16, fill=CYAN)
            d.text((bx + 14, 56), lab, font=font(17, True), fill=(6, 48, 60))
        else:
            d.text((bx + 14, 56), lab, font=font(17, True), fill=MUTED)
    # route lane with status stops + moving truck dot
    rounded(d, [48, 140, w - 48, 216], 20, fill=PANEL, outline=LINE, width=2)
    lx0, lx1, ly = 90, w - 90, 172
    for i in range(28):
        sx = lx0 + i * (lx1 - lx0) / 28
        d.line([sx, ly, sx + 22, ly], fill=CYAN2, width=4)
    for i, (_, _, _, _, col) in enumerate(ROUTES):
        sx = lx0 + 30 + i * (lx1 - lx0 - 60) / (len(ROUTES) - 1)
        d.ellipse([sx - 11, ly - 11, sx + 11, ly + 11], fill=(6, 34, 43), outline=col, width=4)
    tx = lx0 + truck_x * (lx1 - lx0)
    d.ellipse([tx - 8, ly - 34, tx + 8, ly - 18], fill=CYAN)
    d.text((72, 190), "Best OTIF  Harbor Run      Worst OTIF  Mountain Pass      Cheapest per km  North Loop",
           font=font(16), fill=MUTED)
    # KPI cards
    kw = (w - 96 - 3 * 16) / 4
    for i, (v, k) in enumerate(KPIS):
        x0 = 48 + i * (kw + 16)
        rounded(d, [x0, 236, x0 + kw, 336], 20, fill=PANEL, outline=LINE, width=2)
        d.text((x0 + 20, 254), v, font=font(38, True), fill=CYAN)
        d.text((x0 + 20, 304), k, font=font(15), fill=MUTED)
    # manifest rows (first 4 visible)
    y = 360
    for name, otif, delivery, cpk, col in ROUTES[:4]:
        rounded(d, [48, y, w - 48, y + 92], 20, fill=PANEL, outline=LINE, width=2)
        d.text((72, y + 16), name, font=font(21, True), fill=TEXT)
        status = "On track" if col == CYAN else "At risk" if col == YELLOW else "Off track"
        rounded(d, [72, y + 50, 72 + 118, y + 78], 14, outline=col, width=2)
        d.text((86, y + 54), status, font=font(15, True), fill=col)
        d.text((330, y + 14), f"{otif}%", font=font(32, True), fill=TEXT)
        d.text((470, y + 26), "OTIF", font=font(15), fill=MUTED)
        mx0, mx1, my = 330, 820, y + 62
        rounded(d, [mx0, my, mx1, my + 10], 5, fill=(10, 46, 58))
        fill_w = (mx1 - mx0) * min(otif, 100) / 100 * progress
        if fill_w > 10:
            rounded(d, [mx0, my, mx0 + fill_w, my + 10], 5, fill=CYAN)
        mark = mx0 + (mx1 - mx0) * 0.95
        d.line([mark, my - 5, mark, my + 15], fill=(255, 255, 255), width=3)
        d.text((880, y + 16), f"Delivery  {delivery}%", font=font(17), fill=MUTED)
        d.text((880, y + 46), f"Cost/km  {cpk}", font=font(17), fill=MUTED)
        y += 106
    return img


def main():
    ASSETS.mkdir(exist_ok=True)
    draw_frame().save(ASSETS / "print.png")
    frames = []
    for i in range(24):
        p = min(1.0, (i + 1) / 14)
        frames.append(draw_frame(progress=p, truck_x=i / 23))
    frames[0].save(ASSETS / "demo.gif", save_all=True, append_images=frames[1:],
                   duration=110, loop=0)
    print("wrote assets/print.png and assets/demo.gif")


if __name__ == "__main__":
    main()
