"""Serve the game on http://localhost:8000 so the browser never runs an old copy of a file.

`python3 -m http.server` sends no cache rule, so Chrome may keep an old story.js next to a new story script. The old
code does not know the script's new steps, and the scene freezes.

Called from: the terminal, in the repo root → python3 serve.py
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class AlwaysFresh(SimpleHTTPRequestHandler):
    """A file server whose every answer says: ask me again before you reuse this."""

    def end_headers(self) -> None:
        """Add the cache rule to the headers. An unchanged file still gets a short "not modified" answer."""
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


if __name__ == "__main__":
    print("http://localhost:8000")
    ThreadingHTTPServer(("", 8000), AlwaysFresh).serve_forever()
