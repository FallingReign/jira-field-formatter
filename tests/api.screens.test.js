import ScreensApi from '../src/api/screens.js';

// Example Jira REST API responses for screen metadata (based on Jira Server/DC v9.12.26 docs)
const createMetaResponse = {
  tabs: [
    {
      id: 1,
      name: "General",
      fields: [
        { id: "summary", name: "Summary", required: true },
        { id: "description", name: "Description", required: false }
      ]
    }
  ]
};

const editMetaResponse = {
  tabs: [
    {
      id: 2,
      name: "Edit",
      fields: [
        { id: "summary", name: "Summary", required: true },
        { id: "description", name: "Description", required: false }
      ]
    }
  ]
};

const viewMetaResponse = {
  tabs: [
    {
      id: 3,
      name: "View",
      fields: [
        { id: "status", name: "Status", required: false },
        { id: "resolution", name: "Resolution", required: false }
      ]
    }
  ]
};

class MockClient {
  async get(endpoint) {
    if (endpoint.includes('createmeta')) return { ok: true, json: async () => createMetaResponse };
    if (endpoint.includes('editmeta')) return { ok: true, json: async () => editMetaResponse };
    if (endpoint.includes('viewmeta')) return { ok: true, json: async () => viewMetaResponse };
    return { ok: false, status: 404, text: async () => 'Not found' };
  }
}

describe('ScreensApi', () => {
  let screensApi;

  beforeEach(() => {
    screensApi = new ScreensApi();
    screensApi.client = new MockClient();
    screensApi._cache = new Map();
  });

  describe('getCreateMeta', () => {
    test('returns create screen metadata for valid project/issueType', async () => {
      const meta = await screensApi.getCreateMeta('PROJ', 'Bug');
      expect(meta).toEqual(createMetaResponse);
    });

    test('caches results for repeated calls', async () => {
      const first = await screensApi.getCreateMeta('PROJ', 'Bug');
      const second = await screensApi.getCreateMeta('PROJ', 'Bug');
      expect(first).toBe(second); // Should be same object reference from cache
    });

    test('handles errors with structured error objects', async () => {
      screensApi.client.get = async () => ({ ok: false, status: 404, text: async () => 'Not found' });
      await expect(screensApi.getCreateMeta('PROJ', 'Bug')).rejects.toMatchObject({
        error: 'NOT_FOUND',
        status: 404,
        message: 'Not found'
      });
    });
  });

  describe('getEditMeta', () => {
    test('returns edit screen metadata', async () => {
      const meta = await screensApi.getEditMeta('PROJ', 'Bug');
      expect(meta).toEqual(editMetaResponse);
    });
  });

  describe('getViewMeta', () => {
    test('returns view screen metadata', async () => {
      const meta = await screensApi.getViewMeta('PROJ', 'Bug');
      expect(meta).toEqual(viewMetaResponse);
    });
  });
});
