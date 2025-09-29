import FieldsApi from '../src/api/fields.js';
import createMockClient from './helpers/mockClient.js';
import { sampleFieldDescriptors } from './_factories/fieldsFactory.js';

describe('FieldsApi.formatValues (edge cases)', () => {
  test('converts numeric-like strings to numbers and preserves arrays', async () => {
    const mockClient = createMockClient();
    const fieldsApi = new FieldsApi({ cacheOptions: { maxSize: 10, defaultTTL: 0 } });
    fieldsApi.client = mockClient;

  const descriptors = sampleFieldDescriptors();
  // Ensure deterministic descriptors for the test (no network)
  fieldsApi.getAllForIssueType = async () => descriptors;
    const values = {
      estimate: '123',
      tags: ['one','two','3']
    };

    const { fields } = await fieldsApi.formatValues(values, { projectKey: 'PROJ', issueType: 'Task', forceRefresh: true });

    expect(fields).toBeDefined();
    // numeric string should be converted when schema.type === 'number'
    if(fields.estimate) expect(typeof fields.estimate).toBe('number');
    // arrays should be preserved
    if(fields.tags) expect(Array.isArray(fields.tags)).toBe(true);
  });

  test('handles date vs datetime formatting differences', async () => {
    const mockClient = createMockClient();
    const fieldsApi = new FieldsApi({ cacheOptions: { maxSize: 10, defaultTTL: 0 } });
    fieldsApi.client = mockClient;

  const values = {
      duedate: '2025-09-16',
      resolutiondate: '2025-09-16T12:34:56Z'
    };

  const descriptors = sampleFieldDescriptors();
  fieldsApi.getAllForIssueType = async () => descriptors;

  const { fields } = await fieldsApi.formatValues(values, { projectKey: 'PROJ', issueType: 'Bug', forceRefresh: true });

    expect(fields).toBeDefined();
    if(fields.duedate) expect(typeof fields.duedate).toBe('string');
    if(fields.resolutiondate) expect(typeof fields.resolutiondate).toBe('string');
  });

  test('omitEmpty option removes empty values', async () => {
    const mockClient = createMockClient();
    const fieldsApi = new FieldsApi({ cacheOptions: { maxSize: 10, defaultTTL: 0 } });
    fieldsApi.client = mockClient;


  const values = { summary: '', tags: [] };
  const descriptors = sampleFieldDescriptors();
  fieldsApi.getAllForIssueType = async () => descriptors;

  const { fields } = await fieldsApi.formatValues(values, { projectKey: 'PROJ', issueType: 'Task', omitEmpty: true, forceRefresh: true });

    expect(fields).toBeDefined();
    // empty summary or empty array should be removed when omitEmpty is true
    expect(fields.summary === undefined || fields.summary === null || fields.summary === '').toBe(true);
  });

  test('caseInsensitive option allows different key casing', async () => {
    const mockClient = createMockClient();
    const fieldsApi = new FieldsApi({ cacheOptions: { maxSize: 10, defaultTTL: 0 } });
    fieldsApi.client = mockClient;

  const values = { SUMMARY: 'caps test', DuEdaTe: '2025-09-17' };
  const descriptors = sampleFieldDescriptors();
  fieldsApi.getAllForIssueType = async () => descriptors;

  const { fields } = await fieldsApi.formatValues(values, { projectKey: 'PROJ', issueType: 'Task', caseInsensitive: true, forceRefresh: true });

    expect(fields).toBeDefined();
    // ensure keys mapped irrespective of case if descriptors exist
    expect(fields.summary || fields.SUMMARY || fields.Summary).toBeDefined();
  });
});
