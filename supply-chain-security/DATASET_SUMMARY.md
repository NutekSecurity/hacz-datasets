# Supply Chain Security Dataset - Summary

## Dataset Information

- **Repository**: https://huggingface.co/datasets/AYI-NEDJIMI/supply-chain-security
- **Format**: JSONL (JSON Lines)
- **Languages**: English (EN) and French (FR)
- **Total Entries**: 34 instruction-response pairs
- **License**: Apache 2.0

## Language Distribution

- English: 17 entries
- French: 17 entries
- Perfect bilingual parity with equivalent coverage

## File Structure

```
/home/deeptechadmin/hf/datasets/supply-chain-security/
├── supply_chain_security.jsonl    (69 KB)
├── README.md                       (5.9 KB)
└── DATASET_SUMMARY.md             (this file)
```

## Topics Covered

### 1. SBOM (Software Bill of Materials)
- Definition and importance
- Generation and lifecycle management
- Formats (SPDX, CycloneDX, SWID)
- Implementation throughout software lifecycle

### 2. Attack Vectors
- **Dependency Confusion**: Prevention and detection
- **Typosquatting**: Techniques and mitigation
- **Package Hijacking**: Account compromise methods
- **Third-Party Risk Management**: Vendor assessment

### 3. Security Frameworks
- **SLSA Framework**: All 4 levels explained
- **Sigstore**: Cosign, Fulcio, Rekor
- **in-toto**: Supply chain attestation
- **OpenSSF**: Open Source Security Foundation initiatives

### 4. Secure Development
- Source code management practices
- Dependency management
- Build security
- CI/CD pipeline security controls
- Reproducible builds

### 5. Real-World Case Studies
- **SolarWinds (SUNBURST)**: Build system compromise
- **Log4Shell (CVE-2021-44228)**: Critical dependency vulnerability
- **XZ Utils Backdoor (CVE-2024-3094)**: Social engineering attack

### 6. Additional Topics
- Vulnerability disclosure programs (VDP)
- Code signing and provenance
- Third-party risk management
- CI/CD security controls
- Reproducible builds

## Entry Schema

Each entry contains:
- `instruction`: Question or prompt (EN or FR)
- `input`: Additional context (typically empty)
- `output`: Detailed technical answer with examples
- `language`: Language code ("en" or "fr")

## Sample Topics (Bilingual Pairs)

1. SBOM fundamentals and importance
2. Dependency confusion attacks
3. Typosquatting in package repositories
4. Code signing with Sigstore
5. in-toto framework
6. SLSA levels 0-4
7. Secure development practices
8. Third-party risk management
9. Vulnerability disclosure programs
10. OpenSSF role in open source security
11. SolarWinds attack analysis
12. Log4Shell vulnerability impact
13. XZ Utils backdoor incident
14. Package hijacking methods
15. SBOM lifecycle management
16. Reproducible builds
17. CI/CD pipeline security

## Quality Metrics

### Content Quality
- **Technical Accuracy**: All content based on official documentation and industry standards
- **Depth**: Comprehensive coverage from basics to advanced topics
- **Practical Examples**: Includes code snippets, tool usage, and real commands
- **Best Practices**: Industry-standard recommendations included

### Output Characteristics
- Average output length: 500-800 words per entry
- Structured formatting with headers, lists, and code blocks
- Actionable guidance with specific tool recommendations
- Real-world examples and case studies

## Use Cases

1. **Fine-tuning LLMs**: Train models for supply chain security expertise
2. **Educational Tools**: Build interactive cybersecurity learning platforms
3. **Security Chatbots**: Create AI assistants for DevSecOps teams
4. **Documentation Generation**: Automated security documentation
5. **Vulnerability Assessment**: Train models to explain supply chain risks
6. **Compliance Support**: Build tools for regulatory guidance

## Technical Details

### Frameworks & Tools Mentioned
- SLSA, Sigstore, in-toto, OpenSSF
- Cosign, Fulcio, Rekor
- Syft, Trivy, Grype, FOSSA
- npm, pip, Maven, Go modules
- GitHub Actions, Tekton, Jenkins
- OPA/Gatekeeper, HashiCorp Vault

### Standards & Formats
- SPDX, CycloneDX, SWID
- CVE, CVSS
- SBOM, VEX, Provenance
- OIDC, Sigstore signing

### Notable CVEs Covered
- CVE-2021-44228 (Log4Shell)
- CVE-2024-3094 (XZ Utils)
- SUNBURST (SolarWinds)

## Dataset Statistics

```
Total Size: 69 KB
Total Entries: 34
Languages: 2 (EN, FR)
Average Entry Size: ~2 KB
Topics Covered: 17+ major topics
Code Examples: 10+ practical examples
Real-world Cases: 3 major incidents
```

## Maintenance & Updates

- Created: February 2026
- Last Updated: February 2026
- Recommended Update Frequency: Quarterly (cybersecurity evolves rapidly)

## Integration Examples

### Loading with Hugging Face datasets

```python
from datasets import load_dataset

dataset = load_dataset("AYI-NEDJIMI/supply-chain-security")

# Filter by language
en_dataset = dataset.filter(lambda x: x['language'] == 'en')
fr_dataset = dataset.filter(lambda x: x['language'] == 'fr')
```

### Loading with pandas

```python
import pandas as pd

df = pd.read_json(
    'supply_chain_security.jsonl',
    lines=True
)

print(f"Total entries: {len(df)}")
print(f"Languages: {df['language'].value_counts()}")
```

### Fine-tuning Example Structure

```python
# Prepare for instruction fine-tuning
def format_instruction(example):
    return {
        "text": f"### Instruction:\n{example['instruction']}\n\n### Response:\n{example['output']}"
    }

formatted_dataset = dataset.map(format_instruction)
```

## Access Information

- **Public Access**: Yes
- **Download**: https://huggingface.co/datasets/AYI-NEDJIMI/supply-chain-security
- **License**: Apache 2.0
- **User**: AYI-NEDJIMI
- **Token**: Authenticated upload completed

## Related Resources

- OpenSSF: https://openssf.org/
- SLSA: https://slsa.dev/
- Sigstore: https://www.sigstore.dev/
- in-toto: https://in-toto.io/
- SPDX: https://spdx.dev/
- CycloneDX: https://cyclonedx.org/

## Citation

```bibtex
@dataset{supply_chain_security_2024,
  title={Supply Chain Security Bilingual Dataset},
  author={AYI-NEDJIMI},
  year={2024},
  publisher={Hugging Face},
  url={https://huggingface.co/datasets/AYI-NEDJIMI/supply-chain-security}
}
```
