#!/bin/sh
# One-time recovery: replace Git LFS pointer files with real content in each dataset folder.
# Corrected sequence: fetch only creates origin/main, so we must create local main via update-ref.
set -u
BASE="/home/kali/projects/hacz-datasets"

# Folders that still contain LFS pointer files (supply-chain-attacks-en & nist-csf-en already done).
folders="ad-attacks-en ad-tiering-model-en Advanced_SIEM_Dataset ai-act-en ai-cybersecurity-en cis-controls-en cloud-security-en compliance-eu-en cve-top100-en dora-controls-en edr-evasion-en forensics-windows-en incident-response-en iso27001-en k8s-security-en kubernetes-security llm-security-en m365-security-en mitre-attack-en owasp-top10-en pentest-checklist-en post-quantum-crypto-en prompt-engineering-en rag-langchain-en ransomware-playbooks-en sbom-compliance-en threat-hunting-soc-en"

for d in $folders; do
  dir="$BASE/$d"
  if [ ! -d "$dir" ]; then echo "=== $d (dir not found) ==="; continue; fi

  # Skip if no pointer files remain (already materialized).
  if ! grep -rq "git-lfs.github.com/spec/v1" "$dir" --include='*' 2>/dev/null; then
    echo "=== $d SKIP (no pointers) ==="; continue
  fi

  echo "=== $d ==="
  case "$d" in
    Advanced_SIEM_Dataset) author="darkknight25/Advanced_SIEM_Dataset" ;;
    *) author="AYI-NEDJIMI/$d" ;;
  esac

  cd "$dir" || { echo "  (cd failed)"; continue; }
  [ -d .git ] || git init -q
  git remote add origin "https://huggingface.co/datasets/$author" 2>/dev/null \
    || git remote set-url origin "https://huggingface.co/datasets/$author"
  git fetch --depth 1 origin || { echo "  FETCH FAILED"; cd "$BASE"; continue; }
  git symbolic-ref HEAD refs/heads/main
  git update-ref refs/heads/main refs/remotes/origin/main || { echo "  UPDATE-REF FAILED"; cd "$BASE"; continue; }
  git read-tree main || { echo "  READ-TREE FAILED"; cd "$BASE"; continue; }
  git lfs fetch origin || { echo "  LFS FETCH FAILED"; cd "$BASE"; continue; }
  git lfs checkout || { echo "  LFS CHECKOUT FAILED"; cd "$BASE"; continue; }
  echo "  OK"
  cd "$BASE" || exit 1
done
echo "=== ALL DONE ==="