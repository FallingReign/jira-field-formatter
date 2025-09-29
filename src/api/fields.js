import JiraApiClient from './client.js';
import CacheManager from '../core/cache/CacheManager.js';
import { loadCreateScreen, loadAllFields } from '../fields/loader.js';
import { formatValues as formatFieldValues } from '../fields/formatter.js';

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

  // Resolve issue type name to ID (uses project API)
  async resolveIssueTypeId(issueType, projectKey, logger = console) {
    // If it's already an ID-like numeric string, return it
    if (!issueType) return issueType;
    if (/^\d+$/.test(String(issueType))) return issueType;

    // Try cache first
    const cacheKey = `issueType:${projectKey}`;
    if (this._cache.has(cacheKey)) {
      const map = this._cache.get(cacheKey);
      const resolved = map[String(issueType).toLowerCase()];
      if (resolved) return resolved;
    }

    try {
      const resp = await this.client.get(`project/${projectKey}`);
      if (!resp.ok) {
        logger.error('resolveIssueTypeId error:', await resp.text());
        throw new Error('Failed to resolve issue types');
      }
      const data = await resp.json();
      const nameToId = {};
      for (const it of data.issueTypes || []) {
        if (it.name && it.id) nameToId[it.name.toLowerCase()] = it.id;
      }
      this._cache.set(cacheKey, nameToId);
      const resolved = nameToId[String(issueType).toLowerCase()];
      if (!resolved) throw new Error(`Issue type '${issueType}' not found for project '${projectKey}'`);
      return resolved;
    } catch (err) {
      logger.error('resolveIssueTypeId exception:', err);
      throw err;
    }
  }

  // Get all field descriptors for a project + issue type (returns descriptors built by loader)
  async getAllForIssueType(projectKey, issueType, options = {}) {
    const cacheKey = `createScreen:${projectKey}:${issueType}`;
    if (this._cache.has(cacheKey) && !options.forceRefresh) {
      return this._cache.get(cacheKey);
    }
    const descriptors = await loadCreateScreen({ client: this.client, projectKey, issueType, forceRefresh: options.forceRefresh });
    this._cache.set(cacheKey, descriptors);
    return descriptors;
  }

  // Format input values using descriptors; signature used throughout the codebase is:
  // fieldsApi.formatValues(values, { projectKey, issueType, ...options })
  async formatValues(values, { projectKey, issueType, ...options } = {}) {
    // Try to load descriptors for project/issueType
    let descriptors = [];
    try {
      descriptors = await this.getAllForIssueType(projectKey, issueType, { forceRefresh: options.forceRefresh });
    } catch (e) {
      // If loading fails, fall back to global fields list
      try {
        const all = await loadAllFields({ client: this.client });
        descriptors = all;
      } catch (_) {
        descriptors = [];
      }
    }

    // The formatter expects an object: { descriptors, inputValues, options }
    return formatFieldValues({ descriptors, inputValues: values, options });
  }

  // Backwards-compatible aliases for older API names used in other modules/tests
  async getAllFieldSchemas(projectKey, issueType, logger) {
    return this.getAllForIssueType(projectKey, issueType);
  }

  async getFieldSchema(fieldName, projectKey, issueType, logger) {
    const descriptors = await this.getAllForIssueType(projectKey, issueType);
    return descriptors.find(d => (d.name && d.name.toLowerCase() === String(fieldName).toLowerCase()) || (d.id && d.id === fieldName)) || null;
  }

}

export default FieldsApi;
