---
license: mit
task_categories:
- text-generation
language:
- en
tags:
- cybersecurity
- forensic
- tool
pretty_name: sunnythakur
size_categories:
- n<1K
---
Forensic Toolkit Dataset
Overview

The Forensic Toolkit Dataset is a comprehensive collection of 300 digital forensics and incident response (DFIR) tools, designed for training AI models, supporting forensic investigations, and enhancing cybersecurity workflows. The dataset includes both mainstream and unconventional tools, covering disk imaging, memory analysis, network forensics, mobile forensics, cloud forensics, blockchain analysis, and AI-driven forensic techniques. Each entry provides detailed information about the tool's name, commands, usage, description, supported platforms, and official links, making it a valuable resource for forensic analysts, data scientists, and machine learning engineers.
Dataset Description

The dataset is provided in JSON Lines (JSONL) format, with each line representing a single tool as a JSON object. It is optimized for AI training, data analysis, and integration into forensic workflows.
Schema

Each entry contains the following fields:

    id: Sequential integer identifier (1–300).
    tool_name: Name of the forensic tool.
    commands: List of primary commands or usage syntax (if applicable; GUI-based tools noted).
    usage: Brief description of how the tool is used in forensic or incident response tasks.
    description: Detailed explanation of the tool’s purpose, capabilities, and forensic applications.
    link: URL to the tool’s official website or documentation (verified as of May 26, 2025).
    system: List of supported platforms (e.g., Linux, Windows, macOS, Android, iOS, Cloud).

Sample Entry
```
{
  "id": 1,
  "tool_name": "The Sleuth Kit (TSK)",
  "commands": ["fls -r -m / image.dd > bodyfile", "ils -e image.dd", "icat image.dd 12345 > output.file", "istat image.dd 12345"],
  "usage": "Analyze disk images to recover files, list file metadata, and create timelines.",
  "description": "Open-source collection of command-line tools for analyzing disk images and file systems (NTFS, FAT, ext). Enables recovery of deleted files, metadata examination, and timeline generation.",
  "link": "https://www.sleuthkit.org/sleuthkit/",
  "system": ["Linux", "Windows", "macOS"]
}
```
Dataset Structure

    Total Entries: 300
    Content Focus:
        Mainstream tools (e.g., The Sleuth Kit, FTK Imager).
        Unconventional tools (e.g., IoTSeeker, Chainalysis Reactor, DeepCase).
        Specialized areas: IoT, blockchain, cloud, mobile, and AI-driven forensics.

Purpose

The dataset is designed for:

    AI Training: Fine-tuning machine learning models for forensic tool recommendation, command generation, or artifact analysis.
    Forensic Analysis: Reference for forensic analysts to identify tools for specific investigative tasks.
    Cybersecurity Research: Supporting incident response, threat hunting, and vulnerability analysis.
    Education: Providing a structured resource for learning about DFIR tools and their applications.

Usage
Accessing the Dataset

    Download the JSONL files from the repository.
    Each file can be parsed using standard JSONL libraries (e.g., jsonlines in Python, jq in Linux).
    Combine files for a complete dataset or use individual segments as needed.

Example: Parsing with Python
```
import json

with open('forensic_toolkit_dataset_1_50.jsonl', 'r') as file:
    for line in file:
        tool = json.loads(line)
        print(f"Tool: {tool['tool_name']}, Supported Systems: {tool['system']}")
```
Applications

    AI Model Training: Use the dataset to train models for predicting tool usage based on forensic tasks or generating command sequences.
    Forensic Workflows: Query the dataset to select tools for specific platforms (e.g., Cloud, Android) or tasks (e.g., memory analysis).
    Data Analysis: Analyze tool distribution across platforms or forensic categories using data science tools (e.g., Pandas, R).

Contribution Guidelines

We welcome contributions to expand or refine the dataset. To contribute:

    Fork the repository.
    Add new tools or update existing entries in JSONL format, ensuring adherence to the schema.
    Verify links and platform compatibility as of the contribution date.
    Submit a pull request with a clear description of changes.
    Avoid duplicating tools from existing entries (check IDs 1–300).

Contribution Notes

    Ensure tools are forensically sound (preserve evidence integrity, court-admissible where applicable).
    Include unconventional or niche tools to maintain dataset diversity.
    Validate links and commands against official documentation.

License

This dataset is licensed under the MIT License. See the LICENSE file for details.
Acknowledgments

    Inspired by forensic toolkits and resources from ForensicArtifacts.com, SANS, and open-source communities.
    Thanks to contributors for identifying unique and unconventional DFIR tools.

Contact

For issues, suggestions, or inquiries, please open an issue on the repository or contact the maintainers at sunny48445@gmail.com