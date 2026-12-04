#!/usr/bin/env node
const process = require('node:process');
const { IshiharaGenerator, simulateColorBlindness } = require('../dist/index.js');

const TYPES = ['protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia'];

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
  ishihara generate [--text 74 | --symbol circle|cross|triangle|square|star | --tracing] [--size 1024] [--circles 2500] [--style classic|grid|gradient|hex|rings|stripes] [--shape dot|polygon] [--invert] [--saturation 0.6] [--palette classic|blue-yellow|monochrome] [--seed 1] [--output output.png]
  ishihara simulate --type <${TYPES.join('|')}> --input plate.png [--output simulated.png]`);
}

async function main() {
  const [command, ...rest] = process.argv.slice(2);
  const args = parseArgs(rest);

  if (command === 'generate') {
    const size = Number(args.size ?? 1024);
    const generator = new IshiharaGenerator(size, size, {
      text: typeof args.text === 'string' ? args.text : '74',
      symbol: typeof args.symbol === 'string' ? args.symbol : undefined,
      tracing: args.tracing === true,
      saturation: typeof args.saturation === 'string' ? Number(args.saturation) : undefined,
      style: typeof args.style === 'string' ? args.style : 'classic',
      shape: typeof args.shape === 'string' ? args.shape : 'dot',
      palette: typeof args.palette === 'string' ? args.palette : 'classic',
      invert: args.invert === true,
      seed: typeof args.seed === 'string' ? Number(args.seed) : undefined,
    });

    await generator.generate(Number(args.circles ?? 2500));

    const output = typeof args.output === 'string' ? args.output : 'output.png';
    await generator.save(output);
    console.log(output);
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
