// Enhanced Users API - combines raw API + user management functionality
import JiraApiClient from './client.js';
import CacheManager from '../core/cache/CacheManager.js';

class UsersApi {
  constructor({ cacheOptions } = {}) {
    this.client = new JiraApiClient();
    this._cache = new CacheManager(cacheOptions || { maxSize: 1000, defaultTTL: 0 });
  }

  // Internal helper to compute cache key
  _key(username) {
    return `user:${username}`;
  }

  /**
   * Find a user in Jira (raw method)
   * @param {string} username - Username to search
   * @param {Object} logger - Logging utility
   * @returns {Promise<string|null>} Username or null
   */
  async findUser(username, logger = console) {
    if (!username) return null;

    const cacheKey = this._key(username);
    if (this._cache.has(cacheKey)) {
      const cached = this._cache.get(cacheKey);
      return cached ? cached.name : null;
    }

    try {
      const response = await this.client.get(`user/search?username=${username}`);

      if (!response.ok) {
        const errorText = await response.text();
        logger.error('User search response:', errorText);
        return null;
      }

      const users = await response.json();
      const user = users && users.length > 0 ? users[0] : null;
      // Cache the result
      this._cache.set(cacheKey, user);
      return user ? user.name : null;
    } catch (error) {
      logger.error('Error finding user:', error);
      return null;
    }
  }

  // === ENHANCED HIGH-LEVEL METHODS (formerly facade functionality) ===

  /**
   * Get full user object by username
   * @param {string} username - Username to search
   * @param {Object} logger - Logging utility
   * @returns {Promise<Object|null>} User object or null
   */
  async get(username, logger = console) {
    if (!username) return null;

    const cacheKey = this._key(username);
    if (this._cache.has(cacheKey)) {
      return this._cache.get(cacheKey);
    }

    try {
      const response = await this.client.get(`user/search?username=${username}`);

      if (!response.ok) {
        const errorText = await response.text();
        logger.error('User get response:', errorText);
        return null;
      }

      const users = await response.json();
      const user = users && users.length > 0 ? users[0] : null;
      this._cache.set(cacheKey, user);
      return user;
    } catch (error) {
      logger.error('Error getting user:', error);
      return null;
    }
  }

  /**
   * Search for users matching a query
   */
  async search(query, options = {}, logger = console) {
    if (!query) return [];
    const { maxResults = 50, includeInactive = false } = options;
    try {
      let endpoint = `user/search?query=${encodeURIComponent(query)}&maxResults=${maxResults}`;
      if (includeInactive) endpoint += '&includeInactive=true';
      const response = await this.client.get(endpoint);
      if (!response.ok) {
        logger.error('User search response:', await response.text());
        return [];
      }
      const users = await response.json();
      return Array.isArray(users) ? users : [];
    } catch (error) {
      logger.error('Error searching users:', error);
      return [];
    }
  }

  async exists(username, logger = console) {
    const user = await this.findUser(username, logger);
    return user !== null;
  }

  async getByEmail(email, logger = console) {
    if (!email) return null;
    try {
      const response = await this.client.get(`user/search?query=${encodeURIComponent(email)}`);
      if (!response.ok) {
        logger.error('User search by email response:', await response.text());
        return null;
      }
      const users = await response.json();
      const user = users && users.find(u => u.emailAddress === email);
      return user || null;
    } catch (error) {
      logger.error('Error finding user by email:', error);
      return null;
    }
  }

  async findMany(usernames, logger = console) {
    const found = [];
    const missing = [];
    for (const username of usernames) {
      const user = await this.get(username, logger);
      if (user) found.push(user); else missing.push(username);
    }
    return { found, missing };
  }

  clearCache() {
    if (this._cache && typeof this._cache.clear === 'function') {
      this._cache.clear();
    }
  }
}

export default UsersApi;
