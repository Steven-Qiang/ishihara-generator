# ishihara-generator

[![npm](https://img.shields.io/npm/v/ishihara-generator.js.svg)](https://www.npmjs.com/package/ishihara-generator.js)
[![license](https://img.shields.io/npm/l/ishihara-generator.js.svg)](LICENSE)

[English](README.md) | **简体中文**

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

| 命令       | 选项                                                                                                                                          |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `generate` | `--text`、`--symbol`、`--tracing`、`--size`、`--circles`、`--style`、`--shape`、`--palette`、`--invert`、`--saturation`、`--seed`、`--output` |
| `simulate` | `--type`（`protanopia`、`deuteranopia`、`tritanopia`、`achromatopsia`）、`--input`、`--output`                                                |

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
| `symbol`          | `'circle' \| 'cross' \| 'triangle' \| 'square' \| 'star'`            | 无                       | 几何图形，设置后代替 `text`       |
| `tracing`         | `boolean`                                                            | `false`                  | 画路径而不是文字或图形            |
| `fontSize`        | `number`                                                             | `min(width, height) / 3` | 字号，单位像素                    |
| `fontPath`        | `string`                                                             | 无                       | 字体文件路径，注册为 `CustomFont` |
| `backgroundColor` | `string`                                                             | `'#ffffff'`              | 画布背景色，CSS 颜色字符串        |
| `palette`         | `'classic' \| 'blue-yellow' \| 'monochrome'`                         | `'classic'`              | 内置色板，设置了 `colors` 时忽略  |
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

布局、色板计算与渲染都是纯函数，可以不经过类直接使用：

```js
const { classicLayout, createTextMask, renderPlate, adjustSaturation } = require('ishihara-generator.js');
```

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
pnpm lint       # eslint
```

## 许可证

MIT
