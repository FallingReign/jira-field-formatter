import { IssuesApi } from '../index.js';

describe('IssuesApi.validatePayload', () => {
  test('invalid when payload missing', async () => {
    const issuesApi = new IssuesApi();
    const res = await issuesApi.validatePayload(null);
    expect(res.valid).toBe(false);
    expect(res.errors[0].code).toBe('INVALID_PAYLOAD');
  });

  test('detects missing project and issuetype', async () => {
    const issuesApi = new IssuesApi();
    const res = await issuesApi.validatePayload({ fields: {} });
    expect(res.valid).toBe(false);
    expect(res.errors.map(e=>e.code)).toEqual(expect.arrayContaining(['MISSING_PROJECT','MISSING_ISSUETYPE']));
  });

  test('valid minimal payload', async () => {
    const issuesApi = new IssuesApi();
    const res = await issuesApi.validatePayload({ fields: { project: { key: 'PROJ' }, issuetype: { id: '10000' } } });
    expect(res.valid).toBe(true);
  });
});
