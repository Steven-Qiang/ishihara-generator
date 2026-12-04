# ishihara-generator

[![npm](https://img.shields.io/npm/v/ishihara-generator.js.svg)](https://www.npmjs.com/package/ishihara-generator.js)
[![license](https://img.shields.io/npm/l/ishihara-generator.js.svg)](LICENSE)

[English](README.md) | **简体中文**

[**在线演示**](https://steven-qiang.github.io/ishihara-generator/) · 在浏览器里直接生成，不用安装

生成石原氏色盲检测图，并看到色盲眼中的效果。

## 效果展示

| <img src="assets/gallery-sb.png" width="256" alt="检测图"> | <img src="assets/gallery-zh.png" width="256" alt="检测图"> |
| ---------------------------------------------------------- | ---------------------------------------------------------- |
| `--text sb`                                                | `--text 傻逼`                                              |

### 排布样式

| <img src="assets/gallery-style-classic.png" width="200" alt="经典排布"> | <img src="assets/gallery-style-grid.png" width="200" alt="网格排布"> | <img src="assets/gallery-style-gradient.png" width="200" alt="渐变排布"> |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `--style classic`                                                       | `--style grid`                                                       | `--style gradient`                                                       |

| <img src="assets/gallery-style-hex.png" width="200" alt="蜂窝排布"> | <img src="assets/gallery-style-rings.png" width="200" alt="同心环排布"> | <img src="assets/gallery-style-stripes.png" width="200" alt="条纹排布"> |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `--style hex`                                                       | `--style rings`                                                         | `--style stripes`                                                       |

### 色块形状与其他选项

| <img src="assets/gallery-polygon.png" width="200" alt="多边形色块"> | <img src="assets/gallery-blue-yellow.png" width="200" alt="蓝黄配色"> | <img src="assets/gallery-monochrome.png" width="200" alt="灰度配色"> |
| ------------------------------------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `--shape polygon`                                                   | `--palette blue-yellow`                                               | `--palette monochrome`                                               |

| <img src="assets/gallery-hidden.png" width="200" alt="隐藏板"> | <img src="assets/gallery-tracing.png" width="200" alt="描线板"> | <img src="assets/gallery-symbol.png" width="200" alt="图形板"> |
| -------------------------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------- |
| `--invert`                                                     | `--tracing`                                                     | `--symbol star`                                                |

| <img src="assets/gallery-normal.png" width="200" alt="正常色觉"> | <img src="assets/gallery-deuteranopia.png" width="200" alt="绿色盲"> | <img src="assets/gallery-saturation.png" width="200" alt="低饱和度"> |
| ---------------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 正常色觉                                                         | `simulate --type deuteranopia`                                       | `--saturation 0.35`                                                  |

| <img src="assets/palette-d15.png" width="200" alt="D-15 色环"> | <img src="assets/multi-target.png" width="200" alt="多目标"> | <img src="assets/custom-image.png" width="200" alt="自定义图片"> |
| -------------------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------- |
| `--palette d15`                                                | `targets: [...]`                                             | `--image mask.svg`                                               |

隐藏板只有红绿色盲能读出图案；描线板让受试者沿着曲线描一遍，而不是念数字。

## 安装

```bash
npm i ishihara-generator.js
# or
yarn add ishihara-generator.js
# or
pnpm i ishihara-generator.js
```

## 命令行

```bash
npx ishihara-generator.js generate --text 42 --output plate.png
npx ishihara-generator.js simulate --type deuteranopia --input plate.png --output seen.png
```

| 命令       | 选项                                                                                                                                                                 |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `generate` | `--text`、`--symbol`、`--tracing`、`--image`、`--size`、`--circles`、`--style`、`--shape`、`--palette`、`--invert`、`--saturation`、`--format`、`--seed`、`--output` |
| `set`      | `--count`、`--digits`、`--size`、`--circles`、`--style`、`--palette`、`--seed`、`--output`                                                                           |
| `simulate` | `--type`（`protanopia`、`deuteranopia`、`tritanopia`、`achromatopsia`）、`--input`、`--output`                                                                       |

## 用法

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

## 多目标

传一个数组，每个目标各自控制位置、大小、旋转和颜色：

```js
const generator = new IshiharaGenerator(1024, 1024, {
  targets: [
    { text: 'A', x: 0.32, y: 0.38, size: 0.32, rotation: 0.45, color: '#2f5f96' },
    { symbol: 'star', x: 0.7, y: 0.64, size: 0.3, rotation: 0.2, color: '#e8734a' },
    { image: './logo.png', x: 0.5, y: 0.85, size: 0.18 },
  ],
});
```

| 字段       | 含义                                              |
| ---------- | ------------------------------------------------- |
| `text`     | 一段文字，画在目标中心                            |
| `symbol`   | `circle`、`cross`、`triangle`、`square`、`pentagon`、`hexagon`、`diamond`、`star`、`ring`、`arrow` 或 `heart` |
| `image`    | 图片文件，亮部并入图案                            |
| `x` / `y`  | 中心点，0-1 相对画布宽高                          |
| `size`     | 尺寸，0-1 相对画布短边                            |
| `rotation` | 弧度，顺时针                                      |
| `color`    | 覆盖色板，只作用于该目标覆盖的色块                |

坐标都是比例值，换画布尺寸时布局不会乱。传了 `targets` 就会覆盖单个的 `text` / `symbol` / `image` / `tracing`。

## SVG 输出

加 `--format svg` 就输出矢量标记，而不是位图：

```bash
npx ishihara-generator.js generate --text 74 --format svg --output plate.svg
```

```js
const generator = new IshiharaGenerator(1024, 1024);
await generator.generate(2000);

const svg = generator.toSvg();
```

`renderPlateSvg({ width, height, circles, backgroundColor })` 用同一个圆数组直接产出标记，不经过 canvas。

## 浏览器

包内附带浏览器 bundle，与 Node 入口共用同一套布局、色板与颜色代码：

```html
<script src="https://unpkg.com/ishihara-generator.js/docs/ishihara-generator.js"></script>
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

bundle 暴露 `buildPlate()`、六个布局函数与内置色板。它只返回圆数组，绘制交给页面，所以浏览器与
Node 共用同一份遮罩、布局、色板与颜色计算。

`unpkg` 与 `jsdelivr` 字段指向这个文件，所以 `https://unpkg.com/ishihara-generator.js` 会直接解析到
bundle。重新打包用 `pnpm build:browser`，`pnpm check` 也会一并重建。

## 色盲模拟

```js
const { simulateColorBlindness } = require('ishihara-generator.js');

await simulateColorBlindness('plate.png', 'seen.png', 'deuteranopia');
```

转换使用 Machado et al. (2009) 的矩阵，接受任意 PNG，不限于检测图。

## API

### `new IshiharaGenerator(width, height, options?)`

| 选项              | 类型                                                                 | 默认值                   | 说明                              |
| ----------------- | -------------------------------------------------------------------- | ------------------------ | --------------------------------- |
| `text`            | `string`                                                             | `'74'`                   | 绘制在图中的文字                  |
| `symbol`          | `'circle' \| 'cross' \| 'triangle' \| 'square' \| 'pentagon' \| 'hexagon' \| 'diamond' \| 'star' \| 'ring' \| 'arrow' \| 'heart'` | 无 | 几何图形，设置后代替 `text` |
| `tracing`         | `boolean`                                                            | `false`                  | 画路径而不是文字或图形            |
| `image`           | `string`                                                             | 无                       | 用图片的亮部作为图案              |
| `targets`         | `PlateTarget[]`                                                      | 无                       | 多个目标，各自定位与缩放          |
| `fontSize`        | `number`                                                             | `min(width, height) / 3` | 字号，单位像素                    |
| `fontPath`        | `string`                                                             | 无                       | 字体文件路径，注册为 `CustomFont` |
| `backgroundColor` | `string`                                                             | `'#ffffff'`              | 画布背景色，CSS 颜色字符串        |
| `palette`         | `'classic' \| 'blue-yellow' \| 'monochrome' \| 'd15'`                | `'classic'`              | 内置色板，设置了 `colors` 时忽略  |
| `colors.on`       | `string[]`                                                           | 暖橙                     | 落在文字上的圆的色板              |
| `colors.off`      | `string[]`                                                           | 淡黄绿                   | 其余圆的色板                      |
| `style`           | `'classic' \| 'grid' \| 'gradient' \| 'hex' \| 'rings' \| 'stripes'` | `'classic'`              | 圆的排布方式                      |
| `shape`           | `'dot' \| 'polygon'`                                                 | `'dot'`                  | 背景色块形状                      |
| `invert`          | `boolean`                                                            | `false`                  | 反转色板，用于隐藏板              |
| `saturation`      | `number`                                                             | `1`                      | 色板饱和度缩放，用于分级难度      |
| `minRadius`       | `number`                                                             | `(width + height) / 500` | 圆的最小半径                      |
| `maxRadius`       | `number`                                                             | `(width + height) / 180` | 圆的最大半径                      |
| `seed`            | `number`                                                             | 无                       | 固定随机种子，结果可复现          |

### `generate(totalCircles?)`

不重叠地铺圆，最多 `totalCircles` 个（默认 `2000`）。每个圆最多重试 100 次，失败就丢弃，
所以实际数量通常少于请求值。

### `save(outputPath)`

把生成结果写成 PNG 文件。

### `simulateColorBlindness(inputPath, outputPath, type)`

读取图片，输出以 `type` 视角看到的版本：`protanopia`、`deuteranopia`、`tritanopia` 或 `achromatopsia`。

### 独立模块

所有导出都是纯函数或纯值，可以不经过类直接使用：

| 导出                                                                                    | 作用                                 |
| --------------------------------------------------------------------------------------- | ------------------------------------ |
| `classicLayout` `gridLayout` `gradientLayout` `hexLayout` `ringsLayout` `stripesLayout` | 根据 `LayoutContext` 排布圆点        |
| `createTextMask`                                                                        | 把文字、图形、路径或图片栅格化成遮罩 |
| `renderPlate`                                                                           | 圆数组转 PNG buffer                  |
| `renderPlateSvg`                                                                        | 圆数组转 SVG 标记                    |
| `adjustSaturation`                                                                      | 缩放色板饱和度                       |
| `hueRing`                                                                               | 生成等距色相环                       |
| `createRandom`                                                                          | 带种子的随机函数                     |
| `drawSymbol` `drawTracingPath`                                                          | 在 2D 上下文里画一个形状             |
| `generatePlateSet`                                                                      | 批量写出编号板集                     |
| `simulateColorBlindness`                                                                | 按某种色觉缺陷重绘图片               |
| `PALETTES`                                                                              | 内置色板                             |
| `SpatialGrid`                                                                           | 随机布局用的重叠索引                 |

## 对应的检测卡体系

| 能力       | 对应体系                          | 选项               |
| ---------- | --------------------------------- | ------------------ |
| 圆点背景   | Ishihara、Stilling、Velhagen、TMC | `shape: 'dot'`     |
| 多边形背景 | 俞自萍                            | `shape: 'polygon'` |
| 数字       | Ishihara、TMC、俞自萍             | `text: '42'`       |
| 几何图形   | HRR、Waggoner                     | `symbol`           |
| 描线板     | Ishihara                          | `tracing: true`    |
| 隐藏板     | Ishihara                          | `invert: true`     |
| 分级难度   | HRR、TMC                          | `saturation`       |

各国检测卡的完整对比见 [docs/colour-vision-tests.md](docs/colour-vision-tests.md)。

## 环境要求

Node.js `^18.17.0 || ^20.3.0 || >=21.0.0`

## 开发

```bash
pnpm install
pnpm build      # tsc -> dist/
pnpm test       # build + node --test
pnpm example    # 重新生成 assets/test_output.png
pnpm example:targets   # 多目标示例
pnpm example:svg       # SVG 输出示例
pnpm example:image     # 自定义图片示例
pnpm check      # build + lint + test 一次跑
pnpm coverage   # 行与分支覆盖率
pnpm bench      # 各布局在 1000 / 5000 / 10000 圆下的耗时
pnpm lint       # eslint
```

## 许可证

MIT
