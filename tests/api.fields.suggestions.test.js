import FieldsApi from '../src/api/fields.js';
import createMockClient from './helpers/mockClient.js';
import { sampleFieldDescriptors } from './_factories/fieldsFactory.js';

describe('FieldsApi suggestions', () => {
  test('suggestOnUnknown returns unknown keys and suggestions', async () => {
    const mockClient = createMockClient();
    const fieldsApi = new FieldsApi({ cacheOptions: { maxSize: 10, defaultTTL: 0 } });
    fieldsApi.client = mockClient;

    const descriptors = sampleFieldDescriptors();
    fieldsApi.getAllForIssueType = async () => descriptors;

    const values = { summry: 'typo', tagz: ['x'] };
    const res = await fieldsApi.formatValues(values, { projectKey: 'PROJ', issueType: 'Bug', suggestOnUnknown: true, forceRefresh: true });

    expect(res).toBeDefined();
    expect(Array.isArray(res.unknown)).toBe(true);
    expect(res.unknown.length).toBeGreaterThan(0);
    expect(Array.isArray(res.suggestions)).toBe(true);
    expect(res.suggestions.length).toBeGreaterThan(0);
    // Each suggestion item should contain input + suggestions array
    expect(res.suggestions[0]).toHaveProperty('input');
    expect(Array.isArray(res.suggestions[0].suggestions)).toBe(true);
  });
});
