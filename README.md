# ishihara-generator

[![npm](https://img.shields.io/npm/v/ishihara-generator.js.svg)](https://www.npmjs.com/package/ishihara-generator.js)
[![license](https://img.shields.io/npm/l/ishihara-generator.js.svg)](LICENSE)

**English** | [简体中文](README.zh-CN.md)

Generate Ishihara colour blindness test plates for any text, canvas size and font.

Circles are placed at random across the canvas and coloured from two palettes: the circles inside the
text mask take the `ON` palette, everything else takes the `OFF` palette. A plate built this way reads
differently for normal colour vision and for red-green colour blindness.

## Install

```bash
npm i ishihara-generator.js
# or
yarn add ishihara-generator.js
# or
pnpm i ishihara-generator.js
```

## Usage

```js
const { IshiharaGenerator } = require('ishihara-generator.js');

const [width, height] = [1024, 1024];
const generator = new IshiharaGenerator(width, height, {
  text: '1234',
  fontSize: width / 3,
});

await generator.generate(1500);
await generator.save('output.png');
```

![output](assets/test_output.png)

## API

### `new IshiharaGenerator(width, height, options?)`

| option            | type       | default                  | description                                     |
| ----------------- | ---------- | ------------------------ | ----------------------------------------------- |
| `text`            | `string`   | `'74'`                   | Text drawn into the plate                       |
| `fontSize`        | `number`   | `min(width, height) / 3` | Font size in pixels                             |
| `fontPath`        | `string`   | none                     | Path to a font file, registered as `CustomFont` |
| `backgroundColor` | `string`   | `'#ffffff'`              | Canvas background listed as a CSS colour        |
| `colors.on`       | `string[]` | warm orange              | Palette for circles inside the text             |
| `colors.off`      | `string[]` | muted yellow-green       | Palette for all other circles                   |
| `minRadius`       | `number`   | `(width + height) / 500` | Smallest circle radius                          |
| `maxRadius`       | `number`   | `(width + height) / 180` | Largest circle radius                           |
| `seed`            | `number`   | none                     | Fixed seed for reproducible output              |

### `generate(totalCircles?)`

Places circles without overlap, up to `totalCircles` (default `2000`). Each circle is retried up to 100
times before it is dropped, so the final count is usually lower than the requested one.

### `save(outputPath)`

Writes the plate as a PNG file.

## Requirements

Node.js `^18.17.0 || ^20.3.0 || >=21.0.0`

## Development

```bash
pnpm install
pnpm build      # tsc -> dist/
pnpm test       # build + node --test
pnpm lint       # eslint
```

## License

MIT
