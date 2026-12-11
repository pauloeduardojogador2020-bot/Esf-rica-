export type CodeTarget = 'tkinter' | 'pygame' | 'turtle' | 'p5js';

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
}

export interface SimulationPreset {
  id: string;
  label: string;
  params: SimulationParams;
}

export const DEFAULT_PARAMS: SimulationParams = {
  pointsPerRing: 32,
  rings: 22,
  colorFactor: 18,
  speed: 1.0,
  tilt: 0.7,
  baseSize: 5,
  radiusRatio: 0.72,
};

export const SIMULATION_PRESETS: SimulationPreset[] = [
  {
    id: 'classic',
    label: 'Clássico (Foto)',
    params: DEFAULT_PARAMS,
  },
  {
    id: 'spiral',
    label: 'Espiral Densa',
    params: {
      pointsPerRing: 42,
      rings: 30,
      colorFactor: 28,
      speed: 0.8,
      tilt: 0.7,
      baseSize: 4,
      radiusRatio: 0.75,
    },
  },
  {
    id: 'festive',
    label: 'Luzes Natalinas',
    params: {
      pointsPerRing: 24,
      rings: 16,
      colorFactor: 42,
      speed: 1.4,
      tilt: 0.65,
      baseSize: 6.5,
      radiusRatio: 0.72,
    },
  },
];
