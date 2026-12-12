import http.server, threading, shutil, time, functools, sys
from playwright.sync_api import sync_playwright
SRC="/home/claude/school/game"; DST="/home/claude/testsrv/site"
shutil.rmtree(DST, ignore_errors=True); shutil.copytree(SRC, DST)
shutil.copytree("/home/claude/testsrv/node_modules/three", DST+"/three")
h=open(DST+"/index.html").read().replace("https://cdn.jsdelivr.net/npm/three@0.170.0/","./three/")
open(DST+"/index.html","w").write(h)
http.server.SimpleHTTPRequestHandler.log_message=lambda *a:None
srv=http.server.ThreadingHTTPServer(("127.0.0.1",8766),functools.partial(http.server.SimpleHTTPRequestHandler,directory=DST))
threading.Thread(target=srv.serve_forever,daemon=True).start()
O="/home/claude/testsrv/"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
    pg=b.new_page(viewport={"width":1280,"height":800}); errs=[]
    pg.on("console",lambda m: errs.append(f"{m.type}: {m.text}") if m.type=="error" else None)
    pg.on("pageerror",lambda e: errs.append(f"pageerror: {e}"))
    pg.goto("http://127.0.0.1:8766/index.html?test")
    pg.wait_for_selector("#start:not(.hidden)",timeout=120000); pg.click("#start"); time.sleep(1)
    p0=pg.evaluate("[__game.pos.x,__game.pos.z]")
    pg.mouse.click(900,350); time.sleep(6)
    print("click-move", p0, "->", pg.evaluate("[__game.pos.x,__game.pos.z]"))
    pg.mouse.move(640,400); 
    for _ in range(6): pg.mouse.wheel(0,400); time.sleep(0.3)
    time.sleep(3); print("zoom", pg.evaluate("__game.V.user"), pg.evaluate("__game.V.cur"))
    pg.screenshot(path=O+"z_out.png")
    for _ in range(6): pg.mouse.wheel(0,-400); time.sleep(0.3)
    # drag pan
    pg.mouse.move(640,400); pg.mouse.down(); pg.mouse.move(400,300,steps=8); pg.mouse.up(); time.sleep(1)
    # teleport to the cornered spot and push the demon there
    pg.evaluate("__game.S.route=9; __game.dpos.set(25.2,0,1.2); __game.pos.set(24.0,0,2.4)"); time.sleep(4)
    print("mode", pg.evaluate("__game.S.mode"))
    pg.screenshot(path=O+"t_talk.png")
    for _ in range(30):
        if pg.locator("#choices button.atk").count(): break
        if pg.locator("#choices button").count():
            pg.screenshot(path=O+"t_choice.png"); pg.locator("#choices button").first.click(); time.sleep(0.5); continue
        pg.mouse.click(640,300); time.sleep(0.5)
    pg.screenshot(path=O+"t_choice2.png")
    pg.locator("#choices button.atk").click()
    shots=[(1.0,"c1"),(1.75,"c2"),(2.5,"c3"),(3.2,"c4"),(4.3,"c5")]
    for tt,name in shots:
        while pg.evaluate("__game.C.t")<tt: time.sleep(0.2)
        pg.screenshot(path=O+name+".png")
    while pg.evaluate("__game.S.mode")!="end": time.sleep(0.3)
    time.sleep(5); pg.screenshot(path=O+"t_end.png")
    print("\n".join(errs[:15]) or "no errors"); b.close()
