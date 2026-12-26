"""Refresh the file list in sw.js.

Run this after changing any file of the site and before committing:

    python tools/update_sw.py

Visitors who already have the app get a file again only when its tag in sw.js
changes, so an edit without this step never reaches them.
"""
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TEXT = {'.css', '.html', '.js', '.svg', '.txt', '.webmanifest'}
PICTURES = {'.png', '.webp'}


def tag(path):
    data = path.read_bytes()
    if path.suffix in TEXT:
        # Git on Windows may check text out with other line endings than it publishes.
        data = data.replace(b'\r\n', b'\n')
    return hashlib.sha256(data).hexdigest()[:12]


names = sorted(p.name for p in ROOT.iterdir() if p.suffix in TEXT | PICTURES and p.name != 'sw.js')

# reader.js shows the picture "game1" of a story from the file game1.webp.
drawn = set(re.findall(r'"art":\["([^"]+)"', (ROOT / 'book.js').read_text(encoding='utf-8')))
missing = sorted(d + '.webp' for d in drawn if d + '.webp' not in names)
if missing:
    sys.exit('Missing artwork: ' + ', '.join(missing))

script = ROOT / 'sw.js'
old = script.read_bytes().decode('utf-8').replace('\r\n', '\n')
rows = ',\n'.join(f' ["{n}","{tag(ROOT / n)}"]' for n in names)
new, count = re.subn(r'(?<=const files=new Map\(\[\n).*?(?=\]\))', lambda _: rows + '\n', old, count=1, flags=re.S)
if count != 1:
    sys.exit('The file list was not found in sw.js')
if new == old:
    print('sw.js is current')
else:
    script.write_bytes(new.encode('utf-8'))
    print(f'sw.js updated, {len(names)} files listed')
