"""Fight one new demon in a patched copy of the POC game, headless, and save screenshots of every stage.

The fight code only exists in school/game/index.html, which must not change. This copies the page to a temp
folder, patches the copy so it loads one demon folder, and drives it like testsrv/test2.py does.

Called from: shell → uv run --with playwright python .claude/skills/characters-create-demon/assets/try-in-poc.py characters/demons/<slug>
  (it drives the installed Google Chrome, so no browser download is needed)
Args: the demon folder (its name is the slug). --at=X,Y: where it stands, in POC Blender coords (default -4,-5: open plaza, clear of the sign).
      --headed: show the browser. --out DIR: screenshot folder (default <folder>/preview).
Prints each stage, then "N errors"; exits 1 on any page error or failed stage.
"""
import argparse, functools, http.server, json, os, shutil, sys, tempfile, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", ".."))

# Each patch: (exact text in index.html, replacement). Every text must be there exactly once, or the run stops:
# a changed POC page must fail loudly here, not test the wrong thing. The defaults keep the POC numbers.
LOAD = """const D = (await import("./demons/{slug}/demon.js")).default;
const DM = (await new GLTFLoader().parseAsync(await (await fetch(D.model)).text(), "")).scene;
"""
REGISTER = """// try-in-poc: register the new demon (this is a test copy; school/ is never changed)
// blind: a stand-in for the story runtime's shared blind(seconds, done) (implement-story mechanics.md); same call, POC #flash layer
const G = { THREE, scene, temp, GEO, F, S, pos, spawn, hurt, bubble, say, ground, animLegs,
  get hero() { return hero; }, get foes() { return foes; },
  flash: () => { $("flash").classList.remove("go"); void $("flash").offsetWidth; $("flash").classList.add("go"); },
  blind: (s, done) => { const el = $("flash"); el.classList.remove("go"); el.style.transition = "none"; el.style.opacity = 1;
    setTimeout(() => { el.style.transition = "opacity .6s"; el.style.opacity = 0; setTimeout(() => done?.(), 600); }, s * 1000); } };
BUILD[D.id] = () => { const m = DM.clone(); m.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return m; };
for (const [id, a] of Object.entries(D.newArts ?? {})) { CONFIG.bloodArts[id] = { say: a.say }; ARTS[id] = { dur: a.dur, tick: (t, k) => a.tick(t, k, G) }; }
CONFIG.foes.splice(0, CONFIG.foes.length, { ...D, look: D.id, at: {at} });
document.head.insertAdjacentHTML("beforeend", `<style>#who.${D.id}{background:${D.tag ?? "#4b3a5e"}}</style>`);
if (window.__game) window.__game.art = (id) => { F.busy = true; $("moves").classList.add("hidden"); bloodArt(id, F.foe, menu); return ARTS[id].dur; };
"""
PATCHES = [
    ('import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";\n', None),  # + LOAD after it
    ("// k = { foe, dir from the demon to her", None),  # REGISTER before it
    ("    if (d > 3.5) f.armed = true;\n    if (d < 2.2 && f.armed) startFight(f);",
     "    if (d > (f.radius ?? 1) + 2.5) f.armed = true;\n    if (d < (f.radius ?? 1) + 1.2 && f.armed) startFight(f);"),
    ("reach: Math.max(0, pos.distanceTo(foe.pos) - 1.0)", "reach: Math.max(0, pos.distanceTo(foe.pos) - (foe.radius ?? 1))"),
    ("lerp(F.foe ? F.foe.pos : dpos, 0.5); V.override = 7.5;", "lerp(F.foe ? F.foe.pos : dpos, 0.5); V.override = F.foe?.view ?? 7.5;"),
    ("V.override = 6; focus.copy(C.d)", "V.override = (C.foe.view ?? 7.5) * 0.8; focus.copy(C.d)"),
    ("(ground(h.position.x, h.position.z) ?? -0.5) + 0.25;", "(ground(h.position.x, h.position.z) ?? -0.5) + (foe.headR ?? 0.25);"),
    ("  if (!foe.boss) return exitFight();", "  if (!foe.boss) return foe.bye ? say(foe.id, foe.bye, exitFight) : exitFight();"),
    ("    if (f.shake > 0) { f.shake -= rdt;", "    f.animate?.(f, S.t, dt, G);\n    if (f.shake > 0) { f.shake -= rdt;"),
]


def patch(html, slug, at):
    """Apply every patch once. Raises SystemExit naming the first marker that is missing or not unique."""
    for i, (old, new) in enumerate(PATCHES):
        n = html.count(old)
        if n != 1: raise SystemExit(f"patch {i}: found {n}× (need 1): {old[:60]!r}. Did the POC page change?")
        if i == 0: new = old + LOAD.format(slug=slug)
        if i == 1: new = REGISTER.replace("{at}", json.dumps(at)) + old
        html = html.replace(old, new)
    return html


