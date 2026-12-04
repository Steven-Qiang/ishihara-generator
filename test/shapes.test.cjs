const assert = require('node:assert/strict');
const { mkdtemp, rm, stat } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { test } = require('node:test');
const { IshiharaGenerator } = require('../dist/index.js');

test('renders a geometric symbol instead of text', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ishihara-'));

  try {
    const generator = new IshiharaGenerator(128, 128, { symbol: 'star' });
    await generator.generate(100);

    const output = join(dir, 'symbol.png');
    await generator.save(output);

    const info = await stat(output);
    assert.ok(info.size > 0, 'the symbol plate should not be empty');
  }
  finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('renders polygon tiles with the palette inverted', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ishihara-'));

  try {
    const generator = new IshiharaGenerator(128, 128, {
      shape: 'polygon',
      invert: true,
      text: '7',
    });
    await generator.generate(120);

    const output = join(dir, 'polygon.png');
    await generator.save(output);

    const info = await stat(output);
    assert.ok(info.size > 0, 'the polygon plate should not be empty');
  }
  finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('renders a tracing path', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ishihara-'));

  try {
    const generator = new IshiharaGenerator(128, 128, { tracing: true });
    await generator.generate(100);

    const output = join(dir, 'tracing.png');
    await generator.save(output);

    const info = await stat(output);
    assert.ok(info.size > 0, 'the tracing plate should not be empty');
  }
  finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('renders at low saturation', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ishihara-'));

  try {
    const generator = new IshiharaGenerator(128, 128, { saturation: 0.2, text: '9' });
    await generator.generate(100);

    const output = join(dir, 'saturation.png');
    await generator.save(output);

    const info = await stat(output);
    assert.ok(info.size > 0, 'the desaturated plate should not be empty');
  }
  finally {
    await rm(dir, { recursive: true, force: true });
  }
});
