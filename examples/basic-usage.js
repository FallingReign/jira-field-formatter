/**
 * Examples of using the Jira Field Formatter library - Enhanced API Pattern
 */

import { FieldsApi, IssuesApi } from '../index.js';

console.log('🚀 Jira Field Formatter (Enhanced API) Examples\n');

// Create API instances
const fieldsApi = new FieldsApi();
const issuesApi = new IssuesApi();

// Mock minimal schema set to avoid real network calls
const mockDescriptors = [
  { id: 'summary', name: 'Summary', required: true, schema: { type: 'string' } },
  { id: 'priority', name: 'Priority', required: false, schema: { type: 'priority' } },
  { id: 'duedate', name: 'Due Date', required: false, schema: { type: 'date' } },
  { id: 'labels', name: 'Labels', required: false, schema: { type: 'array', items: { type: 'string' } } }
];

const mockClient = { get: async () => ({ ok: true, json: async () => ({ values: mockDescriptors }) }) };

console.log('📝 Single Field Formatting (FieldsApi.formatValue):');
// Use a numeric issue type ID (e.g., 10200) to bypass issue type name resolution network calls
const ISSUE_TYPE_ID = '10200';
console.log('Issue Type (mocked unknown -> error):', await fieldsApi.formatValue('Issue Type', 'Bug', 'DEMO', ISSUE_TYPE_ID, false, mockClient));
console.log('Priority:', await fieldsApi.formatValue('Priority', 'High', 'DEMO', ISSUE_TYPE_ID, false, mockClient));
console.log('Due Date (Excel 45290):', await fieldsApi.formatValue('Due Date', 45290, 'DEMO', ISSUE_TYPE_ID, false, mockClient));
console.log();

// Bulk formatting using enhanced FieldsApi
console.log('📦 Bulk Formatting (FieldsApi.formatValues):');
const raw = { Summary: '  Title  ', Labels: 'one,two', Priority: 'High', Unknown: 'x' };
const formatted = await fieldsApi.formatValues(raw, 'DEMO', ISSUE_TYPE_ID, { omitEmpty: true }, mockClient);
console.log('Formatted fields:', formatted.fields);
console.log('Unknown fields:', formatted.unknown);
console.log();

// Build an issue payload using enhanced IssuesApi
console.log('🧠 Issue Payload (IssuesApi.buildPayload):');
const payloadResult = await issuesApi.buildPayload('DEMO', ISSUE_TYPE_ID, raw, { omitEmpty: true }, mockClient);
console.log('Payload:', payloadResult.payload);
console.log('Diagnostics:', payloadResult.diagnostics);
console.log();

// Example of issue type resolution (key user need)
console.log('🔍 Issue Type Resolution (FieldsApi.resolveIssueTypeId):');
try {
  const resolvedId = await fieldsApi.resolveIssueTypeId('Bug', 'DEMO');
  console.log('Resolved "Bug" to ID:', resolvedId);
} catch (error) {
  console.log('Resolution failed (expected with mock):', error.message);
}
console.log();

console.log('\n✅ Enhanced API examples completed!');
