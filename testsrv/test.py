"""Serve a test copy of the game (local three.js) and drive it with Playwright."""
import http.server, threading, shutil, os, sys, time, functools
from playwright.sync_api import sync_playwright

SRC = "/home/claude/school/game"
DST = "/home/claude/testsrv/site"
shutil.rmtree(DST, ignore_errors=True)
shutil.copytree(SRC, DST)
shutil.copytree("/home/claude/testsrv/node_modules/three", DST + "/three")
html = open(DST + "/index.html").read()
html = html.replace("https://cdn.jsdelivr.net/npm/three@0.170.0/", "./three/")
html = html.replace('<link href="https://fonts.googleapis.com', '<link data-x="https://fonts.googleapis.com')
open(DST + "/index.html", "w").write(html)

H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=DST)
http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8765), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()

W, Hh = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (1280, 800)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome",
                          args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": W, "height": Hh})
    errs = []
    pg.on("console", lambda m: errs.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: errs.append(f"pageerror: {e}"))
    pg.goto("http://127.0.0.1:8765/index.html")
    pg.wait_for_selector("#start:not(.hidden)", timeout=90000)
    time.sleep(1.5)
    pg.screenshot(path="/home/claude/testsrv/s1_intro.png")
    pg.click("#start"); time.sleep(1.0)
    pg.screenshot(path="/home/claude/testsrv/s2_start.png")
    # walk toward the demon (up-right on screen) and dash
    pg.keyboard.down("KeyW"); pg.keyboard.down("KeyD"); time.sleep(1.2)
    pg.keyboard.press("Space"); time.sleep(0.15)
    pg.screenshot(path="/home/claude/testsrv/s3_dash.png")
    time.sleep(2.5)
    pg.keyboard.up("KeyW"); pg.keyboard.up("KeyD")
    pg.screenshot(path="/home/claude/testsrv/s4_chase.png")
    print("\n".join(errs[:20]) or "no console errors")
    b.close()
