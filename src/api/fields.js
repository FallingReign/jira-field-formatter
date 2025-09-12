import JiraApiClient from './client.js';
import CacheManager from '../core/cache/CacheManager.js';

class FieldsApi {
  constructor({ cacheOptions } = {}) {
    this.client = new JiraApiClient();
    this._cache = new CacheManager(cacheOptions || { maxSize: 100, defaultTTL: 0 });
  }

  async getAll() {
    const cacheKey = 'list';
    if (this._cache.has(cacheKey)) {
      return this._cache.get(cacheKey);
    }
    const endpoint = 'field';
    const response = await this.client.get(endpoint);
    if (!response.ok) {
      const message = await response.text();
      throw {
        error: 'NOT_FOUND',
        status: response.status,
        message
      };
    }
    const fields = await response.json();
    this._cache.set(cacheKey, fields);
    return fields;
  }

  // ... other methods unchanged, but replace any Map cache usage with this._cache
}

export default FieldsApi;
