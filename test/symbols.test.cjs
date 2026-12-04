const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createRandom, IshiharaGenerator } = require('../dist/index.js');

const SYMBOLS = ['circle', 'cross', 'triangle', 'square', 'pentagon', 'hexagon', 'diamond', 'star', 'ring', 'arrow', 'heart'];

for (const symbol of SYMBOLS) {
  test(`draws the ${symbol} symbol`, async () => {
    const generator = new IshiharaGenerator(96, 96, { symbol, seed: 1 });
    await generator.generate(50);

    assert.ok(generator.toSvg().includes('<circle'), `${symbol} should place circles`);
  });
}

test('creates a reproducible sequence with a seed', () => {
  const first = createRandom(42);
  const second = createRandom(42);

  assert.equal(first(), second());
  assert.equal(first(), second());
  assert.equal(first(), second());
});

test('falls back to Math.random without a seed', () => {
  const random = createRandom();

  assert.equal(typeof random(), 'number');
});
