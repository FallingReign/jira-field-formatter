import JiraApiClient from './client.js';

class ScreensApi {
  constructor() {
    this.client = new JiraApiClient();
    this._cache = new Map();
  }

  async getCreateMeta(projectKey, issueType) {
    const cacheKey = `create:${projectKey}:${issueType}`;
    if (this._cache.has(cacheKey)) {
      return this._cache.get(cacheKey);
    }
    const endpoint = `project/${projectKey}/issue/${issueType}/createmeta`;
    const response = await this.client.get(endpoint);
    if (!response.ok) {
      const message = await response.text();
      throw {
        error: 'NOT_FOUND',
        status: response.status,
        message
      };
    }
    const meta = await response.json();
    this._cache.set(cacheKey, meta);
    return meta;
  }

  async getEditMeta(projectKey, issueType) {
    const cacheKey = `edit:${projectKey}:${issueType}`;
    if (this._cache.has(cacheKey)) {
      return this._cache.get(cacheKey);
    }
    const endpoint = `project/${projectKey}/issue/${issueType}/editmeta`;
    const response = await this.client.get(endpoint);
    if (!response.ok) {
      const message = await response.text();
      throw {
        error: 'NOT_FOUND',
        status: response.status,
        message
      };
    }
    const meta = await response.json();
    this._cache.set(cacheKey, meta);
    return meta;
  }

  async getViewMeta(projectKey, issueType) {
    const cacheKey = `view:${projectKey}:${issueType}`;
    if (this._cache.has(cacheKey)) {
      return this._cache.get(cacheKey);
    }
    const endpoint = `project/${projectKey}/issue/${issueType}/viewmeta`;
    const response = await this.client.get(endpoint);
    if (!response.ok) {
      const message = await response.text();
      throw {
        error: 'NOT_FOUND',
        status: response.status,
        message
      };
    }
    const meta = await response.json();
    this._cache.set(cacheKey, meta);
    return meta;
  }
}

export default ScreensApi;
