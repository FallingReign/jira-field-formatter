// Simple mock client used across tests. Configure responses by method and endpoint.
export default function createMockClient(responses = {}){
  // responses: { get: { '/path': respOrFnOrQueue }, post: { '/path': resp } }
  // resp can be: { ok, json: async () => obj, text: async () => str }
  // or a function returning the same, or an array (queue) of such entries.
  function resolve(res){
    if(typeof res === 'function') return res();
    if(Array.isArray(res)) return res.shift();
    return res;
  }

  return {
    get: async (endpoint) => {
      const key = endpoint.replace(/\?.*$/, '');
      if(responses.get && Object.prototype.hasOwnProperty.call(responses.get, key)){
        return resolve(responses.get[key]);
      }
      return { ok: true, json: async () => (responses.defaultGet || {}), text: async () => '' };
    },
    post: async (endpoint, body) => {
      const key = endpoint.replace(/\?.*$/, '');
      if(responses.post && Object.prototype.hasOwnProperty.call(responses.post, key)){
        return resolve(responses.post[key]);
      }
      return { ok: true, json: async () => (responses.defaultPost || {}), text: async () => '' };
    }
  };
}
