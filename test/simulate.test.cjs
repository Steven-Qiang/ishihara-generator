const assert = require('node:assert/strict');
const { mkdtemp, rm, stat } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { test } = require('node:test');
const { IshiharaGenerator, simulateColorBlindness } = require('../dist/index.js');

test('simulates deuteranopia', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ishihara-'));

  try {
    const generator = new IshiharaGenerator(64, 64);
    await generator.generate(50);

    const plate = join(dir, 'plate.png');
    await generator.save(plate);

    const output = join(dir, 'simulated.png');
    await simulateColorBlindness(plate, output, 'deuteranopia');

    const info = await stat(output);
    assert.ok(info.size > 0, 'the simulated file should not be empty');
  }
  finally {
    await rm(dir, { recursive: true, force: true });
  }
});
