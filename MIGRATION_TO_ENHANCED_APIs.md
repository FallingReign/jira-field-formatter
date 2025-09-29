# Migration Guide: From Facades to Enhanced APIs

This guide helps you migrate from the facade pattern to the new enhanced API pattern, which provides all the same functionality in a simpler, more direct interface.

## Why Enhanced APIs?

Based on user feedback, we learned that:
- Users preferred importing API classes directly (`FieldsApi`, `IssuesApi`, `UsersApi`)
- Facades added complexity without clear benefit
- Key functionality was missing from facades (issue type resolution, user lookup)
- Enhanced APIs provide the same power with better developer experience

## Migration Overview

### Before (Facade Pattern)
```javascript
import { Fields, Issues, Users } from 'jira-field-formatter';

// Fields facade had limited methods
const formatted = await Fields.formatValue({ fieldNameOrId: 'Summary', value: 'Fix bug', projectKey: 'PROJ', issueType: 'Bug' });
const payload = await Issues.buildPayload({ projectKey: 'PROJ', issueType: 'Bug', values: {...} });

// Missing functionality - had to use raw APIs
import { FieldsApi } from 'jira-field-formatter';
const fieldsApi = new FieldsApi();
const issueTypeId = await fieldsApi.resolveIssueTypeId('Bug', 'PROJ');
```

### After (Enhanced API Pattern)
```javascript
import { FieldsApi, IssuesApi, UsersApi } from 'jira-field-formatter';

// Single API class with all functionality
const fieldsApi = new FieldsApi();
const issuesApi = new IssuesApi();
const usersApi = new UsersApi();

// All methods available directly
const formatted = await fieldsApi.formatValue('Summary', 'Fix bug', 'PROJ', 'Bug');
const payload = await issuesApi.buildPayload('PROJ', 'Bug', {...});
const issueTypeId = await fieldsApi.resolveIssueTypeId('Bug', 'PROJ');
```

## Detailed Migration Map

### Fields Operations

| Old Facade | New Enhanced API |
|------------|------------------|
| `Fields.formatValue({ fieldNameOrId, value, projectKey, issueType, client })` | `fieldsApi.formatValue(fieldNameOrId, value, projectKey, issueType, caseInsensitive, client)` |
| `Fields.formatValues({ values, projectKey, issueType, options, client })` | `fieldsApi.formatValues(values, projectKey, issueType, options, client)` |
| `Fields.findField({ fieldNameOrId, projectKey, issueType, client })` | `fieldsApi.findField(fieldNameOrId, projectKey, issueType, caseInsensitive, forceRefresh, client)` |
| `Fields.isRequired({ fieldNameOrId, projectKey, issueType, client })` | `fieldsApi.isRequired(fieldNameOrId, projectKey, issueType, caseInsensitive, client)` |
| `resolveIssueTypeId(issueType, projectKey, logger)` *(separate function)* | `fieldsApi.resolveIssueTypeId(issueType, projectKey, logger)` |

### Issues Operations

| Old Facade | New Enhanced API |
|------------|------------------|
| `Issues.buildPayload({ projectKey, issueType, values, options, client })` | `issuesApi.buildPayload(projectKey, issueType, values, options, client)` |
| `Issues.create(payload, { client })` | `issuesApi.create(payload, { client })` |
| `Issues.createMany(payloads, { client })` | `issuesApi.createMany(payloads, { client })` |
| ❌ *Not available* | `issuesApi.buildAndCreate(projectKey, issueType, values, options, client)` *(new!)* |

### Users Operations

| Old Facade | New Enhanced API |
|------------|------------------|
| `Users.search()` *(skeleton)* | `usersApi.search(query, options, logger)` |
| `Users.get()` *(skeleton)* | `usersApi.get(username, logger)` |
| ❌ *Not available* | `usersApi.findUser(username, logger)` |
| ❌ *Not available* | `usersApi.exists(username, logger)` |
| ❌ *Not available* | `usersApi.getByEmail(email, logger)` |
| ❌ *Not available* | `usersApi.findMany(usernames, logger)` |

## Step-by-Step Migration

### Step 1: Update Imports
```javascript
// Old
import { Fields, Issues, Users } from 'jira-field-formatter';

// New
import { FieldsApi, IssuesApi, UsersApi } from 'jira-field-formatter';
```

### Step 2: Create API Instances
```javascript
// New - create instances
const fieldsApi = new FieldsApi();
const issuesApi = new IssuesApi();
const usersApi = new UsersApi();
```

### Step 3: Update Method Calls

#### Fields Migration Example
```javascript
// Old facade style (object parameters)
const result = await Fields.formatValue({
  fieldNameOrId: 'Summary',
  value: 'Fix bug',
  projectKey: 'PROJ', 
  issueType: 'Bug',
  caseInsensitive: true,
  client: myClient
});

// New API style (positional parameters)
const result = await fieldsApi.formatValue(
  'Summary',        // fieldNameOrId
  'Fix bug',        // value
  'PROJ',           // projectKey
  'Bug',            // issueType
  true,             // caseInsensitive
  myClient          // client
);
```

#### Issues Migration Example
```javascript
// Old facade style
const payloadResult = await Issues.buildPayload({
  projectKey: 'PROJ',
  issueType: 'Bug', 
  values: rawData,
  options: { omitEmpty: true },
  client: myClient
});

// New API style
const payloadResult = await issuesApi.buildPayload(
  'PROJ',           // projectKey
  'Bug',            // issueType
  rawData,          // values
  { omitEmpty: true }, // options
  myClient          // client
);
```

### Step 4: Handle New Capabilities

The enhanced APIs provide functionality that wasn't available in facades:

```javascript
// Issue type resolution - now built into FieldsApi
const issueTypeId = await fieldsApi.resolveIssueTypeId('Bug', 'PROJ');

// User operations - now fully featured
const user = await usersApi.findUser('john.doe');
const userExists = await usersApi.exists('jane.smith');

// One-step issue creation
const createdIssue = await issuesApi.buildAndCreate('PROJ', 'Bug', rawData);
```

## Benefits After Migration

✅ **Single API per domain** - No confusion between facade vs API classes  
✅ **All functionality available** - No missing methods that force raw API usage  
✅ **Built-in caching** - Performance optimizations included  
✅ **Rich method signatures** - More control over behavior  
✅ **Enhanced return objects** - Better metadata and diagnostics  
✅ **Consistent patterns** - Same approach across all domains  

## Breaking Changes

### Parameter Style Change
- **Old**: Object parameters `{ fieldNameOrId, value, projectKey }`
- **New**: Positional parameters `(fieldNameOrId, value, projectKey)`

### Import Changes
- **Removed**: `Fields`, `Issues`, `Users` facade exports
- **New Primary**: `FieldsApi`, `IssuesApi`, `UsersApi` class exports

### Method Signature Changes
Some methods have different signatures for better performance and flexibility. See the detailed migration map above.

## Compatibility

The enhanced APIs are designed to be more powerful than the facades they replace. All facade functionality is available, plus additional features that were previously missing.

If you need help with migration or encounter issues, please file an issue with your specific use case.
