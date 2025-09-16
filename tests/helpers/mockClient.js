// Simple mock client used across tests. Configure responses by method and endpoint.
export default function createMockClient(responses = {}){
  // responses: { get: { 'field': respObj }, post: { 'issue': respObj } }
  return {
    get: async (endpoint) => {
      const key = endpoint.replace(/\?.*$/, '');
      if(responses.get && responses.get[key]){
        const r = responses.get[key];
        return typeof r === 'function' ? r() : r;
      }
      return { ok: true, json: async () => (responses.defaultGet || {}), text: async () => '' };
    },
    post: async (endpoint, body) => {
      const key = endpoint.replace(/\?.*$/, '');
      if(responses.post && responses.post[key]){
        const r = responses.post[key];
        return typeof r === 'function' ? r(body) : r;
      }
      return { ok: true, json: async () => (responses.defaultPost || {}), text: async () => '' };
    }
  };
}
