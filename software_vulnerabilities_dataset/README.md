---
license: mit
language:
- en
tags:
- cybersecurity
- programming
pretty_name: sunny thakur
size_categories:
- 1K<n<10K
---

# Cybersecurity Vulnerabilities Dataset


# Overview
This dataset, vulnerabilities.jsonl, is a comprehensive collection of 1000 common software vulnerabilities across multiple programming languages, designed for use in cybersecurity research, penetration testing, and secure coding education. 

Each entry details a specific vulnerability, including its type, description, code snippet, exploitation techniques, and mitigation strategies. 

The dataset is structured in JSON Lines (JSONL) format for easy parsing and integration into automated tools or workflows.
# Dataset Structure
The dataset contains 1000 entries, each representing a unique vulnerability, identified by vuln-001 to vuln-1000. Each entry is a JSON object with the following fields:
```
id: Unique identifier for the vulnerability (e.g., vuln-001).
language: The programming language or framework associated with the vulnerability (e.g., Node.js, Python, Java).
vulnerability_type: The type of vulnerability (e.g., Cross-Site Scripting, SQL Injection, Insecure Deserialization).
description: A brief explanation of the vulnerability.
code_snippet: An example of vulnerable code demonstrating the issue.
exploitation_techniques: Methods an attacker might use to exploit the vulnerability.
mitigation: Recommended strategies or code changes to prevent or mitigate the vulnerability.
```
# Example Entry
```python
{
  "id": "vuln-001",
  "language": "JavaScript",
  "vulnerability_type": "Cross-Site Scripting (XSS)",
  "description": "Unsanitized user input reflected in HTML output.",
  "code_snippet": "res.write('<div>' + req.query.input + '</div>');",
  "exploitation_techniques": "Inject malicious scripts via user input.",
  "mitigation": "Sanitize input: res.write('<div>' + sanitize(req.query.input) + '</div>');"
}
```

# Supported Languages
The dataset covers vulnerabilities in the following programming languages and frameworks:
```javascript
Node.js
Python
Java
PHP
Ruby
Go
C# (.NET)
Kotlin
Scala
Rust
Elixir
Perl
```
# Vulnerability Categories
The dataset includes a wide range of vulnerability types, such as:
```python
Cross-Site Scripting (XSS)
SQL Injection
Insecure Deserialization
Server-Side Request Forgery (SSRF)
Insecure Redirects
Insecure File Upload
Command Injection
Insecure Regular Expression (ReDoS)
Insecure HTTP Headers
Insecure CSRF Token Handling
Insecure Session Storage
Insecure Random Token Lifetime
Insecure API Key Exposure
Insecure Password Storage
Insecure CORS Configuration
Insecure Dependency Management
Insecure HTTP Methods
Insecure Output Encoding
Insecure Session Regeneration
Insecure Token Validation
```
# Usage
This dataset is intended for:
```
Penetration Testers: To understand and simulate real-world vulnerabilities in various languages.
Developers: To learn secure coding practices and avoid common pitfalls.
Security Researchers: To analyze vulnerability patterns and develop detection tools.
Educators: To teach secure coding and cybersecurity concepts.
```
Parsing the Dataset
The JSONL format allows each line to be parsed independently as a JSON object. Example in Python:
```python
import json

with open('vulnerabilities.jsonl', 'r') as file:
    for line in file:
        vulnerability = json.loads(line.strip())
        print(vulnerability['id'], vulnerability['vulnerability_type'])
```
# Integration

The dataset can be integrated into:
```python
Static Analysis Tools: To identify vulnerable code patterns.
Training Models: For machine learning-based vulnerability detection.
Documentation: For creating secure coding guidelines or training materials.
```
# Security Considerations
```python
Do Not Use in Production: The code snippets are intentionally vulnerable and should only be used in controlled environments for testing or learning purposes.
Apply Mitigations: Always implement the recommended mitigations when addressing vulnerabilities in real-world applications.
Stay Updated: Regularly check for updates to dependencies and security practices, as new vulnerabilities may emerge.
```
# Contribution
Contributions to expand or refine the dataset are welcome. 

# New vulnerabilities with clear descriptions and mitigations.
Corrections to existing entries.
Additional languages or frameworks.

# License
This dataset is provided under the MIT License. See the LICENSE file  for details.
# Contact
For questions or feedback, contact the dataset maintainers via the project repository or email sunny48445@gmail.com