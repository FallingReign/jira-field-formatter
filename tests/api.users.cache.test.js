import UsersApi from '../src/api/users.js';
import CacheManager from '../src/core/cache/CacheManager.js';

describe('UsersApi cache integration', () => {
  let usersApi, cache;

  beforeEach(() => {
    cache = new CacheManager({ maxSize: 2, defaultTTL: 50 });
    usersApi = new UsersApi();
    usersApi._cache = cache;
  });

  test('uses CacheManager for user caching', async () => {
    // Simulate get populates cache
    cache.set('user:john', { key: 'john', name: 'John Doe' });
    const result = await usersApi.get('john');
    expect(result).toEqual({ key: 'john', name: 'John Doe' });
    expect(cache.has('user:john')).toBe(true);
  });

  test('cache respects TTL expiry', done => {
    cache.set('user:john', { key: 'john', name: 'John Doe' }, { ttl: 30 });
    setTimeout(() => {
      expect(cache.get('user:john')).toBeUndefined();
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
    cache.set('user:john', { key: 'john', name: 'John Doe' });
    await usersApi.get('john'); // hit
    cache.get('missing'); // miss
    const stats = cache.stats();
    expect(stats.hits).toBe(1);
    expect(stats.misses).toBe(1);
  });
});
