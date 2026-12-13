---
language:
- en
tags:
- cybersecurity
- oauth
- api-security
- graphql
- web-security
- ayinedjimi-consultants
- en
license: apache-2.0
task_categories:
- question-answering
- text-classification
pretty_name: OAuth & API Security (English)
size_categories:
- 1K<n<10K
authors:
- name: Ayi NEDJIMI
  url: https://ayinedjimi-consultants.fr/bio.html
source_datasets:
- original
---

# OAuth & API Security Dataset (EN)

Comprehensive English dataset covering OAuth 2.0 vulnerabilities, API attacks (OWASP API Top 10 2023), security controls, and Q&A pairs for training cybersecurity-specialized language models.

## Dataset Contents

| Category | Entries | Description |
|----------|---------|-------------|
| **OAuth 2.0 Vulnerabilities** | 20 | Authorization Code Interception, CSRF, PKCE bypass, JWT attacks, token leakage |
| **API Attacks** | 25 | BOLA, BFLA, BOPLA, SSRF, GraphQL DoS, gRPC injection, CORS exploitation |
| **Security Controls** | 20 | OAuth/mTLS/HMAC auth, RBAC/ABAC/ReBAC, rate limiting, WAF, API Gateway |
| **Question & Answers** | 80 | OAuth flows, JWT, GraphQL, CORS, rate limiting, security tools |

**Total: 145 detailed entries in English**

## Data Schema

```json
{
  "id": "OAUTH-001",
  "category": "oauth_vulnerability | api_attack | security_control | qa",
  "subcategory": "OAuth flow / OWASP category / topic",
  "name": "Vulnerability name or question",
  "description": "Detailed description in English",
  "details": "Attack steps or implementation",
  "impact": "Vulnerability impact",
  "code_example": "Code example (attack + remediation)",
  "mitigation": "Remediation measures",
  "severity": "CRITICAL | HIGH | MEDIUM | LOW",
  "cwe_id": "CWE-XXX",
  "language": "en",
  "source_url": "Source URL"
}
```

## Topic Coverage

### OAuth 2.0 / OpenID Connect Vulnerabilities
- Authorization Code Interception & PKCE bypass
- CSRF (missing state parameter)
- Open Redirect via redirect_uri manipulation
- Token leakage (Referer, localStorage, implicit flow)
- JWT Algorithm Confusion (none, HS256 vs RS256)
- JWT Key Injection (jku/jwk headers)
- ID Token replay, Refresh token rotation issues
- Scope escalation, Token sidejacking, Device code phishing
- SSRF via OAuth, Account takeover via linking
- Race conditions, Token exchange abuse, Metadata manipulation

### OWASP API Top 10 2023
- **API1** - BOLA (Broken Object Level Authorization)
- **API2** - Broken Authentication (JWT, API keys)
- **API3** - BOPLA (Mass Assignment + Data Exposure)
- **API4** - Unrestricted Resource Consumption
- **API5** - BFLA (Broken Function Level Authorization)
- **API6** - Business Logic Abuse
- **API7** - SSRF via API
- **API8** - Security Misconfiguration (CORS, errors)
- **API9** - Improper Inventory Management
- **API10** - Unsafe API Consumption

### Protocol-Specific Attacks
- **GraphQL**: Introspection, nested query DoS, field suggestions, batching, alias DoS, injection
- **REST**: HTTP verb tampering, parameter pollution, Content-Type manipulation
- **gRPC**: Protobuf injection, reflection abuse

## Usage

```python
from datasets import load_dataset

dataset = load_dataset("AYI-NEDJIMI/oauth-api-security-en")

# Filter by category
oauth_vulns = [r for r in dataset["train"] if r["category"] == "oauth_vulnerability"]
api_attacks = [r for r in dataset["train"] if r["category"] == "api_attack"]
qa_pairs = [r for r in dataset["train"] if r["category"] == "qa"]
```

## Reference Articles

This dataset is based on the expertise documented in the following articles:

