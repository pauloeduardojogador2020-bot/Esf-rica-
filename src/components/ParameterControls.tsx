import React from 'react';
import {
  ColorPaletteId,
  SIMULATION_PRESETS,
  SimulationParams,
} from '../types/simulation';

interface ParameterControlsProps {
  params: SimulationParams;
  activePresetId: string | null;
  onChangeParam: <K extends keyof SimulationParams>(key: K, value: SimulationParams[K]) => void;
  onSelectPreset: (presetId: string) => void;
}

type NumericParamKey = Exclude<keyof SimulationParams, 'colorPalette' | 'customColor'>;

interface SliderConfig {
  key: NumericParamKey;
  label: string;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
}

const COLOR_OPTIONS: { id: ColorPaletteId; label: string; swatch: string }[] = [
  { id: 'rainbow', label: 'Arco-íris', swatch: 'linear-gradient(135deg, #22d3ee, #4ade80, #facc15, #f43f5e)' },
  { id: 'christmas', label: 'Natal', swatch: 'linear-gradient(135deg, #ff2a3b, #19e66b, #ffd43b)' },
  { id: 'ocean', label: 'Oceano', swatch: 'linear-gradient(135deg, #2563eb, #22d3ee, #34d399)' },
  { id: 'fire', label: 'Fogo', swatch: 'linear-gradient(135deg, #ef4444, #f97316, #fbbf24)' },
  { id: 'custom', label: 'Cor fixa', swatch: '' },
];

const SLIDERS: SliderConfig[] = [
  {
    key: 'radiusRatio',
    label: 'Tamanho da esfera',
    min: 0.45,
    max: 0.96,
    step: 0.02,
    format: (v) => `${Math.round(v * 100)}%`,
  },
  {
    key: 'baseSize',
    label: 'Tamanho da bolinha',
    min: 1.5,
    max: 7.0,
    step: 0.2,
    format: (v) => `${v.toFixed(1)} px`,
  },
  {
    key: 'speed',
    label: 'Velocidade de rotação',
    min: 0,
    max: 5.0,
    step: 0.1,
    format: (v) => `${v.toFixed(1)}x`,
  },
  {
    key: 'pointsPerRing',
    label: 'Pontos por anel (N)',
    min: 12,
    max: 48,
    step: 1,
    format: (v) => `${Math.round(v)} pts`,
  },
  {
    key: 'rings',
    label: 'Anéis de latitude',
    min: 10,
    max: 36,
    step: 1,
    format: (v) => `${Math.round(v)} anéis`,
  },
  {
    key: 'colorFactor',
    label: 'Ciclo de cor (m)',
    min: 2,
    max: 60,
    step: 1,
    format: (v) => `${Math.round(v)}`,
  },
  {
    key: 'tilt',
    label: 'Inclinação vertical',
    min: 0.2,
    max: 0.95,
    step: 0.05,
    format: (v) => `${v.toFixed(2)}`,
  },
];

export const ParameterControls: React.FC<ParameterControlsProps> = ({
  params,
  activePresetId,
  onChangeParam,
  onSelectPreset,
}) => {
  return (
    <div className="rounded-xl border border-slate-800/90 bg-[#111622] p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-100">
          Parâmetros da Esfera
        </h2>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0B0E14] border border-slate-800/80 overflow-x-auto max-w-full">
          {SIMULATION_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  active
                    ? 'bg-slate-800 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color Selection Row */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-slate-300">Cor das luzes</span>
          <span className="font-mono text-slate-400">
            {params.colorPalette === 'custom'
              ? params.customColor.toUpperCase()
              : COLOR_OPTIONS.find((c) => c.id === params.colorPalette)?.label}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {COLOR_OPTIONS.map((option) => {
            const active = params.colorPalette === option.id;
            if (option.id === 'custom') {
              return (
                <label
                  key={option.id}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-sky-400 bg-slate-800 text-slate-100'
                      : 'border-slate-800 bg-[#0B0E14] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <input
                    type="color"
                    aria-label="Escolher cor personalizada"
                    value={params.customColor}
                    onChange={(e) => {
                      onChangeParam('customColor', e.target.value);
                      onChangeParam('colorPalette', 'custom');
                    }}
                    className="w-4 h-4 rounded border-0 bg-transparent p-0 cursor-pointer"
                  />
                  <span>{option.label}</span>
                </label>
              );
            }

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onChangeParam('colorPalette', option.id)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  active
                    ? 'border-sky-400 bg-slate-800 text-slate-100'
                    : 'border-slate-800 bg-[#0B0E14] text-slate-400 hover:text-slate-200'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ background: option.swatch }}
                />
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
        {SLIDERS.map((slider) => {
          const val = params[slider.key];
          return (
            <div key={slider.key} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label
                  htmlFor={`slider-${slider.key}`}
                  className="font-medium text-slate-300"
                >
                  {slider.label}
                </label>
                <span className="font-mono tabular-nums text-sky-300">
                  {slider.format(val)}
                </span>
              </div>
              <input
                id={`slider-${slider.key}`}
                type="range"
                min={slider.min}
                max={slider.max}
                step={slider.step}
                value={val}
                onChange={(e) => onChangeParam(slider.key, parseFloat(e.target.value))}
                className="studio-slider w-full h-5"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
