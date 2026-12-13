---
license: mit
language:
- en
tags:
- phishing
- cybersecurity's
pretty_name: sunny thakur
size_categories:
- 1K<n<10K
---
# Phishing Link Pattern Dataset
# Overview
This dataset provides a comprehensive collection of URLs labeled as either legitimate or phishing, designed for machine learning, cybersecurity analysis, and penetration testing. It includes 1000 entries (IDs 1–1000) covering popular brands across multiple top-level domains (TLDs) such as .es, .de, and .co.uk. 

The dataset captures advanced features like domain entropy, subdomain count, and suspicious keywords to aid in phishing detection model development.
 
 # Dataset Description
The dataset is stored in JSONL (JSON Lines) format, where each line is a valid JSON object representing a URL with its features and label. 

It includes both legitimate URLs from well-known brands (e.g., Amazon, PayPal, Zalando) and phishing URLs with tactics like domain misspellings, suspicious paths, and query parameters.
# Key Details
```sql
Size: 1000 entries (IDs 1–1000)
Format: JSONL (phishing_dataset.jsonl)
Labels: legitimate or phishing
TLDs Covered: .es (Spain), .de (Germany), .co.uk (UK)
Brands: Amazon, PayPal, eBay, Netflix, Microsoft, Apple, Facebook, Twitter, LinkedIn, Dropbox, Wells Fargo, Chase, American Express, Zalando, Fnac, PC Componentes, Otto, MediaMarkt, Lidl, ASOS, Argos, John Lewis, and more.
```
# Schema
Each JSON object contains the following fields:
```java
id: Unique identifier (integer, 1–1000)
url: Full URL (string)
protocol: Protocol used (e.g., http, https)
domain: Domain name (string)
subdomain_count: Number of subdomains (integer)
tld: Top-level domain (string)
path: URL path (string, none if absent)
query_params: Query parameters (string, none if absent)
url_length: Length of the URL (integer)
special_chars: Special characters in the URL (string, none if absent)
suspicious_keywords: List of suspicious keywords (e.g., login, verify, misspellings)
domain_entropy: Shannon entropy of the domain (float)
has_ip_address: Whether the URL contains an IP address (boolean)
label: Classification (legitimate or phishing)
description: Brief description of the URL (string)
```
```java
Example Entry
{
  "id": 1,
  "url": "https://www.amazon.com",
  "protocol": "https",
  "domain": "amazon.com",
  "subdomain_count": 1,
  "tld": "com",
  "path": "none",
  "query_params": "none",
  "url_length": 22,
  "special_chars": "none",
  "suspicious_keywords": [],
  "domain_entropy": 2.85,
  "has_ip_address": false,
  "label": "legitimate",
  "description": "Official Amazon US website"
}
```
# Usage

This dataset is ideal for:
```
Machine Learning: Train models (e.g., logistic regression, random forests, neural networks) for phishing URL detection using features like domain_entropy, suspicious_keywords, and url_length.
Cybersecurity Research: Analyze phishing tactics such as domain typosquatting, suspicious paths, and query parameters.
Penetration Testing: Simulate phishing attacks or test detection systems.
```

Loading the Dataset:
```python
Use Python to load the JSONL file:
import json

dataset = []
with open('Phishing_Link_Pattern_Dataset.jsonl', 'r') as file:
    for line in file:
        dataset.append(json.loads(line))

# Example: Print first entry
print(dataset[0])
```
Feature Engineering

Domain Entropy: Higher entropy may indicate phishing due to random or obfuscated domains.
Suspicious Keywords: Keywords like login, verify, or brand misspellings (e.g., 4mazon) are strong phishing indicators.
URL Length: Phishing URLs often have longer lengths due to added paths or query parameters.

# 
Installation
No installation is required. Download the phishing_dataset.jsonl file and use it with your preferred data processing tools (e.g., Python with pandas, scikit-learn).

# Requirements
```java

Python 3.6+ (for JSONL processing)
Optional: pandas, scikit-learn, numpy for ML tasks
Optional: math or numpy for entropy calculations
```
# License


This dataset is licensed under the MIT License. You are free to use, modify, and distribute it, provided the original source is credited.

# Contributing

Contributions are welcome! Please submit pull requests or issues to improve the dataset, add new entries, or enhance features. 
Contact the maintainer for large-scale additions.

# Maintainer
```sql
Created by sunny thakur .
```
 # Acknowledgments
```
Inspired by real-world phishing tactics and legitimate brand URLs.
Designed for cybersecurity and machine learning communities.
```