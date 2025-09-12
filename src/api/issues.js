// Enhanced Issues API - combines raw API + payload building + validation functionality
import JiraApiClient from './client.js';
import { buildPayload } from '../issues/payloadBuilder.js';
import { validatePayload } from '../issues/validator.js';
import { createIssue, createIssuesBulk } from '../issues/creator.js';

class IssuesApi {
  constructor() {
    this.client = new JiraApiClient();
  }

  /**
   * Create a Jira issue
   * @param {Object} issueData - Issue creation data
   * @param {Object} logger - Logging utility
   * @returns {Promise<Object>} Created issue details
   */
  async createIssue(issueData, logger) {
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
   * @param {string} projectKey
   * @param {string} issueTypeName
   * @param {Object} logger
   * @returns {Promise<string|null>} Issue type ID or null
   */
  async getIssueTypeIdByName(projectKey, issueTypeName, logger) {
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

  // === ENHANCED HIGH-LEVEL METHODS (formerly facade functionality) ===

  /**
   * Build a complete Jira issue payload from raw field values
   * @param {string} projectKey - Project key
   * @param {string} issueType - Issue type name or ID
   * @param {Object} values - Key-value pairs of field values
   * @param {Object} options - Build options
   * @param {Object} client - Optional client override
   * @returns {Promise<Object>} Result with payload and diagnostics
   */
  async buildPayload(projectKey, issueType, values, options = {}, client = null) {
    return buildPayload({ 
      projectKey, 
      issueType, 
      values, 
      options, 
      client: client || this.client 
    });
  }

  /**
   * Validate an issue payload
   * @param {Object} payload - Issue payload to validate
   * @param {Object} options - Validation options
   * @returns {Promise<Object>} Validation result
   */
  async validatePayload(payload, options = {}) {
    return validatePayload({ payload }, options);
  }

  /**
   * Create a single Jira issue using enhanced interface
   * @param {Object} payload - Issue payload
   * @param {Object} options - Creation options
   * @returns {Promise<Object>} Created issue details with enriched metadata
   */
  async create(payload, options = {}) {
    return createIssue({ 
      payload, 
      client: options.client || this.client 
    });
  }

  /**
   * Create multiple Jira issues in bulk
   * @param {Array<Object>} payloads - Array of issue payloads
   * @param {Object} options - Creation options
   * @returns {Promise<Object>} Bulk creation results
   */
  async createMany(payloads, options = {}) {
    return createIssuesBulk({ 
      payloads, 
      client: options.client || this.client 
    });
  }

  /**
   * Complete workflow: build payload and create issue in one step
   * @param {string} projectKey - Project key
   * @param {string} issueType - Issue type name or ID
   * @param {Object} values - Key-value pairs of field values
   * @param {Object} options - Build and creation options
   * @param {Object} client - Optional client override
   * @returns {Promise<Object>} Created issue with payload diagnostics
   */
  async buildAndCreate(projectKey, issueType, values, options = {}, client = null) {
    const payloadResult = await this.buildPayload(projectKey, issueType, values, options, client);
    
    if (payloadResult.payload) {
      const createResult = await this.create(payloadResult.payload, { client });
      return {
        ...createResult,
        diagnostics: payloadResult.diagnostics
      };
    }
    
    return {
      error: 'PAYLOAD_BUILD_FAILED',
      diagnostics: payloadResult.diagnostics
    };
  }
}

export default IssuesApi;
