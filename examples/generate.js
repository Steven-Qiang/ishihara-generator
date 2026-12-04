const { IshiharaGenerator } = require('../dist/index.js');

(async () => {
  const [width, height] = [1024, 1024];
  const generator = new IshiharaGenerator(width, height, {
    text: '74',
    fontSize: width / 2.5,
  });

  await generator.generate(2500);
  await generator.save('assets/test_output.png');

  console.log('assets/test_output.png');
})();
