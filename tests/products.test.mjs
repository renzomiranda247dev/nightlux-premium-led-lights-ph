import assert from 'node:assert/strict';
import test from 'node:test';
import { bulbTypes, products, inquiryMessage, peso } from '../src/data/products.ts';

test('all 18 socket prices match the official price list', () => {
  assert.deepEqual(bulbTypes, ['H4', 'H11', '9005', '9006', 'H1', 'H7']);
  assert.deepEqual(products.map(p => [p.id, p.lumensPair, p.wattsPair, p.color,
    ...bulbTypes.map(socket => p.prices[socket])]), [
    ['s3', 18000, 100, 'White', 1400, 1300, 1300, 1300, 1300, 1300],
    ['s2', 20000, 110, 'White', 1500, 1400, 1400, 1400, 1400, 1400],
    ['s1', 30000, 130, 'White', 1900, 1800, 1800, 1800, 1800, 1800],
  ]);
});

test('inquiry uses the displayed price for the selected model and socket', () => {
  assert.equal(peso(1500), '₱1,500');
  for (const product of products) {
    for (const socket of bulbTypes) {
      assert.equal(inquiryMessage(product, socket),
        `Hi Nightlux! I'm interested in ${product.name}, ${socket} (${peso(product.prices[socket])}). Is it available and compatible with my vehicle?`);
    }
  }
});
