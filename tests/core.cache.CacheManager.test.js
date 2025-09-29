import CacheManager from '../src/core/cache/CacheManager.js';

describe('CacheManager', () => {
  let cache;

  beforeEach(() => {
    cache = new CacheManager({ maxSize: 3, defaultTTL: 100 });
  });

  test('set and get values', () => {
    cache.set('a', 1);
    expect(cache.get('a')).toBe(1);
  });

  test('delete removes values', () => {
    cache.set('b', 2);
    cache.delete('b');
    expect(cache.get('b')).toBeUndefined();
  });

  test('clear empties cache', () => {
    cache.set('a', 1);
    cache.set('b', 2);
    cache.clear();
    expect(cache.size()).toBe(0);
  });

  test('size and keys reflect cache state', () => {
    cache.set('a', 1);
    cache.set('b', 2);
    expect(cache.size()).toBe(2);
    expect(cache.keys().sort()).toEqual(['a', 'b']);
  });

  test('has returns true for present keys', () => {
    cache.set('c', 3);
    expect(cache.has('c')).toBe(true);
    expect(cache.has('missing')).toBe(false);
  });

  test('TTL expires entries', done => {
    cache.set('x', 42, { ttl: 50 });
    setTimeout(() => {
      expect(cache.get('x')).toBeUndefined();
      done();
    }, 60);
  });

  test('evicts least recently used when maxSize exceeded', () => {
    cache.set('a', 1);
    cache.set('b', 2);
    cache.set('c', 3);
    cache.set('d', 4); // Should evict 'a'
    expect(cache.has('a')).toBe(false);
    expect(cache.has('d')).toBe(true);
    expect(cache.size()).toBe(3);
  });

  test('hit/miss stats are tracked', () => {
    cache.set('a', 1);
    cache.get('a'); // hit
    cache.get('missing'); // miss
    const stats = cache.stats();
    expect(stats.hits).toBe(1);
    expect(stats.misses).toBe(1);
  });

  test('set overwrites value and resets TTL', done => {
    cache.set('a', 1, { ttl: 50 });
    cache.set('a', 2, { ttl: 100 });
    setTimeout(() => {
      expect(cache.get('a')).toBe(2);
      done();
    }, 60);
  });
});
