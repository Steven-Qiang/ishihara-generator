const { performance } = require('node:perf_hooks');
const { IshiharaGenerator } = require('../dist/index.js');

const STYLES = ['classic', 'grid', 'gradient', 'hex', 'rings', 'stripes'];
const COUNTS = [1000, 5000, 10000];

(async () => {
  const rows = [];

  for (const style of STYLES) {
    for (const count of COUNTS) {
      const generator = new IshiharaGenerator(1024, 1024, { style, seed: 1 });
      const start = performance.now();

      await generator.generate(count);
      generator.toSvg();

      rows.push({ style, count, ms: Math.round(performance.now() - start) });
    }
  }

  const header = ['style', ...COUNTS.map(count => String(count))];
  console.log(header.join('\t'));

  for (const style of STYLES) {
    const cells = COUNTS.map((count) => {
      const row = rows.find(entry => entry.style === style && entry.count === count);
      return `${row.ms}ms`;
    });
    console.log([style, ...cells].join('\t'));
  }
})();
