"""Check the public checkout without installing packages or building artifacts."""
import os
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / 'docs'
MAX_AGENTS_BYTES = 6144


def links(page, pattern):
    for link in re.findall(pattern, page.read_text(encoding='utf-8')):
        url = urlsplit(link)
        if url.scheme in {'https', 'http', 'mailto', 'data'}:
            continue
        target = (page.parent / unquote(url.path)).resolve() if url.path else page
        if not target.is_relative_to(ROOT) or not target.exists():
            raise ValueError(f'{page.name} links outside the checkout or to a missing file: {link}')
        yield target


def check():
    agents = ROOT / 'AGENTS.md'
    if len(agents.read_bytes()) > MAX_AGENTS_BYTES:
        raise ValueError(f'AGENTS.md exceeds {MAX_AGENTS_BYTES} bytes')
    claude = ROOT / 'CLAUDE.md'
    if not (claude.exists() or claude.is_symlink()):
        raise ValueError('CLAUDE.md must exist')
    if os.name == 'posix' and (not claude.is_symlink() or os.readlink(claude) != 'AGENTS.md'):
        raise ValueError('CLAUDE.md must symlink to AGENTS.md')
    pages = [ROOT / 'README.md', agents, *DOCS.rglob('*.md')]
    pages_by_source = {p: set(links(p, r'\]\(([^)]+)\)')) for p in pages}
    index = DOCS / 'README.md'
    if index not in pages_by_source[agents]:
        raise ValueError('AGENTS.md must point to the document index')
    for doc in DOCS.rglob('*.md'):
        if doc == index:
            continue
        header = '\n'.join(doc.read_text(encoding='utf-8').splitlines()[:10])
        if doc not in pages_by_source[index] or 'Status:' not in header or 'Authority:' not in header:
            raise ValueError(f'Check the index entry and metadata for {doc.name}')
    resources = set(links(ROOT / 'src/index.html', r'(?:src|href)="([^"]+)"'))
    print(f'Checked {len(pages)} documents and {len(resources)} local resources.')


if __name__ == '__main__':
    check()
