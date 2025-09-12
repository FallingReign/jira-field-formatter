// Enhanced Field API - combines raw API + formatting + validation functionality
import JiraApiClient from './client.js';
import { formatFieldValue, formatValues } from '../fields/formatter.js';
import { loadAllFields, loadCreateScreen } from '../fields/loader.js';
import { validateValues } from '../fields/validator.js';

class FieldsApi {
  constructor() {
    this.client = new JiraApiClient();
    // Cache for issue type mappings: projectKey -> { name -> id }
    this.issueTypeCache = new Map();
    this.cacheTimestamp = new Map();
    this.cacheTTL = 5 * 60 * 1000; // 5 minutes
  }

  /**
   * Check if issue type cache is valid for a project
   * @private
   */
  _isCacheValid(projectKey) {
    const timestamp = this.cacheTimestamp.get(projectKey);
    if (!timestamp) return false;
    return (Date.now() - timestamp) < this.cacheTTL;
  }

  /**
   * Get all issue types for a project
   * @private
   * @param {string} projectKey
   * @param {Object} logger
   * @returns {Promise<Array>} Array of issue type objects
   */
  async _getIssueTypes(projectKey, logger) {
    try {
      const response = await this.client.get(`project/${projectKey}`);
      
      if (!response.ok) {
        logger.error('_getIssueTypes error:', await response.text());
        return [];
      }
      
      const data = await response.json();
      return Array.isArray(data.issueTypes) ? data.issueTypes : [];
    } catch (error) {
      if (process.env.DEBUG_JIRA_FORMATTER) {
        logger.error('_getIssueTypes exception:', error);
      }
      return [];
    }
  }

  /**
   * Resolve issue type name to ID
   * @param {string} issueType - Either name or ID
   * @param {string} projectKey
   * @param {Object} logger
   * @returns {Promise<string>} Issue type ID
   */
  async resolveIssueTypeId(issueType, projectKey, logger = console) {
    // If it's already a numeric ID, return it
    if (/^\d+$/.test(issueType)) {
      return issueType;
    }

    // Check cache first
    if (this._isCacheValid(projectKey)) {
      const cached = this.issueTypeCache.get(projectKey);
      const resolvedId = cached?.[issueType.toLowerCase()];
      if (resolvedId) {
        return resolvedId;
      }
    }

    // Fetch issue types and build cache
    const issueTypes = await this._getIssueTypes(projectKey, logger);
    const nameToIdMap = {};
    
    for (const issueType of issueTypes) {
      if (issueType.name && issueType.id) {
        nameToIdMap[issueType.name.toLowerCase()] = issueType.id;
      }
    }

    // Update cache
    this.issueTypeCache.set(projectKey, nameToIdMap);
    this.cacheTimestamp.set(projectKey, Date.now());

    // Try to resolve the identifier
    const resolvedId = nameToIdMap[issueType.toLowerCase()];
    if (!resolvedId) {
      throw new Error(`Issue type '${issueType}' not found in project '${projectKey}'. Available issue types: ${Object.keys(nameToIdMap).join(', ')}`);
    }

    return resolvedId;
  }

  /**
   * Check if field is allowed for a project/issue type
   * @param {string} fieldName
   * @param {string} projectKey
   * @param {string} issueType - Issue type name or ID
   * @param {Object} logger
   * @returns {Promise<boolean>} True if field is allowed
   */
  async isFieldPresent(fieldName, projectKey, issueType, logger) {
    try {
      // Resolve issue type name to ID
      const issueTypeId = await this.resolveIssueTypeId(issueType, projectKey, logger);
      
      const response = await this.client.get(`issue/createmeta/${projectKey}/issuetypes/${issueTypeId}?maxResults=1000`);
      
      if (!response.ok) {
        logger.error('isFieldPresent error:', await response.text());
        return false;
      }
      
      const data = await response.json();
      
      if (!Array.isArray(data.values)) return false;
      const field = data.values.find(it => it.name.toLowerCase() === fieldName.toLowerCase());
      return !!field;
    } catch (error) {
      logger.error('isFieldPresent exception:', error);
      return false;
    }
  }

