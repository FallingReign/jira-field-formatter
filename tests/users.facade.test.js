import { UsersApi } from '../index.js';

describe('Users facade (new API)', () => {
  test('search returns array (expected fail)', async () => {
    const usersApi = new UsersApi();
    const results = await usersApi.search('john');
    expect(Array.isArray(results)).toBe(true);
  });
});
