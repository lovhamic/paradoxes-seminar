#!/usr/bin/env python3
"""Local presentation server with safe image-replacement persistence into ./images/."""

import base64
import json
import os
import re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
IMAGES_DIR = BASE_DIR / "images"
ALLOWED_IDS = {
    "01-hero",
    "04-zeno",
    "06-potato",
    "07-tea",
    "08-whale",
    "09-barn",
    "10-quantum",
    "11-bootstrap",
}
MIME_TO_EXT = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
}
MAX_BYTES = 15 * 1024 * 1024


class SeminarHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def end_headers(self):
        # Prevent stale caching in local development across HTML, CSS, JS, and images
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _send_json(self, status: int, payload: dict):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if self.path != "/api/save-image":
            self._send_json(404, {"error": "Not found"})
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self._send_json(400, {"error": "Invalid Content-Length"})
            return

        if length <= 0 or length > MAX_BYTES * 2:
            self._send_json(413, {"error": "Payload too large"})
            return

        try:
            raw = self.rfile.read(length)
            data = json.loads(raw.decode("utf-8"))
        except Exception:
            self._send_json(400, {"error": "Invalid JSON body"})
            return

        photo_id = data.get("photoId", "")
        data_url = data.get("dataUrl", "")
        if photo_id not in ALLOWED_IDS:
            self._send_json(400, {"error": "Invalid photoId"})
            return

        match = re.match(r"^data:(image/[a-zA-Z0-9.+-]+);base64,(.+)$", data_url)
        if not match:
            self._send_json(400, {"error": "Invalid image data URL"})
            return

        mime, b64_payload = match.group(1).lower(), match.group(2)
        ext = MIME_TO_EXT.get(mime)
        if not ext:
            self._send_json(400, {"error": f"Unsupported image type: {mime}"})
            return

        try:
            img_bytes = base64.b64decode(b64_payload, validate=True)
        except Exception:
            self._send_json(400, {"error": "Corrupt base64 data"})
            return

        if len(img_bytes) > MAX_BYTES:
            self._send_json(413, {"error": "Image exceeds 15 MB limit"})
            return

        IMAGES_DIR.mkdir(parents=True, exist_ok=True)

        # Remove older variants of this photoId so auto-probe picks the new file cleanly
        for old_ext in ("jpg", "jpeg", "png", "webp"):
            old_path = IMAGES_DIR / f"{photo_id}.{old_ext}"
            if old_path.exists() and old_ext != ext:
                old_path.unlink()

        target = IMAGES_DIR / f"{photo_id}.{ext}"
        target.write_bytes(img_bytes)

        self._send_json(200, {"ok": True, "path": f"./images/{photo_id}.{ext}"})


def main():
    port = int(os.environ.get("PORT", "8000"))
    server = ThreadingHTTPServer(("127.0.0.1", port), SeminarHandler)
    print(f"Serving seminar on http://127.0.0.1:{port}")
    server.serve_forever()


if __name__ == "__main__":
    main()
