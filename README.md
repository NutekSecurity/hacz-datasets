# ⚔ HACZ Datasets

A curated collection of **cybersecurity datasets** for red team, blue team, and general security knowledge. Includes penetration testing payloads, MITRE ATT&CK mappings, SIEM rules, forensic toolkits, incident response playbooks, and more.

## What's Inside

This repository contains **70+ datasets** organized as individual folders. Each dataset includes:

- **Data files** (`.jsonl`, `.json`, `.csv`, `.txt`)
- **README** with description and usage
- **Git LFS support** for large files (required for some datasets — see Requirements below)

### Dataset Categories

| Category | Description |
|----------|-------------|
| 🔴 Red Team | Penetration testing, exploitation, payload generation |
| 🔵 Blue Team | Detection, SIEM rules, forensic analysis, incident response |
| 🧠 General | Security frameworks, compliance, cryptography, AI/ML security |

### Sample Datasets

- `Mitre_Attacks_Framework_Dataset` — MITRE ATT&CK techniques and tactics
- `Phishing_Link_Pattern_Dataset` — Phishing URL detection patterns
- `YARA_Rules_Dataset` — YARA detection rules
- `Shellcode_Exploit_Dataset` — Shellcode payloads and exploits
- `Advanced_SIEM_Dataset` — SIEM correlation rules
- `Malicious_File_Trick_Detection_Dataset` — File analysis tricks

## 🌐 Web Browser

The `simple-website/` folder contains a web browser for exploring all datasets.

**Note:** This is NOT zero-dependency. You need Python installed (on Windows, it doesn't come bundled — download from [python.org](https://www.python.org/downloads/)).

### Features

- **Fuzzy search** across all datasets and entries using [Fuse.js](https://fusejs.io/)
- **Category filtering** (Red Team, Blue Team, General)
- **Item-level highlighting** of search matches
- **Pagination** with "Load more" for large result sets
- **Dataset detail view** with per-item search

### How It Works

1. **`build.py`** scans all dataset folders in the root directory
2. **Auto-initializes submodules** if any are uninitialized (empty folders)
3. Reads `.jsonl`, `.json`, `.csv`, and `.txt` files
4. Repairs Git LFS pointer files by fetching from Hugging Face
5. Converts each record into a searchable item
6. Generates `data/datasets.json` (single JSON file with all datasets)
7. **`app.js`** loads the JSON and builds a Fuse.js index
8. Search queries run against a **flat item index** (all items from all datasets)
9. Results are rendered with match highlighting and pagination

**Submodule handling:** On a fresh clone, 30 dataset folders are Git submodules pointing to Hugging Face repos. `build.py` automatically detects and initializes them. To skip this check: `python3 build.py --no-submodule-init`

### Running the Website

**Easy way (recommended):**
```bash
cd simple-website
sh run.sh
# Open http://localhost:8000/
```

The `run.sh` script automatically:
- Creates a Python virtual environment on first run
- Installs dependencies (pandas, pyarrow)
- **Auto-initializes submodules** if any are uninitialized
- Builds the dataset index if needed
- Starts the server

**Manual way:**
```bash
# 1. One-time setup
cd simple-website
sh setup.sh

# 2. Build the datasets.json file
python3 build.py

# 3. Start a local server
python3 -m http.server 8080

# 4. Open in browser
# http://localhost:8080
```

### Helper Scripts

- **`setup.sh`** — One-time setup: creates Python venv and installs dependencies (pandas, pyarrow)
- **`run.sh`** — Single-command runner: activates venv, builds data if needed, starts server on port 8000 (or custom port)
  - `sh run.sh` — serve on http://localhost:8000/
  - `sh run.sh 9000` — serve on custom port
  - `sh run.sh --rebuild` — force data rebuild before serving

### Requirements

- **Python 3.7+** — Required for `build.py` and the web server (Windows users: download from [python.org](https://www.python.org/downloads/))
- **Git LFS** — Required for building datasets with large files (auto-downloads pointer files from Hugging Face)
- **Modern browser** with ES6+ support

### Testing

Run the Deno smoke tests:

```bash
cd simple-website
deno run --allow-read deno_smoke_test.js
```

Tests cover:
- `highlightIndices` — range merging and HTML escaping
- `buildItemKeys` — item key preparation for fuzzy search
- `remapFtRanges` — field-level match remapping
- `buildFlatItemFuse` — unified item index creation
- `attachMatches` — match attachment to items
- `itemSnippet` — snippet generation
- Pagination and category filtering

## 📁 Repository Structure

```
hacz-datasets/
├── simple-website/          # Web browser
│   ├── app.js              # Main application logic
│   ├── build.py            # Dataset builder
│   ├── index.html          # Entry point
│   ├── style.css           # Styling
│   ├── fuse.min.js         # Fuse.js library
│   ├── run.sh              # Single-command runner (recommended)
│   ├── setup.sh            # One-time setup script
│   ├── deno_smoke_test.js  # Test suite
│   └── data/
│       └── datasets.json   # Generated output
├── AI_Agent_Evasion_Dataset/
├── Mitre_Attacks_Framework_Dataset/
├── YARA_Rules_Dataset/
├── ... (70+ more datasets)
└── AGENTS.md               # AI agent instructions
```

## 🔧 Development

### Adding a New Dataset

1. Create a folder in the root directory
2. Add data files (`.jsonl`, `.json`, `.csv`, `.txt`)
3. Add a `README.md` with description
4. Run `python3 build.py` in `simple-website/`
5. Refresh the browser to see your dataset

### Rebuilding After Changes

```bash
cd simple-website
python3 build.py
```

The script will:
- **Auto-initialize submodules** if any are uninitialized (empty folders)
- Scan all dataset folders
- Repair Git LFS pointers if needed
- Generate `data/datasets.json`
- Print statistics

**Skip submodule check:** Use `python3 build.py --no-submodule-init` if you want to skip the automatic submodule initialization.

## 📝 License

This project is licensed under a **Personal Use License** — free for personal, non-commercial use.

- ✅ Personal projects, learning, research
- ❌ Commercial products or services

**Copyright © 2026 Szymon Bronisław Błaszczyński**

See [LICENSE.md](LICENSE.md) for full terms, including commercial licensing options.

*Note: Individual datasets may have their own licenses. Check each dataset's folder for specific terms.*

## 🤝 Contributing

To add a dataset:
1. Fork the repository
2. Add your dataset folder with data files and README
3. Submit a pull request

---

**Built with ❤️ for the cybersecurity community**
