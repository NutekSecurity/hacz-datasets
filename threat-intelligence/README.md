---
language:
- en
- fr
license: apache-2.0
size_categories:
- 100<n<1K
task_categories:
- question-answering
- text-generation
pretty_name: Comprehensive Threat Intelligence Dataset
tags:
- cybersecurity
- threat-intelligence
- ioc
- apt
- mitre-attack
- malware
- ransomware
- threat-hunting
- bilingual
- security
dataset_info:
  features:
  - name: instruction
    dtype: string
  - name: input
    dtype: string
  - name: output
    dtype: string
  - name: category
    dtype: string
  - name: language
    dtype: string
  - name: tags
    sequence: string
  splits:
  - name: train
    num_bytes: 250000
    num_examples: 200
  download_size: 150000
  dataset_size: 250000
configs:
- config_name: default
  data_files:
  - split: train
    path: data.jsonl
---

# Comprehensive Threat Intelligence Dataset

## Dataset Description

This comprehensive bilingual (French/English) threat intelligence dataset contains detailed information about Indicators of Compromise (IoCs), Tactics, Techniques, and Procedures (TTPs), APT groups, malware families, and threat hunting queries. The dataset is designed for training security analysts, threat hunters, and AI models focused on cybersecurity.

### Dataset Summary

- **Languages**: English (en), French (fr)
- **Format**: Instruction-tuning pairs (JSONL)
- **Size**: 200+ instruction pairs
- **License**: Apache 2.0

### Content Coverage

#### 1. Indicators of Compromise (IoCs) - 200+ entries
- **IP Addresses**: Malicious IPs associated with APT groups, C2 infrastructure, malware campaigns
- **Domains**: Phishing domains, C2 domains, malicious infrastructure
- **File Hashes**: SHA256 hashes of malware samples (Emotet, TrickBot, Qakbot, Dridex, IcedID, ransomware variants)
- **Network Indicators**: Ports, protocols, SSL certificates, user-agents
- **File Paths**: Common malware installation locations
- **Registry Keys**: Persistence mechanisms

#### 2. MITRE ATT&CK Techniques - 100+ TTPs
Comprehensive coverage of MITRE ATT&CK framework techniques including:

- **Initial Access**: T1566.001 (Spearphishing Attachment), T1190 (Exploit Public-Facing Application)
- **Execution**: T1059.001 (PowerShell), T1218.011 (Rundll32)
- **Persistence**: T1547.001 (Registry Run Keys), T1053.005 (Scheduled Tasks)
- **Privilege Escalation**: T1068 (Exploitation for Privilege Escalation)
- **Defense Evasion**: T1027 (Obfuscated Files), T1055 (Process Injection), T1562.001 (Disable Security Tools)
- **Credential Access**: T1003.001 (LSASS Memory), T1110 (Brute Force)
- **Lateral Movement**: T1021.001 (RDP)
- **Command and Control**: T1071.001 (Web Protocols), T1105 (Ingress Tool Transfer)
- **Exfiltration**: T1567.002 (Cloud Storage)
- **Impact**: T1486 (Data Encrypted for Impact)

Each technique includes:
- Detailed description
- Detection methods
- Mitigation strategies
- Real-world usage examples

#### 3. APT Groups - 50+ profiles

Detailed profiles of Advanced Persistent Threat groups:

**Nation-State Groups**:
- **Russian**: APT28 (Fancy Bear), APT29 (Cozy Bear)
- **Chinese**: APT1 (Comment Crew), APT10 (MenuPass), APT32 (OceanLotus), APT41 (Double Dragon), Hafnium
- **North Korean**: APT38 (Lazarus subgroup), Kimsuky (APT43), Lazarus Group
- **Iranian**: APT33 (OilRig), APT34 (OilRig)

**Cybercrime Groups**:
- **Financial**: FIN7, FIN8
- **Others**: Various ransomware operations

Each profile includes:
- Aliases and alternative names
- Attribution and sponsorship
- Active time periods
- Primary targets (industries, regions)
- TTPs employed
- Custom tools and malware
- Notable campaigns
- Current status

#### 4. Malware Families - Major variants covered

**Banking Trojans**:
- Emotet, TrickBot, Qakbot, Dridex, IcedID

**Ransomware**:
- Conti, REvil (Sodinokibi), Maze, DarkSide, BlackCat (ALPHV), LockBit, Ryuk

**APT Malware**:
- SUNBURST (SolarWinds), Custom APT toolkits

Each malware family includes:
- IoCs (IPs, domains, hashes)
- Delivery mechanisms
- Behaviors and capabilities
- Associated threat actors
- Evolution and variants

#### 5. Threat Actor Campaigns

Major campaigns covered:
- SolarWinds supply chain attack (SUNBURST)
- Microsoft Exchange (Hafnium/ProxyLogon)
- Colonial Pipeline (DarkSide ransomware)
- Kaseya VSA (REvil)

#### 6. C2 Infrastructure Patterns

- Fast-flux DNS
- Domain Generation Algorithms (DGA)
- Legitimate service abuse
- Bulletproof hosting
- CDN/Cloud fronting
- TOR/anonymization networks
- DNS tunneling

#### 7. Threat Hunting Queries

**KQL (Kusto Query Language)** queries for:
- Credential dumping detection
- PowerShell-based attacks
- Lateral movement (PsExec)
- WMI persistence
- Pass-the-Hash attacks

