---
language:
- en
- fr
license: mit
size_categories:
- n<1K
task_categories:
- question-answering
- text-generation
tags:
- cybersecurity
- incident-response
- security-operations
- SOC
- NIST-800-61
- forensics
- threat-hunting
- ransomware
- data-breach
- playbooks
pretty_name: Incident Response Playbooks for Security Operations
dataset_info:
  features:
  - name: instruction
    dtype: string
  - name: response
    dtype: string
  - name: instruction_fr
    dtype: string
  - name: response_fr
    dtype: string
  - name: playbook_type
    dtype: string
  - name: nist_phase
    sequence: string
configs:
- config_name: default
  data_files:
  - split: train
    path: incident_response_playbooks.jsonl
---

# Incident Response Playbooks Dataset

## Dataset Summary

This dataset contains **35+ comprehensive incident response playbooks** for cybersecurity operations, providing detailed step-by-step procedures for handling various security incidents. Each playbook includes detection methods, containment strategies, forensic analysis guides, communication templates, and post-incident review frameworks, all mapped to NIST 800-61 phases.

The dataset is **bilingual (English/French)** to support international security teams and includes practical command examples, evidence collection checklists, and regulatory compliance guidance.

## Dataset Structure

### Data Fields

- `instruction` (string): English question or scenario about the incident type
- `response` (string): Detailed English response with comprehensive IR procedures
- `instruction_fr` (string): French translation of the instruction
- `response_fr` (string): French translation of the response
- `playbook_type` (string): Category of incident (e.g., "ransomware", "phishing", "apt")
- `nist_phase` (list): Applicable NIST 800-61 phases for the playbook

### Data Instances

Example entry:

```json
{
  "instruction": "What are the immediate steps to take when ransomware is detected on a network endpoint?",
  "response": "**Immediate Ransomware Response Steps:**\n\n1. **Isolation (0-5 minutes)**\n   - Disconnect affected system from network immediately...",
  "instruction_fr": "Quelles sont les étapes immédiates à suivre lorsqu'un ransomware est détecté...",
  "response_fr": "**Étapes Immédiates de Réponse au Ransomware:**...",
  "playbook_type": "ransomware",
  "nist_phase": ["detection_analysis", "containment"]
}
```

## Incident Categories Covered

### Critical Threats (9 playbooks)
- Ransomware attacks
- Data breaches with evidence collection
- APT (Advanced Persistent Threat) intrusions
- Zero-day exploit response
- Supply chain attacks

### Infrastructure Security (8 playbooks)
- DDoS attacks
- Active Directory compromise
- Web server forensics
- SQL injection with data exfiltration
- DNS hijacking

### Identity & Access (7 playbooks)
- Insider threat investigations
- Phishing campaigns
- Business Email Compromise (BEC)
- Third-party credential breaches
- Privilege escalation

### Cloud & Modern Infrastructure (6 playbooks)
- Cloud account compromise (AWS/Azure/GCP)
- Container escape
- API security incidents
- Mobile device (MDM) compromise

### Malware & Specialized (5+ playbooks)
- Malware outbreaks
- Cryptojacking
- IoT compromise
- Website defacement
- And more...

## NIST 800-61 Coverage

All playbooks are mapped to the NIST 800-61 Incident Response lifecycle:

1. **Preparation** - Pre-incident readiness
2. **Detection and Analysis** - Incident identification and scoping
3. **Containment, Eradication, and Recovery** - Threat mitigation
4. **Post-Incident Activity** - Lessons learned and improvement

## Use Cases

### Security Operations
- **SOC Analysts**: Quick reference during active incidents
- **Incident Responders**: Standardized procedures for consistency
- **Forensic Investigators**: Evidence collection guidance
- **Threat Hunters**: Detection and analysis procedures

### Training & Education
- **Security Training**: Teaching incident response methodologies
- **Tabletop Exercises**: Scenario-based training materials
- **Certification Prep**: GCIH, GIAC, CISSP preparation
- **University Courses**: Cybersecurity curriculum

### AI/ML Applications
- **LLM Training**: Training security-focused language models
- **Chatbot Development**: Security advisory chatbots
- **SOAR Automation**: Security orchestration playbook generation
- **Knowledge Bases**: RAG (Retrieval-Augmented Generation) systems

