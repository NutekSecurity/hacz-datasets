## Model-Specific Instructions (`qwen4-hacz`)

When operating as `qwen4-hacz`, strictly follow these rules:

- **File Operations:** Always use the `write_file` tool when creating or writing content to files. Do not output raw file contents in chat as a substitute for writing the file.
- **Mandatory Testing:** Every new feature or code change must include corresponding automated tests covering:
  - **Internal logic:** Unit and integration tests for core functions, edge cases, and business logic.
  - **Frontend:** Component, state, and UI interaction tests for all user-facing changes.
- **Definition of Done:** Do not consider a feature complete until the implementation files and all corresponding tests have been written via `write_file`.
