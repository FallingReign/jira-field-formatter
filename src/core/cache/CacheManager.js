class CacheManager {
  constructor({ maxSize = 1000, defaultTTL = 0 } = {}) {
    this._maxSize = maxSize;
    this._defaultTTL = defaultTTL;
    this._cache = new Map();
    this._order = [];
    this._timers = new Map();
    this._stats = { hits: 0, misses: 0 };
  }

  _evictIfNeeded() {
    while (this._order.length > this._maxSize) {
      const oldestKey = this._order.shift();
      this._cache.delete(oldestKey);
      if (this._timers.has(oldestKey)) {
        clearTimeout(this._timers.get(oldestKey));
        this._timers.delete(oldestKey);
      }
    }
  }

  set(key, value, { ttl } = {}) {
    if (this._cache.has(key)) {
      this._order = this._order.filter(k => k !== key);
    }
    this._cache.set(key, value);
    this._order.push(key);

    // TTL handling
    if (this._timers.has(key)) {
      clearTimeout(this._timers.get(key));
      this._timers.delete(key);
    }
    const effectiveTTL = typeof ttl === 'number' ? ttl : this._defaultTTL;
    if (effectiveTTL > 0) {
      const timer = setTimeout(() => {
        this.delete(key);
      }, effectiveTTL);
      this._timers.set(key, timer);
    }

    this._evictIfNeeded();
  }

  get(key) {
    if (!this._cache.has(key)) {
      this._stats.misses++;
      return undefined;
    }
    // LRU: move accessed key to end
    this._order = this._order.filter(k => k !== key);
    this._order.push(key);
    this._stats.hits++;
    return this._cache.get(key);
  }

  delete(key) {
    if (this._cache.has(key)) {
      this._cache.delete(key);
      this._order = this._order.filter(k => k !== key);
      if (this._timers.has(key)) {
        clearTimeout(this._timers.get(key));
        this._timers.delete(key);
      }
    }
  }

  clear() {
    for (const key of this._cache.keys()) {
      this.delete(key);
    }
  }

  size() {
    return this._cache.size;
  }

  keys() {
    return Array.from(this._cache.keys());
  }

  has(key) {
    return this._cache.has(key);
  }

  stats() {
    return { ...this._stats };
  }
}

export default CacheManager;
