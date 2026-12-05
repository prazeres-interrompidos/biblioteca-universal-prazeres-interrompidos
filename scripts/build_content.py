#!/usr/bin/env python3
"""Prepare the first book's exact text, web artwork and optimized downloads.

Run with the editorial source workspace (or a restored copy of its materials):
  python3 scripts/build_content.py --source-workspace /path/to/editorial-workspace

All generator side effects are isolated under .content-work. Published website
assets are written to classicos; release downloads are written to release-assets.
The original editorial workspace is never modified.
"""

from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import types
import zipfile

import fitz
from lxml import etree, html
from PIL import Image
from reportlab.lib import colors
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas


PROJECT = Path(__file__).resolve().parents[1]
SLUG = "um-poeta-lirico"
FILENAME = "Um_poeta_lirico_colecao_contos"
ART_FILENAME = "exec-a1042a06-f708-4c33-b06d-da55166b7dc0.png"


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def raster_jpeg(page, target: Path, dpi=220, quality=92):
    pix = page.get_pixmap(matrix=fitz.Matrix(dpi / 72, dpi / 72), alpha=False)
    im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    im.save(target, "JPEG", quality=quality, optimize=True, progressive=True)
    return im


def optimized_epub(source: Path, target: Path, work: Path):
    with zipfile.ZipFile(source) as src, zipfile.ZipFile(target, "w") as dst:
        for info in src.infolist():
            if info.filename in ("EPUB/images/cover.png", "EPUB/images/back.png"):
                stem = Path(info.filename).stem
                im = Image.open(work / "tmp/epub" / f"{stem}.png").convert("RGB")
                jpg = work / f"{stem}.jpg"
                im.save(jpg, "JPEG", quality=92, optimize=True, progressive=True)
                dst.write(jpg, f"EPUB/images/{stem}.jpg", compress_type=zipfile.ZIP_STORED)
            elif info.filename.endswith((".xhtml", ".opf")):
                content = src.read(info).decode("utf-8")
                content = content.replace("cover.png", "cover.jpg").replace("back.png", "back.jpg")
                content = content.replace('media-type="image/png"', 'media-type="image/jpeg"')
                dst.writestr(info, content.encode("utf-8"))
            else:
                dst.writestr(info, src.read(info))


def draw_tracking(c, label, x, y, size=15, tracking=1.6, color="#f8eddb"):
    c.saveState()
    t = c.beginText(x, y)
    t.setFont("SocialSans", size)
    t.setCharSpace(tracking)
    t.setFillColor(colors.HexColor(color))
    t.textOut(label)
    c.drawText(t)
    c.restoreState()


