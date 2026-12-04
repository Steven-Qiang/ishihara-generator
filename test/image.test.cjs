const assert = require('node:assert/strict');
const { mkdtemp, rm, stat, writeFile } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { test } = require('node:test');
const { createCanvas } = require('@napi-rs/canvas');
const { hueRing, IshiharaGenerator } = require('../dist/index.js');

test('uses a custom image as the target mask', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ishihara-image-'));

  try {
    const mask = createCanvas(64, 64);
    const maskCtx = mask.getContext('2d');
    maskCtx.fillStyle = '#ffffff';
    maskCtx.beginPath();
    maskCtx.arc(32, 32, 24, 0, Math.PI * 2);
    maskCtx.fill();

    const maskPath = join(dir, 'mask.png');
    await writeFile(maskPath, mask.toBuffer('image/png'));

    const generator = new IshiharaGenerator(128, 128, { image: maskPath });
    await generator.generate(100);

    const output = join(dir, 'plate.png');
    await generator.save(output);

    const info = await stat(output);
    assert.ok(info.size > 0, 'the plate should not be empty');
  }
  finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('draws several targets with their own positions', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ishihara-targets-'));

  try {
    const generator = new IshiharaGenerator(128, 128, {
      targets: [
        { text: '1', x: 0.3, y: 0.3, size: 0.3 },
        { symbol: 'star', x: 0.7, y: 0.7, size: 0.3 },
      ],
    });
    await generator.generate(100);

    const output = join(dir, 'targets.png');
    await generator.save(output);

    const info = await stat(output);
    assert.ok(info.size > 0, 'the plate should not be empty');
  }
  finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('rotates targets and colours them independently', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'ishihara-rotated-'));

  try {
    const generator = new IshiharaGenerator(128, 128, {
      targets: [
        { text: 'A', x: 0.3, y: 0.4, size: 0.3, rotation: 0.5, color: '#2f5f96' },
        { symbol: 'star', x: 0.7, y: 0.6, size: 0.28, rotation: 0.2, color: '#e8734a' },
      ],
    });
    await generator.generate(100);

    const output = join(dir, 'rotated.png');
    await generator.save(output);

    const info = await stat(output);
    assert.ok(info.size > 0, 'the plate should not be empty');
  }
  finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('exposes the D-15 hue ring', () => {
  const ring = hueRing(16);

  assert.equal(ring.length, 16, 'the ring should hold sixteen colours');
  assert.equal(new Set(ring).size, 16, 'every colour should be distinct');
});
