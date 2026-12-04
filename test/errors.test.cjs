const assert = require('node:assert/strict');
const { test } = require('node:test');
const { IshiharaGenerator } = require('../dist/index.js');

test('rejects an unknown style', async () => {
  const generator = new IshiharaGenerator(64, 64, { style: 'nope' });

  await assert.rejects(() => generator.generate(10), /Unknown style: nope/);
});

test('reports a missing image instead of failing silently', async () => {
  const generator = new IshiharaGenerator(64, 64, { image: 'missing.png' });

  await assert.rejects(() => generator.generate(10), /Failed to load image: missing\.png/);
});
