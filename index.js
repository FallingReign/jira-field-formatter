// Enhanced API classes - the primary public interface
// Each API class combines raw API functionality with high-level features
export { default as FieldsApi } from './src/api/fields.js';
export { default as IssuesApi } from './src/api/issues.js';
export { default as UsersApi } from './src/api/users.js';
export { default as JiraApiClient } from './src/api/client.js';

// Convenience exports for specific workflows
export { resolveIssueTypeId } from './src/api/index.js';

// Additional domain APIs (unchanged)
export { Projects } from './src/projects/index.js';
export { Screens } from './src/screens/index.js';
export { Diagnostics } from './src/diagnostics/index.js';

// No default export – intentional.
