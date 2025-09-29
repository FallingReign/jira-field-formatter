import ProjectsApi from '../src/api/projects.js';

// Example Jira REST API responses for project metadata (based on Jira Server/DC v9.12.26 docs)
const projectsListResponse = [
  { id: "10000", key: "PROJ", name: "Project One" },
  { id: "10001", key: "TEST", name: "Test Project" }
];

const projectDetailResponse = {
  id: "10000",
  key: "PROJ",
  name: "Project One",
  issueTypes: [
    { id: "1", name: "Bug" },
    { id: "2", name: "Task" }
  ]
};

const issueTypesResponse = [
  { id: "1", name: "Bug" },
  { id: "2", name: "Task" }
];

class MockClient {
  async get(endpoint) {
    if (endpoint === 'project') return { ok: true, json: async () => projectsListResponse };
    if (endpoint === 'project/PROJ') return { ok: true, json: async () => projectDetailResponse };
    if (endpoint === 'project/PROJ/issuetypes') return { ok: true, json: async () => issueTypesResponse };
    return { ok: false, status: 404, text: async () => 'Not found' };
  }
}

describe('ProjectsApi', () => {
  let projectsApi;

  beforeEach(() => {
    projectsApi = new ProjectsApi();
    projectsApi.client = new MockClient();
    projectsApi._cache = new Map();
  });

  describe('list', () => {
    test('returns list of projects', async () => {
      const projects = await projectsApi.list();
      expect(projects).toEqual(projectsListResponse);
    });

    test('caches results for repeated calls', async () => {
      const first = await projectsApi.list();
      const second = await projectsApi.list();
      expect(first).toBe(second); // Should be same object reference from cache
    });

    test('handles errors with structured error objects', async () => {
      projectsApi.client.get = async () => ({ ok: false, status: 404, text: async () => 'Not found' });
      await expect(projectsApi.list()).rejects.toMatchObject({
        error: 'NOT_FOUND',
        status: 404,
        message: 'Not found'
      });
    });
  });

  describe('get', () => {
    test('returns project details for valid key', async () => {
      const project = await projectsApi.get('PROJ');
      expect(project).toEqual(projectDetailResponse);
    });
  });

  describe('getIssueTypes', () => {
    test('returns issue types for valid project key', async () => {
      const issueTypes = await projectsApi.getIssueTypes('PROJ');
      expect(issueTypes).toEqual(issueTypesResponse);
    });
  });
});
