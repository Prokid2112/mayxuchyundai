from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse
import os
import urllib.parse

ROOT = Path(__file__).resolve().parent


class ExtensionlessHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        translated = Path(super().translate_path(path))
        if translated.exists():
            return str(translated)

        url_path = urllib.parse.urlsplit(path).path
        if url_path.endswith("/") or Path(url_path).suffix:
            return str(translated)

        html_page = Path(f"{translated}.html")
        if html_page.is_file():
            return str(html_page)
        return str(translated)


def main():
    parser = argparse.ArgumentParser(description="Serve the site with extensionless HTML routes.")
    parser.add_argument("--port", type=int, default=4173)
    args = parser.parse_args()
    os.chdir(ROOT)
    server = ThreadingHTTPServer(("127.0.0.1", args.port), ExtensionlessHandler)
    print(f"Serving {ROOT} at http://localhost:{args.port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
