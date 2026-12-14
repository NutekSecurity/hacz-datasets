#!/usr/bin/env python3
"""
Rebuild generator for the cybersecurity dataset website.

Scans every top-level dataset folder in the repo, extracts items from
.json/.jsonl/.csv/.parquet data files, reads the matching README for a
description, classifies each dataset into red_team / blue_team / general,
and writes simple-website/data/datasets.json.

Re-run `python3 build.py` whenever new datasets are added to the repo.
Manual category tweaks go in simple-website/classification_overrides.json
(keyed by folder name) and survive rebuilds.

Git submodule handling: before processing datasets, checks if any submodules
are uninitialized (empty folders) and auto-initializes them via
`git submodule update --init`. Pass --no-submodule-init to skip this check.

Git LFS handling: before parsing a dataset folder, any Git LFS pointer
files ("version https://git-lfs..." placeholders) are materialized by
fetching from the dataset's HuggingFace repo. Author detection is fully
automatic: existing git remote first, then the HF API search endpoint
(exact id match preferred, then id suffix match). No author names are
hard-coded. Pass --no-lfs-repair to skip this step.
"""
import argparse
import csv
import json
import os
import re
import subprocess
import sys
import urllib.parse
import urllib.request
from pathlib import Path

SITE = Path(__file__).resolve().parent
ROOT = SITE.parent
DATA_DIR = SITE / "data"
OVERRIDES_FILE = SITE / "classification_overrides.json"

MAX_ITEMS_PER_DATASET = 1500
MAX_BODY_LEN = 400
MAX_FIELD_LEN = 4000
MAX_DESC_LEN = 600
MAX_FILE_BYTES = 60 * 1024 * 1024

DATA_EXTS = {".json", ".jsonl", ".csv", ".parquet", ".pq"}
# lower number = preferred data source (real .json beats stale parquet)
EXT_PRIORITY = {".json": 0, ".jsonl": 1, ".csv": 2, ".parquet": 3, ".pq": 3}

README_NAMES = (
    "README.md", "README.markdown", "README", "readme.md",
    "dataset_card.md", "DATASET_SUMMARY.md", "COMPLETION_REPORT.md",
)

TITLE_KEYS = (
    "title", "name", "question", "instruction", "prompt", "command",
    "threat", "rule_name", "rule", "signature", "technique_name",
    "tactic_name", "summary", "headline", "tool", "vulnerability",
    "cve", "payload", "malware", "family", "sample", "attack",
)

RED_KW = [
    "red team", "redteam", "attack", "exploit", "offensive", "pentest",
    "penetration test", "payload", "shellcode", "reverse shell",
    "privilege escalation", "priv esc", "phishing", "injection", "xss",
    "csrf", "ssrf", "malware", "ransomware", "evasion", "jailbreak",
    "adversarial", "threat actor", "apt", "beacon", "command and control",
    "c2", "lateral movement", "webshell", "web shell", "bug bounty",
    "exploit development", "social engineering", "zero-day", "zero day",
]

BLUE_KW = [
    "blue team", "blueteam", "defen", "detection", "soc", "siem", "sigma",
    "yara", "forensic", "forensics", "incident response", "threat hunt",
    "hunting", "hardening", "log", "edr", "waf", "ids", "ips", "alert",
    "triage", "playbook", "containment", "mitigat", "remediat",
    "threat intelligence", "threat intel", "ioc", "indicator of compromise",
    "audit", "patch", "baseline", "security operations", "incident",
    "malware analysis", "analyst",
]

GENERAL_KW = [
    "compliance", "gdpr", "iso 27001", "iso27001", "nist", "cis ", "ai act",
    "regulat", "framework", "cryptograph", "crypto", "networking",
    "network", "linux", "terminal", "kubernetes", "k8s", "container",
    "cloud", "devsecops", "prompt engineering", "llm", "ai security",
    "machine learning", "sbom", "supply chain", "zero trust", "identity",
    "authentication", "oauth", "api security", "authorization",
    "governance", "policy", "best practices", "fundamentals",
    "introduction", "overview",
]

CATEGORIES = ["red_team", "blue_team", "general"]
CATEGORY_LABELS = {
    "red_team": "Red Team",
    "blue_team": "Blue Team",
    "general": "General Computer Knowledge",
}


def load_overrides():
    if OVERRIDES_FILE.is_file():
        try:
            with OVERRIDES_FILE.open(encoding="utf-8") as f:
                data = json.load(f)
            if isinstance(data, dict):
                return {k: v for k, v in data.items() if v in CATEGORIES}
        except Exception:
            pass
    return {}


