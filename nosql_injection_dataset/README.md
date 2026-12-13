---
license: mit
language:
- en
tags:
- cyber security
- web payloads
pretty_name: sunny thakur
size_categories:
- n<1K
---
# NoSQL Injection Payload Dataset
# Overview
This dataset contains 660 unique NoSQL injection payloads, crafted to support AI training for offensive security, penetration testing, and vulnerability research. It targets multiple NoSQL databases, including MongoDB, Cassandra, CouchDB, Redis, and DynamoDB, covering a wide range of attack vectors and exploitation techniques. 

The payloads are designed to simulate real-world attack scenarios, enabling robust testing and model development for detecting and mitigating NoSQL injection vulnerabilities.

# Dataset Details
```java
Total Payloads: 660
File Format: JSONL (JSON Lines)
File Names:
nosql_injection_dataset.jsonl


Databases Targeted:
MongoDB
Cassandra
CouchDB
Redis
DynamoDB


Attack Types:
Operator (e.g., $regex, $in, $ne)
Boolean (e.g., blind boolean injections)
JavaScript (e.g., $where, map-reduce functions)
Syntax (e.g., CQL query manipulation)
Command (e.g., Redis Lua scripts)


Injection Points:
URL (Query Parameters)
JSON Body (POST Body)
Command Input


Expected Outcomes:
Data Leakage
Authentication Bypass
Denial of Service (DoS)
Data Modification
Field Enumeration

```

# Dataset Structure
Each payload is represented as a JSONL entry with the following fields:
```
payload: The injection string or object used to exploit the database.
attack_type: The type of attack (Operator, Boolean, JavaScript, Syntax, Command).
target_component: The component targeted (URL, JSON Body, Command).
expected_outcome: The intended result of the attack (e.g., Data Leakage).
injection_point: Where the payload is injected (Query Parameter, POST Body, Command Input).
description: A brief explanation of the payload’s purpose and mechanism.
database: The target NoSQL database (MongoDB, Cassandra, CouchDB, Redis, DynamoDB).
```
Example Entry
```sql
{"payload":"username[$regex]=^a.*z$&password[$ne]=null","attack_type":"Operator","target_component":"URL","expected_outcome":"Data Leakage","injection_point":"Query Parameter","description":"MongoDB: Uses $regex to match usernames starting with 'a' and ending with 'z', bypassing password.","database":"MongoDB"}
```
# Usage
This dataset is intended for:
```sql
AI Training: Train machine learning models to detect and classify NoSQL injection attacks.
Penetration Testing: Simulate real-world NoSQL injection scenarios in controlled environments.
Vulnerability Research: Analyze NoSQL database weaknesses and develop mitigation strategies.
Red Team Operations: Enhance offensive security tactics for testing NoSQL-based applications.
```
Example Use Case

# Training an AI Model:
```
Parse the JSONL files using a scripting language (e.g., Python with json library).
Extract payloads and metadata for feature engineering.
Train a model to classify payloads by attack type, database, or outcome.
Validate the model against a test set of NoSQL queries.
```

# Penetration Testing:
```
Select payloads relevant to the target database (e.g., MongoDB or DynamoDB).
Inject payloads into application inputs (e.g., URL parameters or POST requests).
Monitor responses for signs of data leakage, authentication bypass, or system disruption.
```


# Ethical Considerations
```
Responsible Use: This dataset is provided for defensive and research purposes only. Do not use these payloads against systems without explicit authorization.
Legal Compliance: Ensure compliance with all applicable laws and regulations, including obtaining written permission before testing systems.
Controlled Environments: Use these payloads in isolated, controlled environments (e.g., lab setups or authorized test systems) to avoid unintended harm.
Data Privacy: Be cautious of sensitive data exposure when testing, and sanitize outputs to prevent accidental leakage.
```
# Installation and Dependencies
No specific dependencies are required to use the dataset. To process the JSONL files, you can use:
```
Python: Libraries like json or pandas for parsing and analysis.
Node.js: Libraries like fs or jsonl-parse for handling JSONL files.
Command Line: Tools like jq for querying and filtering JSONL data.
```
Example Python Code to Parse Dataset
```python
import json

with open('nosql_injection_dataset.jsonl', 'r') as file:
    for line in file:
        payload = json.loads(line.strip())
        print(f"Payload: {payload['payload']}, Database: {payload['database']}")
```
# Contributing
Contributions to expand the dataset or improve its quality are welcome. Please submit pull requests with:
```
New payloads targeting additional NoSQL databases or attack vectors.
Detailed descriptions and metadata for each payload.
Validation of payloads in controlled environments to ensure accuracy.
```
# License
This dataset is licensed under the MIT License. See the LICENSE file for details.
# Contact
For questions or feedback, contact the dataset maintainers at sunny48445@gmail.com.

# Acknowledgments

Inspired by resources like PayloadsAllTheThings and OWASP NoSQL injection guidelines.
Developed for AI-driven cybersecurity research and red team operations.
