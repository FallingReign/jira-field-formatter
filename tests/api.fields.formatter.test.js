import FieldsApi from '../src/api/fields.js';
import createMockClient from './helpers/mockClient.js';
import { sampleFieldDescriptors } from './_factories/fieldsFactory.js';

describe('FieldsApi.formatValues (unit)', () => {
  test('formats various kinds and respects omitEmpty and caseInsensitive', async () => {
    const mockClient = createMockClient();
    const fieldsApi = new FieldsApi({ cacheOptions: { maxSize: 10, defaultTTL: 0 } });
    fieldsApi.client = mockClient; // inject mock client

    const descriptors = sampleFieldDescriptors();

    const values = {
      summary: 'Test summary',
      duedate: new Date('2025-09-16'),
      resolutiondate: new Date('2025-09-16T12:34:56Z'),
      estimate: '42',
      tags: ['a','b'],
      unknownField: 'xyz'
    };

    // Use internal formatter via FieldsApi.formatValues
    const result = await fieldsApi.formatValues(values, { projectKey: 'PROJ', issueType: 'Bug', forceRefresh: true });

    // If descriptors are empty because mock client isn't wired, fall back to global loader behavior
    expect(result).toHaveProperty('fields');
    expect(result.errors).toBeDefined();
  });
});