def find_readme(folder):
    for name in README_NAMES:
        p = folder / name
        if p.is_file() and p.stat().st_size < 1024 * 1024:
            return p
    return None


def read_description(readme_path):
    if not readme_path:
        return None
    try:
        text = readme_path.read_text(encoding="utf-8", errors="replace")
    except Exception:
        return None
    # strip YAML frontmatter (license:, size_categories:, etc.)
    text = re.sub(r"\A---\s*\n.*?\n---\s*\n", "", text, count=1, flags=re.S)
    body = []
    total = 0
    for line in text.splitlines():
        s = line.strip()
        if not s:
            continue
        if s.startswith("#"):
            continue
        if s.startswith("[!["):  # badge image links
            continue
        s = re.sub(r"[*_`#>\[\]()]", "", s).strip()
        if not s:
            continue
        body.append(s)
        total += len(s)
        if total > MAX_DESC_LEN:
            break
    desc = " ".join(body).strip()
    return desc[:MAX_DESC_LEN] if desc else None


def is_lfs_pointer(path):
    try:
        with path.open("rb") as f:
            head = f.read(120)
        return head.startswith(b"version https://git-lfs")
    except Exception:
        return False


# ---------------------------------------------------------------------------
# Git submodule auto-initialization
# ---------------------------------------------------------------------------

def check_submodules():
    """Check if submodules are initialized. Returns list of uninitialized paths."""
    gitmodules = ROOT / ".gitmodules"
    if not gitmodules.exists():
        return []
    
    # Parse .gitmodules to get submodule paths
    uninitialized = []
    try:
        with gitmodules.open() as f:
            current_path = None
            for line in f:
                line = line.strip()
                if line.startswith("[submodule"):
                    # Extract path from next line
                    pass
                elif line.startswith("path"):
                    current_path = line.split("=", 1)[1].strip().strip('"')
                    folder = ROOT / current_path
                    # Check if folder exists and has content
                    if not folder.exists() or not any(folder.iterdir()):
                        uninitialized.append(current_path)
    except Exception:
        return []
    
    return uninitialized


def init_submodules(paths=None):
    """Initialize git submodules. If paths is None, initialize all."""
    try:
        if paths:
            for path in paths:
                print(f"[submodule] Initializing {path} ...")
                r = subprocess.run(
                    ["git", "submodule", "update", "--init", path],
                    cwd=ROOT, capture_output=True, timeout=300
                )
                if r.returncode != 0:
                    print(f"[submodule] Failed to initialize {path}")
        else:
            print("[submodule] Initializing all submodules ...")
            r = subprocess.run(
                ["git", "submodule", "update", "--init", "--recursive"],
                cwd=ROOT, capture_output=True, timeout=600
            )
            if r.returncode != 0:
                print(f"[submodule] Failed: {r.stderr.decode()}")
                return False
        return True
    except Exception as e:
        print(f"[submodule] Error: {e}")
        return False


# ---------------------------------------------------------------------------
# Git LFS auto-repair
# ---------------------------------------------------------------------------

HF_API_SEARCH = "https://huggingface.co/api/datasets"

_lfs_cache = {}


def git_lfs_available():
    if "lfs" not in _lfs_cache:
        try:
            r = subprocess.run(["git", "lfs", "version"],
                               capture_output=True, timeout=15)
            _lfs_cache["lfs"] = r.returncode == 0
        except Exception:
            _lfs_cache["lfs"] = False
    return _lfs_cache["lfs"]


def folder_has_lfs_pointers(folder):
    """True if any file in the folder is an undownloaded Git LFS pointer."""
    for dirpath, dirnames, filenames in os.walk(folder):
        dirnames[:] = [d for d in dirnames if not d.startswith(".") and d != ".git"]
        for name in filenames:
            if is_lfs_pointer(Path(dirpath) / name):
                return True
    return False


def hf_authors_for(name):
    """Return HuggingFace authors whose dataset id relates to `name`.

    Exact matches (id == "author/name") are returned first; failing that,
    any id that ends with "/name" is accepted. No author is hard-coded.
    """
    url = f"{HF_API_SEARCH}?search={urllib.parse.quote(name)}&limit=20"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "hacz-datasets-website"})
        with urllib.request.urlopen(req, timeout=20) as r:
            data = json.load(r)
    except Exception:
        return []

    exact, suffix, seen = [], [], set()
    for item in data if isinstance(data, list) else []:
        rid = item.get("id") or ""
        if not rid or "/" not in rid:
            continue
        rid_low = rid.lower()
        author = item.get("author") or rid.split("/", 1)[0]
        if not author or author in seen:
            continue
        if rid_low == name.lower():
            exact.append(author)
        elif rid_low.endswith("/" + name.lower()):
            suffix.append(author)
        seen.add(author)
    # exact matches first, then fuzzy suffix matches
    return exact + suffix


