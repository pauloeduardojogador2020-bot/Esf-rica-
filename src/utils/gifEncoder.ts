import { SimulationParams } from '../types/simulation';
import { computeDotColor } from './colorPalette';

/**
 * Encodes RGBA frames into an animated looping GIF89a using a fixed 6x6x6 RGB
 * palette + pure black (index 0) and LZW compression.
 */
function buildPalette(): Uint8Array {
  // 256-entry RGB palette (768 bytes). Index 0 is pure black #000000.
  const palette = new Uint8Array(256 * 3);
  palette[0] = 0;
  palette[1] = 0;
  palette[2] = 0;

  let idx = 1;
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        palette[idx * 3] = r * 51;
        palette[idx * 3 + 1] = g * 51;
        palette[idx * 3 + 2] = b * 51;
        idx++;
      }
    }
  }
  return palette;
}

function quantizeImageData(data: Uint8ClampedArray): Uint8Array {
  const len = data.length >> 2;
  const indices = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    const offset = i << 2;
    const r = data[offset];
    const g = data[offset + 1];
    const b = data[offset + 2];
    if (r < 12 && g < 12 && b < 12) {
      indices[i] = 0;
    } else {
      const qr = Math.min(5, Math.round(r / 51));
      const qg = Math.min(5, Math.round(g / 51));
      const qb = Math.min(5, Math.round(b / 51));
      indices[i] = 1 + qr * 36 + qg * 6 + qb;
    }
  }
  return indices;
}

function lzwEncode(pixels: Uint8Array, minCodeSize = 8): Uint8Array {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;

  const bytes: number[] = [];
  let bitBuffer = 0;
  let bitCount = 0;

  const writeBits = (code: number, size: number) => {
    bitBuffer |= code << bitCount;
    bitCount += size;
    while (bitCount >= 8) {
      bytes.push(bitBuffer & 0xff);
      bitBuffer >>= 8;
      bitCount -= 8;
    }
  };

  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;
  const dict = new Map<number, number>();

  const resetDict = () => {
    dict.clear();
    codeSize = minCodeSize + 1;
    nextCode = eoiCode + 1;
  };

  writeBits(clearCode, codeSize);

  let prefix = pixels[0];
  for (let i = 1; i < pixels.length; i++) {
    const k = pixels[i];
    const key = (prefix << 8) | k;
    const existing = dict.get(key);
    if (existing !== undefined) {
      prefix = existing;
    } else {
      writeBits(prefix, codeSize);
      if (nextCode < 4096) {
        dict.set(key, nextCode++);
        if (nextCode > 1 << codeSize && codeSize < 12) {
          codeSize++;
        }
      } else {
        writeBits(clearCode, codeSize);
        resetDict();
      }
      prefix = k;
    }
  }

  writeBits(prefix, codeSize);
  writeBits(eoiCode, codeSize);
  if (bitCount > 0) {
    bytes.push(bitBuffer & 0xff);
  }

  return new Uint8Array(bytes);
}

function writeString(out: number[], str: string) {
  for (let i = 0; i < str.length; i++) {
    out.push(str.charCodeAt(i));
  }
}

function writeShort(out: number[], val: number) {
  out.push(val & 0xff, (val >> 8) & 0xff);
}

export async function exportLightBallGif(params: SimulationParams): Promise<Blob> {
  const size = 360;
  const frameCount = 32;
  const speedSafe = Math.max(0.4, params.speed);
  const delayCs = Math.max(2, Math.min(8, Math.round(6 / speedSafe)));

  const offscreen = document.createElement('canvas');
  offscreen.width = size;
  offscreen.height = size;
  const ctx = offscreen.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  const out: number[] = [];
  const palette = buildPalette();

  // GIF89a Header
  writeString(out, 'GIF89a');
  writeShort(out, size);
  writeShort(out, size);
  // Global Color Table Flag (1), Color Res (7), Sort (0), Size of GCT (7 => 256 colors)
  out.push(0xf7, 0x00, 0x00);
  for (let i = 0; i < palette.length; i++) {
    out.push(palette[i]);
  }

  // Netscape 2.0 Application Extension for infinite looping
  out.push(0x21, 0xff, 0x0b);
  writeString(out, 'NETSCAPE2.0');
  out.push(0x03, 0x01, 0x00, 0x00, 0x00);

  const w = size / 2;
  const R = w * params.radiusRatio;
  const N = Math.max(4, Math.round(params.pointsPerRing));
  const rings = Math.max(4, Math.round(params.rings));
  const m = params.colorFactor;
  const tilt = params.tilt;
  const tiltComplement =
    Math.abs(tilt - 0.7) < 0.01 ? 0.7 : Math.sqrt(Math.max(0.04, 1 - tilt * tilt));
  const TAU = Math.PI * 2;

  for (let frameIdx = 0; frameIdx < frameCount; frameIdx++) {
    // Full smooth 2*PI shift so the GIF loops cleanly
    const progress = frameIdx / frameCount;
    const D = progress * TAU;
    const f = progress * N;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, size, size);

    const dots: {
      depth: number;
      x: number;
      y: number;
      diameter: number;
      r: number;
      g: number;
      b: number;
    }[] = [];

    let k = f;
    for (let ringIdx = 1; ringIdx <= rings; ringIdx++) {
      const t = (ringIdx / (rings + 1)) * Math.PI;
      const s = Math.sin(t);
      const cosT = Math.cos(t);
      const ringD = D + ringIdx * 0.12;

      for (let step = 0; step < N; step++) {
        const d = ringD - Math.PI + (step * TAU) / N;
        const c = (k * m) / 6;
        const [r, g, b] = computeDotColor(c, params.colorPalette, params.customColor);

        const yVal = s * Math.sin(d);
        const xPos = w + R * s * Math.cos(d);
        const yPos = w + tilt * R * yVal + tiltComplement * R * cosT;
        const circleSize = Math.max(1.0, params.baseSize + (params.baseSize * 0.65) * yVal);

        dots.push({
          depth: yVal,
          x: xPos,
          y: yPos,
          diameter: circleSize,
          r,
          g,
          b,
        });
        k++;
      }
    }

    dots.sort((a, b) => a.depth - b.depth);
    for (let i = 0; i < dots.length; i++) {
      const dot = dots[i];
      const radius = (dot.diameter * (size / 420)) / 2;
      ctx.fillStyle = `rgb(${dot.r}, ${dot.g}, ${dot.b})`;
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, Math.max(0.55, radius), 0, TAU);
      ctx.fill();
    }

    const imageData = ctx.getImageData(0, 0, size, size).data;
    const indexed = quantizeImageData(imageData);
    const lzwData = lzwEncode(indexed, 8);

    // Graphic Control Extension
    out.push(0x21, 0xf9, 0x04, 0x00);
    writeShort(out, delayCs);
    out.push(0x00, 0x00);

    // Image Descriptor
    out.push(0x2c);
    writeShort(out, 0);
    writeShort(out, 0);
    writeShort(out, size);
    writeShort(out, size);
    out.push(0x00);

    // Image Data
    out.push(0x08); // LZW minimum code size = 8
    for (let offset = 0; offset < lzwData.length; offset += 255) {
      const chunkLen = Math.min(255, lzwData.length - offset);
      out.push(chunkLen);
      for (let j = 0; j < chunkLen; j++) {
        out.push(lzwData[offset + j]);
      }
    }
    out.push(0x00); // Block terminator

    // Yield briefly so UI remains responsive while encoding
    if (frameIdx % 8 === 7) {
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }

  // GIF Trailer
  out.push(0x3b);
  return new Blob([new Uint8Array(out)], { type: 'image/gif' });
}
