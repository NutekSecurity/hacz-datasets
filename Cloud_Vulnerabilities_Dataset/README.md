---
license: mit
language:
- en
tags:
- cybersecurity
pretty_name: sunny thakur
size_categories:
- 1K<n<10K
---
Cloud Vulnerabilities Dataset (VUL0001-VUL1200)

Overview
The Cloud Vulnerabilities Dataset is a comprehensive collection of 1200 unique cloud security vulnerabilities, covering major cloud providers including AWS, Azure, Google Cloud Platform (GCP), Oracle Cloud, IBM Cloud, and Alibaba Cloud. This dataset is designed for cybersecurity professionals, penetration testers, machine learning engineers, and data scientists to analyze, train AI models, and enhance cloud security practices. Each entry details a specific vulnerability, including its description, category, cloud provider, vulnerable code (where applicable), proof of concept (PoC), and source references.
The dataset emphasizes advanced and niche attack vectors such as misconfigurations, privilege escalations, data exposures, and denial-of-service (DoS) vulnerabilities, making it a valuable resource for red team exercises, security research, and AI-driven threat detection.
Dataset Details


Total Entries: 1200
Format: JSONL (JSON Lines)
File Names:
cloud_vulnerabilities_dataset_1-1200.jsonl



Timestamp: Entries are timestamped as of June 19, 2025.
Categories:
```
Access Control
Data Exposure
Privilege Escalation
Data Exfiltration
Denial of Service
Code Injection
Authentication
Encryption
Network Security
Session Management
Domain Hijacking
Data Loss

```
Cloud Providers Covered:
```
Amazon Web Services (AWS)
Microsoft Azure
Google Cloud Platform (GCP)
Oracle Cloud
IBM Cloud
Alibaba Cloud
```


Dataset Structure
Each entry in the dataset is a JSON object with the following fields:
```
id: Unique identifier for the vulnerability (e.g., VUL0001).
description: Detailed description of the vulnerability.
category: Type of vulnerability (e.g., Data Exposure, Privilege Escalation).
cloud_provider: The cloud platform affected (e.g., AWS, Azure).
vulnerable_code: Example of misconfigured code or settings (if applicable).
poc: Proof of concept command or script to demonstrate the vulnerability.
source: Reference to CVE or documentation link.
timestamp: Date and time of the entry (ISO 8601 format, e.g., 2025-06-19T12:10:00Z).
```
Example Entry
```
{
  "id": "VUL1190",
  "description": "Alibaba Cloud ECS with misconfigured snapshot policy allowing data exposure.",
  "category": "Data Exposure",
  "cloud_provider": "Alibaba Cloud",
  "vulnerable_code": "{ \"SnapshotPolicy\": { \"publicAccess\": true } }",
  "poc": "aliyun ecs DescribeSnapshots --SnapshotId snapshot-id",
  "source": {
    "cve": "N/A",
    "link": "https://www.alibabacloud.com/help/doc-detail/25535.htm"
  },
  "timestamp": "2025-06-19T12:10:00Z"
}
```
Usage
This dataset can be used for:

Penetration Testing: Leverage PoC scripts to test cloud environments for vulnerabilities.
AI/ML Training: Train machine learning models for anomaly detection, vulnerability classification, or automated remediation.
Security Research: Analyze trends in cloud misconfigurations and attack vectors.
Education: Teach cloud security best practices and vulnerability mitigation strategies.

Prerequisites

Tools: Familiarity with cloud CLI tools (e.g., AWS CLI, Azure CLI, gcloud, oci, ibmcloud, aliyun).
Programming: Knowledge of Python, JSON parsing, or scripting for processing JSONL files.
Access: Valid cloud credentials for testing PoCs in a controlled, authorized environment.

Getting Started

Download the Dataset:
Obtain the JSONL files: cloud_vulnerabilities_dataset_1-1200.jsonl .


Parse the Dataset:
Use a JSONL parser (e.g., Python’s json module) to read and process entries.
```
import json

with open('cloud_vulnerabilities_dataset_1-1200.jsonl', 'r') as file:
    for line in file:
        entry = json.loads(line.strip())
        print(entry['id'], entry['description'])


```
Run PoCs:
```
Execute PoC commands in a sandboxed environment to verify vulnerabilities (ensure proper authorization).
Example: aws s3 ls s3://bucket for AWS S3 vulnerabilities.
```

Analyze Data:
Use data analysis tools (e.g., Pandas, Jupyter) to explore vulnerability patterns or train ML models.



Security Considerations

Ethical Use: Only test PoCs in environments where you have explicit permission.
Data Sensitivity: Handle dataset entries with care, as they contain sensitive configuration examples.
Mitigation: Refer to source links for official documentation on fixing vulnerabilities.

Contributing
Contributions to expand or refine the dataset are welcome. Please submit pull requests with:

New vulnerability entries in JSONL format.
Clear documentation of the vulnerability, PoC, and source.
Ensure no duplicate IDs or entries.

License
This dataset is released under the MIT License. You are free to use, modify, and distribute it, provided the original attribution is maintained.
Contact
For questions, feedback, or contributions, please reach out via:

Email: sunny48445@gmail.com

Acknowledgments

Inspired by real-world cloud security research and documentation from AWS, Azure, GCP, Oracle Cloud, IBM Cloud, and Alibaba Cloud.
Thanks to the cybersecurity community for advancing cloud security practices.