### Compliance & Governance
- **Audit Evidence**: Documented IR procedures
- **Regulatory Compliance**: GDPR, HIPAA, PCI DSS requirements
- **Risk Management**: Incident response capability demonstration
- **Policy Development**: Template for organizational playbooks

## Key Features

✅ **35+ Comprehensive Playbooks** covering major incident types
✅ **Bilingual Content** (English/French)
✅ **NIST 800-61 Aligned** with phase mapping
✅ **Practical Commands** - Actual CLI examples and scripts
✅ **Evidence Collection** - Forensic procedures and checklists
✅ **Communication Templates** - Stakeholder, customer, regulator notifications
✅ **Regulatory Guidance** - GDPR, HIPAA, PCI DSS, CCPA considerations
✅ **Post-Incident Reviews** - Lessons learned framework
✅ **Containment Strategies** - Immediate action guidance
✅ **Recovery Procedures** - System restoration steps

## Example Content Structure

Each playbook typically includes:

1. **Detection Procedures** - Indicators and alerting
2. **Immediate Response** (0-2 hours) - Critical first steps
3. **Containment** - Isolation and damage limitation
4. **Investigation** - Forensic analysis and evidence collection
5. **Eradication** - Complete threat removal
6. **Recovery** - Service restoration and validation
7. **Communication** - Stakeholder notification templates
8. **Post-Incident** - Lessons learned and improvements
9. **Prevention** - Future mitigation strategies
10. **Tools & Commands** - Practical implementation examples

## Dataset Statistics

- **Total Playbooks**: 35
- **Languages**: 2 (English, French)
- **Average Playbook Length**: 2000-5000 tokens
- **Format**: JSONL (JSON Lines)
- **Encoding**: UTF-8
- **Size**: ~500KB

## Compliance Standards Covered

- NIST 800-61 (Incident Handling)
- NIST 800-161 (Supply Chain Risk)
- GDPR (Data Protection)
- HIPAA (Healthcare)
- PCI DSS (Payment Cards)
- SOX (Financial)
- CCPA (California Privacy)
- GLBA (Financial Privacy)

## Loading the Dataset

### Using Hugging Face Datasets

```python
from datasets import load_dataset

dataset = load_dataset("AYI-NEDJIMI/incident-response-playbooks")

# Access a playbook
playbook = dataset['train'][0]
print(playbook['instruction'])
print(playbook['response'])
```

### Direct Download

```bash
wget https://huggingface.co/datasets/AYI-NEDJIMI/incident-response-playbooks/resolve/main/incident_response_playbooks.jsonl
```

### Python JSONL Loading

```python
import json

playbooks = []
with open('incident_response_playbooks.jsonl', 'r') as f:
    for line in f:
        playbooks.append(json.loads(line))

# Filter by incident type
ransomware_playbooks = [p for p in playbooks if p['playbook_type'] == 'ransomware']

# Filter by NIST phase
containment_playbooks = [p for p in playbooks if 'containment' in p['nist_phase']]
```

## Citation

```bibtex
@dataset{incident_response_playbooks_2024,
  title={Incident Response Playbooks Dataset for Security Operations},
  author={AYI-NEDJIMI},
  year={2024},
  publisher={Hugging Face},
  url={https://huggingface.co/datasets/AYI-NEDJIMI/incident-response-playbooks}
}
```

## License

MIT License - Free for educational and professional use

## Disclaimer

These playbooks provide general guidance based on industry best practices and should be adapted to your specific organizational context, legal requirements, and risk tolerance. Always consult with legal counsel, compliance teams, and security leadership before taking actions during security incidents.

## Dataset Creator

**AYI-NEDJIMI**

For questions, feedback, or contributions, please use the Hugging Face dataset discussion forum.

## Version History

- **v1.0** (2024-02-15): Initial release
  - 35+ incident response playbooks
  - Bilingual (EN/FR) support
  - Complete NIST 800-61 coverage
  - Modern threat landscape (ransomware, APT, cloud, supply chain)

---

**Tags**: #cybersecurity #incident-response #security-operations #SOC #NIST #forensics #threat-hunting #ransomware #data-breach #phishing #APT #playbooks #bilingual
