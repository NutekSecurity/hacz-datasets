---
language:
- en
- fr
license: apache-2.0
task_categories:
- text-generation
- question-answering
tags:
- cybersecurity
- supply-chain-security
- sbom
- slsa
- sigstore
- vulnerability-management
- devsecops
- bilingual
size_categories:
- n<1K
dataset_info:
  features:
  - name: instruction
    dtype: string
  - name: input
    dtype: string
  - name: output
    dtype: string
  - name: language
    dtype: string
  splits:
  - name: train
    num_examples: 40
---

# Supply Chain Security Dataset

A comprehensive bilingual (French/English) dataset focused on software supply chain security, covering modern frameworks, best practices, and notable security incidents.

## Dataset Description

This dataset provides instruction-response pairs for training AI models on supply chain security topics. It covers critical areas including SBOM management, dependency security, code signing, vulnerability management, and real-world attack case studies.

## Topics Covered

### Core Frameworks & Tools
- **SBOM (Software Bill of Materials)**: Generation, management, and lifecycle
- **SLSA Framework**: All four levels and implementation guidance
- **Sigstore**: Keyless signing with Cosign, Fulcio, and Rekor
- **in-toto**: Supply chain integrity framework and attestations
- **OpenSSF**: Open Source Security Foundation initiatives

### Attack Vectors & Prevention
- **Dependency Confusion**: Attack methodology and prevention strategies
- **Typosquatting**: Detection and protection techniques
- **Package Hijacking**: Account compromise and mitigation
- **Third-Party Risk Management**: Vendor assessment and monitoring

### Security Practices
- **Secure Development**: Code review, branch protection, signed commits
- **CI/CD Security**: Pipeline hardening, secrets management, access controls
- **Reproducible Builds**: Deterministic compilation and verification
- **Vulnerability Disclosure Programs**: VDP and bug bounty best practices

### Case Studies
- **SolarWinds (SUNBURST)**: Build system compromise and lessons learned
- **Log4Shell (CVE-2021-44228)**: Widespread dependency vulnerability
- **XZ Utils Backdoor (CVE-2024-3094)**: Social engineering and maintainer takeover

## Dataset Structure

### Fields
- **instruction**: Question or prompt in either English or French
- **input**: Additional context (mostly empty in this dataset)
- **output**: Comprehensive answer with technical details, examples, and best practices
- **language**: Language code (`en` or `fr`)

### Format
The dataset is provided in JSONL format with 40 instruction-response pairs (20 English, 20 French).

### Example Entry

```json
{
  "instruction": "What is a Software Bill of Materials (SBOM) and why is it important for supply chain security?",
  "input": "",
  "output": "A Software Bill of Materials (SBOM) is a comprehensive inventory of all components, libraries, and dependencies used in a software application...",
  "language": "en"
}
```

## Use Cases

1. **Training Security Chatbots**: Fine-tune LLMs for supply chain security assistance
2. **Developer Education**: Create interactive learning tools for DevSecOps
3. **Vulnerability Assessment**: Train models to understand and explain supply chain risks
4. **Compliance Automation**: Build systems that can explain regulatory requirements
5. **Incident Response**: Develop AI assistants for supply chain security incidents

## Content Quality

- **Technical Accuracy**: All content reviewed for accuracy against official documentation and industry standards
- **Practical Examples**: Includes code snippets, tool usage, and real-world scenarios
- **Comprehensive Coverage**: Covers beginner to advanced topics
- **Bilingual Parity**: French and English versions cover the same topics with equivalent depth

## Key Features

- **Bilingual**: Equal coverage in French and English
- **Modern Focus**: Covers latest frameworks (SLSA, Sigstore, OpenSSF)
- **Practical Guidance**: Includes implementation examples and tool recommendations
- **Case Studies**: Real-world attacks with detailed analysis
- **Best Practices**: Industry-standard security controls and procedures

## Topics Distribution

| Topic Category | Number of Pairs (EN/FR) |
|---------------|------------------------|
| SBOM & Management | 4 |
| Attack Vectors | 6 |
| Frameworks (SLSA, Sigstore, in-toto) | 6 |
| Secure Development | 4 |
| Real-world Incidents | 6 |
| Risk Management | 4 |
| CI/CD Security | 4 |
| OpenSSF & Community | 2 |
| Reproducible Builds | 2 |
| Vulnerability Programs | 2 |

## Intended Use

### Primary Use
Training and fine-tuning language models for cybersecurity education and assistance, specifically in the supply chain security domain.

### Out of Scope
- This dataset is for educational purposes and should not be used as the sole source for production security decisions
- Professional security assessments should involve human experts and multiple information sources

## Limitations

- Dataset size is relatively small (40 examples) - best used for fine-tuning or as part of a larger dataset
- Focuses on supply chain security; does not cover all cybersecurity domains
- Content reflects knowledge as of early 2024; rapidly evolving field may require updates

## Citation

If you use this dataset, please cite:

```bibtex
@dataset{supply_chain_security_2024,
  title={Supply Chain Security Bilingual Dataset},
  author={AYI-NEDJIMI},
  year={2024},
  publisher={Hugging Face},
  howpublished={\url{https://huggingface.co/datasets/AYI-NEDJIMI/supply-chain-security}}
}
```

## License

This dataset is released under the Apache 2.0 License.

## Maintenance

This dataset covers supply chain security practices and incidents as of early 2024. Given the rapidly evolving nature of cybersecurity, users should supplement this information with current threat intelligence and security advisories.

## Contact

For questions, issues, or contributions, please open an issue on the Hugging Face dataset repository.
