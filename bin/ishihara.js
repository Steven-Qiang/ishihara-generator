#!/usr/bin/env node
const { writeFile } = require('node:fs/promises');
const process = require('node:process');
const { IshiharaGenerator, generatePlateSet, simulateColorBlindness } = require('../dist/index.js');

const TYPES = ['protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia'];
const STYLES = ['classic', 'grid', 'gradient', 'hex', 'rings', 'stripes'];
const SHAPES = ['dot', 'polygon'];
const PALETTES = ['classic', 'blue-yellow', 'monochrome', 'd15'];
const SYMBOLS = ['circle', 'cross', 'triangle', 'square', 'pentagon', 'hexagon', 'diamond', 'star', 'ring', 'arrow', 'heart'];

/**
 * Read one option from a whitelist, or exit with the accepted values.
 * @param {unknown} value raw option value
 * @param {string[]} allowed accepted values
 * @param {string} name option name for the message
 * @param {string | undefined} fallback value when the option is absent
 * @returns {string | undefined} the accepted value
 */
function pick(value, allowed, name, fallback) {
  if (value === undefined) {
    return fallback;
  }

  if (typeof value === 'string' && allowed.includes(value)) {
    return value;
  }

  console.error(`${name} must be one of ${allowed.join(', ')}, got ${JSON.stringify(value)}`);
  process.exit(1);
}

/**
 * Read `--key value` pairs from an argument list.
 * @param {string[]} args arguments after the command
 * @returns {Record<string, string | boolean>} parsed flags
 */
function parseArgs(args) {
  const result = {};

  for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith('--')) {
      continue;
    }

    const key = args[i].slice(2);
    const value = args[i + 1];

    if (value === undefined || value.startsWith('--')) {
      result[key] = true;
    }
    else {
      result[key] = value;
      i++;
    }
  }

  return result;
}

function usage() {
  console.error(`Usage:
  ishihara generate [--text 74 | --symbol ${SYMBOLS.join('|')} | --tracing] [--size 1024] [--circles 2500] [--style ${STYLES.join('|')}] [--shape ${SHAPES.join('|')}] [--invert] [--saturation 0.6] [--palette ${PALETTES.join('|')}] [--format png|svg] [--seed 1] [--output output.png]
  ishihara set [--count 10] [--digits 0123456789] [--size 512] [--circles 2000] [--style ${STYLES.join('|')}] [--palette ${PALETTES.join('|')}] [--seed 1] [--output ./plates]
  ishihara simulate --type <${TYPES.join('|')}> --input plate.png [--output simulated.png]`);
}

async function main() {
  const [command, ...rest] = process.argv.slice(2);
  const args = parseArgs(rest);

  if (command === 'generate') {
    const size = Number(args.size ?? 1024);
    const generator = new IshiharaGenerator(size, size, {
      text: typeof args.text === 'string' ? args.text : '74',
      symbol: pick(args.symbol, SYMBOLS, '--symbol', undefined),
      tracing: args.tracing === true,
      image: typeof args.image === 'string' ? args.image : undefined,
      targets: typeof args.targets === 'string' ? JSON.parse(args.targets) : undefined,
      saturation: typeof args.saturation === 'string' ? Number(args.saturation) : undefined,
      style: pick(args.style, STYLES, '--style', 'classic'),
      shape: pick(args.shape, SHAPES, '--shape', 'dot'),
      palette: pick(args.palette, PALETTES, '--palette', 'classic'),
      invert: args.invert === true,
      seed: typeof args.seed === 'string' ? Number(args.seed) : undefined,
    });

    await generator.generate(Number(args.circles ?? 2500));

    const output = typeof args.output === 'string' ? args.output : 'output.png';
    const format = typeof args.format === 'string' ? args.format : 'png';

    if (format === 'svg') {
      await writeFile(output, generator.toSvg());
    }
    else {
      await generator.save(output);
    }

    console.log(output);
    return;
  }

  if (command === 'set') {
    const outputDir = typeof args.output === 'string' ? args.output : './plates';
    const paths = await generatePlateSet(outputDir, {
      count: Number(args.count ?? 10),
      width: Number(args.size ?? 512),
      height: Number(args.size ?? 512),
      circles: args.circles ? Number(args.circles) : undefined,
      digits: typeof args.digits === 'string' ? args.digits : undefined,
      style: pick(args.style, STYLES, '--style', 'classic'),
      shape: pick(args.shape, SHAPES, '--shape', 'dot'),
      palette: pick(args.palette, PALETTES, '--palette', 'classic'),
      seed: typeof args.seed === 'string' ? Number(args.seed) : undefined,
    });

    console.log(`${paths.length} plates in ${outputDir}`);
    return;
  }

  if (command === 'simulate') {
    const type = args.type;
    const input = args.input;

    if (typeof type !== 'string' || !TYPES.includes(type)) {
      console.error(`--type must be one of ${TYPES.join(', ')}`);
      process.exit(1);
    }

    if (typeof input !== 'string') {
      console.error('--input is required');
      process.exit(1);
    }

    const output = typeof args.output === 'string' ? args.output : `simulated-${type}.png`;
    await simulateColorBlindness(input, output, type);
    console.log(output);
    return;
  }

  usage();
  process.exit(1);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
