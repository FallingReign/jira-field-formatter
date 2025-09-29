import { buildDescriptor } from '../../src/fields/descriptor.js';

export function sampleFieldDescriptors(){
  // Minimal set of descriptors across kinds
  const raw = [
    { id: 'summary', name: 'Summary', schema: { type: 'string' } },
    { id: 'duedate', name: 'Due Date', schema: { type: 'date' } },
    { id: 'resolutiondate', name: 'Resolution Date', schema: { type: 'datetime' } },
    { id: 'estimate', name: 'Estimate', schema: { type: 'number' } },
    { id: 'tags', name: 'Tags', schema: { type: 'array' } }
  ];
  return raw.map(r => buildDescriptor(r));
}
