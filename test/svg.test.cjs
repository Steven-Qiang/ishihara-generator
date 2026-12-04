const assert = require('node:assert/strict');
const { test } = require('node:test');
const { IshiharaGenerator, renderPlateSvg } = require('../dist/index.js');

test('renders plates as SVG markup', async () => {
  const generator = new IshiharaGenerator(128, 128);
  await generator.generate(20);

  const svg = generator.toSvg();

  assert.ok(svg.startsWith('<svg'), 'the document should start with the svg element');
  assert.ok(svg.endsWith('</svg>'), 'the document should be closed');
  assert.ok(svg.includes('<rect'), 'the background should be a rect');
  assert.ok(svg.includes('<circle'), 'dots should be circles');
});

test('renders polygon tiles as SVG polygons', () => {
  const svg = renderPlateSvg({
    width: 64,
    height: 64,
    circles: [
      { x: 32, y: 32, radius: 10, color: '#e8734a' },
      { x: 16, y: 16, radius: 8, color: '#2f5f96', sides: 5, rotation: 0.3 },
    ],
    backgroundColor: '#ffffff',
  });

  assert.equal((svg.match(/<circle/g) || []).length, 1, 'one round dot');
  assert.equal((svg.match(/<polygon/g) || []).length, 1, 'one polygon tile');
  assert.ok(svg.includes('fill="#2f5f96"'), 'the polygon keeps its colour');
});
