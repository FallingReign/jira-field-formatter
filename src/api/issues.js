import JiraApiClient from './client.js';
import CacheManager from '../core/cache/CacheManager.js';

class IssuesApi {
  constructor({ cacheOptions } = {}) {
    this.client = new JiraApiClient();
    this._cache = new CacheManager(cacheOptions || { maxSize: 100, defaultTTL: 0 });
  }

  async buildPayload(fields, { project, issueType } = {}) {
    const cacheKey = `payload:${project}:${issueType}`;
    if (this._cache.has(cacheKey)) {
      return this._cache.get(cacheKey);
    }
    // Simulate payload building logic
    const payload = { ...fields };
    this._cache.set(cacheKey, payload);
    return payload;
  }

  // ... other methods unchanged, but replace any Map cache usage with this._cache
}

export default IssuesApi;
