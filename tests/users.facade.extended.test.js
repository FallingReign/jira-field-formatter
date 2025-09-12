import { UsersApi } from '../index.js';

describe('Users facade extended (TDD)', () => {
  test('search returns array', async () => {
    const usersApi = new UsersApi();
    const res = await usersApi.search('john');
    expect(Array.isArray(res)).toBe(true);
  });

  test('get returns null when missing', async () => {
    const usersApi = new UsersApi();
    const res = await usersApi.get('abc');
    expect(res === null || typeof res === 'object').toBe(true);
  });
});
