import { ColorPaletteId } from '../types/simulation';

type RGB = [number, number, number];

const PALETTE_STOPS: Record<Exclude<ColorPaletteId, 'rainbow' | 'custom'>, RGB[]> = {
  christmas: [
    [255, 42, 59],
    [25, 230, 107],
    [255, 212, 59],
    [241, 245, 249],
  ],
  ocean: [
    [37, 99, 235],
    [34, 211, 238],
    [52, 211, 153],
    [129, 140, 248],
  ],
  fire: [
    [239, 68, 68],
    [249, 115, 22],
    [251, 191, 36],
    [236, 72, 153],
  ],
};

function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean.padEnd(6, '0');
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function lerpChannel(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

export function computeDotColor(
  c: number,
  palette: ColorPaletteId,
  customHex: string
): RGB {
  if (palette === 'rainbow') {
    const r = Math.floor(c) % 255;
    const g = Math.floor(2 * c) & 255;
    const b = Math.floor(3 * c) & 255;
    return [r, g, b];
  }

  if (palette === 'custom') {
    const [baseR, baseG, baseB] = hexToRgb(customHex);
    // Modulate brightness & subtle highlight along c so dots still shimmer
    const wave = 0.48 + 0.52 * (0.5 + 0.5 * Math.sin(c * 0.08));
    const highlight = Math.max(0, Math.sin(c * 0.04 + 1.1)) * 45;
    return [
      Math.min(255, Math.round(baseR * wave + highlight)),
      Math.min(255, Math.round(baseG * wave + highlight)),
      Math.min(255, Math.round(baseB * wave + highlight)),
    ];
  }

  const stops = PALETTE_STOPS[palette];
  const scaled = (((c * 0.025) % stops.length) + stops.length) % stops.length;
  const idx = Math.floor(scaled);
  const nextIdx = (idx + 1) % stops.length;
  const frac = scaled - idx;
  const [r1, g1, b1] = stops[idx];
  const [r2, g2, b2] = stops[nextIdx];
  return [
    lerpChannel(r1, r2, frac),
    lerpChannel(g1, g2, frac),
    lerpChannel(b1, b2, frac),
  ];
}
