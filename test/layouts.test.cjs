const assert = require('node:assert/strict');
const { test } = require('node:test');
const { IshiharaGenerator } = require('../dist/index.js');

const STYLES = ['classic', 'grid', 'gradient', 'hex', 'rings', 'stripes'];

for (const style of STYLES) {
  test(`renders the ${style} layout`, async () => {
    const generator = new IshiharaGenerator(128, 128, { style, seed: 1 });
    await generator.generate(100);

    const svg = generator.toSvg();
    const dots = (svg.match(/<circle/g) || []).length;

    assert.ok(dots > 0, `${style} should place at least one circle`);
    assert.ok(svg.includes('<rect'), `${style} should paint a background`);
  });
}