def _git(args, folder, timeout=300):
    return subprocess.run(args, cwd=str(folder), capture_output=True,
                          text=True, timeout=timeout)


def repair_lfs_folder(folder):
    """Materialize Git LFS pointers in a dataset folder by fetching from HF.

    Uses the proven sequence: fetch (creates only origin/main), point HEAD
    at main, create main via update-ref, populate index with read-tree,
    then `git lfs fetch` + `git lfs checkout`. Tries candidate repo owners
    until no pointer files remain.
    """
    name = folder.name
    candidates = []

    if not (folder / ".git").exists():
        try:
            _git(["git", "init", "-q"], folder, timeout=30)
            _git(["git", "lfs", "install"], folder, timeout=30)
        except Exception:
            print(f"[lfs] {name}: git init failed")
            return False

    existing = _git(["git", "config", "--get", "remote.origin.url"], folder, timeout=15)
    if existing.returncode == 0 and existing.stdout.strip():
        candidates.append(existing.stdout.strip())
    for author in hf_authors_for(name):
        candidates.append(f"https://huggingface.co/datasets/{author}/{name}")
    if not candidates:
        print(f"[lfs] {name}: could not determine HF repo (no remote, no search hit)")
        return False

    tried = set()
    for url in candidates:
        if url in tried:
            continue
        tried.add(url)
        try:
            get = _git(["git", "remote", "get-url", "origin"], folder, timeout=15)
            if get.returncode == 0:
                _git(["git", "remote", "set-url", "origin", url], folder, timeout=15)
            else:
                _git(["git", "remote", "add", "origin", url], folder, timeout=15)
            r = _git(["git", "fetch", "--depth", "1", "origin"], folder, timeout=900)
            if r.returncode != 0:
                continue
            _git(["git", "symbolic-ref", "HEAD", "refs/heads/main"], folder, timeout=15)
            _git(["git", "update-ref", "refs/heads/main", "refs/remotes/origin/main"],
                 folder, timeout=30)
            _git(["git", "read-tree", "main"], folder, timeout=120)
            _git(["git", "lfs", "fetch", "origin"], folder, timeout=1800)
            _git(["git", "lfs", "checkout"], folder, timeout=300)
            if not folder_has_lfs_pointers(folder):
                return True
        except Exception:
            continue
    return False


def _repair_json_escapes(text):
    """Double up invalid backslash escapes inside strings (e.g. raw RTF/paths)."""
    out = []
    i = 0
    n = len(text)
    in_string = False
    while i < n:
        c = text[i]
        if in_string:
            if c == "\\":
                nxt = text[i + 1] if i + 1 < n else ""
                if nxt in '"\\/bfnrt':
                    out.append(c)
                    out.append(nxt)
                    i += 2
                else:
                    out.append("\\\\")
                    i += 1
            elif c == '"':
                in_string = False
                out.append(c)
                i += 1
            else:
                out.append(c)
                i += 1
        else:
            if c == '"':
                in_string = True
            out.append(c)
            i += 1
    return "".join(out)


def _scan_json_values(text):
    """Leniently extract top-level JSON values from malformed JSON text.

    Handles missing commas between entries and concatenated JSON objects
    (files mislabeled .jsonl that are actually pretty-printed JSON).
    """
    dec = json.JSONDecoder()
    values = []
    idx = 0
    n = len(text)
    # Skip whitespace and a leading array delimiter ([) — files that are
    # concatenated objects keep their leading '{', which raw_decode needs.
    while idx < n and text[idx] in " \t\r\n":
        idx += 1
    while idx < n and text[idx] == "[":
        idx += 1
    while idx < n and text[idx] in " \t\r\n":
        idx += 1
    while idx < n:
        while idx < n and text[idx] in " \t\r\n,":
            idx += 1
        if idx >= n:
            break
        try:
            obj, end = dec.raw_decode(text, idx)
        except json.JSONDecodeError:
            # undecodable chunk — resync at the next newline
            nxt = text.find("\n", idx)
            if nxt < 0:
                break
            idx = nxt + 1
            continue
        values.append(obj)
        idx = end
    return values


