var Ishihara = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // browser/index.ts
  var index_exports = {};
  __export(index_exports, {
    PALETTES: () => PALETTES,
    adjustSaturation: () => adjustSaturation,
    buildPlate: () => buildPlate,
    classicLayout: () => classicLayout,
    drawSymbol: () => drawSymbol,
    drawTracingPath: () => drawTracingPath,
    gradientLayout: () => gradientLayout,
    gridLayout: () => gridLayout,
    hexLayout: () => hexLayout,
    hueRing: () => hueRing,
    ringsLayout: () => ringsLayout,
    stripesLayout: () => stripesLayout
  });

  // src/colors.ts
  function hexToRgb(hex) {
    const value = Number.parseInt(hex.replace("#", ""), 16);
    return [value >> 16 & 255, value >> 8 & 255, value & 255];
  }
  function rgbToHsl(r, g, b) {
    const red = r / 255;
    const green = g / 255;
    const blue = b / 255;
    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    const lightness = (max + min) / 2;
    if (max === min) {
      return [0, 0, lightness];
    }
    const delta = max - min;
    const saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    let hue;
    if (max === red) {
      hue = ((green - blue) / delta + (green < blue ? 6 : 0)) / 6;
    } else if (max === green) {
      hue = ((blue - red) / delta + 2) / 6;
    } else {
      hue = ((red - green) / delta + 4) / 6;
    }
    return [hue, saturation, lightness];
  }
  function hslToHex(hue, saturation, lightness) {
    if (saturation === 0) {
      const value = Math.round(lightness * 255);
      return `#${value.toString(16).padStart(2, "0").repeat(3)}`;
    }
    const q = lightness < 0.5 ? lightness * (1 + saturation) : lightness + saturation - lightness * saturation;
    const p = 2 * lightness - q;
    const channel = (t) => {
      let position = t;
      if (position < 0) {
        position += 1;
      }
      if (position > 1) {
        position -= 1;
      }
      if (position < 1 / 6) {
        return p + (q - p) * 6 * position;
      }
      if (position < 1 / 2) {
        return q;
      }
      if (position < 2 / 3) {
        return p + (q - p) * (2 / 3 - position) * 6;
      }
      return p;
    };
    const toHex = (value) => Math.round(value * 255).toString(16).padStart(2, "0");
    return `#${toHex(channel(hue + 1 / 3))}${toHex(channel(hue))}${toHex(channel(hue - 1 / 3))}`;
  }
  function hueRing(count, saturation = 0.55, lightness = 0.55) {
    return Array.from({ length: count }, (_, index) => hslToHex(index / count, saturation, lightness));
  }
  function adjustSaturation(colors, factor) {
    const clamped = Math.min(1, Math.max(0, factor));
    return colors.map((color) => {
      const [hue, saturation, lightness] = rgbToHsl(...hexToRgb(color));
      return hslToHex(hue, saturation * clamped, lightness);
    });
  }

  // src/grid.ts
  var SpatialGrid = class {
    /**
     * @param size cell side, at least twice the largest radius
     */
    constructor(size) {
      /**
       * Cell side in pixels.
       */
      __publicField(this, "size");
      /**
       * Circles per cell key.
       */
      __publicField(this, "cells", /* @__PURE__ */ new Map());
      this.size = Math.max(1, size);
    }
    /**
     * @param x x coordinate
     * @param y y coordinate
     * @returns cell key
     */
    key(x, y) {
      return `${Math.floor(x / this.size)},${Math.floor(y / this.size)}`;
    }
    /**
     * @param circle circle to index
     */
    add(circle) {
      const key = this.key(circle.x, circle.y);
      const bucket = this.cells.get(key);
      if (bucket) {
        bucket.push(circle);
      } else {
        this.cells.set(key, [circle]);
      }
    }
    /**
     * @param candidate circle to test
     * @returns true when it overlaps a circle already indexed
     */
    overlaps(candidate) {
      const cellX = Math.floor(candidate.x / this.size);
      const cellY = Math.floor(candidate.y / this.size);
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const bucket = this.cells.get(`${cellX + dx},${cellY + dy}`);
          if (!bucket) {
            continue;
          }
          for (const circle of bucket) {
            const offsetX = circle.x - candidate.x;
            const offsetY = circle.y - candidate.y;
            if (Math.sqrt(offsetX * offsetX + offsetY * offsetY) < circle.radius + candidate.radius) {
              return true;
            }
          }
        }
      }
      return false;
    }
  };

  // src/layouts/common.ts
  function isInTextMask(context, x, y) {
    const pixelX = Math.floor(x);
    const pixelY = Math.floor(y);
    if (pixelX < 0 || pixelX >= context.width || pixelY < 0 || pixelY >= context.height) {
      return false;
    }
    return context.textMask[pixelY * context.width + pixelX] === 1;
  }
  function isInsidePlate(context, x, y, radius) {
    const dx = x - context.width * 0.5;
    const dy = y - context.height * 0.5;
    const limit = Math.min(context.width, context.height) * 0.48 - radius;
    return Math.sqrt(dx * dx + dy * dy) <= limit;
  }
  function shapeAt(context, x, y, radius) {
    const pixelX = Math.floor(x);
    const pixelY = Math.floor(y);
    const inside = pixelX >= 0 && pixelX < context.width && pixelY >= 0 && pixelY < context.height;
    const index = inside ? context.textMask[pixelY * context.width + pixelX] : 0;
    const onTarget = index > 0;
    const useOn = context.invert ? !onTarget : onTarget;
    const custom = index > 0 ? context.targetColors?.[index - 1] : void 0;
    const palette = useOn ? context.colors.on : context.colors.off;
    const color = custom ?? palette[Math.floor(context.random() * palette.length)];
    if (context.shape === "polygon") {
      return {
        x,
        y,
        radius,
        color,
        sides: 3 + Math.floor(context.random() * 4),
        rotation: context.random() * Math.PI * 2
      };
    }
    return { x, y, radius, color };
  }

  // src/layouts/classic.ts
  function classicLayout(context, totalCircles) {
    const circles = [];
    const grid = new SpatialGrid(context.maxRadius * 2);
    const maxDistance = Math.min(context.width, context.height) * 0.48;
    for (let i = 0; i < totalCircles; i++) {
      for (let attempt = 0; attempt < 100; attempt++) {
        const radius = context.random() * (context.maxRadius - context.minRadius) + context.minRadius;
        const angle = context.random() * Math.PI * 2;
        const distance = context.random() * (maxDistance - radius);
        const x = context.width * 0.5 + Math.cos(angle) * distance;
        const y = context.height * 0.5 + Math.sin(angle) * distance;
        const scaled = isInTextMask(context, x, y) ? radius * 1.1 : radius;
        const circle = shapeAt(context, x, y, scaled);
        if (!grid.overlaps(circle)) {
          circles.push(circle);
          grid.add(circle);
          break;
        }
      }
    }
    return circles;
  }

  // src/layouts/gradient.ts
  function gradientLayout(context, totalCircles) {
    const circles = [];
    const grid = new SpatialGrid(context.maxRadius * 2);
    const maxDistance = Math.min(context.width, context.height) * 0.48;
    for (let i = 0; i < totalCircles; i++) {
      for (let attempt = 0; attempt < 100; attempt++) {
        const angle = context.random() * Math.PI * 2;
        const distance = Math.sqrt(context.random()) * maxDistance;
        const x = context.width * 0.5 + Math.cos(angle) * distance;
        const y = context.height * 0.5 + Math.sin(angle) * distance;
        const scale = 1 - distance / maxDistance;
        const radius = context.minRadius + (context.maxRadius - context.minRadius) * scale;
        const scaled = isInTextMask(context, x, y) ? radius * 1.1 : radius;
        const circle = shapeAt(context, x, y, scaled);
        if (!grid.overlaps(circle)) {
          circles.push(circle);
          grid.add(circle);
          break;
        }
      }
    }
    return circles;
  }

  // src/layouts/grid.ts
  function gridLayout(context, totalCircles) {
    const circles = [];
    const aspect = context.width / context.height;
    const columns = Math.max(1, Math.round(Math.sqrt(totalCircles * aspect)));
    const rows = Math.max(1, Math.ceil(totalCircles / columns));
    const cellWidth = context.width / columns;
    const cellHeight = context.height / rows;
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const x = (column + 0.5) * cellWidth + (context.random() - 0.5) * cellWidth * 0.4;
        const y = (row + 0.5) * cellHeight + (context.random() - 0.5) * cellHeight * 0.4;
        const radius = Math.min(cellWidth, cellHeight) * 0.34 * (0.6 + context.random() * 0.4);
        if (isInsidePlate(context, x, y, radius)) {
          circles.push(shapeAt(context, x, y, radius));
        }
      }
    }
    return circles;
  }

  // src/layouts/hex.ts
  function hexLayout(context, totalCircles) {
    const circles = [];
    const radius = Math.min(context.width, context.height) * 0.48;
    const step = Math.sqrt(Math.PI * radius * radius / totalCircles) * 1.05;
    const rowHeight = step * 0.866;
    const rows = Math.ceil(radius * 2 / rowHeight);
    for (let row = 0; row <= rows; row++) {
      const y = context.height * 0.5 - radius + row * rowHeight;
      const offset = row % 2 === 0 ? 0 : step / 2;
      const columns = Math.ceil(radius * 2 / step) + 1;
      for (let column = 0; column <= columns; column++) {
        const x = context.width * 0.5 - radius + column * step + offset;
        const dotRadius = step * 0.46 * (0.75 + context.random() * 0.25);
        if (isInsidePlate(context, x, y, dotRadius)) {
          circles.push(shapeAt(context, x, y, dotRadius));
        }
      }
    }
    return circles;
  }

  // src/layouts/rings.ts
  function ringsLayout(context, totalCircles) {
    const circles = [];
    const maxDistance = Math.min(context.width, context.height) * 0.48;
    const spacing = Math.sqrt(Math.PI * maxDistance * maxDistance / totalCircles);
    const ringCount = Math.max(1, Math.round(maxDistance / spacing));
    const ringStep = maxDistance / ringCount;
    for (let ring = 1; ring <= ringCount; ring++) {
      const distance = ring * ringStep;
      const count = Math.max(6, Math.round(Math.PI * 2 * distance / spacing));
      const startAngle = context.random() * Math.PI * 2;
      for (let i = 0; i < count; i++) {
        const angle = startAngle + i / count * Math.PI * 2;
        const x = context.width * 0.5 + Math.cos(angle) * distance;
        const y = context.height * 0.5 + Math.sin(angle) * distance;
        const radius = ringStep * 0.42 * (0.8 + context.random() * 0.2);
        if (isInsidePlate(context, x, y, radius)) {
          circles.push(shapeAt(context, x, y, radius));
        }
      }
    }
    return circles;
  }

  // src/layouts/stripes.ts
  function stripesLayout(context, totalCircles) {
    const circles = [];
    const radius = Math.min(context.width, context.height) * 0.48;
    const rowCount = Math.max(1, Math.round(Math.sqrt(totalCircles)));
    const rowHeight = radius * 2 / rowCount;
    const dotRadius = rowHeight * 0.48;
    const step = dotRadius * 2;
    const columnCount = Math.ceil(radius * 2 / step) + 1;
    for (let row = 0; row <= rowCount; row++) {
      const y = context.height * 0.5 - radius + row * rowHeight;
      const offset = row % 2 === 0 ? 0 : step / 2;
      for (let column = 0; column <= columnCount; column++) {
        const x = context.width * 0.5 - radius + column * step + offset;
        if (isInsidePlate(context, x, y, dotRadius)) {
          circles.push(shapeAt(context, x, y, dotRadius));
        }
      }
    }
    return circles;
  }

  // src/palettes.ts
  var D15 = hueRing(16);
  var PALETTES = {
    "classic": {
      on: ["#e8734a", "#d9542b", "#f08a5d"],
      off: ["#9ca594", "#acb4a5", "#bbb964", "#d7daaa", "#e5d57d", "#d1d6af"]
    },
    "blue-yellow": {
      on: ["#2f5f96", "#3b6ea5", "#28517f"],
      off: ["#d9c27e", "#c9b06a", "#e6d495", "#bfa95e"]
    },
    "monochrome": {
      on: ["#4a4a4a", "#5a5a5a", "#3d3d3d"],
      off: ["#d8d8d8", "#c4c4c4", "#eeeeee", "#b0b0b0"]
    },
    "d15": {
      on: D15.slice(0, 8),
      off: D15.slice(8)
    }
  };

  // src/random.ts
  function createRandom(seed) {
    if (seed === void 0) {
      return Math.random;
    }
    let state = seed >>> 0;
    return () => {
      state = state + 1831565813 >>> 0;
      let t = state;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // browser/canvas.ts
  function createCanvas(width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }
  async function loadImage(source) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`Failed to load image: ${source}`));
      image.src = source;
    });
  }
  var GlobalFonts = {
    /**
     * @param path font file, ignored
     * @param family font family, ignored
     */
    registerFromPath(path, family) {
      void path;
      void family;
    }
  };

  // src/symbols.ts
  function polygon(ctx, cx, cy, radius, sides, rotation) {
    for (let i = 0; i < sides; i++) {
      const angle = rotation + i / sides * Math.PI * 2;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.closePath();
  }
  function star(ctx, cx, cy, radius) {
    for (let i = 0; i < 10; i++) {
      const pointRadius = i % 2 === 0 ? radius : radius * 0.4;
      const angle = -Math.PI / 2 + i * Math.PI / 5;
      const x = cx + Math.cos(angle) * pointRadius;
      const y = cy + Math.sin(angle) * pointRadius;
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.closePath();
  }
  function heart(ctx, cx, cy, radius) {
    const scale = radius / 17;
    const samples = 64;
    for (let i = 0; i <= samples; i++) {
      const t = i / samples * Math.PI * 2;
      const x = 16 * Math.sin(t) ** 3;
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      const px = cx + x * scale;
      const py = cy - y * scale;
      if (i === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.closePath();
  }
  function arrow(ctx, cx, cy, radius) {
    const shaft = radius * 0.34;
    ctx.moveTo(cx - radius, cy - shaft);
    ctx.lineTo(cx + radius * 0.15, cy - shaft);
    ctx.lineTo(cx + radius * 0.15, cy - radius);
    ctx.lineTo(cx + radius, cy);
    ctx.lineTo(cx + radius * 0.15, cy + radius);
    ctx.lineTo(cx + radius * 0.15, cy + shaft);
    ctx.lineTo(cx - radius, cy + shaft);
    ctx.closePath();
  }
  function drawSymbol(ctx, shape, cx, cy, size) {
    const half = size / 2;
    const up = -Math.PI / 2;
    ctx.beginPath();
    switch (shape) {
      case "circle":
        ctx.arc(cx, cy, half, 0, Math.PI * 2);
        break;
      case "ring":
        ctx.arc(cx, cy, half, 0, Math.PI * 2);
        ctx.arc(cx, cy, half * 0.55, 0, Math.PI * 2, true);
        break;
      case "cross": {
        const arm = size * 0.18;
        ctx.rect(cx - arm, cy - half, arm * 2, size);
        ctx.rect(cx - half, cy - arm, size, arm * 2);
        break;
      }
      case "triangle":
        polygon(ctx, cx, cy, half, 3, up);
        break;
      case "square":
        polygon(ctx, cx, cy, half * 1.08, 4, Math.PI / 4);
        break;
      case "diamond":
        polygon(ctx, cx, cy, half, 4, up);
        break;
      case "pentagon":
        polygon(ctx, cx, cy, half, 5, up);
        break;
      case "hexagon":
        polygon(ctx, cx, cy, half, 6, up);
        break;
      case "star":
        star(ctx, cx, cy, half);
        break;
      case "arrow":
        arrow(ctx, cx, cy, half);
        break;
      case "heart":
        heart(ctx, cx, cy, half);
        break;
    }
    ctx.fill();
  }
  function drawTracingPath(ctx, width, height, thickness) {
    ctx.lineWidth = thickness;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(width * 0.18, height * 0.5);
    ctx.bezierCurveTo(width * 0.32, height * 0.22, width * 0.5, height * 0.78, width * 0.66, height * 0.5);
    ctx.bezierCurveTo(width * 0.74, height * 0.36, width * 0.78, height * 0.42, width * 0.82, height * 0.5);
    ctx.stroke();
  }

  // src/text-mask.ts
  async function drawTarget(ctx, target, size, rotation, fontFamily) {
    if (target.image) {
      let image;
      try {
        image = await loadImage(target.image);
      } catch {
        throw new Error(`Failed to load image: ${target.image}`);
      }
      const scale = size / Math.max(image.width, image.height);
      const drawWidth = image.width * scale;
      const drawHeight = image.height * scale;
      ctx.rotate(rotation);
      ctx.drawImage(image, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
      return;
    }
    ctx.rotate(rotation);
    if (target.symbol) {
      drawSymbol(ctx, target.symbol, 0, 0, size);
      return;
    }
    if (target.text) {
      ctx.font = `${size}px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(target.text, 0, 0);
    }
  }
  async function mergeTarget(mask, index, target, options, fontFamily) {
    const canvas = createCanvas(options.width, options.height);
    const ctx = canvas.getContext("2d");
    const centerX = (target.x ?? 0.5) * options.width;
    const centerY = (target.y ?? 0.5) * options.height;
    const size = (target.size ?? 0.5) * Math.min(options.width, options.height);
    ctx.fillStyle = "#ffffff";
    ctx.save();
    ctx.translate(centerX, centerY);
    await drawTarget(ctx, target, size, target.rotation ?? 0, fontFamily);
    ctx.restore();
    const { data } = ctx.getImageData(0, 0, options.width, options.height);
    for (let i = 0; i < mask.length; i++) {
      const alpha = data[i * 4 + 3];
      const luminance = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
      if (alpha > 128 && luminance > 128) {
        mask[i] = index + 1;
      }
    }
  }
  async function createTextMask(options) {
    if (options.fontPath) {
      try {
        GlobalFonts.registerFromPath(options.fontPath, "CustomFont");
      } catch {
        console.warn("Failed to register custom font, falling back to default");
      }
    }
    const fontFamily = options.fontPath ? "CustomFont" : "Arial";
    const mask = new Uint8Array(options.width * options.height);
    if (options.targets?.length) {
      for (let index = 0; index < options.targets.length; index++) {
        await mergeTarget(mask, index, options.targets[index], options, fontFamily);
      }
      return mask;
    }
    const single = options.tracing ? { text: " " } : {
      text: options.symbol || options.image ? void 0 : options.text,
      symbol: options.symbol,
      image: options.image,
      size: options.image ? 0.8 : void 0
    };
    if (options.tracing) {
      const canvas = createCanvas(options.width, options.height);
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      drawTracingPath(ctx, options.width, options.height, Math.min(options.width, options.height) * 0.06);
      const { data } = ctx.getImageData(0, 0, options.width, options.height);
      for (let i = 0; i < mask.length; i++) {
        const alpha = data[i * 4 + 3];
        const luminance = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
        if (alpha > 128 && luminance > 128) {
          mask[i] = 1;
        }
      }
      return mask;
    }
    await mergeTarget(mask, 0, single, options, fontFamily);
    return mask;
  }

  // src/pipeline.ts
  var LAYOUTS = {
    classic: classicLayout,
    grid: gridLayout,
    gradient: gradientLayout,
    hex: hexLayout,
    rings: ringsLayout,
    stripes: stripesLayout
  };
  async function buildCircles(request) {
    const { width, height } = request;
    const palette = PALETTES[request.palette ?? "classic"];
    const textMask = await createTextMask({
      width,
      height,
      text: request.text ?? "74",
      symbol: request.symbol,
      tracing: request.tracing,
      image: request.image,
      targets: request.targets,
      fontSize: request.fontSize ?? Math.min(width, height) / 3,
      fontPath: request.fontPath
    });
    const context = {
      width,
      height,
      textMask,
      colors: {
        on: adjustSaturation(request.colors?.on ?? palette.on, request.saturation ?? 1),
        off: adjustSaturation(request.colors?.off ?? palette.off, request.saturation ?? 1)
      },
      minRadius: request.minRadius ?? (width + height) / 500,
      maxRadius: request.maxRadius ?? (width + height) / 180,
      random: createRandom(request.seed),
      shape: request.shape ?? "dot",
      invert: request.invert ?? false,
      targetColors: request.targets?.map((target) => target.color)
    };
    const layout = LAYOUTS[request.style ?? "classic"];
    if (!layout) {
      throw new Error(`Unknown style: ${request.style}`);
    }
    return layout(context, request.circles ?? 2e3);
  }

  // browser/index.ts
  async function buildPlate(options = {}) {
    return buildCircles({
      ...options,
      width: options.width ?? 512,
      height: options.height ?? 512
    });
  }
  return __toCommonJS(index_exports);
})();
