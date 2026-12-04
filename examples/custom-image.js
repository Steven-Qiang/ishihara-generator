const { IshiharaGenerator } = require('../dist/index.js');

(async () => {
  const generator = new IshiharaGenerator(512, 512, {
    style: 'hex',
    image: 'assets/mask-heart.svg',
  });

  await generator.generate(2000);
  await generator.save('assets/custom-image.png');

  console.log('assets/custom-image.png');
})();
