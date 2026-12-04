# ishihara-generator

[![npm](https://img.shields.io/npm/v/ishihara-generator.js.svg)](https://www.npmjs.com/package/ishihara-generator.js)
[![license](https://img.shields.io/npm/l/ishihara-generator.js.svg)](LICENSE)

**English** | [简体中文](README.zh-CN.md)

[**Live demo**](https://steven-qiang.github.io/ishihara-generator/) · generate plates in the browser, no install

Generate Ishihara colour blindness test plates, and see them the way colour blind people do.

## Gallery

| <img src="assets/gallery-sb.png" width="256" alt="plate"> | <img src="assets/gallery-zh.png" width="256" alt="plate"> |
| --------------------------------------------------------- | --------------------------------------------------------- |
| `--text sb`                                               | `--text 傻逼`                                             |

### Styles

| <img src="assets/gallery-style-classic.png" width="200" alt="classic layout"> | <img src="assets/gallery-style-grid.png" width="200" alt="grid layout"> | <img src="assets/gallery-style-gradient.png" width="200" alt="gradient layout"> |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `--style classic`                                                             | `--style grid`                                                          | `--style gradient`                                                              |

| <img src="assets/gallery-style-hex.png" width="200" alt="hex layout"> | <img src="assets/gallery-style-rings.png" width="200" alt="rings layout"> | <img src="assets/gallery-style-stripes.png" width="200" alt="stripes layout"> |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `--style hex`                                                         | `--style rings`                                                           | `--style stripes`                                                             |

### Tile shapes and other options

| <img src="assets/gallery-polygon.png" width="200" alt="polygon tiles"> | <img src="assets/gallery-blue-yellow.png" width="200" alt="blue-yellow palette"> | <img src="assets/gallery-monochrome.png" width="200" alt="monochrome palette"> |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `--shape polygon`                                                      | `--palette blue-yellow`                                                          | `--palette monochrome`                                                         |

| <img src="assets/gallery-hidden.png" width="200" alt="hidden plate"> | <img src="assets/gallery-tracing.png" width="200" alt="tracing plate"> | <img src="assets/gallery-symbol.png" width="200" alt="symbol plate"> |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `--invert`                                                           | `--tracing`                                                            | `--symbol star`                                                      |

| <img src="assets/gallery-normal.png" width="200" alt="normal vision"> | <img src="assets/gallery-deuteranopia.png" width="200" alt="deuteranopia"> | <img src="assets/gallery-saturation.png" width="200" alt="low saturation"> |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| normal vision                                                         | `simulate --type deuteranopia`                                             | `--saturation 0.35`                                                        |

| <img src="assets/palette-d15.png" width="200" alt="D-15 hue ring"> | <img src="assets/multi-target.png" width="200" alt="several targets"> | <img src="assets/custom-image.png" width="200" alt="custom image mask"> |
| ------------------------------------------------------------------ | --------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `--palette d15`                                                    | `targets: [...]`                                                      | `--image mask.svg`                                                      |

The hidden plate reads only with a red-green deficiency. The tracing plate asks the subject to follow
the curve instead of naming a digit.

## Install

```bash
npm i ishihara-generator.js
# or
yarn add ishihara-generator.js
# or
pnpm i ishihara-generator.js
```

## CLI

```bash
npx ishihara-generator.js generate --text 42 --output plate.png
npx ishihara-generator.js simulate --type deuteranopia --input plate.png --output seen.png
```

| command    | options                                                                                                                                                              |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `generate` | `--text`, `--symbol`, `--tracing`, `--image`, `--size`, `--circles`, `--style`, `--shape`, `--palette`, `--invert`, `--saturation`, `--format`, `--seed`, `--output` |
| `set`      | `--count`, `--digits`, `--size`, `--circles`, `--style`, `--palette`, `--seed`, `--output`                                                                           |
| `simulate` | `--type` (`protanopia`, `deuteranopia`, `tritanopia`, `achromatopsia`), `--input`, `--output`                                                                        |

`set` writes a numbered set with one digit per plate, the way a printed edition ships 24 or 38 plates:

```bash
npx ishihara-generator.js set --count 10 --output ./plates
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
await generator.save('plate.png');
```

## Targets

Pass an array and every target carries its own position, size, rotation and colour:

```js
const generator = new IshiharaGenerator(1024, 1024, {
  targets: [
    { text: 'A', x: 0.32, y: 0.38, size: 0.32, rotation: 0.45, color: '#2f5f96' },
    { symbol: 'star', x: 0.7, y: 0.64, size: 0.3, rotation: 0.2, color: '#e8734a' },
    { image: './logo.png', x: 0.5, y: 0.85, size: 0.18 },
  ],
});
```

| field      | meaning                                                  |
| ---------- | -------------------------------------------------------- |
| `text`     | a string, drawn at the target centre                     |
| `symbol`   | `circle`, `cross`, `triangle`, `square`, `pentagon`, `hexagon`, `diamond`, `star`, `ring`, `arrow` or `heart` |
| `image`    | a file whose bright pixels join the target               |
| `x` / `y`  | centre, 0-1 of the canvas width and height               |
| `size`     | bounding size, 0-1 of the shorter canvas side            |
| `rotation` | radians, clockwise                                       |
| `color`    | overrides the palette for the tiles covering this target |

Coordinates are fractions, so the layout survives a canvas resize. When `targets` is set it overrides
the single `text` / `symbol` / `image` / `tracing` settings.

## SVG output

Pass `--format svg` and the plate is written as vector markup instead of a bitmap:

```bash
npx ishihara-generator.js generate --text 74 --format svg --output plate.svg
```

```js
const generator = new IshiharaGenerator(1024, 1024);
await generator.generate(2000);

const svg = generator.toSvg();
```

`renderPlateSvg({ width, height, circles, backgroundColor })` produces the same markup from a plain
circle array, without touching the canvas.

## Browser

The package ships a browser bundle, built from the same layout, palette and colour code the Node entry
uses:

```html
<script src="https://unpkg.com/ishihara-generator.js"></script>
<script>
  const circles = await Ishihara.buildPlate({
    width: 512,
    height: 512,
    text: '42',
    style: 'hex',
    palette: 'd15',
  });

  const canvas = document.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  for (const circle of circles) {
    ctx.beginPath();
    ctx.arc(circle.x, circle.y, circle.radius, 0, Math.PI * 2);
    ctx.fillStyle = circle.color;
    ctx.fill();
  }
</script>
```

The bundle exposes `buildPlate()`, the six layout functions and the built-in palettes. It returns the
circle array and leaves drawing to the page, so the browser and Node runs share one implementation of
the mask, layout, palette and colour maths.

Pin a version with `https://unpkg.com/ishihara-generator.js@1.2.0` if you need a stable build. The
bundle is rebuilt by `pnpm build:browser`, and `pnpm check` rebuilds it too.

## Colour blindness simulation

```js
const { simulateColorBlindness } = require('ishihara-generator.js');

await simulateColorBlindness('plate.png', 'seen.png', 'deuteranopia');
```

The transformation uses the Machado et al. (2009) matrices. It takes any PNG, not only plates.

## API

### `new IshiharaGenerator(width, height, options?)`

| option            | type                                                                 | default                  | description                                     |
| ----------------- | -------------------------------------------------------------------- | ------------------------ | ----------------------------------------------- |
| `text`            | `string`                                                             | `'74'`                   | Text drawn into the plate                       |
| `symbol`          | `'circle' \| 'cross' \| 'triangle' \| 'square' \| 'pentagon' \| 'hexagon' \| 'diamond' \| 'star' \| 'ring' \| 'arrow' \| 'heart'` | none | Geometric target drawn instead of `text` |
| `tracing`         | `boolean`                                                            | `false`                  | Draw a tracing path instead of a target         |
| `image`           | `string`                                                             | none                     | Image whose bright pixels become the target     |
| `targets`         | `PlateTarget[]`                                                      | none                     | Several targets, each with its own placement    |
| `fontSize`        | `number`                                                             | `min(width, height) / 3` | Font size in pixels                             |
| `fontPath`        | `string`                                                             | none                     | Path to a font file, registered as `CustomFont` |
| `backgroundColor` | `string`                                                             | `'#ffffff'`              | Canvas background as a CSS colour               |
| `palette`         | `'classic' \| 'blue-yellow' \| 'monochrome' \| 'd15'`                | `'classic'`              | Built-in palette, ignored when `colors` is set  |
| `colors.on`       | `string[]`                                                           | warm orange              | Palette for circles inside the text             |
| `colors.off`      | `string[]`                                                           | muted yellow-green       | Palette for all other circles                   |
| `style`           | `'classic' \| 'grid' \| 'gradient' \| 'hex' \| 'rings' \| 'stripes'` | `'classic'`              | Circle layout                                   |
| `shape`           | `'dot' \| 'polygon'`                                                 | `'dot'`                  | Background tile shape                           |
| `invert`          | `boolean`                                                            | `false`                  | Swap the palettes, for hidden plates            |
| `saturation`      | `number`                                                             | `1`                      | Scale palette saturation, for graded difficulty |
| `minRadius`       | `number`                                                             | `(width + height) / 500` | Smallest circle radius                          |
| `maxRadius`       | `number`                                                             | `(width + height) / 180` | Largest circle radius                           |
| `seed`            | `number`                                                             | none                     | Fixed seed for reproducible output              |

### `generate(totalCircles?)`

Places circles without overlap, up to `totalCircles` (default `2000`). Each circle is retried up to 100
times before it is dropped, so the final count is usually lower than the requested one.

### `save(outputPath)`

Writes the plate as a PNG file.

### `simulateColorBlindness(inputPath, outputPath, type)`

Reads an image and writes the version seen through `type`: `protanopia`, `deuteranopia`, `tritanopia`
or `achromatopsia`.

### Standalone modules

Every export is a pure function or a plain value, usable without the class:

| export                                                                                  | what it does                                             |
| --------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `classicLayout` `gridLayout` `gradientLayout` `hexLayout` `ringsLayout` `stripesLayout` | place circles from a `LayoutContext`                     |
| `createTextMask`                                                                        | rasterise text, a symbol, a path or an image into a mask |
| `renderPlate`                                                                           | circles to a PNG buffer                                  |
| `renderPlateSvg`                                                                        | circles to SVG markup                                    |
| `adjustSaturation`                                                                      | scale a palette's saturation                             |
| `hueRing`                                                                               | build an evenly spaced hue ring                          |
| `createRandom`                                                                          | seeded random function                                   |
| `drawSymbol` `drawTracingPath`                                                          | draw one shape on a 2D context                           |
| `generatePlateSet`                                                                      | write a numbered set of plates                           |
| `simulateColorBlindness`                                                                | rewrite an image as a deficiency sees it                 |
| `PALETTES`                                                                              | the built-in palettes                                    |
| `SpatialGrid`                                                                           | overlap index used by the random layouts                 |

## Which plate family this emulates

| what you get                 | plate family it emulates          | option             |
| ---------------------------- | --------------------------------- | ------------------ |
| round dot background         | Ishihara, Stilling, Velhagen, TMC | `shape: 'dot'`     |
| irregular polygon background | 俞自萍                            | `shape: 'polygon'` |
| digits                       | Ishihara, TMC, 俞自萍             | `text: '42'`       |
| geometric target             | HRR, Waggoner                     | `symbol`           |
| tracing lines                | Ishihara                          | `tracing: true`    |
| hidden plates                | Ishihara                          | `invert: true`     |
| graded difficulty            | HRR, TMC                          | `saturation`       |

See [the plate family notes](https://github.com/Steven-Qiang/ishihara-generator/blob/main/docs/colour-vision-tests.md) for the full comparison of the plate
families this is based on.

## Requirements

Node.js `^18.17.0 || ^20.3.0 || >=21.0.0`

## Development

```bash
pnpm install
pnpm build      # tsc -> dist/
pnpm test       # build + node --test
pnpm example    # regenerate assets/test_output.png
pnpm example:targets   # several placed targets
pnpm example:svg       # SVG output
pnpm example:image     # custom image mask
pnpm check      # build + lint + test
pnpm coverage   # line and branch coverage
pnpm bench      # layout timings at 1000 / 5000 / 10000 circles
pnpm lint       # eslint
```

## License

MIT
