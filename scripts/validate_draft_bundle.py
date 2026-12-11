"""Validate the approved private bundle in-place. Never extract or publish members."""
import argparse
import hashlib
import json
import re
import stat
from pathlib import Path
from zipfile import ZipFile

REPOSITORY = "prazeres-interrompidos/biblioteca-universal-prazeres-interrompidos"
MAX_BYTES = 250_000_000

def require(value, message):
    if not value:
        raise ValueError(message)

def unique(pairs):
    values = {}
    for key, value in pairs:
        require(key not in values, "duplicate JSON key")
        values[key] = value
    return values

def validate(path, expected):
    require(path.name == "Lote_validado_8_contos.zip", "unexpected filename")
    require(path.stat().st_size <= MAX_BYTES, "oversized bundle")
    with path.open("rb") as stream:
        require(hashlib.file_digest(stream, "sha256").hexdigest() == expected, "unapproved bytes")
    with ZipFile(path) as archive:
        members = archive.infolist()
        names = set(archive.namelist())
        require(len(names) == len(members) <= 352, "duplicate or excessive members")
        require(sum(item.file_size for item in members) <= MAX_BYTES, "oversized payload")
        for item in members:
            require(not item.flag_bits & 1 and stat.S_IFMT(item.external_attr >> 16) in (0, stat.S_IFREG), "invalid member")
        require(archive.getinfo("manifest.json").file_size <= 1_000_000, "oversized manifest")
        manifest = json.loads(archive.read("manifest.json"), object_pairs_hook=unique)
        require(manifest["repository"] == REPOSITORY and manifest["repository_id"] == 1408482157, "wrong repository")
        require(manifest["publication_approved"] is False, "only dry-run accepted")
        allowed = {"entradas-catalogo.json"}
        books = manifest["books"]
        require(0 < len(books) <= 50, "invalid book count")
        slugs = set()
        for book in books:
            slug = book["slug"]
            require(re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug) and slug not in slugs, "invalid slug")
            slugs.add(slug)
            allowed.add(f"leitor/classicos/livros/{slug}/index.html")
            for filename in ("back.jpg", "cover.jpg", "thumb.jpg", "data.json"):
                allowed.add(f"leitor/classicos/books/{slug}/{filename}")
            require(set(book["assets"]) == {"pdf", "epub"}, "missing format")
            for ext, asset in book["assets"].items():
                filename = slug + "." + ext
                require(asset["filename"] == filename, "wrong asset name")
                member = f"release/{slug}/{filename}"
                allowed.add(member)
                require(all(asset[k] == manifest["files"][member][k] for k in ("bytes","sha256")), "asset manifest mismatch")
        require(set(manifest["files"]) == allowed and names == allowed | {"manifest.json"}, "unexpected ZIP member")
        for name, item in manifest["files"].items():
            require(archive.getinfo(name).file_size == item["bytes"], "incorrect size")
            with archive.open(name) as stream:
                require(hashlib.file_digest(stream, "sha256").hexdigest() == item["sha256"], "incorrect digest")
        print(f"Validated {len(books)} books and {len(names)} members in dry-run.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("file", type=Path)
    parser.add_argument("sha256")
    args = parser.parse_args()
    validate(args.file, args.sha256)
