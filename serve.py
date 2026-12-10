"""Local-only coursework preview; no remote services or write endpoints."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os

os.chdir(Path(__file__).resolve().parent)
class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      '.mjs': 'text/javascript', '.js': 'text/javascript'}

print('Session 8 local preview: http://127.0.0.1:8088/', flush=True)
ThreadingHTTPServer(('127.0.0.1', 8088), Handler).serve_forever()
