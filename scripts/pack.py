"""Inline the source page and its local media for offline projection."""
from base64 import b64encode
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'src'
OUTPUT = ROOT / '“优雅”.html'


def embed(match):
    path = SRC / match[2]
    mime = {'.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4'}
    data = b64encode(path.read_bytes()).decode('ascii')
    return f'{match[1]}data:{mime[path.suffix]};base64,{data}"'


def build():
    html = (SRC / 'index.html').read_text(encoding='utf-8')
    html = re.sub(r'(<(?:img|video) [^>]*src=")([^"]+)"', embed, html)
    for tag, replacement in [
        (r'<link rel="stylesheet" href="([^"]+)">', '<style>{}</style>'),
        (r'<script src="([^"]+)"></script>', '<script>{}</script>'),
    ]:
        html = re.sub(tag, lambda m: replacement.format(
            (SRC / m[1]).read_text(encoding='utf-8')), html)
    OUTPUT.write_text(html, encoding='utf-8')


if __name__ == '__main__':
    build()