  /**
   * Get field schema information for a project/issue type
   * @param {string} fieldName
   * @param {string} projectKey  
   * @param {string} issueType - Issue type name or ID
   * @param {Object} logger
   * @returns {Promise<Object|null>} Field schema object or null
   */
  async getFieldSchema(fieldName, projectKey, issueType, logger) {
    try {
      // Resolve issue type name to ID
      const issueTypeId = await this.resolveIssueTypeId(issueType, projectKey, logger);
      
      const response = await this.client.get(`issue/createmeta/${projectKey}/issuetypes/${issueTypeId}?maxResults=1000`);
      
      if (!response.ok) {
        logger.error('getFieldSchema error:', await response.text());
        return null;
      }
      
      const data = await response.json();
      
      if (!Array.isArray(data.values)) return null;
      const field = data.values.find(it => it.name.toLowerCase() === fieldName.toLowerCase());
      return field || null;
    } catch (error) {
      logger.error('getFieldSchema exception:', error);
      return null;
    }
  }

  /**
   * Get all field schemas for a project/issue type
   * @param {string} projectKey
   * @param {string} issueType - Issue type name or ID
   * @param {Object} logger
   * @returns {Promise<Array>} Array of field schema objects
   */
  async getAllFieldSchemas(projectKey, issueType, logger) {
    try {
      // Resolve issue type name to ID
      const issueTypeId = await this.resolveIssueTypeId(issueType, projectKey, logger);
      
      const response = await this.client.get(`issue/createmeta/${projectKey}/issuetypes/${issueTypeId}?maxResults=1000`);
      
      if (!response.ok) {
        logger.error('getAllFieldSchemas error:', await response.text());
        return [];
      }
      
      const data = await response.json();
      return Array.isArray(data.values) ? data.values : [];
    } catch (error) {
      logger.error('getAllFieldSchemas exception:', error);
      return [];
    }
  }

  // === ENHANCED HIGH-LEVEL METHODS (formerly facade functionality) ===

  /**
   * Get all fields (global)
   * @param {Object} opts - Options
   * @returns {Promise<Array>} Array of field descriptors
   */
  async getAll(opts = {}) {
    return loadAllFields(opts);
  }

  /**
   * Get all fields for a specific issue type (uses create screen)
   * @param {string} projectKey
   * @param {string} issueType - Issue type name or ID
   * @param {boolean} forceRefresh - Force cache refresh
   * @param {Object} client - Optional client override
   * @returns {Promise<Array>} Array of field descriptors
   */
  async getAllForIssueType(projectKey, issueType, forceRefresh = false, client = null) {
    return loadCreateScreen({ 
      projectKey, 
      issueType, 
      forceRefresh, 
      client: client || this.client 
    });
  }

  /**
   * Find a specific field descriptor
   * @param {string} fieldNameOrId - Field name or ID
   * @param {string} projectKey
   * @param {string} issueType - Issue type name or ID
   * @param {boolean} caseInsensitive - Case insensitive matching
   * @param {boolean} forceRefresh - Force cache refresh
   * @param {Object} client - Optional client override
   * @returns {Promise<Object|null>} Field descriptor or null
   */
  async findField(fieldNameOrId, projectKey, issueType, caseInsensitive = false, forceRefresh = false, client = null) {
    const descriptors = await this.getAllForIssueType(projectKey, issueType, forceRefresh, client);
    return this._matchDescriptor(descriptors, fieldNameOrId, caseInsensitive);
  }

