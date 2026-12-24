"""The City Inside. Serves the built page and a live, read-only view of running programs on this computer."""
import json
import os
import sys
import threading
import time
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from reader import windows
from reader.city import City

ROOT = Path(__file__).resolve().parent
STATE = ROOT / ".runtime" / "city.json"
PORT = 5317
CONSOLES = {"cmd.exe", "conhost.exe", "openconsole.exe", "applicationframehost.exe"}  # frames around other programs


class Reader:
    def __init__(self):
        self.lock, self.cached, self.at, self.saved = threading.Lock(), None, 0.0, time.time()
        try:
            state = json.loads(STATE.read_text("utf-8"))
        except FileNotFoundError:
            state = None
        self.city = City(state)
        self._read()  # the first reading only sets the starting point for CPU use
        self.at = 0.0

    def _read(self):
        shown, front, rows = windows.windowed(), windows.in_front(), windows.processes()
        for r in rows:
            file = windows.path(r["pid"], r["created"])
            low = file.lower()
            store_shell = low.startswith(windows.WINDIR + "systemapps\\")
            r["system"] = (not low or low.startswith(windows.WINDIR)) and r["name"].lower() != "explorer.exe" or r["name"].lower() in CONSOLES
            r["windowed"] = (r["pid"] in shown and bool(low) and not store_shell and r["name"].lower() not in CONSOLES) or r["name"].lower() == "explorer.exe"
            r["active"] = r["pid"] in front and r["name"].lower() not in CONSOLES
            r["title"] = windows.description(file) if file and (r["windowed"] or not r["system"]) else ""
        programs = self.city.update(rows, time.time(), windows.CORES)
        self.cached = dict(programs=programs, memory=windows.memory_load(), cpu=round(sum(r["load"] for r in rows)))

    def get(self):
        with self.lock:
            if time.monotonic() - self.at > 1.5:
                self._read()
                self.at = time.monotonic()
                if self.city.changed or time.time() - self.saved > 60:
                    self.save()
            return self.cached

    def keep_time(self):
        while True:  # hours keep counting while the page is hidden or closed
            time.sleep(5)
            try:
                self.get()
            except OSError as error:
                print(f"Reading failed: {error}", file=sys.stderr, flush=True)

    def save(self):
        STATE.parent.mkdir(exist_ok=True)
        part = STATE.with_suffix(".part")
        part.write_text(json.dumps({"apps": self.city.apps}, ensure_ascii=False, indent=1), "utf-8")
        os.replace(part, STATE)
        self.city.changed, self.saved = False, time.time()


class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".css": "text/css"}

    def __init__(self, *args):
        super().__init__(*args, directory=str(ROOT / "dist"))

    def do_GET(self):
        # Refuse other host names, so a web page cannot reach this list through DNS tricks.
        if self.headers.get("Host", "").rsplit(":", 1)[0] not in ("127.0.0.1", "localhost"):
            return self.send_error(403)
        if self.path != "/api/city":
            return super().do_GET()
        body = json.dumps(self.server.reader.get()).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


class Server(ThreadingHTTPServer):
    allow_reuse_address = False  # on Windows, reuse would let two cities share the port
    daemon_threads = True


if __name__ == "__main__":
    if not (ROOT / "dist" / "index.html").exists():
        sys.exit("Run npm ci and npm run build first.")
    url = f"http://127.0.0.1:{PORT}"
    show = webbrowser.open if "--open" in sys.argv else lambda _: None
    try:
        server = Server(("127.0.0.1", PORT), Handler)
    except OSError:
        show(url)
        sys.exit(f"Port {PORT} is in use. The city is probably already running: {url}")
    server.reader = Reader()
    threading.Thread(target=server.reader.keep_time, daemon=True).start()
    print(f"The City Inside: {url}", flush=True)
    show(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.reader.save()
