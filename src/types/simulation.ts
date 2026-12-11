export type CodeTarget = 'tkinter' | 'pygame' | 'turtle' | 'p5js';

export type ColorPaletteId = 'rainbow' | 'christmas' | 'ocean' | 'fire' | 'custom';

export interface SimulationParams {
  /** Pontos por anel de latitude (N) */
  pointsPerRing: number;
  /** Quantidade de anéis de latitude (de 0 a PI) */
  rings: number;
  /** Fator de ciclo de cor (m) */
  colorFactor: number;
  /** Multiplicador de velocidade de rotação */
  speed: number;
  /** Fator de inclinação vertical (0.7 na referência) */
  tilt: number;
  /** Tamanho base do ponto em pixels */
  baseSize: number;
  /** Raio proporcional da esfera (porcentagem da metade da tela) */
  radiusRatio: number;
  /** Paleta de cores ativa */
  colorPalette: ColorPaletteId;
  /** Cor hexadecimal usada quando colorPalette === 'custom' */
  customColor: string;
}

export interface SimulationPreset {
  id: string;
  label: string;
  params: SimulationParams;
}

export const DEFAULT_PARAMS: SimulationParams = {
  pointsPerRing: 36,
  rings: 26,
  colorFactor: 18,
  speed: 2.2,
  tilt: 0.7,
  baseSize: 2.8,
  radiusRatio: 0.88,
  colorPalette: 'rainbow',
  customColor: '#38bdf8',
};

export const SIMULATION_PRESETS: SimulationPreset[] = [
  {
    id: 'classic',
    label: 'Rápida e Fina',
    params: DEFAULT_PARAMS,
  },
  {
    id: 'photo',
    label: 'Igual à Foto',
    params: {
      pointsPerRing: 32,
      rings: 22,
      colorFactor: 18,
      speed: 1.0,
      tilt: 0.7,
      baseSize: 5.0,
      radiusRatio: 0.72,
      colorPalette: 'rainbow',
      customColor: '#38bdf8',
    },
  },
  {
    id: 'festive',
    label: 'Natalina',
    params: {
      pointsPerRing: 34,
      rings: 24,
      colorFactor: 26,
      speed: 2.0,
      tilt: 0.68,
      baseSize: 3.2,
      radiusRatio: 0.88,
      colorPalette: 'christmas',
      customColor: '#ef4444',
    },
  },
];
