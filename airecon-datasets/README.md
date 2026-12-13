---
license: mit
task_categories:
- text-generation
- question-answering
language:
- en
tags:
- security
- penetration-testing
- cybersecurity
- airecon
- recon
- web-security
- network-security
- api-security
pretty_name: AIRecon Security Datasets
size_categories:
- 10K<n<100K
configs:
- config_name: recon-playbook
  data_files:
  - split: train
    path: data/recon-playbook/train-00000-of-00001.jsonl
- config_name: web-vuln-patterns
  data_files:
  - split: train
    path: data/web-vuln-patterns/train-00000-of-00001.jsonl
- config_name: api-security
  data_files:
  - split: train
    path: data/api-security/train-00000-of-00001.jsonl
- config_name: network-recon
  data_files:
  - split: train
    path: data/network-recon/train-00000-of-00001.jsonl
---

# AIRecon Security Datasets

Curated security knowledge datasets for [AIRecon](https://github.com/pikpikcu/airecon) — an AI-powered security reconnaissance tool that runs 100% locally with Ollama.

These datasets augment the LLM agent's knowledge for penetration testing, reconnaissance, vulnerability analysis, and security research workflows.

## How AIRecon Uses These Datasets

<img src="https://huggingface.co/datasets/pikpikcu/airecon-datasets/resolve/main/assets/architecture.svg" alt="AIRecon Dataset Architecture" width="900"/>

### Dataset → Phase Mapping

| Dataset | Primary Phase | What It Provides |
|---------|--------------|-----------------|
| `recon-playbook` | RECON | Agent methodology, phase tactics, AIRecon-specific directives |
| `network-recon` | RECON | Nmap strategies, service fingerprinting, port analysis |
| `web-vuln-patterns` | ANALYSIS → EXPLOIT | HTTP response indicators, XSS/SQLi/SSTI detection & payloads |
| `api-security` | ANALYSIS → EXPLOIT | REST/GraphQL/gRPC auth bypass, injection, IDOR patterns |

## Datasets

| Config | Entries | Description |
|--------|---------|-------------|
| `recon-playbook` | 3,000 | AIRecon-specific recon methodology, phase tactics, and agent directives |
| `web-vuln-patterns` | 3,000 | Web vulnerability detection patterns, indicators, and validation steps |
| `api-security` | 3,000 | API security testing — REST, GraphQL, gRPC, auth, injection |
| `network-recon` | 3,000 | Network service enumeration, fingerprinting, and port analysis |

**Total: 12,000 entries — 0 cross-split duplicates**

## Format

Each entry uses `instruction` / `response` fields:

```json
{
  "instruction": "How should I approach subdomain enumeration for a target with WAF protection?",
  "response": "Use passive sources first: ...",
  "category": "recon",
  "tags": ["subdomain", "waf", "passive-recon"]
}
```

## AIRecon Dataset Installer

Install [airecon-dataset](https://github.com/pikpikcu/airecon-dataset):

## Privacy & Offline-First

All datasets are designed to run **100% locally** with Ollama — no data leaves your machine during reconnaissance. The installer downloads datasets once from HuggingFace Hub and stores them in `~/.airecon/datasets/`. The AIRecon agent retrieves knowledge via local RAG without any cloud API calls.

