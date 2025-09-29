import IssuesApi from '../src/api/issues.js';
import CacheManager from '../src/core/cache/CacheManager.js';

describe('IssuesApi cache integration', () => {
  let issuesApi, cache;

  beforeEach(() => {
    cache = new CacheManager({ maxSize: 2, defaultTTL: 50 });
    issuesApi = new IssuesApi();
    issuesApi._cache = cache;
  });

  test('uses CacheManager for payload caching', async () => {
    // Simulate buildPayload populates cache
    cache.set('payload:PROJ:Bug', { summary: 'Test' });
    const result = await issuesApi.buildPayload({ summary: 'Test' }, { project: 'PROJ', issueType: 'Bug' });
    expect(result).toEqual({ summary: 'Test' });
    expect(cache.has('payload:PROJ:Bug')).toBe(true);
  });

  test('cache respects TTL expiry', done => {
    cache.set('payload:PROJ:Bug', { summary: 'Test' }, { ttl: 30 });
    setTimeout(() => {
      expect(cache.get('payload:PROJ:Bug')).toBeUndefined();
      done();
    }, 40);
  });

  test('cache evicts least recently used', () => {
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3); // Should evict 'a'
    expect(cache.has('a')).toBe(false);
    expect(cache.has('b')).toBe(true);
    expect(cache.has('c')).toBe(true);
  });

  test('cache hit/miss stats are tracked', async () => {
    cache.set('payload:PROJ:Bug', { summary: 'Test' });
    await issuesApi.buildPayload({ summary: 'Test' }, { project: 'PROJ', issueType: 'Bug' }); // hit
    cache.get('missing'); // miss
    const stats = cache.stats();
    expect(stats.hits).toBe(1);
    expect(stats.misses).toBe(1);
  });
});
