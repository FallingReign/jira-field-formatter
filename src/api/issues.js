import JiraApiClient from './client.js';
import CacheManager from '../core/cache/CacheManager.js';

class IssuesApi {
  constructor({ cacheOptions } = {}) {
    this.client = new JiraApiClient();
    this._cache = new CacheManager(cacheOptions || { maxSize: 100, defaultTTL: 0 });
  }

  async buildPayload(...args) {
    // Legacy usage: buildPayload(fields, { project, issueType })
    if (args.length === 2 && typeof args[0] === 'object' && typeof args[1] === 'object') {
      const [fields, { project, issueType } = {}] = args;
      const cacheKey = `payload:${project}:${issueType}`;
      if (this._cache.has(cacheKey)) {
        return this._cache.get(cacheKey);
      }
      // Simulate payload building logic
      const payload = { ...fields };
      this._cache.set(cacheKey, payload);
      return payload;
    }

    // Enhanced usage: buildPayload(projectKey, issueType, values, options = {}, client = null)
    const [projectKey, issueType, values, options = {}, client = null] = args;
    const { buildPayload: build } = await import('../issues/payloadBuilder.js');
    return build({ projectKey, issueType, values, options, client: client || this.client });
  }
  /**
   * Create a Jira issue (low-level wrapper)
   * @param {Object} issueData
   * @param {Object} logger
   */
  async createIssue(issueData, logger = console) {
    logger.info('Creating Jira issue with data:', JSON.stringify(issueData, null, 2));
    const response = await this.client.post('issue', issueData);
    if (!response.ok) {
      const errorData = await response.text();
      logger.error('Issue creation error:', errorData);
      throw new Error(`Failed to create issue: ${response.status} ${errorData}`);
    }
    const issue = await response.json();
    return {
      issue_link: `${this.client.getBaseURL()}/browse/${issue.key}`,
      issue_key: issue.key,
      issue_id: issue.id
    };
  }

  /**
   * Get issue type ID by name for a project
   */
  async getIssueTypeIdByName(projectKey, issueTypeName, logger = console) {
    try {
      const response = await this.client.get(`issue/createmeta/${projectKey}/issuetypes`);
      if (!response.ok) {
        logger.error('getIssueTypeIdByName error:', await response.text());
        return null;
      }
      const data = await response.json();
      if (!data.values) return null;
      const issueType = data.values.find(it => it.name.toLowerCase() === issueTypeName.toLowerCase());
      return issueType ? issueType.id : null;
    } catch (error) {
      logger.error('getIssueTypeIdByName exception:', error);
      return null;
    }
  }

  // === ENHANCED HIGH-LEVEL METHODS (facade) ===

  async validatePayload(payload, options = {}) {
    const { validatePayload } = await import('../issues/validator.js');
    return validatePayload({ payload }, options);
  }

  async create(payload, options = {}) {
    const { createIssue } = await import('../issues/creator.js');
    return createIssue({ payload, client: options.client || this.client });
  }

  async createMany(payloads, options = {}) {
    const { createIssuesBulk } = await import('../issues/creator.js');
    return createIssuesBulk({ payloads, client: options.client || this.client });
  }

  async buildAndCreate(projectKey, issueType, values, options = {}, client = null) {
    const payloadResult = await this.buildPayload(projectKey, issueType, values, options, client);
    if (payloadResult.payload) {
      const createResult = await this.create(payloadResult.payload, { client });
      return { ...createResult, diagnostics: payloadResult.diagnostics };
    }
    return { error: 'PAYLOAD_BUILD_FAILED', diagnostics: payloadResult.diagnostics };
  }
}

export default IssuesApi;
