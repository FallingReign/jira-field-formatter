// Enhanced Users API - combines raw API + user management functionality
import JiraApiClient from './client.js';

class UsersApi {
  constructor() {
    this.client = new JiraApiClient();
    // Cache for user lookups: username -> user object
    this.userCache = new Map();
    this.cacheTimestamp = new Map();
    this.cacheTTL = 10 * 60 * 1000; // 10 minutes
  }

  /**
   * Check if user cache is valid for a username
   * @private
   */
  _isCacheValid(username) {
    const timestamp = this.cacheTimestamp.get(username);
    if (!timestamp) return false;
    return (Date.now() - timestamp) < this.cacheTTL;
  }

  /**
   * Find a user in Jira (raw method)
   * @param {string} username - Username to search
   * @param {Object} logger - Logging utility
   * @returns {Promise<string|null>} Username or null
   */
  async findUser(username, logger = console) {
    if (!username) return null;

    // Check cache first
    if (this._isCacheValid(username)) {
      const cached = this.userCache.get(username);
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
      this.userCache.set(username, user);
      this.cacheTimestamp.set(username, Date.now());
      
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

    // Check cache first
    if (this._isCacheValid(username)) {
      return this.userCache.get(username);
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
      
      // Cache the result
      this.userCache.set(username, user);
      this.cacheTimestamp.set(username, Date.now());
      
      return user;
    } catch (error) {
      logger.error('Error getting user:', error);
      return null;
    }
  }

  /**
   * Search for users matching a query
   * @param {string} query - Search query
   * @param {Object} options - Search options
   * @param {Object} logger - Logging utility
   * @returns {Promise<Array>} Array of user objects
   */
  async search(query, options = {}, logger = console) {
    if (!query) return [];

    const { maxResults = 50, includeInactive = false } = options;
    
    try {
      let endpoint = `user/search?query=${encodeURIComponent(query)}&maxResults=${maxResults}`;
      if (includeInactive) {
        endpoint += '&includeInactive=true';
      }

      const response = await this.client.get(endpoint);

      if (!response.ok) {
        const errorText = await response.text();
        logger.error('User search response:', errorText);
        return [];
      }

      const users = await response.json();
      return Array.isArray(users) ? users : [];
    } catch (error) {
      logger.error('Error searching users:', error);
      return [];
    }
  }

  /**
   * Check if a user exists in Jira
   * @param {string} username - Username to check
   * @param {Object} logger - Logging utility
   * @returns {Promise<boolean>} True if user exists
   */
  async exists(username, logger = console) {
    const user = await this.findUser(username, logger);
    return user !== null;
  }

  /**
   * Get user by email address
   * @param {string} email - Email address to search
   * @param {Object} logger - Logging utility
   * @returns {Promise<Object|null>} User object or null
   */
  async getByEmail(email, logger = console) {
    if (!email) return null;

    try {
      const response = await this.client.get(`user/search?query=${encodeURIComponent(email)}`);

      if (!response.ok) {
        const errorText = await response.text();
        logger.error('User search by email response:', errorText);
        return null;
      }

      const users = await response.json();
      // Find user with matching email
      const user = users && users.find(u => u.emailAddress === email);
      return user || null;
    } catch (error) {
      logger.error('Error finding user by email:', error);
      return null;
    }
  }

  /**
   * Batch lookup multiple users
   * @param {Array<string>} usernames - Array of usernames to lookup
   * @param {Object} logger - Logging utility
   * @returns {Promise<Object>} Object with found and missing arrays
   */
  async findMany(usernames, logger = console) {
    const found = [];
    const missing = [];

    for (const username of usernames) {
      const user = await this.get(username, logger);
      if (user) {
        found.push(user);
      } else {
        missing.push(username);
      }
    }

    return { found, missing };
  }

  /**
   * Clear user cache
   */
  clearCache() {
    this.userCache.clear();
    this.cacheTimestamp.clear();
  }
}

export default UsersApi;