- [API GraphQL & REST Attacks - Advanced Techniques](https://ayinedjimi-consultants.fr/articles/techniques-hacking/attaques-api-graphql-rest.html)
- [Modern SSRF - Advanced Exploitation Techniques](https://ayinedjimi-consultants.fr/articles/techniques-hacking/ssrf-moderne.html)
- [Deserialization & Gadgets - Chain Exploitation](https://ayinedjimi-consultants.fr/articles/techniques-hacking/deserialisation-gadgets.html)
- [Application Supply Chain - Software Chain Attacks](https://ayinedjimi-consultants.fr/articles/techniques-hacking/supply-chain-applicative.html)
- [OWASP Top 10 - Complete Web Vulnerability Guide](https://ayinedjimi-consultants.fr/articles/owasp-top-10.html)

## Author

**AYI-NEDJIMI Consultants** - Cybersecurity and digital transformation consulting firm.

- Website: [https://ayinedjimi-consultants.fr](https://ayinedjimi-consultants.fr)
- Specializations: Application Security, API Pentesting, Zero Trust Architecture, Compliance (GDPR, ISO 27001)

### Free Resources

Download our 8 free cybersecurity white papers:
[https://ayinedjimi-consultants.fr/ressources](https://ayinedjimi-consultants.fr/ressources)

1. OWASP Top 10 Guide for Developers
2. REST and GraphQL API Security
3. Zero Trust Architecture in Practice
4. OAuth 2.0 and OpenID Connect Security
5. Web Application Pentesting - Methodology
6. GDPR Compliance for Technical Teams
7. Microservices and Container Security
8. DevSecOps - Security Integration in CI/CD

### Complete Collection

Find all our cybersecurity datasets:
[https://huggingface.co/collections/AYI-NEDJIMI](https://huggingface.co/collections/AYI-NEDJIMI)

## License

MIT License - Free to use for cybersecurity research and education.

## Related Articles

- [Attaques API GraphQL & REST](https://ayinedjimi-consultants.fr/articles/techniques-hacking/attaques-api-graphql-rest.html)
- [SSRF Moderne](https://ayinedjimi-consultants.fr/articles/techniques-hacking/ssrf-moderne.html)
- [Désérialisation & Gadgets](https://ayinedjimi-consultants.fr/articles/techniques-hacking/deserialisation-gadgets.html)
- [Supply Chain Applicative](https://ayinedjimi-consultants.fr/articles/techniques-hacking/supply-chain-applicative.html)

## Free Cybersecurity Resources

- [Livre Blanc NIS 2](https://ayinedjimi-consultants.fr/livre-blanc-nis2.html)
- [Livre Blanc Sécurité Active Directory](https://ayinedjimi-consultants.fr/livre-blanc-securite-active-directory.html)
- [Livre Blanc Pentest Cloud AWS/Azure/GCP](https://ayinedjimi-consultants.fr/livre-blanc-pentest-cloud-aws-azure-gcp.html)
- [Livre Blanc Sécurité Kubernetes](https://ayinedjimi-consultants.fr/livre-blanc-securite-kubernetes.html)
- [Livre Blanc IA Cyberdéfense](https://ayinedjimi-consultants.fr/livre-blanc-ia-cyberdefense.html)
- [Livre Blanc Anatomie Ransomware](https://ayinedjimi-consultants.fr/livre-blanc-anatomie-attaque-ransomware.html)
- [Guide Sécurisation AD 2025](https://ayinedjimi-consultants.fr/guide-securisation-active-directory-2025.html)
- [Guide Tiering Model AD](https://ayinedjimi-consultants.fr/livres-blancs/tiering-model/)

## Part of the Collection

This dataset is part of the [Cybersecurity Datasets & Tools Collection](https://huggingface.co/collections/AYI-NEDJIMI/cybersecurity-datasets-and-tools-by-ayi-nedjimi-698e4b5777848dba76c8b169) by AYI-NEDJIMI Consultants.
