const assert = require('node:assert/strict');
const { mkdtemp, rm, stat } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { test } = require('node:test');
const { generatePlateSet } = require('../dist/index.js');

test('writes a numbered plate set', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ishihara-set-'));

  try {
    const paths = await generatePlateSet(dir, {
      count: 3,
      width: 64,
      height: 64,
      circles: 20,
      digits: '123',
    });

    assert.equal(paths.length, 3, 'three plates should be written');

    for (const path of paths) {
      const info = await stat(path);
      assert.ok(info.size > 0, `${path} should not be empty`);
    }
  }
  finally {
    await rm(dir, { recursive: true, force: true });
  }
});
