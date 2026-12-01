#!/usr/bin/env python3
"""Capture 1920x1080 briefing frames and measure live [data-tour-anchor] rects.
Aborts if any required anchor is missing, zero-sized, or off-screen.
"""
import argparse, asyncio, json, sys
from pathlib import Path
from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context

VIEWPORT = {"width": 1920, "height": 1080}

async def wait_settle(page, ms=2000):
    try:
        await page.wait_for_load_state("networkidle", timeout=10000)
    except Exception:
        pass
    await page.wait_for_timeout(ms)

async def measure_anchor(page, anchor_id: str):
    loc = page.locator(f'[data-tour-anchor="{anchor_id}"]').first
    if await loc.count() == 0:
        return None
    box = await loc.bounding_box()
    if not box or box["width"] < 20 or box["height"] < 20:
        return None
    x = max(0, int(round(box["x"])))
    y = max(0, int(round(box["y"])))
    w = min(VIEWPORT["width"] - x, int(round(box["width"])))
    h = min(VIEWPORT["height"] - y, int(round(box["height"])))
    if w < 20 or h < 20 or y >= VIEWPORT["height"] or x >= VIEWPORT["width"]:
        return None
    return {"x": x, "y": y, "w": w, "h": h}

async def run(spec_path: Path, out_dir: Path):
    spec = json.loads(spec_path.read_text())
    out_dir.mkdir(parents=True, exist_ok=True)
    meta = {}
    errors = []

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await signed_in_context(browser, viewport=VIEWPORT)
        page = await context.new_page()

        for scene in spec["scenes"]:
            sid = scene["id"]
            if scene.get("url"):
                await page.goto(scene["url"], wait_until="domcontentloaded")
                await wait_settle(page, scene.get("wait_ms", 2200))
            if scene.get("click_text"):
                await page.get_by_text(scene["click_text"], exact=False).first.click(timeout=6000)
                await wait_settle(page, 2000)
                if "present=1" not in page.url:
                    sep = "&" if "?" in page.url else "?"
                    await page.goto(page.url + sep + "present=1", wait_until="domcontentloaded")
                    await wait_settle(page, 2000)
            if scene.get("click_role_button"):
                await page.get_by_role("button", name=scene["click_role_button"]).first.click(timeout=5000)
                await wait_settle(page, 1500)
            if scene.get("scroll_y"):
                await page.evaluate(f"window.scrollTo(0, {int(scene['scroll_y'])})")
                await page.wait_for_timeout(700)

            anchors = {}
            for aid in scene.get("anchors", []):
                rect = await measure_anchor(page, aid)
                if rect is None:
                    errors.append(f"{sid}: missing or off-screen anchor '{aid}'")
                else:
                    anchors[aid] = rect

            img_path = out_dir / f"{sid}.png"
            await page.screenshot(path=str(img_path))
            meta[sid] = {"file": str(img_path), "label": scene.get("label", sid), "anchors": anchors}
            print(f"Captured {sid}: {len(anchors)}/{len(scene.get('anchors', []))} anchors measured")

        await browser.close()

    (out_dir / "meta.json").write_text(json.dumps(meta, indent=2))
    if errors:
        print("ANCHOR ERRORS:", "\n".join(errors), file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--spec", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    asyncio.run(run(Path(args.spec), Path(args.out)))