import { formatFieldValue } from '../src/fields/formatter.js';
import { buildDescriptor } from '../src/fields/descriptor.js';

describe('formatFieldValue error cases', () => {
  test('array field with non-array returns EXPECTED_ARRAY', () => {
    const desc = buildDescriptor({ id: 'tags', name: 'Tags', schema: { type: 'array' } });
    const result = formatFieldValue(desc, 'not-an-array');
    expect(result).toHaveProperty('error', 'EXPECTED_ARRAY');
  });

  test('number conversion produces numeric value for numeric-like strings', () => {
    const desc = buildDescriptor({ id: 'estimate', name: 'Estimate', schema: { type: 'number' } });
    const r1 = formatFieldValue(desc, '42');
    expect(r1).toHaveProperty('formatted');
    expect(typeof r1.formatted).toBe('number');

  const r2 = formatFieldValue(desc, '');
  // '' is considered empty by isEmpty -> formatted should be null
  expect(r2.formatted).toBeNull();
  });
});
