"""Play one story world headless, with real taps, until every beat of its script is done.

Like testsrv/test2.py (the POC test), but for the worlds: it serves the repo root, sends the three.js CDN to
testsrv/node_modules/three when that is installed, and drives the page through window.__story (?test).

Setup once: pip install playwright && playwright install chromium; optional offline three: cd testsrv && npm i
Usage (from anywhere): python3 .claude/skills/implement-story/assets/test-story.py <chapter> <world> [done beats]
  ex: python3 .claude/skills/implement-story/assets/test-story.py 01-school scihigh-canteen
  ex: python3 .claude/skills/implement-story/assets/test-story.py 01-school scihigh "scihigh/gate,scihigh-canteen/end"
Prints PASS or FAIL, the forms she has, the circles shown, page errors, and saves screenshots to testsrv/out/<world>/.
"""
import functools, http.server, json, pathlib, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[4]  # assets → implement-story → skills → .claude → repo root
THREE = ROOT / "testsrv/node_modules/three"
CDN = "https://cdn.jsdelivr.net/npm/three@0.170.0/"
STATE = """() => ({ state: __story.state, progress: [...__story.progress], forms: [...__story.forms],
  foes: __story.foes.filter((f) => f.alive && f.fight !== false).map((f) => [f.id, f.pos.x, f.pos.z]),
  circles: __world.doors.filter((d) => d.ring.visible && d.enter).map((d) => d.name) })"""


def serve():
    """Serve the repo root on a free local port. Returns: the base URL. ex: "http://127.0.0.1:53121" """
    http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{srv.server_address[1]}"


def act(pg, s):
    """Do the one thing a player would do now: pick a choice, pick a move, tap a line or photo, or walk to a foe."""
    if pg.locator("#choices button:visible").count():
        return pg.locator("#choices button:visible").first.click()
    if pg.locator("#moves button:visible:not([disabled])").count():
        return pg.locator("#moves button:visible:not([disabled])").first.click()
    if s["state"] in ("talk", "photo"):
        return pg.mouse.click(640, 300)  # a tap on the canvas moves the line on
    if s["state"] == "walk" and s["foes"]:
        pg.evaluate("([x, z]) => __world.mover.goTo(__world.findPath(__world.grid, __world.mover.pos, { x, z }))", s["foes"][0][1:])


def main(chapter, world, done=""):
    script = json.loads((ROOT / f"story/chapters/{chapter}/{world}.json").read_text())
    beats = [f"{world}/{b['id']}" for b in script["beats"]]
    out = ROOT / "testsrv/out" / world
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob("*.png"):
        old.unlink()
    url = f"{serve()}/worlds/{world}/?test&fresh" + (f"&done={done}" if done else "")
    errors, last = [], None
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")  # the installed Chrome runs at 60 fps; SwiftShader ran at 1-2 fps and the waits timed out
        pg = browser.new_page(viewport={"width": 1280, "height": 800})
        pg.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body="", content_type="text/css"))  # offline fonts are not page errors
        if THREE.exists():
            pg.route(CDN + "**", lambda r: r.fulfill(path=str(THREE / r.request.url[len(CDN):])))
        pg.on("console", lambda m: m.type == "error" and errors.append(m.text))
        pg.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        pg.goto(url)
        pg.wait_for_function("window.__story && __story.ready", timeout=120000)
        deadline = time.time() + 240
        while time.time() < deadline:
            s = pg.evaluate(STATE)
            if all(b in s["progress"] for b in beats):
                break
            if s["state"] != last:
                pg.screenshot(path=str(out / f"{len(list(out.iterdir())):02d}-{s['state']}.png"))
                last = s["state"]
            act(pg, s)
            time.sleep(0.4)
        time.sleep(1)
        s = pg.evaluate(STATE)
        pg.screenshot(path=str(out / "zz-end.png"))
        browser.close()
    missing = [b for b in beats if b not in s["progress"]]
    print("PASS all beats done" if not missing else f"FAIL beats not done: {', '.join(missing)} (stuck in '{s['state']}')")
    print("forms:", ", ".join(s["forms"]))
    print("circles shown:", ", ".join(s["circles"]) or "none")
    print("screenshots:", out)
    print("\n".join(errors[:15]) or "no page errors")
    return 0 if not missing and not errors else 1


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    sys.exit(main(*sys.argv[1:4]))
