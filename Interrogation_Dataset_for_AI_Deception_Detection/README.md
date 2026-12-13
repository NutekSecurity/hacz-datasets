---
license: mit
task_categories:
- text-classification
language:
- en
tags:
- interrogation
- law
- enformenct
pretty_name: sunny thakur
size_categories:
- 1K<n<10K
---
# Interrogation Dataset for AI Deception Detection

Overview

This dataset is designed for training AI models in deception detection, behavioral analysis, and tactical decision-making during criminal interrogations. 

It contains 1600 entries (INT-0001 to INT-1600) in JSONL format, covering various criminal scenarios such as financial crimes, murder, fraud, burglary, physical assault, and molestation. 

The dataset reflects realistic law enforcement contexts across diverse global settings, incorporating cultural and behavioral nuances specific to each country.
# Purpose

The dataset enables AI systems to:
```sql
Identify culprits or genuine individuals based on verbal responses and body language cues.
Analyze interrogation tactics (basic, intermediate, advanced, and unconventional).
Understand country-specific behavioral patterns in high-stakes scenarios.
Enhance decision-making in cybersecurity and law enforcement applications.
```
# Dataset Structure

Each entry in the JSONL file (interrogation_dataset.jsonl) contains the following fields:
```sql
id: Unique identifier for the interrogation entry (e.g., "INT-0001").
question: The question posed by the interrogator, tailored to the specific crime and context.
answer: The suspect's response, reflecting varied language styles (assertive, evasive, emotional, or cooperative).
description: Contextual details, including the interrogation tactic, setting, suspect's gender, tone, and cultural nuances.
cues: Body language observations (facial, hands, posture, legs) for behavioral analysis.
tag: Label indicating whether the suspect is a "culprit" or "genuine."
```
# Example Entry
```bash
{"id":"INT-1501","question":"Can you detail your activities on the day of the suspected embezzlement in Jakarta, including any financial transactions?","answer":"I was just paying bills and shopping for groceries online, nothing special.","description":"Basic tactic: Alibi verification in an Indonesian financial crime case. Setting: humid police station, smell of street food. Male suspect, cooperative tone, reflecting Jakarta’s bustling culture.","cues":{"facial":"Steady eye contact, slight nod","hands":"Resting on table, relaxed","posture":"Upright, leaning forward","legs":"Still, feet flat on tiled floor"},"tag":"genuine"}
```
Dataset Characteristics
```
Size: 1600 entries.
Format: JSONL (JSON Lines).
Crimes Covered: Financial crimes, murder, fraud, burglary, physical assault, molestation.
Geographic Diversity: Scenarios span cities like Hong Kong, Cape Town, Buenos Aires, Istanbul, Mumbai, Sydney, Lisbon, Dubai, Jakarta, Cairo, Shanghai, London, Mexico City, São Paulo, Kuala Lumpur, Berlin, Nairobi, and more.
Interrogation Tactics: Basic (alibi checks), intermediate (probing involvement), advanced (confrontational or conspiracy probes), and unconventional (psychological or feigned empathy).
Cultural Nuances: Reflects country-specific behaviors, settings, and language styles (e.g., reserved politeness in Lisbon, vibrant energy in Mexico City).
Body Language: Detailed cues from face to toe for training in non-verbal deception detection.
```
# Usage
This dataset is suitable for:
```java
Machine Learning: Training models for deception detection and behavioral analysis using verbal and non-verbal cues.
Natural Language Processing (NLP): Analyzing suspect responses for sentiment, intent, and deception patterns.
Behavioral Analysis: Studying body language cues in high-stakes interrogations.
Cybersecurity Applications: Enhancing AI-driven investigative tools for law enforcement and fraud detection.
```
# Example Use Case
```SQL
import json

# Load dataset
with open('interrogation_dataset.jsonl', 'r') as file:
    data = [json.loads(line) for line in file]

# Example: Extract entries for training a deception detection model
culprit_data = [entry for entry in data if entry['tag'] == 'culprit']
genuine_data = [entry for entry in data if entry['tag'] == 'genuine']
```
# Installation
```
Download the interrogation_dataset.jsonl file.
Ensure you have a JSONL-compatible parser (e.g., Python's json library).
Use the dataset in your preferred machine learning or data analysis framework.
```
# Requirements
```

Python 3.x or any JSONL-compatible environment.
Libraries: json, pandas (optional for data manipulation), or ML frameworks like TensorFlow, PyTorch, or scikit-learn for model training.
```
# License
```SQL
This dataset is licensed under the MIT License. You are free to use, modify, and distribute the dataset for research or commercial purposes, provided you include appropriate attribution.
Citation
If you use this dataset in your research or application, please cite:
Interrogation Dataset for AI Deception Detection -SUNNY THAKUR
```
# Contact

For questions or contributions, contact the SUNNY48445@GMAIL.COM.
# Acknowledgments
This dataset was created to advance AI-driven solutions for law enforcement and cybersecurity, with a focus on ethical and culturally sensitive interrogation analysis.