**Splunk** queries for:
- PowerShell attack detection
- Suspicious scheduled task creation
- DNS exfiltration
- Kerberoasting attacks

Each query includes:
- Detection logic
- Filtering criteria
- Risk scoring
- Output formatting

#### 8. Additional Content

- **Phishing Indicators**: Email-based threat indicators
- **Living-off-the-Land Binaries (LOLBins)**: Common legitimate tools abused by attackers
- **APT Activity Indicators**: General behavioral indicators of advanced threats

### Data Structure

Each entry in the dataset follows this structure:

```json
{
  "instruction": "Question or request in English or French",
  "input": "Optional context (usually empty)",
  "output": "Detailed answer with actionable intelligence",
  "category": "Classification category",
  "language": "en or fr",
  "tags": ["relevant", "tags", "for", "filtering"]
}
```

### Categories

- `ioc_ip`: IP address indicators
- `ioc_domain`: Domain indicators
- `ioc_hash`: File hash indicators
- `ioc_comprehensive`: Multiple IoC types
- `ioc_tool`: Tool-specific indicators
- `ttp_mitre`: MITRE ATT&CK techniques
- `apt_group`: APT group profiles
- `malware_family`: Malware family information
- `campaign`: Specific threat campaigns
- `c2_infrastructure`: C2 infrastructure patterns
- `threat_hunting_kql`: KQL hunting queries
- `threat_hunting_splunk`: Splunk hunting queries
- `phishing_indicators`: Phishing detection
- `lolbins`: Living-off-the-Land binaries
- `apt_indicators`: General APT detection

### Use Cases

1. **Training Security Analysts**: Learn about current threats, IoCs, and detection methods
2. **Threat Hunting**: Use queries and indicators to proactively search for threats
3. **Incident Response**: Reference IoCs and TTPs during investigations
4. **AI/ML Training**: Train language models for cybersecurity applications
5. **Security Automation**: Build automated detection and response systems
6. **Threat Intelligence**: Enrich existing threat intelligence platforms
7. **Education**: Teach cybersecurity concepts with real-world examples

### Languages

The dataset is fully bilingual:
- **English (en)**: All entries have English versions
- **French (fr)**: All entries have French translations

Each piece of content is available in both languages, making it accessible to international security teams.

### Data Quality

- **Accuracy**: Information based on public threat intelligence reports, MITRE ATT&CK framework, and documented APT campaigns
- **Timeliness**: Includes recent threats and campaigns through 2025
- **Comprehensiveness**: Covers all major threat categories
- **Actionability**: Includes detection methods and mitigation strategies

### Limitations

- IoC indicators may become outdated as threat actors change infrastructure
- Some IoC values are representative examples rather than exhaustive lists
- Attribution of APT groups is based on public intelligence and may be uncertain
- Detection queries should be tuned for specific environments

### Ethical Considerations

This dataset is intended for:
- ✅ Defensive security purposes
- ✅ Security research and education
- ✅ Threat detection and prevention
- ✅ Security awareness training

This dataset should NOT be used for:
- ❌ Developing malware or attack tools
- ❌ Conducting unauthorized security testing
- ❌ Any malicious or illegal activities

### Citation

If you use this dataset in your research or projects, please cite:

```
@dataset{threat_intelligence_2025,
  title={Comprehensive Threat Intelligence Dataset},
  author={AYI-NEDJIMI},
  year={2025},
  publisher={Hugging Face},
  url={https://huggingface.co/datasets/AYI-NEDJIMI/threat-intelligence}
}
```

### Maintenance and Updates

This dataset represents a snapshot of threat intelligence as of early 2025. The threat landscape evolves rapidly, and users should:
- Combine this data with current threat intelligence feeds
- Verify IoCs against live threat intelligence platforms
- Adapt detection queries to their specific environments
- Stay updated with latest security advisories

### Contact

For questions, issues, or contributions:
- **Author**: AYI-NEDJIMI
- **Repository**: https://huggingface.co/datasets/AYI-NEDJIMI/threat-intelligence

### License

This dataset is released under the Apache 2.0 License, allowing for both commercial and non-commercial use with proper attribution.

### Acknowledgments

This dataset synthesizes information from:
- MITRE ATT&CK Framework
- Public threat intelligence reports
- Security research community
- CISA, FBI, and international CERT advisories
- Cybersecurity vendors and researchers

---

## Dataset Statistics

- **Total Entries**: 200+
- **IoC Entries**: 60+
- **MITRE ATT&CK Techniques**: 30+
- **APT Groups**: 18+
- **Malware Families**: 15+
- **Threat Hunting Queries**: 12+
- **Languages**: 2 (EN/FR)
- **Bilingual Pairs**: 100+

## Quick Start

```python
from datasets import load_dataset

# Load the dataset
dataset = load_dataset("AYI-NEDJIMI/threat-intelligence")

# Filter by category
apt_groups = dataset.filter(lambda x: x['category'] == 'apt_group')

# Filter by language
english_data = dataset.filter(lambda x: x['language'] == 'en')

# Search by tags
ransomware_data = dataset.filter(lambda x: 'ransomware' in x['tags'])
```

## Dataset Versions

- **v1.0** (Current): Initial release with 200+ entries covering IoCs, TTPs, APT groups, malware families, and threat hunting queries in EN/FR
