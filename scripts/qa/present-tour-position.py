"""Tour players must never move the page. Run after `lovable auth-session --json --self`.

python3 scripts/qa/present-tour-position.py
For every tour on /present/1: play then pause, Escape, click outside and run to the end; start a
second tour while one is open; "Walk me through it"; "Begin the tour". After each, the page must be
within 2px of where it started, in the same section, with the page height unchanged.
"""
import asyncio, os, sys
from playwright.async_api import async_playwright, expect
from lovable_playwright_defaults import signed_in_context
expect.set_options(timeout=60_000)
STATE = """(key) => { const t = document.querySelector(`[data-tour-player="${key}"]`); const r = t.getBoundingClientRect(); const mid = innerHeight/2;
  const cur = [...document.querySelectorAll('[data-step]')].find(e => { const b = e.getBoundingClientRect(); return b.top <= mid && b.bottom > mid });
  return { y: Math.round(scrollY), top: Math.round(r.top), left: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height), section: cur && cur.id, docH: document.documentElement.scrollHeight, vw: innerWidth, vh: innerHeight } }"""
SETTLE = """() => new Promise(r => { let last = scrollY, n = 0; const t = setInterval(() => { if (scrollY === last) { if (++n >= 5) { clearInterval(t); r(true) } } else { n = 0; last = scrollY } }, 80) })"""
fails = []
def same(label, a, b):
    ok = abs(a["y"]-b["y"]) <= 2 and abs(a["top"]-b["top"]) <= 2 and a["section"] == b["section"] and a["docH"] == b["docH"]
    if not ok: fails.append(f"{label}: before {a} after {b}")
    return ok
async def run(p, w, h, reduced):
    b = await p.chromium.launch(headless=True, args=["--autoplay-policy=no-user-gesture-required"])
    c = await signed_in_context(b, viewport={"width": w, "height": h}, **({"reduced_motion": "reduce"} if reduced else {}))
    page = await c.new_page(); page.on("pageerror", lambda e: fails.append(f"PAGEERROR {e}"))
    await page.goto("http://localhost:8080/present/1", wait_until="domcontentloaded")
    await expect(page.locator("#cover")).to_be_visible()
    for sid in await page.locator("[data-step]").evaluate_all("els=>els.map(e=>e.id)"):
        await page.locator("#"+sid).evaluate("e=>e.scrollIntoView({block:'start',behavior:'instant'})")
    await expect(page.locator('[data-tour-player="present:chamber-03"] video')).to_be_attached()
    keys = await page.locator("[data-tour-player]").filter(has=page.locator("video")).evaluate_all("els=>els.map(e=>e.dataset.tourPlayer)")
    n = 0
    print("tours:", keys)
    for key in keys:
        t = page.locator(f'[data-tour-player="{key}"]')
        await t.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})"); await page.evaluate(SETTLE)
        play = t.locator(".prs-tour-controls").get_by_role("button", name="Play", exact=True)
        pause = t.locator(".prs-tour-controls").get_by_role("button", name="Pause", exact=True)
        before = await page.evaluate(STATE, key)
        for how in ["pause", "escape", "backdrop", "end"]:
            await play.click()
            await expect(t).to_have_attribute("data-expanded", "true"); await expect(pause).to_be_visible()
            d = await page.evaluate(STATE, key)
            centred = abs((d["left"] + d["w"]/2) - d["vw"]/2) <= 3 and d["top"] >= 0 and d["top"] + d["h"] <= d["vh"] + 1 and d["w"] * d["h"] > before["w"] * before["h"] * 0.9
            if not (centred and d["y"] == before["y"] and d["docH"] == before["docH"]): fails.append(f"{key} open/{how}: before {before} during {d}")
            if how == "pause": await pause.click()
            elif how == "escape": await page.keyboard.press("Escape")
            elif how == "backdrop": await page.mouse.click(4, h - 4)
            else: await t.locator("video").evaluate("v => { v.currentTime = Math.max(0, v.duration - 0.4) }")
            await expect(t).to_have_attribute("data-expanded", "false"); await page.evaluate(SETTLE)
            same(f"{key} {how}", before, await page.evaluate(STATE, key)); n += 1
    # a second tour starting while one is open (as the single-audio rule allows)
    a, bb = keys[2], keys[3]
    ta, tb = page.locator(f'[data-tour-player="{a}"]'), page.locator(f'[data-tour-player="{bb}"]')
    await ta.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})"); await page.evaluate(SETTLE)
    before = await page.evaluate(STATE, a)
    await ta.locator(".prs-tour-controls").get_by_role("button", name="Play", exact=True).click()
    await expect(ta).to_have_attribute("data-expanded", "true")
    await tb.locator("video").evaluate("v => v.play()")
    await expect(tb).to_have_attribute("data-expanded", "true"); await expect(ta).to_have_attribute("data-expanded", "false")
    mid = await page.evaluate(STATE, a)
    if mid["y"] != before["y"]: fails.append(f"switch moved page: {before} {mid}")
    await page.keyboard.press("Escape")
    await expect(tb).to_have_attribute("data-expanded", "false"); await page.evaluate(SETTLE)
    same("switch then close", before, await page.evaluate(STATE, a)); n += 1
    # Walk me through it
    walk = page.get_by_role("button", name="Walk me through it").filter(visible=True)
    if await walk.count():
        await walk.first.scroll_into_view_if_needed(); await page.evaluate(SETTLE)
        y0 = await page.evaluate("scrollY")
        await walk.first.click()
        tw = page.locator('[data-tour-player="present:platform-wiring"]')
        await expect(tw).to_have_attribute("data-expanded", "true")
        await page.keyboard.press("Escape"); await expect(tw).to_have_attribute("data-expanded", "false"); await page.evaluate(SETTLE)
        y1 = await page.evaluate("scrollY")
        if abs(y1 - y0) > 2: fails.append(f"walk me through it: {y0} -> {y1}")
        n += 1
    # diagram tours
    for btn in await page.get_by_role("button", name="Begin the tour").filter(visible=True).all():
        await btn.scroll_into_view_if_needed(); await page.evaluate(SETTLE)
        y0 = await page.evaluate("scrollY"); await btn.click(); await page.evaluate(SETTLE)
        y1 = await page.evaluate("scrollY")
        if abs(y1 - y0) > 2: fails.append(f"begin the tour: {y0} -> {y1}")
        stop = page.get_by_role("button", name="Stop", exact=True).filter(visible=True)
        if await stop.count(): await stop.first.click()
        n += 1
    print(f"{w}x{h} reduced={reduced}: {len(keys)} tours, {n} checks, {len(fails)} failures so far")
    await b.close()
async def main():
    async with async_playwright() as p:
        for w, h, r in [(1554, 985, False), (1280, 720, False), (1920, 1080, True)]:
            await run(p, w, h, r)
    for f in fails[:12]: print("FAIL", f)
    sys.exit(1 if fails else 0)
asyncio.run(main())
