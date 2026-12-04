const { IshiharaGenerator } = require('../dist/index.js');

(async () => {
  const generator = new IshiharaGenerator(512, 512, {
    style: 'hex',
    targets: [
      { text: 'A', x: 0.32, y: 0.38, size: 0.32, rotation: 0.45, color: '#2f5f96' },
      { symbol: 'star', x: 0.7, y: 0.64, size: 0.3, rotation: 0.2, color: '#e8734a' },
    ],
  });

  await generator.generate(2000);
  await generator.save('assets/multi-target.png');

  console.log('assets/multi-target.png');
})();