def social_preview(cover: Path, target: Path, work: Path, library=False):
    """Compose exact typography and an existing book cover, without new imagery."""
    pdf = work / ("og-library.pdf" if library else "og-book.pdf")
    c = canvas.Canvas(str(pdf), pagesize=(1200, 630), pageCompression=1)
    wine = colors.HexColor("#532b35")
    cream = colors.HexColor("#f8eddb")
    c.setFillColor(wine)
    c.rect(0, 0, 1200, 630, fill=1, stroke=0)
    c.setFillColor(colors.HexColor("#43212a"))
    c.rect(71, 54, 347, 494, fill=1, stroke=0)
    c.drawImage(str(cover), 57, 70, width=347, height=492, preserveAspectRatio=True, anchor="c")
    x = 469
    draw_tracking(c, "PRAZERES INTERROMPIDOS", x, 552, 15, 1.5)
    if library:
        c.setFillColor(cream)
        c.setFont("SocialSerif", 60)
        c.drawString(x, 432, "Biblioteca")
        c.drawString(x, 359, "Universal")
        c.setFont("SocialSerif", 23)
        c.drawString(x, 278, "Clássicos para ler e partilhar.")
        draw_tracking(c, "OS NOSSOS LIVROS", x, 220, 14, 1.2)
    else:
        draw_tracking(c, "BIBLIOTECA UNIVERSAL · CONTOS", x, 499, 14, 1.05)
        c.setFillColor(cream)
        c.setFont("SocialSerif", 58)
        c.drawString(x, 392, "Um poeta")
        c.setFont("SocialSerifI", 70)
        c.drawString(x, 312, "lírico")
        c.setFont("SocialSerif", 29)
        c.drawString(x, 238, "Eça de Queiroz")
    c.setStrokeColor(colors.HexColor("#c8a47f"))
    c.setLineWidth(2)
    c.line(x, 161, x + 80, 161)
    draw_tracking(c, "LEITURA ONLINE · PDF · EPUB", x, 116, 15, 1.1)
    c.showPage()
    c.save()
    with fitz.open(pdf) as doc:
        raster_jpeg(doc[0], target, dpi=72, quality=93)
    assert Image.open(target).size == (1200, 630)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-workspace", required=True, type=Path)
    args = parser.parse_args()
    source = args.source_workspace.resolve()
    work = PROJECT / ".content-work"
    book_dir = PROJECT / "classicos/books" / SLUG
    assets = PROJECT / "classicos/assets"
    release_dir = PROJECT / "release-assets"
    for path in (work / "tmp/source", work / "generated_images", book_dir, assets, release_dir):
        path.mkdir(parents=True, exist_ok=True)

    # Restore a self-contained, private generator workspace. Never import the
    # original module directly: its top-level extraction writes its own JSON.
    originals = [source / "build_book.py", source / "generated_images" / ART_FILENAME]
    originals += [source / "tmp/source" / n for n in ("source-0.html", "source-1.txt", "conto.json")]
    old_hashes = {str(p): sha256(p) for p in originals}
    for name in ("source-0.html", "source-1.txt", "conto.json"):
        shutil.copyfile(source / "tmp/source" / name, work / "tmp/source" / name)
    shutil.copyfile(source / "generated_images" / ART_FILENAME, work / "generated_images" / ART_FILENAME)
    code = (source / "build_book.py").read_text("utf-8")
    code = code.replace("ROOT = Path(__file__).resolve().parent", "ROOT = Path(" + repr(str(work)) + ")", 1)
    module = types.ModuleType("isolated_editorial_generator")
    module.__file__ = str(work / "build_book.py")
    exec(compile(code, module.__file__, "exec"), module.__dict__)

    art_jpeg = work / "illustration-master-print.jpg"
    Image.open(module.ART).convert("RGB").save(art_jpeg, "JPEG", quality=92, optimize=True, progressive=True)
    module.ART = art_jpeg
    module.PDF = release_dir / f"{FILENAME}.pdf"
    module.EPUB = work / "unoptimized.epub"
    pages = module.combine_pdf(module.make_frontmatter(), module.make_story())
    module.make_epub()
    epub_final = release_dir / f"{FILENAME}.epub"
    optimized_epub(module.EPUB, epub_final, work)
    module.EPUB = epub_final
    module.OUT = work
    module.validate(pages)

    source_pdf = source / "output/pdf" / f"{FILENAME}.pdf"
    with fitz.open(source_pdf) as original, fitz.open(module.PDF) as optimized:
        assert len(original) == len(optimized) == 19
        for i in range(len(original)):
            assert original[i].get_text() == optimized[i].get_text(), ("PDF text changed", i)
        assert not optimized[-1].get_text().strip(), "Back cover must have no overlaid text"
        cover_im = raster_jpeg(original[0], book_dir / "cover.jpg")
        raster_jpeg(original[-1], book_dir / "back.jpg")
        thumb = cover_im.copy()
        thumb.thumbnail((400, 570), Image.Resampling.LANCZOS)
        thumb.save(book_dir / "thumb.jpg", "JPEG", quality=89, optimize=True, progressive=True)
        optimized[2].get_pixmap(matrix=fitz.Matrix(1.3, 1.3)).save(work / "review-technical.png")
        optimized[-1].get_pixmap(matrix=fitz.Matrix(1.3, 1.3)).save(work / "review-back.png")

    font_root = Path("/usr/share/fonts/truetype/noto")
    for face, filename in (("SocialSerif", "NotoSerif-Regular.ttf"), ("SocialSerifI", "NotoSerif-Italic.ttf"), ("SocialSans", "NotoSans-Regular.ttf")):
        pdfmetrics.registerFont(TTFont(face, str(font_root / filename)))
    social_preview(book_dir / "cover.jpg", assets / "og-um-poeta-lirico.jpg", work)
    social_preview(book_dir / "cover.jpg", assets / "og-library.jpg", work, library=True)

    download_manifest = {}
    for ext in ("pdf", "epub"):
        p = release_dir / f"{FILENAME}.{ext}"
        download_manifest[ext] = {"filename": p.name, "bytes": p.stat().st_size, "sha256": sha256(p)}

    data = {
        "schemaVersion": 1,
        "id": SLUG,
        "title": "Um poeta lírico",
        "author": "Eça de Queiroz",
        "collection": "Contos",
        "library": "Biblioteca Universal",
        "language": "pt-PT",
        "publisher": "Prazeres Interrompidos",
        "editionYear": 2026,
        "publishedDate": "2026-12-04",
        "description": "Texto integral de um conto de Eça de Queiroz, com a grafia da transcrição de origem preservada. Coleção Contos da Biblioteca Universal de Prazeres Interrompidos.",
        "source": {
            "name": "Project Gutenberg",
            "id": "31347",
            "url": module.SOURCE_URL,
            "edition": "Contos, 3.ª edição. Porto: Livraria Chardron, de Lelo & Irmão, 1913.",
            "transcriptionCredits": "Pedro Saborano e Online Distributed Proofreading Team",
            "lawUrl": module.LAW_URL,
        },
        "images": {"cover": "cover.jpg", "back": "back.jpg", "thumbnail": "thumb.jpg"},
        "titlePage": {"title": "Um poeta lírico", "author": "Eça de Queiroz", "collection": "Contos", "library": "Biblioteca Universal", "genre": "Conto", "publisher": "Prazeres Interrompidos", "dateLabel": "Dezembro de 2026"},
        "technical": module.TECH,
        "paragraphs": [b["html"] for b in module.BLOCKS],
        "paragraphCount": len(module.BLOCKS),
        "wordCount": sum(len(b["text"].split()) for b in module.BLOCKS),
        "pdfPages": pages,
        "downloads": download_manifest,
        "provenance": {
            "textHtmlSha256": sha256(source / "tmp/source/source-0.html"),
            "textTxtSha256": sha256(source / "tmp/source/source-1.txt"),
            "illustrationMasterFile": ART_FILENAME,
            "illustrationMasterSha256": sha256(source / "generated_images" / ART_FILENAME),
            "illustrationCredit": "Ilustração criada com inteligência artificial para esta edição.",
            "textPolicy": "Texto integral; preservam-se grafia, pontuação, parágrafos e itálicos da transcrição utilizada.",
            "backCoverText": None,
        },
    }
    destination = book_dir / "data.json"
    destination.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", "utf-8")

    # Verify the exact text that the browser will receive, not just word totals.
    loaded = json.loads(destination.read_text("utf-8"))
    assert loaded["paragraphs"] == [b["html"] for b in module.BLOCKS]
    assert len(loaded["paragraphs"]) == 61
    assert sum(len(html.fromstring(p).xpath(".//em")) for p in loaded["paragraphs"]) == 51
    assert all(sha256(Path(p)) == digest for p, digest in old_hashes.items()), "Original editorial files changed"

    checker = source / "tmp/epubcheck/epubcheck-5.3.0/epubcheck.jar"
    if not checker.exists():
        raise RuntimeError("EPUBCheck is required for this publication build; restore epubcheck-5.3.0 first")
    result = subprocess.run(["java", "-jar", str(checker), str(epub_final)], text=True, capture_output=True)
    (work / "epubcheck.txt").write_text(result.stdout + result.stderr, "utf-8")
    if result.returncode:
        raise RuntimeError(result.stdout + result.stderr)

    outputs = [destination, book_dir / "cover.jpg", book_dir / "back.jpg", book_dir / "thumb.jpg", assets / "og-um-poeta-lirico.jpg", assets / "og-library.jpg", module.PDF, epub_final]
    manifest = {
        "schemaVersion": 1,
        "book": SLUG,
        "checks": {"originalFilesUnchanged": True, "paragraphs": 61, "italicSegments": 51, "pdfTextMatchesOriginalEdition": True, "backCoverHasNoText": True, "epubcheck": "passed", "pdfPages": pages},
        "files": [{"path": str(p.relative_to(PROJECT)), "bytes": p.stat().st_size, "sha256": sha256(p)} for p in outputs],
        "illustrationMaster": data["provenance"],
    }
    (PROJECT / "scripts/content-manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", "utf-8")
    print(json.dumps(manifest, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
