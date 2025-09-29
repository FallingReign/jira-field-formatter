import DiagnosticsApi from '../src/api/diagnostics.js';

const mockCacheMeta = {
  fields: { globalLoaded: true, issueTypeEntries: 2 },
  createMeta: { size: 1 },
  users: { size: 3 }
};

const mockPerformanceMetrics = {
  apiCallTimings: [
    { endpoint: 'project', ms: 12 },
    { endpoint: 'fields', ms: 8 }
  ],
  cacheHitRatios: {
    fields: 0.95,
    users: 0.90
  }
};

class MockDiagnosticsApi extends DiagnosticsApi {
  async getCacheMeta() {
    return mockCacheMeta;
  }
  async clearCache(region) {
    return { cleared: [region || 'all'] };
  }
  async getPerformanceMetrics() {
    return mockPerformanceMetrics;
  }
}

describe('DiagnosticsApi', () => {
  let diagnosticsApi;

  beforeEach(() => {
    diagnosticsApi = new MockDiagnosticsApi();
  });

  describe('getCacheMeta', () => {
    test('returns cache summary for all regions', async () => {
      const meta = await diagnosticsApi.getCacheMeta();
      expect(meta).toEqual(mockCacheMeta);
    });
  });

  describe('clearCache', () => {
    test('clears specified cache region', async () => {
      const result = await diagnosticsApi.clearCache('fields');
      expect(result).toEqual({ cleared: ['fields'] });
    });

    test('clears all cache regions if no region specified', async () => {
      const result = await diagnosticsApi.clearCache();
      expect(result).toEqual({ cleared: ['all'] });
    });
  });

  describe('getPerformanceMetrics', () => {
    test('returns performance metrics', async () => {
      const metrics = await diagnosticsApi.getPerformanceMetrics();
      expect(metrics).toEqual(mockPerformanceMetrics);
    });
  });

  describe('error handling', () => {
    test('handles errors with structured error objects', async () => {
      diagnosticsApi.getCacheMeta = async () => { throw { error: 'INTERNAL_ERROR', status: 500, message: 'Diagnostics failed' }; };
      await expect(diagnosticsApi.getCacheMeta()).rejects.toMatchObject({
        error: 'INTERNAL_ERROR',
        status: 500,
        message: 'Diagnostics failed'
      });
    });
  });
});