  /**
   * Find multiple field descriptors
   * @param {Array<string>} fieldNamesOrIds - Array of field names or IDs
   * @param {string} projectKey
   * @param {string} issueType - Issue type name or ID
   * @param {boolean} caseInsensitive - Case insensitive matching
   * @param {boolean} forceRefresh - Force cache refresh
   * @param {Object} client - Optional client override
   * @returns {Promise<Object>} Object with found and missing arrays
   */
  async findFields(fieldNamesOrIds, projectKey, issueType, caseInsensitive = false, forceRefresh = false, client = null) {
    const descriptors = await this.getAllForIssueType(projectKey, issueType, forceRefresh, client);
    const found = [];
    const missing = [];
    
    for (const name of fieldNamesOrIds) {
      const descriptor = this._matchDescriptor(descriptors, name, caseInsensitive);
      if (descriptor) {
        found.push(descriptor);
      } else {
        missing.push(name);
      }
    }
    
    return { found, missing };
  }

  /**
   * Format a single field value with context awareness
   * @param {string} fieldNameOrId - Field name or ID
   * @param {any} value - Raw field value
   * @param {string} projectKey
   * @param {string} issueType - Issue type name or ID
   * @param {boolean} caseInsensitive - Case insensitive matching
   * @param {Object} client - Optional client override
   * @returns {Promise<Object>} Result object with field, formatted value, or error
   */
  async formatValue(fieldNameOrId, value, projectKey, issueType, caseInsensitive = false, client = null) {
    const descriptor = await this.findField(fieldNameOrId, projectKey, issueType, caseInsensitive, false, client);
    if (!descriptor) {
      return { error: 'UNKNOWN_FIELD', field: fieldNameOrId };
    }
    return { field: descriptor.id, ...formatFieldValue(descriptor, value) };
  }

  /**
   * Format multiple field values with bulk processing
   * @param {Object} values - Key-value pairs of field values
   * @param {string} projectKey
   * @param {string} issueType - Issue type name or ID
   * @param {Object} options - Formatting options
   * @param {Object} client - Optional client override
   * @returns {Promise<Object>} Formatted result with fields, errors, warnings, etc.
   */
  async formatValues(values, projectKey, issueType, options = {}, client = null) {
    const descriptors = await this.getAllForIssueType(projectKey, issueType, false, client);
    return formatValues({ descriptors, inputValues: values, options });
  }

  /**
   * Check if a field is required for the given context
   * @param {string} fieldNameOrId - Field name or ID
   * @param {string} projectKey
   * @param {string} issueType - Issue type name or ID
   * @param {boolean} caseInsensitive - Case insensitive matching
   * @param {Object} client - Optional client override
   * @returns {Promise<boolean>} True if field is required
   */
  async isRequired(fieldNameOrId, projectKey, issueType, caseInsensitive = false, client = null) {
    const descriptor = await this.findField(fieldNameOrId, projectKey, issueType, caseInsensitive, false, client);
    return descriptor ? descriptor.required : false;
  }

  /**
   * Validate field values
   * @param {Object} values - Key-value pairs of field values
   * @param {string} projectKey
   * @param {string} issueType - Issue type name or ID
   * @param {Object} options - Validation options
   * @param {Object} client - Optional client override
   * @returns {Promise<Object>} Validation result
   */
  async validateValues(values, projectKey, issueType, options = {}, client = null) {
    const descriptors = await this.getAllForIssueType(projectKey, issueType, false, client);
    return validateValues({ descriptors, inputValues: values, options });
  }

  // === PRIVATE HELPER METHODS ===

  /**
   * Match field descriptor by name or ID
   * @private
   * @param {Array} descriptors - Array of field descriptors
   * @param {string} fieldNameOrId - Field name or ID to match
   * @param {boolean} caseInsensitive - Case insensitive matching
   * @returns {Object|null} Matched descriptor or null
   */
  _matchDescriptor(descriptors, fieldNameOrId, caseInsensitive = false) {
    if (!caseInsensitive) {
      return descriptors.find(d => d.id === fieldNameOrId || d.name === fieldNameOrId) || null;
    }
    const lower = fieldNameOrId.toLowerCase();
    return descriptors.find(d => 
      d.id.toLowerCase() === lower || d.name.toLowerCase() === lower
    ) || null;
  }
}

export default FieldsApi;
