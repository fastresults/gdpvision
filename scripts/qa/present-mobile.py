"""Repeatable real-browser proposal QA. Run after `lovable auth-session --json --self`.

python3 scripts/qa/present-mobile.py
Optional: PRESENT_CLIENT_URL (active link; never printed), PRESENT_QA_ASK=1 (one real question).
Screenshots and reports stay under /tmp/browser/present-mobile/qa, never in the repository.
"""
import asyncio
import json
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context

OUT = Path("/tmp/browser/present-mobile/qa")
SIZES = [(360, 800), (390, 844), (430, 932), (768, 1024), (1440, 1000), (844, 390)]

MEASURE = """() => {
  const deck = document.querySelector('.prs-deck');
  const visible = e => e.getClientRects().length && !e.closest('[aria-hidden=true],.sr-only') && getComputedStyle(e).visibility !== 'hidden';
  const controls = [...deck.querySelectorAll('button,a,input:not([type=hidden]),select,textarea')].filter(visible);
  const taps = controls.filter(e => e.getBoundingClientRect().width < 43.5 || e.getBoundingClientRect().height < 43.5);
  const text = [...deck.querySelectorAll('p,span,button')].filter(e => visible(e) && e.textContent.trim() && !e.closest('svg'));
  const small = text.filter(e => parseFloat(getComputedStyle(e).fontSize) < 13.9);
  const red = [...deck.querySelectorAll('.btn-tour,.prs-media-btn')].filter(visible).filter(e => {
    const cs = getComputedStyle(e), svg = e.querySelector('svg');
    const idle = e.dataset.playing !== 'true' && !e.disabled && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    return cs.color !== 'rgb(255, 255, 255)' || (svg && getComputedStyle(svg).color !== 'rgb(255, 255, 255)')
      || !/^rgb\\((1[6-9]\\d|2\\d\\d), (\\d|[1-3]\\d), (\\d|[1-6]\\d)\\)/.test(cs.backgroundColor) || (cs.animationName === 'prs-red-pulse') !== idle;
  });
  return { red: red.map(e => (e.getAttribute('aria-label') || e.textContent.trim()).slice(0,40)), width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
    hidden: [...deck.querySelectorAll('.prs-rise')].filter(e=>getComputedStyle(e).opacity==='0').length,
    taps: taps.map(e=>({label:e.getAttribute('aria-label') || e.textContent.trim().slice(0,60),width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height})),
    small: small.slice(0,20).map(e=>({text:e.textContent.trim().slice(0,40),size:getComputedStyle(e).fontSize})),
    steps: deck.querySelectorAll('[data-step]').length };
}"""

async def settle(page):
    await page.locator("#cover").wait_for(timeout=60000)
    await page.wait_for_timeout(1200)

async def capture_steps(page, prefix):
    ids = await page.locator("[data-step]").evaluate_all("els=>els.map(e=>e.id)")
    for section_id in ids:
        await page.locator("#" + section_id).evaluate("e=>e.scrollIntoView({block:'start',behavior:'instant'})")
        await page.wait_for_timeout(180)
        await page.screenshot(path=str(OUT / f"{prefix}-{section_id}.png"))

