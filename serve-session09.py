"""Session 9 localhost-only preview with JavaScript module MIME types."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os

os.chdir(Path(__file__).resolve().parent)
class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      '.mjs': 'text/javascript', '.js': 'text/javascript'}

if __name__ == '__main__':
    print('Session 9 local preview: http://127.0.0.1:8089/', flush=True)
    ThreadingHTTPServer(('127.0.0.1', 8089), Handler).serve_forever()
