"""Run this after changing style.css or any .js file: python3 version.py
It puts a version number on those files in every page, so browsers don't keep using an old copy."""
import glob, hashlib, os, re

os.chdir(os.path.dirname(os.path.abspath(__file__)))


def stamp(match):
    with open(match[2], 'rb') as f:
        return f'{match[1]}{match[2]}?v={hashlib.sha256(f.read()).hexdigest()[:8]}"'


for page in sorted(glob.glob('*.html')):
    with open(page, encoding='utf-8', newline='') as f:
        old = f.read()
    new = re.sub(r'((?:href|src)=")([\w-]+\.(?:css|js))(?:\?v=\w+)?"', stamp, old)
    if new != old:
        with open(page, 'w', encoding='utf-8', newline='') as f:
            f.write(new)
        print('updated', page)
