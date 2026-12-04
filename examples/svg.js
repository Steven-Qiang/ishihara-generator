const { writeFile } = require('node:fs/promises');
const { IshiharaGenerator } = require('../dist/index.js');

(async () => {
  const generator = new IshiharaGenerator(512, 512, { style: 'classic' });

  await generator.generate(2000);
  await writeFile('assets/plate.svg', generator.toSvg());

  console.log('assets/plate.svg');
})();
