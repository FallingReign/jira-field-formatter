import IssuesApi from '../src/api/issues.js';
import createMockClient from './helpers/mockClient.js';
import CacheManager from '../src/core/cache/CacheManager.js';

describe('IssuesApi.buildPayload (unit)', () => {
  test('legacy signature uses injected CacheManager and returns cached value', async () => {
    const cache = new CacheManager({ maxSize: 10, defaultTTL: 0 });
    const issuesApi = new IssuesApi();
    issuesApi._cache = cache;

    cache.set('payload:PROJ:Bug', { summary: 'Test' });
    const result = await issuesApi.buildPayload({ summary: 'Test' }, { project: 'PROJ', issueType: 'Bug' });
    expect(result).toEqual({ summary: 'Test' });
    expect(cache.has('payload:PROJ:Bug')).toBe(true);
  });

  test('enhanced signature delegates to payloadBuilder (mocked client) - smoke', async () => {
    const mockClient = createMockClient({
      get: {
        'issue/createmeta/PROJ/issuetypes/Bug': { ok: true, json: async () => ({ values: [] }) }
      }
    });
    const issuesApi = new IssuesApi({ cacheOptions: { maxSize: 10, defaultTTL: 0 } });
    issuesApi.client = mockClient;

    const res = await issuesApi.buildPayload('PROJ', 'Bug', { summary: 'S' });
    expect(res).toHaveProperty('payload');
    expect(res).toHaveProperty('diagnostics');
  });
});
