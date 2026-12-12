#!/usr/bin/env python3
"""Build the ZIP that is uploaded to the Chrome Web Store.

Writes dist/scholar-clean-<version>.zip with only the files the extension needs
(manifest, _locales, icons, src and the license). The demo, the docs, the tools
and the store listing stay out of the package."""
import json
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INCLUDE = ["manifest.json", "LICENSE", "_locales", "icons", "src"]
SKIP_NAMES = {".DS_Store"}


def files():
    for entry in INCLUDE:
        path = ROOT / entry
        if path.is_file():
            yield path
        else:
            for child in sorted(path.rglob("*")):
                if child.is_file() and child.name not in SKIP_NAMES:
                    yield child


if __name__ == "__main__":
    version = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))["version"]
    out = ROOT / "dist" / f"scholar-clean-{version}.zip"
    out.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for path in files():
            z.write(path, path.relative_to(ROOT).as_posix())
    with zipfile.ZipFile(out) as z:
        names = z.namelist()
    print(f"wrote {out} ({out.stat().st_size // 1024} KB, {len(names)} files)")
