#!/usr/bin/env python3
"""Extract Hugging Face source URLs, authors, and licenses for all datasets."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATASETS_JSON = ROOT / "simple-website" / "data" / "datasets.json"
GITMODULES = ROOT / ".gitmodules"
OUT_FILE = Path(__file__).resolve().parent / "sources.json"


def main():
    with DATASETS_JSON.open(encoding="utf-8") as f:
        ds = json.load(f)["datasets"]

    gm_urls = {}
    if GITMODULES.is_file():
        gm = GITMODULES.read_text(encoding="utf-8", errors="replace")
        for m in re.finditer(
            r'\[submodule "([^"]+)"\]\s+path = ([^\n]+)\s+url = ([^\n]+)', gm
        ):
            gm_urls[m.group(2).strip()] = m.group(3).strip()

    sources = {}
    for d in ds:
        p = d["path"]
        url = gm_urls.get(p)
        lic = None
        author = None
        readme = ROOT / p / "README.md"
        if readme.is_file():
            txt = readme.read_text(encoding="utf-8", errors="replace")
            if not url:
                m = re.search(
                    r"https://huggingface\.co/datasets/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+",
                    txt,
                )
                if m:
                    url = m.group(0)
            fm = re.match(r"\A---\s*\n(.*?)\n---\s*\n", txt, re.S)
            if fm:
                front = fm.group(1)
                ml = re.search(r"^license:\s*(.+)$", front, re.M)
                if ml:
                    lic = ml.group(1).strip().strip("\"'")
                mp = re.search(r"^pretty_name:\s*(.+)$", front, re.M)
                if mp and not author:
                    author = mp.group(1).strip().strip("\"'")
        if url and "huggingface.co/datasets/" in url:
            parts = url.split("huggingface.co/datasets/", 1)[1].split("/")
            if len(parts) >= 2:
                author = parts[0]

        sources[d["id"]] = {
            "url": url,
            "search_url": f"https://huggingface.co/datasets?search={d['name']}",
            "author": author,
            "license": lic,
            "verified": bool(url),
        }

    with OUT_FILE.open("w", encoding="utf-8") as f:
        json.dump(sources, f, indent=2, ensure_ascii=False)
    print(f"Wrote {len(sources)} dataset sources to {OUT_FILE}")


if __name__ == "__main__":
    main()
