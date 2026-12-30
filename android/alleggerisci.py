#!/usr/bin/env python3
"""Illustrazioni più leggere dentro l'app: alleggerisci.py <file del gioco>. Ogni carte/*.webp diventa .avif.
Qualità 65: alla vista è uguale (SSIMULACRA2 circa 80) e pesa un terzo in meno. Il sito tiene i webp. Serve Pillow 11.3 o più recente.
Tutte insieme richiedono circa 15 minuti: DISPENSA=<cartella> conserva quelle già fatte."""
import hashlib, os, pathlib, shutil, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

RICETTA = dict(quality=65, speed=4)
DISPENSA = os.environ.get('DISPENSA') and pathlib.Path(os.environ['DISPENSA'])


def fai(f):
    prima = f.stat().st_size; a = f.with_suffix('.avif')
    pronta = DISPENSA and DISPENSA / (hashlib.sha256(repr(RICETTA).encode() + f.read_bytes()).hexdigest()[:24] + '.avif')
    if pronta and pronta.is_file(): shutil.copyfile(pronta, a)
    else:
        im = Image.open(f); im.convert('RGBA' if im.has_transparency_data else 'RGB').save(a, max_threads=1, **RICETTA)
        if pronta: t = pronta.with_suffix(f'.{os.getpid()}'); shutil.copyfile(a, t); t.replace(pronta)
    dopo = a.stat().st_size
    if dopo >= prima: a.unlink(); return prima, prima
    f.unlink(); return prima, dopo


if __name__ == '__main__':
    if DISPENSA: DISPENSA.mkdir(parents=True, exist_ok=True)
    l = sorted((pathlib.Path(sys.argv[1]) / 'carte').glob('*.webp'))
    with ProcessPoolExecutor(os.cpu_count()) as p: r = list(p.map(fai, l, chunksize=4))
    print(f'Illustrazioni: {len(l)}, da {sum(a for a, _ in r) / 1e6:.1f} a {sum(b for _, b in r) / 1e6:.1f} MB')
