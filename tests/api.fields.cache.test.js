import FieldsApi from '../src/api/fields.js';
import CacheManager from '../src/core/cache/CacheManager.js';

describe('FieldsApi cache integration', () => {
  let fieldsApi, cache;

  beforeEach(() => {
    cache = new CacheManager({ maxSize: 2, defaultTTL: 50 });
    fieldsApi = new FieldsApi();
    fieldsApi._cache = cache;
  });

  test('uses CacheManager for getAll caching', async () => {
    // Simulate getAll populates cache
    cache.set('list', [{ id: '1', name: 'Summary' }]);
    const result = await fieldsApi.getAll();
    expect(result).toEqual([{ id: '1', name: 'Summary' }]);
    expect(cache.has('list')).toBe(true);
  });

  test('cache respects TTL expiry', done => {
    cache.set('list', [{ id: '1', name: 'Summary' }], { ttl: 30 });
    setTimeout(() => {
      expect(cache.get('list')).toBeUndefined();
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
    cache.set('list', [{ id: '1', name: 'Summary' }]);
    await fieldsApi.getAll(); // hit
    cache.get('missing'); // miss
    const stats = cache.stats();
    expect(stats.hits).toBe(1);
    expect(stats.misses).toBe(1);
  });
});
