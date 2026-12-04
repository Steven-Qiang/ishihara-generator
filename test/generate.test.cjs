const assert = require('node:assert/strict');
const { mkdtemp, rm, stat } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { test } = require('node:test');
const { IshiharaGenerator } = require('../dist/ishihara.js');

test('generates a non empty png', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ishihara-'));

  try {
    const generator = new IshiharaGenerator(256, 256);
    await generator.generate(200);

    const output = join(dir, 'output.png');
    await generator.save(output);

    const info = await stat(output);
    assert.ok(info.size > 0, 'the generated file should not be empty');
  }
  finally {
    await rm(dir, { recursive: true, force: true });
  }
});
