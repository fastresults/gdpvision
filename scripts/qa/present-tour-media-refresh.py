"""Replaced tour media must load on the next deliberate playback, without a page reload.

Run after `lovable auth-session --json --self`:
python3 scripts/qa/present-tour-media-refresh.py
"""
import asyncio
import json
import os
import re
import sys
from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context

CURRENT = "7ddb21c9-a119-424e-bf57-0c28765e2c38/enterprise_map_current_visuals.mp4"
STALE = CURRENT + "?stale=1"
CARD = "present:platform-wiring"
SERVER_FN = "1a28758f22bcc15ccd3b689d07bf27518d965b1ed696bcb2b0348ce2922c4dd0"


async def main() -> None:
    failures: list[str] = []
    results: list[dict[str, object]] = []
    entries = (os.environ["TOUR_ENTRY"],) if os.environ.get("TOUR_ENTRY") else ("play", "replay", "chapter", "walk")
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await signed_in_context(browser, viewport={"width": 1554, "height": 985}, device_scale_factor=1.8)

        for entry in entries:
            page = await context.new_page()
            page.on("pageerror", lambda error: failures.append(f"PAGEERROR {error}"))
            player = page.locator(f'[data-tour-player="{CARD}"]')
            video = player.locator("video")
            await page.goto("http://localhost:8080/present/1", wait_until="domcontentloaded")
            await player.wait_for(state="visible", timeout=60_000)
            await page.wait_for_timeout(1200)
            initial = await video.evaluate("v => v.currentSrc || v.src")
            stub = True

            async def handler(route):
                response = await route.fetch()
                body = await response.text()
                if stub and CURRENT in body:
                    body = body.replace(CURRENT, STALE)
                await route.fulfill(response=response, body=body)

            await page.route(f"**/_serverFn/{SERVER_FN}", handler)

            async def activate() -> None:
                if entry == "walk":
                    await page.get_by_role("button", name="Walk me through it", exact=True).click()
                elif entry == "chapter":
                    await player.get_by_role("button", name=re.compile("Evidence and sovereign control")).click()
                else:
                    name = "Play" if entry == "play" else "Replay tour"
                    await player.get_by_role("button", name=name, exact=True).click()

            expected_time = 49 if entry == "chapter" else 0
            try:
                # First refresh installs a simulated stale record while the page remains open.
                await activate()
                await page.wait_for_function(
                    """expectedTime => {
                      const v = document.querySelector('[data-tour-player="present:platform-wiring"] video');
                      return v && (v.currentSrc || v.src).includes('stale=1') &&
                        !v.paused && !v.error && v.currentTime > expectedTime;
                    }""",
                    expected_time,
                    timeout=20_000,
                )
                stale_state = await video.evaluate("v => ({src:v.currentSrc||v.src,paused:v.paused,time:v.currentTime})")
                await player.get_by_role("button", name="Pause", exact=True).click()
                await page.keyboard.press("Escape")
                await page.wait_for_function(
                    "document.querySelector('[data-tour-player=\"present:platform-wiring\"]')?.dataset.expanded === 'false'"
                )
                await page.wait_for_timeout(500)

                # The next deliberate playback must replace that stale URL with the live record.
                stub = False
                await activate()
                await page.wait_for_function(
                    """expectedTime => {
                      const v = document.querySelector('[data-tour-player="present:platform-wiring"] video');
                      if (!v) return false;
                      const src = v.currentSrc || v.src;
                      return src.includes('enterprise_map_current_visuals.mp4') &&
                        !src.includes('stale=1') && !v.paused && !v.error &&
                        v.currentTime > expectedTime;
                    }""",
                    expected_time,
                    timeout=20_000,
                )
                refreshed_state = await video.evaluate("v => ({src:v.currentSrc||v.src,paused:v.paused,time:v.currentTime,error:v.error?.message??null})")
                results.append({"entry": entry, "initial": initial, "stale": stale_state, "refreshed": refreshed_state})
            except Exception as error:
                state = await video.evaluate("v => ({src:v.currentSrc||v.src,paused:v.paused,time:v.currentTime,error:v.error?.message??null})")
                failures.append(f"{entry}: {error}; state={state}")

            if not await video.evaluate("v => v.paused"):
                await video.evaluate("v => v.pause()")
            await page.close()

        await browser.close()

    print(json.dumps({"checks": results, "failures": failures}, indent=2))
    if len(results) != len(entries):
        failures.append(f"Expected {len(entries)} completed checks, got {len(results)}")
    sys.exit(1 if failures else 0)


asyncio.run(main())
