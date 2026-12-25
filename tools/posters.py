"""Capture the opening scene as still images, shown until the live scene is ready.

    npm run dev, then: python tools/posters.py [http://localhost:3000]

Run it again after changing the hero. Needs Playwright and Pillow.
"""
import io
import sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3000"
OUT = Path(__file__).resolve().parent.parent / "public" / "plates"
VIEWS = {"wide": ((1440, 900), 1920), "tall": ((390, 844), 1080)}

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chromium", args=["--use-angle=metal", "--enable-gpu"])
    for name, ((w, h), width) in VIEWS.items():
        page = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=3).new_page()
        page.goto(URL)
        page.wait_for_function("document.documentElement.dataset.stage === 'on'")
        page.add_style_tag(content="main, header, nextjs-portal { visibility: hidden !important }")
        page.wait_for_timeout(2500)
        shot = Image.open(io.BytesIO(page.screenshot())).convert("RGB")
        shot = shot.resize((width, round(width * h / w)), Image.LANCZOS)
        shot.save(OUT / f"poster-{name}.webp", quality=62, method=6)
        shot.save(OUT / f"poster-{name}.avif", quality=48, speed=4)
        for ext in ("webp", "avif"):
            print(f"poster-{name}.{ext}", (OUT / f"poster-{name}.{ext}").stat().st_size // 1024, "KB")
    browser.close()
