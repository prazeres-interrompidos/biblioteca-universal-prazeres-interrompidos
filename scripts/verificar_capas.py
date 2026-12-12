"""Validação pré-publicação: python verificar_capas.py PASTA_BOOKS ID [ID ...]."""
import argparse
from pathlib import Path
from PIL import Image, ImageStat

def inspect(path):
    with Image.open(path) as source:
        source.load()
        image = source.convert("RGB")
    w, h = image.size
    issues = []
    if abs(w - h * 420 / 594) > 1:
        issues.append(f"proporção de exportação {w}×{h}; rever a moldura 420:594")
    # Uma margem clara uniforme pode ser papel intencional. Sinalizar para cotejo.
    dx, dy = max(1, w // 70), max(1, h // 70)
    for label, box in (("topo", (0,0,w,dy)), ("base", (0,h-dy,w,h)),
                       ("esquerda", (0,0,dx,h)), ("direita", (w-dx,0,w,h))):
        stat = ImageStat.Stat(image.crop(box))
        if min(stat.mean) > 246 and max(stat.stddev) < 5:
            issues.append(f"{label}: margem clara uniforme a verificar na prova")
    return issues

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("books", type=Path)
    parser.add_argument("ids", nargs="+")
    args = parser.parse_args()
    failures = []
    for slug in args.ids:
        for name in ("cover.jpg", "thumb.jpg"):
            path = args.books / slug / name
            try:
                failures.extend(f"{path}: {issue}" for issue in inspect(path))
            except OSError as error:
                failures.append(f"{path}: {error}")
    print("\n".join(failures) if failures else "Dimensões e bordos verificados.")
    raise SystemExit(bool(failures))
