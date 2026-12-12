"""Embed glTF .bin buffers into the JSON and save as <name>.json (run inside school/game)."""
import json, base64, os, sys
for f in sys.argv[1:] or ("world", "hero", "me", "demon"):
    if not os.path.exists(f + ".gltf"):
        continue
    g = json.load(open(f + ".gltf"))
    for b in g["buffers"]:
        data = open(b["uri"], "rb").read(); os.remove(b["uri"])
        b["uri"] = "data:application/octet-stream;base64," + base64.b64encode(data).decode()
    json.dump(g, open(f + ".json", "w"), separators=(",", ":")); os.remove(f + ".gltf")
    print("embedded", f)
