/**
 * Enhanced API Usage Examples - addressing original user feedback
 * This shows how the enhanced APIs solve the facade adoption gaps
 */

import { FieldsApi, IssuesApi, UsersApi } from '../index.js';

console.log('🚀 Enhanced API Pattern - Solving User Needs\n');

// Create API instances (what users naturally want to do)
const fieldsApi = new FieldsApi();
const issuesApi = new IssuesApi();
const usersApi = new UsersApi();

async function demonstrateEnhancedAPIs() {
  console.log('=== 1. ISSUE TYPE RESOLUTION (Key User Need) ===');
  // This was missing from the facade - now available directly on FieldsApi
  try {
    console.log('Resolving issue type "Bug" for project "DEMO"...');
    const issueTypeId = await fieldsApi.resolveIssueTypeId('Bug', 'DEMO');
    console.log('✅ Resolved to ID:', issueTypeId);
  } catch (error) {
    console.log('❌ Resolution failed:', error.message);
  }
  console.log();

  console.log('=== 2. USER LOOKUP (Key User Need) ===');  
  // Enhanced UsersApi now has all the functionality users need
  try {
    console.log('Finding user "john.doe"...');
    const username = await usersApi.findUser('john.doe');
    console.log('✅ Found username:', username);
    
    console.log('Getting full user object...');
    const userObject = await usersApi.get('john.doe');
    console.log('✅ User object:', userObject);
    
    console.log('Checking if user exists...');
    const exists = await usersApi.exists('john.doe');
    console.log('✅ User exists:', exists);
  } catch (error) {
    console.log('❌ User operation failed:', error.message);
  }
  console.log();

  console.log('=== 3. COMPLETE ISSUE CREATION WORKFLOW ===');
  // Enhanced IssuesApi provides the enriched return structure users need
  const rawData = {
    Summary: 'Fix login redirect issue',
    Description: 'Users are redirected to wrong page after login',
    Priority: 'High',
    Labels: 'urgent,frontend',
    'Fix Version/s': '2.1.0'
  };

  try {
    console.log('Building issue payload...');
    const payloadResult = await issuesApi.buildPayload('DEMO', 'Bug', rawData, { 
      omitEmpty: true, 
      caseInsensitive: true 
    });
    
    console.log('✅ Payload built successfully');
    console.log('  - Fields processed:', Object.keys(payloadResult.payload?.fields || {}).length);
    console.log('  - Diagnostics:', payloadResult.diagnostics);

    // In real usage, you would create the issue:
    // const createdIssue = await issuesApi.create(payloadResult.payload);
    // This returns { issue_id, issue_key, issue_link } - exactly what users need
    console.log('  - Ready for creation with enriched metadata return');
    
  } catch (error) {
    console.log('❌ Workflow failed:', error.message);
  }
  console.log();

  console.log('=== 4. ADVANCED FIELD OPERATIONS ===');
  // All the facade functionality is now available directly on FieldsApi
  try {
    console.log('Formatting individual field value...');
    const formatted = await fieldsApi.formatValue('Priority', 'High', 'DEMO', 'Bug', true);
    console.log('✅ Formatted field:', formatted);

    console.log('Bulk formatting with options...');
    const bulkFormatted = await fieldsApi.formatValues(rawData, 'DEMO', 'Bug', {
      omitEmpty: true,
      caseInsensitive: true,
      suggestOnUnknown: true
    });
    console.log('✅ Bulk formatted:');
    console.log('  - Valid fields:', Object.keys(bulkFormatted.fields || {}).length);
    console.log('  - Unknown fields:', bulkFormatted.unknown?.length || 0);
    console.log('  - Suggestions:', bulkFormatted.suggestions?.length || 0);

    console.log('Checking field requirements...');
    const isRequired = await fieldsApi.isRequired('Summary', 'DEMO', 'Bug');
    console.log('✅ Summary is required:', isRequired);
    
  } catch (error) {
    console.log('❌ Field operation failed:', error.message);
  }
  console.log();

  console.log('=== 5. ONE-STEP WORKFLOW ===');
  // New convenience method that combines everything
  try {
    console.log('Build and create issue in one step...');
    const result = await issuesApi.buildAndCreate('DEMO', 'Bug', rawData, { 
      omitEmpty: true 
    });
    
    if (result.error) {
      console.log('❌ Creation failed:', result.error);
      console.log('  - Diagnostics:', result.diagnostics);
    } else {
      console.log('✅ Issue created successfully:');
      console.log('  - Issue Key:', result.issue_key);
      console.log('  - Issue Link:', result.issue_link);
      console.log('  - Build Diagnostics:', result.diagnostics);
    }
  } catch (error) {
    console.log('❌ One-step workflow failed:', error.message);
  }
}

// Run the demonstration
demonstrateEnhancedAPIs().then(() => {
  console.log('\n✅ Enhanced API demonstration completed!');
  console.log('\n🎯 Key Benefits:');
  console.log('  • Single API class per domain (FieldsApi, IssuesApi, UsersApi)');
  console.log('  • All facade functionality available directly');
  console.log('  • Built-in caching and performance optimizations');
  console.log('  • Rich options and configuration');
  console.log('  • Enhanced return structures with metadata');
  console.log('  • No facade wrapper complexity');
}).catch(console.error);