def build_site(demon_dir, at):
    """Copy the POC game and the demon folder into a temp site; check the model's part names. Returns the folder."""
    slug = os.path.basename(demon_dir)
    model = os.path.join(demon_dir, slug + ".json")
    names = {n.get("name") for n in json.load(open(model))["nodes"]}
    missing = {"body", "head"} - names
    if missing: raise SystemExit(f"{model}: missing parts {sorted(missing)}; has {sorted(names)}")
    if not {"legL", "legR"} <= names: print("note: no legL/legR; the demon must move by its own animate()")
    site = tempfile.mkdtemp(prefix="try-demon-")
    shutil.copytree(os.path.join(ROOT, "school", "game"), site, dirs_exist_ok=True)
    shutil.copytree(demon_dir, os.path.join(site, "demons", slug), ignore=shutil.ignore_patterns("preview", "*.py", "*.blend", "*.md"))
    index = os.path.join(site, "index.html")
    html = patch(open(index).read(), slug, at)  # read before open(.., "w") empties the file
    open(index, "w").write(html)
    return site


def serve(site):
    """Serve the site on a free local port in a background thread. Returns the base URL."""
    http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=site))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{srv.server_address[1]}"


def wait(pg, js, timeout=15):
    """Poll a JS expression until it is truthy. Returns False on timeout."""
    end = time.time() + timeout
    while time.time() < end:
        if pg.evaluate(js): return True
        time.sleep(0.1)
    return False


def talk_through(pg, timeout=15):
    """Press Enter until the talk box closes (the POC's key for 'next line')."""
    end = time.time() + timeout
    while time.time() < end and pg.is_visible("#talk"):
        pg.keyboard.press("Enter"); time.sleep(0.25)
    return not pg.is_visible("#talk")


def fight(pg, out):
    """Drive one full fight and save size, hello, one shot per art, death and bye. Returns failed stage names."""
    shot = lambda name: (pg.screenshot(path=os.path.join(out, f"fight-{name}.png")), print("  saved", f"fight-{name}.png"))
    failed = []
    x, z, r, arts, bye = pg.evaluate("(() => { const f = __game.foes()[0]; return [f.pos.x, f.pos.z, f.radius ?? 1, f.arts, f.bye]; })()")
    pg.evaluate(f"__game.pos.set({x}, 0, {z + r + 2.5})"); time.sleep(2); shot("size")  # beside her, before the fight
    pg.evaluate(f"__game.pos.set({x}, 0, {z + r + 1.0})")  # inside the opening distance: the fight starts
    if not wait(pg, "__game.S.mode === 'fight'"): return ["fight did not start"]
    time.sleep(1.5); shot("hello")
    if not talk_through(pg): failed.append("hello line did not close")
    for art in arts:
        dur = pg.evaluate(f"__game.art({json.dumps(art)})")
        time.sleep(dur * 0.55); shot(f"art-{art}")
        if not wait(pg, "!__game.F.busy"): failed.append(f"art {art} did not end")
        pg.evaluate("__game.F.mist = false")  # a blinding art would make the finishing blow miss
    pg.click("#tLast"); pg.locator(".move.water").first.click()
    if wait(pg, "__game.C.on && __game.C.t > __game.C.B + 2.4", 20): shot("death")  # head in the air, body turning to ash
    else: failed.append("finishing blow did not land")
    if bye:
        if wait(pg, "!document.getElementById('talk').classList.contains('hidden')", 15): time.sleep(2); shot("bye"); talk_through(pg)
        else: failed.append("bye line did not show")
    if not wait(pg, "__game.S.mode === 'chase'", 15): failed.append("fight did not end")
    return failed


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("folder"); ap.add_argument("--at", default="-4,-5"); ap.add_argument("--headed", action="store_true")
    ap.add_argument("--out")
    a = ap.parse_args()
    folder = os.path.abspath(a.folder.rstrip("/"))
    out = a.out or os.path.join(folder, "preview"); os.makedirs(out, exist_ok=True)
    url = serve(build_site(folder, [float(v) for v in a.at.split(",")]))
    errs = []
    with sync_playwright() as p:
        # the installed Chrome uses the GPU: about 60 fps headless here; SwiftShader gives 1-2 fps and every wait times out
        b = p.chromium.launch(channel="chrome", headless=not a.headed)
        pg = b.new_page(viewport={"width": 1280, "height": 800})
        pg.on("console", lambda m: errs.append(f"console: {m.text}") if m.type == "error" and "Failed to load resource" not in m.text else None)
        pg.on("response", lambda r: errs.append(f"{r.status} {r.url}") if r.status >= 400 and not r.url.endswith("favicon.ico") else None)
        pg.on("pageerror", lambda e: errs.append(f"pageerror: {e}"))
        pg.goto(url + "/index.html?test")
        try:
            pg.wait_for_selector("#start:not(.hidden)", timeout=120_000)
        except Exception:
            raise SystemExit("page did not load:\n" + "\n".join(errs or [pg.inner_text("#loadtxt")]))
        pg.click("#start"); time.sleep(1)
        failed = fight(pg, out)
        b.close()
    print("\n".join(f"FAIL {f}" for f in failed) or "all stages ran")
    print(f"{len(errs)} errors", *errs, sep="\n")
    sys.exit(1 if failed or errs else 0)


if __name__ == "__main__":
    main()
