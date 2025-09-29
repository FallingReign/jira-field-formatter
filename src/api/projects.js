import JiraApiClient from './client.js';

class ProjectsApi {
  constructor() {
    this.client = new JiraApiClient();
    this._cache = new Map();
  }

  async list() {
    const cacheKey = 'list';
    if (this._cache.has(cacheKey)) {
      return this._cache.get(cacheKey);
    }
    const endpoint = 'project';
    const response = await this.client.get(endpoint);
    if (!response.ok) {
      const message = await response.text();
      throw {
        error: 'NOT_FOUND',
        status: response.status,
        message
      };
    }
    const projects = await response.json();
    this._cache.set(cacheKey, projects);
    return projects;
  }

  async get(projectKey) {
    const cacheKey = `get:${projectKey}`;
    if (this._cache.has(cacheKey)) {
      return this._cache.get(cacheKey);
    }
    const endpoint = `project/${projectKey}`;
    const response = await this.client.get(endpoint);
    if (!response.ok) {
      const message = await response.text();
      throw {
        error: 'NOT_FOUND',
        status: response.status,
        message
      };
    }
    const project = await response.json();
    this._cache.set(cacheKey, project);
    return project;
  }

  async getIssueTypes(projectKey) {
    const cacheKey = `issuetypes:${projectKey}`;
    if (this._cache.has(cacheKey)) {
      return this._cache.get(cacheKey);
    }
    const endpoint = `project/${projectKey}/issuetypes`;
    const response = await this.client.get(endpoint);
    if (!response.ok) {
      const message = await response.text();
      throw {
        error: 'NOT_FOUND',
        status: response.status,
        message
      };
    }
    const issueTypes = await response.json();
    this._cache.set(cacheKey, issueTypes);
    return issueTypes;
  }
}

export default ProjectsApi;