def _normalize_json_payload(data):
    """Normalize parsed JSON into a list of records (same for json/jsonl)."""
    if isinstance(data, list):
        return data
    if isinstance(data, dict):
        for key in ("data", "records", "items", "examples", "dataset", "rows"):
            v = data.get(key)
            if isinstance(v, list):
                return v
        return [data]
    return [{"value": data}]


def load_records(path):
    """Return a list of raw records (dict / str / other) from a data file."""
    ext = path.suffix.lower()
    try:
        if is_lfs_pointer(path):
            # Git LFS pointer file — actual content not downloaded.
            return []
        if ext in (".parquet", ".pq"):
            if is_lfs_pointer(path):
                return []
            import pandas as pd  # noqa: F401
            df = pd.read_parquet(path)
            return df.to_dict("records")

        if ext == ".csv":
            with path.open(newline="", encoding="utf-8", errors="replace") as f:
                reader = csv.DictReader(f)
                return [dict(row) for row in reader]

        # .json / .jsonl (and mislabeled files): try whole-file JSON first,
        # then escape-repair + whole-file, then a lenient scan, then per-line.
        text = path.read_text(encoding="utf-8", errors="replace")
        try:
            return _normalize_json_payload(json.loads(text))
        except Exception:
            pass
        repaired = text
        try:
            repaired = _repair_json_escapes(text)
            return _normalize_json_payload(json.loads(repaired))
        except Exception:
            pass
        try:
            values = _scan_json_values(repaired)
            if values:
                return _normalize_json_payload(values[0]) if len(values) == 1 else values
        except Exception:
            pass
        records = []
        for line in text.splitlines():
            line = line.strip()
            if not line:
                continue
            try:
                records.append(json.loads(line))
            except Exception:
                continue
        return records
    except Exception:
        return []


def stringify(value):
    if isinstance(value, str):
        return value
    try:
        return json.dumps(value, ensure_ascii=False, default=str)
    except Exception:
        return str(value)


def _truncate(value, cap):
    """Cap a stringified field; append an ellipsis marker when shortened."""
    if len(value) <= cap:
        return value
    return value[:cap] + " …"


def record_to_item(rec):
    """Convert one raw record into a display item.

    Dict records become {"t": title, "f": [[key, value], ...], "src"} so the
    frontend can render labelled field rows; plain strings stay {"t", "b"}.
    """
    if isinstance(rec, dict):
        title = None
        title_key = None
        for key in TITLE_KEYS:
            v = rec.get(key)
            if isinstance(v, str) and v.strip() and len(v) <= 200:
                title = v.strip()
                title_key = key
                break
        fields = []
        for k, v in rec.items():
            if title_key is not None and k == title_key:
                continue
            sv = stringify(v)
            if not sv:
                continue
            fields.append([k, _truncate(sv, MAX_FIELD_LEN)])
        if not title:
            # fall back to the first field value, else the raw record
            title = fields[0][1][:120] if fields else stringify(rec)[:120]
        return {"t": title[:200], "f": fields}

    text = stringify(rec).strip()
    if not text:
        return None
    return {"t": text[:120], "b": _truncate(text, MAX_FIELD_LEN)}


def collect_data_files(folder):
    files = []
    for dirpath, dirnames, filenames in os.walk(folder):
        dirnames[:] = [d for d in dirnames if not d.startswith(".") and d != ".git"]
        for name in filenames:
            p = Path(dirpath) / name
            ext = p.suffix.lower()
            if ext not in DATA_EXTS:
                continue
            try:
                if p.stat().st_size > MAX_FILE_BYTES:
                    continue
            except Exception:
                continue
            files.append(p)
    files.sort(key=lambda p: (EXT_PRIORITY.get(p.suffix.lower(), 9), str(p)))
    return files


def classify(folder_name, desc, sample_text, overrides):
    if folder_name in overrides:
        return overrides[folder_name]
    text = f"{folder_name} {desc or ''} {sample_text}".lower()
    scores = {"red_team": 0, "blue_team": 0, "general": 0}
    for kw in RED_KW:
        if kw in text:
            scores["red_team"] += 1
    for kw in BLUE_KW:
        if kw in text:
            scores["blue_team"] += 1
    for kw in GENERAL_KW:
        if kw in text:
            scores["general"] += 1
    best = max(scores, key=lambda c: scores[c])
    if scores[best] == 0:
        return "general"
    # red vs blue tie -> prefer red (attack-oriented datasets dominate here)
    if scores["red_team"] == scores["blue_team"] > 0:
        return "red_team"
    return best


def item_search_text(item):
    """Flat searchable text for classification/sample scoring."""
    if isinstance(item.get("f"), list):
        joined = " ".join(f"{k} {v}" for k, v in item["f"])
    else:
        joined = item.get("b") or ""
    return f"{item.get('t') or ''} {joined}"[:600]


