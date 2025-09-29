# Jira Field Formatter

A toolkit for working with Jira Server/DC fields, issues, screens, users, and projects. Provides robust formatting, validation, and API integration for automation, migration, and developer tooling.

---

## Table of Contents

- [Features](#features)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [API Overview](#api-overview)
- [Usage Examples](#usage-examples)
- [Migration Guide](#migration-guide)
- [Development Workflow](#development-workflow)
- [Contributing](#contributing)
- [License](#license)

---

## Features

- **Enhanced API Classes:** Unified, feature-rich APIs for fields, issues, users, screens, projects, and diagnostics.
- **Field Formatting & Validation:** Format Jira field values for create/edit/view, with schema-aware validation.
- **Screen & Project Metadata:** Fetch and cache screen/project metadata for dynamic forms and automation.
- **Diagnostics & Caching:** Inspect, clear, and monitor API caches and performance.
- **Test-Driven Development:** All features developed using strict TDD workflow.

---

## Installation

```bash
npm install jira-field-formatter
```

---

## Quick Start

```js
import {
  FieldsApi,
  IssuesApi,
  UsersApi,
  ScreensApi,
  ProjectsApi,
  DiagnosticsApi
} from 'jira-field-formatter';

const fieldsApi = new FieldsApi();
const issuesApi = new IssuesApi();
const usersApi = new UsersApi();
const screensApi = new ScreensApi();
const projectsApi = new ProjectsApi();
const diagnosticsApi = new DiagnosticsApi({ fieldsApi, screensApi, usersApi, projectsApi });

// Example: List all projects
const projects = await projectsApi.list();

// Example: Format a field value for issue creation
const formatted = await fieldsApi.formatValue('duedate', '2025-09-12', { project: 'PROJ', issueType: 'Bug' });
```

---

## API Overview

### FieldsApi
- `getAll()`
- `getAllForIssueType(projectKey, issueTypeId)`
- `formatValue(fieldKey, value, opts)`
- `validateValue(fieldKey, value, opts)`

### IssuesApi
- `create(payload)`
- `buildPayload(fields, opts)`
- `validatePayload(payload)`

### UsersApi
- `search(query)`
- `get(userKey)`

### ScreensApi
- `getCreateMeta(projectKey, issueTypeId)`
- `getEditMeta(projectKey, issueTypeId)`
- `getViewMeta(projectKey, issueTypeId)`

### ProjectsApi
- `list()`
- `get(projectKey)`
- `getIssueTypes(projectKey)`

### DiagnosticsApi
- `getCacheMeta()`
- `clearCache(region?)`
- `getPerformanceMetrics()`

---

## Usage Examples

See `examples/` for real-world usage patterns:
- `examples/basic-usage.js`
- `examples/enhanced-api-usage.js`
- `examples/issue-service-usage.js`
- `examples/issue-type-resolution.js`

---

## Migration Guide

See `MIGRATION_TO_ENHANCED_APIs.md` for:
- Before/after code samples
- Migration steps for each API
- Troubleshooting common migration issues

---

## Development Workflow

This project uses a strict TDD workflow. See `.ai/AI_WORKFLOW.md` for process details.

---

## Contributing

- Follow the TDD and file hygiene requirements in `.ai/AI_WORKFLOW.md`.
- All architectural decisions are documented in `.ai/SYSTEM_OVERVIEW.md` and ADRs.

---

## License

MIT
