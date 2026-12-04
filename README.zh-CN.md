# ishihara-generator

[![npm](https://img.shields.io/npm/v/ishihara-generator.js.svg)](https://www.npmjs.com/package/ishihara-generator.js)
[![license](https://img.shields.io/npm/l/ishihara-generator.js.svg)](LICENSE)

[English](README.md) | **简体中文**

生成任意文字、画布尺寸与字体的石原氏色盲检测图。

圆点随机铺满画布，按两套色板着色：落在文字遮罩内的圆取 `ON` 色板，其余取 `OFF` 色板。这样生成的图，
正常色觉与红绿色盲看到的图案不同。

## 安装

```bash
npm i ishihara-generator.js
# or
yarn add ishihara-generator.js
# or
pnpm i ishihara-generator.js
```

## 用法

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

![效果](assets/test_output.png)

## API

### `new IshiharaGenerator(width, height, options?)`

| 选项              | 类型       | 默认值                   | 说明                              |
| ----------------- | ---------- | ------------------------ | --------------------------------- |
| `text`            | `string`   | `'74'`                   | 绘制在图中的文字                  |
| `fontSize`        | `number`   | `min(width, height) / 3` | 字号，单位像素                    |
| `fontPath`        | `string`   | 无                       | 字体文件路径，注册为 `CustomFont` |
| `backgroundColor` | `string`   | `'#ffffff'`              | 画布背景色，CSS 颜色字符串        |
| `colors.on`       | `string[]` | 暖橙                     | 落在文字上的圆的色板              |
| `colors.off`      | `string[]` | 淡黄绿                   | 其余圆的色板                      |
| `minRadius`       | `number`   | `(width + height) / 500` | 圆的最小半径                      |
| `maxRadius`       | `number`   | `(width + height) / 180` | 圆的最大半径                      |
| `seed`            | `number`   | 无                       | 固定随机种子，结果可复现          |

### `generate(totalCircles?)`

不重叠地铺圆，最多 `totalCircles` 个（默认 `2000`）。每个圆最多重试 100 次，失败就丢弃，
所以实际数量通常少于请求值。

### `save(outputPath)`

把生成结果写成 PNG 文件。

## 环境要求

Node.js `^18.17.0 || ^20.3.0 || >=21.0.0`

## 开发

```bash
pnpm install
pnpm build      # tsc -> dist/
pnpm test       # build + node --test
pnpm lint       # eslint
```

## 许可证

MIT