async def interactions(page, prefix):
    await page.locator("#platform-wiring").evaluate("e=>e.scrollIntoView({block:'start',behavior:'instant'})")
    await page.locator("[data-mobile-ecosystem] button").filter(has_text="Ten Chambers").click()
    sheet = page.get_by_role("dialog", name="Ten Chambers", exact=True)
    await sheet.wait_for()
    await page.screenshot(path=str(OUT / f"{prefix}-chamber-details.png"))
    await sheet.get_by_role("button").filter(has_text="01 National Data Ledger").click()
    detail = page.get_by_role("dialog", name="National Data Ledger", exact=True)
    await detail.wait_for()
    await page.screenshot(path=str(OUT / f"{prefix}-chamber-schematic.png"))
    await detail.get_by_role("button", name="Close details").click()

    await page.locator("#why").get_by_role("button", name="Next measures").click()
    ladder = page.locator(".prs-maturity-rung").filter(has=page.get_by_role("button", name="Next step up"))
    await ladder.get_by_role("button", name="Next step up").click()
    await page.locator(".prs-maturity-rung button[aria-expanded=true]").filter(has_text="One trusted national record").wait_for()

    await page.get_by_role("button", name="Open Ask the Ledger", exact=True).click()
    ask = page.get_by_role("dialog", name="Ask the Ledger", exact=True)
    await ask.wait_for()
    await ask.get_by_role("textbox", name="Your question").fill("What is the largest sector by GDP share?")
    await page.screenshot(path=str(OUT / f"{prefix}-ask.png"))
    if os.environ.get("PRESENT_QA_ASK") == "1":
        await ask.get_by_role("button", name="Send question").click()
        await page.wait_for_function("""() => document.querySelector('dialog[open]')?.innerText.includes('Confidence')""", timeout=180000)
        await page.screenshot(path=str(OUT / f"{prefix}-answer.png"))
    await ask.get_by_role("button", name="Close", exact=True).click()

    await page.locator("#engine").get_by_role("button", name="Open flow reading guide").click()
    await page.get_by_role("dialog", name="How this flow works", exact=True).wait_for()
    await page.screenshot(path=str(OUT / f"{prefix}-flow-guide.png"))
    await page.get_by_role("button", name="Close details", exact=True).click()

    player = page.locator('[data-tour-player="present:chamber-01"]')
    await player.get_by_role("button", name="Play", exact=True).click()
    await page.wait_for_function("""() => {const v=document.querySelector('[data-tour-player="present:chamber-01"] video'); return v && !v.paused && v.currentTime>.1;}""", timeout=60000)
    box = await player.bounding_box()
    viewport = page.viewport_size
    assert box and viewport and abs(box["width"] - viewport["width"]) < 2, "Player must occupy phone width"
    await page.screenshot(path=str(OUT / f"{prefix}-playing.png"))
    await player.get_by_role("button", name="Open tour chapters").click()
    chapters = page.get_by_role("dialog", name="Tour chapters", exact=True)
    await chapters.wait_for()
    await page.screenshot(path=str(OUT / f"{prefix}-chapters.png"))
    await chapters.get_by_role("button").filter(has_text="1.").first.click()
    await player.get_by_role("button", name="Pause", exact=True).click()
    await page.wait_for_function("""() => document.querySelector('[data-tour-player="present:chamber-01"]')?.dataset.expanded==='false'""")
    await page.get_by_role("button", name="Back to top", exact=True).click()
    await page.wait_for_function("scrollY < 2", timeout=10000)

async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    reports = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        for width, height in SIZES:
            phone = width < 768 or height < 500
            context = await signed_in_context(browser, viewport={"width": width, "height": height}, is_mobile=phone, has_touch=phone)
            for slot in (range(1, 6) if phone else [1]):
                page = await context.new_page()
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                await page.goto(f"http://localhost:8080/present/{slot}", wait_until="domcontentloaded")
                await settle(page)
                metrics = await page.evaluate(MEASURE)
                reports.append({"slot": slot, "viewport": [width, height], "metrics": metrics, "errors": errors})
                assert metrics["scrollWidth"] <= width + 1, f"Proposal {slot} overflows at {width}"
                assert not errors, f"Proposal {slot} has runtime errors"
                if phone:
                    assert not metrics["taps"], f"Small controls at {width}: {metrics['taps'][:5]}"
                    assert not metrics["red"], f"Tour controls off the red rule at {width}: {metrics['red'][:5]}"
                    assert not metrics["small"], f"Small text at {width}: {metrics['small'][:5]}"
                    assert not metrics["hidden"], f"Hidden sections at {width}"
                if slot == 1:
                    await capture_steps(page, f"slot1-{width}")
                    if width == 390:
                        await interactions(page, "slot1-390")
                print(f"PASS proposal {slot}: {width}×{height}, {metrics['steps']} sections")
                await page.close()
            await context.close()

        client = os.environ.get("PRESENT_CLIENT_URL")
        if client:
            parsed = urlsplit(client)
            assert parsed.path.startswith("/b/"), "Use an active client briefing link"
            for width, height in SIZES[:3]:
                context = await browser.new_context(viewport={"width": width, "height": height}, is_mobile=True, has_touch=True)
                page = await context.new_page()
                await page.goto("http://localhost:8080" + parsed.path, wait_until="domcontentloaded")
                await settle(page)
                metrics = await page.evaluate(MEASURE)
                assert metrics["scrollWidth"] <= width + 1 and not metrics["taps"] and not metrics["small"] and not metrics["hidden"]
                await capture_steps(page, f"client-{width}")
                if width == 390:
                    await interactions(page, "client-390")
                print(f"PASS signed-out client: {width}×{height}")
                await context.close()
        else:
            print("NOT CHECKED: signed-out active client link (PRESENT_CLIENT_URL not supplied)")

        context = await signed_in_context(browser, viewport={"width":390,"height":844}, reduced_motion="reduce")
        page = await context.new_page()
        await page.goto("http://localhost:8080/present/1", wait_until="domcontentloaded")
        await settle(page)
        assert await page.locator(".prs-rise").first.evaluate("e=>getComputedStyle(e).animationName==='none'")
        await page.screenshot(path=str(OUT / "reduced-motion.png"))
        await context.close()
        await browser.close()
    (OUT / "report.json").write_text(json.dumps(reports, indent=2))

asyncio.run(main())