def main():
    parser = argparse.ArgumentParser(description="Rebuild datasets.json")
    parser.add_argument("--no-lfs-repair",
                        action="store_true",
                        help="skip auto-downloading Git LFS pointer files")
    parser.add_argument("--no-submodule-init",
                        action="store_true",
                        help="skip auto-initializing git submodules")
    args = parser.parse_args()

    # Check for uninitialized submodules and offer to fix them
    if not args.no_submodule_init:
        uninitialized = check_submodules()
        if uninitialized:
            print(f"[submodule] Found {len(uninitialized)} uninitialized submodule(s)")
            print("[submodule] Run 'git submodule update --init --recursive' to populate them")
            print("[submodule] Or use --no-submodule-init to skip this check")
            if init_submodules():
                print("[submodule] All submodules initialized")
            else:
                print("[submodule] WARNING: Some submodules failed to initialize")

    if not args.no_lfs_repair and not git_lfs_available():
        print("[lfs] git-lfs not available - pointer files will be skipped "
              "(install with: sudo apt-get install git-lfs && git lfs install)")

    overrides = load_overrides()
    datasets = []
    stats = {"datasets": 0, "items": 0, "no_data": 0, "lfs_repaired": 0, "lfs_failed": 0}

    for folder in sorted(p for p in ROOT.iterdir() if p.is_dir()):
        name = folder.name
        if name.startswith(".") or name == "simple-website":
            continue

        # Materialize Git LFS pointer files before parsing data, so new or
        # partially-downloaded datasets are fetched automatically.
        if not args.no_lfs_repair and folder_has_lfs_pointers(folder):
            if repair_lfs_folder(folder):
                print(f"[lfs] {name}: pulled LFS content")
                stats["lfs_repaired"] += 1
            else:
                print(f"[lfs] {name}: WARNING - some LFS pointers could not be "
                      "downloaded (offline? wrong author?)")
                stats["lfs_failed"] += 1

        readme = find_readme(folder)
        desc = read_description(readme)

        data_files = collect_data_files(folder)
        items = []
        sample_parts = []
        for f in data_files:
            if len(items) >= MAX_ITEMS_PER_DATASET:
                break
            rel = f.relative_to(ROOT).as_posix()
            for rec in load_records(f):
                if len(items) >= MAX_ITEMS_PER_DATASET:
                    break
                item = record_to_item(rec)
                if not item:
                    continue
                item["src"] = rel
                if len(sample_parts) < 40:
                    sample_parts.append(item_search_text(item)[:150])
                items.append(item)

        category = classify(name, desc, " ".join(sample_parts), overrides)
        if not items:
            stats["no_data"] += 1

        datasets.append({
            "id": re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-"),
            "name": name,
            "path": folder.name,
            "category": category,
            "description": desc,
            "readme": readme.relative_to(ROOT).as_posix() if readme else None,
            "itemCount": len(items),
            "items": items,
        })
        stats["datasets"] += 1
        stats["items"] += len(items)
        print(f"  {category:8s} {name:55s} {len(items):6d} items")

    import datetime
    payload = {
        "generatedAt": datetime.datetime.now().isoformat(timespec="seconds"),
        "categories": CATEGORIES,
        "categoryLabels": CATEGORY_LABELS,
        "stats": stats,
        "datasets": datasets,
    }

    DATA_DIR.mkdir(exist_ok=True)
    out = DATA_DIR / "datasets.json"
    with out.open("w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False)

    size_mb = out.stat().st_size / (1024 * 1024)
    print(f"\nWrote {out} ({size_mb:.1f} MB)")
    print(f"Datasets: {stats['datasets']} | Items: {stats['items']} | "
          f"README-only/no-data: {stats['no_data']}")
    if stats["lfs_repaired"]:
        print(f"LFS: {stats['lfs_repaired']} dataset(s) auto-repaired")
    if stats["lfs_failed"]:
        print(f"LFS: {stats['lfs_failed']} dataset(s) still have unfetched pointers")
    by_cat = {}
    for d in datasets:
        by_cat.setdefault(d["category"], [0, 0])
        by_cat[d["category"]][0] += 1
        by_cat[d["category"]][1] += d["itemCount"]
    for c in CATEGORIES:
        n, i = by_cat.get(c, (0, 0))
        print(f"  {CATEGORY_LABELS[c]:30s} {n:3d} datasets, {i:6d} items")


if __name__ == "__main__":
    sys.exit(main())